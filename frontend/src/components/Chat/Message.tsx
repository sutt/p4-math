/**
 * Message Component
 * Individual message display
 */

import React from 'react';
import './Message.css';

interface MessageProps {
  message: {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: number;
  };
}

export const Message: React.FC<MessageProps> = ({ message }) => {
  const { role, content } = message;

  return (
    <div className={`message message-${role}`}>
      <div className="message-content">{content}</div>
    </div>
  );
};
