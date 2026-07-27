'use strict';

/**
 * TDD - Test-Driven Development
 * Fungsi: calculateCartTotal
 * 
 * TAHAP RED: Test ditulis sebelum implementasi.
 * Semua test akan GAGAL karena businessLogic.js belum memiliki implementasi yang tepat.
 * 
 * TAHAP GREEN: Implementasi minimum dibuat agar semua test lulus.
 * TAHAP REFACTOR: Kode dibersihkan tanpa mengubah perilaku.
 */

const { calculateCartTotal } = require('../../src/utils/businessLogic');

describe('calculateCartTotal - Menghitung Total Harga Keranjang', () => {

  // ===================== SKENARIO POSITIF =====================
  describe('Skenario Positif', () => {

    test('TC-CART-01: Harus menghitung total dengan satu item', () => {
      const items = [{ price: 500000, quantity: 2 }];
      const result = calculateCartTotal(items);
      expect(result).toBe(1000000);
    });

    test('TC-CART-02: Harus menghitung total dengan beberapa item', () => {
      const items = [
        { price: 500000, quantity: 2 },
        { price: 1200000, quantity: 1 },
        { price: 850000, quantity: 3 }
      ];
      const result = calculateCartTotal(items);
      expect(result).toBe(500000 * 2 + 1200000 * 1 + 850000 * 3);
      expect(result).toBe(4750000);
    });

    test('TC-CART-03: Harus mengembalikan 0 untuk keranjang kosong', () => {
      const items = [];
      const result = calculateCartTotal(items);
      expect(result).toBe(0);
    });

    test('TC-CART-04: Harus menghitung dengan kuantitas = 1 (minimum)', () => {
      const items = [{ price: 18500000, quantity: 1 }];
      const result = calculateCartTotal(items);
      expect(result).toBe(18500000);
    });

    test('TC-CART-05: Harus menghitung dengan kuantitas = 10 (maksimum)', () => {
      const items = [{ price: 650000, quantity: 10 }];
      const result = calculateCartTotal(items);
      expect(result).toBe(6500000);
    });

    test('TC-CART-06: Harus menghitung dengan 10 item berbeda', () => {
      const items = [
        { price: 18500000, quantity: 1 },
        { price: 4200000, quantity: 1 },
        { price: 650000, quantity: 2 },
        { price: 950000, quantity: 1 },
        { price: 450000, quantity: 3 },
        { price: 1350000, quantity: 1 },
        { price: 850000, quantity: 2 },
        { price: 9800000, quantity: 1 },
        { price: 6200000, quantity: 1 },
        { price: 1100000, quantity: 1 }
      ];
      const expected = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const result = calculateCartTotal(items);
      expect(result).toBe(expected);
    });
  });

  // ===================== SKENARIO NEGATIF =====================
  describe('Skenario Negatif - Input Tidak Valid', () => {

    test('TC-CART-07: Harus melempar error jika items bukan array', () => {
      expect(() => calculateCartTotal('bukan array')).toThrow('Items harus berupa array');
    });

    test('TC-CART-08: Harus melempar error jika items adalah null', () => {
      expect(() => calculateCartTotal(null)).toThrow('Items harus berupa array');
    });

    test('TC-CART-09: Harus melempar error jika harga negatif', () => {
      const items = [{ price: -100, quantity: 1 }];
      expect(() => calculateCartTotal(items)).toThrow('Harga produk tidak valid');
    });

    test('TC-CART-10: Harus melempar error jika kuantitas adalah 0', () => {
      const items = [{ price: 500000, quantity: 0 }];
      expect(() => calculateCartTotal(items)).toThrow('Jumlah produk tidak valid');
    });

    test('TC-CART-11: Harus melempar error jika kuantitas negatif', () => {
      const items = [{ price: 500000, quantity: -1 }];
      expect(() => calculateCartTotal(items)).toThrow('Jumlah produk tidak valid');
    });

    test('TC-CART-12: Harus melempar error jika kuantitas adalah bilangan pecahan', () => {
      const items = [{ price: 500000, quantity: 1.5 }];
      expect(() => calculateCartTotal(items)).toThrow('Jumlah produk tidak valid');
    });

    test('TC-CART-13: Harus melempar error jika kuantitas adalah string', () => {
      const items = [{ price: 500000, quantity: '2' }];
      expect(() => calculateCartTotal(items)).toThrow('Jumlah produk tidak valid');
    });
  });

  // ===================== BATAS (BOUNDARY) =====================
  describe('Skenario Batas', () => {

    test('TC-CART-14: Harga tepat di batas minimum (0) harus invalid', () => {
      const items = [{ price: 0, quantity: 1 }];
      expect(() => calculateCartTotal(items)).toThrow('Harga produk tidak valid');
    });

    test('TC-CART-15: Harga 1 (lebih dari 0) harus valid', () => {
      const items = [{ price: 1, quantity: 1 }];
      const result = calculateCartTotal(items);
      expect(result).toBe(1);
    });

    test('TC-CART-16: Kuantitas tepat 10 harus valid (batas atas)', () => {
      const items = [{ price: 100000, quantity: 10 }];
      const result = calculateCartTotal(items);
      expect(result).toBe(1000000);
    });
  });
});
