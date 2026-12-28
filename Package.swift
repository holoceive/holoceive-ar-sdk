// swift-tools-version:5.9
// Holoceive SDK for iOS. The binary is attached to the GitHub release of the same version;
// tools/release.mjs writes `version` and `checksum` below when a release is made.
import PackageDescription

let version = "1.1.0"
let checksum = "0ee69828634dcf01e85728d6933ff5b54efa6c8b797e5ccaacece9c807d2dae3"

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
