# Android example (Java, ARCore)

1. Run `holoceive init` in this folder. It registers the application id and writes its key to `local.properties`
   (`holoceive.key`; with `--target <id>` also `holoceive.imageTargetId`, with `--object <id>` `holoceive.objectId`).
   Every build, debug builds included, uses the key of its registered app ID. Object ids come from
   `holoceive objects add model.glb`. To track a collection, add `holoceive.collectionId=<collection id>` to
   `local.properties` yourself.
2. Open this folder in Android Studio, or run `./gradlew installDebug` with an ARCore-capable device connected (arm64).

[`ArSampleActivity.java`](app/src/main/java/com/example/holoceive/quickstart/ArSampleActivity.java) is the whole app:
it runs an ARCore session, draws the camera image, and passes every ARCore camera image to `processFrame` with the
rotation for the screen orientation. Change `applicationId` to your own before you register it.
