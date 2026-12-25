# Changelog

All notable changes to the Holoceive SDK packages are listed here. Versions follow
[Semantic Versioning](https://semver.org); a version is never republished with different contents.

## Unreleased

- Examples for Android and iOS and the documentation pass a frame number that goes up by exactly one for every new
  camera image. With a timestamp as the frame id, SDK 1.0.0 does not find image targets, or finds them in fewer
  pictures. With a timestamp or a number that skips, object targets are found and tracked, but their content disappears
  when the object is covered or leaves the view, instead of staying in place. The examples passed the timestamp before:
  if your app was made from them, change its `frameId` in the same way.
- Android, iOS and Vite examples: without any target id they say what to set instead of only showing the camera.
- Vite example: the drawing follows a phone that is turned.
- On Unity the camera component of 1.0.0, `HoloceiveARFoundationCamera`, passes the timestamp itself. The next release
  corrects both effects there.
- iOS example: the app showed a different view from the one its cubes were added to, so it tracked but drew nothing. It
  shows the example's own view now. If your app was made from it, change `QuickStartApp.swift` in the same way.
- Unity example. If your project was made from it, take the two scripts and the manifest again.
  - A project with its manifest did not open: it named AR Foundation, ARCore and ARKit 6.0.0, a version Unity never
    released. It names our package only now, and Unity adds the AR Foundation of your editor. Install the ARCore and
    ARKit plug-ins in Package Manager (see the example's README).
  - The AR camera it built did not follow the phone. It does now, with Active Input Handling on Input System Package (New)
    or Both; the script warns when it is off.
  - It did nothing in a scene that already has an XR Origin. It uses that one now.
  - With only a collection id the cube never appeared. It goes to the target that was found now.
  - It says what to do in the Editor and when no target id is set.

## 1.0.0 - 2026-12-16

- First public release of the Holoceive SDK for the web, Android, iOS and Unity (`HoloceiveAR` on every platform):
  Cloud Object Targets and On-device Image Targets. Engine build `holoceive-1.0.0-6`.
- Distribution: Swift package from this repository (binary target attached to the GitHub release), Android from the
  Maven repository `https://engine.holoceive.com/maven`, npm package `@holoceive/sdk` and Unity package
  `com.holoceive.sdk` on registry.npmjs.org (their tarballs also attached to the GitHub release).
- Web: the npm package carries no engine files; `initialize` loads the engine of its release from Holoceive's engine
  host and fails with `OFFLINE` when the host cannot be reached. `state().imageWorker` is declared.
- Unity: the package depends on AR Foundation 6.0 or newer.
- Examples on every platform read the key, one registered image target, one object and one collection.
- Web: the package's two entries `@holoceive/sdk` and `@holoceive/sdk/three` are files at the package root; the engine
  files of each release are published as `holoceive-sdk-engine-<build>.zip` for a self-hosted `engineBase`.
- Unity: `Found` / `Lost` events, the `TargetReady` event, `HoloceiveTargetTransform.hideWhenOccluded`,
  `TryGetUnityWorldPose`; target groups (`HoloceiveTargetGroup`) on every platform.
- Target tool `holoceive-target` 1.0.0 (wheel attached to the GitHub release): create, score and seal On-device Image
  Targets for an app with a commercial licence.
