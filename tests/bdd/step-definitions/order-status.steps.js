'use strict';

const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('assert');
const { validateOrderStatus } = require('../../../src/utils/businessLogic');

// Order state for BDD tests
let currentOrder = null;
let lastValidationResult = null;
let lastErrorMessage = '';

// ===================== GIVEN =====================
Given('sistem memiliki aturan transisi status:', function (dataTable) {
  const rows = dataTable.hashes();
  for (const row of rows) {
    const result = validateOrderStatus(row.dari, row.ke);
    const expectedValid = row.valid === 'true';
    assert.strictEqual(result.valid, expectedValid,
      `Aturan ${row.dari} -> ${row.ke}: expected valid=${expectedValid}, got valid=${result.valid}`);
  }
});

Given('pesanan baru telah dibuat', function () {
  currentOrder = {
    id: 'order-001',
    status: 'DRAFT',
    recipientName: 'Budi Santoso',
    shippingAddress: 'Jl. Sudirman No. 10, Makassar',
    phoneNumber: '081234567890',
    totalPrice: 18500000
  };
  lastValidationResult = null;
  lastErrorMessage = '';
});

Given('pesanan dengan status {string}', function (status) {
  currentOrder = {
    id: 'order-001',
    status: status,
    recipientName: 'Budi Santoso',
    shippingAddress: 'Jl. Sudirman No. 10, Makassar',
    phoneNumber: '081234567890',
    totalPrice: 18500000
  };
  lastValidationResult = null;
  lastErrorMessage = '';
});

// ===================== WHEN =====================
When('admin mengubah status pesanan menjadi {string}', function (newStatus) {
  assert.ok(currentOrder, 'Pesanan belum ada');
  const result = validateOrderStatus(currentOrder.status, newStatus);
  lastValidationResult = result;
  lastErrorMessage = result.message;
  if (result.valid) {
    currentOrder.status = newStatus;
  }
});

// ===================== THEN =====================
Then('status pesanan harus {string}', function (expectedStatus) {
  assert.strictEqual(currentOrder.status, expectedStatus,
    `Status pesanan adalah "${currentOrder.status}", bukan "${expectedStatus}"`);
});

Then('hasil perubahan status harus {word}', function (expectedResult) {
  const isSuccess = expectedResult === 'berhasil';
  assert.strictEqual(lastValidationResult.valid, isSuccess,
    `Hasil perubahan status adalah ${lastValidationResult.valid ? 'berhasil' : 'gagal'}, bukan ${expectedResult}. Pesan: ${lastErrorMessage}`);
});

Then('pesan error harus mengandung {string}', function (expectedText) {
  assert.ok(
    lastErrorMessage.includes(expectedText),
    `Pesan error "${lastErrorMessage}" tidak mengandung "${expectedText}"`
  );
});
