const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
const dotenv = require("dotenv");
const { PromptTemplate } = require('@langchain/core/prompts')
dotenv.config();

const geminiModel = new ChatGoogleGenerativeAI({
    model: "gemini-2.0-flash-lite-001",
    temperature: 0,
    maxRetries: 2,
});

async function run() {
    const response = await geminiModel.call([
      { role: "user", content: "Say hello in a creative way!" }
    ]);
    console.log(response);
}

const prompt = new PromptTemplate({
    template: "User said: {input}\nAI response:",
    inputVariables: ["input"]
});

// Use LCEL to create the chain
const chain = prompt.pipe(geminiModel);

async function run() {
    let response = await chain.invoke({ input: "Say hello in a creative way!" });
    console.log(response);
    response = await chain.invoke({ input: "Can you tell me a joke?" })
    console.log(response);
}

// run();

module.exports = { chain };