/**
 * LLM-Based Validator
 * Uses OpenAI to assess conceptual understanding and partial correctness
 */

import { createChatCompletion } from '../services/openai';
import * as logger from 'firebase-functions/logger';

export interface LLMValidationResult {
  conceptualUnderstanding: 'good' | 'partial' | 'poor';
  partialCredit: number; // 0-1 scale
  reasoning: string;
  misconceptions?: string[];
  nextSteps?: string[];
  confidence: number; // 0-1 scale
}

const VALIDATION_SYSTEM_PROMPT = `You are a math education expert assessing student responses.

Your job is to evaluate:
1. Conceptual understanding (do they understand the underlying concept?)
2. Partial correctness (did they get part of it right?)
3. Common misconceptions (are they making typical errors?)

Respond with a structured assessment in JSON format:
{
  "conceptualUnderstanding": "good" | "partial" | "poor",
  "partialCredit": 0.0 to 1.0,
  "reasoning": "brief explanation of assessment",
  "misconceptions": ["list any misconceptions detected"],
  "nextSteps": ["suggestions for what student should focus on"],
  "confidence": 0.0 to 1.0
}

Be generous with partial credit. If a student shows any understanding, reflect that.`;

/**
 * Validate student response using LLM for conceptual understanding
 */
export async function validateWithLLM(
  studentResponse: string,
  correctAnswer: string,
  problemContext?: {
    problem: string;
    problemType?: string;
    conversationHistory?: Array<{ role: string; content: string }>;
  }
): Promise<LLMValidationResult> {
  try {
    const contextInfo = problemContext?.problem
      ? `Problem: ${problemContext.problem}\n`
      : '';

    const historyInfo = problemContext?.conversationHistory?.length
      ? `\n\nConversation history:\n${problemContext.conversationHistory
          .map(msg => `${msg.role}: ${msg.content}`)
          .join('\n')}`
      : '';

    const prompt = `${contextInfo}Correct Answer: ${correctAnswer}
Student Response: "${studentResponse}"${historyInfo}

Assess the student's conceptual understanding and partial correctness. Return only valid JSON.`;

    logger.info('Running LLM validation', {
      studentResponseLength: studentResponse.length,
      hasProblemContext: !!problemContext?.problem,
      hasHistory: !!problemContext?.conversationHistory?.length,
    });

    const response = await createChatCompletion(
      [
        { role: 'system', content: VALIDATION_SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
      {
        temperature: 0.3, // Lower temperature for more consistent validation
        maxTokens: 300,
      }
    );

    // Parse LLM response
    const result = parseValidationResponse(response);

    logger.info('LLM validation complete', {
      conceptualUnderstanding: result.conceptualUnderstanding,
      partialCredit: result.partialCredit,
      confidence: result.confidence,
    });

    return result;
  } catch (error) {
    logger.error('LLM validation error:', error);

    // Return conservative fallback
    return {
      conceptualUnderstanding: 'partial',
      partialCredit: 0.5,
      reasoning: 'Could not complete LLM validation',
      confidence: 0.3,
    };
  }
}

/**
 * Parse and validate LLM response
 */
function parseValidationResponse(response: string): LLMValidationResult {
  try {
    // Try to extract JSON from response (handle markdown code blocks)
    let jsonStr = response.trim();

    // Remove markdown code blocks if present
    if (jsonStr.startsWith('```')) {
      const match = jsonStr.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
      if (match) {
        jsonStr = match[1];
      }
    }

    const parsed = JSON.parse(jsonStr);

    // Validate and normalize
    return {
      conceptualUnderstanding: validateUnderstanding(parsed.conceptualUnderstanding),
      partialCredit: normalizeScore(parsed.partialCredit),
      reasoning: String(parsed.reasoning || 'No reasoning provided'),
      misconceptions: Array.isArray(parsed.misconceptions) ? parsed.misconceptions : undefined,
      nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps : undefined,
      confidence: normalizeScore(parsed.confidence || 0.5),
    };
  } catch (error) {
    logger.warn('Failed to parse LLM validation response', { error, response });

    // Fallback: try to extract understanding from text
    const understanding = extractUnderstandingFromText(response);

    return {
      conceptualUnderstanding: understanding,
      partialCredit: understanding === 'good' ? 0.7 : understanding === 'partial' ? 0.4 : 0.1,
      reasoning: response.substring(0, 200),
      confidence: 0.4, // Lower confidence for unparsed response
    };
  }
}

/**
 * Validate understanding level
 */
function validateUnderstanding(value: any): 'good' | 'partial' | 'poor' {
  if (value === 'good' || value === 'partial' || value === 'poor') {
    return value;
  }
  return 'partial'; // Default
}

/**
 * Normalize score to 0-1 range
 */
function normalizeScore(value: any): number {
  const num = Number(value);
  if (isNaN(num)) return 0.5;
  return Math.max(0, Math.min(1, num));
}

/**
 * Extract understanding from unstructured text response
 */
function extractUnderstandingFromText(text: string): 'good' | 'partial' | 'poor' {
  const lower = text.toLowerCase();

  if (lower.includes('good understanding') || lower.includes('fully understands')) {
    return 'good';
  }
  if (lower.includes('poor understanding') || lower.includes('does not understand')) {
    return 'poor';
  }
  return 'partial';
}
