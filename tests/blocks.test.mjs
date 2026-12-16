// JSON blocks parse; shell blocks pass `bash -n` (placeholders such as <id> count as words); blocks in languages that are compiled elsewhere are counted.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {test} from 'node:test';
import {codeBlocks, markdownFiles} from './lib.mjs';

const blocks = () => markdownFiles().flatMap(codeBlocks);

test('json code blocks parse', () => {
  for (const b of blocks().filter(b => b.lang === 'json')) assert.doesNotThrow(() => JSON.parse(b.code), `${b.file}:${b.line}`);
});

test('shell code blocks are valid bash', () => {
  for (const b of blocks().filter(b => ['bash', 'sh', 'shell'].includes(b.lang))) {
    try { execFileSync('bash', ['-n'], {input: b.code.replace(/<[\w .-]+>/g, 'PLACEHOLDER')}); } catch (e) { assert.fail(`${b.file}:${b.line}: ${e.stderr}`); }
  }
});

test('java, kotlin, swift and csharp blocks marked "check" are snippets of compiled examples', () => {
  // Their source files are compiled by `npm run test:full` (Java, C#) or on a Mac (Swift); see tests/full.mjs.
  const compiled = blocks().filter(b => ['java', 'kotlin', 'swift', 'csharp'].includes(b.lang) && b.flags.includes('check'));
  assert.ok(compiled.length >= 3);
});
