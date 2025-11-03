/**
 * Tutor API Service
 * Handles communication with Cloud Functions
 */

import { functions } from './firebase';
import { httpsCallable } from 'firebase/functions';

interface ChatRequest {
  sessionId: string;
  message: string;
  userId?: string;
}

interface ChatResponse {
  message: string;
  sessionId: string;
  timestamp: number;
}

const chatFunction = httpsCallable<ChatRequest, ChatResponse>(functions, 'chat');

export const sendChatMessage = async (sessionId: string, message: string): Promise<ChatResponse> => {
  try {
    const result = await chatFunction({
      sessionId,
      message,
    });

    return result.data;
  } catch (error: any) {
    console.error('API call failed:', error);
    throw new Error(error.message || 'Failed to send message');
  }
};
