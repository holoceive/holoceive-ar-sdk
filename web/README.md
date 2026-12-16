# @holoceive/sdk

Image tracking and 6DoF object tracking in the browser. Documentation: https://sdk.holoceive.com

```sh
npm install @holoceive/sdk three
```

## A page without a bundler

```html
<meta name="holoceive-key" content="YOUR_SDK_KEY">
<video id="camera" playsinline muted style="position:fixed;inset:0;width:100%;height:100%;object-fit:cover"></video>
<script type="importmap">{"imports": {"three": "./vendor/three.module.js", "@holoceive/sdk": "./vendor/holoceive/holoceive_sdk.js",
  "@holoceive/sdk/three": "./vendor/holoceive/holoceive_three.js"}}</script>
<script type="module">
  import * as THREE from 'three';
  import { HoloceiveAR } from '@holoceive/sdk';
  import { createCameraLoop, setProjection, applyPose } from '@holoceive/sdk/three';
  const ar = await HoloceiveAR.initialize();
  const image = new Uint8Array(await (await fetch('poster.jpg')).arrayBuffer());
  await ar.startImageTracking([{ id: 'poster', image, widthMeters: 0.297 }]);
  const renderer = new THREE.WebGLRenderer({ alpha: true });
  renderer.setSize(innerWidth, innerHeight);
  Object.assign(renderer.domElement.style, { position: 'fixed', inset: '0' });
  document.body.append(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  const cube = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshNormalMaterial());
  cube.position.z = 0.05;
  const anchor = new THREE.Group();
  anchor.add(cube); scene.add(anchor);
  ar.on('tracking', (u) => applyPose(anchor, u));
  createCameraLoop(document.getElementById('camera'), ar, {
    onFrame: (frame, K) => { setProjection(camera, K, { width: innerWidth, height: innerHeight }); renderer.render(scene, camera); },
  });
</script>
```

- `applyPose` places content in the print's space: +X right, +Y up, +Z out of the picture, metres, origin at the centre
  (`{ space: 'sdk' }`: the SDK's frame, +Y down, +Z into the picture; `{ units: 'width' }`: 1 = the print's width).
- `estimateIntrinsics`: focal length 0.77 x the long side of the frame unless you pass yours.
- `createCameraLoop` stops frames and pauses while the page is hidden and resumes when it is visible.

## Several targets together

- `ar.on('frame', (f) => ...)`: all updates of one camera frame (`f.frameId`, `f.updates`), so two poses always come from the same picture.
- `relativePose(a, b)` (also in `@holoceive/sdk/three`): b's pose in a's space, for content that spans two prints.
- Every update has `status`: `'tracked'`, `'extendedTracked'` (not seen in this frame, carried by the device pose or `holdMs`; `held: true`),
  `'limited'` or `'noPose'`, and `statusInfo` (`'normal'`, `'outOfView'`, `'occluded'`, `'notObserved'`, `'unknown'`). `applyPose(o, u, { hideWhenExtended: true })` hides it while extended.
- `initialize({ holdMs: 300 })`: a target keeps its last pose for 300 ms of frames after a short loss; default off.
- Frames with `cameraToWorld`: an image target out of view or covered stays `'extendedTracked'` for at most `holdSeconds` (default `Infinity`: no limit; 0: off, the engine's rule).

## Commercial licence

Pass the licence file's text as `licence`. Pictures shipped with the page and registered targets are prepared for the licence on
first use and kept on the device (IndexedDB), so later visits and visits without network reuse them. A licence file that
does not apply is never fatal: one `warning` event (`LICENCE_INVALID`, `LICENCE_EXPIRED`, `LICENCE_NOT_YET_VALID`, `LICENCE_APP_MISMATCH`,
`LICENCE_SDK_VERSION`, `LICENCE_BUILD`, `LICENCE_REVOKED`; also in `state().licenceError`) and the free plan continues. For `LICENCE_BUILD`
the SDK fetches a file for this engine build when online, switches to it at once and keeps it on the device. Without network from the very first visit the page shows no
mark, but pictures cannot be prepared and objects cannot be found until it has been online once.

## Self-hosting the engine

The engine loads from Holoceive's engine host. To serve it yourself, unpack the engine files archive of this version
(`holoceive-sdk-engine-<build>.zip`, the build is `ENDPOINTS.engineBuild`) into a folder of your site and pass
`engineBase: '/engine/'` (or `<meta name="holoceive-engine-base" content="/engine/">`). Every file is checked against the
SHA-256 list in this package. Serve the folder with `Access-Control-Allow-Origin` when it is on another origin, and the page
with `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` for the threaded engine.
The SDK key service is still used for the free plan's pass (every 30 days), registered targets, collections and objects.

License: LICENSE.md. Third-party components: THIRD_PARTY_NOTICES.md.
