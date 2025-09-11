
import { Server, Socket } from "socket.io";
import type { Server as HTTPServer } from "http";
import type { NextApiRequest, NextApiResponse } from "next";
import type { Socket as NetSocket } from "net";
import { AIMessage, HumanMessage } from "@langchain/core/messages";
import { getStreamingResponse } from "../../lib/chatbot";

// Define a custom NextApiResponse type that includes the socket
interface NextApiResponseWithSocket extends NextApiResponse {
  socket: NetSocket & {
    server: HTTPServer & {
      io?: Server;
    };
  };
}

export default function socketHandler(req: NextApiRequest, res: NextApiResponseWithSocket) {
  // If a socket server is already running, do nothing
  if (res.socket.server.io) {
    console.log("Socket is already running");
    res.end();
    return;
  }

  console.log("Setting up new Socket.IO server");
  // Create a new Socket.IO server and attach it to the HTTP server
  const io = new Server(res.socket.server);
  res.socket.server.io = io;

  // Handle new client connections
  io.on("connection", (socket: Socket) => {
    console.log(`Client connected: ${socket.id}`);

    // Handle incoming chat messages
    socket.on("chat-message", async (msg: { message: string, history: { role: string, content: string }[] }) => {
      try {
        // Convert history from the client to LangChain message objects
        const chatHistory = msg.history.map(item => 
          item.role === 'human' ? new HumanMessage(item.content) : new AIMessage(item.content)
        );

        // Get the streaming response from the chatbot
        const stream = getStreamingResponse(msg.message, chatHistory);

        let fullResponse = "";
        for await (const chunk of stream) {
          fullResponse += chunk;
          // Emit each chunk to the client
          socket.emit("chat-token", chunk);
        }
        
        // Signal the end of the stream
        socket.emit("stream-end");

      } catch (error) {
        console.error("Error during chat streaming:", error);
        socket.emit("error", "An error occurred while processing your message.");
      }
    });

    // Handle client disconnections
    socket.on("disconnect", () => {
      console.log(`Client disconnected: ${socket.id}`);
    });
  });

  res.end();
}
