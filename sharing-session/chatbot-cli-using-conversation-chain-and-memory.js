require("dotenv").config();
const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
const { ConversationChain } = require("langchain/chains");
const { BufferMemory } = require("langchain/memory");
const readline = require("readline");

// 1) Setup the model
const geminiModel = new ChatGoogleGenerativeAI({
  model: process.env.GOOGLE_MODEL || "gemini-2.0-flash-lite-001",
  temperature: 0,
  maxRetries: 2,
});

// 2) Add memory
const memory = new BufferMemory();

// 3) Create a ConversationChain with memory
const conversation = new ConversationChain({
  llm: geminiModel,
  memory,
});

// 4) Setup CLI
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function askQuestion(promptText) {
  return new Promise((resolve) => rl.question(promptText, resolve));
}

async function chatLoop() {
  console.log("\n=== LangChain CLI Chatbot (with Memory) ===");
  console.log("Type 'exit' to quit.\n");

  while (true) {
    const input = await askQuestion("You: ");
    if (!input) continue;
    if (input.trim().toLowerCase() === "exit") {
      console.log("Goodbye!");
      break;
    }

    try {
      // With memory, the bot remembers past turns
      const res = await conversation.call({ input });
      console.log("AI:", res.response);
    } catch (err) {
      console.error("Error:", err);
    }
  }

  rl.close();
}

chatLoop();
