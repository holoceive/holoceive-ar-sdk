# iOS example (SwiftUI, ARKit)

Needs a Mac with Xcode 16 or newer and [XcodeGen](https://github.com/yonaskolb/XcodeGen), and an iPhone or iPad with
iOS 15 or newer. The SDK has no x86_64 simulator slice: running in the iOS Simulator needs an Apple silicon Mac.

1. Run `holoceive init` in this folder. It registers the bundle id and writes its key to `HOLOCEIVE_KEY` in
   [`project.yml`](project.yml) (with `--target <id>` also `HOLOCEIVE_IMAGE_TARGET_ID`, with `--object <id>`
   `HOLOCEIVE_OBJECT_ID`; object ids come from `holoceive objects add model.glb`). To track a collection, set
   `HOLOCEIVE_COLLECTION_ID` yourself. Every build, simulator and debug builds included, uses the key of its registered
   app ID. The app's Info.plist (`QuickStart/Info.plist`, written by XcodeGen from `project.yml`) has the camera usage
   text and passes the values to the app as `HoloceiveKey`, `HoloceiveImageTargetId`, `HoloceiveObjectId` and
   `HoloceiveCollectionId`.
2. Generate the Xcode project from [`project.yml`](project.yml) in this folder: `brew install xcodegen && xcodegen generate`
   (the repository has no `.xcodeproj`). Open the generated `QuickStart.xcodeproj`. If you change `project.yml`,
   generate it again.
3. Pick your team under Signing, then run on a device (or, on an Apple silicon Mac, in the iOS Simulator; the camera
   needs a device).

The quick start is in [`ArSample.swift`](QuickStart/ArSample.swift): it runs an ARKit session and passes every camera
frame to `process(frame:)` (`rotationDegrees: 90`, the app is portrait). Change the bundle id to your own before you
register it.
