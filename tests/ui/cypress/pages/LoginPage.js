/**
 * Page Object Model - LoginPage
 * Encapsulates all interactions with the Login page
 */
class LoginPage {
  // Selectors
  get emailInput() { return cy.get('[data-testid="email-input"]'); }
  get passwordInput() { return cy.get('[data-testid="password-input"]'); }
  get loginButton() { return cy.get('[data-testid="login-button"]'); }
  get errorMessage() { return cy.get('[data-testid="error-message"]'); }
  get togglePasswordBtn() { return cy.get('#toggle-password'); }

  /**
   * Navigate to login page
   */
  visit() {
    cy.visit('/login.html');
    return this;
  }

  /**
   * Fill email/username field
   */
  fillEmail(email) {
    this.emailInput.clear().type(email);
    return this;
  }

  /**
   * Fill password field
   */
  fillPassword(password) {
    this.passwordInput.clear().type(password);
    return this;
  }

  /**
   * Click login button
   */
  submit() {
    this.loginButton.click();
    return this;
  }

  /**
   * Perform complete login action
   */
  login(email, password) {
    this.fillEmail(email);
    this.fillPassword(password);
    this.submit();
    return this;
  }

  /**
   * Verify successful login redirect
   */
  assertLoginSuccess() {
    cy.url().should('include', '/products.html');
    return this;
  }

  /**
   * Verify error message is displayed
   */
  assertErrorMessage(text) {
    this.errorMessage.should('be.visible');
    if (text) {
      this.errorMessage.should('contain.text', text);
    }
    return this;
  }

  /**
   * Verify validation error for email field
   */
  assertEmailValidationError() {
    this.emailInput.should('have.class', 'is-invalid');
    return this;
  }

  /**
   * Verify validation error for password field
   */
  assertPasswordValidationError() {
    this.passwordInput.should('have.class', 'is-invalid');
    return this;
  }

  /**
   * Clear all form fields
   */
  clearForm() {
    this.emailInput.clear();
    this.passwordInput.clear();
    return this;
  }
}

module.exports = new LoginPage();
