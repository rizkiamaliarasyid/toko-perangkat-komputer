/**
 * Page Object Model - CartPage
 * Encapsulates all interactions with the Shopping Cart page
 */
class CartPage {
  // Selectors
  get cartContainer() { return cy.get('[data-testid="cart-container"]'); }
  get cartItems() { return cy.get('[data-testid="cart-item"]'); }
  get cartTotal() { return cy.get('[data-testid="cart-total"]'); }
  get checkoutBtn() { return cy.get('[data-testid="checkout-btn"]'); }
  get clearCartBtn() { return cy.get('[data-testid="clear-cart-btn"]'); }
  get removeItemButtons() { return cy.get('[data-testid="remove-item-btn"]'); }
  get quantityInputs() { return cy.get('[data-testid="item-quantity"]'); }
  get qtyMinusButtons() { return cy.get('[data-testid="qty-minus"]'); }
  get qtyPlusButtons() { return cy.get('[data-testid="qty-plus"]'); }
  get cartCount() { return cy.get('[data-testid="cart-count"]'); }
  get alertContainer() { return cy.get('#alert-container'); }

  /**
   * Navigate to cart page
   */
  visit() {
    cy.visit('/cart.html');
    return this;
  }

  /**
   * Wait for cart to load
   */
  waitForLoad() {
    this.cartContainer.should('not.contain', 'Memuat keranjang');
    return this;
  }

  /**
   * Get number of items in cart
   */
  getItemCount() {
    return this.cartItems.its('length');
  }

  /**
   * Remove item at specific index
   */
  removeItemAt(index = 0) {
    this.removeItemButtons.eq(index).click();
    return this;
  }

  /**
   * Change quantity using input field
   */
  setQuantityAt(index, qty) {
    this.quantityInputs.eq(index).clear().type(qty.toString()).trigger('change');
    return this;
  }

  /**
   * Click plus button for item at index
   */
  incrementQuantityAt(index = 0) {
    this.qtyPlusButtons.eq(index).click();
    return this;
  }

  /**
   * Click minus button for item at index
   */
  decrementQuantityAt(index = 0) {
    this.qtyMinusButtons.eq(index).click();
    return this;
  }

  /**
   * Click checkout button
   */
  proceedToCheckout() {
    this.checkoutBtn.click();
    return this;
  }

  /**
   * Assert cart has items
   */
  assertCartHasItems() {
    this.cartItems.should('have.length.greaterThan', 0);
    return this;
  }

  /**
   * Assert cart is empty
   */
  assertCartEmpty() {
    this.cartContainer.should('contain.text', 'kosong');
    return this;
  }

  /**
   * Assert total is displayed
   */
  assertTotalVisible() {
    this.cartTotal.should('be.visible');
    return this;
  }

  /**
   * Assert item count
   */
  assertItemCount(expectedCount) {
    this.cartItems.should('have.length', expectedCount);
    return this;
  }
}

module.exports = new CartPage();
