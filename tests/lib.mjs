import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const read = p => readFileSync(join(repo, p), 'utf8');
export const tracked = () => execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {cwd: repo, encoding: 'utf8'}).split('\n').filter(f => f && existsSync(join(repo, f)));
export const markdownFiles = () => tracked().filter(f => f.endsWith('.md') || f === 'llms.txt');

// Fenced code blocks: {file, lang, flags, code, line}
export function codeBlocks(file) {
  const text = read(file), out = [];
  const re = /^```([\w+-]*)([^\n]*)\n([\s\S]*?)^```/gm;
  let m;
  while ((m = re.exec(text))) out.push({file, lang: m[1], flags: m[2].trim().split(/\s+/).filter(Boolean), code: m[3], line: text.slice(0, m.index).split('\n').length});
  return out;
}
