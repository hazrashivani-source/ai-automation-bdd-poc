module.exports = (steps) => `
You are a Cypress automation expert.

Convert ONLY the following Gherkin steps into Cypress step definitions.

Steps:
${steps.join("\n")}

STRICT RULES:
- Use ONLY this import:
  const { Given, When, Then } = require("@badeball/cypress-cucumber-preprocessor");
- Preserve Given/When/Then/And keywords exactly as provided
- DO NOT use any other package
- DO NOT add explanations
- DO NOT add markdown
- DO NOT add any text before or after the code
- DO NOT include phrases like "Here are..." or "Below is..."
- DO NOT wrap code in backticks
- Keep meaningful comments if needed
- Use cy.log() if implementation is unknown

OUTPUT FORMAT (MANDATORY):
- Output must start directly with: const { Given, When, Then }
- Output must contain ONLY valid JavaScript
- No extra text before or after
`;