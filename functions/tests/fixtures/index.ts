/**
 * Test Problem Dataset - Main Export
 * Centralized access to all test problems with helper functions
 */

import type { TestProblem, ProblemType, DifficultyLevel } from './types';
import { linearEquations } from './linear-equations';
import { quadraticEquations } from './quadratic-equations';
import { wordProblems } from './word-problems';
import { fractions } from './fractions';
import { geometry } from './geometry';

// Export all problem sets
export { linearEquations } from './linear-equations';
export { quadraticEquations } from './quadratic-equations';
export { wordProblems } from './word-problems';
export { fractions } from './fractions';
export { geometry } from './geometry';
export type { TestProblem, ProblemType, DifficultyLevel } from './types';

/**
 * All test problems combined
 */
export const allProblems: TestProblem[] = [
  ...linearEquations,
  ...quadraticEquations,
  ...wordProblems,
  ...fractions,
  ...geometry,
];

/**
 * Get problems by type
 */
export function getProblemsByType(type: ProblemType): TestProblem[] {
  return allProblems.filter(p => p.type === type);
}

/**
 * Get problems by difficulty
 */
export function getProblemsByDifficulty(difficulty: DifficultyLevel): TestProblem[] {
  return allProblems.filter(p => p.difficulty === difficulty);
}

/**
 * Get a specific problem by ID
 */
export function getProblemById(id: string): TestProblem | undefined {
  return allProblems.find(p => p.id === id);
}

/**
 * Get random problem(s)
 */
export function getRandomProblem(): TestProblem {
  return allProblems[Math.floor(Math.random() * allProblems.length)];
}

export function getRandomProblems(count: number): TestProblem[] {
  const shuffled = [...allProblems].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, allProblems.length));
}

/**
 * Get random problem by type
 */
export function getRandomProblemByType(type: ProblemType): TestProblem {
  const problems = getProblemsByType(type);
  return problems[Math.floor(Math.random() * problems.length)];
}

/**
 * Get random problem by difficulty
 */
export function getRandomProblemByDifficulty(difficulty: DifficultyLevel): TestProblem {
  const problems = getProblemsByDifficulty(difficulty);
  return problems[Math.floor(Math.random() * problems.length)];
}

/**
 * Get dataset statistics
 */
export function getDatasetStats() {
  const stats = {
    total: allProblems.length,
    byType: {
      linear: linearEquations.length,
      quadratic: quadraticEquations.length,
      word_problem: wordProblems.length,
      fractions: fractions.length,
      geometry: geometry.length,
    },
    byDifficulty: {
      easy: allProblems.filter(p => p.difficulty === 'easy').length,
      medium: allProblems.filter(p => p.difficulty === 'medium').length,
      hard: allProblems.filter(p => p.difficulty === 'hard').length,
    },
  };
  return stats;
}

/**
 * Export to JSON string (for manual testing)
 */
export function exportToJSON(pretty = true): string {
  return JSON.stringify(allProblems, null, pretty ? 2 : 0);
}

/**
 * Export problem summary (text format for viewing)
 */
export function exportSummary(): string {
  let output = '📚 P4-Math Test Problem Dataset\n\n';

  const stats = getDatasetStats();
  output += `📊 Statistics:\n`;
  output += `   Total Problems: ${stats.total}\n\n`;
  output += `   By Type:\n`;
  output += `   - Linear Equations: ${stats.byType.linear}\n`;
  output += `   - Quadratic Equations: ${stats.byType.quadratic}\n`;
  output += `   - Word Problems: ${stats.byType.word_problem}\n`;
  output += `   - Fractions: ${stats.byType.fractions}\n`;
  output += `   - Geometry: ${stats.byType.geometry}\n\n`;
  output += `   By Difficulty:\n`;
  output += `   - Easy: ${stats.byDifficulty.easy}\n`;
  output += `   - Medium: ${stats.byDifficulty.medium}\n`;
  output += `   - Hard: ${stats.byDifficulty.hard}\n\n`;

  output += `${'='.repeat(70)}\n\n`;

  // Group by type
  const types: ProblemType[] = ['linear', 'quadratic', 'word_problem', 'fractions', 'geometry'];

  for (const type of types) {
    const problems = getProblemsByType(type);
    output += `\n📁 ${type.toUpperCase().replace('_', ' ')}\n`;
    output += `${'─'.repeat(70)}\n\n`;

    for (const problem of problems) {
      output += `[${problem.id}] ${problem.difficulty.toUpperCase()}\n`;
      output += `Problem: ${problem.problem.text}\n`;
      output += `Answer: ${problem.solution.answer}\n`;
      output += `\n`;
    }
  }

  return output;
}

/**
 * Export detailed problem view
 */
export function exportProblemDetails(problemId: string): string {
  const problem = getProblemById(problemId);

  if (!problem) {
    return `❌ Problem not found: ${problemId}`;
  }

  let output = '';
  output += `${'='.repeat(70)}\n`;
  output += `📝 Problem: ${problem.id}\n`;
  output += `${'='.repeat(70)}\n\n`;
  output += `Type: ${problem.type}\n`;
  output += `Difficulty: ${problem.difficulty}\n\n`;
  output += `📖 Problem Statement:\n`;
  output += `   Text: ${problem.problem.text}\n`;
  output += `   LaTeX: ${problem.problem.latex}\n\n`;
  output += `✅ Solution:\n`;
  output += `   Answer: ${problem.solution.answer}\n`;
  output += `   Steps:\n`;
  problem.solution.steps.forEach((step, i) => {
    output += `     ${i + 1}. ${step}\n`;
  });
  output += `\n`;
  output += `👨‍🎓 Sample Student Responses:\n`;
  output += `   Correct: ${problem.studentResponses.correct.join(', ')}\n`;
  output += `   Incorrect: ${problem.studentResponses.incorrect.join(', ')}\n`;
  output += `   Partial: ${problem.studentResponses.partial.join(', ')}\n\n`;
  output += `🧑‍🏫 Socratic Flow:\n`;
  output += `   Initial Questions:\n`;
  problem.socraticFlow.initialQuestions.forEach(q => {
    output += `     - ${q}\n`;
  });
  output += `\n   Hints:\n`;
  output += `     Level 1 (Gentle):\n`;
  problem.socraticFlow.hints.level1.forEach(h => {
    output += `       - ${h}\n`;
  });
  output += `     Level 2 (Direct):\n`;
  problem.socraticFlow.hints.level2.forEach(h => {
    output += `       - ${h}\n`;
  });
  output += `     Level 3 (Very Direct):\n`;
  problem.socraticFlow.hints.level3.forEach(h => {
    output += `       - ${h}\n`;
  });

  if (problem.edgeCases) {
    output += `\n⚠️  Edge Cases:\n`;
    if (problem.edgeCases.misconception) {
      output += `   Misconception: ${problem.edgeCases.misconception}\n`;
    }
    if (problem.edgeCases.multipleApproaches) {
      output += `   Multiple solution approaches possible\n`;
    }
    if (problem.edgeCases.notes) {
      output += `   Notes: ${problem.edgeCases.notes}\n`;
    }
  }

  output += `\n${'='.repeat(70)}\n`;

  return output;
}
