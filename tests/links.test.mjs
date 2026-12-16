// Every relative link in the Markdown files and llms.txt points to a file in this repository, and every #anchor
// to a heading or an <a id> in that file. External links are not fetched.
import assert from 'node:assert/strict';
import {existsSync, statSync} from 'node:fs';
import {test} from 'node:test';
import {dirname, join, normalize} from 'node:path';
import {markdownFiles, read, repo} from './lib.mjs';

const slug = h => h.toLowerCase().replace(/[`*_~]/g, '').replace(/<[^>]+>/g, '').replace(/[^\w\- ]/g, '').trim().replace(/ /g, '-');
function anchors(file) {
  const text = read(file);
  const set = new Set([...text.matchAll(/<a id="([\w-]+)"><\/a>/g)].map(m => m[1]));
  for (const m of text.matchAll(/^#{1,6} (.+)$/gm)) set.add(slug(m[1]));
  return set;
}

test('relative links and anchors resolve', () => {
  const broken = [];
  for (const file of markdownFiles()) {
    const text = read(file).replace(/^```[\s\S]*?^```/gm, '');
    for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = m[1];
      if (/^(https?:|mailto:)/.test(target)) continue;
      const [path, hash] = target.split('#');
      const resolved = path ? normalize(join(dirname(file), path)) : file;
      if (!existsSync(join(repo, resolved))) { broken.push(`${file}: ${target} (no file)`); continue; }
      if (hash && statSync(join(repo, resolved)).isFile() && resolved.endsWith('.md') && !anchors(resolved).has(hash)) broken.push(`${file}: ${target} (no anchor)`);
    }
  }
  assert.deepEqual(broken, []);
});
