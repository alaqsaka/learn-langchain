const readline =  require('readline');
const { chain } = require('./main');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
})

async function chat() { 
    rl.question("You: ", async (input) => {
        if (input.toLowerCase() === "exit") {
            console.log("Goodbye!");
            rl.close();
            return;
        }

        try {
            const response = await chain.invoke({ input });
            console.log("AI: ", response);
        } catch (err) {
            console.error("Error: ", err);
        }

        chat();
    });
}

chat();