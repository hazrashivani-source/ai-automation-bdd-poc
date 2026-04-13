const { Given, When, Then } = require("@badeball/cypress-cucumber-preprocessor");

Given('user is on login page', () => {
  cy.visit('/login');
});

When('user enters valid credentials', () => {
  // implementation unknown, log and continue
  cy.log('User enters valid credentials');
  // add your actual code here
});

Then('user should see dashboard', () => {
  cy.get('[data-test="dashboard"]').should('be.visible');
});



Then('And user should see logout option', () => {
  cy.get('[href="/logout"]').should('be.visible');
});