'use strict';

const { getDb } = require('../database/db');
const { v4: uuidv4 } = require('uuid');

function findAll() {
  const db = getDb();
  return db.prepare('SELECT * FROM products ORDER BY category, name').all();
}

function findById(id) {
  const db = getDb();
  return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
}

function create(data) {
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO products (id, name, description, category, price, stock, image_url, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, data.name, data.description || '', data.category || '', data.price, data.stock || 0, data.image_url || null, now, now);
  return findById(id);
}

function update(id, data) {
  const db = getDb();
  const product = findById(id);
  if (!product) return null;
  const now = new Date().toISOString();
  const updated = {
    name: data.name !== undefined ? data.name : product.name,
    description: data.description !== undefined ? data.description : product.description,
    category: data.category !== undefined ? data.category : product.category,
    price: data.price !== undefined ? data.price : product.price,
    stock: data.stock !== undefined ? data.stock : product.stock,
    image_url: data.image_url !== undefined ? data.image_url : product.image_url
  };
  db.prepare(
    `UPDATE products SET name=?, description=?, category=?, price=?, stock=?, image_url=?, updated_at=? WHERE id=?`
  ).run(updated.name, updated.description, updated.category, updated.price, updated.stock, updated.image_url, now, id);
  return findById(id);
}

function remove(id) {
  const db = getDb();
  const product = findById(id);
  if (!product) return null;
  // Check if product is referenced in any order
  const inOrder = db.prepare('SELECT COUNT(*) as n FROM order_items WHERE product_id = ?').get(id);
  if (inOrder.n > 0) {
    const err = new Error(`Produk tidak dapat dihapus karena sudah memiliki ${inOrder.n} data pesanan`);
    err.code = 'PRODUCT_IN_ORDER';
    throw err;
  }
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  return product;
}

function decrementStock(id, amount) {
  const db = getDb();
  const product = findById(id);
  if (!product) return null;
  if (product.stock < amount) throw new Error('Stok tidak mencukupi');
  db.prepare('UPDATE products SET stock = stock - ?, updated_at = ? WHERE id = ?').run(amount, new Date().toISOString(), id);
  return findById(id);
}

module.exports = { findAll, findById, create, update, remove, decrementStock };
