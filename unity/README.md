# com.holoceive.sdk

The Unity package of the Holoceive SDK, for AR Foundation 6.0 or newer on Unity 6000.0 or
newer (iOS arm64, Android `arm64-v8a`).

Sample (Package Manager > Holoceive SDK > Samples): **HoloceiveAR**, a complete AR Foundation scene that tracks one
image target and one object. The example of https://github.com/holoceive/holoceive-ar-sdk (`examples/unity`) also
tracks a collection. Both read `Assets/Resources/HoloceiveConfig.json`, which `holoceive init` writes.

## Install

Add the npm registry as a scoped registry and the package to `Packages/manifest.json`:

```json
{
  "scopedRegistries": [
    {"name": "npmjs", "url": "https://registry.npmjs.org", "scopes": ["com.holoceive"]}
  ],
  "dependencies": {
    "com.holoceive.sdk": "1.0.0"
  }
}
```

Until the package is on registry.npmjs.org, download
[`com.holoceive.sdk-1.0.0.tgz`](https://github.com/holoceive/holoceive-ar-sdk/releases/download/v1.0.0/com.holoceive.sdk-1.0.0.tgz) from the release page and use Package Manager > + >
Add package from tarball.
