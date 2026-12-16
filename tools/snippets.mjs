#!/usr/bin/env node
// Fills the code blocks in README.md, AGENTS.md and llms.txt from the examples, so that every quick start is the
// code of an example that is compiled. A block is written between
//   <!-- snippet: <path>#<region> -->  and  <!-- /snippet -->
// and the region in the source file is between "#region <name>" and "#endregion" comments.
// Usage: node tools/snippets.mjs [--check]
import {readFileSync, writeFileSync} from 'node:fs';
import {dirname, extname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const TARGETS = ['README.md', 'AGENTS.md'];
const LANG = {'.html': 'html', '.ts': 'ts', '.js': 'js', '.mjs': 'js', '.kt': 'kotlin', '.java': 'java', '.swift': 'swift', '.cs': 'csharp'};
const BLOCK = /<!-- snippet: ([^#\s]+)#([\w-]+) -->\n[\s\S]*?<!-- \/snippet -->/g;

// Several regions of one name in a file are joined, with a comment line where the file has code in between.
export function region(path, name) {
  const lines = readFileSync(join(repo, path), 'utf8').split('\n');
  const parts = [];
  for (let from = 0; ;) {
    const start = lines.findIndex((l, i) => i >= from && new RegExp(`#region ${name}(\\s*-->)?\\s*$`).test(l));
    if (start < 0) break;
    const end = lines.findIndex((l, i) => i > start && /#endregion(\s*-->)?\s*$/.test(l));
    if (end < 0) break;
    parts.push(lines.slice(start + 1, end));
    from = end + 1;
  }
  if (!parts.length) throw new Error(`${path}: no region "${name}"`);
  const all = parts.flat();
  const indent = Math.min(...all.filter(l => l.trim()).map(l => l.match(/^ */)[0].length));
  const comment = /\.(html)$/.test(path) ? '<!-- ... -->' : /\.(cs|java|js|ts|mjs|swift|kt)$/.test(path) ? '// ... (see the example)' : '...';
  return parts.map(p => p.map(l => l.slice(indent)).join('\n')).join(`\n\n${comment}\n\n`);
}

export const languageOf = path => LANG[extname(path)] ?? '';

export function fill(text) {
  return text.replace(BLOCK, (_m, path, name) => {
    const lang = languageOf(path);
    const body = region(path, name);
    const code = lang === 'html' && !body.includes('<script') ? `<script type="module">\n${body}\n</script>` : body;
    return `<!-- snippet: ${path}#${name} -->\n\`\`\`${lang} check\n${code}\n\`\`\`\n<!-- /snippet -->`;
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  let stale = 0;
  for (const f of TARGETS) {
    const p = join(repo, f), before = readFileSync(p, 'utf8'), after = fill(before);
    if (before === after) continue;
    stale++;
    if (check) console.log(`out of date: ${f} (run node tools/snippets.mjs)`); else writeFileSync(p, after);
  }
  if (check && stale) process.exit(1);
  if (!check) console.log(`snippets: ${stale} file(s) updated`);
}
