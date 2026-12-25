// swift-tools-version:5.9
// Holoceive SDK for iOS. The binary is attached to the GitHub release of the same version;
// tools/release.mjs writes `version` and `checksum` below when a release is made.
import PackageDescription

let version = "1.0.1"
let checksum = "e7e41aadee4bd2c47b9a6226900c0e091d0a9984c6b868de1ffd9c3523475b57"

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
