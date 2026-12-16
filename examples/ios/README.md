# iOS example (SwiftUI, ARKit)

Needs a Mac with Xcode 16 or newer and an iPhone or iPad with iOS 15 or newer.

1. Run `holoceive init` in this folder. It registers the bundle id and writes its key to `HOLOCEIVE_KEY` in
   [`project.yml`](project.yml) (with `--target <id>` also `HOLOCEIVE_IMAGE_TARGET_ID`, with `--object <id>`
   `HOLOCEIVE_OBJECT_ID`; object ids come from `holoceive objects add model.glb`). To track a collection, set
   `HOLOCEIVE_COLLECTION_ID` yourself. Every build, simulator and debug builds included, uses the key of its registered
   app ID. The app's Info.plist (`QuickStart/Info.plist`, written by XcodeGen from `project.yml`) has the camera usage
   text and passes the values to the app as `HoloceiveKey`, `HoloceiveImageTargetId`, `HoloceiveObjectId` and
   `HoloceiveCollectionId`.
2. Open `QuickStart.xcodeproj`. It is generated from [`project.yml`](project.yml) and committed with each release;
   if it is missing, run `brew install xcodegen && xcodegen generate` first. If you
   change `project.yml`, set the same values in the project's build settings or generate it again.
3. Pick your team under Signing, then run on a device.

The quick start is in [`ArSample.swift`](QuickStart/ArSample.swift): it runs an ARKit session and passes every camera
frame to `process(frame:)` (`rotationDegrees: 90`, the app is portrait). Change the bundle id to your own before you
register it.
