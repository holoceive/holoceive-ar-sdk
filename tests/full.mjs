#!/usr/bin/env node
// The slow checks: compile api-surface and the examples (tools/check-api.mjs, all compilers required), build dummy artefacts (the AAR from the declared Kotlin API),
// stage a release from them and verify it by building the web and Android examples against the staged packages.
// Needs: dotnet 8 SDK, JDK 17+, the Android SDK (ANDROID_HOME), network access for npm and Gradle dependencies.
// Swift is not compiled here: building examples/ios needs macOS with Xcode.
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {checkAll, fetchArcore} from '../tools/check-api.mjs';
import {stage, verify} from '../tools/release.mjs';
import {repo} from './lib.mjs';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';

// Use a short, per-run directory so gpg-agent can open its local socket.
const work = mkdtempSync(join(process.platform === 'darwin' ? '/tmp' : tmpdir(), 'hc-verify-'));
process.on('exit', () => rmSync(work, {recursive: true, force: true}));
const step = (label, fn) => { process.stdout.write(`${label} ... `); fn(); console.log('ok'); };

await fetchArcore();
step('api-surface + examples compile (web, C#, Java; Swift static)', () => {
  const failed = checkAll({require: ['web', 'unity', 'android']}).filter(([, s]) => s !== 'ok');
  if (failed.length) throw new Error(failed.map(r => r.join(' ')).join('\n'));
});
step('dummy release input (Gradle builds the AAR from api-surface/android)', () => execFileSync('node', [join(repo, 'tests', 'fixtures', 'make-dummy-release.mjs'), join(work, 'input'), '0.0.0-dummy.1'], {stdio: 'pipe'}));
step('stage', () => stage(join(work, 'input'), join(work, 'staged'), {ephemeralKey: true}));
const results = verify(join(work, 'staged'), {work: join(work, 'verify')});
if (results.some(([, s]) => s !== 'ok')) process.exit(1);
console.log('Not checked here: swiftc (examples/ios, api-surface/ios: see tools/README.md#api-surface) needs macOS with Xcode; the Unity Editor build needs Unity.');
