import ARKit
import HoloceiveSDK
import SceneKit

final class ArSample: NSObject, ARSessionDelegate {
    let view = ARSCNView()
    var session: ARSession { view.session }
    var ar: HoloceiveAR!
    var nodes: [String: SCNNode] = [:]
    var frameNumber: UInt64 = 0

    func start() throws {
        // #region quickstart
        let info = { (name: String) in (Bundle.main.object(forInfoDictionaryKey: name) as? String ?? "").trimmingCharacters(in: .whitespaces) }
        ar = try HoloceiveAR.initialize(key: info("HoloceiveKey"))
        Task { @MainActor in for await u in ar.updates { place(u) } }
        Task { for await e in ar.errors { print(e.kind.rawValue, e.message) } }
        if !info("HoloceiveImageTargetId").isEmpty { try ar.startImageTracking(images: [.registered(info("HoloceiveImageTargetId"))]) }
        if !info("HoloceiveObjectId").isEmpty { try ar.startObjectTracking(ids: [info("HoloceiveObjectId")]) }
        if !info("HoloceiveCollectionId").isEmpty { try ar.startObjectTracking(collection: .id(info("HoloceiveCollectionId"))) }
        // #endregion
        session.delegate = self
        session.run(ARWorldTrackingConfiguration())
        if (info("HoloceiveImageTargetId") + info("HoloceiveObjectId") + info("HoloceiveCollectionId")).isEmpty { print("Nothing to track yet: run holoceive init --target <id> or --object <id>, then build again.") }
    }

    @MainActor func place(_ u: HoloceiveAR.Update) {
        guard u.status == .tracked || u.status == .extendedTracked, let world = ar.worldTransform(u) else {
            nodes[u.targetId]?.isHidden = true
            print(u.kind, u.name, u.status, u.statusInfo)
            return
        }
        let node = nodes[u.targetId] ?? {
            let cube = SCNNode(geometry: SCNBox(width: 0.05, height: 0.05, length: 0.05, chamferRadius: 0))
            cube.simdPosition = SIMD3<Float>(0, 0, -0.025)
            let n = SCNNode()
            n.addChildNode(cube)
            view.scene.rootNode.addChildNode(n)
            nodes[u.targetId] = n
            return n
        }()
        node.simdTransform = world
        node.isHidden = false
    }

    func session(_ session: ARSession, didUpdate frame: ARFrame) {
        let k = frame.camera.intrinsics, t = Int64(frame.timestamp * 1e9)
        frameNumber += 1
        _ = ar.process(frame: .init(pixelBuffer: frame.capturedImage, fx: k[0][0], fy: k[1][1], cx: k[2][0], cy: k[2][1],
                                    frameId: frameNumber, timestampNs: t, rotationDegrees: 90,
                                    cameraToWorld: frame.camera.transform, poseTracked: ARKitCamera.tracksWorld(frame)))
    }
}
