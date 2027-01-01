# Changelog

All notable changes to the Holoceive SDK packages are listed here. Versions follow
[Semantic Versioning](https://semver.org); a version is never republished with different contents.

## Unreleased

## 1.1.1

- Reset frame state when switching cameras so late recognition results cannot attach to the new feed.
- Fix image target recovery after interruptions and object tracking when the model origin is far from the object.
- Reduce work during image resizing and model setup. Improve cancellation of downloads on iOS.

## 1.1.0

- Track the camera in the browser with `startWorldTracking` and receive a pose for each processed frame.
- Look up a picture in a cloud collection, then track it on the device.
- Use a project pass for commercial apps. The SDK checks the app or website and the engine build before accepting a pass.
- Run web image tracking with the single-thread engine on pages without cross-origin isolation.

## 1.0.1 - 2026-12-26

- Image targets are found and tracked with any frame id: a counter, a counter that skips numbers, or a timestamp. With
  SDK 1.0.0 they were not found, or found in fewer pictures, unless the id went up by exactly one for every camera image.
- On Android and Unity, an object target that is covered or out of view also stays in place when the frame id is a
  timestamp. In SDK 1.0.0 its content disappeared.
- Web: a registered image target with its own printed width is held at the right place while it is covered.
- Web: an app that passes the device pose is told that a print is covered or out of view (`extendedTracked`, `held`). In
  1.0.0 it said `tracked`.
- Web: `close()` now ends the worker threads the engine started, and the app gets no more events afterwards. In 1.0.0
  they stayed after every close until the page was left, so their number grew each time AR was stopped and started again
  in the same page, and an error could still arrive after closing.
- Unity: `HoloceiveARFoundationCamera` numbers the camera images 1, 2, 3 by itself. In 1.0.0 it passed the timestamp.
- Unity 6: the development and free-state mark is drawn again and no longer slows the app down. In 1.0.0 it could not
  load its font (seen with Unity 6000.3): apps ran at a few frames a second, with a log full of font warnings.
- Unity: content stays on the target while the phone moves. In 1.0.0 it was one camera image behind, also while the
  target was held after it was covered or left the view.
- Unity: a target is no longer held while ARCore or ARKit has lost its own tracking of the phone. In 1.0.0 it was drawn at
  a wrong place. It is held again as soon as the phone is tracked.
- Unity: updates arrive just before the frame is drawn. Code that reads a result in `Update` or `LateUpdate` sees it one
  frame later than before; use the `Tracking` event instead.
- Unity samples: the cube was magenta in a build. It has its own shader now. The AR camera of the sample in the package
  follows the phone.
- Android samples: they pass the pose of the phone only while ARCore tracks it. If your app was made from them, change
  `track` in the same way.
- Unity: the package asks for AR Foundation 6.0.1 or later. Unity never released the version 6.0.0 it asked for before.
- Examples for Android and iOS and the documentation pass a frame number that goes up by exactly one for every new
  camera image. With a timestamp as the frame id, SDK 1.0.0 does not find image targets, or finds them in fewer
  pictures. With a timestamp or a number that skips, object targets are found and tracked, but their content disappears
  when the object is covered or leaves the view, instead of staying in place. The examples passed the timestamp before:
  if your app was made from them, change its `frameId` in the same way.
- Android, iOS and Vite examples: without any target id they say what to set instead of only showing the camera.
- Vite example: the drawing follows a phone that is turned.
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
