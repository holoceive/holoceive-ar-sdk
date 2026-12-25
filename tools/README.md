# Tools

| Script | What it does |
|---|---|
| [`release.mjs`](release.mjs) | Stages one release from built artefacts: Swift checksum, npm tarball, engine files archive, Maven repository (and a Maven Central bundle when signed), Unity tarball and the target tool wheel. Uploads nothing. |
| [`check-api.mjs`](check-api.mjs) | Compiles [`api-surface/`](../api-surface) and every example against it (see [API surface](#api-surface)). |
| [`check-deps.mjs`](check-deps.mjs) | Asks the registries whether every version the packages and the examples name exists: Unity, npm, Gradle, the Swift package (`npm run check:deps`; before a release with `--own-unpublished`). |
| [`snippets.mjs`](snippets.mjs) | Copies the quick-start regions of the examples into README.md and AGENTS.md. |
| [`sync-docs.mjs`](sync-docs.mjs) | Copies the documentation from the website's content folder into `docs/` (rules in [`docs/sync.json`](../docs/sync.json)). |

Node.js 20 or newer. `release.mjs` also uses `npm`, `zip`, `unzip`, `tar` and, for signing, `gpg`.

<a id="api-surface"></a>

## API surface

`api-surface/` is generated from the sources the packages ship; `node tools/check-api.mjs` (also part of `npm test`)
compiles it and the examples against it:

| Platform | Check | Needs |
|---|---|---|
| Web | `tsc` (strict) on `web.d.ts` and `web-three.d.ts`; `examples/web-script` (its module, with the import map's URLs checked) and `examples/web-vite` | `npm ci` |
| Unity | `dotnet build` of `api-surface/unity` and `examples/unity/Assets/Scripts` against [`tests/stubs/UnityEngine.cs`](../tests/stubs/UnityEngine.cs) | .NET 8 SDK |
| Android | `javac` of `api-surface/android` and `examples/android` against `android.jar` (newest platform in `$ANDROID_HOME`) and the ARCore classes | JDK 17+, Android SDK, ARCore AAR (Gradle cache, `$ARCORE_AAR` or `--fetch-arcore`) |
| iOS | static: brackets balanced, no empty list items, every referenced type declared, protocols with requirements, bodies outside protocols; the example's calls, labels and fields exist in the surface | nothing |
| All | the fields each example reads from an update exist in that platform's update type | nothing |

A platform whose compiler is missing is skipped and named; `--require web,unity,android,ios` turns that into a
failure (`npm run test:full` requires web, Unity and Android).

The Swift compiler runs on a Mac with Xcode 16 or newer, from the repository root:

```bash
SDK="$(xcrun --sdk iphoneos --show-sdk-path)"
OUT="$(mktemp -d)"
xcrun swiftc -typecheck -parse-as-library -target arm64-apple-ios15.0 -sdk "$SDK" api-surface/ios/HoloceiveAR.swift
xcrun swiftc -emit-module -parse-as-library -module-name HoloceiveSDK -target arm64-apple-ios15.0 -sdk "$SDK" \
  -emit-module-path "$OUT/HoloceiveSDK.swiftmodule" api-surface/ios/HoloceiveAR.swift
xcrun swiftc -typecheck -target arm64-apple-ios15.0 -sdk "$SDK" -I "$OUT" examples/ios/QuickStart/QuickStartApp.swift examples/ios/QuickStart/ArSample.swift
```

<a id="target-tool"></a>

## Target tool

The target tool `holoceive-target` (create, score and seal On-device Image Targets for an app with a commercial
licence) is a Python wheel, `holoceive_target-<version>-py3-none-any.whl`, attached to the GitHub release and on
the website. Install and use it as [Target tool](../docs/target-tool.md) describes.

## Input: the release folder

The build produces one folder per version. File names are exact; `<v>` is the version.

```text
<release>/
  VERSION                                  the version, e.g. 1.0.1 (one line)
  THIRD_PARTY_NOTICES.md                   licences of the open-source parts, copied into every package
  web/holoceive-sdk-<v>.tgz                the npm package @holoceive/sdk as the SDK build packs it: entries
                                           "." (holoceive_sdk.js/.d.ts) and "./three" (holoceive_three.js/.d.ts)
                                           at the package root; holoceive_sdk.js names its engine build in its
                                           ENDPOINTS line (check refuses an empty id or a bare version); no engine
                                           files (the web engine is served by Holoceive)
  web/holoceive-sdk-engine-<build>.zip     optional: the engine files of that engine build (<build>/mt/, <build>/st/,
                                           <build>/engine-files.json), made next to the tarball; check refuses
                                           another build or files that differ from the package's ENDPOINTS.engineFiles
  ios/HoloceiveSDK.xcframework.zip         zip whose top-level entry is HoloceiveSDK.xcframework/
  android/holoceive-sdk-<v>.aar            the AAR (AndroidManifest.xml, classes.jar, jni/arm64-v8a/...)
  android/holoceive-sdk-<v>-javadoc.jar    optional: API reference; a README jar is made when it is missing
  unity/com.holoceive.sdk-<v>.tgz          the Unity package tarball as the SDK build packs it (staged unchanged;
                                           its package.json must equal unity/package.json of this repository), or
  unity/com.holoceive.sdk/                 the Unity package folder: Runtime/ (required), Editor/, Plugins/ ...
                                           without package.json (the release adds unity/package.json)
  target-tool/holoceive_target-<tv>-py3-none-any.whl   optional: the target tool wheel (staged unchanged)
```

Check a folder with `node tools/release.mjs check --input <release> [--only ...]`.

## Output

`node tools/release.mjs stage --input <release> --out <out> [--sign-key <gpg key id>]` writes:

```text
<out>/
  RELEASE.json                                 version, engineBuild, engineArchive {file, engineBuild, sha256}
                                               (when the input has one) and the sha256 of every asset below
  swift/HoloceiveSDK.xcframework.zip           attach to the GitHub release v<v>
  swift/Package.swift                          Package.swift with version and checksum filled in
  npm/holoceive-sdk-<v>.tgz                    the input tarball, unchanged: npm publish <file> --tag next|latest
                                               (pre-releases: next)
  web/holoceive-sdk-engine-<build>.zip         attach to the GitHub release v<v> (self-hosted engine: engineBase)
  maven/com/holoceive/holoceive-sdk/           a Maven repository, served as it is at https://engine.holoceive.com/maven:
    maven-metadata.xml (+ .md5 .sha1 .sha256 .sha512)
    <v>/holoceive-sdk-<v>.{aar,pom,module}, -sources.jar, -javadoc.jar (+ checksums; + .asc when signed)
  central-bundle-<v>.zip                       only with --sign-key: the version folder, for the Maven Central Portal
  unity/com.holoceive.sdk-<v>.tgz              attach to the GitHub release (Unity: Add package from tarball)
                                               and npm publish <file> --tag next|latest (registry.npmjs.org;
                                               Unity reads it through a scoped registry for com.holoceive)
  target-tool/holoceive_target-<tv>-py3-none-any.whl   attach to the GitHub release
```

Options: `--only swift,npm,maven,unity` stages a subset (`check` and `stage` then need only those packages' inputs, so
npm, Maven and Unity can be staged on Linux before the xcframework exists); `--dry-run` checks the input and prints the plan without
writing; `--write-package-swift` also rewrites the repository's root `Package.swift`; `--ephemeral-signing-key` signs
with a throwaway key for testing (never for a real release); `--maven-index <file>` adds this version to the
`maven-metadata.xml` the repository serves now (`https://engine.holoceive.com/maven/com/holoceive/holoceive-sdk/maven-metadata.xml`),
so that earlier versions stay listed. It refuses a version that is already in it.

### Maven repository

Every file of `com/holoceive/holoceive-sdk/<v>/` (signatures only when signed for Maven Central):

| File | Why |
|---|---|
| `holoceive-sdk-<v>.pom` | Required. Has name, description, url, licenses, developers and scm (all required by Maven Central). |
| `holoceive-sdk-<v>.module` | Gradle module metadata (variants for compile and runtime, the AAR's checksums). |
| `holoceive-sdk-<v>.aar` | The package. |
| `holoceive-sdk-<v>-sources.jar` | The SDK is distributed as a binary, so this jar holds a README only (Maven Central requires the jar). |
| `holoceive-sdk-<v>-javadoc.jar` | The built API reference, or a README pointing to the docs (Maven Central requires the jar). |
| `*.asc` | Maven Central only: a detached OpenPGP signature of each file above. |
| `*.md5`, `*.sha1`, `*.sha256`, `*.sha512` | Checksums of each file above. |

## Verify

`node tools/release.mjs verify --out <out>` installs each staged package into its example and builds it:

| Check | Runs on |
|---|---|
| npm tarball installed into `examples/web-vite`, then `tsc` and `vite build` | Linux, macOS, Windows |
| npm tarball has the entries `@holoceive/sdk` and `@holoceive/sdk/three`; `RELEASE.json` names the engine archive with its build and checksum | anywhere |
| Maven repository has every file, `maven-metadata.xml` and matching checksums, and a complete POM | anywhere |
| `examples/android` built with Gradle against the staged Maven folder | any host with JDK 17+ and the Android SDK |
| Unity tarball is a valid package (manifest equal to `unity/package.json`, licence, runtime, every sample the manifest lists) | anywhere |
| `Package.swift` names the version and the zip's checksum | anywhere |
| `examples/ios` generated, resolved and built with Xcode (`tools/ios-xcodeproj.sh`) | **macOS with Xcode only** (after the zip is attached to the GitHub release) |
| `examples/unity` opened and built in Unity | a machine with Unity 6000.0 or newer |

`npm run test:full` runs the whole chain with dummy artefacts made by
[`tests/fixtures/make-dummy-release.mjs`](../tests/fixtures/make-dummy-release.mjs).

## Order of a release

0. The engines of this release are built with their engine build ids compiled in, and each id is registered with
   Holoceive's key service before anything is published (an SDK whose id the service does not know fails with
   `UNKNOWN_ENGINE_BUILD`). The web engines are on Holoceive's engine host under `<build id>/mt/` and `<build id>/st/`
   (the npm package has no engine files; its `holoceive_sdk.js` names that id, and `check` refuses an empty id or a
   bare version).
1. `stage --write-package-swift --maven-index <the maven-metadata.xml served now>`, then `verify`.
2. Commit `Package.swift` and the version in `VERSION`, `web/package.json`, `unity/package.json`, the examples and the
   README; `npm test` and `node tools/check-deps.mjs --own-unpublished` must pass.
3. Tag `v<v>`, create the GitHub release and attach the xcframework zip, the npm and Unity tarballs, the engine files
   archive, the target tool wheel and `RELEASE.json`.
4. Copy `maven/` to the Maven repository host.
5. Publish the two npm tarballs (`@holoceive/sdk`, `com.holoceive.sdk`) to registry.npmjs.org.
6. `npm run check:deps` without the option: everything published can be found.
7. On an Apple silicon Mac, build the iOS example against the released package: `tools/ios-xcodeproj.sh --no-commit` (see below).

## iOS example project (macOS only)

`examples/ios/project.yml` is the source of the example's Xcode project. `tools/ios-xcodeproj.sh` runs on a Mac with
Xcode and XcodeGen: it generates `examples/ios/QuickStart.xcodeproj`, resolves the Swift package (the release must
already be on GitHub), builds the app for the iOS simulator (arm64 only: an Apple silicon Mac), and commits the project. The repository does
not carry the generated project (the example's README has the `xcodegen generate` step). `--no-commit` builds only; `--local-package <dir>` builds against a local
checkout of this repository instead of the released version.
