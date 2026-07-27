'use strict';

/**
 * TDD - Test-Driven Development
 * Fungsi: validateCartQuantity & validateProductData
 * Test tambahan untuk fungsi validasi lainnya
 */

const { validateCartQuantity, validateProductData } = require('../../src/utils/businessLogic');

describe('validateCartQuantity - Validasi Jumlah Keranjang', () => {

  describe('Skenario Valid', () => {
    test('TC-QTY-01: Jumlah 1 dengan stok cukup harus valid', () => {
      const result = validateCartQuantity(1, 10);
      expect(result.valid).toBe(true);
    });

    test('TC-QTY-02: Jumlah 10 dengan stok cukup harus valid (batas atas)', () => {
      const result = validateCartQuantity(10, 15);
      expect(result.valid).toBe(true);
    });

    test('TC-QTY-03: Jumlah = stok harus valid', () => {
      const result = validateCartQuantity(5, 5);
      expect(result.valid).toBe(true);
    });
  });

  describe('Skenario Tidak Valid', () => {
    test('TC-QTY-04: Jumlah 0 harus tidak valid', () => {
      const result = validateCartQuantity(0, 10);
      expect(result.valid).toBe(false);
      expect(result.message).toContain('minimal');
    });

    test('TC-QTY-05: Jumlah negatif harus tidak valid', () => {
      const result = validateCartQuantity(-1, 10);
      expect(result.valid).toBe(false);
    });

    test('TC-QTY-06: Jumlah 11 harus tidak valid (melebihi maksimal)', () => {
      const result = validateCartQuantity(11, 20);
      expect(result.valid).toBe(false);
      expect(result.message).toContain('maksimal');
    });

    test('TC-QTY-07: Jumlah melebihi stok harus tidak valid', () => {
      const result = validateCartQuantity(5, 3);
      expect(result.valid).toBe(false);
      expect(result.message).toContain('stok');
    });

    test('TC-QTY-08: Jumlah pecahan harus tidak valid', () => {
      const result = validateCartQuantity(1.5, 10);
      expect(result.valid).toBe(false);
    });

    test('TC-QTY-09: Jumlah berupa string harus tidak valid', () => {
      const result = validateCartQuantity('2', 10);
      expect(result.valid).toBe(false);
    });
  });
});

describe('validateProductData - Validasi Data Produk', () => {

  describe('Skenario Valid', () => {
    test('TC-PROD-01: Data produk lengkap dan valid harus lolos validasi', () => {
      const product = { name: 'Laptop ASUS ROG', price: 15000000, stock: 10 };
      const result = validateProductData(product);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('TC-PROD-02: Stok 0 harus valid (produk habis tapi valid)', () => {
      const product = { name: 'Monitor LG', price: 4200000, stock: 0 };
      const result = validateProductData(product);
      expect(result.valid).toBe(true);
    });
  });

  describe('Skenario Tidak Valid', () => {
    test('TC-PROD-03: Nama kosong harus tidak valid', () => {
      const product = { name: '', price: 500000, stock: 5 };
      const result = validateProductData(product);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Nama produk wajib diisi');
    });

    test('TC-PROD-04: Nama null harus tidak valid', () => {
      const product = { name: null, price: 500000, stock: 5 };
      const result = validateProductData(product);
      expect(result.valid).toBe(false);
    });

    test('TC-PROD-05: Harga 0 harus tidak valid', () => {
      const product = { name: 'Mouse Logitech', price: 0, stock: 5 };
      const result = validateProductData(product);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Harga produk harus lebih besar dari nol');
    });

    test('TC-PROD-06: Harga negatif harus tidak valid', () => {
      const product = { name: 'Keyboard', price: -100, stock: 5 };
      const result = validateProductData(product);
      expect(result.valid).toBe(false);
    });

    test('TC-PROD-07: Stok negatif harus tidak valid', () => {
      const product = { name: 'SSD Samsung', price: 1200000, stock: -1 };
      const result = validateProductData(product);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Stok tidak boleh bernilai negatif');
    });

    test('TC-PROD-08: Stok pecahan harus tidak valid', () => {
      const product = { name: 'RAM Corsair', price: 850000, stock: 2.5 };
      const result = validateProductData(product);
      expect(result.valid).toBe(false);
    });

    test('TC-PROD-09: Semua field tidak valid harus menghasilkan multiple errors', () => {
      const product = { name: '', price: -500, stock: -1 };
      const result = validateProductData(product);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThanOrEqual(3);
    });
  });
});
