/**
 * UI Test - TC-UI-03: Tampilkan Daftar Produk
 * TC-UI-04: Menambahkan produk ke keranjang
 * Menggunakan Page Object Model
 */

const ProductsPage = require('../pages/ProductsPage');

describe('UI Test - Halaman Produk', () => {

  before(() => {
    // Login once before all tests
    cy.fixture('testData').then((data) => {
      cy.loginViaApi(data.users.user.email, data.users.user.password);
    });
  });

  beforeEach(() => {
    // Ensure token is available
    cy.fixture('testData').then((data) => {
      cy.loginViaApi(data.users.user.email, data.users.user.password);
    });
    ProductsPage.visit();
    ProductsPage.waitForLoad();
  });

  // TC-UI-03: Menampilkan daftar produk
  it('TC-UI-03: Menampilkan daftar produk dengan informasi lengkap', () => {
    // Assert product list is visible
    ProductsPage.assertProductsLoaded();

    // Assert product count > 0
    ProductsPage.getProductCount().should('be.greaterThan', 0);

    // Assert product has required fields
    ProductsPage.assertProductFieldsVisible();

    // Assert product name is visible
    cy.get('[data-testid="product-name"]').first().should('not.be.empty');

    // Assert product price is visible and starts with "Rp"
    cy.get('[data-testid="product-price"]').first()
      .should('be.visible')
      .and('contain', 'Rp');
  });

  // TC-UI-03b: Filter produk berdasarkan kategori
  it('TC-UI-03b: Filter produk berdasarkan kategori', () => {
    // Filter by Laptop
    ProductsPage.filterByCategory('Laptop');

    // All visible products should be in Laptop category
    cy.get('[data-testid="product-item"]').each(($item) => {
      cy.wrap($item).should('contain.text', 'Laptop');
    });
  });

  // TC-UI-04: Menambahkan produk ke keranjang
  it('TC-UI-04: Berhasil menambahkan produk ke keranjang', () => {
    // Get initial cart count
    cy.get('[data-testid="cart-count"]').invoke('text').then((initialCount) => {
      // Click add to cart for first product
      ProductsPage.clickAddToCart(0);

      // Wait for modal
      cy.get('#addToCartModal').should('be.visible');

      // Confirm add with quantity 1
      ProductsPage.setQuantity(1);
      ProductsPage.confirmAddToCart();

      // Assert success message
      cy.get('#alert-container', { timeout: 5000 }).should('contain.text', 'berhasil');

      // Assert cart count increased
      cy.get('[data-testid="cart-count"]', { timeout: 3000 }).should('not.have.text', '0');
    });
  });

  // TC-UI-04b: Modal add to cart menampilkan informasi produk
  it('TC-UI-04b: Modal tambah keranjang menampilkan informasi produk', () => {
    // Click add to cart
    ProductsPage.clickAddToCart(0);

    // Assert modal is visible
    cy.get('#addToCartModal').should('be.visible');

    // Assert modal shows product info
    cy.get('#modal-product-name').should('not.be.empty');
    cy.get('#modal-product-price').should('contain.text', 'Rp');
    cy.get('#modal-product-stock').should('not.be.empty');
  });
});
