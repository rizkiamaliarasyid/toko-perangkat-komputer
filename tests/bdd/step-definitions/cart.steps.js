'use strict';

const { Given, When, Then, Before } = require('@cucumber/cucumber');
const assert = require('assert');
const { validateCartQuantity, calculateCartTotal } = require('../../../src/utils/businessLogic');

// Cart state for BDD tests
let products = {};
let cart = { items: [] };
let lastOperationResult = null;
let lastErrorMessage = '';

// ===================== GIVEN =====================
Given('produk {string} tersedia dengan harga {int} dan stok {int}', function (name, price, stock) {
  products[name] = { name, price, stock };
});

Given('keranjang belanja kosong', function () {
  cart = { items: [] };
  lastOperationResult = null;
  lastErrorMessage = '';
});

Given('keranjang berisi produk {string} dengan jumlah {int}', function (productName, quantity) {
  const product = products[productName];
  assert.ok(product, `Produk ${productName} tidak ditemukan`);
  cart = { items: [{ name: productName, price: product.price, quantity, stock: product.stock }] };
});

// ===================== WHEN =====================
When('pengguna menambahkan produk {string} dengan jumlah {int}', function (productName, quantity) {
  const product = products[productName];
  assert.ok(product, `Produk ${productName} tidak ditemukan`);
  
  const validation = validateCartQuantity(quantity, product.stock);
  if (!validation.valid) {
    lastOperationResult = 'gagal';
    lastErrorMessage = validation.message;
    return;
  }

  const existingItem = cart.items.find(i => i.name === productName);
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.items.push({ name: productName, price: product.price, quantity, stock: product.stock });
  }
  lastOperationResult = 'sukses';
  lastErrorMessage = '';
});

When('pengguna mencoba menambahkan produk {string} dengan jumlah {int}', function (productName, quantity) {
  const product = products[productName];
  assert.ok(product, `Produk ${productName} tidak ditemukan`);
  
  const validation = validateCartQuantity(quantity, product.stock);
  if (!validation.valid) {
    lastOperationResult = 'gagal';
    lastErrorMessage = validation.message;
    return;
  }

  const existingItem = cart.items.find(i => i.name === productName);
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.items.push({ name: productName, price: product.price, quantity, stock: product.stock });
  }
  lastOperationResult = 'sukses';
  lastErrorMessage = '';
});

When('pengguna mengubah jumlah produk {string} menjadi {int}', function (productName, newQuantity) {
  const product = products[productName];
  assert.ok(product, `Produk ${productName} tidak ditemukan`);

  const validation = validateCartQuantity(newQuantity, product.stock);
  if (!validation.valid) {
    lastOperationResult = 'gagal';
    lastErrorMessage = validation.message;
    return;
  }

  const existingItem = cart.items.find(i => i.name === productName);
  if (existingItem) {
    existingItem.quantity = newQuantity;
  }
  lastOperationResult = 'sukses';
});

// ===================== THEN =====================
Then('keranjang harus berisi {int} item', function (expectedCount) {
  assert.strictEqual(cart.items.length, expectedCount,
    `Keranjang berisi ${cart.items.length} item, bukan ${expectedCount}`);
});

Then('total harga keranjang harus menjadi {int}', function (expectedTotal) {
  const cartItems = cart.items.map(i => ({ price: i.price, quantity: i.quantity }));
  const actualTotal = calculateCartTotal(cartItems);
  assert.strictEqual(actualTotal, expectedTotal,
    `Total harga ${actualTotal}, bukan ${expectedTotal}`);
});

Then('jumlah produk {string} di keranjang harus menjadi {int}', function (productName, expectedQty) {
  const item = cart.items.find(i => i.name === productName);
  assert.ok(item, `Produk ${productName} tidak ada di keranjang`);
  assert.strictEqual(item.quantity, expectedQty,
    `Jumlah ${item.quantity}, bukan ${expectedQty}`);
});

Then('operasi harus gagal', function () {
  assert.strictEqual(lastOperationResult, 'gagal',
    `Operasi seharusnya gagal, tetapi hasilnya: ${lastOperationResult}`);
});

Then('pesan kesalahan harus berisi {string}', function (expectedText) {
  assert.ok(
    lastErrorMessage.toLowerCase().includes(expectedText.toLowerCase()),
    `Pesan kesalahan "${lastErrorMessage}" tidak mengandung "${expectedText}"`
  );
});

Then('hasil validasi harus {word}', function (expectedResult) {
  assert.strictEqual(lastOperationResult, expectedResult,
    `Hasil validasi adalah "${lastOperationResult}", bukan "${expectedResult}"`);
});
