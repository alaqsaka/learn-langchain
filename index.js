const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
const dotenv = require("dotenv");
const { PromptTemplate } = require('@langchain/core/prompts')
const { LLMChain } = require("langchain/chains"); 
dotenv.config();

const geminiModel = new ChatGoogleGenerativeAI({
    model: "gemini-1.5-flash",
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
    inputVariables: ["input"],
});

const chain = new LLMChain({
  llm: geminiModel,
  prompt,
});

async function chatWithBot(userInput) {
    const response = await chain.call({
        input: userInput
    });
    console.log('AI: ', response.text);
}
  
chatWithBot("Hello, how are you?");
chatWithBot('Can you tell me a joke?');
// run();