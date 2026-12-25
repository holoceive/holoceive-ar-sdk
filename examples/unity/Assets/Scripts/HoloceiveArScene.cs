using Holoceive.Sdk;
using Unity.XR.CoreUtils;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.XR;
using UnityEngine.XR.ARFoundation;

public static class HoloceiveArScene
{
    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
    static void Build()
    {
        if (Object.FindAnyObjectByType<HoloceiveArSample>() != null) return;
#if !ENABLE_INPUT_SYSTEM
        Debug.LogWarning("The AR camera will not follow the phone: set Project Settings > Player > Active Input Handling to Input System Package (New) or Both.");
#endif
        if (Object.FindAnyObjectByType<ARSession>() == null) new GameObject("AR Session").AddComponent<ARSession>();
        if (Object.FindAnyObjectByType<ARInputManager>() == null) Object.FindAnyObjectByType<ARSession>().gameObject.AddComponent<ARInputManager>();
        var origin = Object.FindAnyObjectByType<XROrigin>();
        var camera = origin != null && origin.Camera != null ? origin.Camera : Rig();
        var cameraManager = camera.GetComponent<ARCameraManager>();
        if (cameraManager == null) cameraManager = camera.gameObject.AddComponent<ARCameraManager>();
        var feed = camera.GetComponent<HoloceiveARFoundationCamera>();
        if (feed == null) feed = camera.gameObject.AddComponent<HoloceiveARFoundationCamera>();
        feed.enabled = false;
        feed.cameraManager = cameraManager;
        feed.enabled = true;
        var content = new GameObject("Content").AddComponent<HoloceiveTargetTransform>();
        content.cameraFeed = feed;
        var cube = GameObject.CreatePrimitive(PrimitiveType.Cube).transform;
        cube.SetParent(content.transform, false);
        cube.localScale = Vector3.one * 0.05f;
        cube.localPosition = new Vector3(0, 0.025f, 0);
        content.gameObject.SetActive(false);
        var sample = new GameObject("Holoceive").AddComponent<HoloceiveArSample>();
        sample.feed = feed;
        sample.content = content;
    }

    static Camera Rig()
    {
        var rig = new GameObject("XR Origin");
        rig.SetActive(false);
        var origin = rig.AddComponent<XROrigin>();
        var offset = new GameObject("Camera Offset");
        offset.transform.SetParent(rig.transform, false);
        var cam = new GameObject("AR Camera") { tag = "MainCamera" };
        cam.transform.SetParent(offset.transform, false);
        var camera = cam.AddComponent<Camera>();
        camera.clearFlags = CameraClearFlags.SolidColor;
        camera.backgroundColor = Color.black;
        camera.nearClipPlane = 0.05f;
        cam.AddComponent<ARCameraManager>();
        cam.AddComponent<ARCameraBackground>();
        var driver = cam.AddComponent<TrackedPoseDriver>();
        driver.positionInput = new InputActionProperty(new InputAction("Device Position", binding: "<HandheldARInputDevice>/devicePosition"));
        driver.rotationInput = new InputActionProperty(new InputAction("Device Rotation", binding: "<HandheldARInputDevice>/deviceRotation"));
        origin.Camera = camera;
        origin.CameraFloorOffsetObject = offset;
        rig.SetActive(true);
        return camera;
    }
}
