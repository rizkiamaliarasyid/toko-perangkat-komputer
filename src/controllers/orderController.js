'use strict';

const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { validateOrderStatus, validateCartQuantity } = require('../utils/businessLogic');

function getAll(req, res) {
  try {
    const orders = Order.findByUserId(req.user.id);
    return res.status(200).json({ success: true, data: orders, total: orders.length });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: err.message });
  }
}

function getById(req, res) {
  try {
    const order = Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: `Pesanan dengan ID ${req.params.id} tidak ditemukan` });
    }
    if (order.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Akses ditolak' });
    }
    return res.status(200).json({ success: true, data: order });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: err.message });
  }
}

function create(req, res) {
  try {
    const { recipientName, shippingAddress, phoneNumber, notes } = req.body;

    // Validate required fields
    const missingFields = [];
    if (!recipientName || recipientName.trim() === '') missingFields.push('Nama penerima');
    if (!shippingAddress || shippingAddress.trim() === '') missingFields.push('Alamat pengiriman');
    if (!phoneNumber || phoneNumber.trim() === '') missingFields.push('Nomor telepon');

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Field berikut wajib diisi: ${missingFields.join(', ')}`
      });
    }

    // Get cart
    const cart = Cart.findByUserId(req.user.id);
    if (!cart.items || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Keranjang belanja kosong' });
    }

    // Validate each item
    for (const item of cart.items) {
      const product = Product.findById(item.product_id);
      if (!product) {
        return res.status(400).json({ success: false, message: `Produk ${item.name} tidak ditemukan` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Stok produk ${product.name} tidak mencukupi. Stok tersedia: ${product.stock} unit`
        });
      }
      const validation = validateCartQuantity(item.quantity, product.stock);
      if (!validation.valid) {
        return res.status(400).json({ success: false, message: validation.message });
      }
    }

    // Calculate total
    const totalPrice = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Create order (in a transaction)
    const { getDb } = require('../database/db');
    const db = getDb();

    const orderData = {
      userId: req.user.id,
      recipientName: recipientName.trim(),
      shippingAddress: shippingAddress.trim(),
      phoneNumber: phoneNumber.trim(),
      totalPrice,
      notes: notes || null,
      items: cart.items.map(item => ({
        productId: item.product_id,
        productName: item.name,
        quantity: item.quantity,
        priceAtOrder: item.price
      }))
    };

    const createOrderTx = db.transaction(() => {
      const order = Order.create(orderData);
      // Decrement stock for each product
      for (const item of cart.items) {
        Product.decrementStock(item.product_id, item.quantity);
      }
      // Clear cart
      Cart.clearCart(req.user.id);
      return order;
    });

    const order = createOrderTx();
    return res.status(201).json({ success: true, message: 'Pesanan berhasil dibuat', data: order });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: err.message });
  }
}

function updateStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: 'Field status wajib diisi' });
    }

    const order = Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: `Pesanan dengan ID ${id} tidak ditemukan` });
    }

    if (order.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Akses ditolak' });
    }

    const validation = validateOrderStatus(order.status, status);
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: validation.message });
    }

    const updated = Order.updateStatus(id, status);
    return res.status(200).json({ success: true, message: 'Status pesanan berhasil diperbarui', data: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: err.message });
  }
}

module.exports = { getAll, getById, create, updateStatus };
