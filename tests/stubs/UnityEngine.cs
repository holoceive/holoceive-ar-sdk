// Minimal UnityEngine / AR Foundation stand-ins, enough to compile the Unity example and api-surface/unity with dotnet.
namespace UnityEngine
{
    public class Object
    {
        public string name;
        public HideFlags hideFlags;
        public static T FindAnyObjectByType<T>() where T : Object => null;
        public static T FindFirstObjectByType<T>() where T : Object => null;
        public static void Destroy(Object o) { }
        public static T[] FindObjectsByType<T>(FindObjectsSortMode sortMode) where T : Object => new T[0];
        public static void DontDestroyOnLoad(Object o) { }
    }
    public enum FindObjectsSortMode { None = 0, InstanceID = 1 }
    public static class Time { public static float time => 0; public static float unscaledTime => 0; public static double realtimeSinceStartupAsDouble => 0; }
    public struct Rect { public float x, y, width, height; public Rect(float x, float y, float width, float height) { this.x = x; this.y = y; this.width = width; this.height = height; } public Vector2 center => new Vector2(x + width / 2, y + height / 2); public float xMin => x; public float yMin => y; public float xMax => x + width; public float yMax => y + height; }
    public enum TextAnchor { UpperLeft, UpperCenter, UpperRight, MiddleLeft, MiddleCenter, MiddleRight, LowerLeft, LowerCenter, LowerRight }
    public enum FontStyle { Normal, Bold, Italic, BoldAndItalic }
    public class GUIStyleState { public Color textColor; }
    public class GUIContent { public GUIContent(string text) { } }
    public class GUIStyle
    {
        public GUIStyle() { }
        public GUIStyle(GUIStyle other) { }
        public TextAnchor alignment;
        public FontStyle fontStyle;
        public int fontSize;
        public GUIStyleState normal = new GUIStyleState();
        public Font font;
        public TextClipping clipping;
        public bool wordWrap;
        public RectOffset padding;
        public Vector2 CalcSize(GUIContent content) => default;
    }
    public enum TextClipping { Overflow, Clip }
    public class RectOffset { public RectOffset(int left, int right, int top, int bottom) { } }
    public class Font { public static Font CreateDynamicFontFromOSFont(string[] fontnames, int size) => new Font(); }
    public enum TextureFormat { RGBA32 = 4 }
    public enum TextureWrapMode { Repeat, Clamp }
    public enum FilterMode { Point, Bilinear }
    public class Texture : Object { public TextureWrapMode wrapMode; public FilterMode filterMode; }
    public class Texture2D : Texture
    {
        public static Texture2D whiteTexture => new Texture2D(1, 1, TextureFormat.RGBA32, false);
        public Texture2D(int width, int height, TextureFormat textureFormat, bool mipChain) { }
        public void LoadRawTextureData(byte[] data) { }
        public void Apply(bool updateMipmaps, bool makeNoLongerReadable) { }
    }
    public class Shader : Object { }
    public class Material : Object { public Material(Shader shader) { } public Color color; }
    public class Renderer : Component { public Material material; }
    public enum ScaleMode { StretchToFill, ScaleAndCrop, ScaleToFit }
    public enum EventType { MouseDown, MouseUp, MouseMove, MouseDrag, KeyDown, KeyUp, ScrollWheel, Repaint, Layout }
    public class Event { public static Event current => new Event(); public EventType type => EventType.Repaint; }
    public struct Matrix4x4 { }
    public static class GUIUtility { public static void RotateAroundPivot(float angle, Vector2 pivotPoint) { } }
    public class GUISkin { public GUIStyle label = new GUIStyle(), box = new GUIStyle(); }
    public static class GUI
    {
        public static int depth;
        public static Color color;
        public static void DrawTextureWithTexCoords(Rect position, Texture image, Rect texCoords, bool alphaBlend) { }
        public static GUISkin skin => new GUISkin();
        public static void Label(Rect position, string text) { }
        public static void Label(Rect position, string text, GUIStyle style) { }
        public static void Box(Rect position, string text, GUIStyle style) { }
        public static Matrix4x4 matrix { get; set; }
        public static void DrawTexture(Rect position, Texture image, ScaleMode scaleMode, bool alphaBlend, float imageAspect, Color color, float borderWidth, float borderRadius) { }
    }
    public static class Mathf { public static float Max(float a, float b) => a > b ? a : b; public static float Min(float a, float b) => a < b ? a : b; public static int Max(int a, int b) => a > b ? a : b; public static int RoundToInt(float f) => (int)System.Math.Round(f); }
    [System.AttributeUsage(System.AttributeTargets.Class)] public sealed class DefaultExecutionOrder : System.Attribute { public DefaultExecutionOrder(int order) { } }
    [System.AttributeUsage(System.AttributeTargets.Field)] public sealed class SerializeField : System.Attribute { }
    [System.AttributeUsage(System.AttributeTargets.Field)] public sealed class HideInInspector : System.Attribute { }
    public struct Vector2Int { public int x, y; }
    public enum HideFlags { None = 0, HideInHierarchy = 1, DontSave = 52, HideAndDontSave = 61 }
    public class Component : Object
    {
        Transform own;
        public Transform transform => this is Transform t ? t : own ?? (own = new Transform());
        public GameObject gameObject => null;
        public T GetComponent<T>() where T : Component => null;
    }
    public class Behaviour : Component { public bool enabled; }
    public class MonoBehaviour : Behaviour { public bool useGUILayout; }
    public class Transform : Component
    {
        public Vector3 localScale, position, localPosition;
        public Quaternion rotation, localRotation;
        public void SetParent(Transform parent, bool worldPositionStays) { }
        public Vector3 TransformPoint(Vector3 p) => p;
        public void SetPositionAndRotation(Vector3 p, Quaternion q) { }
    }
    public sealed class GameObject : Object
    {
        public GameObject(string name) { }
        public string tag;
        Transform own;
        public Transform transform => own ?? (own = new Transform());
        public bool activeSelf => true;
        public void SetActive(bool value) { }
        public T AddComponent<T>() where T : Component => null;
        public T GetComponent<T>() where T : Component => null;
        public static GameObject CreatePrimitive(PrimitiveType type) => null;
    }
    public enum PrimitiveType { Sphere, Capsule, Cylinder, Cube, Plane, Quad }
    public enum CameraClearFlags { Skybox = 1, SolidColor = 2, Depth = 3, Nothing = 4 }
    public class Camera : Behaviour
    {
        public static Camera main => null;
        public CameraClearFlags clearFlags;
        public Color backgroundColor;
        public float nearClipPlane;
    }
    public struct Color { public float r, g, b, a; public Color(float r, float g, float b, float a = 1) { this.r = r; this.g = g; this.b = b; this.a = a; } public static Color black => default; public static Color white => new Color(1, 1, 1); }
    public struct Vector2 { public float x, y; public Vector2(float x, float y) { this.x = x; this.y = y; } }
    public struct Vector3 { public float x, y, z; public Vector3(float x, float y, float z) { this.x = x; this.y = y; this.z = z; } public static Vector3 one => new Vector3(1, 1, 1); public static Vector3 operator *(Vector3 v, float s) => v; }
    public struct Quaternion { public float x, y, z, w; public Quaternion(float x, float y, float z, float w) { this.x = x; this.y = y; this.z = z; this.w = w; } public static Quaternion operator *(Quaternion a, Quaternion b) => a; public static Quaternion LookRotation(Vector3 forward, Vector3 upwards) => default; public static Quaternion identity => default; public static Quaternion Euler(float x, float y, float z) => default; }
    public enum ScreenOrientation { Portrait = 1, PortraitUpsideDown = 2, LandscapeLeft = 3, LandscapeRight = 4, AutoRotation = 5 }
    public static class Screen { public static ScreenOrientation orientation { get; set; } = ScreenOrientation.Portrait; public static int width => 0; public static int height => 0; public static float dpi => 0; public static Rect safeArea => default; }
    public static class SubsystemManager { public static void GetSubsystems<T>(System.Collections.Generic.List<T> subsystems) where T : XR.ARSubsystems.XRSessionSubsystem { subsystems.Clear(); subsystems.Add((T)XR.ARSubsystems.XRSessionSubsystem.Session); } }
    public delegate void UnityAction();
    public enum RuntimePlatform { IPhonePlayer = 8, Android = 11 }
    [System.AttributeUsage(System.AttributeTargets.Method)] public class BeforeRenderOrderAttribute : System.Attribute { public int order { get; } public BeforeRenderOrderAttribute(int order) { this.order = order; } }
    public static class Application { public static event UnityAction onBeforeRender; public static void BeforeRender() => onBeforeRender?.Invoke(); public static RuntimePlatform platform { get; set; } = RuntimePlatform.Android; public static bool isEditor => false; public static string temporaryCachePath => ""; public static string persistentDataPath => ""; public static string identifier => ""; public static bool isFocused => true; }
    public static class SystemInfo { public static string deviceModel => ""; public static string operatingSystem => ""; }
    public sealed class AndroidJavaClass : System.IDisposable { public AndroidJavaClass(string name) { } public T GetStatic<T>(string field) => default; public void Dispose() { } }
    public static class Debug { public static void Log(object m) { } public static void LogWarning(object m) { } public static void LogError(object m) { } }
    public class TextAsset : Object { public string text => "{}"; public byte[] bytes => new byte[0]; }
    public static class Resources { public static T Load<T>(string path) where T : Object => null; }
    public static class JsonUtility { public static T FromJson<T>(string json) => default; }
    public enum RuntimeInitializeLoadType { AfterSceneLoad, BeforeSceneLoad }
    [System.AttributeUsage(System.AttributeTargets.Method)] public sealed class RuntimeInitializeOnLoadMethodAttribute : System.Attribute { public RuntimeInitializeOnLoadMethodAttribute(RuntimeInitializeLoadType t) { } }
    public static class ImageConversion { public static byte[] EncodeArrayToJPG(System.Array a, Experimental.Rendering.GraphicsFormat f, uint w, uint h, uint rowBytes = 0, int quality = 75) => new byte[0]; }
}

namespace UnityEngine.Experimental.Rendering { public enum GraphicsFormat { R8G8B8_UNorm = 7 } }
namespace UnityEngine.Serialization { [System.AttributeUsage(System.AttributeTargets.Field)] public sealed class FormerlySerializedAsAttribute : System.Attribute { public FormerlySerializedAsAttribute(string oldName) { } } }

namespace Unity.Collections
{
    public struct NativeArray<T> where T : struct
    {
        readonly T[] items;
        public NativeArray(T[] items) { this.items = items; }
        public T this[int index] => items[index];
        public T[] ToArray() => (T[])items.Clone();
        public static void Copy(NativeArray<T> src, int srcIndex, T[] dst, int dstIndex, int length) => System.Array.Copy(src.items, srcIndex, dst, dstIndex, length);
    }
}

namespace Unity.XR.CoreUtils
{
    public class XROrigin : UnityEngine.MonoBehaviour { public UnityEngine.Camera Camera; public UnityEngine.GameObject CameraFloorOffsetObject; }
}

namespace UnityEngine.XR.ARSubsystems
{
    public enum TrackingState { None, Limited, Tracking }
    public class XRSessionSubsystem { public static XRSessionSubsystem Session = new XRSessionSubsystem(); public bool running => true; public TrackingState trackingState { get; set; } = TrackingState.Tracking; public NotTrackingReason notTrackingReason { get; set; } }
    public enum NotTrackingReason { None, Initializing, Relocalizing, InsufficientLight, InsufficientFeatures, ExcessiveMotion, Unsupported, CameraUnavailable }
    public struct XRCameraIntrinsics { public UnityEngine.Vector2 focalLength, principalPoint; public UnityEngine.Vector2Int resolution; }
    public struct XRCpuImage : System.IDisposable
    {
        public struct Plane { public Unity.Collections.NativeArray<byte> data; public int rowStride, pixelStride; }
        public int width, height, planeCount;
        public double timestamp;
        public Plane[] planes;
        public Plane GetPlane(int index) => planes[index];
        public void Dispose() { }
    }
}

namespace UnityEngine.XR.ARFoundation
{
    public struct ARCameraFrameEventArgs { }
    public class ARSession : UnityEngine.MonoBehaviour { }
    public class ARInputManager : UnityEngine.MonoBehaviour { }
    public class ARCameraBackground : UnityEngine.MonoBehaviour { }
    public class ARCameraManager : UnityEngine.MonoBehaviour
    {
        public event System.Action<ARCameraFrameEventArgs> frameReceived;
        public UnityEngine.XR.ARSubsystems.XRCpuImage image;
        public UnityEngine.XR.ARSubsystems.XRCameraIntrinsics intrinsics;
        public void Deliver() => frameReceived?.Invoke(default);
        public bool TryAcquireLatestCpuImage(out UnityEngine.XR.ARSubsystems.XRCpuImage image) { image = this.image; return image.width > 0; }
        public bool TryGetIntrinsics(out UnityEngine.XR.ARSubsystems.XRCameraIntrinsics intrinsics) { intrinsics = this.intrinsics; return intrinsics.resolution.x > 0; }
    }
}

namespace UnityEngine.InputSystem
{
    public class InputAction { public InputAction(string name = null, int type = 0, string binding = null) { } }
    public struct InputActionProperty { public InputActionProperty(InputAction action) { } }
}

namespace UnityEngine.InputSystem.XR
{
    public class TrackedPoseDriver : UnityEngine.MonoBehaviour { public InputActionProperty positionInput { get; set; } public InputActionProperty rotationInput { get; set; } }
}
