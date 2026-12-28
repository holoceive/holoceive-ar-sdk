// Fast checks of tools/release.mjs with a dummy input (no Gradle, no network).
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {mkdtempSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {after, test} from 'node:test';
import {checkInput, engineBuildOf, fillPackageSwift, gradleModule, requiredMavenFiles, stage, verify, indexedVersions, mavenMetadata} from '../tools/release.mjs';
import {read, repo} from './lib.mjs';

// Keep the temporary GnuPG agent socket below the macOS path length limit.
const scratch = mkdtempSync(join(process.platform === 'darwin' ? '/tmp' : tmpdir(), 'hc-release-'));
const work = join(scratch, 'release');
after(() => rmSync(scratch, {recursive: true, force: true}));
const v = '0.0.0-dummy.2';

test('Package.swift is filled with the version and checksum', () => {
  const out = fillPackageSwift(read('Package.swift'), '9.9.9', 'ab'.repeat(32));
  assert.match(out, /let version = "9\.9\.9"/);
  assert.match(out, new RegExp(`let checksum = "${'ab'.repeat(32)}"`));
  assert.match(out, /releases\/download\/v\\\(version\)\/HoloceiveSDK\.xcframework\.zip/);
});

test('Gradle module metadata lists the AAR with its checksums', () => {
  const m = gradleModule('1.2.3', 'x.aar', Buffer.from('aar'));
  assert.equal(m.component.module, 'holoceive-sdk');
  assert.equal(m.variants.length, 2);
  assert.equal(m.variants[0].files[0].sha256, createHash('sha256').update('aar').digest('hex'));
  assert.deepEqual(m.variants.map(x => x.attributes['org.gradle.usage']), ['java-api', 'java-runtime']);
});

test('the web wrapper must name its engine build (the engine host folder)', () => {
  const line = id => `  const ENDPOINTS = { keyService: 'https://k', poseService: 'https://p', engine: 'https://e/', engineBuild: '${id}' };\n`;
  assert.equal(engineBuildOf(line('example-build-1')).id, 'example-build-1');
  assert.match(engineBuildOf(line('')).error, /empty/);
  assert.match(engineBuildOf(line('1.0.1')).error, /bare version/);
  assert.match(engineBuildOf('const x = 1;').error, /found 0 times/);
  assert.match(engineBuildOf(line('a') + line('b')).error, /found 2 times/);
});

test('a dummy release stages, signs and verifies (without the Android and web builds)', () => {
  rmSync(work, {recursive: true, force: true});
  execFileSync('node', [join(repo, 'tests', 'fixtures', 'make-dummy-release.mjs'), join(work, 'input'), v], {env: {...process.env, SKIP_AAR: '1'}, stdio: 'pipe'});
  assert.deepEqual(checkInput(join(work, 'input')).errors, []);
  assert.equal(stage(join(work, 'input'), join(work, 'dry'), {dryRun: true}).dryRun, true);
  stage(join(work, 'input'), join(work, 'out'), {ephemeralKey: true});
  const dir = join(work, 'out', 'maven', 'com', 'holoceive', 'holoceive-sdk', v);
  assert.deepEqual(readdirSync(dir).sort(), requiredMavenFiles(v));
  const results = verify(join(work, 'out'), {work: join(work, 'verify'), only: new Set(['maven', 'unity', 'swift']), android: false});
  assert.deepEqual(results.filter(([, s]) => s !== 'ok'), []);
  const npm = readdirSync(join(work, 'out', 'npm')).find(f => f.endsWith('.tgz'));
  const list = execFileSync('tar', ['-tzf', join(work, 'out', 'npm', npm)], {encoding: 'utf8'});
  for (const f of ['package/package.json', 'package/holoceive_sdk.js', 'package/holoceive_sdk.d.ts', 'package/holoceive_three.js', 'package/holoceive_three.d.ts']) assert.ok(list.includes(f), f);
  const exp = JSON.parse(execFileSync('tar', ['-xzOf', join(work, 'out', 'npm', npm), 'package/package.json'], {encoding: 'utf8'})).exports;
  assert.equal(exp['./three'].import, './holoceive_three.js');
  assert.equal(exp['./three'].types, './holoceive_three.d.ts');
  const rel = JSON.parse(readFileSync(join(work, 'out', 'RELEASE.json'), 'utf8'));
  assert.equal(rel.version, v);
  assert.equal(rel.engineBuild, 'dummy-build-1');
  assert.deepEqual(Object.keys(rel.engineArchive).sort(), ['engineBuild', 'file', 'sha256']);
  assert.equal(rel.engineArchive.file, 'web/holoceive-sdk-engine-dummy-build-1.zip');
  assert.equal(rel.assets[rel.engineArchive.file], rel.engineArchive.sha256);
  assert.ok(rel.assets[`npm/holoceive-sdk-${v}.tgz`]);
});

test('the engine archive is optional and must belong to the npm package', () => {
  const input = join(work, 'input'), zip = join(input, 'web', 'holoceive-sdk-engine-dummy-build-1.zip');
  const other = join(input, 'web', 'holoceive-sdk-engine-other-build.zip');
  renameSync(zip, other);
  assert.ok(checkInput(input).errors.some(e => e.includes('engine build other-build, but the npm package loads dummy-build-1')));
  renameSync(other, join(work, 'engine.zip'));
  assert.deepEqual(checkInput(input).errors, []);
  const plan = stage(input, join(work, 'dry2'), {dryRun: true});
  assert.equal(plan.engineArchive, undefined);
  stage(input, join(work, 'no-engine'), {only: new Set(['npm'])});
  assert.equal(JSON.parse(readFileSync(join(work, 'no-engine', 'RELEASE.json'), 'utf8')).engineArchive, undefined);
  renameSync(join(work, 'engine.zip'), zip);
  assert.equal(stage(input, join(work, 'dry3'), {dryRun: true}).engineArchive.engineBuild, 'dummy-build-1');
});

test('an npm tarball without the three entry is refused', () => {
  const input = join(work, 'input'), tgz = join(input, 'web', `holoceive-sdk-${v}.tgz`), tmp = join(work, 'npm-edit');
  rmSync(tmp, {recursive: true, force: true});
  mkdirSync(tmp, {recursive: true});
  execFileSync('tar', ['-xzf', tgz, '-C', tmp]);
  const pj = join(tmp, 'package', 'package.json'), pkg = JSON.parse(readFileSync(pj, 'utf8'));
  delete pkg.exports['./three'];
  writeFileSync(pj, JSON.stringify(pkg));
  renameSync(tgz, tgz + '.keep');
  execFileSync('tar', ['-czf', tgz, '-C', tmp, 'package']);
  assert.ok(checkInput(input).errors.some(e => e.includes('"./three"')));
  renameSync(tgz + '.keep', tgz);
});

test('the npm package holds the wrapper and typings only (the engine is served); no OpenUPM output', () => {
  const npm = readdirSync(join(work, 'out', 'npm')).find(f => f.endsWith('.tgz'));
  const list = execFileSync('tar', ['-tzf', join(work, 'out', 'npm', npm)], {encoding: 'utf8'});
  assert.ok(!/\.wasm$|libhc_runtime/m.test(list));
  assert.ok(!existsSync(join(work, 'out', 'unity', 'openupm')));
});

test('engine files in the web input are refused', () => {
  writeFileSync(join(work, 'input', 'web', 'libhc_runtime.wasm'), '');
  assert.ok(checkInput(join(work, 'input')).errors.some(e => e.includes('engine archive')));
  rmSync(join(work, 'input', 'web', 'libhc_runtime.wasm'));
});

test('an incomplete input is refused with the missing files named', () => {
  const {errors} = checkInput(join(repo, 'tests'));
  assert.ok(errors.some(e => e.includes('VERSION')));
});

test('a release adds to the Maven index that is served and refuses a version already in it', () => {
  const first = mavenMetadata('9.0.0', '20261216000000');
  assert.deepEqual(indexedVersions(first), ['9.0.0']);
  const second = mavenMetadata('9.0.1', '20261226000000', indexedVersions(first));
  assert.deepEqual(indexedVersions(second), ['9.0.0', '9.0.1']);
  assert.match(second, /<latest>9\.0\.1<\/latest>\s*<release>9\.0\.1<\/release>/);
  assert.match(mavenMetadata('9.1.0-rc.1', '20261227000000', ['9.0.0', '9.0.1']), /<latest>9\.1\.0-rc\.1<\/latest>\s*<release>9\.0\.1<\/release>/);
  assert.throws(() => mavenMetadata('9.0.0', '20261226000000', indexedVersions(first)), /never replaced/);
  assert.throws(() => indexedVersions('<html></html>'), /not a maven-metadata/);
});
