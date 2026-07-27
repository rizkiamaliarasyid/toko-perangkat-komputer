'use strict';

/**
 * Automated API Test Cases - RESTful API Testing menggunakan Supertest
 * 
 * Test mencakup:
 * - Status code validation
 * - Response body validation
 * - Request payload validation
 * - Response header validation
 * - Content type validation
 * - Response time validation
 * - Required field validation
 * - Data type validation
 * - JSON Schema validation
 * - Error message validation
 * - Positive & negative scenarios
 */

const request = require('supertest');
const app = require('../../src/app');
const { getDb, closeDb } = require('../../src/database/db');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

// Test data
let adminToken = '';
let userToken = '';
let testProductId = '';
let testOrderId = '';

// Helper: validate JSON schema structure
function validateProductSchema(product) {
  expect(typeof product.id).toBe('string');
  expect(typeof product.name).toBe('string');
  expect(typeof product.price).toBe('number');
  expect(typeof product.stock).toBe('number');
  expect(Number.isInteger(product.stock)).toBe(true);
  expect(product.price).toBeGreaterThan(0);
  expect(product.stock).toBeGreaterThanOrEqual(0);
}

function validateOrderSchema(order) {
  expect(typeof order.id).toBe('string');
  expect(typeof order.user_id).toBe('string');
  expect(typeof order.recipient_name).toBe('string');
  expect(typeof order.shipping_address).toBe('string');
  expect(typeof order.phone_number).toBe('string');
  expect(typeof order.total_price).toBe('number');
  expect(typeof order.status).toBe('string');
  expect(['DRAFT', 'CONFIRMED', 'COMPLETED', 'CANCELLED']).toContain(order.status);
  expect(Array.isArray(order.items)).toBe(true);
}

// Setup: seed test data
beforeAll(async () => {
  const db = getDb();

  // Clean test data
  db.exec("DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE recipient_name LIKE '%Test%')");
  db.exec("DELETE FROM orders WHERE recipient_name LIKE '%Test%'");
  db.exec("DELETE FROM cart_items WHERE cart_id IN (SELECT id FROM carts WHERE user_id IN (SELECT id FROM users WHERE username LIKE 'testapi%'))");
  db.exec("DELETE FROM carts WHERE user_id IN (SELECT id FROM users WHERE username LIKE 'testapi%')");
  db.exec("DELETE FROM products WHERE name IN ('GPU NVIDIA GeForce RTX 4080 Super', '[TEST] Product to Delete', '[TEST] Low Stock Item')");
  db.exec("DELETE FROM users WHERE username LIKE 'testapi%'");

  // Create test users
  const adminId = uuidv4();
  const userId = uuidv4();
  const adminPass = bcrypt.hashSync('Admin@123', 10);
  const userPass = bcrypt.hashSync('User@123', 10);

  db.prepare("INSERT OR IGNORE INTO users (id, username, email, password, role) VALUES (?, ?, ?, ?, ?)").run(
    adminId, 'testapiadmin', 'testapiadmin@test.com', adminPass, 'admin'
  );
  db.prepare("INSERT OR IGNORE INTO users (id, username, email, password, role) VALUES (?, ?, ?, ?, ?)").run(
    userId, 'testapiuser', 'testapiuser@test.com', userPass, 'user'
  );

  // Get tokens
  const adminRes = await request(app).post('/api/auth/login').send({ email: 'testapiadmin@test.com', password: 'Admin@123' });
  adminToken = adminRes.body.data.token;

  const userRes = await request(app).post('/api/auth/login').send({ email: 'testapiuser@test.com', password: 'User@123' });
  userToken = userRes.body.data.token;
});

afterAll(() => {
  const db = getDb();
  // Cleanup test-created products after all tests
  db.exec("DELETE FROM products WHERE name IN ('GPU NVIDIA GeForce RTX 4080 Super', '[TEST] Product to Delete', '[TEST] Low Stock Item')");
  closeDb();
});

// ============================================================
// TC-API-01: GET /api/products - Mengambil seluruh data produk
// ============================================================
describe('TC-API-01: GET /api/products - Mengambil seluruh data produk', () => {
  test('Harus mengembalikan daftar produk dengan status 200', async () => {
    const startTime = Date.now();
    const res = await request(app).get('/api/products');
    const responseTime = Date.now() - startTime;

    // Status code validation
    expect(res.status).toBe(200);

    // Content type validation
    expect(res.headers['content-type']).toMatch(/json/);

    // Response body validation
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(typeof res.body.total).toBe('number');

    // JSON Schema validation - validate first product
    if (res.body.data.length > 0) {
      validateProductSchema(res.body.data[0]);
    }

    // Response time validation (< 2000ms)
    expect(responseTime).toBeLessThan(2000);
  });
});

// ============================================================
// TC-API-02: GET /api/products/:id - ID yang valid
// ============================================================
describe('TC-API-02: GET /api/products/:id - Mengambil detail produk dengan ID valid', () => {
  test('Harus mengembalikan detail produk dengan status 200', async () => {
    // Get a product ID first
    const listRes = await request(app).get('/api/products');
    testProductId = listRes.body.data[0].id;

    const startTime = Date.now();
    const res = await request(app).get(`/api/products/${testProductId}`);
    const responseTime = Date.now() - startTime;

    // Status code
    expect(res.status).toBe(200);

    // Content type
    expect(res.headers['content-type']).toMatch(/json/);

    // Response body
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
    expect(res.body.data.id).toBe(testProductId);

    // Required fields
    expect(res.body.data.name).toBeDefined();
    expect(res.body.data.price).toBeDefined();
    expect(res.body.data.stock).toBeDefined();

    // Data type validation
    validateProductSchema(res.body.data);

    // Response time
    expect(responseTime).toBeLessThan(1000);
  });
});

// ============================================================
// TC-API-03: GET /api/products/:id - ID tidak ditemukan
// ============================================================
describe('TC-API-03: GET /api/products/:id - ID tidak ditemukan (404)', () => {
  test('Harus mengembalikan error 404 dengan pesan yang sesuai', async () => {
    const fakeId = 'non-existent-id-12345';
    const res = await request(app).get(`/api/products/${fakeId}`);

    // Status code - 404
    expect(res.status).toBe(404);

    // Content type
    expect(res.headers['content-type']).toMatch(/json/);

    // Response body
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBeDefined();
    expect(typeof res.body.message).toBe('string');

    // Error message contains ID
    expect(res.body.message).toContain(fakeId);
  });
});

// ============================================================
// TC-API-04: POST /api/products - Payload valid
// ============================================================
describe('TC-API-04: POST /api/products - Membuat produk baru dengan payload valid', () => {
  test('Harus membuat produk baru dengan status 201', async () => {
    const newProduct = {
      name: 'GPU NVIDIA GeForce RTX 4080 Super',
      description: 'Kartu grafis NVIDIA GeForce RTX 4080 Super 16GB GDDR6X, 10240 CUDA cores',
      category: 'GPU',
      price: 15000000,
      stock: 4
    };

    const startTime = Date.now();
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(newProduct);
    const responseTime = Date.now() - startTime;

    // Status code
    expect(res.status).toBe(201);

    // Content type
    expect(res.headers['content-type']).toMatch(/json/);

    // Response body
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();

    // Request payload matches response
    expect(res.body.data.name).toBe(newProduct.name);
    expect(res.body.data.price).toBe(newProduct.price);
    expect(res.body.data.stock).toBe(newProduct.stock);
    expect(res.body.data.category).toBe(newProduct.category);

    // Required fields in response
    expect(res.body.data.id).toBeDefined();
    expect(res.body.data.created_at).toBeDefined();

    // JSON Schema
    validateProductSchema(res.body.data);

    // Response time
    expect(responseTime).toBeLessThan(2000);

    // Store ID for cleanup
    testProductId = res.body.data.id;
  });
});

// ============================================================
// TC-API-05: POST /api/products - Tanpa nama produk
// ============================================================
describe('TC-API-05: POST /api/products - Membuat produk tanpa nama (validasi negatif)', () => {
  test('Harus mengembalikan error 400 ketika nama produk kosong', async () => {
    const invalidProduct = {
      name: '',
      price: 500000,
      stock: 10
    };

    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(invalidProduct);

    // Status code - 400
    expect(res.status).toBe(400);

    // Content type
    expect(res.headers['content-type']).toMatch(/json/);

    // Response body
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBeDefined();

    // Error details
    expect(res.body.errors).toBeDefined();
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThan(0);
    expect(res.body.errors.some(e => e.includes('Nama'))).toBe(true);
  });
});

// ============================================================
// TC-API-06: POST /api/products - Harga negatif
// ============================================================
describe('TC-API-06: POST /api/products - Membuat produk dengan harga negatif (validasi negatif)', () => {
  test('Harus mengembalikan error 400 ketika harga negatif', async () => {
    const invalidProduct = {
      name: 'Keyboard Gaming',
      price: -500,
      stock: 10
    };

    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(invalidProduct);

    // Status code
    expect(res.status).toBe(400);

    // Content type
    expect(res.headers['content-type']).toMatch(/json/);

    // Response body
    expect(res.body.success).toBe(false);

    // Error message about price
    expect(res.body.errors.some(e => e.includes('Harga') || e.includes('harga'))).toBe(true);
  });
});

// ============================================================
// TC-API-07: PUT /api/products/:id - Payload valid
// ============================================================
describe('TC-API-07: PUT /api/products/:id - Memperbarui produk dengan payload valid', () => {
  test('Harus memperbarui produk dengan status 200', async () => {
    // Get existing product first
    const listRes = await request(app).get('/api/products');
    const productToUpdate = listRes.body.data[0];

    const updateData = {
      name: productToUpdate.name,
      price: productToUpdate.price + 100000,
      stock: productToUpdate.stock + 5,
      description: 'Updated description for testing'
    };

    const startTime = Date.now();
    const res = await request(app)
      .put(`/api/products/${productToUpdate.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send(updateData);
    const responseTime = Date.now() - startTime;

    // Status code
    expect(res.status).toBe(200);

    // Content type
    expect(res.headers['content-type']).toMatch(/json/);

    // Response body
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();

    // Payload matches response
    expect(res.body.data.price).toBe(updateData.price);
    expect(res.body.data.stock).toBe(updateData.stock);
    expect(res.body.data.description).toBe(updateData.description);

    // JSON Schema
    validateProductSchema(res.body.data);

    // Response time
    expect(responseTime).toBeLessThan(2000);
  });
});

// ============================================================
// TC-API-08: PUT /api/products/:id - ID tidak ditemukan
// ============================================================
describe('TC-API-08: PUT /api/products/:id - Memperbarui produk dengan ID tidak ditemukan', () => {
  test('Harus mengembalikan error 404', async () => {
    const fakeId = 'non-existent-id-99999';
    const updateData = { name: 'Test Update', price: 100000, stock: 5 };

    const res = await request(app)
      .put(`/api/products/${fakeId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send(updateData);

    // Status code
    expect(res.status).toBe(404);

    // Response body
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBeDefined();
    expect(res.body.message).toContain(fakeId);
  });
});

// ============================================================
// TC-API-09: DELETE /api/products/:id - Menghapus produk
// ============================================================
describe('TC-API-09: DELETE /api/products/:id - Menghapus produk', () => {
  test('Harus menghapus produk dengan status 200', async () => {
    // Create a product to delete
    const newProduct = { name: '[TEST] Product to Delete', price: 100000, stock: 5, category: 'Test' };
    const createRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(newProduct);
    const productIdToDelete = createRes.body.data.id;

    const startTime = Date.now();
    const res = await request(app)
      .delete(`/api/products/${productIdToDelete}`)
      .set('Authorization', `Bearer ${adminToken}`);
    const responseTime = Date.now() - startTime;

    // Status code
    expect(res.status).toBe(200);

    // Response body
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBeDefined();
    expect(res.body.data.id).toBe(productIdToDelete);

    // Response time
    expect(responseTime).toBeLessThan(1000);

    // Verify product is deleted
    const verifyRes = await request(app).get(`/api/products/${productIdToDelete}`);
    expect(verifyRes.status).toBe(404);
  });
});

// ============================================================
// TC-API-10: POST /api/orders - Membuat pesanan dengan data valid
// ============================================================
describe('TC-API-10: POST /api/orders - Membuat pesanan baru dengan data valid', () => {
  test('Harus membuat pesanan baru dengan status 201', async () => {
    // Get a product and add to cart first
    const productsRes = await request(app).get('/api/products');
    const product = productsRes.body.data.find(p => p.stock >= 1);

    // Add to cart
    await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ productId: product.id, quantity: 1 });

    const orderData = {
      recipientName: 'Test Receiver',
      phoneNumber: '081234567890',
      shippingAddress: 'Jl. Sudirman No. 10, Makassar 90221',
      notes: 'Test order - please handle with care'
    };

    const startTime = Date.now();
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send(orderData);
    const responseTime = Date.now() - startTime;

    // Status code
    expect(res.status).toBe(201);

    // Content type
    expect(res.headers['content-type']).toMatch(/json/);

    // Response body
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();

    // JSON Schema validation
    validateOrderSchema(res.body.data);

    // Required fields
    expect(res.body.data.id).toBeDefined();
    expect(res.body.data.status).toBe('DRAFT');
    expect(res.body.data.recipient_name).toBe(orderData.recipientName);
    expect(res.body.data.shipping_address).toBe(orderData.shippingAddress);
    expect(res.body.data.phone_number).toBe(orderData.phoneNumber);
    expect(res.body.data.total_price).toBeGreaterThan(0);

    // Items validation
    expect(res.body.data.items.length).toBeGreaterThan(0);
    expect(res.body.data.items[0].product_id).toBe(product.id);

    // Response time
    expect(responseTime).toBeLessThan(3000);

    testOrderId = res.body.data.id;
  });
});

// ============================================================
// TC-API-11: POST /api/orders - Stok tidak mencukupi
// ============================================================
describe('TC-API-11: POST /api/orders - Membuat pesanan ketika stok tidak mencukupi', () => {
  test('Harus mengembalikan error 400 ketika stok tidak mencukupi', async () => {
    // Create a product with stock = 1
    const productRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: '[TEST] Low Stock Item', price: 500000, stock: 1, category: 'Test' });
    const lowStockProductId = productRes.body.data.id;

    // Add more than available stock to cart (manipulate directly via API)
    // First clear the cart
    await request(app).delete('/api/cart').set('Authorization', `Bearer ${userToken}`);

    // Try to add 1 item
    await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ productId: lowStockProductId, quantity: 1 });

    // Reduce stock to 0 directly
    await request(app)
      .put(`/api/products/${lowStockProductId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: '[TEST] Low Stock Item', price: 500000, stock: 0, category: 'Test' });

    const orderData = {
      recipientName: 'Test Receiver',
      phoneNumber: '081234567890',
      shippingAddress: 'Jl. Sudirman No. 10, Makassar'
    };

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send(orderData);

    // Status code - 400
    expect(res.status).toBe(400);

    // Response body
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBeDefined();
    expect(typeof res.body.message).toBe('string');

    // Error message about stock
    expect(res.body.message.toLowerCase()).toMatch(/stok|stock|mencukupi|kosong/i);

    // Cleanup
    await request(app).delete(`/api/products/${lowStockProductId}`).set('Authorization', `Bearer ${adminToken}`);
  });
});

// ============================================================
// TC-API-12: PATCH /api/orders/:id/status - Transisi status tidak valid
// ============================================================
describe('TC-API-12: PATCH /api/orders/:id/status - Transisi status tidak valid', () => {
  test('Harus mengembalikan error 400 ketika transisi status tidak valid (COMPLETED -> CANCELLED)', async () => {
    // Create an order and advance to COMPLETED
    const productsRes = await request(app).get('/api/products');
    const product = productsRes.body.data.find(p => p.stock >= 1);

    await request(app).delete('/api/cart').set('Authorization', `Bearer ${userToken}`);
    await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ productId: product.id, quantity: 1 });

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        recipientName: 'Test User Status',
        phoneNumber: '081234567890',
        shippingAddress: 'Jl. Test No. 1'
      });

    const orderId = orderRes.body.data.id;

    // Advance to CONFIRMED
    await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ status: 'CONFIRMED' });

    // Advance to COMPLETED
    await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ status: 'COMPLETED' });

    // Now try invalid transition: COMPLETED -> CANCELLED
    const startTime = Date.now();
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ status: 'CANCELLED' });
    const responseTime = Date.now() - startTime;

    // Status code - 400
    expect(res.status).toBe(400);

    // Content type
    expect(res.headers['content-type']).toMatch(/json/);

    // Response body
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBeDefined();
    expect(typeof res.body.message).toBe('string');

    // Error message should mention COMPLETED
    expect(res.body.message).toContain('COMPLETED');

    // Response time
    expect(responseTime).toBeLessThan(1000);
  });

  // Bonus: Additional negative test
  test('Harus mengembalikan error 400 untuk CANCELLED -> CONFIRMED (reaktivasi tidak diizinkan)', async () => {
    // Create and cancel an order
    const productsRes = await request(app).get('/api/products');
    const product = productsRes.body.data.find(p => p.stock >= 1);

    await request(app).delete('/api/cart').set('Authorization', `Bearer ${userToken}`);
    await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ productId: product.id, quantity: 1 });

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        recipientName: 'Test Cancelled Order',
        phoneNumber: '081234567890',
        shippingAddress: 'Jl. Test No. 2'
      });

    const orderId = orderRes.body.data.id;

    // Cancel the order
    await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ status: 'CANCELLED' });

    // Try to reactivate
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ status: 'CONFIRMED' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('CANCELLED');
  });
});

// ============================================================
// BONUS: Authentication Tests
// ============================================================
describe('Authentication & Authorization Tests', () => {
  test('POST /api/auth/login - Login berhasil dengan data valid', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'testapiadmin@test.com', password: 'Admin@123' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(typeof res.body.data.token).toBe('string');
    expect(res.body.data.user).toBeDefined();
    expect(res.body.data.user.email).toBe('testapiadmin@test.com');
  });

  test('POST /api/auth/login - Login gagal dengan password salah', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'testapiadmin@test.com', password: 'WrongPassword' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBeDefined();
  });

  test('POST /api/auth/login - Login gagal dengan field kosong', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: '', password: '' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('GET /api/products (Admin Create) - Ditolak tanpa token', async () => {
    const res = await request(app)
      .post('/api/products')
      .send({ name: 'Unauthorized Product', price: 100000, stock: 5 });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
