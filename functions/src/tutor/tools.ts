/**
 * AI Tools for Validation and Tutoring
 * OpenAI function calling tools with Zod schemas
 */

import { z } from 'zod';
import { checkResponse } from '../validation';
import * as logger from 'firebase-functions/logger';

/**
 * Tool Schemas
 */

// check_answer tool schema
export const checkAnswerSchema = z.object({
  studentAnswer: z.string().describe('The student\'s answer to validate'),
  correctAnswer: z.string().describe('The expected correct answer'),
  problemText: z.string().optional().describe('The problem being solved (for context)'),
  problemType: z.enum(['linear', 'quadratic', 'word_problem', 'fractions', 'geometry']).optional()
    .describe('Type of math problem'),
});

export type CheckAnswerParams = z.infer<typeof checkAnswerSchema>;

// generate_hint tool schema
export const generateHintSchema = z.object({
  hintLevel: z.number().min(1).max(3).describe('Hint level: 1=gentle question, 2=concrete hint, 3=direct guidance'),
  problemText: z.string().describe('The problem being solved'),
  studentProgress: z.string().optional().describe('What the student has tried so far'),
  misconceptions: z.array(z.string()).optional().describe('Detected misconceptions to address'),
});

export type GenerateHintParams = z.infer<typeof generateHintSchema>;

// assess_progress tool schema
export const assessProgressSchema = z.object({
  problemText: z.string().describe('The problem being solved'),
  conversationSummary: z.string().describe('Summary of the conversation so far'),
  attemptsCount: z.number().min(0).describe('Number of attempts student has made'),
});

export type AssessProgressParams = z.infer<typeof assessProgressSchema>;

/**
 * Tool Definitions for OpenAI
 */

export const tools = [
  {
    type: 'function' as const,
    function: {
      name: 'check_answer',
      description: 'Validate if a student\'s answer is mathematically correct and assess their conceptual understanding. Use this when the student provides an answer to check.',
      parameters: {
        type: 'object',
        properties: {
          studentAnswer: {
            type: 'string',
            description: 'The student\'s answer to validate',
          },
          correctAnswer: {
            type: 'string',
            description: 'The expected correct answer',
          },
          problemText: {
            type: 'string',
            description: 'The problem being solved (for context)',
          },
          problemType: {
            type: 'string',
            enum: ['linear', 'quadratic', 'word_problem', 'fractions', 'geometry'],
            description: 'Type of math problem',
          },
        },
        required: ['studentAnswer', 'correctAnswer'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'generate_hint',
      description: 'Generate a progressive hint for the student. Level 1 is a gentle guiding question, level 2 is a concrete hint, level 3 is direct guidance. Use this when the student is stuck or requests help.',
      parameters: {
        type: 'object',
        properties: {
          hintLevel: {
            type: 'number',
            description: 'Hint level: 1=gentle question, 2=concrete hint, 3=direct guidance',
            minimum: 1,
            maximum: 3,
          },
          problemText: {
            type: 'string',
            description: 'The problem being solved',
          },
          studentProgress: {
            type: 'string',
            description: 'What the student has tried so far',
          },
          misconceptions: {
            type: 'array',
            items: { type: 'string' },
            description: 'Detected misconceptions to address',
          },
        },
        required: ['hintLevel', 'problemText'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'assess_progress',
      description: 'Assess the student\'s overall progress on the problem and determine next steps. Use this to evaluate if the student needs more help, should try again, or is ready to move on.',
      parameters: {
        type: 'object',
        properties: {
          problemText: {
            type: 'string',
            description: 'The problem being solved',
          },
          conversationSummary: {
            type: 'string',
            description: 'Summary of the conversation so far',
          },
          attemptsCount: {
            type: 'number',
            description: 'Number of attempts student has made',
          },
        },
        required: ['problemText', 'conversationSummary', 'attemptsCount'],
      },
    },
  },
];

/**
 * Tool Execution Functions
 */

/**
 * Execute check_answer tool
 */
export async function executeCheckAnswer(
  params: CheckAnswerParams,
  conversationHistory?: Array<{ role: string; content: string }>
): Promise<string> {
  try {
    logger.info('Executing check_answer tool', {
      studentAnswer: params.studentAnswer.substring(0, 50),
      hasProblemText: !!params.problemText,
    });

    // Validate parameters
    const validated = checkAnswerSchema.parse(params);

    // Run hybrid validation
    const result = await checkResponse(
      validated.studentAnswer,
      validated.correctAnswer,
      {
        problem: validated.problemText,
        problemType: validated.problemType,
        conversationHistory,
        tolerance: 0.001,
      }
    );

    // Format result for AI consumption
    const response = {
      isCorrect: result.isCorrect,
      partiallyCorrect: result.partiallyCorrect,
      confidence: result.confidence,
      conceptualUnderstanding: result.conceptualUnderstanding,
      partialCredit: result.partialCredit,
      feedback: result.feedback,
      reasoning: result.reasoning,
      misconceptions: result.misconceptions || [],
      nextSteps: result.nextSteps || [],
      validationMethod: result.validationMethod,
    };

    logger.info('check_answer tool result', {
      isCorrect: result.isCorrect,
      partiallyCorrect: result.partiallyCorrect,
      understanding: result.conceptualUnderstanding,
    });

    return JSON.stringify(response, null, 2);
  } catch (error) {
    logger.error('Error executing check_answer tool:', error);
    return JSON.stringify({
      error: 'Failed to validate answer',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Execute generate_hint tool
 */
export async function executeGenerateHint(params: GenerateHintParams): Promise<string> {
  try {
    logger.info('Executing generate_hint tool', {
      hintLevel: params.hintLevel,
      hasMisconceptions: !!params.misconceptions?.length,
    });

    // Validate parameters
    const validated = generateHintSchema.parse(params);

    // Generate hint based on level
    const hint = await generateHintByLevel(
      validated.hintLevel,
      validated.problemText,
      validated.studentProgress,
      validated.misconceptions
    );

    logger.info('generate_hint tool result', {
      hintLevel: validated.hintLevel,
      hintLength: hint.length,
    });

    return JSON.stringify({
      hintLevel: validated.hintLevel,
      hint,
      suggestion: getHintLevelSuggestion(validated.hintLevel),
    });
  } catch (error) {
    logger.error('Error executing generate_hint tool:', error);
    return JSON.stringify({
      error: 'Failed to generate hint',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Execute assess_progress tool
 */
export async function executeAssessProgress(params: AssessProgressParams): Promise<string> {
  try {
    logger.info('Executing assess_progress tool', {
      attemptsCount: params.attemptsCount,
    });

    // Validate parameters
    const validated = assessProgressSchema.parse(params);

    // Assess progress
    const assessment = assessStudentProgress(
      validated.problemText,
      validated.conversationSummary,
      validated.attemptsCount
    );

    logger.info('assess_progress tool result', {
      status: assessment.status,
      recommendedAction: assessment.recommendedAction,
    });

    return JSON.stringify(assessment);
  } catch (error) {
    logger.error('Error executing assess_progress tool:', error);
    return JSON.stringify({
      error: 'Failed to assess progress',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Helper: Generate hint by level
 */
async function generateHintByLevel(
  level: number,
  problem: string,
  studentProgress?: string,
  misconceptions?: string[]
): Promise<string> {
  // Import OpenAI client
  const { createChatCompletion } = await import('../services/openai');

  const progressInfo = studentProgress ? `\nStudent progress: ${studentProgress}` : '';
  const misconceptionInfo = misconceptions?.length
    ? `\nDetected misconceptions: ${misconceptions.join(', ')}`
    : '';

  const prompts = {
    1: `Generate a gentle guiding QUESTION (not an answer) for this problem: ${problem}${progressInfo}${misconceptionInfo}\n\nMake the student think without giving away the solution. Ask about their approach or understanding.`,
    2: `Generate a CONCRETE HINT (not the full solution) for this problem: ${problem}${progressInfo}${misconceptionInfo}\n\nProvide specific guidance about what operation or step to try next, but don't solve it for them.`,
    3: `Generate DIRECT GUIDANCE (almost giving the solution) for this problem: ${problem}${progressInfo}${misconceptionInfo}\n\nWalk them through the exact steps they need to take, but let them perform the final calculation.`,
  };

  const prompt = prompts[level as keyof typeof prompts] || prompts[2];

  const hint = await createChatCompletion(
    [
      {
        role: 'system',
        content: 'You are a helpful math tutor providing progressive hints. Be encouraging and supportive.',
      },
      { role: 'user', content: prompt },
    ],
    { temperature: 0.7, maxTokens: 150 }
  );

  return hint;
}

/**
 * Helper: Get suggestion for hint level
 */
function getHintLevelSuggestion(level: number): string {
  switch (level) {
    case 1:
      return 'Use this gentle question to guide the student\'s thinking.';
    case 2:
      return 'Provide this concrete hint if the student is still stuck.';
    case 3:
      return 'Give this direct guidance as a last resort before showing the solution.';
    default:
      return 'Adjust hint level based on student response.';
  }
}

/**
 * Helper: Assess student progress
 */
function assessStudentProgress(
  problem: string,
  conversationSummary: string,
  attemptsCount: number
): {
  status: 'struggling' | 'making_progress' | 'nearly_there' | 'needs_reset';
  recommendedAction: string;
  shouldEscalateHint: boolean;
  shouldOfferSolution: boolean;
  encouragement: string;
} {
  // Simple heuristics for now (can be enhanced with LLM in future)

  let status: 'struggling' | 'making_progress' | 'nearly_there' | 'needs_reset';
  let recommendedAction: string;
  let shouldEscalateHint = false;
  let shouldOfferSolution = false;

  if (attemptsCount >= 5) {
    status = 'needs_reset';
    recommendedAction = 'Consider breaking down the problem or trying a simpler example first.';
    shouldOfferSolution = true;
  } else if (attemptsCount >= 3) {
    status = 'struggling';
    recommendedAction = 'Provide more direct guidance or escalate hint level.';
    shouldEscalateHint = true;
  } else if (conversationSummary.toLowerCase().includes('almost') ||
             conversationSummary.toLowerCase().includes('close')) {
    status = 'nearly_there';
    recommendedAction = 'Student is close. Provide gentle encouragement and minimal guidance.';
  } else {
    status = 'making_progress';
    recommendedAction = 'Continue with Socratic questioning and gentle hints.';
  }

  const encouragements = {
    struggling: "I can see you're working hard on this. Let's try a different approach together.",
    making_progress: "You're making good progress! Keep thinking about it.",
    nearly_there: "You're so close! Think about what you just did.",
    needs_reset: "This is a challenging problem. Let's step back and look at it from a new angle.",
  };

  return {
    status,
    recommendedAction,
    shouldEscalateHint,
    shouldOfferSolution,
    encouragement: encouragements[status],
  };
}

/**
 * Execute tool by name
 */
export async function executeTool(
  toolName: string,
  args: any,
  conversationHistory?: Array<{ role: string; content: string }>
): Promise<string> {
  switch (toolName) {
    case 'check_answer':
      return executeCheckAnswer(args, conversationHistory);
    case 'generate_hint':
      return executeGenerateHint(args);
    case 'assess_progress':
      return executeAssessProgress(args);
    default:
      return JSON.stringify({ error: `Unknown tool: ${toolName}` });
  }
}
