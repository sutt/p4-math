/**
 * Math Validation Service
 * Uses mathjs to validate student answers and intermediate steps
 */

import { create, all, MathNode } from 'mathjs';
import type { ValidationResult, StepValidationResult, ValidationContext } from './types';

const math = create(all);

/**
 * Normalize a math expression for comparison
 */
function normalizeExpression(expr: string): string {
  try {
    // Remove whitespace
    let normalized = expr.trim();

    // Handle common formats like "x = 4" -> "4"
    const equalsMatch = normalized.match(/^[a-z]\s*=\s*(.+)$/i);
    if (equalsMatch) {
      normalized = equalsMatch[1].trim();
    }

    // Parse and simplify
    const node = math.parse(normalized);
    const simplified = math.simplify(node);

    return simplified.toString();
  } catch (error) {
    // If parsing fails, return original
    return expr.trim();
  }
}

/**
 * Extract numeric value from expression
 */
function extractNumericValue(expr: string): number | null {
  try {
    const normalized = normalizeExpression(expr);
    const evaluated = math.evaluate(normalized);

    if (typeof evaluated === 'number') {
      return evaluated;
    }

    // Handle fractions
    if (evaluated && typeof evaluated === 'object' && 'n' in evaluated && 'd' in evaluated) {
      return (evaluated as any).n / (evaluated as any).d;
    }

    return null;
  } catch (error) {
    return null;
  }
}

/**
 * Check if two expressions are mathematically equivalent
 */
export function validateEquivalence(
  studentAnswer: string,
  correctAnswer: string,
  context: ValidationContext = {}
): ValidationResult {
  const tolerance = context.tolerance ?? 0.001;

  try {
    // Normalize both expressions
    const normalizedStudent = normalizeExpression(studentAnswer);
    const normalizedCorrect = normalizeExpression(correctAnswer);

    // Try exact symbolic comparison first
    try {
      const studentNode = math.parse(normalizedStudent);
      const correctNode = math.parse(normalizedCorrect);

      // Check if they simplify to the same form
      const studentSimplified = math.simplify(studentNode).toString();
      const correctSimplified = math.simplify(correctNode).toString();

      if (studentSimplified === correctSimplified) {
        return {
          isCorrect: true,
          confidence: 1.0,
          feedback: 'Correct!',
          normalizedAnswer: studentSimplified,
          details: {
            studentValue: studentSimplified,
            expectedValue: correctSimplified,
            method: 'symbolic',
          },
        };
      }
    } catch (symbolicError) {
      // Fall through to numeric comparison
    }

    // Try numeric comparison with tolerance
    const studentValue = extractNumericValue(studentAnswer);
    const correctValue = extractNumericValue(correctAnswer);

    if (studentValue !== null && correctValue !== null) {
      const difference = Math.abs(studentValue - correctValue);
      const isCorrect = difference <= tolerance;

      return {
        isCorrect,
        confidence: isCorrect ? 0.95 : 0.9, // Slightly lower confidence for numeric
        feedback: isCorrect ? 'Correct!' : 'Not quite right.',
        normalizedAnswer: studentValue.toString(),
        details: {
          studentValue,
          expectedValue: correctValue,
          method: 'numeric',
        },
      };
    }

    // If we can't evaluate numerically, fall back to string comparison
    const isExactMatch = normalizedStudent === normalizedCorrect;

    return {
      isCorrect: isExactMatch,
      confidence: isExactMatch ? 0.8 : 0.7, // Lower confidence for string match
      feedback: isExactMatch ? 'Correct!' : 'Not quite right.',
      normalizedAnswer: normalizedStudent,
      details: {
        studentValue: normalizedStudent,
        expectedValue: normalizedCorrect,
        method: 'exact',
      },
    };
  } catch (error) {
    return {
      isCorrect: false,
      confidence: 0.5,
      feedback: 'Could not validate answer.',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error',
      },
    };
  }
}

/**
 * Validate if a step is mathematically valid
 * Checks if the student's current step follows logically from the previous step
 */
export function validateStep(
  previousExpression: string,
  currentExpression: string,
  context: ValidationContext = {}
): StepValidationResult {
  try {
    // Normalize both expressions
    const prevNormalized = normalizeExpression(previousExpression);
    const currNormalized = normalizeExpression(currentExpression);

    // Parse both expressions
    const prevNode = math.parse(prevNormalized);
    const currNode = math.parse(currNormalized);

    // Check if they're equivalent (student might have just rewritten)
    const prevSimplified = math.simplify(prevNode).toString();
    const currSimplified = math.simplify(currNode).toString();

    if (prevSimplified === currSimplified) {
      return {
        isValid: true,
        isCorrectDirection: true,
        confidence: 1.0,
        feedback: 'Valid step (equivalent form).',
      };
    }

    // For equations, check if both sides maintain equality
    if (isEquation(prevNormalized) && isEquation(currNormalized)) {
      const prevIsBalanced = checkEquationBalance(prevNormalized);
      const currIsBalanced = checkEquationBalance(currNormalized);

      if (prevIsBalanced && currIsBalanced) {
        // Both equations are balanced, step is valid
        // Check if we're moving toward solution (expression getting simpler)
        const isSimplifying = isSimplificationStep(prevNode, currNode);

        return {
          isValid: true,
          isCorrectDirection: isSimplifying,
          confidence: 0.9,
          feedback: isSimplifying
            ? 'Valid step, moving toward solution.'
            : 'Valid transformation, but consider simplifying.',
          details: {
            operation: detectOperation(prevNormalized, currNormalized),
          },
        };
      }
    }

    // For non-equation expressions, check if transformation is valid
    const prevValue = extractNumericValue(previousExpression);
    const currValue = extractNumericValue(currentExpression);

    if (prevValue !== null && currValue !== null) {
      const tolerance = context.tolerance ?? 0.001;
      const isEquivalent = Math.abs(prevValue - currValue) <= tolerance;

      return {
        isValid: isEquivalent,
        isCorrectDirection: true,
        confidence: 0.85,
        feedback: isEquivalent
          ? 'Valid step.'
          : 'This step changes the value.',
      };
    }

    // Couldn't validate definitively
    return {
      isValid: true, // Generous validation - assume valid if we can't prove invalid
      isCorrectDirection: true,
      confidence: 0.6,
      feedback: 'Step appears valid.',
    };
  } catch (error) {
    return {
      isValid: false,
      isCorrectDirection: false,
      confidence: 0.5,
      feedback: 'Could not validate step.',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error',
      },
    };
  }
}

/**
 * Check if expression is an equation (contains =)
 */
function isEquation(expr: string): boolean {
  return expr.includes('=') && !expr.startsWith('=');
}

/**
 * Check if an equation is balanced (both sides equal)
 */
function checkEquationBalance(equation: string): boolean {
  try {
    const parts = equation.split('=');
    if (parts.length !== 2) return false;

    const leftValue = extractNumericValue(parts[0]);
    const rightValue = extractNumericValue(parts[1]);

    if (leftValue !== null && rightValue !== null) {
      return Math.abs(leftValue - rightValue) <= 0.001;
    }

    // For symbolic equations, can't easily verify balance
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Detect what operation was performed between steps
 */
function detectOperation(prev: string, curr: string): string {
  // Simple heuristic - could be enhanced
  if (prev.includes('+') && !curr.includes('+')) {
    return 'addition/subtraction';
  }
  if (prev.includes('*') && !curr.includes('*')) {
    return 'multiplication/division';
  }
  if (prev.includes('^') && !curr.includes('^')) {
    return 'exponentiation';
  }
  return 'simplification';
}

/**
 * Check if we're simplifying (moving toward solution)
 */
function isSimplificationStep(prevNode: MathNode, currNode: MathNode): boolean {
  try {
    // Count operators - fewer operators usually means simpler
    const prevOps = countOperators(prevNode);
    const currOps = countOperators(currNode);

    return currOps <= prevOps;
  } catch (error) {
    return true; // Default to assuming progress
  }
}

/**
 * Count operators in a math node
 */
function countOperators(node: MathNode): number {
  let count = 0;

  node.forEach((child: MathNode, path: string, parent: MathNode) => {
    if (child.type === 'OperatorNode' || child.type === 'FunctionNode') {
      count++;
    }
  });

  return count;
}

/**
 * Validate multiple possible answers (for partial credit scenarios)
 */
export function validateMultipleChoice(
  studentAnswer: string,
  possibleAnswers: string[],
  context: ValidationContext = {}
): ValidationResult {
  const results = possibleAnswers.map(answer =>
    validateEquivalence(studentAnswer, answer, context)
  );

  // Return the best match
  const bestResult = results.reduce((best, current) =>
    current.confidence > best.confidence ? current : best
  );

  return bestResult;
}
