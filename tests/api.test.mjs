// api-surface/ compiles and every example compiles against it (tools/check-api.mjs). Web and the iOS static check run
// everywhere; C# and Java run where dotnet / javac and the Android SDK are installed (CI has them).
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {checkAll, swiftExampleErrors, swiftSurfaceErrors} from '../tools/check-api.mjs';

test('api-surface and the examples compile', t => {
  const results = checkAll({require: (process.env.HOLOCEIVE_REQUIRE ?? '').split(',').filter(Boolean)});
  for (const [p, s, msg] of results) if (s === 'SKIP') t.diagnostic(`${p} skipped: ${msg}`);
  assert.deepEqual(results.filter(([, s]) => s === 'FAIL').map(([p, , m]) => `${p}: ${m}`), []);
});

test('the Swift static check finds what makes a declaration file invalid', () => {
  const ok = 'public protocol P: Sendable {\n    func f() async throws -> Int\n}\npublic struct S: P {\n    public init() { fatalError() }\n    public func f() async throws -> Int { fatalError() }\n}\n';
  assert.deepEqual(swiftSurfaceErrors(ok), []);
  const errs = s => swiftSurfaceErrors(s).join('\n');
  assert.match(errs(ok.replace('-> Int {', '-> Int,, {')), /empty list item/);
  assert.match(errs(ok + 'public final class C {\n    public typealias Corner = Missing.LicenseState.Corner\n}\n'), /Missing is not declared/);
  assert.match(errs(ok + 'public struct H {\n    public init(base: P = URLSessionTransport()) { fatalError() }\n}\n'), /URLSessionTransport is not declared/);
  assert.match(errs('public protocol Empty: Sendable {\n}\n'), /protocol Empty has no requirements/);
  assert.match(errs('public struct T {\n    public func g() -> Int\n}\n'), /without a body/);
  assert.match(errs('public struct T {\n    public func g() -> Int {\n}\n'), /never closed/);
});

test('the Swift example check finds members and labels the surface does not have', () => {
  const surface = 'public final class HoloceiveAR {\n    public struct Update {\n        public let status: Int\n    }\n    public let updates: AsyncStream<Update>\n    public static func initialize(key: String) throws -> HoloceiveAR { fatalError() }\n    public func startObjectTracking(ids: [String]) throws { fatalError() }\n}\n';
  const good = 'var ar: HoloceiveAR!\nfunc f() throws {\n    ar = try HoloceiveAR.initialize(key: "k")\n    try ar.startObjectTracking(ids: ["x"])\n    Task { for await u in ar.updates { print(u.status) } }\n}\n';
  assert.deepEqual(swiftExampleErrors(good, surface), []);
  assert.match(swiftExampleErrors(good.replace('u.status', 'u.tracking'), surface).join('\n'), /no member tracking/);
  assert.match(swiftExampleErrors(good.replace('startObjectTracking(ids:', 'startObjectTracking(objects:'), surface).join('\n'), /label objects:/);
});
