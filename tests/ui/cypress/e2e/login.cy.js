/**
 * UI Test - TC-UI-01 & TC-UI-02: Login Tests
 * Menggunakan Page Object Model
 */

const LoginPage = require('../pages/LoginPage');

describe('UI Test - Halaman Login', () => {

  beforeEach(() => {
    // Clear localStorage before each test
    cy.clearLocalStorage();
    LoginPage.visit();
  });

  // TC-UI-01: Login dengan data valid
  it('TC-UI-01: Login berhasil dengan data valid (email + password)', () => {
    cy.fixture('testData').then((data) => {
      LoginPage
        .fillEmail(data.users.admin.email)
        .fillPassword(data.users.admin.password)
        .submit();

      // Assertion: redirect to products page
      cy.url().should('include', '/products.html', { timeout: 10000 });

      // Assertion: localStorage has token
      cy.window().then((win) => {
        expect(win.localStorage.getItem('token')).to.not.be.null;
      });
    });
  });

  // TC-UI-01b: Login berhasil menggunakan username
  it('TC-UI-01b: Login berhasil dengan username + password', () => {
    cy.fixture('testData').then((data) => {
      LoginPage
        .fillEmail(data.users.user.username)
        .fillPassword(data.users.user.password)
        .submit();

      cy.url().should('include', '/products.html', { timeout: 10000 });
    });
  });

  // TC-UI-02: Login dengan data tidak valid
  it('TC-UI-02: Login gagal dengan email/password yang salah', () => {
    cy.fixture('testData').then((data) => {
      LoginPage
        .fillEmail(data.users.invalid.email)
        .fillPassword(data.users.invalid.password)
        .submit();

      // Assertion: error message displayed
      LoginPage.assertErrorMessage();

      // Assertion: still on login page
      cy.url().should('include', '/login.html');

      // Assertion: no token stored
      cy.window().then((win) => {
        expect(win.localStorage.getItem('token')).to.be.null;
      });
    });
  });

  // TC-UI-02b: Login gagal dengan field kosong
  it('TC-UI-02b: Login gagal ketika field kosong - validasi client side', () => {
    // Click without filling any fields
    LoginPage.submit();

    // Assertion: validation errors
    LoginPage.assertEmailValidationError();
    LoginPage.assertPasswordValidationError();

    // Assertion: still on login page
    cy.url().should('include', '/login.html');
  });

  // TC-UI-02c: Login gagal hanya password kosong
  it('TC-UI-02c: Login gagal ketika password kosong', () => {
    cy.fixture('testData').then((data) => {
      LoginPage
        .fillEmail(data.users.admin.email)
        .submit();

      // Only password should be invalid
      LoginPage.assertPasswordValidationError();
    });
  });
});
