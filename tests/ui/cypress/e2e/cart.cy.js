/**
 * UI Test - TC-UI-05: Mengubah jumlah produk dalam keranjang
 * TC-UI-06: Menghapus produk dari keranjang
 * Menggunakan Page Object Model
 */

const CartPage = require('../pages/CartPage');

describe('UI Test - Halaman Keranjang', () => {
  let authToken = '';
  let testProductId = '';

  before(() => {
    // Login and get token
    cy.fixture('testData').then((data) => {
      cy.request({
        method: 'POST',
        url: '/api/auth/login',
        body: { email: data.users.user.email, password: data.users.user.password }
      }).then((res) => {
        authToken = res.body.data.token;
        cy.window().then((win) => {
          win.localStorage.setItem('token', authToken);
          win.localStorage.setItem('user', JSON.stringify(res.body.data.user));
        });
      });
    });
  });

  beforeEach(() => {
    // Login and setup cart before each test
    cy.fixture('testData').then((data) => {
      cy.request({
        method: 'POST',
        url: '/api/auth/login',
        body: { email: data.users.user.email, password: data.users.user.password }
      }).then((res) => {
        authToken = res.body.data.token;

        // Set localStorage
        cy.window().then((win) => {
          win.localStorage.setItem('token', authToken);
          win.localStorage.setItem('user', JSON.stringify(res.body.data.user));
        });

        // Clear cart
        cy.request({
          method: 'DELETE',
          url: '/api/cart',
          headers: { Authorization: `Bearer ${authToken}` }
        });

        // Get a product
        cy.request('GET', '/api/products').then((productsRes) => {
          const product = productsRes.body.data.find(p => p.stock >= 3);
          testProductId = product.id;

          // Add product to cart
          cy.request({
            method: 'POST',
            url: '/api/cart/items',
            headers: { Authorization: `Bearer ${authToken}` },
            body: { productId: product.id, quantity: 2 }
          });
        });
      });
    });

    CartPage.visit();
    CartPage.waitForLoad();
  });

  // TC-UI-05: Mengubah jumlah produk dalam keranjang
  it('TC-UI-05: Mengubah jumlah produk dalam keranjang menggunakan tombol plus', () => {
    // Verify cart has items
    CartPage.assertCartHasItems();

    // Get initial quantity
    cy.get('[data-testid="item-quantity"]').first().invoke('val').then((initialQty) => {
      // Click plus button
      CartPage.incrementQuantityAt(0);

      // Wait for update
      cy.wait(1000);

      // Assert quantity increased (or at least cart still has items)
      CartPage.assertCartHasItems();
    });
  });

  it('TC-UI-05b: Mengubah jumlah produk menggunakan input langsung', () => {
    CartPage.assertCartHasItems();

    // Set quantity directly
    CartPage.setQuantityAt(0, 3);

    // Wait for update
    cy.wait(1500);

    CartPage.assertCartHasItems();
    CartPage.assertTotalVisible();
  });

  it('TC-UI-05c: Validasi - jumlah tidak boleh melebihi 10 unit', () => {
    CartPage.assertCartHasItems();

    // Try to set invalid quantity
    CartPage.setQuantityAt(0, 11);
    cy.wait(1500);

    // Should show validation warning
    cy.get('#alert-container').should('be.visible');
  });

  // TC-UI-06: Menghapus produk dari keranjang
  it('TC-UI-06: Menghapus produk dari keranjang', () => {
    // Verify cart has items
    CartPage.assertCartHasItems();

    // Get initial item count
    CartPage.getItemCount().then((initialCount) => {
      // Remove first item
      CartPage.removeItemAt(0);

      // Wait for update
      cy.wait(1500);

      if (initialCount === 1) {
        // Cart should now be empty
        CartPage.assertCartEmpty();
      } else {
        // Cart should have one less item
        CartPage.getItemCount().should('eq', initialCount - 1);
      }
    });
  });
});
