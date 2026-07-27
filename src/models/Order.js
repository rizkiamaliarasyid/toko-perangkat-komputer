'use strict';

const { getDb } = require('../database/db');
const { v4: uuidv4 } = require('uuid');

function findById(id) {
  const db = getDb();
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!order) return null;
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id);
  return { ...order, items };
}

function findByUserId(userId) {
  const db = getDb();
  const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(userId);
  return orders.map(o => {
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(o.id);
    return { ...o, items };
  });
}

function create(data) {
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO orders (id, user_id, recipient_name, shipping_address, phone_number, total_price, status, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 'DRAFT', ?, ?, ?)`
  ).run(id, data.userId, data.recipientName, data.shippingAddress, data.phoneNumber, data.totalPrice, data.notes || null, now, now);

  const insertItem = db.prepare(
    `INSERT INTO order_items (id, order_id, product_id, product_name, quantity, price_at_order) VALUES (?, ?, ?, ?, ?, ?)`
  );
  for (const item of data.items) {
    insertItem.run(uuidv4(), id, item.productId, item.productName, item.quantity, item.priceAtOrder);
  }

  return findById(id);
}

function updateStatus(id, newStatus) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(newStatus, now, id);
  return findById(id);
}

function findAll() {
  const db = getDb();
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  return orders.map(o => {
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(o.id);
    return { ...o, items };
  });
}

module.exports = { findById, findByUserId, create, updateStatus, findAll };
