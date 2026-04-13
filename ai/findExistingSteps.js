const fs = require("fs");
const path = require("path");

function findExistingSteps(stepText) {
  const dir = path.join(__dirname, "../cypress/e2e/features");

  const files = fs.readdirSync(dir);

  for (const file of files) {
    if (file.endsWith(".js")) {
      const content = fs.readFileSync(path.join(dir, file), "utf-8");

      if (content.includes(stepText)) {
        return true;
      }
    }
  }

  return false;
}

module.exports = findExistingSteps;