import * as dotenv from 'dotenv';
dotenv.config();

import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts';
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

export async function* getStreamingResponse(input: string, messages: (HumanMessage | AIMessage)[]) {
    const stream = await chain.stream({
        input,
        messages
    });

    for await (const chunk of stream) {
        let content = '';
        if (Array.isArray(chunk?.content)) {
            content = chunk.content.map(part => {
                // Check if part is an object and has a text property
                if (typeof part === 'object' && part.hasOwnProperty('text')) {
                    return part.text;
                }
                return ''; // Return an empty string if not a text part
            }).join('');
        } else if (typeof chunk?.content === 'string') {
            content = chunk.content;
        }
        yield content;
    }
}
