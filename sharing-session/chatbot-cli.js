require('dotenv').config();                // Load .env into process.env
const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
const { PromptTemplate } = require('@langchain/core/prompts');
const readline = require('readline');
const util = require('util');

// Optional runtime flags via environment
const RUN_SAMPLE = process.env.RUN_SAMPLE === 'true';            // run example queries at start
const MODEL_NAME = process.env.GOOGLE_MODEL || "gemini-2.0-flash-lite-001";
const TEMPERATURE = Number(process.env.LC_TEMPERATURE || 0);
const MAX_RETRIES = Number(process.env.LC_MAX_RETRIES || 2);

/* ----------------------------------------------------------------------------
 * 1) Instantiate the model
 *
 * - ChatGoogleGenerativeAI is the LangChain wrapper for Google Generative models.
 * - We pass a small config: model name, temperature, and retry strategy.
 * - Note: depending on how your LangChain / Google client is configured, the API
 *   key is typically read from environment variables (e.g., GOOGLE_API_KEY).
 * ---------------------------------------------------------------------------- */
const geminiModel = new ChatGoogleGenerativeAI({
  model: MODEL_NAME,
  temperature: TEMPERATURE,
  maxRetries: MAX_RETRIES,
  // If your SDK accepts an apiKey param you can pass it here explicitly:
  // apiKey: process.env.GOOGLE_API_KEY
});

/* ----------------------------------------------------------------------------
 * 2) Create a PromptTemplate
 *
 * - This makes prompts reusable and parameterizable.
 * - We declare inputVariables so we can call the prompt with different inputs.
 * ---------------------------------------------------------------------------- */
const prompt = new PromptTemplate({
  template: "User said: {input}\nAI response:",
  inputVariables: ["input"]
});

/* ----------------------------------------------------------------------------
 * 3) Create a chain using LCEL (.pipe)
 *
 * - prompt.pipe(model) creates a simple pipeline: format prompt -> call model.
 * - The resulting "chain" exposes an async .invoke({ input }) method.
 * ---------------------------------------------------------------------------- */
const chain = prompt.pipe(geminiModel);

/* ----------------------------------------------------------------------------
 * Helper: nicely print model responses
 *
 * - Some LangChain adapters return plain strings; others return objects.
 * - This utility attempts to print both clearly.
 * ---------------------------------------------------------------------------- */
function printResponse(res) {
  if (typeof res === 'string') {
    console.log(res);
  } else {
    // pretty-print nested objects (depth: null to show everything)
    console.log(util.inspect(res, { showHidden: false, depth: null, colors: true }));
  }
}

/* ----------------------------------------------------------------------------
 * Optional: run a couple of sample queries to demonstrate output format.
 * Controlled by RUN_SAMPLE env var to avoid accidental API charges.
 * ---------------------------------------------------------------------------- */
async function runSamples() {
  console.log("== Running sample calls ==");
  try {
    const r1 = await chain.invoke({ input: "Say hello in a creative way!" });
    console.log("\nSample 1 (creative hello):");
    printResponse(r1);

    const r2 = await chain.invoke({ input: "Can you tell me a joke?" });
    console.log("\nSample 2 (joke):");
    printResponse(r2);
  } catch (err) {
    console.error("Error while running samples:", err);
  }
}

/* ----------------------------------------------------------------------------
 * 4) CLI: interactive chat loop
 *
 * - Uses node's readline with a small Promise wrapper so we can `await` input.
 * - Type "exit" (case-insensitive) to quit.
 * ---------------------------------------------------------------------------- */
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function askQuestion(promptText) {
  return new Promise(resolve => rl.question(promptText, resolve));
}

async function chatLoop() {
  console.log("\n=== Simple LangChain CLI Chat ===");
  console.log(`Model: ${MODEL_NAME}    (temperature=${TEMPERATURE})`);
  console.log('Type "exit" to quit.\n');

  while (true) {
    const input = await askQuestion("You: ");
    if (!input) continue;                      // ignore empty input
    if (input.trim().toLowerCase() === "exit") {
      console.log("Goodbye!");
      break;
    }

    try {
      // invoke the chain with the user's input
      const res = await chain.invoke({ input });
      process.stdout.write("AI: ");
      printResponse(res);
    } catch (err) {
      console.error("Error calling the chain:", err);
    }
  }

  rl.close();
}

/* ----------------------------------------------------------------------------
 * Main entry: optional sample run, then start chat loop
 * ---------------------------------------------------------------------------- */
(async function main() {
  // If you want quick samples, set RUN_SAMPLE=true in .env
  if (RUN_SAMPLE) {
    await runSamples();
  }
  await chatLoop();
})();
