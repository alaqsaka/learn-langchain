import * as dotenv from "dotenv";
dotenv.config();

import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatPromptTemplate, MessagesPlaceholder, PromptTemplate } from "@langchain/core/prompts";
import * as readline from "readline";
import { HumanMessage, AIMessage } from '@langchain/core/messages';

// setup model
const geminiModel = new ChatGoogleGenerativeAI({
    model: "gemini-1.5-flash",
    temperature: 0,
    maxRetries: 2
})

// create a chat prompt template
const chatPrompt = ChatPromptTemplate.fromMessages([
    ["system", "You are a helpful assistant."], // system role for context
    new MessagesPlaceholder("messages"),
    ["user", "{input}"]
]);

// LCEL chain: pipe prompt template output to model
const chain = chatPrompt.pipe(geminiModel);

// manual message history as array
const messages: (HumanMessage | AIMessage)[] = [];

const rl = readline.createInterface({
    input:  process.stdin,
    output: process.stdout
})

async function chat() {
    rl.question("You: ", async (input) => {
        if (input.toLowerCase() === "exit") {
            console.log("Goodbye!");
            rl.close();
            return;
        }

        // inserting user's input to the history
        messages.push(new HumanMessage(input));

        // call the chain, providing history (all previous messages)
        const response = await chain.invoke({
            input,
            messages
        });

        // print response and update the history
        console.log('AI response: ', response);
        console.log("AI response.content", response.content);
        messages.push(new AIMessage(response));

        chat();
    })
}

chat();