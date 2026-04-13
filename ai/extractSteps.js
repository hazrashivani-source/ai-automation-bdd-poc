const fs = require("fs");

function extractSteps(featurePath) {
  const content = fs.readFileSync(featurePath, "utf-8");

  const steps = [];

  const lines = content.split("\n");

  lines.forEach(line => {
    const trimmed = line.trim();

    if (
      trimmed.startsWith("Given") ||
      trimmed.startsWith("When") ||
      trimmed.startsWith("Then") ||
      trimmed.startsWith("And")
    ) {
      steps.push(trimmed);
    }
  });

  return steps;
}

module.exports = extractSteps;