// docs/ is generated from the website by tools/sync-docs.mjs; a page edited by hand fails here.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {test} from 'node:test';
import {read, tracked} from './lib.mjs';

test('docs/ holds only generated pages, unchanged since the last sync', () => {
  const {files} = JSON.parse(read('docs/generated.json'));
  const inDocs = tracked().filter(f => f.startsWith('docs/') && f.endsWith('.md')).map(f => f.slice(5)).sort();
  assert.deepEqual(inDocs, Object.keys(files).sort(), 'docs/ has pages the sync did not write (or misses some)');
  for (const [f, sum] of Object.entries(files)) assert.equal(createHash('sha256').update(read('docs/' + f)).digest('hex'), sum, `docs/${f} was edited by hand; change the website and run tools/sync-docs.mjs`);
});
