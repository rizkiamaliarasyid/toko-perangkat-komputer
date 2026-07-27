'use strict';

const { getDb } = require('../database/db');
const { v4: uuidv4 } = require('uuid');

function findByEmail(email) {
  const db = getDb();
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

function findByUsername(username) {
  const db = getDb();
  return db.prepare('SELECT * FROM users WHERE username = ?').get(username);
}

function findById(id) {
  const db = getDb();
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

function create(data) {
  const db = getDb();
  const id = uuidv4();
  db.prepare(
    `INSERT INTO users (id, username, email, password, role) VALUES (?, ?, ?, ?, ?)`
  ).run(id, data.username, data.email, data.password, data.role || 'user');
  return findById(id);
}

module.exports = { findByEmail, findByUsername, findById, create };
