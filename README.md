# LangChain Learning Project

This project is a collection of examples and exercises created while learning the LangChain.js library.

## File Descriptions

*   `index.js`: The initial file created to learn the basics of LangChain. It may contain deprecated code.
*   `main.js`: A refactored version of `index.js`, updated to use the latest LangChain.js practices.
*   `simple-cli-chatbot.js`: A simple command-line chatbot built using LangChain.js.
*   `simple-chatbot-with-memory/chatbot.ts`: A simple command-line chatbot with memory built using LangChain.js.

## Setup and Running

### Simple CLI Chatbot

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Set up environment variables:**
    Create a `.env` file and add your API keys (e.g., for Google Gemini).

3.  **Run the files:**
    You can run each file individually using `node`:
    ```bash
    node index.js
    node main.js
    node simple-cli-chatbot.js
    ```

### Simple Chatbot with Memory

1.  **Navigate to the project directory:**
    ```bash
    cd simple-chatbot-with-memory
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file and add your API keys (e.g., for Google Gemini).

4.  **Run the chatbot:**
    ```bash
    npx ts-node chatbot.ts
    ```
