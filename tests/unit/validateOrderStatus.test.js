'use strict';

/**
 * TDD - Test-Driven Development
 * Fungsi: validateOrderStatus
 * 
 * TAHAP RED: Test ditulis sebelum implementasi.
 * TAHAP GREEN: Implementasi minimum dibuat agar semua test lulus.
 * TAHAP REFACTOR: Kode dibersihkan tanpa mengubah perilaku.
 * 
 * Aturan State Transition:
 * DRAFT -> CONFIRMED ✓
 * DRAFT -> CANCELLED ✓
 * CONFIRMED -> COMPLETED ✓
 * CONFIRMED -> CANCELLED ✓
 * COMPLETED -> * ✗ (tidak bisa diubah)
 * CANCELLED -> * ✗ (tidak bisa diubah)
 */

const { validateOrderStatus } = require('../../src/utils/businessLogic');

describe('validateOrderStatus - Validasi Transisi Status Pesanan', () => {

  // ===================== TRANSISI VALID =====================
  describe('Transisi Valid (Skenario Positif)', () => {

    test('TC-ORDER-01: DRAFT -> CONFIRMED harus valid', () => {
      const result = validateOrderStatus('DRAFT', 'CONFIRMED');
      expect(result.valid).toBe(true);
      expect(result.message).toContain('valid');
    });

    test('TC-ORDER-02: DRAFT -> CANCELLED harus valid', () => {
      const result = validateOrderStatus('DRAFT', 'CANCELLED');
      expect(result.valid).toBe(true);
    });

    test('TC-ORDER-03: CONFIRMED -> COMPLETED harus valid', () => {
      const result = validateOrderStatus('CONFIRMED', 'COMPLETED');
      expect(result.valid).toBe(true);
    });

    test('TC-ORDER-04: CONFIRMED -> CANCELLED harus valid', () => {
      const result = validateOrderStatus('CONFIRMED', 'CANCELLED');
      expect(result.valid).toBe(true);
    });
  });

  // ===================== TRANSISI TIDAK VALID =====================
  describe('Transisi Tidak Valid (Skenario Negatif)', () => {

    test('TC-ORDER-05: COMPLETED -> CANCELLED harus tidak valid', () => {
      const result = validateOrderStatus('COMPLETED', 'CANCELLED');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('COMPLETED');
    });

    test('TC-ORDER-06: COMPLETED -> DRAFT harus tidak valid', () => {
      const result = validateOrderStatus('COMPLETED', 'DRAFT');
      expect(result.valid).toBe(false);
    });

    test('TC-ORDER-07: COMPLETED -> CONFIRMED harus tidak valid', () => {
      const result = validateOrderStatus('COMPLETED', 'CONFIRMED');
      expect(result.valid).toBe(false);
    });

    test('TC-ORDER-08: CANCELLED -> DRAFT harus tidak valid', () => {
      const result = validateOrderStatus('CANCELLED', 'DRAFT');
      expect(result.valid).toBe(false);
    });

    test('TC-ORDER-09: CANCELLED -> CONFIRMED harus tidak valid', () => {
      const result = validateOrderStatus('CANCELLED', 'CONFIRMED');
      expect(result.valid).toBe(false);
    });

    test('TC-ORDER-10: CANCELLED -> COMPLETED harus tidak valid', () => {
      const result = validateOrderStatus('CANCELLED', 'COMPLETED');
      expect(result.valid).toBe(false);
    });

    test('TC-ORDER-11: DRAFT -> COMPLETED harus tidak valid (skip CONFIRMED)', () => {
      const result = validateOrderStatus('DRAFT', 'COMPLETED');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('DRAFT');
    });

    test('TC-ORDER-12: CONFIRMED -> DRAFT harus tidak valid (mundur)', () => {
      const result = validateOrderStatus('CONFIRMED', 'DRAFT');
      expect(result.valid).toBe(false);
    });
  });

  // ===================== SKENARIO STATUS SAMA =====================
  describe('Status Sama (Invalid)', () => {

    test('TC-ORDER-13: DRAFT -> DRAFT harus tidak valid', () => {
      const result = validateOrderStatus('DRAFT', 'DRAFT');
      expect(result.valid).toBe(false);
    });

    test('TC-ORDER-14: CONFIRMED -> CONFIRMED harus tidak valid', () => {
      const result = validateOrderStatus('CONFIRMED', 'CONFIRMED');
      expect(result.valid).toBe(false);
    });
  });

  // ===================== INPUT TIDAK VALID =====================
  describe('Input Status Tidak Dikenal', () => {

    test('TC-ORDER-15: Status saat ini tidak dikenal harus tidak valid', () => {
      const result = validateOrderStatus('UNKNOWN', 'CONFIRMED');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('UNKNOWN');
    });

    test('TC-ORDER-16: Status baru tidak dikenal harus tidak valid', () => {
      const result = validateOrderStatus('DRAFT', 'INVALID_STATUS');
      expect(result.valid).toBe(false);
    });

    test('TC-ORDER-17: Kedua status tidak dikenal harus tidak valid', () => {
      const result = validateOrderStatus('PENDING', 'APPROVED');
      expect(result.valid).toBe(false);
    });
  });

  // ===================== VALIDASI LENGKAP SEMUA TRANSISI =====================
  describe('Matriks Transisi Lengkap', () => {
    const statuses = ['DRAFT', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];
    const validTransitions = {
      DRAFT: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['COMPLETED', 'CANCELLED'],
      COMPLETED: [],
      CANCELLED: []
    };

    statuses.forEach(from => {
      statuses.forEach(to => {
        if (from === to) return;
        const shouldBeValid = validTransitions[from].includes(to);
        test(`TC-MATRIX: ${from} -> ${to} harus ${shouldBeValid ? 'valid' : 'tidak valid'}`, () => {
          const result = validateOrderStatus(from, to);
          expect(result.valid).toBe(shouldBeValid);
        });
      });
    });
  });
});
