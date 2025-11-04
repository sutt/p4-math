/**
 * Tutor API Service
 * Handles communication with Cloud Functions
 */

import { functions } from './firebase';
import { httpsCallable } from 'firebase/functions';

interface ChatMessage {
  role: string;
  content: string;
}

interface ChatRequest {
  sessionId: string;
  message: string;
  userId?: string;
  conversationHistory?: ChatMessage[];
  imageURL?: string;
}

interface ChatResponse {
  message: string;
  sessionId: string;
  timestamp: number;
  extractedProblem?: {
    text: string;
    latex?: string;
    confidence: string;
    problemType?: string;
  };
}

const chatFunction = httpsCallable<ChatRequest, ChatResponse>(functions, 'chat');

export const sendChatMessage = async (
  sessionId: string,
  message: string,
  conversationHistory: ChatMessage[] = [],
  imageURL?: string
): Promise<ChatResponse> => {
  try {
    const result = await chatFunction({
      sessionId,
      message,
      conversationHistory,
      imageURL,
    });

    return result.data;
  } catch (error: any) {
    console.error('API call failed:', error);
    throw new Error(error.message || 'Failed to send message');
  }
};
