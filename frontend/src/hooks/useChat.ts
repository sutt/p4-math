/**
 * useChat Hook
 * Manages chat state and message handling
 */

import { useState, useCallback } from 'react';
import type { Message } from '../types';

export const useChat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [processingImage, setProcessingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [sessionId] = useState(() => `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

  const addMessage = useCallback((message: Omit<Message, 'id'>) => {
    const newMessage: Message = {
      ...message,
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    setMessages((prev) => [...prev, newMessage]);
    return newMessage;
  }, []);

  const sendMessage = useCallback(async (content: string, imageURL?: string, imagePreviewURL?: string) => {
    // Add user message immediately (with image if present)
    const userMessageContent = imageURL
      ? `${content}\n[Image uploaded]`
      : content;

    const userMsg = addMessage({
      role: 'user',
      content: userMessageContent,
      timestamp: Date.now(),
    });

    setLoading(true);

    // Show image processing animation if image is provided
    if (imageURL) {
      setProcessingImage(true);
      setImagePreview(imagePreviewURL);
    }

    try {
      // Dynamically import to avoid circular dependencies
      const { sendChatMessage } = await import('../services/tutorApi');

      // Build conversation history (exclude system messages)
      const conversationHistory = messages
        .filter(msg => msg.role !== 'system')
        .map(msg => ({
          role: msg.role,
          content: msg.content,
        }));

      const response = await sendChatMessage(
        sessionId,
        content,
        conversationHistory,
        imageURL
      );

      // Hide image processing animation
      setProcessingImage(false);
      setImagePreview(undefined);

      // If image was processed, update user's message to include extracted text
      // and show extracted problem in chat
      if (response.extractedProblem) {
        // Update the user's message to include extracted problem text
        // This ensures it's available in conversation history for subsequent turns
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === userMsg.id
              ? {
                  ...msg,
                  content: `[Extracted from image]\n${response.extractedProblem!.text}\n\n${content}`,
                }
              : msg
          )
        );

        // Also show extracted problem as a system message for user visibility
        addMessage({
          role: 'system',
          content: `📸 Extracted from image:\n"${response.extractedProblem.text}"${
            response.extractedProblem.latex && response.extractedProblem.latex !== response.extractedProblem.text
              ? `\n\nLaTeX: ${response.extractedProblem.latex}`
              : ''
          }\n\n(Confidence: ${response.extractedProblem.confidence})`,
          timestamp: Date.now(),
        });
      }

      addMessage({
        role: 'assistant',
        content: response.message,
        timestamp: response.timestamp,
      });
    } catch (error) {
      console.error('Error sending message:', error);
      addMessage({
        role: 'system',
        content: 'Error: Failed to send message. Please try again.',
        timestamp: Date.now(),
      });
    } finally {
      setLoading(false);
      setProcessingImage(false);
      setImagePreview(undefined);
    }
  }, [addMessage, sessionId, messages]);

  const clearChat = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    messages,
    loading,
    processingImage,
    imagePreview,
    sessionId,
    sendMessage,
    clearChat,
  };
};
