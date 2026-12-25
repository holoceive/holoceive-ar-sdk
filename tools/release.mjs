#!/usr/bin/env node
// Stages one Holoceive SDK release from built artefacts, up to (not including) any upload.
// Usage: node tools/release.mjs <command> --input <release dir> [--out <dir>] [options]
// See tools/README.md for the input layout, the output layout and every option.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {basename, dirname, join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const GROUP = 'com.holoceive', ARTIFACT = 'holoceive-sdk', NPM = '@holoceive/sdk', UPM = 'com.holoceive.sdk';
const SWIFT_ZIP = 'HoloceiveSDK.xcframework.zip';
const RELEASE_URL = v => `https://github.com/holoceive/holoceive-ar-sdk/releases/download/v${v}`;
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

export const inputLayout = v => ({
  required: [
    'VERSION',
    'THIRD_PARTY_NOTICES.md',
    `web/holoceive-sdk-${v}.tgz`,
    `ios/${SWIFT_ZIP}`,
    `android/${ARTIFACT}-${v}.aar`,
    [`unity/${UPM}-${v}.tgz`, `unity/${UPM}/Runtime`],
  ],
  optional: [`android/${ARTIFACT}-${v}-javadoc.jar`, `unity/${UPM}/Editor`, `unity/${UPM}/Plugins`, 'web/holoceive-sdk-engine-<engine build>.zip', 'target-tool/holoceive_target-<tool version>-py3-none-any.whl'],
});
const TOOL_WHEEL = /^holoceive_target-[0-9][0-9A-Za-z.]*-py3-none-any\.whl$/;
// The npm package as the SDK build packs it (publishable as it is) and, next to it, the engine files archive of the
// same engine build (for apps that host the engine themselves: initialize({engineBase})).
export const NPM_ENTRIES = {'.': ['holoceive_sdk.js', 'holoceive_sdk.d.ts'], './three': ['holoceive_three.js', 'holoceive_three.d.ts']};
const ENGINE_ZIP = /^holoceive-sdk-engine-([A-Za-z0-9][A-Za-z0-9._-]{0,99})\.zip$/;
const tarList = tgz => execFileSync('tar', ['-tzf', tgz], {encoding: 'utf8'}).split('\n').filter(Boolean);
const tarFile = (tgz, p) => execFileSync('tar', ['-xzOf', tgz, p], {encoding: 'utf8', maxBuffer: 64 << 20});
const zipList = zip => execFileSync('unzip', ['-Z1', zip], {encoding: 'utf8'}).split('\n').filter(Boolean);
const zipFile = (zip, p) => execFileSync('unzip', ['-p', zip, p], {maxBuffer: 256 << 20});

// The engine files the wrapper checks (ENDPOINTS.engineFiles: path -> sha256).
export function engineFilesOf(js) {
  const m = /const ENDPOINTS = \{[^\n]*?engineFiles: (\{[^}]*\})/.exec(js);
  return m ? JSON.parse(m[1]) : null;
}

// web/: the npm tarball and the optional engine archive; returns {errors, engineBuild, engineArchive}.
export function checkWeb(input, version) {
  const errors = [], dir = join(input, 'web');
  const tgz = join(dir, `holoceive-sdk-${version}.tgz`);
  const zips = existsSync(dir) ? readdirSync(dir).filter(f => ENGINE_ZIP.test(f)) : [];
  for (const f of existsSync(dir) ? readdirSync(dir) : []) {
    if (/\.wasm$|^libhc_runtime|^engine$|^mt$|^st$/.test(f)) errors.push(`web/${f}: engine files go in the engine archive (web/holoceive-sdk-engine-<build>.zip), not loose in web/`);
    else if (f !== basename(tgz) && !ENGINE_ZIP.test(f)) errors.push(`web/${f}: not part of the web input (the npm tarball and the engine archive)`);
  }
  if (zips.length > 1) errors.push(`web/: ${zips.length} engine archives (${zips.join(', ')}); one per release`);
  if (!existsSync(tgz)) return {errors};
  const list = tarList(tgz);
  const pkg = JSON.parse(tarFile(tgz, 'package/package.json'));
  if (pkg.name !== NPM) errors.push(`${basename(tgz)}: package name ${pkg.name}, want ${NPM}`);
  if (pkg.version !== version) errors.push(`${basename(tgz)}: package version ${pkg.version}, want ${version}`);
  for (const [entry, want] of Object.entries(NPM_ENTRIES)) {
    const e = pkg.exports?.[entry];
    if (!e) { errors.push(`${basename(tgz)}: package.json exports has no "${entry}" entry (${entry === '.' ? NPM : NPM + '/three'})`); continue; }
    for (const [cond, file] of [['import', want[0]], ['types', want[1]]]) {
      if (e[cond] !== `./${file}`) errors.push(`${basename(tgz)}: exports["${entry}"].${cond} is ${e[cond]}, want ./${file} (files at the package root)`);
      if (!list.includes(`package/${file}`)) errors.push(`${basename(tgz)}: package/${file} missing`);
    }
  }
  for (const f of list) if (/\.wasm$|libhc_runtime/.test(f)) errors.push(`${basename(tgz)}: ${f}: the npm package holds the wrapper and typings only; the engine is served by Holoceive`);
  let engineBuild = null, engineArchive = null;
  if (list.includes('package/holoceive_sdk.js')) {
    const js = tarFile(tgz, 'package/holoceive_sdk.js');
    const build = engineBuildOf(js);
    if (build.error) errors.push(`${basename(tgz)}: holoceive_sdk.js: ${build.error}`);
    engineBuild = build.id ?? null;
    if (zips.length === 1) {
      const zip = join(dir, zips[0]), id = ENGINE_ZIP.exec(zips[0])[1];
      engineArchive = {file: zips[0], engineBuild: id};
      if (engineBuild && id !== engineBuild) errors.push(`web/${zips[0]}: engine build ${id}, but the npm package loads ${engineBuild}`);
      const entries = zipList(zip);
      const bad = entries.filter(e => !e.startsWith(`${id}/`));
      if (bad.length) errors.push(`web/${zips[0]}: entries outside ${id}/: ${bad.slice(0, 3).join(', ')}`);
      if (!entries.includes(`${id}/engine-files.json`)) errors.push(`web/${zips[0]}: no ${id}/engine-files.json`);
      else {
        const listed = JSON.parse(zipFile(zip, `${id}/engine-files.json`).toString('utf8'));
        if (listed.engineBuild !== id) errors.push(`web/${zips[0]}: engine-files.json names engine build ${listed.engineBuild}`);
        const want = engineFilesOf(js);
        const have = Object.fromEntries((listed.files ?? []).map(f => [f.path, f.sha256]));
        for (const f of listed.files ?? []) {
          if (!entries.includes(`${id}/${f.path}`)) errors.push(`web/${zips[0]}: ${f.path} listed but missing`);
          else if (sha('sha256', zipFile(zip, `${id}/${f.path}`)) !== f.sha256) errors.push(`web/${zips[0]}: ${f.path} does not match its sha256 in engine-files.json`);
        }
        if (!want) errors.push(`${basename(tgz)}: holoceive_sdk.js lists no engine files (ENDPOINTS.engineFiles), so a self-hosted engine cannot be checked`);
        else if (JSON.stringify(Object.entries(want).sort()) !== JSON.stringify(Object.entries(have).sort()))
          errors.push(`web/${zips[0]}: its engine files are not the ones the npm package checks (ENDPOINTS.engineFiles)`);
      }
    }
  }
  return {errors, engineBuild, engineArchive};
}

const sha = (alg, buf) => createHash(alg).update(buf).digest('hex');
const files = dir => readdirSync(dir, {recursive: true}).map(String).filter(p => statSync(join(dir, p)).isFile()).sort();
const log = (...a) => console.log(...a);

function parse(argv) {
  const [cmd, ...rest] = argv, opts = {only: null};
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--ephemeral-signing-key') opts.ephemeralKey = true;
    else if (a === '--write-package-swift') opts.writePackageSwift = true;
    else if (a.startsWith('--')) opts[a.slice(2)] = rest[++i];
    else throw new Error(`unknown argument ${a}`);
  }
  if (opts.only) opts.only = new Set(opts.only.split(','));
  return {cmd, opts};
}

// The web wrapper loads the engine from <engine host>/<engine build>/{mt,st}/; the build step writes that id into the
// wrapper's ENDPOINTS line. A wrapper without it would look for the engine in the wrong place.
export function engineBuildOf(js) {
  const ids = [...js.matchAll(/const ENDPOINTS = \{[^\n]*?engineBuild: '([^']*)'/g)].map(m => m[1]);
  if (ids.length !== 1) return {error: `the engine location (const ENDPOINTS = {... engineBuild: '<id>'}) was found ${ids.length} times, want once`};
  const [id] = ids;
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(id)) return {error: `engine build id '${id}' is empty or not 1-100 letters, digits, '.', '_' or '-'`};
  if (/^v?\d+(\.\d+)*([-+][0-9A-Za-z.-]+)?$/.test(id)) return {error: `engine build id '${id}' is a bare version, not a registered engine build`};
  return {id};
}

const kindOf = p => ({web: 'npm', ios: 'swift', android: 'maven', unity: 'unity'})[(Array.isArray(p) ? p[0] : p).split('/')[0]];

// A Unity package tarball as the SDK build packs it (published unchanged): its manifest is this repository's
// unity/package.json, and it has the runtime, a licence and every sample the manifest lists.
export function checkUnityTarball(tgz, version) {
  const errors = [], list = tarList(tgz), name = basename(tgz);
  if (!list.includes('package/package.json')) return [`${name}: no package/package.json`];
  const m = JSON.parse(tarFile(tgz, 'package/package.json'));
  if (m.name !== UPM || m.version !== version) errors.push(`${name}: manifest ${m.name}@${m.version}, want ${UPM}@${version}`);
  const mine = JSON.parse(readFileSync(join(repo, 'unity', 'package.json'), 'utf8'));
  if (JSON.stringify({...m, version: null}) !== JSON.stringify({...mine, version: null})) errors.push(`${name}: its package.json differs from unity/package.json of this repository (run the repository sync)`);
  if (!list.some(l => l.startsWith('package/Runtime/'))) errors.push(`${name}: no package/Runtime/`);
  if (!list.includes('package/LICENSE.md') && !list.includes('package/LICENSE-SDK.md')) errors.push(`${name}: no licence file`);
  for (const sample of m.samples ?? []) if (!list.some(l => l.startsWith(`package/${sample.path}/`))) errors.push(`${name}: sample ${sample.path} missing`);
  for (const l of list) if (!l.startsWith('package/')) errors.push(`${name}: ${l} outside package/`);
  return errors;
}

// `only` (a Set of swift, npm, maven, unity) limits the required files to those packages.
export function checkInput(input, only) {
  const errors = [];
  if (!existsSync(join(input, 'VERSION'))) return {version: null, errors: [`missing ${join(input, 'VERSION')}`]};
  const version = readFileSync(join(input, 'VERSION'), 'utf8').trim();
  if (!SEMVER.test(version)) errors.push(`VERSION "${version}" is not a semantic version`);
  for (const p of inputLayout(version).required) {
    if (only && kindOf(p) && !only.has(kindOf(p))) continue;
    if (Array.isArray(p) ? !p.some(x => existsSync(join(input, x))) : !existsSync(join(input, p))) errors.push(`missing ${Array.isArray(p) ? p.join(' or ') : p}`);
  }
  if ((!only || only.has('unity')) && existsSync(join(input, 'unity', `${UPM}-${version}.tgz`))) errors.push(...checkUnityTarball(join(input, 'unity', `${UPM}-${version}.tgz`), version));
  const tools = existsSync(join(input, 'target-tool')) ? readdirSync(join(input, 'target-tool')) : [];
  for (const f of tools) if (!TOOL_WHEEL.test(f)) errors.push(`target-tool/${f}: only the target tool wheel holoceive_target-<version>-py3-none-any.whl goes here`);
  if (!only || only.has('npm')) errors.push(...checkWeb(input, version).errors);
  if (existsSync(join(input, 'unity', UPM, 'package.json'))) errors.push(`unity/${UPM}/package.json must not be in the input: the manifest comes from unity/package.json in this repository`);
  const zip = join(input, 'ios', SWIFT_ZIP);
  if (existsSync(zip)) {
    const list = execFileSync('unzip', ['-Z1', zip], {encoding: 'utf8'}).split('\n');
    if (!list.some(l => l.startsWith('HoloceiveSDK.xcframework/Info.plist'))) errors.push(`${SWIFT_ZIP} must contain HoloceiveSDK.xcframework/Info.plist at its top level`);
  }
  const aar = join(input, 'android', `${ARTIFACT}-${version}.aar`);
  if (existsSync(aar)) {
    const list = execFileSync('unzip', ['-Z1', aar], {encoding: 'utf8'}).split('\n');
    for (const need of ['AndroidManifest.xml', 'classes.jar']) if (!list.includes(need)) errors.push(`the AAR has no ${need}`);
  }
  return {version, errors};
}

// (a) Swift: checksum of the xcframework zip (same value as `swift package compute-checksum`) into Package.swift.
export function fillPackageSwift(text, version, checksum) {
  const out = text
    .replace(/^let version = ".*"$/m, `let version = "${version}"`)
    .replace(/^let checksum = ".*"$/m, `let checksum = "${checksum}"`);
  if (!out.includes(`let version = "${version}"`) || !out.includes(`let checksum = "${checksum}"`)) throw new Error('Package.swift has no `let version` / `let checksum` lines');
  return out;
}

function stageSwift(input, out, version, opts) {
  const zip = readFileSync(join(input, 'ios', SWIFT_ZIP));
  const checksum = sha('sha256', zip);
  const dir = join(out, 'swift');
  mkdirSync(dir, {recursive: true});
  cpSync(join(input, 'ios', SWIFT_ZIP), join(dir, SWIFT_ZIP));
  const filled = fillPackageSwift(readFileSync(join(repo, 'Package.swift'), 'utf8'), version, checksum);
  writeFileSync(join(dir, 'Package.swift'), filled);
  if (opts.writePackageSwift) writeFileSync(join(repo, 'Package.swift'), filled);
  log(`swift: ${SWIFT_ZIP} sha256 ${checksum}; asset URL ${RELEASE_URL(version)}/${SWIFT_ZIP}`);
  return {checksum, assetUrl: `${RELEASE_URL(version)}/${SWIFT_ZIP}`};
}

// (b) npm: the SDK's npm tarball unchanged (entries "." and "./three", files at the package root) and, when the input
// has it, the engine files archive of the same engine build, attached to the GitHub release.
function stageNpm(input, out, version) {
  const {engineBuild, engineArchive} = checkWeb(input, version);
  mkdirSync(join(out, 'npm'), {recursive: true});
  const name = `holoceive-sdk-${version}.tgz`, tgz = join(out, 'npm', name);
  cpSync(join(input, 'web', name), tgz);
  const distTag = version.includes('-') ? 'next' : 'latest';
  log(`npm: ${relative(out, tgz)} (exports ${Object.keys(NPM_ENTRIES).join(', ')}; engine build ${engineBuild}); publish later with: npm publish ${name} --tag ${distTag}`);
  const result = {tarball: tgz, distTag, engineBuild};
  if (engineArchive) {
    mkdirSync(join(out, 'web'), {recursive: true});
    const zip = join(out, 'web', engineArchive.file);
    cpSync(join(input, 'web', engineArchive.file), zip);
    result.engineArchive = {file: relative(out, zip), engineBuild: engineArchive.engineBuild, sha256: sha('sha256', readFileSync(zip))};
    log(`web: ${relative(out, zip)} (engine files of ${engineArchive.engineBuild}; attach to the GitHub release v${version})`);
  } else log('web: no engine files archive in the input (web/holoceive-sdk-engine-<build>.zip); the release then has none to attach');
  return result;
}

// (c) Maven Central (Central Portal "bundle" upload): repository layout under com/holoceive/holoceive-sdk/<v>/,
// POM + Gradle module metadata + AAR + sources jar + javadoc jar, each with .md5/.sha1/.sha256/.sha512 and .asc.
export function gradleModule(version, aarName, aar) {
  const file = {name: aarName, url: aarName, size: aar.length, sha512: sha('sha512', aar), sha256: sha('sha256', aar), sha1: sha('sha1', aar), md5: sha('md5', aar)};
  const variant = (name, usage) => ({
    name,
    attributes: {'org.gradle.category': 'library', 'org.gradle.dependency.bundling': 'external', 'org.gradle.libraryelements': 'aar', 'org.gradle.usage': usage},
    files: [file],
  });
  return {
    formatVersion: '1.1',
    component: {group: GROUP, module: ARTIFACT, version, attributes: {'org.gradle.status': version.includes('-') ? 'integration' : 'release'}},
    createdBy: {gradle: {version: '8.14'}},
    variants: [variant('releaseVariantReleaseApiPublication', 'java-api'), variant('releaseVariantReleaseRuntimePublication', 'java-runtime')],
  };
}

function zipDir(dir, zipFile) {
  rmSync(zipFile, {force: true});
  execFileSync('zip', ['-q', '-X', '-r', zipFile, '.'], {cwd: dir});
}

function signer(opts, out) {
  if (opts['sign-key']) return {args: ['--local-user', opts['sign-key']], env: process.env};
  if (!opts.ephemeralKey) return null;
  // Test signing only: a throwaway key in a fresh GNUPGHOME inside the output folder. Never uploaded.
  const home = join(out, '.gnupg-ephemeral');
  rmSync(home, {recursive: true, force: true});
  mkdirSync(home, {recursive: true, mode: 0o700});
  const env = {...process.env, GNUPGHOME: home};
  execFileSync('gpg', ['--batch', '--pinentry-mode', 'loopback', '--passphrase', '', '--quick-gen-key', 'Release dry run <dry-run@invalid>', 'ed25519', 'sign', '1d'], {env, stdio: 'ignore'});
  return {args: [], env, ephemeral: true};
}

function stageMaven(input, out, version, opts) {
  const root = join(out, 'maven');
  rmSync(root, {recursive: true, force: true});
  const dir = join(root, ...GROUP.split('.'), ARTIFACT, version);
  mkdirSync(dir, {recursive: true});
  const base = `${ARTIFACT}-${version}`;
  const aar = readFileSync(join(input, 'android', `${base}.aar`));
  writeFileSync(join(dir, `${base}.aar`), aar);
  writeFileSync(join(dir, `${base}.pom`), readFileSync(join(repo, 'android', 'pom.template.xml'), 'utf8').replaceAll('@VERSION@', version));
  writeFileSync(join(dir, `${base}.module`), JSON.stringify(gradleModule(version, `${base}.aar`, aar), null, 2) + '\n');
  // Binary SDK: the sources jar holds only a README (the SDK is not open source; Central accepts this).
  // The javadoc jar is the built API reference when the input has one, else a README pointing to the docs.
  const tmp = join(out, '.jars');
  rmSync(tmp, {recursive: true, force: true});
  for (const kind of ['sources', 'javadoc']) {
    const given = join(input, 'android', `${base}-${kind}.jar`);
    if (kind === 'javadoc' && existsSync(given)) { cpSync(given, join(dir, `${base}-javadoc.jar`)); continue; }
    const d = join(tmp, kind);
    mkdirSync(d, {recursive: true});
    writeFileSync(join(d, 'README.md'), `# ${GROUP}:${ARTIFACT} ${version} (${kind})\n\nThe Holoceive SDK is distributed as a binary. API reference and documentation: https://github.com/holoceive/holoceive-ar-sdk/tree/main/docs\n`);
    zipDir(d, join(dir, `${base}-${kind}.jar`));
  }
  rmSync(tmp, {recursive: true, force: true});
  const sign = signer(opts, out);
  for (const f of readdirSync(dir).sort()) {
    const p = join(dir, f), buf = readFileSync(p);
    for (const alg of ['md5', 'sha1', 'sha256', 'sha512']) writeFileSync(`${p}.${alg}`, sha(alg, buf));
    if (sign) execFileSync('gpg', ['--batch', '--yes', '--armor', '--detach-sign', ...sign.args, '--output', `${p}.asc`, p], {env: sign.env, stdio: 'ignore'});
  }
  // A plain Maven repository (the folder is served as it is): maven-metadata.xml of the artifact with its checksums.
  const artifactDir = dirname(dir);
  const stamp = (opts.timestamp ?? new Date().toISOString()).replace(/[-:T]/g, '').slice(0, 14);
  const earlier = opts['maven-index'] ? indexedVersions(readFileSync(opts['maven-index'], 'utf8')) : [];
  writeFileSync(join(artifactDir, 'maven-metadata.xml'), mavenMetadata(version, stamp, earlier));
  for (const alg of ['md5', 'sha1', 'sha256', 'sha512']) writeFileSync(join(artifactDir, `maven-metadata.xml.${alg}`), sha(alg, readFileSync(join(artifactDir, 'maven-metadata.xml'))));
  // Maven Central takes a signed bundle of the version folder only.
  let bundle = null;
  if (sign) {
    bundle = join(out, `central-bundle-${version}.zip`);
    const tmpRoot = join(out, '.central');
    rmSync(tmpRoot, {recursive: true, force: true});
    cpSync(dir, join(tmpRoot, ...GROUP.split('.'), ARTIFACT, version), {recursive: true});
    zipDir(tmpRoot, bundle);
    rmSync(tmpRoot, {recursive: true, force: true});
  }
  log(`maven: ${relative(out, root)} (a Maven repository: ${readdirSync(dir).length} files of ${version} and maven-metadata.xml)${bundle ? `; ${relative(out, bundle)} for Maven Central, signed${sign.ephemeral ? ' with a throwaway key' : ''}` : '; not signed, no Central bundle (pass --sign-key <id> for one)'}`);
  log(earlier.length ? `maven: the index lists ${[...earlier, version].join(', ')}` : `maven: the index lists only ${version}; when earlier versions are published, pass --maven-index <the maven-metadata.xml served now>`);
  return {bundle, repository: root, signed: !!sign, ephemeral: !!sign?.ephemeral};
}

// The versions listed in a maven-metadata.xml: a release adds to the index the repository serves, it does not replace it.
export function indexedVersions(xml) {
  const list = [...xml.matchAll(/<version>([^<]+)<\/version>/g)].map(m => m[1]);
  if (!xml.includes(`<artifactId>${ARTIFACT}</artifactId>`) || !list.length) throw new Error(`--maven-index: not a maven-metadata.xml of ${GROUP}:${ARTIFACT}`);
  return list;
}
export function mavenMetadata(version, stamp, earlier = []) {
  if (earlier.includes(version)) throw new Error(`--maven-index already lists ${version}: a published version is never replaced`);
  const versions = [...earlier, version], release = versions.filter(v => !v.includes('-')).at(-1);
  return `<?xml version="1.0" encoding="UTF-8"?>
<metadata>
  <groupId>${GROUP}</groupId>
  <artifactId>${ARTIFACT}</artifactId>
  <versioning>
    <latest>${version}</latest>
    ${release ? `<release>${release}</release>\n    ` : ''}<versions>
${versions.map(v => `      <version>${v}</version>`).join('\n')}
    </versions>
    <lastUpdated>${stamp}</lastUpdated>
  </versioning>
</metadata>
`;
}

export const requiredMavenFiles = (version, signed = true) => {
  const base = `${ARTIFACT}-${version}`;
  const main = [`${base}.pom`, `${base}.module`, `${base}.aar`, `${base}-sources.jar`, `${base}-javadoc.jar`];
  return main.flatMap(f => [f, ...['md5', 'sha1', 'sha256', 'sha512'].map(a => `${f}.${a}`), ...(signed ? [`${f}.asc`] : [])]).sort();
};

// (d) Unity: package folder = built package + this repository's package.json, README, licence, changelog and the
// quick-start sample as Samples~/QuickStart; packed as an npm-style tarball (top folder "package/"). The same tarball
// is attached to the GitHub release and published to registry.npmjs.org as the unscoped package com.holoceive.sdk,
// which Unity reads through a scoped registry (scope "com.holoceive").
function stageUnity(input, out, version) {
  const built = join(input, 'unity', `${UPM}-${version}.tgz`);
  const tgz = join(out, 'unity', `${UPM}-${version}.tgz`);
  mkdirSync(join(out, 'unity'), {recursive: true});
  if (existsSync(built)) {
    // The SDK build's own tarball, unchanged (checkInput compared its manifest with unity/package.json).
    cpSync(built, tgz);
    log(`unity: ${relative(out, tgz)} (the SDK build's tarball, unchanged); publish later with: npm publish ${basename(tgz)} --tag ${version.includes('-') ? 'next' : 'latest'} (registry.npmjs.org)`);
    return {tarball: tgz, asBuilt: true};
  }
  const stage = join(out, 'unity', '.stage');
  const pkgDir = join(stage, 'package');
  rmSync(stage, {recursive: true, force: true});
  mkdirSync(pkgDir, {recursive: true});
  cpSync(join(input, 'unity', UPM), pkgDir, {recursive: true});
  const manifest = JSON.parse(readFileSync(join(repo, 'unity', 'package.json'), 'utf8'));
  manifest.version = version;
  writeFileSync(join(pkgDir, 'package.json'), JSON.stringify(manifest, null, 2) + '\n');
  const added = [];
  const add = (from, name) => { if (!existsSync(join(pkgDir, name))) { cpSync(from, join(pkgDir, name)); added.push(name); } };
  add(join(repo, 'unity', 'README.md'), 'README.md');
  add(join(repo, 'LICENSE-SDK.md'), 'LICENSE.md');
  add(join(repo, 'CHANGELOG.md'), 'CHANGELOG.md');
  if (existsSync(join(input, 'THIRD_PARTY_NOTICES.md'))) add(join(input, 'THIRD_PARTY_NOTICES.md'), 'Third Party Notices.md');
  // Unity ignores a file without a .meta in an immutable (registry) package: one for each file added here.
  for (const f of added) {
    const meta = join(pkgDir, `${f}.meta`);
    if (!existsSync(meta)) writeFileSync(meta, `fileFormatVersion: 2\nguid: ${sha('md5', Buffer.from(`${UPM}/${f}`))}\nTextScriptImporter:\n  externalObjects: {}\n  userData: \n  assetBundleName: \n  assetBundleVariant: \n`);
  }
  execFileSync('tar', ['-czf', tgz, '-C', stage, 'package']);
  rmSync(stage, {recursive: true, force: true});
  log(`unity: ${relative(out, tgz)}; publish later with: npm publish ${basename(tgz)} --tag ${version.includes('-') ? 'next' : 'latest'} (registry.npmjs.org)`);
  return {tarball: tgz};
}

// (f) The target tool wheel, unchanged (the website serves the same file).
function stageTool(input, out) {
  const dir = join(input, 'target-tool');
  const wheels = existsSync(dir) ? readdirSync(dir).filter(f => TOOL_WHEEL.test(f)) : [];
  if (!wheels.length) return null;
  mkdirSync(join(out, 'target-tool'), {recursive: true});
  for (const f of wheels) cpSync(join(dir, f), join(out, 'target-tool', f));
  log(`target tool: ${wheels.map(f => 'target-tool/' + f).join(', ')} (attach to the GitHub release)`);
  return wheels;
}

export function stage(input, out, opts = {}) {
  const {version, errors} = checkInput(input, opts.only);
  if (errors.length) throw new Error('The release input is incomplete:\n  ' + errors.join('\n  '));
  const want = k => !opts.only || opts.only.has(k);
  if (opts.dryRun) {
    log(`dry run: ${version} from ${input}`);
    for (const k of ['swift', 'npm', 'maven', 'unity']) if (want(k)) log(`  would stage ${k} into ${join(out, k)}`);
    const web = want('npm') ? checkWeb(input, version) : {};
    if (want('npm')) log(web.engineArchive ? `  would attach web/${web.engineArchive.file} (engine build ${web.engineArchive.engineBuild})` : '  no engine files archive in the input');
    return {version, dryRun: true, ...(web.engineArchive ? {engineArchive: web.engineArchive} : {})};
  }
  mkdirSync(out, {recursive: true});
  const result = {version};
  if (want('swift')) result.swift = stageSwift(input, out, version, opts);
  if (want('npm')) result.npm = stageNpm(input, out, version);
  if (want('maven')) result.maven = stageMaven(input, out, version, opts);
  if (want('unity')) result.unity = stageUnity(input, out, version);
  result.tool = stageTool(input, out);
  if (want('npm')) result.engineBuild = result.npm.engineBuild;
  const manifest = {version, ...(result.engineBuild ? {engineBuild: result.engineBuild} : {}),
    ...(result.npm?.engineArchive ? {engineArchive: result.npm.engineArchive} : {}),
    assets: Object.fromEntries(files(out).filter(f => !f.includes('.stage') && !f.includes('.gnupg') && !f.startsWith('.verify') && !f.startsWith('npm/package/') && !f.startsWith('maven/') && f !== 'RELEASE.json').map(f => [f, sha('sha256', readFileSync(join(out, f)))]))};
  writeFileSync(join(out, 'RELEASE.json'), JSON.stringify(manifest, null, 2) + '\n');
  return result;
}

// (e) Verification: install each staged package into the matching example and build it.
export function verify(out, opts = {}) {
  const version = JSON.parse(readFileSync(join(out, 'RELEASE.json'), 'utf8')).version;
  const work = resolve(opts.work ?? join(out, '.verify'));
  rmSync(work, {recursive: true, force: true});
  mkdirSync(work, {recursive: true});
  const results = [];
  const run = (label, fn) => { try { fn(); results.push([label, 'ok']); } catch (e) { results.push([label, 'FAILED: ' + String(e.stderr || e.stdout || e.message).slice(-2000)]); } };
  const want = k => !opts.only || opts.only.has(k);

  if (want('npm') && existsSync(join(out, 'npm'))) run('npm: examples/web-vite builds against the staged tarball', () => {
    const tgz = readdirSync(join(out, 'npm')).find(f => f.endsWith('.tgz'));
    const app = join(work, 'web-vite');
    cpSync(join(repo, 'examples', 'web-vite'), app, {recursive: true, filter: s => !/node_modules|dist/.test(relative(repo, s))});
    const pkg = JSON.parse(readFileSync(join(app, 'package.json'), 'utf8'));
    pkg.dependencies['@holoceive/sdk'] = 'file:' + join(out, 'npm', tgz);
    writeFileSync(join(app, 'package.json'), JSON.stringify(pkg, null, 2));
    execFileSync('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], {cwd: app, stdio: 'pipe'});
    const installed = JSON.parse(readFileSync(join(app, 'node_modules', '@holoceive', 'sdk', 'package.json'), 'utf8'));
    if (installed.version !== version) throw new Error(`installed ${installed.version}, expected ${version}`);
    execFileSync('npm', ['run', 'build'], {cwd: app, stdio: 'pipe'});
  });
  if (want('npm') && existsSync(join(out, 'npm'))) run('npm: the tarball has the entries @holoceive/sdk and @holoceive/sdk/three; RELEASE.json names the engine archive it was staged with', () => {
    const tgz = join(out, 'npm', `holoceive-sdk-${version}.tgz`);
    const pkg = JSON.parse(tarFile(tgz, 'package/package.json')), list = tarList(tgz);
    for (const [entry, want] of Object.entries(NPM_ENTRIES)) for (const f of want) if (!pkg.exports?.[entry] || !list.includes(`package/${f}`)) throw new Error(`missing ${entry} -> ${f}`);
    const rel = JSON.parse(readFileSync(join(out, 'RELEASE.json'), 'utf8'));
    if (rel.engineArchive) {
      if (rel.engineArchive.engineBuild !== rel.engineBuild) throw new Error(`engine archive ${rel.engineArchive.engineBuild} != engine build ${rel.engineBuild}`);
      if (rel.assets[rel.engineArchive.file] !== rel.engineArchive.sha256 || sha('sha256', readFileSync(join(out, rel.engineArchive.file))) !== rel.engineArchive.sha256) throw new Error('engine archive checksum');
    }
  });

  if (want('maven') && existsSync(join(out, 'maven'))) run('maven: the repository has every file of the version, maven-metadata.xml and their checksums (signatures when a Central bundle was made)', () => {
    const dir = join(out, 'maven', ...GROUP.split('.'), ARTIFACT, version);
    const have = readdirSync(dir).sort();
    const signed = have.some(f => f.endsWith('.asc'));
    const need = requiredMavenFiles(version, signed);
    const missing = need.filter(f => !have.includes(f));
    if (missing.length) throw new Error('missing ' + missing.join(', '));
    if (existsSync(join(out, `central-bundle-${version}.zip`)) && !signed) throw new Error('Central bundle without signatures');
    for (const f of have.filter(f => !/\.(md5|sha1|sha256|sha512|asc)$/.test(f))) for (const alg of ['md5', 'sha1', 'sha256', 'sha512'])
      if (readFileSync(join(dir, `${f}.${alg}`), 'utf8').trim() !== sha(alg, readFileSync(join(dir, f)))) throw new Error(`${f}.${alg} does not match`);
    const meta = readFileSync(join(dirname(dir), 'maven-metadata.xml'), 'utf8');
    if (!meta.includes(`<version>${version}</version>`)) throw new Error('maven-metadata.xml does not list ' + version);
    for (const alg of ['md5', 'sha1', 'sha256', 'sha512']) if (readFileSync(join(dirname(dir), `maven-metadata.xml.${alg}`), 'utf8').trim() !== sha(alg, Buffer.from(meta))) throw new Error(`maven-metadata.xml.${alg} does not match`);
    if (!readFileSync(join(dir, `${ARTIFACT}-${version}.aar`)).equals(readFileSync(join(opts.input ?? dir, ...(opts.input ? ['android', `${ARTIFACT}-${version}.aar`] : [`${ARTIFACT}-${version}.aar`]))))) throw new Error('the AAR differs from the input');
    const pom = readFileSync(join(dir, `${ARTIFACT}-${version}.pom`), 'utf8');
    for (const tag of ['<name>', '<description>', '<url>', '<licenses>', '<developers>', '<scm>', `<version>${version}</version>`]) if (!pom.includes(tag)) throw new Error('POM lacks ' + tag);
  });
  if (want('maven') && existsSync(join(out, 'maven')) && opts.android !== false) run('maven: examples/android compiles against the staged repository', () => {
    const app = join(work, 'android');
    cpSync(join(repo, 'examples', 'android'), app, {recursive: true, filter: s => !/\/(build|\.gradle)(\/|$)/.test(s)});
    const build = join(app, 'app', 'build.gradle.kts');
    writeFileSync(build, readFileSync(build, 'utf8').replace(/"com\.holoceive:holoceive-sdk:[^"]+"/, `"${GROUP}:${ARTIFACT}:${version}"`));
    const gradle = existsSync(join(app, 'gradlew')) ? join(app, 'gradlew') : 'gradle';
    execFileSync(gradle, ['--no-daemon', '-q', `-PholoceiveRepo=${join(out, 'maven')}`, ':app:assembleDebug'], {cwd: app, stdio: 'pipe', env: process.env});
  });

  if (want('unity') && existsSync(join(out, 'unity'))) run('unity: tarball is a valid UPM package', () => {
    const tgz = join(out, 'unity', `${UPM}-${version}.tgz`);
    const list = execFileSync('tar', ['-tzf', tgz], {encoding: 'utf8'}).split('\n');
    const errors = checkUnityTarball(tgz, version);
    if (errors.length) throw new Error(errors.join('\n'));
    if (opts.input && existsSync(join(opts.input, 'unity', `${UPM}-${version}.tgz`)) && !readFileSync(tgz).equals(readFileSync(join(opts.input, 'unity', `${UPM}-${version}.tgz`)))) throw new Error('the staged tarball differs from the SDK build\'s');
  });

  if (want('swift') && existsSync(join(out, 'swift'))) run('swift: Package.swift names this version and the zip checksum', () => {
    const text = readFileSync(join(out, 'swift', 'Package.swift'), 'utf8');
    const sum = sha('sha256', readFileSync(join(out, 'swift', SWIFT_ZIP)));
    if (!text.includes(`let checksum = "${sum}"`) || !text.includes(`let version = "${version}"`)) throw new Error('Package.swift does not match the zip');
    // Resolving and building the iOS example needs macOS with Xcode: `swift package resolve` + xcodebuild.
  });
  for (const [label, status] of results) log(`${status === 'ok' ? 'PASS' : 'FAIL'} ${label}${status === 'ok' ? '' : '\n' + status}`);
  return results;
}

async function main() {
  const {cmd, opts} = parse(process.argv.slice(2));
  const input = opts.input && resolve(opts.input);
  if (cmd === 'check') {
    const {version, errors} = checkInput(input, opts.only);
    log(errors.length ? errors.join('\n') : `input complete for ${version}`);
    process.exit(errors.length ? 1 : 0);
  }
  if (cmd === 'stage') {
    const {version} = checkInput(input);
    const out = resolve(opts.out ?? join(repo, 'out', version ?? 'unknown'));
    stage(input, out, opts);
    return;
  }
  if (cmd === 'verify') {
    const results = verify(resolve(opts.out), {only: opts.only, android: opts.android !== 'false', input});
    process.exit(results.every(([, s]) => s === 'ok') ? 0 : 1);
  }
  console.error('Usage: node tools/release.mjs check --input DIR\n       node tools/release.mjs stage --input DIR [--out DIR] [--only swift,npm,maven,unity] [--dry-run] [--sign-key ID | --ephemeral-signing-key] [--write-package-swift]\n       node tools/release.mjs verify --out DIR [--only ...] [--android false]');
  process.exit(2);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(e => { console.error(e.message); process.exit(1); });
