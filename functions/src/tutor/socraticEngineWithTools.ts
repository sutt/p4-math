/**
 * Socratic Engine with AI Tools
 * Enhanced version that uses OpenAI function calling
 */

import { createChatCompletionWithTools } from '../services/openai';
import { SOCRATIC_SYSTEM_PROMPT } from './prompts';
import { tools, executeTool } from './tools';
import * as logger from 'firebase-functions/logger';

interface Message {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  tool_call_id?: string;
  name?: string;
}

interface ConversationContext {
  messages: Message[];
  hintCount: number;
  currentProblem?: {
    text: string;
    expectedAnswer?: string;
    problemType?: string;
  };
}

interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

/**
 * Generate Socratic response with AI tool calling
 * The AI can choose to call validation, hint generation, or progress assessment tools
 */
export async function generateSocraticResponseWithTools(
  studentMessage: string,
  context: ConversationContext = { messages: [], hintCount: 0 }
): Promise<{
  response: string;
  updatedContext: ConversationContext;
  toolCalls?: Array<{ tool: string; result: any }>;
}> {
  try {
    // Build conversation messages
    const messages: Message[] = [
      { role: 'system', content: enhanceSystemPrompt(SOCRATIC_SYSTEM_PROMPT, context) },
      ...context.messages,
      { role: 'user', content: studentMessage },
    ];

    logger.info('Generating Socratic response with tools', {
      messageCount: messages.length,
      hintCount: context.hintCount,
      hasProblem: !!context.currentProblem,
    });

    // Call OpenAI with tools (AI decides if/when to use them)
    const completion = await createChatCompletionWithTools(
      messages,
      tools,
      {
        temperature: 0.7,
        maxTokens: 500,
        toolChoice: 'auto', // Let AI decide when to use tools
      }
    );

    const toolCallsExecuted: Array<{ tool: string; result: any }> = [];

    // Check if AI wants to call tools
    if (completion.tool_calls && completion.tool_calls.length > 0) {
      logger.info('AI requested tool calls', {
        toolCount: completion.tool_calls.length,
        tools: completion.tool_calls.map((tc: any) => tc.function.name),
      });

      // Execute each tool call
      for (const toolCall of completion.tool_calls as ToolCall[]) {
        const toolName = toolCall.function.name;
        const toolArgs = JSON.parse(toolCall.function.arguments);

        logger.info('Executing tool', { toolName, args: toolArgs });

        // Execute the tool
        const toolResult = await executeTool(
          toolName,
          toolArgs,
          context.messages.filter(m => m.role !== 'system')
        );

        toolCallsExecuted.push({
          tool: toolName,
          result: JSON.parse(toolResult),
        });

        // Add tool call and result to messages
        messages.push({
          role: 'assistant',
          content: completion.content || '',
          // Note: tool_calls would be added here in full implementation
        });

        messages.push({
          role: 'tool',
          content: toolResult,
          tool_call_id: toolCall.id,
          name: toolName,
        });
      }

      // Get final response from AI after tool execution
      const finalCompletion = await createChatCompletionWithTools(
        messages,
        tools,
        {
          temperature: 0.7,
          maxTokens: 500,
          toolChoice: 'none', // Don't call tools again
        }
      );

      const finalResponse = finalCompletion.content || 'I need more information to help you.';

      // Update context
      const updatedContext: ConversationContext = {
        messages: [
          ...context.messages,
          { role: 'user', content: studentMessage },
          { role: 'assistant', content: finalResponse },
        ],
        hintCount: context.hintCount + (toolCallsExecuted.some(tc => tc.tool === 'generate_hint') ? 1 : 0),
        currentProblem: context.currentProblem,
      };

      logger.info('Socratic response with tools generated', {
        toolsUsed: toolCallsExecuted.map(tc => tc.tool),
        hintCount: updatedContext.hintCount,
      });

      return {
        response: finalResponse,
        updatedContext,
        toolCalls: toolCallsExecuted,
      };
    } else {
      // No tools called, just regular response
      const response = completion.content || 'Let me help you with that.';

      const updatedContext: ConversationContext = {
        messages: [
          ...context.messages,
          { role: 'user', content: studentMessage },
          { role: 'assistant', content: response },
        ],
        hintCount: context.hintCount,
        currentProblem: context.currentProblem,
      };

      logger.info('Socratic response generated (no tools)', {
        responseLength: response.length,
      });

      return {
        response,
        updatedContext,
      };
    }
  } catch (error) {
    logger.error('Error generating Socratic response with tools:', error);
    throw new Error('Failed to generate tutor response');
  }
}

/**
 * Enhance system prompt with problem context
 */
function enhanceSystemPrompt(basePrompt: string, context: ConversationContext): string {
  let enhanced = basePrompt;

  if (context.currentProblem) {
    enhanced += `\n\nCURRENT PROBLEM CONTEXT:
- Problem: ${context.currentProblem.text}
- Expected Answer: ${context.currentProblem.expectedAnswer || 'unknown'}
- Problem Type: ${context.currentProblem.problemType || 'unknown'}
- Hints Given: ${context.hintCount}

You have access to these tools:
1. check_answer - Validate student answers and assess understanding
2. generate_hint - Create progressive hints (levels 1-3)
3. assess_progress - Evaluate overall problem-solving progress

Use these tools strategically:
- Call check_answer when student provides an answer
- Call generate_hint when student is stuck or requests help
- Call assess_progress to determine if student needs different approach

Remember: Use Socratic questioning. Guide, don't tell.`;
  }

  return enhanced;
}

/**
 * Start tutoring session with tools
 */
export async function startTutoringSessionWithTools(
  problem: string,
  expectedAnswer?: string
): Promise<{
  response: string;
  context: ConversationContext;
}> {
  logger.info('Starting tutoring session with tools', { problem });

  const initialMessage = `I need help with this problem: ${problem}`;

  const result = await generateSocraticResponseWithTools(initialMessage, {
    messages: [],
    hintCount: 0,
    currentProblem: {
      text: problem,
      expectedAnswer,
    },
  });

  return {
    response: result.response,
    context: result.updatedContext,
  };
}
