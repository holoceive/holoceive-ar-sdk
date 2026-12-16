import ARKit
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
        let view = ARSCNView()
        view.session = sample.session
        do { try sample.start() } catch { print(error) }
        return view
    }

    func updateUIView(_ uiView: ARSCNView, context: Context) {}
}
