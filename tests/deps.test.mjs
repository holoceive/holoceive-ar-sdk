// The version check of tools/check-deps.mjs, without the network: which version Unity would take, and what is reported missing.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {gradleCoordinates, near, newer, resolveUnity} from '../tools/check-deps.mjs';

const world = {
  'com.holoceive.sdk': {'1.0.1': {'com.unity.xr.arfoundation': '6.0.0', 'com.unity.modules.imageconversion': '1.0.1'}},
  'com.unity.xr.arfoundation': {'6.0.0-pre.8': {}, '6.0.1': {}, '6.0.8': {'com.unity.inputsystem': '1.6.3'}, '6.1.0': {}},
  'com.unity.xr.arcore': {'6.0.8': {'com.unity.xr.arfoundation': '6.0.8'}},
  'com.unity.inputsystem': {'1.6.3': {}},
};
const lookup = async n => world[n] && {versions: Object.keys(world[n]), dependencies: v => world[n][v]};
const missing = async d => (await resolveUnity({dependencies: d}, lookup)).problems.map(p => `${p.name} ${p.version} for ${p.by}`);

test('a dependency that was never released is found, also one level down', async () => {
  assert.deepEqual(await missing({'com.holoceive.sdk': '1.0.1'}), ['com.unity.xr.arfoundation 6.0.0 for com.holoceive.sdk 1.0.1']);
  assert.deepEqual(await missing({'com.unity.xr.arfoundation': '6.0.0'}), ['com.unity.xr.arfoundation 6.0.0 for the project']);
  assert.deepEqual(await missing({'com.unity.nowhere': '1.0.1'}), ['com.unity.nowhere 1.0.1 for the project']);
});
test('the highest version asked for counts, wherever it is asked for', async () => {
  assert.deepEqual(await missing({'com.holoceive.sdk': '1.0.1', 'com.unity.xr.arfoundation': '6.0.8'}), []);
  assert.deepEqual(await missing({'com.holoceive.sdk': '1.0.1', 'com.unity.xr.arcore': '6.0.8'}), []);
  assert.equal(newer('6.0.1', '6.0.0'), true);
  assert.equal(newer('6.0.0', '6.0.0-pre.8'), true);
  assert.equal(newer('6.0.10', '6.0.9'), true);
  assert.equal(newer('6.0.1', '6.0.1'), false);
  assert.deepEqual(near(Object.keys(world['com.unity.xr.arfoundation']), '6.0.0'), ['6.0.8', '6.0.1', '6.0.0-pre.8']);
});
test('the Gradle files still have versions the check can read', () => {
  const read = f => gradleCoordinates(readFileSync(new URL('../examples/android/' + f, import.meta.url), 'utf8')).map(c => c.join(':'));
  assert.ok(read('build.gradle.kts').some(c => /^com\.android\.application:.*:\d/.test(c)));
  assert.ok(read('app/build.gradle.kts').some(c => /^com\.holoceive:holoceive-sdk:\d/.test(c)));
});
