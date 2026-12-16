# Unity example (AR Foundation)

Unity 6000.0 or newer with AR Foundation 6.0 or newer, and the ARCore and/or ARKit XR plug-in. The manifest here pins
the AR Foundation version the package requires (6.0.0); in a newer Unity, Package Manager offers the newer AR Foundation
that belongs to it, which works the same.

1. Create a project from the **AR Mobile** template, or copy [`Packages/manifest.json`](Packages/manifest.json)
   into your project's `Packages` folder. It adds `com.holoceive.sdk` from the npm registry (a scoped registry for
   `com.holoceive`) and AR Foundation. Until the package is on registry.npmjs.org, install the release tarball (below)
   instead.
2. Run `holoceive init` in the project folder. It registers the project's Android and iOS app IDs and writes
   `Assets/Resources/HoloceiveConfig.json` (`key`; with `--target <id>` / `--object <id>` also `imageTargetId` /
   `objectId`). To track a collection, set `collectionId` yourself.
   [`Assets/Resources/HoloceiveConfig.json`](Assets/Resources/HoloceiveConfig.json) shows the format.
3. Copy [`Assets/Scripts`](Assets/Scripts) into `Assets`.
4. Build for Android (ARM64) or iOS and run on a device. In a scene without an XR Origin,
   [`HoloceiveArScene.cs`](Assets/Scripts/HoloceiveArScene.cs) builds the AR Foundation rig, adds
   `HoloceiveARFoundationCamera` (it passes every camera image to the SDK with the rotation for the screen orientation)
   and a cube that `HoloceiveTargetTransform` moves onto the image target (or the object) while it is tracked. In your
   own scene, add `HoloceiveArSample` to a GameObject and set its `feed` (the `HoloceiveARFoundationCamera` on your AR
   camera, with its `cameraManager`) and `content`.

The quick start is in [`HoloceiveArSample.cs`](Assets/Scripts/HoloceiveArSample.cs).

To install from a downloaded tarball instead of the registry, use Package Manager > + > Add package from tarball
and pick [`com.holoceive.sdk-1.0.0.tgz`](https://github.com/holoceive/holoceive-ar-sdk/releases/download/v1.0.0/com.holoceive.sdk-1.0.0.tgz) from the release page.
