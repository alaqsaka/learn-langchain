import React from 'react';

export interface MessageProps {
  role: 'user' | 'bot';
  content: string;
}

const Message: React.FC<MessageProps> = ({ role, content }) => {
  const bgColor = role === 'user' ? 'bg-blue-500' : 'bg-gray-700';
  const align = role === 'user' ? 'self-end' : 'self-start';
  const textColor = 'text-white';

  return (
    <div className={`w-full flex ${role === 'user' ? 'justify-end' : 'justify-start'}`}>
        <div className={`max-w-lg rounded-lg px-4 py-2 ${bgColor} ${textColor}`}>
            <p>{content}</p>
        </div>
    </div>
  );
};

export default Message;
