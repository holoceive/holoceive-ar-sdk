// Package names and versions agree everywhere, and every error code is declared on every platform and explained.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {read, repo} from './lib.mjs';

const version = read('VERSION').trim();

test('every manifest and example names the version in VERSION', () => {
  const web = JSON.parse(read('web/package.json')), unity = JSON.parse(read('unity/package.json'));
  const reg = JSON.parse(read('examples/unity/Packages/manifest.json')).scopedRegistries.find(r => r.url === 'https://registry.npmjs.org');
  assert.deepEqual(reg?.scopes, ['com.holoceive']);
  assert.equal(web.name, '@holoceive/sdk'); assert.equal(web.version, version);
  assert.equal(unity.name, 'com.holoceive.sdk'); assert.equal(unity.version, version);
  assert.match(read('Package.swift'), new RegExp(`^let version = "${version}"$`, 'm'));
  assert.match(read('Package.swift'), /name: "HoloceiveSDK"/);
  assert.match(read('android/pom.template.xml'), /<groupId>com\.holoceive<\/groupId>\s*<artifactId>holoceive-sdk<\/artifactId>/);
  const mentions = {
    'examples/web-script/index.html': `@holoceive/sdk@${version}/holoceive_sdk.js`,
    'examples/web-vite/package.json': `"@holoceive/sdk": "${version}"`,
    'examples/android/app/build.gradle.kts': `com.holoceive:holoceive-sdk:${version}`,
    'examples/ios/project.yml': `exactVersion: ${version}`,
    'examples/unity/Packages/manifest.json': `"com.holoceive.sdk": "${version}"`,
    'unity/README.md': `"com.holoceive.sdk": "${version}"`,
    'README.md': `com.holoceive:holoceive-sdk:${version}`,
  };
  for (const [file, text] of Object.entries(mentions)) assert.ok(read(file).includes(text), `${file} does not mention ${text}`);
  const pbx = 'examples/ios/QuickStart.xcodeproj/project.pbxproj';
  if (existsSync(join(repo, pbx))) assert.ok(read(pbx).includes(`version = ${version};`), `${pbx} is not for ${version}: run tools/ios-xcodeproj.sh on a Mac`);
});

test('every SDK error code is declared on all platforms and explained in AGENTS.md', () => {
  const codes = [.../export type HoloceiveErrorCode =([^;]*);/.exec(read('api-surface/web.d.ts'))[1].matchAll(/'([A-Z_]+)'/g)].map(m => m[1]);
  assert.equal(codes.length, 25);
  const webOnly = ['PAGE_NOT_ISOLATED', 'SEED_NOT_TRACKED'];
  const camel = c => c.toLowerCase().replace(/_(\w)/g, (_m, x) => x.toUpperCase());
  const agents = read('AGENTS.md');
  for (const c of codes) {
    assert.match(agents, new RegExp(`^\\| \`${c}\` \\|`, 'm'), `AGENTS.md does not explain ${c}`);
    if (webOnly.includes(c)) continue;
    assert.match(read('api-surface/android/com/holoceive/sdk/HoloceiveError.java'), new RegExp(`\\b${c}\\b`), `Android lacks ${c}`);
    assert.ok(read('api-surface/ios/HoloceiveAR.swift').includes(`${camel(c)} = "${c}"`), `Swift lacks ${c}`);
    assert.match(read('api-surface/unity/HoloceiveAR.cs'), new RegExp(`\\b${camel(c)[0].toUpperCase() + camel(c).slice(1)}\\b`), `Unity lacks ${c}`);
  }
});

test('the API entry points are declared on every platform', () => {
  const common = ['initialize', 'startImageTracking', 'startObjectTracking', 'pause', 'resume', 'setMarkCorner', 'state'];
  const names = {
    'api-surface/web.d.ts': [...common, 'processFrame'],
    'api-surface/android/com/holoceive/sdk/HoloceiveAR.java': [...common, 'processFrame'],
    'api-surface/ios/HoloceiveAR.swift': [...common, 'process'],
    'api-surface/unity/HoloceiveAR.cs': [...common, 'processFrame'].map(n => n[0].toUpperCase() + n.slice(1)),
  };
  for (const [f, list] of Object.entries(names)) for (const n of list) assert.match(read(f), new RegExp(`\\b${n}\\s*[(<]`), `${f} lacks ${n}`);
});
