/**
 * Page Object Model - ProductsPage
 * Encapsulates all interactions with the Products listing page
 */
class ProductsPage {
  // Selectors
  get productList() { return cy.get('[data-testid="product-list"]'); }
  get productItems() { return cy.get('[data-testid="product-item"]'); }
  get categoryFilter() { return cy.get('[data-testid="category-filter"]'); }
  get cartLink() { return cy.get('[data-testid="cart-link"]'); }
  get cartCount() { return cy.get('[data-testid="cart-count"]'); }
  get addToCartButtons() { return cy.get('[data-testid="add-to-cart-btn"]'); }
  get addToCartModal() { return cy.get('#addToCartModal'); }
  get quantityInput() { return cy.get('[data-testid="quantity-input"]'); }
  get confirmAddToCartBtn() { return cy.get('[data-testid="confirm-add-to-cart"]'); }
  get alertContainer() { return cy.get('#alert-container'); }

  /**
   * Navigate to products page
   */
  visit() {
    cy.visit('/products.html');
    return this;
  }

  /**
   * Wait for products to load
   */
  waitForLoad() {
    cy.get('[data-testid="product-list"]', { timeout: 10000 }).should('not.contain', 'Memuat produk');
    return this;
  }

  /**
   * Get count of displayed products
   */
  getProductCount() {
    return this.productItems.its('length');
  }

  /**
   * Click Add to Cart for product at index
   */
  clickAddToCart(index = 0) {
    this.addToCartButtons.eq(index).click();
    return this;
  }

  /**
   * Set quantity in modal
   */
  setQuantity(qty) {
    this.quantityInput.clear().type(qty.toString());
    return this;
  }

  /**
   * Confirm adding to cart
   */
  confirmAddToCart() {
    this.confirmAddToCartBtn.click();
    return this;
  }

  /**
   * Filter by category
   */
  filterByCategory(category) {
    this.categoryFilter.select(category);
    return this;
  }

  /**
   * Assert product list is visible
   */
  assertProductsLoaded() {
    this.productList.should('be.visible');
    this.productItems.should('have.length.greaterThan', 0);
    return this;
  }

  /**
   * Assert product fields are visible
   */
  assertProductFieldsVisible() {
    cy.get('[data-testid="product-name"]').first().should('be.visible');
    cy.get('[data-testid="product-price"]').first().should('be.visible');
    return this;
  }

  /**
   * Assert success alert after adding to cart
   */
  assertSuccessAlert() {
    this.alertContainer.should('contain.text', 'berhasil');
    return this;
  }

  /**
   * Navigate to cart
   */
  goToCart() {
    this.cartLink.click();
    return this;
  }
}

module.exports = new ProductsPage();
