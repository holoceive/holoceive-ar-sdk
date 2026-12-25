# Changelog

All notable changes to the Holoceive SDK packages are listed here. Versions follow
[Semantic Versioning](https://semver.org); a version is never republished with different contents.

## Unreleased

- Examples for Android and iOS pass a frame number that goes up by one for every camera image. SDK 1.0.0 does not find
  image targets when the frame id is a timestamp, as the examples passed it before; if your app was made from them,
  change its `frameId` in the same way. On Unity the camera feed of 1.0.0 passes the timestamp itself: image targets
  need the next release there.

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
