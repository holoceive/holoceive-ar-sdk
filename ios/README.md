# HoloceiveSDK (Swift Package Manager)

The Swift package is defined by [`Package.swift`](../Package.swift) at the root of this repository, because Swift
Package Manager reads the manifest only from a repository's root. It has one binary target,
`HoloceiveSDK.xcframework.zip`, attached to the GitHub release of the same version; `tools/release.mjs`
writes the version and the checksum into `Package.swift`.

In Xcode: File > Add Package Dependencies..., enter `https://github.com/holoceive/holoceive-ar-sdk`, pick the exact
version `1.0.0`, and add the `HoloceiveSDK` library to your app target. iOS 15 or newer, arm64.
