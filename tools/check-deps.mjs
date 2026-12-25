#!/usr/bin/env node
// Every version this repository tells people to install must exist where they install it from.
// Usage: node tools/check-deps.mjs [--own-unpublished]
//   --own-unpublished   before a release: this repository's own VERSION may still be missing in the registries
// Unity: the example's manifest and unity/package.json, against the example's scoped registries and packages.unity.com. Measured with
// Unity 6000.3.7f1: a version a project names itself is taken literally and must exist; a missing version that only a package names is
// replaced by the one that belongs to the editor. So the second is a note, except in unity/package.json before it is published.
// npm: the examples' package.json and import map. Gradle: plugins, libraries and the wrapper. iOS: the tag of the Swift package.
import {readFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const UNITY = 'https://packages.unity.com', NPM = 'https://registry.npmjs.org';
const MAVEN = ['https://dl.google.com/dl/android/maven2', 'https://repo1.maven.org/maven2', 'https://plugins.gradle.org/m2', 'https://engine.holoceive.com/maven'];

const parts = v => v.split('-')[0].split('.').map(Number);
export const newer = (a, b) => {
  const x = parts(a), y = parts(b);
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return !a.includes('-') && b.includes('-');
};
export const near = (versions, v) => versions.filter(x => parts(x).slice(0, 2).join() === parts(v).slice(0, 2).join()).sort((a, b) => newer(a, b) ? -1 : 1).slice(0, 4);

// The versions a project asks for: name -> {version, by: who asked}, the highest one counts. `lookup(name)` gives {versions, dependencies(version)} or null.
export async function resolveUnity(manifest, lookup) {
  const chosen = new Map(), queue = Object.entries(manifest.dependencies).map(([n, v]) => [n, v, 'the project']), problems = [];
  while (queue.length) {
    const [name, version, by] = queue.shift();
    if (name.startsWith('com.unity.modules.') || !/^\d/.test(version)) continue;
    const had = chosen.get(name);
    if (had && !newer(version, had.version)) continue;
    chosen.set(name, {version, by});
    const pkg = await lookup(name);
    if (pkg?.versions.includes(version)) for (const [n, v] of Object.entries(pkg.dependencies(version))) queue.push([n, v, `${name} ${version}`]);
  }
  for (const [name, {version, by}] of chosen) {
    const pkg = await lookup(name);
    if (!pkg?.versions.includes(version)) problems.push({name, version, by, near: pkg ? near(pkg.versions, version) : []});
  }
  return {chosen, problems};
}

export const gradleCoordinates = text => [
  ...[...text.matchAll(/id\("([\w.-]+)"\)\s*version\s*"([^"]+)"/g)].map(m => [m[1], `${m[1]}.gradle.plugin`, m[2]]),
  ...[...text.matchAll(/implementation\("([\w.-]+):([\w.-]+):([^"$]+)"\)/g)].map(m => m.slice(1, 4))];

async function main() {
  const ownMissing = process.argv.includes('--own-unpublished');
  const read = p => readFileSync(join(repo, p), 'utf8'), json = p => JSON.parse(read(p));
  const own = read('VERSION').trim(), failures = [];
  let count = 0;
  const get = async (url, init) => {
    for (let i = 0; ; i++) try { return await fetch(url, {...init, signal: AbortSignal.timeout(30_000)}); } catch (e) { if (i === 2) throw new Error(`${url}: ${e.message}`); }
  };
  const report = (ok, where, what, more = '', isOwn = false, onlyNote = false) => {
    count++;
    if (!ok && onlyNote) return console.log(`note ${where}: ${what} does not exist${more}; Unity takes the version of the editor`);
    const waiting = !ok && isOwn && ownMissing;
    console.log(`${ok ? 'ok  ' : waiting ? 'wait' : 'FAIL'} ${where}: ${what}${ok ? '' : waiting ? ' is not published yet' : ` does not exist${more}`}`);
    if (!ok && !waiting) failures.push(`${where}: ${what}`);
  };
  const cache = new Map();
  const registry = async (base, name) => {
    const key = `${base}/${name.replace('/', '%2f')}`;
    if (!cache.has(key)) { const r = await get(key); if (!r.ok && r.status !== 404) throw new Error(`${key}: HTTP ${r.status}`); cache.set(key, r.ok ? await r.json() : null); }
    return cache.get(key);
  };

  const example = json('examples/unity/Packages/manifest.json'), sdk = json('unity/package.json');
  const base = name => (example.scopedRegistries ?? []).find(r => r.scopes.some(s => name === s || name.startsWith(s + '.')))?.url ?? UNITY;
  const lookup = async name => {
    const d = await registry(base(name), name), local = name === sdk.name ? {[sdk.version]: sdk} : {};
    const all = {...d?.versions, ...(d?.versions?.[sdk.version] ? {} : local)};
    return Object.keys(all).length ? {versions: Object.keys(all), dependencies: v => all[v].dependencies ?? {}} : null;
  };
  const published = await registry(base(sdk.name), sdk.name), isPublished = Boolean(published?.versions?.[own]);
  for (const [where, manifest, frozen] of [['unity/package.json', {dependencies: sdk.dependencies}, isPublished], ['examples/unity', example, false]]) {
    const {chosen, problems} = await resolveUnity(manifest, lookup);
    for (const [name, {version, by}] of chosen) {
      const p = problems.find(x => x.name === name);
      report(!p, where, `${name} ${version} (asked by ${by})`, p?.near.length ? `; there is ${p.near.join(', ')}` : '', name === sdk.name && version === own, frozen || by !== 'the project');
    }
  }
  report(isPublished, 'Unity package', `${sdk.name} ${own} on ${base(sdk.name)}`, '', true);

  const vite = json('examples/web-vite/package.json');
  for (const [name, v] of Object.entries({...vite.dependencies, ...vite.devDependencies})) report(Boolean((await registry(NPM, name))?.versions?.[v]), 'examples/web-vite', `${name} ${v}`, '', name.startsWith('@holoceive/') && v === own);
  for (const [, url] of read('examples/web-script/index.html').matchAll(/"(https:\/\/cdn[^"]+)"/g)) report((await get(url, {method: 'HEAD'})).ok, 'examples/web-script', url, '', url.includes(`@${own}/`));

  const gradle = ['examples/android/build.gradle.kts', 'examples/android/app/build.gradle.kts'].flatMap(f => gradleCoordinates(read(f)));
  for (const [g, a, v] of gradle) {
    let ok = false;
    for (const m of MAVEN) if (!ok) ok = (await get(`${m}/${g.replaceAll('.', '/')}/${a}/${v}/${a}-${v}.pom`, {method: 'HEAD'})).ok;
    report(ok, 'examples/android', `${g}:${a}:${v}`, '', g === 'com.holoceive' && v === own);
  }
  const wrapper = /distributionUrl=(\S+)/.exec(read('examples/android/gradle/wrapper/gradle-wrapper.properties'))[1].replaceAll('\\', '');
  report((await get(wrapper, {method: 'HEAD'})).ok, 'examples/android', wrapper);

  const [, url, version] = /url: (https:\/\/github\.com\/\S+)\n\s+exactVersion: (\S+)/.exec(read('examples/ios/project.yml'));
  report((await get(`${url}/releases/download/v${version}/HoloceiveSDK.xcframework.zip`, {method: 'HEAD'})).ok, 'examples/ios', `${url} ${version}`, '', version === own);

  if (count < 12) throw new Error(`only ${count} versions were looked at: a file has changed its form`);
  console.log(failures.length ? `\n${failures.length} of ${count} versions do not exist` : `\nall ${count} versions exist`);
  process.exit(failures.length ? 1 : 0);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(e => { console.error(e.message); process.exit(2); });
