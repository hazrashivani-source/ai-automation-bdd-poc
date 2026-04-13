const fs = require("fs");
const path = require("path");
const axios = require("axios");
const promptTemplate = require("./promptTemplate");

// ---------- STEP 1: GET FEATURE FILE ----------
const featurePath = process.argv[2];

if (!featurePath) {
  console.log("❌ Provide feature file path");
  process.exit(1);
}

// ---------- STEP 2: READ FEATURE ----------
const featureContent = fs.readFileSync(featurePath, "utf-8");

// ---------- STEP 3: EXTRACT STEPS (WITH KEYWORDS) ----------
function extractSteps(content) {
  const steps = [];

  const lines = content.split("\n");

  lines.forEach((line) => {
    const trimmed = line.trim();

    if (
      trimmed.startsWith("Given") ||
      trimmed.startsWith("When") ||
      trimmed.startsWith("Then") ||
      trimmed.startsWith("And")
    ) {
      steps.push(trimmed); // ✅ keep full step with keyword
    }
  });

  return steps;
}

// ---------- STEP 4: CHECK EXISTING STEPS ----------
function findExistingSteps(stepText, dir) {
  if (!fs.existsSync(dir)) return false;

  const files = fs.readdirSync(dir);

  for (const file of files) {
    if (file.endsWith(".js")) {
      const content = fs.readFileSync(path.join(dir, file), "utf-8");

      // Remove Given/When/Then/And before comparison
      const stepOnly = stepText.replace(/^(Given|When|Then|And)\s/, "");

      if (content.includes(stepOnly)) {
        return true;
      }
    }
  }

  return false;
}

// ---------- MAIN FUNCTION ----------
async function generateSteps() {
  try {
    console.log("🤖 Checking for missing steps...");

    const steps = extractSteps(featureContent);

    const stepsDir = path.join(__dirname, "../cypress/e2e/features");

    const missingSteps = steps.filter(
      (step) => !findExistingSteps(step, stepsDir)
    );

    if (missingSteps.length === 0) {
      console.log("✅ All steps already exist. Nothing to generate.");
      return;
    }

    console.log("✨ Missing steps found:", missingSteps);

    // ---------- STEP 5: GENERATE PROMPT ----------
    const prompt = promptTemplate(missingSteps);

    console.log("🤖 Generating steps from AI...");

    const response = await axios.post("http://127.0.0.1:11434/api/generate", {
      model: "llama3",
      prompt: prompt,
      stream: false,
    });

    let code = response.data.response;

    // ---------- STEP 6: CLEAN OUTPUT ----------
    code = code
      .replace(/```[\w]*\n?/g, "")
      .replace(/```/g, "")
      .trim();

    // Remove anything before actual code starts
    code = code.replace(
      /^.*?(const\s+\{\s*Given,\s*When,\s*Then\s*\})/s,
      "$1"
    );

    const fileName = path.basename(featurePath).replace(".feature", ".js");

    const outputPath = path.join(
      __dirname,
      "../cypress/e2e/features",
      fileName
    );

    let finalCode = code;

    // ---------- STEP 7: WRITE / APPEND ----------
    if (fs.existsSync(outputPath)) {
      console.log("📌 Appending missing steps to existing file...");

      const existingContent = fs.readFileSync(outputPath, "utf-8");

      // ✅ Remove duplicate import
      if (
        existingContent.includes(
          'require("@badeball/cypress-cucumber-preprocessor")'
        )
      ) {
        finalCode = finalCode.replace(
          /const\s+\{\s*Given,\s*When,\s*Then\s*\}.*\n/,
          ""
        );
      }

      fs.appendFileSync(outputPath, "\n\n" + finalCode);
    } else {
      console.log("📄 Creating new step file...");
      fs.writeFileSync(outputPath, finalCode);
    }

    console.log("✅ Step definitions updated:", fileName);
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

generateSteps();