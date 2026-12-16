# Holoceive SDK

Image tracking and 6DoF object tracking for the **web, Android, iOS and Unity**. Image tracking runs on the device
and is free with a small "Powered by Holoceive" mark. Object tracking needs only a textured 3D model of the object:
no training, nothing added to your app's size, and it works on every supported device, including the browser.

Website and dashboard: https://sdk.holoceive.com · Using an AI coding agent? Point it at [AGENTS.md](AGENTS.md).

## Status

Version **1.0.0**. This release has **Cloud Object Targets** (objects registered from a 3D model, found by our
service) and **On-device Image Targets** (pictures found on the device) on the web, Android, iOS and Unity.

| Package | Install |
|---|---|
| Web, `@holoceive/sdk` | npm: `npm install @holoceive/sdk@1.0.0`. Until the package is on registry.npmjs.org, install the release file: `npm install https://github.com/holoceive/holoceive-ar-sdk/releases/download/v1.0.0/holoceive-sdk-1.0.0.tgz` |
| Android, `com.holoceive:holoceive-sdk:1.0.0` | Maven repository `https://engine.holoceive.com/maven` (see [Android](#android)) |
| iOS, `HoloceiveSDK` | Swift Package Manager: `https://github.com/holoceive/holoceive-ar-sdk`, exact version `1.0.0` |
| Unity, `com.holoceive.sdk` | npm registry as a scoped registry (see [Unity](#unity)). Until the package is on registry.npmjs.org, Package Manager > + > Add package from tarball with [`com.holoceive.sdk-1.0.0.tgz`](https://github.com/holoceive/holoceive-ar-sdk/releases/download/v1.0.0/com.holoceive.sdk-1.0.0.tgz) |
| Command-line tool `holoceive`, MCP server `holoceive-mcp` | npm; until they are on registry.npmjs.org, use the dashboard and the [customer API](https://sdk.holoceive.com/developers/api) |

The files of the release (the xcframework zip, the npm and Unity tarballs, the web engine files, the target tool) are
attached to the [GitHub release v1.0.0](https://github.com/holoceive/holoceive-ar-sdk/releases/tag/v1.0.0) with their
SHA-256 in `RELEASE.json`. Every quick start below is a region of an example that `npm run check:api` compiles against
the declared API in [`api-surface/`](api-surface) (Swift: a static check here, the compiler on a Mac).

## Quick start

You need a key first: see [Keys](#keys). Each quick start tracks one registered object (register it with
`holoceive objects add model.glb`; OBJ with its texture or GLB, with the real size) and logs or places it.

### Web (script tag, no bundler)

An import map points `@holoceive/sdk` and `@holoceive/sdk/three` at the package's files (here on a CDN that serves
npm packages, once the package is on registry.npmjs.org; the files are at the package root, and a copy on your own
origin works the same), and `initialize` loads the tracking engine
from Holoceive's engine host. `createCameraLoop` feeds the camera frames with the SDK's intrinsics rule. Serve the page
over HTTPS (`localhost` is fine). With `Cross-Origin-Opener-Policy: same-origin`
and `Cross-Origin-Embedder-Policy: require-corp` the SDK runs its threaded engine, without them the single-thread
engine. Full page: [`examples/web-script`](examples/web-script/README.md).

<!-- snippet: examples/web-script/index.html#quickstart -->
```html check
<script type="importmap">{"imports": {"@holoceive/sdk": "https://cdn.jsdelivr.net/npm/@holoceive/sdk@1.0.0/holoceive_sdk.js", "@holoceive/sdk/three": "https://cdn.jsdelivr.net/npm/@holoceive/sdk@1.0.0/holoceive_three.js"}}</script>
<script type="module">
import { HoloceiveAR, ImageTarget, Collection } from '@holoceive/sdk';
import { createCameraLoop } from '@holoceive/sdk/three';
const IMAGE_TARGET_ID = '', OBJECT_ID = 'YOUR_OBJECT_ID', COLLECTION_ID = '';
const ar = await HoloceiveAR.initialize({ key: 'YOUR_DEVELOPMENT_KEY' });
ar.on('tracking', (u) => console.log(u.kind, u.targetId, u.status, u.statusInfo, u.pose));
ar.on('error', (e) => console.error(e.code, e.message));
if (IMAGE_TARGET_ID) await ar.startImageTracking([ImageTarget.registered(IMAGE_TARGET_ID)]);
if (OBJECT_ID) await ar.startObjectTracking([OBJECT_ID]);
if (COLLECTION_ID) await ar.startImageTracking(Collection.id(COLLECTION_ID));
createCameraLoop(document.querySelector('video'), ar);
</script>
```
<!-- /snippet -->

### Web (npm)

```bash
npm install @holoceive/sdk@1.0.0
```

<!-- snippet: examples/web-vite/src/main.js#quickstart -->
```js check
import { HoloceiveAR, ImageTarget, Collection } from '@holoceive/sdk';
import { createCameraLoop, setProjection, applyPose } from '@holoceive/sdk/three';

const env = import.meta.env;
const ar = await HoloceiveAR.initialize({ key: env.VITE_HOLOCEIVE_KEY });
ar.on('error', (e) => console.warn(e.code, e.message));
ar.on('warning', (w) => console.info(w.code, w.message));
ar.on('searchStopped', () => console.info('point the camera at the object'));

// ... (see the example)

if (env.VITE_HOLOCEIVE_IMAGE_TARGET_ID) await ar.startImageTracking([ImageTarget.registered(env.VITE_HOLOCEIVE_IMAGE_TARGET_ID)]);
if (env.VITE_HOLOCEIVE_OBJECT_ID) await ar.startObjectTracking([env.VITE_HOLOCEIVE_OBJECT_ID]);
if (env.VITE_HOLOCEIVE_COLLECTION_ID) await ar.startObjectTracking(Collection.id(env.VITE_HOLOCEIVE_COLLECTION_ID));
```
<!-- /snippet -->

### Android

```kotlin
// settings.gradle.kts: dependencyResolutionManagement { repositories { google(); mavenCentral()
//     maven("https://engine.holoceive.com/maven") { content { includeGroup("com.holoceive") } } } }
// app/build.gradle.kts; frames come from ARCore
dependencies { implementation("com.holoceive:holoceive-sdk:1.0.0"); implementation("com.google.ar:core:1.57.0") }
```

<!-- snippet: examples/android/app/src/main/java/com/example/holoceive/quickstart/ArSampleActivity.java#quickstart -->
```java check
ar = HoloceiveAR.initialize(this, BuildConfig.HOLOCEIVE_KEY);
ar.setListener(new HoloceiveAR.Listener() {
    @Override public void onTracking(HoloceiveAR.Update u) {
        float[] world = u.status == HoloceiveAR.TrackingStatus.TRACKED || u.status == HoloceiveAR.TrackingStatus.EXTENDED_TRACKED ? ar.worldPose(u) : null;
        if (world != null) placed.put(u.targetId, world);
        else placed.remove(u.targetId);
        if (u.status != HoloceiveAR.TrackingStatus.TRACKED) Log.i("holoceive", u.kind + " " + u.name + " " + u.status + " " + u.statusInfo);
```
<!-- /snippet -->

### iOS

Xcode > File > Add Package Dependencies... > `https://github.com/holoceive/holoceive-ar-sdk`, exact version `1.0.0`,
library `HoloceiveSDK`.

<!-- snippet: examples/ios/QuickStart/ArSample.swift#quickstart -->
```swift check
let info = { (name: String) in (Bundle.main.object(forInfoDictionaryKey: name) as? String ?? "").trimmingCharacters(in: .whitespaces) }
ar = try HoloceiveAR.initialize(key: info("HoloceiveKey"))
Task { @MainActor in for await u in ar.updates { place(u) } }
Task { for await e in ar.errors { print(e.kind.rawValue, e.message) } }
if !info("HoloceiveImageTargetId").isEmpty { try ar.startImageTracking(images: [.registered(info("HoloceiveImageTargetId"))]) }
if !info("HoloceiveObjectId").isEmpty { try ar.startObjectTracking(ids: [info("HoloceiveObjectId")]) }
if !info("HoloceiveCollectionId").isEmpty { try ar.startObjectTracking(collection: .id(info("HoloceiveCollectionId"))) }
```
<!-- /snippet -->

### Unity

In `Packages/manifest.json` add the scoped registry `{"name": "npmjs", "url": "https://registry.npmjs.org",
"scopes": ["com.holoceive"]}` and the dependency `"com.holoceive.sdk": "1.0.0"` ([full
manifest](examples/unity/Packages/manifest.json)); until the package is on registry.npmjs.org, install the release
tarball instead (see [`unity/`](unity/README.md)). Then:

<!-- snippet: examples/unity/Assets/Scripts/HoloceiveArSample.cs#quickstart -->
```csharp check
var cfg = JsonUtility.FromJson<Config>(Resources.Load<TextAsset>("HoloceiveConfig").text);
ar = HoloceiveAR.Initialize(cfg.key);
ar.Found += u => Debug.Log("found " + u.TargetId); ar.Lost += u => Debug.Log("lost " + u.TargetId);
ar.Error += e => Debug.LogWarning(e.Code + ": " + e.Message);
feed.Ar = ar;
content.targetId = !string.IsNullOrEmpty(cfg.imageTargetId) ? cfg.imageTargetId : cfg.objectId;
content.Bind(ar);
if (!string.IsNullOrEmpty(cfg.imageTargetId)) ar.StartImageTracking(HoloceiveImageTarget.Registered(cfg.imageTargetId));
if (!string.IsNullOrEmpty(cfg.objectId)) ar.StartObjectTracking(cfg.objectId);
if (!string.IsNullOrEmpty(cfg.collectionId)) ar.StartObjectTracking(HoloceiveCollection.Id(cfg.collectionId));
```
<!-- /snippet -->

## Image targets

An image target is a picture with the printed width of the item. Give both to the SDK; it prepares the target with
the service by itself. `holoceive targets check poster.png --width-cm 30` scores a picture first (3 or more stars
usually work). See [Image targets](docs/image-targets.md). Pictures sealed for an app with a commercial licence are
made with the [target tool](docs/target-tool.md) `holoceive-target`.

```js
import { HoloceiveAR } from '@holoceive/sdk';
const ar = await HoloceiveAR.initialize({ key: 'YOUR_KEY' });
const poster = new Uint8Array(await (await fetch('poster.jpg')).arrayBuffer());
await ar.startImageTracking([{ id: 'poster', image: poster, widthMeters: 0.3 }]);
```

## Keys

- Your **development key** is created together with the account. It is for development: it works in any app, on any device and on any web address without registering anything, finds Cloud Object Targets for free up to 100 times a day, and always shows a diagonal “Holoceive AR SDK · development” watermark across the view. Do not use it in an app or site released to the public.
- A released app or site uses the **production key** of its registered app ID or web host: Cloud Object Targets finds are paid from the first find. On-device Image Targets are free with the “Powered by Holoceive” mark; the commercial licence removes the mark. The command-line tool registers your app IDs and writes the key where the samples read it: `holoceive init` in your project folder (see the getting-started page of your platform).
- **API tokens** (customer API, command-line tool, MCP server) are secrets: never put one in an app, a page or a repository. The SDK key is not a secret.

More: [Keys, passes and the licence](docs/licensing.md).

## Pricing

All prices in US dollars, tax not included. Prices and billing rules: https://sdk.holoceive.com/pricing

## For AI coding agents

- [AGENTS.md](AGENTS.md): the exact steps to integrate, the facts not to guess, and what to do on each error.
- [llms.txt](llms.txt): an index of this repository for language models.
- MCP server `holoceive-mcp` and command-line tool `holoceive`: see [AGENTS.md](AGENTS.md#cli).

## Documentation

[docs/](docs/README.md) is a copy of the documentation on the website (English). Start with
[Getting started: Web](docs/getting-started/web.md), [Object targets](docs/object-targets.md) and
[Tracking states](docs/tracking-states.md).

## Support and requests

- Feature requests, bug reports and questions: https://sdk.holoceive.com/requests/new (or the dashboard). Issues in
  this repository are for problems with the examples and the documentation.
- E-mail: sdk@holoceive.com, without a response-time promise. Free users: documentation only.
- Security reports: [SECURITY.md](SECURITY.md).

## Repository layout

| Path | Contents |
|---|---|
| [`examples/`](examples) | The smallest runnable app per platform (MIT) |
| [`api-surface/`](api-surface) | The public API per platform, generated from the packages' sources (bodies are stubs) |
| [`docs/`](docs/README.md) | Documentation, copied from the website |
| [`web/`](web), [`android/`](android), [`ios/`](ios), [`unity/`](unity), [`Package.swift`](Package.swift) | Package manifests |
| [`tools/`](tools/README.md) | Release and documentation scripts and the API check |
| [`tests/`](tests) | Checks run by `npm test` |

## Licence

The SDK binaries are licensed under the [Holoceive SDK License](LICENSE-SDK.md); the examples, documentation and
tools in this repository under the [MIT License](LICENSE-EXAMPLES). See [LICENSE](LICENSE).

Third-party components and their licences: [Third-party notices](docs/third-party-notices.md); the full notices of
each platform's native code are in [`notices/`](notices) (the Unity package contains the Android and iOS components).
