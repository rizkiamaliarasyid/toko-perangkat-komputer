'use strict';

const { getDb, closeDb } = require('./database/db');
const db = getDb();

db.exec("DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE recipient_name LIKE '%Test%')");
db.exec("DELETE FROM orders WHERE recipient_name LIKE '%Test%'");
db.exec("DELETE FROM cart_items WHERE cart_id IN (SELECT id FROM carts WHERE user_id IN (SELECT id FROM users WHERE username LIKE 'testapi%'))");
db.exec("DELETE FROM carts WHERE user_id IN (SELECT id FROM users WHERE username LIKE 'testapi%')");
db.exec("DELETE FROM users WHERE username LIKE 'testapi%'");

const orders = db.prepare('SELECT recipient_name, status FROM orders').all();
const users  = db.prepare('SELECT username FROM users').all();
const prods  = db.prepare('SELECT COUNT(*) as n FROM products').get();

console.log('Orders tersisa:', orders.length);
orders.forEach(o => console.log(' -', o.recipient_name, '|', o.status));
console.log('Users:', users.map(u => u.username).join(', '));
console.log('Products:', prods.n);

closeDb();
