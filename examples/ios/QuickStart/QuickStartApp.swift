import ARKit
import SceneKit
import SwiftUI

@main
struct QuickStartApp: App {
    var body: some Scene {
        WindowGroup { CameraView().ignoresSafeArea() }
    }
}

struct CameraView: UIViewRepresentable {
    let sample = ArSample()

    func makeUIView(context: Context) -> ARSCNView {
        sample.view.scene = SCNScene()
        do { try sample.start() } catch { print(error) }
        return sample.view
    }

    func updateUIView(_ uiView: ARSCNView, context: Context) {}
}
