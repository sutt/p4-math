/**
 * Chat Container
 * Main chat interface layout
 */

import React from 'react';
import { MessageList } from './MessageList';
import { InputArea } from './InputArea';
import { ImageProcessing } from '../Problem/ImageProcessing';
import './ChatContainer.css';

interface ChatContainerProps {
  messages: any[]; // Will use proper Message type later
  onSendMessage: (content: string, imageURL?: string, imagePreview?: string) => void;
  loading?: boolean;
  processingImage?: boolean;
  imagePreview?: string;
}

export const ChatContainer: React.FC<ChatContainerProps> = ({
  messages,
  onSendMessage,
  loading = false,
  processingImage = false,
  imagePreview,
}) => {
  return (
    <div className="chat-container">
      <MessageList messages={messages} />
      {processingImage && <ImageProcessing duration={3000} imagePreview={imagePreview} />}
      <InputArea onSendMessage={onSendMessage} disabled={loading} />
    </div>
  );
};
