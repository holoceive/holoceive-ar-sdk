# com.holoceive:holoceive-sdk

The Android package of the Holoceive SDK (AAR, `arm64-v8a`, API 26 or newer), in the Maven repository
`https://engine.holoceive.com/maven`.

```kotlin
// settings.gradle.kts
dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
        maven("https://engine.holoceive.com/maven") { content { includeGroup("com.holoceive") } }
    }
}

// app/build.gradle.kts
dependencies { implementation("com.holoceive:holoceive-sdk:1.0.1") }
```

The repository has the AAR, its POM and Gradle module metadata, with `.md5`, `.sha1`, `.sha256` and `.sha512`
checksums; the SHA-256 of the AAR is also in `RELEASE.json` of the GitHub release.
[`pom.template.xml`](pom.template.xml) is the POM that `tools/release.mjs` fills for each release.
