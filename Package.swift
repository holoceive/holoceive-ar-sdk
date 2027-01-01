// swift-tools-version:5.9
// Holoceive SDK for iOS. The binary is attached to the GitHub release of the same version;
// tools/release.mjs writes `version` and `checksum` below when a release is made.
import PackageDescription

let version = "1.1.1"
let checksum = "0aa0760246b4479f47510b9623ad831a7cdc4f5736ad691dc8f8c907b4b3dd15"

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
