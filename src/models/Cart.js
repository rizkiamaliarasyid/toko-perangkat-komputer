'use strict';

const { getDb } = require('../database/db');
const { v4: uuidv4 } = require('uuid');

function findByUserId(userId) {
  const db = getDb();
  let cart = db.prepare('SELECT * FROM carts WHERE user_id = ?').get(userId);
  if (!cart) {
    const id = uuidv4();
    db.prepare('INSERT INTO carts (id, user_id) VALUES (?, ?)').run(id, userId);
    cart = db.prepare('SELECT * FROM carts WHERE id = ?').get(id);
  }
  const items = db.prepare(`
    SELECT ci.id, ci.cart_id, ci.product_id, ci.quantity,
           p.name, p.price, p.stock, p.category, p.image_url
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
    WHERE ci.cart_id = ?
  `).all(cart.id);
  return { ...cart, items };
}

function addItem(userId, productId, quantity) {
  const db = getDb();
  const cart = findByUserId(userId);
  const existing = db.prepare('SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?').get(cart.id, productId);
  if (existing) {
    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(existing.quantity + quantity, existing.id);
  } else {
    db.prepare('INSERT INTO cart_items (id, cart_id, product_id, quantity) VALUES (?, ?, ?, ?)').run(
      uuidv4(), cart.id, productId, quantity
    );
  }
  return findByUserId(userId);
}

function updateItem(userId, productId, quantity) {
  const db = getDb();
  const cart = findByUserId(userId);
  db.prepare('UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND product_id = ?').run(quantity, cart.id, productId);
  return findByUserId(userId);
}

function removeItem(userId, productId) {
  const db = getDb();
  const cart = findByUserId(userId);
  db.prepare('DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?').run(cart.id, productId);
  return findByUserId(userId);
}

function clearCart(userId) {
  const db = getDb();
  const cart = findByUserId(userId);
  db.prepare('DELETE FROM cart_items WHERE cart_id = ?').run(cart.id);
  return findByUserId(userId);
}

module.exports = { findByUserId, addItem, updateItem, removeItem, clearCart };
