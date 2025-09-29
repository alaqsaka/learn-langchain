require("dotenv").config();
const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
const { ConversationChain } = require("langchain/chains");
const readline = require("readline");

// 1) Setup the model
const geminiModel = new ChatGoogleGenerativeAI({
  model: process.env.GOOGLE_MODEL || "gemini-2.0-flash-lite-001",
  temperature: 0,
  maxRetries: 2,
});

// 2) Create a ConversationChain (no memory yet)
const conversation = new ConversationChain({
  llm: geminiModel,
});

// 3) Setup CLI
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function askQuestion(promptText) {
  return new Promise((resolve) => rl.question(promptText, resolve));
}

async function chatLoop() {
  console.log("\n=== LangChain CLI Chatbot (ConversationChain, no memory) ===");
  console.log("Type 'exit' to quit.\n");

  while (true) {
    const input = await askQuestion("You: ");
    if (!input) continue;
    if (input.trim().toLowerCase() === "exit") {
      console.log("Goodbye!");
      break;
    }

    try {
      // Use conversation chain
      const res = await conversation.call({ input });
      console.log("AI:", res.response);
    } catch (err) {
      console.error("Error:", err);
    }
  }

  rl.close();
}

chatLoop();
