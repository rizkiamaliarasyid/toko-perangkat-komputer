// Custom Cypress Commands

/**
 * Login via API (bypasses UI for test setup speed)
 */
Cypress.Commands.add('loginViaApi', (email, password) => {
  cy.request({
    method: 'POST',
    url: '/api/auth/login',
    body: { email, password }
  }).then((res) => {
    expect(res.status).to.eq(200);
    window.localStorage.setItem('token', res.body.data.token);
    window.localStorage.setItem('user', JSON.stringify(res.body.data.user));
  });
});

/**
 * Clear cart via API
 */
Cypress.Commands.add('clearCartViaApi', (token) => {
  cy.request({
    method: 'DELETE',
    url: '/api/cart',
    headers: { Authorization: `Bearer ${token}` },
    failOnStatusCode: false
  });
});

/**
 * Add product to cart via API
 */
Cypress.Commands.add('addToCartViaApi', (token, productId, quantity = 1) => {
  cy.request({
    method: 'POST',
    url: '/api/cart/items',
    headers: { Authorization: `Bearer ${token}` },
    body: { productId, quantity }
  });
});

/**
 * Get all products via API
 */
Cypress.Commands.add('getProducts', () => {
  return cy.request('GET', '/api/products');
});

/**
 * Login via UI form
 */
Cypress.Commands.add('loginViaUI', (email, password) => {
  cy.visit('/login.html');
  cy.get('[data-testid="email-input"]').clear().type(email);
  cy.get('[data-testid="password-input"]').clear().type(password);
  cy.get('[data-testid="login-button"]').click();
});
