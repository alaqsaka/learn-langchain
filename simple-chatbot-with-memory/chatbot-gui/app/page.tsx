"use client"; // This is a client component

import React, { useState, useEffect, useRef } from 'react';
import io, { Socket } from 'socket.io-client';
import MessageList from '../components/MessageList';
import MessageInput from '../components/MessageInput';
import { MessageProps } from '../components/Message';

let socket: Socket;

const Home: React.FC = () => {
  const [messages, setMessages] = useState<MessageProps[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isThinking, setIsThinking] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    // Scroll to bottom whenever messages change, including the thinking indicator
    scrollToBottom();
  }, [messages, isThinking]);

  useEffect(() => {
    // Connect to the socket server
    const socketInitializer = async () => {
      // We call our own API route to initialize the socket
      await fetch('/api/socket');
      
      socket = io();

      socket.on('connect', () => {
        console.log('Connected to socket server');
        setIsConnected(true);
      });

      socket.on('disconnect', () => {
        console.log('Disconnected from socket server');
        setIsConnected(false);
      });

      socket.on('chat-token', (token: string) => {
        if (isThinking) {
          setIsThinking(false);
        }
        setMessages(prevMessages => {
          const lastMessage = prevMessages[prevMessages.length - 1];
          if (lastMessage && lastMessage.role === 'bot') {
            // Append the token to the last message
            const updatedMessages = [...prevMessages];
            updatedMessages[updatedMessages.length - 1] = {
              ...lastMessage,
              content: lastMessage.content + token,
            };
            return updatedMessages;
          } else {
            // Start a new message from the bot
            return [...prevMessages, { role: 'bot', content: token }];
          }
        });
      });

      socket.on('stream-end', () => {
        console.log('Streaming finished.');
        setIsThinking(false);
      });
      
      socket.on('error', (errorMsg: string) => {
        console.error('Socket Error:', errorMsg);
        setIsThinking(false);
        setMessages(prev => [...prev, {role: 'bot', content: `Error: ${errorMsg}`}]);
      });
    };

    socketInitializer();

    // Disconnect on component unmount
    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, []); // Empty dependency array means this effect runs once on mount

  const handleSend = (message: string) => {
    if (socket && isConnected) {
      const userMessage: MessageProps = { role: 'user', content: message };
      setMessages(prevMessages => [...prevMessages, userMessage]);
      setIsThinking(true);

      // Prepare history for the backend
      const history = messages.map(msg => ({
        role: msg.role === 'user' ? 'human' : 'ai',
        content: msg.content
      }));

      socket.emit('chat-message', { message, history });
    } else {
      console.error('Socket not connected.');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      <header className="p-4 border-b border-gray-700 text-center">
        <h1 className="text-xl font-bold">Chatbot GUI</h1>
        <p className={`text-sm ${isConnected ? 'text-green-500' : 'text-red-500'}`}>
          {isConnected ? 'Connected' : 'Disconnected'}
        </p>
      </header>
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <MessageList messages={messages} isThinking={isThinking} />
            <div ref={messagesEndRef} />
        </div>
        <MessageInput onSend={handleSend} />
      </main>
    </div>
  );
};

export default Home;
