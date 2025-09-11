import * as dotenv from 'dotenv';
dotenv.config();

import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts';
import * as readline from 'readline';
import { HumanMessage, AIMessage } from '@langchain/core/messages';

// setup gemini model with streaming enabled
const geminiModel = new ChatGoogleGenerativeAI({
    model: "gemini-1.5-flash",
    temperature: 0,
    maxRetries: 2,
    streaming: true, // streaming to true to enable it
})

// chat template with message history placeholder
const chatPrompt = ChatPromptTemplate.fromMessages([
    ["system", "You are a helpful assitant."],
    new MessagesPlaceholder("messages"),
    ["user", "{input}"]
]);

const chain = chatPrompt.pipe(geminiModel);

const messages: (HumanMessage | AIMessage)[] = [];

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

async function chat() { 
    rl.question("You: ", async (input) => {
        if (input.toLowerCase() === "exit") {
            console.log("Goodbye!");
            rl.close();
            return;
        }

        messages.push(new HumanMessage(input));

        // streaming response handler
        let aiResponse = "";
        const stream = await chain.stream({
            input,
            messages
        });

        process.stdout.write("AI: ");

        for await (const chunk of stream) {
            let content = '';
            if (Array.isArray(chunk?.content)) {
                content = chunk.content.map(part => {
                    // Check if part is an object and has a text property
                    if (typeof part === 'object' && part.hasOwnProperty('text')) {
                        return part;
                    }
                    return ''; // Return an empty string if not a text part
                }).join('');
            } else if (typeof chunk?.content === 'string') {
                content = chunk.content;
            }
            
            aiResponse += content;
            process.stdout.write(content);
        }

       
        // Add a newline after the full response is streamed
        process.stdout.write("\n");

        // The AIMessage constructor expects an object with a 'content' property
        // so we need to pass the full response content inside of an object
        messages.push(new AIMessage({ content: aiResponse }));

        chat();
    })
}

chat();