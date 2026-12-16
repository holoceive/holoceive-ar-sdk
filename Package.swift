// swift-tools-version:5.9
// Holoceive SDK for iOS. The binary is attached to the GitHub release of the same version;
// tools/release.mjs writes `version` and `checksum` below when a release is made.
import PackageDescription

let version = "1.0.0"
let checksum = "1a1968b77fe22aaab9593b3bb73556489442d5b3dd8466e2d9da55f1c6607c2c"

let package = Package(
    name: "HoloceiveSDK",
    platforms: [.iOS(.v15)],
    products: [
        .library(name: "HoloceiveSDK", targets: ["HoloceiveSDK"]),
    ],
    targets: [
        .binaryTarget(
            name: "HoloceiveSDK",
            url: "https://github.com/holoceive/holoceive-ar-sdk/releases/download/v\(version)/HoloceiveSDK.xcframework.zip",
            checksum: checksum
        ),
    ]
)
