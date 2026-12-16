#!/usr/bin/env node
// Compiles the declared API (api-surface/) and every example against it.
// Usage: node tools/check-api.mjs [--only surface|examples] [--require web,unity,android,ios] [--stubs <UnityEngine stubs .cs>] [--fetch-arcore]
//
//   web      tsc: api-surface/web.d.ts + web-three.d.ts; examples/web-script (inline module) and examples/web-vite
//   unity    dotnet build: api-surface/unity + examples/unity against the Unity stubs (tests/stubs/UnityEngine.cs)
//   android  javac: api-surface/android and examples/android against android.jar ($ANDROID_HOME/platforms/android-*) and
//            the ARCore classes (the Gradle cache's com.google.ar:core AAR, $ARCORE_AAR, or --fetch-arcore from Google Maven)
//   ios      static check of api-surface/ios (balanced, no empty list items, every referenced type declared, protocols
//            with requirements, bodies outside protocols) and of examples/ios against it (types, members, labels);
//            `swiftc -typecheck` needs macOS: see tools/README.md#api-surface
//   all      the fields each example reads from an update exist in that platform's update type
// A platform whose compiler is missing is skipped (and named) unless it is listed in --require.
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(repo, p), 'utf8');
const work = join(repo, 'tests', '.work', 'check-api');
const found = (cmd, args = ['--version']) => { try { execFileSync(cmd, args, {stdio: 'ignore'}); return true; } catch { return false; } };
const run = (cmd, args, opts = {}) => {
  try { return execFileSync(cmd, args, {encoding: 'utf8', maxBuffer: 64 << 20, ...opts}); } catch (e) { throw new Error(`${cmd} ${args.slice(0, 3).join(' ')}...\n${(e.stdout || '') + (e.stderr || '') || e.message}`.slice(0, 6000)); }
};
const walk = dir => readdirSync(join(repo, dir), {recursive: true}).map(String).map(f => `${dir}/${f}`);

// ---------------------------------------------------------------- web
export function checkWeb({only}) {
  const dir = join(work, 'ts');
  rmSync(dir, {recursive: true, force: true});
  mkdirSync(dir, {recursive: true});
  const tsc = join(repo, 'node_modules', '.bin', 'tsc');
  const surface = join(repo, 'api-surface', 'web.d.ts'), three = join(repo, 'api-surface', 'web-three.d.ts');
  const base = {target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', lib: ['ES2022', 'DOM', 'DOM.Iterable'], strict: true, noEmit: true, types: [], skipLibCheck: false,
    paths: {'@holoceive/sdk': [surface], '@holoceive/sdk/three': [three]}};
  const out = [];
  if (only !== 'examples') {
    writeFileSync(join(dir, 'tsconfig.surface.json'), JSON.stringify({compilerOptions: base, files: [surface, three]}));
    run(tsc, ['-p', join(dir, 'tsconfig.surface.json')]);
    out.push('api-surface/web.d.ts, web-three.d.ts');
  }
  if (only !== 'surface') {
    const html = read('examples/web-script/index.html');
    const map = JSON.parse(/<script type="importmap">([\s\S]*?)<\/script>/.exec(html)?.[1] ?? '{"imports":{}}').imports;
    const version = read('VERSION').trim();
    for (const [k, v] of Object.entries(map)) {
      const want = {'@holoceive/sdk': 'holoceive_sdk.js', '@holoceive/sdk/three': 'holoceive_three.js'}[k];
      if (!want || v !== `https://cdn.jsdelivr.net/npm/@holoceive/sdk@${version}/${want}`) throw new Error(`examples/web-script/index.html: import map ${k} -> ${v} (want the package root file ${want} of ${version})`);
    }
    const module = /<script type="module">\n([\s\S]*?)<\/script>/.exec(html)[1];
    writeFileSync(join(dir, 'web-script.ts'), module + '\nexport {};\n');
    writeFileSync(join(dir, 'tsconfig.script.json'), JSON.stringify({compilerOptions: {...base, strictNullChecks: false}, files: ['web-script.ts']}));
    run(tsc, ['-p', join(dir, 'tsconfig.script.json')]);
    writeFileSync(join(dir, 'tsconfig.vite.json'), JSON.stringify({extends: join(repo, 'examples', 'web-vite', 'tsconfig.json'),
      compilerOptions: {paths: base.paths, typeRoots: [join(repo, 'node_modules', '@types')], baseUrl: repo}, include: [join(repo, 'examples', 'web-vite', 'src')]}));
    run(tsc, ['-p', join(dir, 'tsconfig.vite.json')]);
    out.push('examples/web-script, examples/web-vite');
  }
  return out.join('; ');
}

// ---------------------------------------------------------------- unity
export function checkUnity({only, stubs}) {
  const dir = join(work, 'cs');
  rmSync(dir, {recursive: true, force: true});
  mkdirSync(dir, {recursive: true});
  const items = [`<Compile Include="${stubs}" />`, `<Compile Include="${join(repo, 'api-surface', 'unity')}/*.cs" />`];
  if (only !== 'surface') items.push(`<Compile Include="${join(repo, 'examples', 'unity', 'Assets', 'Scripts')}/*.cs" />`);
  writeFileSync(join(dir, 'Check.csproj'), `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net8.0</TargetFramework><OutputType>Library</OutputType><LangVersion>9.0</LangVersion><Nullable>disable</Nullable>
    <ImplicitUsings>disable</ImplicitUsings><EnableDefaultCompileItems>false</EnableDefaultCompileItems><TreatWarningsAsErrors>false</TreatWarningsAsErrors>
    <NoWarn>CS0067;CS0649;CS0169;CS0414;CS1998</NoWarn><DefineConstants>$(DefineConstants);UNITY_5_3_OR_NEWER</DefineConstants>
  </PropertyGroup>
  <ItemGroup>${items.join('')}</ItemGroup>
</Project>
`);
  run('dotnet', ['build', join(dir, 'Check.csproj'), '-nologo', '-v', 'q', '-o', join(dir, 'out')]);
  return only === 'surface' ? 'api-surface/unity' : 'api-surface/unity, examples/unity';
}

// ---------------------------------------------------------------- android
const androidJar = () => {
  for (const home of [process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT, join(homedir(), 'Android', 'Sdk')].filter(Boolean)) {
    const p = join(home, 'platforms');
    if (!existsSync(p)) continue;
    const v = readdirSync(p).filter(d => existsSync(join(p, d, 'android.jar'))).sort((x, y) => +y.split('-')[1] - +x.split('-')[1]);
    if (v.length) return join(p, v[0], 'android.jar');
  }
  return null;
};
const arcoreAar = () => {
  if (process.env.ARCORE_AAR) return process.env.ARCORE_AAR;
  const root = join(homedir(), '.gradle', 'caches', 'modules-2', 'files-2.1', 'com.google.ar', 'core');
  if (!existsSync(root)) return null;
  const want = /implementation\("com\.google\.ar:core:([\d.]+)"\)/.exec(read('examples/android/app/build.gradle.kts'))?.[1];
  for (const v of [want, ...readdirSync(root).sort().reverse()].filter(Boolean)) {
    const d = join(root, v);
    if (!existsSync(d)) continue;
    for (const h of readdirSync(d)) { const f = join(d, h, `core-${v}.aar`); if (existsSync(f)) return f; }
  }
  return null;
};
// ARCore from Google's Maven repository (the SDK's ARCore camera and the example use it), when allowed to download.
export async function fetchArcore() {
  if (arcoreAar()) return arcoreAar();
  const v = /implementation\("com\.google\.ar:core:([\d.]+)"\)/.exec(read('examples/android/app/build.gradle.kts'))[1];
  const f = join(work, 'arcore', `core-${v}.aar`);
  if (!existsSync(f)) {
    const r = await fetch(`https://dl.google.com/dl/android/maven2/com/google/ar/core/${v}/core-${v}.aar`);
    if (!r.ok) throw new Error(`ARCore ${v}: HTTP ${r.status}`);
    mkdirSync(dirname(f), {recursive: true});
    writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  }
  process.env.ARCORE_AAR = f;
  return f;
}
export function checkAndroid({only}) {
  const jar = androidJar(), aar = arcoreAar();
  if (!jar) throw new Error('no android.jar (set ANDROID_HOME)');
  if (!aar) throw new Error('no ARCore AAR (Gradle cache, $ARCORE_AAR or --fetch-arcore)');
  const dir = join(work, 'java');
  rmSync(dir, {recursive: true, force: true});
  mkdirSync(join(dir, 'classes'), {recursive: true});
  run('unzip', ['-q', '-o', aar, 'classes.jar', '-d', join(dir, 'arcore')]);
  const surface = walk('api-surface/android').filter(f => f.endsWith('.java')).map(f => join(repo, f));
  run('javac', ['-nowarn', '-d', join(dir, 'classes'), '-cp', [jar, join(dir, 'arcore', 'classes.jar')].join(':'), ...surface]);
  if (only === 'surface') return 'api-surface/android';
  const src = walk('examples/android/app/src/main/java').filter(f => f.endsWith('.java'));
  const code = src.map(read).join('\n');
  const fields = [...new Set([...code.matchAll(/BuildConfig\.(\w+)/g)].map(m => m[1]))];
  const pkg = /^package ([\w.]+);/m.exec(read(src[0]))[1];
  mkdirSync(join(dir, 'gen'), {recursive: true});
  writeFileSync(join(dir, 'gen', 'BuildConfig.java'), `package ${pkg};\npublic final class BuildConfig {\n${fields.map(f => `    public static final String ${f} = "";`).join('\n')}\n}\n`);
  run('javac', ['-nowarn', '-d', join(dir, 'example'), '-cp', [jar, join(dir, 'classes'), join(dir, 'arcore', 'classes.jar')].join(':'), join(dir, 'gen', 'BuildConfig.java'), ...src.map(f => join(repo, f))]);
  return 'api-surface/android, examples/android';
}

// ---------------------------------------------------------------- ios (static)
const SWIFT_KNOWN = new Set(`Any AnyObject Array ARAnchor ARCamera ARConfiguration ARFrame ARImageAnchor ARSCNView ARSession ARSessionDelegate
  ARWorldTrackingConfiguration AsyncStream AsyncThrowingStream AVCaptureDevice Bool Bundle CaseIterable CGFloat CGImage CGPoint CGRect
  CGSize CIContext CIImage Codable Comparable CustomNSError CustomStringConvertible CVPixelBuffer Data Date Decodable Dictionary
  DispatchQueue Double Encodable Equatable Error Float Float32 Hashable Identifiable Int Int16 Int32 Int64 Int8 JSONDecoder JSONEncoder
  JSONSerialization LocalizedError Never NSLock NSObject NSObjectProtocol Optional ProcessInfo Range Result SCNBox SCNNode SCNScene Self
  Sendable Set SIMD2 SIMD3 SIMD4 String Task TimeInterval UIColor UIFont UIImage UIInterfaceOrientation UIView UIViewController UInt
  UInt16 UInt32 UInt64 UInt8 UnsafeMutablePointer UnsafeMutableRawPointer UnsafePointer UnsafeRawBufferPointer UnsafeRawPointer URL
  URLRequest URLResponse URLSession HTTPURLResponse UUID Void App Scene WindowGroup View Text UIViewRepresentable Context MainActor
  ObservableObject Published StateObject Binding SKView NotificationCenter Notification OSType FileManager`.split(/\s+/).filter(Boolean));

export function stripSwift(text) {
  let out = '', i = 0;
  while (i < text.length) {
    if (text.startsWith('//', i)) { const j = text.indexOf('\n', i); i = j < 0 ? text.length : j; continue; }
    if (text.startsWith('/*', i)) { const j = text.indexOf('*/', i + 2); const seg = text.slice(i, j < 0 ? text.length : j + 2); out += seg.replace(/[^\n]/g, ' '); i = j < 0 ? text.length : j + 2; continue; }
    if (text[i] === '"') {
      const triple = text.startsWith('"""', i);
      let j = i + (triple ? 3 : 1), depth = 0;
      while (j < text.length) {
        if (text.startsWith('\\(', j)) { depth++; j += 2; continue; }
        if (depth && text[j] === ')') { depth--; j++; continue; }
        if (text[j] === '\\') { j += 2; continue; }
        if (!depth && (triple ? text.startsWith('"""', j) : text[j] === '"')) break;
        j++;
      }
      out += '""'; i = j + (triple ? 3 : 1); continue;
    }
    out += text[i++];
  }
  return out;
}

// Lines of stripped Swift joined into statements: open parentheses, or a next line that continues the signature.
export function logicalLines(code) {
  const lines = code.split('\n'), out = [];
  let buf = null, start = 0, open = 0;
  lines.forEach((l, n) => {
    const t = l.trim();
    if (buf !== null && (open > 0 || /^(->|throws|rethrows|async|where)\b|^->/.test(t))) buf += ' ' + t;
    else { if (buf !== null) out.push([start, buf]); buf = l; start = n; }
    open = Math.max(0, open + (l.match(/\(/g) || []).length - (l.match(/\)/g) || []).length);
  });
  if (buf !== null) out.push([start, buf]);
  return out;
}

// Scopes of a Swift file: {name: {kind, members: Map(name -> [{kind, labels}]), nested: Set}}
export function swiftScopes(text) {
  const code = stripSwift(text);
  const scopes = new Map(), stack = [];
  let depth = 0;
  for (const [, line] of logicalLines(code)) {
    const t = line.trim();
    const owner = stack.length && stack[stack.length - 1].depth === depth ? stack[stack.length - 1] : null;
    const decl = /^(?:@\w+(?:\([^)]*\))?\s+)*(?:(?:public|open|internal|private|fileprivate|final|indirect)\s+)*(class|struct|enum|protocol|extension|actor)\s+([\w.]+)/.exec(t);
    if (decl && !/^(?:.*\s)?class\s+(func|var|let)\b/.test(t)) {
      const name = decl[2].split('.').pop();
      const full = owner && decl[1] !== 'extension' ? `${owner.name}.${name}` : decl[2];
      if (!scopes.has(full)) scopes.set(full, {kind: decl[1], members: new Map(), nested: new Set(), body: 0});
      if (owner) scopes.get(owner.name).nested.add(name);
      const opens = (t.match(/\{/g) || []).length - (t.match(/\}/g) || []).length;
      if (opens > 0) stack.push({name: full, depth: depth + 1, kind: decl[1]});
      depth += opens;
      continue;
    }
    if (owner && t) {
      const sc = scopes.get(owner.name);
      sc.body++;
      const add = (n, m) => { if (!sc.members.has(n)) sc.members.set(n, []); sc.members.get(n).push(m); };
      const f = /^(?:@\w+(?:\([^)]*\))?\s+)*(?:(?:public|open|static|class|final|override|mutating|nonisolated|convenience|required|@discardableResult)\s+)*(func\s+(\w+)|init[?!]?|subscript)\s*(?:<[^>]*>)?\s*\(/.exec(t);
      if (f) {
        let d = 0, j = f[0].length - 1, params = '';
        for (; j < t.length; j++) { if (t[j] === '(') d++; else if (t[j] === ')' && !--d) break; if (j > f[0].length - 1) params += t[j]; }
        const parts = []; let depthP = 0, cur = '';
        for (const ch of params) { if ('([<'.includes(ch)) depthP++; else if (')]>'.includes(ch)) depthP--; if (ch === ',' && !depthP) { parts.push(cur); cur = ''; } else cur += ch; }
        parts.push(cur);
        const labels = parts.map(p => p.trim()).filter(Boolean).map(p => p.split(':')[0].trim().split(/\s+/)[0]);
        add(f[2] ?? 'init', {kind: f[2] ? 'func' : 'init', labels, isStatic: /\bstatic\b|\bclass func\b/.test(t)});
      }
      const v = /^(?:@\w+\s+)*(?:(?:public|open|static|class|final|override|lazy|weak|private\(set\)|nonisolated)\s+)*(var|let)\s+(.*)$/.exec(t);
      if (v) for (const part of v[2].split(',')) { const n = /^\s*(\w+)/.exec(part)?.[1]; if (n) add(n, {kind: 'var', isStatic: /\bstatic\b/.test(t)}); }
      const c = /^(?:indirect\s+)?case\s+(.*)$/.exec(t);
      if (c && sc.kind === 'enum') for (const part of c[1].split(',')) { const n = /^\s*(\w+)/.exec(part)?.[1]; if (n) add(n, {kind: 'case', isStatic: true}); }
      const ta = /^(?:public\s+)?(typealias|associatedtype)\s+(\w+)/.exec(t);
      if (ta) sc.nested.add(ta[2]);
    }
    for (const ch of line) {
      if (ch === '{') depth++;
      else if (ch === '}') { depth--; while (stack.length && stack[stack.length - 1].depth > depth) stack.pop(); }
    }
  }
  return scopes;
}

export function swiftSurfaceErrors(text) {
  const errors = [];
  const code = stripSwift(text);
  const lines = code.split('\n');
  // balanced brackets
  const pairs = {')': '(', ']': '[', '}': '{'}, st = [];
  lines.forEach((l, n) => { for (const ch of l) { if ('([{'.includes(ch)) st.push([ch, n + 1]); else if (pairs[ch]) { const top = st.pop(); if (!top || top[0] !== pairs[ch]) errors.push(`line ${n + 1}: unbalanced '${ch}'`); } } });
  for (const [ch, n] of st) errors.push(`line ${n}: '${ch}' never closed`);
  lines.forEach((l, n) => { if (/,\s*,|\(\s*,|,\s*\)/.test(l)) errors.push(`line ${n + 1}: empty list item: ${l.trim()}`); });
  const scopes = swiftScopes(text);
  for (const [name, sc] of scopes) if (sc.kind === 'protocol' && !sc.members.size) errors.push(`protocol ${name} has no requirements`);
  // bodies: outside protocols every func / init has a body
  const protoLines = new Set();
  {
    let depth = 0, inProto = [];
    lines.forEach((l, n) => {
      const t = l.trim();
      if (inProto.length && depth >= inProto[inProto.length - 1]) protoLines.add(n);
      if (/\bprotocol\s+\w+/.test(t) && t.includes('{')) inProto.push(depth + 1);
      for (const ch of l) { if (ch === '{') depth++; else if (ch === '}') { depth--; while (inProto.length && inProto[inProto.length - 1] > depth) inProto.pop(); } }
    });
  }
  for (const [n, s0] of logicalLines(code)) {
    const s = s0.trim();
    if (protoLines.has(n)) continue;
    if (/^(?:@\w+(?:\([^)]*\))?\s+)*(?:(?:public|open|static|class|final|override|mutating|nonisolated|convenience|required)\s+)*(func\s+\w+|init[?!]?\s*[(<])/.test(s) && !s.includes('{'))
      errors.push(`line ${n + 1}: function without a body outside a protocol: ${s.slice(0, 100)}`);
  }
  // every referenced type is declared here or a platform type
  const declared = new Set();
  for (const [name, sc] of scopes) { declared.add(name.split('.').pop()); for (const x of sc.nested) declared.add(x); }
  for (const m of code.matchAll(/<\s*([A-Z]\w*)\s*(?::[^>]*)?>/g)) if (/\b(func|struct|class|enum)\s+\w+\s*$/.test(code.slice(Math.max(0, m.index - 60), m.index))) declared.add(m[1]);
  lines.forEach((l, n) => {
    if (/^\s*import\s/.test(l) || /^\s*#/.test(l)) return;
    for (const m of l.matchAll(/(?<![\w.])([A-Z]\w*)((?:\.[A-Z]\w*)*)/g)) {
      const [, head, rest] = m;
      if (!declared.has(head) && !SWIFT_KNOWN.has(head)) errors.push(`line ${n + 1}: ${head} is not declared`);
      else if (declared.has(head)) for (const part of rest.split('.').filter(Boolean)) if (!declared.has(part)) errors.push(`line ${n + 1}: ${head}${rest}: ${part} is not declared`);
    }
  });
  return [...new Set(errors)];
}

export function swiftExampleErrors(example, surface) {
  const errors = [];
  const scopes = swiftScopes(surface);
  const code = stripSwift(example);
  const typeOf = name => scopes.get(name);
  const memberOf = (type, name) => typeOf(type)?.members.get(name) ?? (typeOf(type)?.nested.has(name) ? [{kind: 'type'}] : null);
  // variables of SDK types
  const vars = new Map();
  for (const m of code.matchAll(/\b(?:var|let)\s+(\w+)\s*:\s*HoloceiveAR\b[!?]?/g)) vars.set(m[1], 'HoloceiveAR');
  for (const m of code.matchAll(/\b(\w+)\s*=\s*try\??\s+HoloceiveAR\.initialize\b/g)) vars.set(m[1], 'HoloceiveAR');
  for (const m of code.matchAll(/for\s+await\s+(\w+)\s+in\s+(\w+)\.(updates|errors|states|objectProgress)\b/g)) vars.set(m[1], {updates: 'HoloceiveAR.Update', errors: 'HoloceiveError', states: 'HoloceiveAR.State', objectProgress: 'HoloceiveAR.ObjectProgress'}[m[3]]);
  for (const m of code.matchAll(/\b_?\s*(\w+)\s*:\s*(HoloceiveAR(?:\.\w+)?|HoloceiveError)\b/g)) if (!vars.has(m[1])) vars.set(m[1], m[2]);
  for (const m of code.matchAll(/\bHoloceiveAR\.(\w+)/g)) if (!memberOf('HoloceiveAR', m[1])) errors.push(`HoloceiveAR.${m[1]} is not declared`);
  for (const [v, type] of vars) {
    for (const m of code.matchAll(new RegExp(`(?<![\\w.])${v}[!?]?\\.(\\w+)(\\()?`, 'g'))) {
      const list = memberOf(type, m[1]);
      if (!list) { errors.push(`${v}.${m[1]}: ${type} has no member ${m[1]}`); continue; }
      if (m[2]) {
        const after = code.slice(m.index + m[0].length);
        const label = /^\s*(\w+)\s*:(?!:)/.exec(after)?.[1] ?? '_';
        const empty = /^\s*\)/.test(after);
        if (!list.some(x => x.kind === 'func' && (empty ? x.labels.length === 0 || x.labels.every(() => true) : (x.labels[0] ?? '_') === label)))
          errors.push(`${v}.${m[1]}(${label}:...): no ${type}.${m[1]} takes ${label === '_' ? 'an unlabelled' : `the label ${label}:`} first argument`);
      }
    }
  }
  // implicit members .name( used as SDK arguments: a static func / case / init somewhere in the surface
  const statics = new Set();
  for (const sc of scopes.values()) for (const [n, list] of sc.members) if (list.some(x => x.isStatic)) statics.add(n);
  for (const m of code.matchAll(/[[(,:]\s*\.(\w+)\(/g)) if (m[1] !== 'init' && !statics.has(m[1])) errors.push(`.${m[1]}(...) is not a static member of any SDK type`);
  // ar.process(frame: .init(...)): the labels of HoloceiveAR.Frame's init
  for (const m of code.matchAll(/\.process\(frame:\s*\.init\(([\s\S]*?)\)\)/g)) {
    const labels = [...m[1].matchAll(/(?:^|,)\s*(\w+)\s*:/g)].map(x => x[1]);
    const inits = memberOf('HoloceiveAR.Frame', 'init') ?? [];
    if (!inits.some(i => labels.every(l => i.labels.includes(l)))) errors.push(`HoloceiveAR.Frame.init has no labels ${labels.join(', ')}`);
  }
  return errors;
}

export function checkIos({only}) {
  const surface = read('api-surface/ios/HoloceiveAR.swift');
  const errors = only === 'examples' ? [] : swiftSurfaceErrors(surface).map(e => `api-surface/ios/HoloceiveAR.swift: ${e}`);
  if (only !== 'surface') for (const f of walk('examples/ios').filter(f => f.endsWith('.swift')))
    if (/HoloceiveAR/.test(read(f))) errors.push(...swiftExampleErrors(read(f), surface).map(e => `${f}: ${e}`));
  if (errors.length) throw new Error(errors.join('\n'));
  return only === 'surface' ? 'api-surface/ios (static)' : 'api-surface/ios, examples/ios (static)';
}

// ---------------------------------------------------------------- update fields the examples read
export function updateFields() {
  const web = read('api-surface/web.d.ts'), swift = read('api-surface/ios/HoloceiveAR.swift'), cs = read('api-surface/unity/HoloceiveAR.cs');
  const java = read('api-surface/android/com/holoceive/sdk/HoloceiveAR.java');
  const block = (text, rx) => { const m = rx.exec(text); if (!m) return ''; let i = text.indexOf('{', m.index), d = 0, j = i; for (; j < text.length; j++) { if (text[j] === '{') d++; else if (text[j] === '}' && !--d) break; } return text.slice(i, j); };
  const names = (body, rx) => new Set([...body.matchAll(rx)].map(m => m[1]));
  return {
    web: names(block(web, /export interface HoloceiveARUpdate\b/), /^\s*(?:readonly\s+)?(\w+)\??\s*:/gm),
    ios: new Set(swiftScopes(swift).get('HoloceiveAR.Update')?.members.keys() ?? []),
    unity: names(block(cs, /public readonly struct HoloceiveUpdate\b/), /public (?:readonly )?[\w<>\[\]]+ (\w+)(?:[;,=\s(]|$)|,\s*(\w+);/gm),
    android: names(block(java, /public static final class Update\b/), /public (?:final )?[\w<>\[\].]+ (\w+)\s*[;(=,]/gm),
  };
}
export function checkUpdateFields() {
  const f = updateFields();
  const cs = read('api-surface/unity/HoloceiveAR.cs');
  for (const m of cs.matchAll(/public readonly long (\w+), (\w+);/g)) { f.unity.add(m[1]); f.unity.add(m[2]); }
  const files = {
    web: ['examples/web-script/index.html', 'examples/web-vite/src/main.js'],
    android: walk('examples/android/app/src/main/java').filter(x => x.endsWith('.java')),
    ios: walk('examples/ios').filter(x => x.endsWith('.swift')),
    unity: walk('examples/unity/Assets/Scripts').filter(x => x.endsWith('.cs')),
  };
  const errors = [];
  for (const [p, list] of Object.entries(files)) {
    if (!f[p].size) errors.push(`${p}: no update type found in api-surface`);
    for (const file of list) for (const m of read(file).matchAll(/(?<![\w.])u\.(\w+)/g)) if (!f[p].has(m[1])) errors.push(`${file}: u.${m[1]} is not a field of the ${p} update`);
  }
  if (errors.length) throw new Error([...new Set(errors)].join('\n'));
  return Object.entries(f).map(([p, s]) => `${p} ${s.size}`).join(', ') + ' update members';
}

// ---------------------------------------------------------------- main
export function checkAll({only = null, require = [], stubs = join(repo, 'tests', 'stubs', 'UnityEngine.cs')} = {}) {
  const tools = {web: () => existsSync(join(repo, 'node_modules', '.bin', 'tsc')), unity: () => found('dotnet'), android: () => found('javac', ['-version']) && !!androidJar() && !!arcoreAar(), ios: () => true};
  const checks = {web: checkWeb, unity: checkUnity, android: checkAndroid, ios: checkIos};
  const results = [];
  for (const [p, fn] of Object.entries(checks)) {
    if (!tools[p]()) {
      results.push([p, require.includes(p) ? 'FAIL' : 'SKIP', `no compiler for ${p} on this machine`]);
      continue;
    }
    try { results.push([p, 'ok', fn({only, stubs})]); } catch (e) { results.push([p, 'FAIL', e.message]); }
  }
  if (only !== 'surface') { try { results.push(['fields', 'ok', checkUpdateFields()]); } catch (e) { results.push(['fields', 'FAIL', e.message]); } }
  return results;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2), opt = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
  if (argv.includes('--fetch-arcore')) await fetchArcore();
  const results = checkAll({only: opt('--only') ?? null, require: (opt('--require') ?? '').split(',').filter(Boolean), stubs: opt('--stubs') ? resolve(opt('--stubs')) : undefined});
  for (const [p, s, msg] of results) console.log(`${s === 'ok' ? 'PASS' : s} ${p}: ${msg}`);
  process.exit(results.some(([, s]) => s === 'FAIL') ? 1 : 0);
}
