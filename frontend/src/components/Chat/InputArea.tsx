/**
 * Input Area Component
 * Text input for sending messages
 */

import React, { useState } from 'react';
import './InputArea.css';

interface InputAreaProps {
  onSendMessage: (content: string) => void;
  disabled?: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({ onSendMessage, disabled = false }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedInput = input.trim();
    if (!trimmedInput || disabled) return;

    onSendMessage(trimmedInput);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form className="input-area" onSubmit={handleSubmit}>
      <textarea
        className="message-input"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Enter your math problem or response..."
        disabled={disabled}
        rows={3}
      />
      <button type="submit" className="send-button" disabled={disabled || !input.trim()}>
        Send
      </button>
    </form>
  );
};
