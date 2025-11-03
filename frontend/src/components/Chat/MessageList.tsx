/**
 * Message List Component
 * Scrollable list of chat messages
 */

import React, { useEffect, useRef } from 'react';
import { Message } from './Message';
import './MessageList.css';

interface MessageListProps {
  messages: any[]; // Will use proper Message type later
}

export const MessageList: React.FC<MessageListProps> = ({ messages }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="message-list">
        <div className="empty-state">
          <h2>Welcome to P4-Math!</h2>
          <p>Enter a math problem below to get started with your AI tutor.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="message-list">
      {messages.map((message) => (
        <Message key={message.id} message={message} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
};
