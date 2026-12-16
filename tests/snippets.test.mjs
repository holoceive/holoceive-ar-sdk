// The quick starts in README.md and AGENTS.md are copies of regions of the examples, and each is at most 10 lines.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {fill, region, TARGETS} from '../tools/snippets.mjs';
import {codeBlocks, read} from './lib.mjs';

test('README.md and AGENTS.md code blocks match the examples (run node tools/snippets.mjs)', () => {
  for (const f of TARGETS) assert.equal(read(f), fill(read(f)), `${f} is out of date`);
});

test('every runnable code block in the README and AGENTS.md comes from an example', () => {
  for (const f of TARGETS) {
    const text = read(f);
    for (const b of codeBlocks(f).filter(b => b.flags.includes('check'))) {
      const before = text.split('\n').slice(0, b.line - 1).reverse().find(l => l.trim());
      assert.match(before, /<!-- snippet: /, `${f}:${b.line}: a block marked "check" must be a snippet from an example`);
    }
  }
});

test('each platform has a quick start of at most ten lines of code', () => {
  const readme = read('README.md');
  const regions = [...readme.matchAll(/<!-- snippet: ([^#\s]+)#quickstart -->/g)].map(m => m[1]);
  for (const platform of ['web-script', 'web-vite', 'android', 'ios', 'unity']) assert.ok(regions.some(r => r.startsWith(`examples/${platform}/`)), `no quick start for ${platform}`);
  for (const path of regions) {
    const code = region(path, 'quickstart').split('\n').filter(l => l.trim() && !/^\s*(\/\/|#|\/\*|\*|<\/?script\b)/.test(l));
    assert.ok(code.length <= 10, `${path}: quick start has ${code.length} lines of code`);
  }
});
