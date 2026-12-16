#!/usr/bin/env node
// Writes a DUMMY release input folder (the layout tools/release.mjs expects) for testing the release scripts.
// Nothing in it tracks anything. Usage: node tests/fixtures/make-dummy-release.mjs <out dir> [version]
// The AAR is built from api-surface/android with Gradle (needs JDK 17+ and the Android SDK); set SKIP_AAR=1 to
// write a minimal AAR without classes instead.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {repo} from '../../tools/release.mjs';

const out = resolve(process.argv[2] ?? join(repo, 'out', 'dummy-input'));
const version = process.argv[3] ?? '0.0.0-dummy.1';
rmSync(out, {recursive: true, force: true});
const mk = p => { mkdirSync(join(out, p), {recursive: true}); return join(out, p); };

mk('.');
writeFileSync(join(out, 'VERSION'), version + '\n');
writeFileSync(join(out, 'THIRD_PARTY_NOTICES.md'), '# Third-party notices (dummy)\n');

// web: the npm tarball as the SDK build packs it (entries "." and "./three" at the package root; initialize() rejects)
// and the engine files archive of its engine build (dummy bytes, listed with their sha256 in both).
const web = mk('web');
const engineBuild = 'dummy-build-1';
const engineFiles = {'mt/libhc_runtime.js': 'dummy mt js\n', 'mt/libhc_runtime.wasm': 'dummy mt wasm\n', 'st/libhc_runtime_st.js': 'dummy st js\n', 'st/libhc_runtime_st.wasm': 'dummy st wasm\n'};
const sha256 = t => createHash('sha256').update(t).digest('hex');
const pkgDir = mk('.npm-stage/package');
const pkg = JSON.parse(readFileSync(join(repo, 'web', 'package.json'), 'utf8'));
pkg.version = version;
writeFileSync(join(pkgDir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
cpSync(join(repo, 'api-surface', 'web.d.ts'), join(pkgDir, 'holoceive_sdk.d.ts'));
writeFileSync(join(pkgDir, 'holoceive_three.d.ts'), readFileSync(join(repo, 'api-surface', 'web-three.d.ts'), 'utf8').replaceAll("'./web.js'", "'./holoceive_sdk.js'"));
// Every name the typings export, so that the examples bundle against it; nothing works.
const exported = file => [...readFileSync(join(repo, 'api-surface', file), 'utf8').matchAll(/^export (?:declare )?(?:abstract )?(class|function|const) (\w+)/gm)];
const stubs = (list, skip) => list.filter(([, , n]) => !skip.includes(n)).map(([, k, n]) => k === 'class' ? `export class ${n} {}` : k === 'function' ? `export function ${n}() { throw new Error('dummy'); }` : `export const ${n} = undefined;`).join('\n');
writeFileSync(join(pkgDir, 'holoceive_sdk.js'), `export class HoloceiveError extends Error { constructor(code, message) { super(message); this.code = code; } }
export class HoloceiveAR {
  static async initialize() { throw new HoloceiveError('ENGINE', 'This is a dummy build for testing the release scripts.'); }
}
${stubs(exported('web.d.ts'), ['HoloceiveError', 'HoloceiveAR', 'version', 'ENDPOINTS'])}
export const version = '${version}';
export const ENDPOINTS = { keyService: 'https://keys.example.invalid', poseService: 'https://pose.example.invalid', engine: 'https://engine.example.invalid/', engineBuild: '${engineBuild}', engineFiles: ${JSON.stringify(Object.fromEntries(Object.entries(engineFiles).map(([k, v]) => [k, sha256(v)])))} };
`);
writeFileSync(join(pkgDir, 'holoceive_three.js'), "export { estimateIntrinsics } from './holoceive_sdk.js';\n" + stubs(exported('web-three.d.ts'), ['estimateIntrinsics']) + '\n');
for (const f of ['README.md', 'LICENSE.md', 'THIRD_PARTY_NOTICES.md']) writeFileSync(join(pkgDir, f), `# ${f} (dummy)\n`);
execFileSync('tar', ['-czf', join(web, `holoceive-sdk-${version}.tgz`), '-C', join(out, '.npm-stage'), 'package']);
const eng = mk(`.engine-stage/${engineBuild}`);
for (const [p, t] of Object.entries(engineFiles)) { mkdirSync(dirname(join(eng, p)), {recursive: true}); writeFileSync(join(eng, p), t); }
writeFileSync(join(eng, 'engine-files.json'), JSON.stringify({schema: 'holoceive.web-engine-files.v1', engineBuild, sdkVersion: version,
  files: Object.entries(engineFiles).map(([path, t]) => ({path, sha256: sha256(t), bytes: Buffer.byteLength(t)}))}, null, 1) + '\n');
execFileSync('zip', ['-q', '-X', '-r', join(web, `holoceive-sdk-engine-${engineBuild}.zip`), engineBuild], {cwd: join(out, '.engine-stage')});
rmSync(join(out, '.npm-stage'), {recursive: true});
rmSync(join(out, '.engine-stage'), {recursive: true});

// ios: a zip whose top folder is HoloceiveSDK.xcframework (an Info.plist only).
const ios = mk('ios');
const stage = mk('.ios-stage/HoloceiveSDK.xcframework');
writeFileSync(join(stage, 'Info.plist'), '<?xml version="1.0" encoding="UTF-8"?>\n<plist version="1.0"><dict><key>XCFrameworkFormatVersion</key><string>1.0</string><key>AvailableLibraries</key><array/></dict></plist>\n');
execFileSync('zip', ['-q', '-X', '-r', join(ios, 'HoloceiveSDK.xcframework.zip'), 'HoloceiveSDK.xcframework'], {cwd: join(out, '.ios-stage')});
rmSync(join(out, '.ios-stage'), {recursive: true});

// android: the AAR.
const android = mk('android');
const aar = join(android, `holoceive-sdk-${version}.aar`);
if (process.env.SKIP_AAR === '1') {
  const d = mk('.aar-stage');
  writeFileSync(join(d, 'AndroidManifest.xml'), '<?xml version="1.0" encoding="utf-8"?>\n<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="com.holoceive.sdk" />\n');
  execFileSync('zip', ['-q', join(d, 'classes.jar'), 'AndroidManifest.xml'], {cwd: d});
  execFileSync('zip', ['-q', '-X', aar, 'AndroidManifest.xml', 'classes.jar'], {cwd: d});
  rmSync(d, {recursive: true});
} else {
  const fixture = join(repo, 'tests', 'fixtures', 'dummy-aar');
  const gradlew = join(repo, 'examples', 'android', 'gradlew');
  execFileSync(gradlew, ['--no-daemon', '-q', '-p', fixture, 'assembleRelease'], {stdio: 'inherit'});
  cpSync(join(fixture, 'build', 'outputs', 'aar', 'holoceive-sdk-dummy-release.aar'), aar);
}

// unity: the package folder without package.json (the release adds the repository's manifest).
const unity = mk('unity/com.holoceive.sdk/Runtime');
cpSync(join(repo, 'api-surface', 'unity', 'HoloceiveAR.cs'), join(unity, 'HoloceiveAR.cs'));
writeFileSync(join(unity, 'Holoceive.Sdk.asmdef'), JSON.stringify({name: 'Holoceive.Sdk', rootNamespace: 'Holoceive.Sdk'}, null, 2) + '\n');
for (const sample of JSON.parse(readFileSync(join(repo, 'unity', 'package.json'), 'utf8')).samples ?? []) {
  const dir = mk(`unity/com.holoceive.sdk/${sample.path}`);
  writeFileSync(join(dir, 'README.md'), `# ${sample.displayName} (dummy)\n`);
}
console.log(`dummy release input ${version} in ${out}${existsSync(aar) ? '' : ' (no AAR!)'}`);
