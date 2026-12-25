# Unity example (AR Foundation)

Unity 6000.0 or newer. The manifest here names our package only. AR Foundation comes with it, in the version that
belongs to your editor (6.3.2 in Unity 6000.3.7f1).

1. Create a project from the **AR Mobile** template and add our package to it, or copy
   [`Packages/manifest.json`](Packages/manifest.json) into your project's `Packages` folder. It adds `com.holoceive.sdk`
   from the npm registry (a scoped registry for `com.holoceive`).
2. The camera needs the XR plug-in of the platform: in Package Manager install **Google ARCore XR Plugin** for Android
   and **Apple ARKit XR Plugin** for iOS (Package Manager offers the version for your editor), then switch them on in
   Project Settings > XR Plug-in Management, in the tab of each platform. Set Project Settings > Player > Active Input
   Handling to **Input System Package (New)** or **Both**: with the old Input Manager the AR camera does not get the pose
   of the phone.
3. Run `holoceive init` in the project folder. It registers the project's Android and iOS app IDs and writes
   `Assets/Resources/HoloceiveConfig.json` (`key`; with `--target <id>` / `--object <id>` also `imageTargetId` /
   `objectId`). To track a collection, set `collectionId` yourself.
   [`Assets/Resources/HoloceiveConfig.json`](Assets/Resources/HoloceiveConfig.json) shows the format.
4. Copy [`Assets/Scripts`](Assets/Scripts) into `Assets`, and
   [`HoloceiveSampleContent.shader`](Assets/Resources/HoloceiveSampleContent.shader), the material of the cube, into
   `Assets/Resources`.
5. Build for Android (ARM64) or iOS and run on a device. Pressing Play in the Editor only prints a message: the SDK runs
   on a phone.

**What you must see:** the camera image, and a 5 cm cube on the image target (or the object) while it is tracked. If no
target id is set, the app says so.

[`HoloceiveArScene.cs`](Assets/Scripts/HoloceiveArScene.cs) uses the XR Origin of your scene, or builds one when there is
none (with a camera that follows the phone). It adds `HoloceiveARFoundationCamera`, which passes every camera image to the
SDK with the rotation for the screen orientation, and the cube, which `HoloceiveTargetTransform` moves onto the target.
With only a collection id, the cube goes to the target that was found last. To set it up yourself, add
`HoloceiveArSample` to a GameObject and set its `feed` (the `HoloceiveARFoundationCamera` on your AR camera, with its
`cameraManager`) and `content`; the script then adds nothing.

Tested in the Editor with Unity 6000.3.7f1 and AR Foundation, ARCore and ARKit 6.3.2 and 6.7.1.

The quick start is in [`HoloceiveArSample.cs`](Assets/Scripts/HoloceiveArSample.cs).

To install from a downloaded tarball instead of the registry, use Package Manager > + > Add package from tarball
and pick [`com.holoceive.sdk-1.0.1.tgz`](https://github.com/holoceive/holoceive-ar-sdk/releases/download/v1.0.1/com.holoceive.sdk-1.0.1.tgz) from the release page.
