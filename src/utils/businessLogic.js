'use strict';

/**
 * Valid order status transitions.
 * Key = current status, Value = allowed next statuses
 */
const VALID_TRANSITIONS = {
  DRAFT: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: []
};

const ORDER_STATUSES = ['DRAFT', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

/**
 * Validates whether an order status transition is allowed.
 * @param {string} currentStatus - The current order status
 * @param {string} newStatus - The desired new status
 * @returns {{ valid: boolean, message: string }}
 */
function validateOrderStatus(currentStatus, newStatus) {
  if (!ORDER_STATUSES.includes(currentStatus)) {
    return { valid: false, message: `Status saat ini tidak valid: ${currentStatus}` };
  }
  if (!ORDER_STATUSES.includes(newStatus)) {
    return { valid: false, message: `Status baru tidak valid: ${newStatus}` };
  }
  if (currentStatus === newStatus) {
    return { valid: false, message: 'Status baru tidak boleh sama dengan status saat ini' };
  }
  const allowed = VALID_TRANSITIONS[currentStatus];
  if (!allowed.includes(newStatus)) {
    return {
      valid: false,
      message: `Tidak dapat mengubah status dari ${currentStatus} menjadi ${newStatus}`
    };
  }
  return { valid: true, message: 'Transisi status valid' };
}

/**
 * Calculates the total price of cart items.
 * @param {Array<{ price: number, quantity: number }>} items
 * @returns {number} total price
 */
function calculateCartTotal(items) {
  if (!Array.isArray(items)) {
    throw new Error('Items harus berupa array');
  }
  return items.reduce((total, item) => {
    if (typeof item.price !== 'number' || item.price <= 0) {
      throw new Error('Harga produk tidak valid');
    }
    if (typeof item.quantity !== 'number' || !Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new Error('Jumlah produk tidak valid');
    }
    return total + item.price * item.quantity;
  }, 0);
}

/**
 * Validates cart item quantity.
 * @param {number} quantity
 * @param {number} stock
 * @returns {{ valid: boolean, message: string }}
 */
function validateCartQuantity(quantity, stock) {
  if (typeof quantity !== 'number' || !Number.isInteger(quantity)) {
    return { valid: false, message: 'Jumlah harus berupa bilangan bulat' };
  }
  if (quantity < 1) {
    return { valid: false, message: 'Jumlah minimal pembelian adalah 1 unit' };
  }
  if (quantity > 10) {
    return { valid: false, message: 'Jumlah maksimal pembelian adalah 10 unit per produk' };
  }
  if (quantity > stock) {
    return { valid: false, message: `Jumlah melebihi stok yang tersedia (${stock} unit)` };
  }
  return { valid: true, message: 'Jumlah valid' };
}

/**
 * Validates product data.
 * @param {{ name: string, price: number, stock: number }} product
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateProductData(product) {
  const errors = [];
  if (!product.name || product.name.trim() === '') {
    errors.push('Nama produk wajib diisi');
  }
  if (typeof product.price !== 'number' || product.price <= 0) {
    errors.push('Harga produk harus lebih besar dari nol');
  }
  if (typeof product.stock !== 'number' || !Number.isInteger(product.stock) || product.stock < 0) {
    errors.push('Stok tidak boleh bernilai negatif');
  }
  return { valid: errors.length === 0, errors };
}

module.exports = {
  validateOrderStatus,
  calculateCartTotal,
  validateCartQuantity,
  validateProductData,
  VALID_TRANSITIONS,
  ORDER_STATUSES
};
