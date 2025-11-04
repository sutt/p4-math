/**
 * Manual Test Script
 * View and explore the test problem dataset
 */

import {
  exportSummary,
  exportProblemDetails,
  getDatasetStats,
  getProblemsByType,
  getProblemsByDifficulty,
  getRandomProblem,
} from './fixtures';

// Get command line arguments
const args = process.argv.slice(2);
const command = args[0];
const param = args[1];

function printHelp() {
  console.log(`
📚 P4-Math Test Problem Dataset - Manual Test Tool

Usage:
  npm run test:manual [command] [parameter]

Commands:
  summary              Show overview of all problems
  stats                Show dataset statistics
  list <type>          List problems by type
                       Types: linear, quadratic, word_problem, fractions, geometry
  difficulty <level>   List problems by difficulty
                       Levels: easy, medium, hard
  view <id>            View detailed problem information
  random               Show a random problem
  help                 Show this help message

Examples:
  npm run test:manual summary
  npm run test:manual list linear
  npm run test:manual difficulty easy
  npm run test:manual view linear-001
  npm run test:manual random
`);
}

function main() {
  if (!command || command === 'help') {
    printHelp();
    return;
  }

  switch (command) {
    case 'summary':
      console.log(exportSummary());
      break;

    case 'stats': {
      const stats = getDatasetStats();
      console.log('\n📊 Dataset Statistics\n');
      console.log(`Total Problems: ${stats.total}\n`);
      console.log('By Type:');
      console.log(`  Linear Equations:    ${stats.byType.linear}`);
      console.log(`  Quadratic Equations: ${stats.byType.quadratic}`);
      console.log(`  Word Problems:       ${stats.byType.word_problem}`);
      console.log(`  Fractions:           ${stats.byType.fractions}`);
      console.log(`  Geometry:            ${stats.byType.geometry}\n`);
      console.log('By Difficulty:');
      console.log(`  Easy:   ${stats.byDifficulty.easy}`);
      console.log(`  Medium: ${stats.byDifficulty.medium}`);
      console.log(`  Hard:   ${stats.byDifficulty.hard}\n`);
      break;
    }

    case 'list': {
      if (!param) {
        console.error('❌ Error: Please specify a type');
        console.log('Valid types: linear, quadratic, word_problem, fractions, geometry');
        process.exit(1);
      }

      const validTypes = ['linear', 'quadratic', 'word_problem', 'fractions', 'geometry'];
      if (!validTypes.includes(param)) {
        console.error(`❌ Error: Invalid type "${param}"`);
        console.log('Valid types: linear, quadratic, word_problem, fractions, geometry');
        process.exit(1);
      }

      const problems = getProblemsByType(param as any);
      console.log(`\n📁 ${param.toUpperCase().replace('_', ' ')} (${problems.length} problems)\n`);
      console.log('─'.repeat(70));
      problems.forEach(p => {
        console.log(`\n[${p.id}] ${p.difficulty.toUpperCase()}`);
        console.log(`Problem: ${p.problem.text}`);
        console.log(`Answer:  ${p.solution.answer}`);
      });
      console.log('\n' + '─'.repeat(70) + '\n');
      break;
    }

    case 'difficulty': {
      if (!param) {
        console.error('❌ Error: Please specify a difficulty level');
        console.log('Valid levels: easy, medium, hard');
        process.exit(1);
      }

      const validLevels = ['easy', 'medium', 'hard'];
      if (!validLevels.includes(param)) {
        console.error(`❌ Error: Invalid difficulty "${param}"`);
        console.log('Valid levels: easy, medium, hard');
        process.exit(1);
      }

      const problems = getProblemsByDifficulty(param as any);
      console.log(`\n🎯 ${param.toUpperCase()} Problems (${problems.length} total)\n`);
      console.log('─'.repeat(70));
      problems.forEach(p => {
        console.log(`\n[${p.id}] ${p.type}`);
        console.log(`Problem: ${p.problem.text}`);
        console.log(`Answer:  ${p.solution.answer}`);
      });
      console.log('\n' + '─'.repeat(70) + '\n');
      break;
    }

    case 'view': {
      if (!param) {
        console.error('❌ Error: Please specify a problem ID');
        process.exit(1);
      }

      console.log(exportProblemDetails(param));
      break;
    }

    case 'random': {
      const problem = getRandomProblem();
      console.log(exportProblemDetails(problem.id));
      break;
    }

    default:
      console.error(`❌ Error: Unknown command "${command}"`);
      console.log('Run "npm run test:manual help" for usage information');
      process.exit(1);
  }
}

main();
