/**
 * UI Test - TC-UI-07: Checkout dengan data valid
 * TC-UI-08: Checkout dengan data tidak lengkap/tidak valid
 * Menggunakan Page Object Model
 */

const CheckoutPage = require('../pages/CheckoutPage');

describe('UI Test - Halaman Checkout', () => {
  let authToken = '';

  const setupCartAndNavigate = () => {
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

        // Clear cart
        cy.request({
          method: 'DELETE',
          url: '/api/cart',
          headers: { Authorization: `Bearer ${authToken}` }
        });

        // Get products and add one to cart
        cy.request('GET', '/api/products').then((productsRes) => {
          const product = productsRes.body.data.find(p => p.stock >= 1);
          cy.request({
            method: 'POST',
            url: '/api/cart/items',
            headers: { Authorization: `Bearer ${authToken}` },
            body: { productId: product.id, quantity: 1 }
          });
        });
      });
    });
  };

  beforeEach(() => {
    setupCartAndNavigate();
    CheckoutPage.visit();
    CheckoutPage.waitForLoad();
  });

  // TC-UI-07: Checkout berhasil dengan data valid
  it('TC-UI-07: Berhasil melakukan checkout dengan data yang valid', () => {
    cy.fixture('testData').then((data) => {
      // Assert order summary is loaded
      CheckoutPage.assertSummaryVisible();

      // Fill form with valid data
      CheckoutPage.fillValidForm(data.checkout.valid);

      // Submit checkout
      CheckoutPage.submit();

      // Assert success
      cy.get('#alert-container', { timeout: 10000 }).should('contain.text', 'berhasil');

      // Assert redirect to orders page (after timeout)
      cy.url({ timeout: 5000 }).should('include', '/orders.html');
    });
  });

  // TC-UI-08: Checkout gagal dengan data tidak lengkap
  it('TC-UI-08: Gagal checkout ketika nama penerima kosong', () => {
    cy.fixture('testData').then((data) => {
      // Only fill phone and address - leave name empty
      CheckoutPage.fillPhoneNumber(data.checkout.valid.phoneNumber);
      CheckoutPage.fillShippingAddress(data.checkout.valid.shippingAddress);

      // Submit without name
      CheckoutPage.submit();

      // Assert validation error on name field
      CheckoutPage.assertValidationError('recipient-name');

      // Should still be on checkout page
      cy.url().should('include', '/checkout.html');
    });
  });

  // TC-UI-08b: Checkout gagal ketika semua field kosong
  it('TC-UI-08b: Gagal checkout ketika semua field kosong', () => {
    // Submit without filling anything
    CheckoutPage.submit();

    // Assert validation errors
    CheckoutPage.assertValidationError('recipient-name');
    CheckoutPage.assertValidationError('shipping-address');

    // Should still be on checkout page
    cy.url().should('include', '/checkout.html');
  });

  // TC-UI-08c: Checkout gagal ketika nomor telepon kosong
  it('TC-UI-08c: Gagal checkout ketika nomor telepon kosong', () => {
    cy.fixture('testData').then((data) => {
      CheckoutPage.fillRecipientName(data.checkout.valid.recipientName);
      CheckoutPage.fillShippingAddress(data.checkout.valid.shippingAddress);
      // Don't fill phone number

      CheckoutPage.submit();

      // Assert validation error on phone
      CheckoutPage.assertValidationError('phone-number');
    });
  });
});
