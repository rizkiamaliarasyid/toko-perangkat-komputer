'use strict';

const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { validateCartQuantity } = require('../utils/businessLogic');

function getCart(req, res) {
  try {
    const cart = Cart.findByUserId(req.user.id);
    const total = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return res.status(200).json({ success: true, data: { ...cart, total } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: err.message });
  }
}

function addItem(req, res) {
  try {
    const { productId, quantity } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, message: 'productId wajib diisi' });
    }
    const product = Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    }
    const qty = Number(quantity);

    // Cek qty baru saja dulu
    const basicValidation = validateCartQuantity(qty, product.stock);
    if (!basicValidation.valid) {
      return res.status(400).json({ success: false, message: basicValidation.message });
    }

    // Cek total akumulasi (existing + new) agar tidak melebihi 10
    const currentCart = Cart.findByUserId(req.user.id);
    const existingItem = currentCart.items.find(i => i.product_id === productId);
    const existingQty = existingItem ? existingItem.quantity : 0;
    const totalQty = existingQty + qty;

    if (totalQty > 10) {
      return res.status(400).json({
        success: false,
        message: `Jumlah maksimal pembelian adalah 10 unit per produk. Sudah ada ${existingQty} unit di keranjang, maksimal bisa menambah ${10 - existingQty} unit lagi.`
      });
    }
    if (totalQty > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Jumlah melebihi stok yang tersedia (${product.stock} unit). Sudah ada ${existingQty} unit di keranjang.`
      });
    }

    const cart = Cart.addItem(req.user.id, productId, qty);
    const total = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return res.status(200).json({ success: true, message: 'Produk ditambahkan ke keranjang', data: { ...cart, total } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: err.message });
  }
}

function updateItem(req, res) {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;
    const product = Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    }
    const qty = Number(quantity);
    const validation = validateCartQuantity(qty, product.stock);
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: validation.message });
    }
    const cart = Cart.updateItem(req.user.id, productId, qty);
    const total = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return res.status(200).json({ success: true, message: 'Keranjang diperbarui', data: { ...cart, total } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: err.message });
  }
}

function removeItem(req, res) {
  try {
    const { productId } = req.params;
    const cart = Cart.removeItem(req.user.id, productId);
    const total = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return res.status(200).json({ success: true, message: 'Produk dihapus dari keranjang', data: { ...cart, total } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: err.message });
  }
}

function clearCart(req, res) {
  try {
    const cart = Cart.clearCart(req.user.id);
    return res.status(200).json({ success: true, message: 'Keranjang dikosongkan', data: cart });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: err.message });
  }
}

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };
