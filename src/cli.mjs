#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { analyze, markdown } from './tracecheck.mjs';

const args = process.argv.slice(2);
const input = args[0];
const flags = args.slice(1);
if (!input || input === '--help' || flags.some(a => !['--json', '--strict'].includes(a))) {
  console.log('Usage: node src/cli.mjs project.json [--json] [--strict]\n--strict exits 1 if any requirement is not passing, any test is nonpassing, or any test is unlinked.');
  process.exitCode = !input || input === '--help' ? 0 : 2;
} else {
  try {
    const result = analyze(JSON.parse(readFileSync(input,'utf8')));
    console.log(flags.includes('--json') ? JSON.stringify(result, null, 2) : markdown(result));
    if (flags.includes('--strict') && (result.summary.blockers.length || result.summary.unlinkedTests.length || result.summary.testCounts.fail || result.summary.testCounts.blocked || result.summary.testCounts['not-run'] || result.summary.total === 0)) process.exitCode = 1;
  } catch (error) {
    console.error('Tracecheck: ' + error.message);
    process.exitCode = 2;
  }
}
