/**
 * Page Object Model - CheckoutPage
 * Encapsulates all interactions with the Checkout page
 */
class CheckoutPage {
  // Selectors
  get recipientNameInput() { return cy.get('[data-testid="recipient-name"]'); }
  get phoneNumberInput() { return cy.get('[data-testid="phone-number"]'); }
  get shippingAddressInput() { return cy.get('[data-testid="shipping-address"]'); }
  get notesInput() { return cy.get('[data-testid="notes"]'); }
  get checkoutBtn() { return cy.get('[data-testid="checkout-btn"]'); }
  get orderSummary() { return cy.get('[data-testid="order-summary"]'); }
  get alertContainer() { return cy.get('#alert-container'); }

  /**
   * Navigate to checkout page
   */
  visit() {
    cy.visit('/checkout.html');
    return this;
  }

  /**
   * Wait for order summary to load
   */
  waitForLoad() {
    this.orderSummary.should('not.contain', 'Memuat');
    return this;
  }

  /**
   * Fill recipient name
   */
  fillRecipientName(name) {
    this.recipientNameInput.clear().type(name);
    return this;
  }

  /**
   * Fill phone number
   */
  fillPhoneNumber(phone) {
    this.phoneNumberInput.clear().type(phone);
    return this;
  }

  /**
   * Fill shipping address
   */
  fillShippingAddress(address) {
    this.shippingAddressInput.clear().type(address);
    return this;
  }

  /**
   * Fill notes (optional)
   */
  fillNotes(notes) {
    if (this.notesInput && notes) {
      this.notesInput.clear().type(notes);
    }
    return this;
  }

  /**
   * Fill complete checkout form with valid data
   */
  fillValidForm(data) {
    this.fillRecipientName(data.recipientName);
    this.fillPhoneNumber(data.phoneNumber);
    this.fillShippingAddress(data.shippingAddress);
    if (data.notes) this.fillNotes(data.notes);
    return this;
  }

  /**
   * Click checkout/submit button
   */
  submit() {
    this.checkoutBtn.click();
    return this;
  }

  /**
   * Assert order summary shows items
   */
  assertSummaryVisible() {
    this.orderSummary.should('be.visible');
    return this;
  }

  /**
   * Assert checkout success
   */
  assertCheckoutSuccess() {
    this.alertContainer.should('contain.text', 'berhasil');
    return this;
  }

  /**
   * Assert validation error
   */
  assertValidationError(fieldId) {
    cy.get(`#${fieldId}`).should('have.class', 'is-invalid');
    return this;
  }

  /**
   * Assert error alert is shown
   */
  assertErrorAlert(text) {
    this.alertContainer.should('be.visible');
    if (text) {
      this.alertContainer.should('contain.text', text);
    }
    return this;
  }
}

module.exports = new CheckoutPage();
