// Nothing internal may reach the public repository. Names (hosts, projects, repositories, people) are checked by
// hash, so that this file does not publish them: every run of 1 to 4 consecutive words of a line (letters and
// digits; camelCase split) is hashed and looked up. Plain patterns: test-only words, test e-mail domains,
// unfinished-work markers, internal paths.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {test} from 'node:test';
import {repo, tracked} from './lib.mjs';

export const FORBIDDEN_HASHES = new Set(["00b98459e8dd4112","021e9ef013961ad9","0904f6ab95fa1348","0dd85d8c08f4a6e9","0ddc27c89a8f70fc","0de1162cf390c6de","131dfc64981d2d97","1b9d5fdedc2866f9","1cfd46a4651da999","215235f2e298553e","22e48fe180be558e","231ca56ebeaa489d","2416c446af45a4e2","2470023d95e407ee","24f1dfad2088306f","25717996993ed30b","29da13445bf8b65c","2b10e7791cdb6692","2d7b2c81ce13d974","321a5ab978256e64","32bce4a4515284c2","388c60939bde6194","3c077c5897823ee6","3f5336604d9e3fe0","405f5d78ee0a4282","40b3f68539b30e89","43d1def9ffa0eeee","47a353e6ac8434c9","4825c4dc1df16351","483266bd87ecaf85","4d198b6450cc907d","4edc5a0dcdb5ee84","505acef92784b73a","50bd88e8fb3b9afa","556c5ccdc19b768e","55e3d3b9b25aeb94","566c006321541609","5921a1f3c846610f","5f6e4f063ca90a21","61fe8581f24007d4","644c37bfe3137a2f","66a9d1f206169d90","70318c41a803febd","758cfd308154dbef","77b0b512efe8a863","791115b4895a7d87","799ffc1a44cef96e","7a3b2e2b79329419","7c33254da39aa850","8025f82072b03867","82dc0e8b7b56fd20","845af6ae3d39b6a2","84ebb32c8130d693","87b814a2be608bb4","8e199a183aa3c348","8e726ef34bfb218a","9975ea0493d7d8c0","9cda6443988dc05f","a21e2128a4862ff0","a7a7cbdbdb19e0c2","a8cdc32412e8750d","a95ef55f5d32ce91","ab0758269c14e2ff","ab55f1c06201ea54","ac6ba89d73b0f67b","afd2c41b9d39747e","b075962ac712a115","b2119a2a9521aaa3","bde7497482c07339","bdf545fb39258396","c3aa519ad12c8aab","c511ec3007b648e0","c7d00eca0751ad21","cb4989aee5b86156","cd69fe1bc30fd075","d2c891888522df26","d43158cbc1c90aa4","d4d0288f8b829faa","d64f87c7448dfeb0","d7255314139f1840","d86eaddbc9f07e03","d996898adc88479a","dcf04619635b118f","dd9e86804700ea5b","e30b647d4ba495df","e926c59a24ba96cb","ec5431ce02f62dfc","ecc19c59551872e8","ecd0eed30402da35","ed4b2b1a1246f0b1","ef39739ab5908a80","ef4859bcbcbba6a0","f0013421602ad60d","f02b13dc90bb1fc4","f067957106f52f4e","f20c5b11e3e322c8","f55cf49f0fae65a4","f6bec78fa99412d7","fafeca5166a4237f","fbd0a125f5118412"]);
export const FORBIDDEN = [
  /\.internal\b/i, /x-internal-secret/i, /\/api\/internal/i, /\/home\/\w/, /\/scratch\//, /\/mnt\/\w/,
  /sandbox/i, /hosted\.app/i, /\bmock\b/i, /staging-/i,
  /\bTODO\b/, /\bFIXME\b/, /\bXXX\b/,
  /@(?:test|example)\.(?:com|net|org|test)\b/i, /mailinator/i, /yopmail/i, /@holoceive\.(?!com\b)/i, /\b(?!sdk@)[\w.-]+@holoceive\.com\b/i,
];
const SKIP = new Set(['tests/forbidden.test.mjs', 'package-lock.json', 'examples/android/gradlew', 'examples/android/gradlew.bat']);
const BINARY = /\.(png|jpg|jar|zip|aar|tgz|wasm)$/;
const hash = w => createHash('sha256').update('holoceive-public-repo/' + w).digest('hex').slice(0, 16);

export function hashedHits(line) {
  const words = (line.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().match(/[a-z0-9]+/g) ?? []);
  const hits = [];
  for (let i = 0; i < words.length; i++) for (let n = 1; n <= 4 && i + n <= words.length; n++) {
    const w = words.slice(i, i + n).join('-');
    if (FORBIDDEN_HASHES.has(hash(w))) hits.push(w);
  }
  // also a camelCase or snake word as one token (e.g. a repository name written without separators)
  for (const t of line.toLowerCase().match(/[a-z0-9]+/g) ?? []) if (FORBIDDEN_HASHES.has(hash(t))) hits.push(t);
  return [...new Set(hits)];
}

test('no forbidden names or strings in any file', () => {
  const hits = [];
  for (const f of tracked()) {
    if (SKIP.has(f) || BINARY.test(f) || f.startsWith('node_modules/')) continue;
    const lines = readFileSync(join(repo, f), 'utf8').split('\n');
    lines.forEach((l, i) => {
      for (const re of FORBIDDEN) if (re.test(l)) hits.push(`${f}:${i + 1}: ${re} in "${l.trim().slice(0, 120)}"`);
      for (const w of hashedHits(l)) hits.push(`${f}:${i + 1}: a forbidden name (${hash(w)}) in "${l.trim().slice(0, 120)}"`);
    });
  }
  assert.deepEqual(hits, []);
});

test('the hashed list catches what it should (self-check with names that are not internal)', () => {
  assert.equal(hash('holoceive-ar-sdk').length, 16);
  assert.deepEqual(hashedHits('an ordinary line about image targets'), []);
});
