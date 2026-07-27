'use strict';

const Product = require('../models/Product');
const { validateProductData } = require('../utils/businessLogic');

function getAll(req, res) {
  try {
    const products = Product.findAll();
    return res.status(200).json({
      success: true,
      message: 'Data produk berhasil diambil',
      data: products,
      total: products.length
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: err.message });
  }
}

function getById(req, res) {
  try {
    const product = Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: `Produk dengan ID ${req.params.id} tidak ditemukan` });
    }
    return res.status(200).json({ success: true, data: product });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: err.message });
  }
}

function create(req, res) {
  try {
    const { name, description, category, price, stock, image_url } = req.body;
    const validation = validateProductData({ name, price: Number(price), stock: Number(stock) });
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: 'Validasi gagal', errors: validation.errors });
    }
    const product = Product.create({ name, description, category, price: Number(price), stock: Number(stock), image_url });
    return res.status(201).json({ success: true, message: 'Produk berhasil ditambahkan', data: product });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: err.message });
  }
}

function update(req, res) {
  try {
    const existing = Product.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: `Produk dengan ID ${req.params.id} tidak ditemukan` });
    }
    const { name, description, category, price, stock, image_url } = req.body;
    const updatedName = name !== undefined ? name : existing.name;
    const updatedPrice = price !== undefined ? Number(price) : existing.price;
    const updatedStock = stock !== undefined ? Number(stock) : existing.stock;
    const validation = validateProductData({ name: updatedName, price: updatedPrice, stock: updatedStock });
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: 'Validasi gagal', errors: validation.errors });
    }
    const product = Product.update(req.params.id, { name, description, category, price: updatedPrice, stock: updatedStock, image_url });
    return res.status(200).json({ success: true, message: 'Produk berhasil diperbarui', data: product });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: err.message });
  }
}

function remove(req, res) {
  try {
    const product = Product.remove(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: `Produk dengan ID ${req.params.id} tidak ditemukan` });
    }
    return res.status(200).json({ success: true, message: 'Produk berhasil dihapus', data: product });
  } catch (err) {
    if (err.code === 'PRODUCT_IN_ORDER') {
      return res.status(409).json({ success: false, message: err.message });
    }
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: err.message });
  }
}

module.exports = { getAll, getById, create, update, remove };
