/**
 * Chat Container
 * Main chat interface layout
 */

import React from 'react';
import { MessageList } from './MessageList';
import { InputArea } from './InputArea';
import './ChatContainer.css';

interface ChatContainerProps {
  messages: any[]; // Will use proper Message type later
  onSendMessage: (content: string) => void;
  loading?: boolean;
}

export const ChatContainer: React.FC<ChatContainerProps> = ({
  messages,
  onSendMessage,
  loading = false,
}) => {
  return (
    <div className="chat-container">
      <MessageList messages={messages} />
      <InputArea onSendMessage={onSendMessage} disabled={loading} />
    </div>
  );
};
