using Holoceive.Sdk;
using Unity.XR.CoreUtils;
using UnityEngine;
using UnityEngine.XR.ARFoundation;

public static class HoloceiveArScene
{
    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
    static void Build()
    {
        if (Object.FindAnyObjectByType<HoloceiveArSample>() != null || Object.FindAnyObjectByType<XROrigin>() != null) return;
        if (Object.FindAnyObjectByType<ARSession>() == null) new GameObject("AR Session").AddComponent<ARSession>();
        var origin = new GameObject("XR Origin").AddComponent<XROrigin>();
        var offset = new GameObject("Camera Offset");
        offset.transform.SetParent(origin.transform, false);
        var cam = new GameObject("AR Camera") { tag = "MainCamera" };
        cam.transform.SetParent(offset.transform, false);
        var camera = cam.AddComponent<Camera>();
        camera.clearFlags = CameraClearFlags.SolidColor;
        camera.backgroundColor = Color.black;
        camera.nearClipPlane = 0.05f;
        var cameraManager = cam.AddComponent<ARCameraManager>();
        cam.AddComponent<ARCameraBackground>();
        origin.Camera = camera;
        origin.CameraFloorOffsetObject = offset;
        var feed = cam.AddComponent<HoloceiveARFoundationCamera>();
        feed.cameraManager = cameraManager;
        feed.enabled = false;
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
}
