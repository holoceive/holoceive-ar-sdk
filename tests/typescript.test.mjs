// Every js/ts block in this repository's own Markdown files type-checks against api-surface/web.d.ts. docs/ is a copy of
// the website's pages (fragments that continue each other) and is checked where it is written; the examples:
// tests/api.test.mjs.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync, rmSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {test} from 'node:test';
import {codeBlocks, markdownFiles, repo} from './lib.mjs';

const work = join(repo, 'tests', '.work', 'ts-blocks');

test('js/ts code blocks in the Markdown files (outside docs/) type-check', () => {
  rmSync(work, {recursive: true, force: true});
  mkdirSync(work, {recursive: true});
  const files = [];
  let n = 0;
  for (const f of markdownFiles().filter(f => !f.startsWith('docs/'))) for (const b of codeBlocks(f).filter(b => ['js', 'ts', 'javascript', 'typescript'].includes(b.lang) && !b.flags.includes('nocheck'))) {
    const name = `block-${++n}.ts`;
    writeFileSync(join(work, name), `// ${f}:${b.line}\n${b.code}\nexport {};\n`);
    files.push(name);
  }
  const surface = join(repo, 'api-surface', 'web.d.ts'), three = join(repo, 'api-surface', 'web-three.d.ts');
  writeFileSync(join(work, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', lib: ['ES2022', 'DOM', 'DOM.Iterable'], strict: false, noEmit: true,
      typeRoots: [join(repo, 'node_modules', '@types')], allowJs: true, checkJs: true,
      paths: {'@holoceive/sdk': [surface], '@holoceive/sdk/three': [three]},
    },
    files: [...files, join(repo, 'examples', 'web-vite', 'src', 'env.d.ts')],
  }, null, 2));
  const tsc = join(repo, 'node_modules', '.bin', 'tsc');
  try { execFileSync(tsc, ['-p', work], {encoding: 'utf8'}); } catch (e) { assert.fail(e.stdout + e.stderr); }
});
