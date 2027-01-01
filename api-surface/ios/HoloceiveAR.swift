// Public API of the Holoceive SDK 1.1.1 for iOS (Swift package HoloceiveSDK), generated from the package's sources:
// public types and members with their signatures and doc comments; bodies are stubs (`fatalError()`).
// Poses are column-major 4x4 from the target to the OpenCV camera of the frame (+X right, +Y down, +Z forward), in metres.
import ARKit
import AVFoundation
import Foundation
import CoreVideo
import CoreImage
import CryptoKit
import simd
#if canImport(UIKit)
import UIKit
#endif
import Compression

public final class ARKitCamera {
    public enum FormatRule: Int32 {
        case current = 0, fullField = 1, previous = 2
    }

    public var eventSink: ((String) -> Void)?
    public init() { fatalError() }
    public func configuration(rule: FormatRule, screenLongPx: Int, screenShortPx: Int) -> ARWorldTrackingConfiguration { fatalError() }
    public var cameraFps: Int { fatalError() }
    public func start(trackerWidth: Int) { fatalError() }
    public func stop() { fatalError() }
    public func holdFrameRate(_ fps: Int, force: Bool) { fatalError() }
    public func attach(_ tracker: ImageTracker) { fatalError() }
    public func attach(_ tracker: ObjectTracker) { fatalError() }
    public func setTrackers(_ list: [AnyObject]) { fatalError() }
    public func detach(_ tracker: AnyObject) { fatalError() }
    public func didUpdate(_ frame: ARFrame) { fatalError() }
    /// Whether this frame has a world pose that can carry a hidden target.
    public static func tracksWorld(_ frame: ARFrame) -> Bool { fatalError() }
    public func cameraState(timestampNs: Int64) -> (values: [Double], given: UInt32, focusSource: Int32)? { fatalError() }
    public var facts: String? { fatalError() }
}

extension HoloceiveAR {
    @discardableResult
    public func process(frame f: Frame) -> Int32 { fatalError() }
}

extension HoloceiveAR {
    public func worldTransform(_ update: Update) -> simd_float4x4? { fatalError() }
    public static func worldTransform(_ update: Update, cameraTransform: simd_float4x4) -> simd_float4x4? { fatalError() }
    public func imageAnchorTransform(_ update: Update) -> simd_float4x4? { fatalError() }
    public static func imageAnchorTransform(_ update: Update, cameraTransform: simd_float4x4) -> simd_float4x4? { fatalError() }
}

extension HoloceiveAR {
    public func startImageTracking(targets: URL, ids: [String]) throws { fatalError() }
    public func startImageTracking(images: [ImageTarget]) throws { fatalError() }
    public func startObjectTracking(ids: [String]) throws { fatalError() }
    public func setHoldSeconds(_ targetId: String, _ seconds: Double?) throws { fatalError() }
    public func startImageTracking(group: TargetGroup) throws { fatalError() }
    public func stopImageTracking() { fatalError() }
    public func stopImageTracking(ids: [String]) { fatalError() }
    public func stopObjectTracking() { fatalError() }
    public func stopObjectTracking(ids: [String]) { fatalError() }
    public func startImageTracking(collection: Collection) throws { fatalError() }
    public func startObjectTracking(collection: Collection) { fatalError() }
    public func refreshTargets() { fatalError() }
}

public enum Holoceive {
    public static var ownershipNotice: String { fatalError() }
    public static var version: String { fatalError() }
    @discardableResult
    public static func activate(_ licenseText: String) throws -> LicenseInfo { fatalError() }
    public struct LicenseState: Sendable {
        public enum Draw: Int32, Sendable {
            case licensed = 0, pass = 1, watermark = 2, development = 3
        }

        public enum Corner: Int32, Sendable {
            case bottomRight = 0, bottomLeft = 1, topLeft = 2, topRight = 3
        }

        public let state: Draw
        public let markCorner: Corner
        public let passError: Int32
        public let passExpires: Date?
        public let renewAfter: Date?
        public let arVisibleMs: Int64
        public let markVisibleMs: Int64
        public func renewalDue(_ now: Date = Date()) -> Bool { fatalError() }
    }

    public static var licenseState: LicenseState? { fatalError() }
    @discardableResult
    public static func setPass(_ passText: String) -> Int32 { fatalError() }
    @discardableResult
    public static func setRevocation(_ answerText: String) -> Int32 { fatalError() }
    @discardableResult
    public static func setMarkCorner(_ corner: LicenseState.Corner) -> Int32 { fatalError() }
    public static func renewPassIfDue(fetch: @escaping @Sendable () async throws -> String) { fatalError() }
#if canImport(UIKit)
    public static func setARView(_ view: UIView?) { fatalError() }
#endif
    public static func showMark() { fatalError() }
    public static var licenseInfo: LicenseInfo? { fatalError() }
}

public struct HoloceiveError: Error, CustomStringConvertible {
    public enum Kind: String, Sendable, CaseIterable {
        case passRequired = "PASS_REQUIRED", invalidKey = "INVALID_KEY", keyBlocked = "KEY_BLOCKED"
        case bindingMismatch = "BINDING_MISMATCH", unknownEngineBuild = "UNKNOWN_ENGINE_BUILD"
        case topUpNeeded = "TOP_UP_NEEDED", dailyCapReached = "DAILY_CAP_REACHED", objectNotFound = "OBJECT_NOT_FOUND"
        case objectNotReady = "OBJECT_NOT_READY", objectBundleTooLarge = "OBJECT_BUNDLE_TOO_LARGE", dailyBundleCap = "DAILY_BUNDLE_CAP", targetLimit = "TARGET_LIMIT",
             collectionNotFound = "COLLECTION_NOT_FOUND", targetNotFound = "TARGET_NOT_FOUND", collectionLimit = "COLLECTION_LIMIT"
        case offline = "OFFLINE", serviceError = "SERVICE_ERROR", engine = "ENGINE", invalidArgument = "INVALID_ARGUMENT"
        case licenceInvalid = "LICENCE_INVALID", licenceExpired = "LICENCE_EXPIRED", licenceNotYetValid = "LICENCE_NOT_YET_VALID"
        case licenceAppMismatch = "LICENCE_APP_MISMATCH", licenceBuild = "LICENCE_BUILD", licenceSdkVersion = "LICENCE_SDK_VERSION"
        case licenceRevoked = "LICENCE_REVOKED"
        case objectNeedsColour = "OBJECT_NEEDS_COLOUR"
        case imageTargetsNotInRelease = "IMAGE_TARGETS_NOT_IN_RELEASE"
        case seedTooLate = "SEED_TOO_LATE"
        case tooManyObjects = "TOO_MANY_OBJECTS"
    }

    public let code: Int32
    public let reason: String?
    public let kind: Kind
    public let subject: String?
    public init(code: Int32, reason: String? = nil) { fatalError() }
    public var message: String { fatalError() }
    public var description: String { fatalError() }
}

public struct LicenseInfo: CustomStringConvertible, Sendable {
    public enum Tier: Int32, Sendable {
        case none = 0, evaluation = 1, commercial = 2
    }

    public let tier: Tier
    public let products: UInt32
    public let watermarkRequired: Bool
    public let expires: Date?
    public let environment: UInt32
    public let bundleKeys: Int
    public let licenseID: String
    public let licensee: String
    public let appIdentity: String
    public var description: String { fatalError() }
}

public final class HoloceiveAR: @unchecked Sendable {
    public enum Kind: Sendable {
        case image, object
    }

    public enum TrackingStatus: Sendable {
        case tracked, extendedTracked, limited, noPose
    }

    public enum TrackingStatusInfo: Sendable {
        case normal, outOfView, occluded, notObserved, unknown
    }

    public enum Draw: Sendable {
        case licensed, pass, watermark, development
    }

    public enum Search: Sendable {
        case idle, searching, tracked, paused, stopped
    }

    public typealias Corner = Holoceive.LicenseState.Corner
    public struct Options {
        public var transport: HoloceiveTransport = URLSessionTransport()
        public var maxObjectBundleBytes = 64 << 20
        public var dataDirectory: URL?
        public var cacheDirectory: URL?
        public var holdSeconds: Double = .infinity
        public var resumeOnMotion = false
        public var groupPartUpdates = false
        public var cloudKeptTargets = 8
        public var shareDeviceProfile = true
        public var bundledPass: String?
        public init() { fatalError() }
    }

    public struct Frame {
        public let pixelBuffer: CVPixelBuffer
        public let fx, fy, cx, cy: Float
        public let frameId: UInt64
        public let timestampNs: Int64
        public let cameraToWorld: simd_float4x4?
        /// A false value keeps the transform for visible targets and disables pose hold for this frame.
        public let poseTracked: Bool
        public let rotationDegrees: Int
        public init(pixelBuffer: CVPixelBuffer, fx: Float, fy: Float, cx: Float, cy: Float, frameId: UInt64, timestampNs: Int64,
                    rotationDegrees: Int = 0, cameraToWorld: simd_float4x4? = nil, poseTracked: Bool = true) { fatalError() }
    }

    public struct SeedReport: Sendable {
        public let result: Int
        public let sourceFrameId: UInt64
        public let sourceTimestampNs: Int64
        public let seedQuality, trackQuality: Float
        public let framesBehind, catchupFrames, catchupState, seeds, kept: Int
    }

    public struct Diagnostics {
        public func seedReport(objectId: String) -> SeedReport? { fatalError() }
    }

    public var diagnostics: Diagnostics { fatalError() }
    public struct TargetGroup {
        public let id: String
        public let name: String
        public init(id: String, name: String? = nil) throws { fatalError() }
        public func part(_ targetId: String, position: SIMD3<Float>, rotation: simd_quatf = simd_quatf(ix: 0, iy: 0, iz: 0, r: 1)) throws -> TargetGroup { fatalError() }
    }

    public struct ImageTarget {
        public let id: String
        public let image: Data
        public let widthMeters: Float
        public let isRegistered: Bool
        public init(id: String, image: Data, widthMeters: Float) { fatalError() }
        public func width(_ meters: Double) throws -> ImageTarget { fatalError() }
        public static func registered(_ targetId: String) throws -> ImageTarget { fatalError() }
        public init(id: String, imageURL: URL, widthMeters: Float) throws { fatalError() }
    }

    public struct CloudCollection: Sendable {
        public let collectionId: String
        public static func id(_ collectionId: String) throws -> CloudCollection { fatalError() }
    }
    public struct CloudCandidate: Sendable {
        public let targetId: String
        public let name: String
    }
    public struct CloudAmbiguous: Sendable {
        public let collectionId: String
        public let candidates: [CloudCandidate]
    }
    public struct CloudSearchStopped: Sendable {
        public let collectionId: String
        public let reason: String
    }
    public func startCloudImageTracking(collection: CloudCollection) { fatalError() }
    public func stopCloudImageTracking() { fatalError() }

    public struct Collection: Sendable {
        public let collectionId: String
        public static func id(_ collectionId: String) throws -> Collection { fatalError() }
    }

    public struct Update: Sendable {
        public let targetId: String
        public let name: String
        public let kind: Kind
        public let status: TrackingStatus
        public let statusInfo: TrackingStatusInfo
        public let pose: simd_float4x4?
        public var held: Bool { fatalError() }
        public let confidence: Float
        public let physicalSize: SIMD3<Float>
        public let frameId: UInt64
        public let timestampNs: Int64
        public internal(set) var metadata: String? = nil
    }

    public struct State: Sendable {
        public let draw: Draw
        public let markCorner: Corner
        public let passExpires: Date?
        public let search: Search
        public internal(set) var cloudSearch: Search = .idle
        public let lastError: HoloceiveError?
        public let imageReady: Bool
        public let objectsReady: Int
        public let licenceError: HoloceiveError?
        public var licensed: Bool { fatalError() }
        public var watermark: Bool { fatalError() }
    }

    public struct ObjectProgress: Sendable {
        public let objectId: String
        public let bytesDone: Int64
        public let bytesTotal: Int64
    }

    public struct SearchStopped: Sendable {
        public let objectId: String
        public let name: String
        public let reason: String
        public let resetsAt: String?
    }

    public struct TargetReady: Sendable {
        public let targetId: String
        public let name: String
        public let kind: Kind
        public let physicalSize: SIMD3<Float>
        public internal(set) var metadata: String? = nil
    }

    public let updates: AsyncStream<Update>
    public let states: AsyncStream<State>
    public let errors: AsyncStream<HoloceiveError>
    public let objectProgress: AsyncStream<ObjectProgress>
    public var onCloudAmbiguous: ((CloudAmbiguous) -> Void)?
    public var onCloudSearchStopped: ((CloudSearchStopped) -> Void)?
    public var onSearchStopped: ((String) -> Void)?
    public var onObjectSearchStopped: ((SearchStopped) -> Void)?
    public var onTargetReady: ((TargetReady) -> Void)?
    public var onFound: ((Update) -> Void)?
    public var onLost: ((Update) -> Void)?
    public static func initialize(key: String, licence: String? = nil, options: Options = Options()) throws -> HoloceiveAR { fatalError() }
    public func pause() { fatalError() }
    public func resume() { fatalError() }
    public func setMarkCorner(_ corner: Corner) throws { fatalError() }
    public func state() -> State { fatalError() }
    public func close() { fatalError() }
    private init() { fatalError() }
}

public enum HoloceiveEndpoints {
    public static let keyService = "https://keys.holoceive.com"
    public static let poseService = "https://pose.holoceive.com"
    public static let recoService = "https://reco.holoceive.com"
}

public struct HoloceiveRequest: Sendable {
    public let method: String
    public let url: URL
    public let headers: [String: String]
    public let body: Data?
    public let maxResponseBytes: Int
}

public struct HoloceiveResponse: Sendable {
    public let status: Int
    public let headers: [String: String]
    public let body: Data
    public init(status: Int, headers: [String: String], body: Data) { fatalError() }
    public func header(_ name: String) -> String? { fatalError() }
}

public enum HoloceiveTransportError: Error {
    case tooLarge(Int)
}

public protocol HoloceiveTransport: Sendable {
    func send(_ request: HoloceiveRequest, progress: (@Sendable (Int64, Int64) -> Void)?) async throws -> HoloceiveResponse
}

public struct HostOverrideTransport: HoloceiveTransport {
    public init(base: HoloceiveTransport = URLSessionTransport(), keyService: String?, poseService: String?) { fatalError() }
    public func send(_ request: HoloceiveRequest, progress: (@Sendable (Int64, Int64) -> Void)?) async throws -> HoloceiveResponse { fatalError() }
}

public struct URLSessionTransport: HoloceiveTransport {
    public init() { fatalError() }
    public func send(_ request: HoloceiveRequest, progress: (@Sendable (Int64, Int64) -> Void)?) async throws -> HoloceiveResponse { fatalError() }
}

public struct TrackedTarget {
    public enum Status: UInt32 {
        case noPose = 0, limited = 1, tracked = 2, extendedTracked = 3
    }

    public let id: String
    public let status: Status
    public let pose: simd_float4x4
    public let size: SIMD3<Float>
    public let confidence: Float
    public let timestampNs: Int64
    public var isTracked: Bool { fatalError() }
}

public final class ImageTracker {
    public typealias Orientation = DisplayOrientation
    public init(bundleRoot: String, targets: [String], liveCamera: Bool = true) throws { fatalError() }
    public static func mountEncryptedTargets(path: String) throws -> String { fatalError() }
    public func setDisplayOrientation(_ orientation: Orientation) throws { fatalError() }
    @discardableResult
    public func setActiveTargets(_ ids: [String]?) -> Int { fatalError() }
    @discardableResult
    public func process(luma: UnsafePointer<UInt8>, width: Int, height: Int, rowStride: Int,
                        fx: Float, fy: Float, cx: Float, cy: Float, frameId: UInt64, timestampNs: Int64,
                        cameraToWorld: simd_float4x4? = nil) -> Int32 { fatalError() }
    @discardableResult
    public func process(pixelBuffer: CVPixelBuffer, fx: Float, fy: Float, cx: Float, cy: Float,
                        frameId: UInt64, timestampNs: Int64, cameraToWorld: simd_float4x4? = nil) -> Int32 { fatalError() }
    public struct TargetDisplay {
        public enum State: Int32 {
            case none = 0, tracked = 1, held = 2, movingLost = 3
        }

        public let state: State
        public let moving: Bool
        public let alpha: Float
        public let worldFromTarget: simd_float4x4?
        public let frameTimestampNs: Int64
        public let frameId: UInt64
    }

    public func targetDisplay(id: String, displayTimestampNs: Int64) -> TargetDisplay? { fatalError() }
    public struct PresentationFrame {
        public enum Visibility: UInt32 {
            case hide = 0, show = 1, fade = 2
        }

        public enum Pairing: UInt32 {
            case none = 0, same = 1, repeated = 2, ahead = 3
        }

        public static var drawAhead: Int64 { fatalError() }
        public static var repeatWindowNs: Int64 { fatalError() }
        public static var flagMoving: UInt32 { fatalError() }
        public static var flagStable: UInt32 { fatalError() }
        public static var flagPredicted: UInt32 { fatalError() }
        public static var flagWorldPose: UInt32 { fatalError() }
        public static var reasonNoPose: UInt32 { fatalError() }
        public static var reasonTracked: UInt32 { fatalError() }
        public static var reasonHeld: UInt32 { fatalError() }
        public static var reasonMovingLost: UInt32 { fatalError() }
        public static var reasonRefuted: UInt32 { fatalError() }
        public static var reasonExpired: UInt32 { fatalError() }
        public static var reasonConfirming: UInt32 { fatalError() }
        public static var reasonGroup: UInt32 { fatalError() }
        public struct Target {
            public let id: String
            public let kind, reason, ruleCase, trackingStatus, evidence, flags, occluderId, occluderKind: UInt32
            public let visibility: Visibility
            public let alpha, confidence, lostMs, seenMs: Float
            public let poseFrameId: UInt64
            public let poseTimestampNs: Int64
            public let cameraFromTarget, worldFromTarget: simd_float4x4
            public let physicalSizeM, occluderSizeM: SIMD2<Float>
            public var drawn: Bool { fatalError() }
        }

        public struct Mask {
            public let present: Bool
            public let kind: UInt32
            public let frameId: UInt64
            public let timestampNs: Int64
            public let sensorWidth, sensorHeight, width, height, viewWidth, viewHeight, threshold: Int32
            public let sensorRect: (left: Int32, top: Int32, right: Int32, bottom: Int32)
            public let sensorToView: [Float]
            public let handDepthM: Float
            public let depthGridWidth, depthGridHeight: UInt32
            public let depthGrid: [Float]
        }

        public struct Optics {
            public let present: Bool
            public let focusSource, baseSource, measured, tracked, afOnTarget: Int32
            public let frameId: UInt64
            public let focusDistanceM, baseSigmaPx, cameraFocalPx, sigmaPx: Float
        }

        public let version: UInt32
        public let frameId: UInt64
        public let captureTimestampNs, displayTimestampNs: Int64
        public let displaySource: UInt32
        public let pairing: Pairing
        public let targetsDropped: UInt32
        public let mask: Mask
        public let optics: Optics
        public let targets: [Target]
    }

    public func presentation(displayTimestampNs: Int64) -> PresentationFrame? { fatalError() }
    public struct PresentationParams {
        public static var evidenceUnknown: UInt32 { fatalError() }
        public static var evidenceVisual: UInt32 { fatalError() }
        public static var evidenceWorld: UInt32 { fatalError() }
        public static var evidenceUnverified: UInt32 { fatalError() }
        public static var evidenceAnchored: UInt32 { fatalError() }
        public static var evidenceDevice: UInt32 { fatalError() }
        public static var evidenceAll: UInt32 { fatalError() }
        public static var statusTrackedOnly: UInt32 { fatalError() }
        public static var statusTrackedOrExtended: UInt32 { fatalError() }
        public static func evidenceMask(_ evidence: UInt32...) -> UInt32 { fatalError() }
        public var measuredStatusMask: UInt32
        public var measuredEvidenceMask: UInt32
        public var confirmMs, fadeInMs, staticHoldMs, staticFadeMs, movingHoldMs, movingFadeMs, drawAlphaMin: Float
        public var groupId: UInt32
    }

    public func setPresentationParams(id: String?, _ params: PresentationParams?) -> Int { fatalError() }
    public func presentationParams(id: String?) -> PresentationParams? { fatalError() }
    public struct SearchStats {
        public let submitted, refusedPending, refusedInflight, started, completed, unreadReplaced: UInt64
        public let delivered, tooOld, noHit, shapeMismatch, futureSource: UInt64
        public let latencyLastMs, latencyMaxMs, wakeLastMs, wakeMaxMs: Float
        public let latencyHist, wakeHist, ageHist: [UInt32]
        public let lastJobId, lastJobFrame, lastPublishFrame: UInt64
        public let maxAgeFrames: Int32
        public let threadPriorityMode, threadPriorityBefore, threadPriorityNow, threadPriorityResult: Int32
    }

    public func focusTarget() -> FocusTarget? { fatalError() }
    @discardableResult public func setFocusTargetMode(_ on: Bool) -> Int { fatalError() }
    @discardableResult public func setFocusTargetPick(_ id: String?) -> Int { fatalError() }
    public func searchStats() -> SearchStats? { fatalError() }
    @discardableResult
    public static func setSearchThreadPriority(raised: Bool) -> Int { fatalError() }
    public var targets: [TrackedTarget] { fatalError() }
}

public struct FocusTarget {
    public enum Kind: Int32 {
        case none = 0, card = 1, standee = 2, object = 3
    }

    public enum Pick: Int32 {
        case none = 0, only = 1, largest = 2, kept = 3, host = 4
    }

    public let targetId: String
    public let kind: Kind
    public let pick: Pick
    public let tracked: Bool
    public let candidates: Int32
    public let frameId: UInt64
    public let timestampNs: Int64
    public let pose: [Float]
    public let sizeM: [Float]
    public let focusDistanceM, centreDistanceM, nearestM, farthestM: Float
    public let point: [Float]
    public let regionPx: [Float]
    public let speedPxPerS, sharpness: Float
    public let sampleCount: Int32
}

public enum DisplayOrientation: Int32 {
    case identity = 0, portrait = 1, portraitUpsideDown = 2, landscapeLeft = 3, landscapeRight = 4
}

public final class ObjectTracker {
    public let objectIDs: [HcSdkTrackableId]
    public convenience init(staticTargetID targetID: String, targetsRoot: String, preset: String) throws { fatalError() }
    public func focusTarget() -> FocusTarget? { fatalError() }
    @discardableResult public func setFocusTargetMode(_ on: Bool) -> Int { fatalError() }
    @discardableResult public func setFocusTargetPick(_ id: String?) -> Int { fatalError() }
    public func setDisplayOrientation(_ orientation: DisplayOrientation) throws { fatalError() }
    @discardableResult
    public func process(pixelBuffer: CVPixelBuffer, fx: Float, fy: Float, cx: Float, cy: Float,
                        frameId: UInt64, timestampNs: Int64, cameraToWorld: simd_float4x4? = nil) -> Int32 { fatalError() }
    @discardableResult
    public func process(y: UnsafePointer<UInt8>, yRowStride: Int, uv: UnsafePointer<UInt8>, uvRowStride: Int,
                        width: Int, height: Int, fx: Float, fy: Float, cx: Float, cy: Float,
                        frameId: UInt64, timestampNs: Int64, cameraToWorld: simd_float4x4? = nil) -> Int32 { fatalError() }
    public func useStaticWorldTracking() throws { fatalError() }
    public func useMovingTracking() throws { fatalError() }
    public static func moving(targetID: String, targetsRoot: String, preset: String) throws -> ObjectTracker { fatalError() }
    public enum SeedResult {
        case seeded, kept, stale
    }

    public func seedFromFrame(for targetId: String, frameId: UInt64, timestampNs: Int64,
                              meshToSensor: simd_float4x4) throws -> SeedResult { fatalError() }
    public func setSeedHistory(frames: Int32, catchupSteps: Int32, maxBytes: Int64) throws { fatalError() }
    public func seedHistoryKept() throws -> (frames: Int32, bytes: Int64) { fatalError() }
    public func occluderMesh(for targetId: String) throws -> Data { fatalError() }
    public func edges(for targetId: String, pose: simd_float4x4, fx: Float, fy: Float, cx: Float, cy: Float) throws
        -> (segments: [Float], silhouetteFloats: Int) { fatalError() }
    public func focus(for targetId: String, pose: simd_float4x4, fx: Float, fy: Float, cx: Float, cy: Float) throws
        -> (near: Float, centroidZ: Float, centroid: SIMD2<Float>, boxMin: SIMD2<Float>, boxMax: SIMD2<Float>)? { fatalError() }
    public var targets: [TrackedTarget] { fatalError() }
    private init() { fatalError() }
}

public final class SeedHelper {
    public enum Phase: Int32 {
        case searching = 0, tracked = 1, lost = 2
    }

    public enum Ask: Int32 {
        case none = 0, search = 1, reacquire = 2, recheck = 3
    }

    public enum Verdict: Int32 {
        case agree = 0, corrected = 1, serverNone = 2
    }

    public init(recheckEveryMs: Int32 = 30000) { fatalError() }
    public func observe(nowMs: Int64, phase: Phase, pose: [Float]?, objectSizeM: Float, fxPx: Float,
                        confidence: Float = -1, sharpness: Float = -1, exposure: Float = -1) { fatalError() }
    public func decide(nowMs: Int64, luma: UnsafePointer<UInt8>?, width: Int32, height: Int32, stride: Int32) -> Ask { fatalError() }
    public func reply(nowMs: Int64, found: Bool) { fatalError() }
    public func recheckReply(nowMs: Int64, serverPose: [Float]?, trackerPose: [Float], objectSizeM: Float)
        -> (verdict: Verdict, angleDeg: Float, offsetFraction: Float) { fatalError() }
    public func resume(nowMs: Int64) { fatalError() }
    public var counters: HcSdkOutcomeCounters { fatalError() }
    public func drainDiary(max: Int = 64) -> [HcSdkDiaryEntry] { fatalError() }
}

// C types of the SDK's binary framework used by the declarations above (opaque stand-ins here).
public struct HcSdkDiaryEntry {}
public struct HcSdkOutcomeCounters {}
public struct HcSdkTrackableId {}
