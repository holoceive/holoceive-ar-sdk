// Public API of the Holoceive SDK 1.1.0 for Unity (package com.holoceive.sdk), generated from the package's sources:
// every public type and member with its signature, default values and doc comments; bodies are stubs (`throw null`).
// Poses are column-major 4x4 from the target to the OpenCV camera of the frame (+X right, +Y down, +Z forward), in metres.
// HoloceiveARFoundationCamera is in the assembly Holoceive.AR.ARFoundation (needs AR Foundation); everything else in Holoceive.AR.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Threading;
using System.Threading.Tasks;
using System.Text.RegularExpressions;
using System.Collections;
using System.Runtime.CompilerServices;
using UnityEngine;
using System.Net.Http;
using UnityEngine.XR.ARFoundation;
using UnityEngine.XR.ARSubsystems;

namespace Holoceive.Sdk
{
    public sealed partial class HoloceiveAR
    {
    }

    public sealed partial class HoloceiveAR
    {
    }

    public sealed partial class HoloceiveAR
    {
        /// <summary>Processes one camera frame and raises <see cref="Tracking"/> for it on this thread. Starts and stops take effect here, at
        /// the next frame. Frames that stop arriving stop all tracking output; nothing times out while no frames come.</summary>
        public int ProcessFrame(HoloceiveFrame f) => throw null;
    }

    public sealed partial class HoloceiveAR
    {
    }

    public sealed partial class HoloceiveAR
    {
    }

    public sealed partial class HoloceiveAR
    {
        /// <summary>Adds image targets: pictures of the app (id, picture, printed width) and registered targets
        /// (<see cref="HoloceiveImageTarget.Registered"/>), which may be mixed. Called again it adds to what is tracked; ids already tracked
        /// keep their definition and state. The engine has no fixed limit on simultaneously tracked image targets (its planar tracker declares
        /// 16; nothing enforces it); a collection places at most 50.</summary>
        public void StartImageTracking(params HoloceiveImageTarget[] targets) => throw null;
        /// <summary>Adds the image targets <paramref name="ids"/> of a targets folder (one sub-folder with metadata.json per id) or of a
        /// sealed collection file (.hcsks) made for this app; additive like <see cref="StartImageTracking(HoloceiveImageTarget[])"/>.</summary>
        public void StartImageTracking(FileSystemInfo targetFiles, params string[] ids) => throw null;
        /// <summary>Adds objects registered in the dashboard, by id. Called again it adds; ids already started keep their state.</summary>
        public void StartObjectTracking(params string[] ids) => throw null;
        public void SetHoldSeconds(string targetId, float? seconds) => throw null;
        public void StartImageTracking(HoloceiveTargetGroup group) => throw null;
        public void StopImageTracking() => throw null;
        /// <summary>Stops the image targets <paramref name="ids"/> (also members of the started collection: they stay excluded, also when
        /// the collection changes, until they or the collection are started again). A target tracked at that moment gets one NO_POSE update.
        /// No ids: nothing is stopped (<see cref="StopImageTracking()"/> stops all).</summary>
        public void StopImageTracking(params string[] ids) => throw null;
        /// <summary>Stops every object, also the started collection's (which then no longer starts objects). An object tracked at that moment
        /// gets one NO_POSE update in the next ProcessFrame.</summary>
        public void StopObjectTracking() => throw null;
        /// <summary>Stops the objects <paramref name="ids"/> (also objects of the started collection: they stay excluded until they or the
        /// collection are started again). An object tracked at that moment gets one NO_POSE update. No ids: nothing is stopped
        /// (<see cref="StopObjectTracking()"/> stops all).</summary>
        public void StopObjectTracking(params string[] ids) => throw null;
        /// <summary>Tracks the image targets (and objects) of a collection; dashboard changes reach the app without a release.</summary>
        public void StartImageTracking(HoloceiveCollection collection) => throw null;
        /// <summary>Same as <see cref="StartImageTracking(HoloceiveCollection)"/>: a collection carries image targets and objects.</summary>
        public void StartObjectTracking(HoloceiveCollection collection) => throw null;
        /// <summary>Checks the started collection's manifest now (also every refreshAfterS, at least 60 s, and on <see cref="Resume"/>).</summary>
        public void RefreshTargets() => throw null;
    }

    public sealed partial class HoloceiveAR
    {
        /// <summary>Raised inside <see cref="ProcessFrame"/>, on the thread that calls it (the Unity main thread with
        /// HoloceiveARFoundationCamera), once per tracked target per frame and on every change of state. With no frames there are no updates:
        /// the last state stands and tracking continues from the next frame.</summary>
        public event Action<HoloceiveUpdate> Tracking;
        /// <summary>Raised on the thread that calls ProcessFrame or a method of this class, or on a thread-pool thread when a network answer
        /// changes the state: hand it to the main thread before touching Unity objects.</summary>
        public event Action<HoloceiveState> StateChanged;
        /// <summary>Raised on the thread that calls ProcessFrame or a method of this class, or on a thread-pool thread for network errors:
        /// hand it to the main thread before touching Unity objects. A licence refused at Initialize (State().LicenceError) is raised once, to
        /// the first handler added, on the thread that adds it.</summary>
        public event Action<HoloceiveError> Error;
        /// <summary>Raised on a thread-pool thread while an object bundle downloads: object id, bytes done, bytes in all.</summary>
        public event Action<string, long, long> ObjectProgress;
        /// <summary>Raised once, inside ProcessFrame, when the object search stops; reason "timeout": no object was found for 20 s. The search
        /// waits for <see cref="Resume"/> or, with <see cref="Options.ResumeOnMotion"/>, for the camera to move. <see cref="ObjectSearchStopped"/>
        /// also carries "session_refinds_used": the object's free re-finds in this run are used; nothing searches it again by itself,
        /// <see cref="StartObjectTracking(string[])"/> with its id does (a new counted session); and "not_found_ceiling": the account's searches
        /// without a find are used until <see cref="HoloceiveSearchStopped.ResetsAt"/> (ISO 8601 UTC); new searches wait until then and start
        /// again by themselves, re-finds of an object found in this session go on.</summary>
        public event Action<string> SearchStopped;
        public event Action<HoloceiveSearchStopped> ObjectSearchStopped;
        public event Action<HoloceiveCloudAmbiguous> CloudAmbiguous;
        public event Action<HoloceiveCloudSearchStopped> CloudSearchStopped;
        public void StartCloudImageTracking(HoloceiveCloudCollection collection) => throw null;
        public void StopCloudImageTracking() => throw null;
        public event Action<HoloceiveUpdate> Found;
        public event Action<HoloceiveUpdate> Lost;
        public event Action<HoloceiveTargetReady> TargetReady;
    }

    public enum HoloceiveKind
    {
        Image, Object
    }

    public enum TrackingStatus
    {
        TRACKED, EXTENDED_TRACKED, LIMITED, NO_POSE
    }

    public enum TrackingStatusInfo
    {
        NORMAL, OUT_OF_VIEW, OCCLUDED, NOT_OBSERVED, UNKNOWN
    }

    public enum HoloceiveDraw
    {
        Licensed, Pass, Watermark, Development
    }

    public enum HoloceiveSearch
    {
        Idle, Searching, Tracked, Paused, Stopped
    }

    public enum HoloceiveCorner
    {
        BottomRight, BottomLeft, TopLeft, TopRight
    }

    public sealed class HoloceiveFrame
    {
        public int RotationDegrees;
        public byte[] Y;
        public byte[] UV;
        public int Width, Height, YRowStride, UVRowStride;
        public float Fx, Fy, Cx, Cy;
        public long FrameId, TimestampNs;
        public float[] CameraToWorld;
    }

    public sealed class HoloceiveSeedReport
    {
        public int Result, FramesBehind, CatchupFrames, CatchupState;
        public long SourceFrameId, SourceTimestampNs;
        public float SeedQuality, TrackQuality;
        public uint Seeds, Kept;
    }

    public sealed class HoloceiveTargetGroup
    {
        public readonly string Id;
        public readonly string Name;
        public HoloceiveTargetGroup(string id, string name = null) => throw null;
        public HoloceiveTargetGroup Part(string targetId, float x, float y, float z) => throw null;
        public HoloceiveTargetGroup Part(string targetId, float[] positionM, float[] rotationXyzw) => throw null;
    }

    public sealed class HoloceiveImageTarget
    {
        public string Id;
        public byte[] Image;
        public string ImagePath;
        public float WidthMeters;
        /// <summary>True for an image target registered in the dashboard (<see cref="Registered"/>): picture and printed width live there.</summary>
        public bool IsRegistered { get; private set; }
        /// <summary>An image target registered in the dashboard, by its target id; may be mixed with local pictures.</summary>
        public static HoloceiveImageTarget Registered(string targetId) => throw null;
        /// <summary>The printed width in metres of this print, for a picture printed in several sizes. On a registered target it overrides the
        /// registered width: the SDK scales the reported poses (translation and PhysicalSizeM by width / registered width; held poses are
        /// recomputed from the scaled last observed pose and the device pose); the engine itself never sees the override. On a picture of the
        /// app it sets <see cref="WidthMeters"/>. Returns this target.</summary>
        public HoloceiveImageTarget Width(float meters) => throw null;
        public HoloceiveImageTarget(string id, string imagePath, float widthMeters) => throw null;
        public HoloceiveImageTarget(string id, byte[] image, float widthMeters) => throw null;
    }

    /// <summary>An image-target / object collection of the account, by id ("all": every image target of the account).</summary>
    public sealed class HoloceiveCloudCollection
    {
        public string CollectionId { get; }
        public static HoloceiveCloudCollection Id(string collectionId) => throw null;
        private HoloceiveCloudCollection() => throw null;
    }
    public readonly struct HoloceiveCloudCandidate
    {
        public readonly string TargetId, Name;
        public HoloceiveCloudCandidate(string targetId, string name) => throw null;
        public override string ToString() => throw null;
    }
    public readonly struct HoloceiveCloudAmbiguous
    {
        public readonly string CollectionId;
        public readonly IReadOnlyList<HoloceiveCloudCandidate> Candidates;
        public HoloceiveCloudAmbiguous(string collectionId, IReadOnlyList<HoloceiveCloudCandidate> candidates) => throw null;
        public override string ToString() => throw null;
    }
    public readonly struct HoloceiveCloudSearchStopped
    {
        public readonly string CollectionId, Reason;
        public HoloceiveCloudSearchStopped(string collectionId, string reason) => throw null;
        public override string ToString() => throw null;
    }
    public sealed class HoloceiveCollection
    {
        public string CollectionId { get; }
        public static HoloceiveCollection Id(string collectionId) => throw null;
        internal HoloceiveCollection() => throw null;
    }

    public readonly struct HoloceiveUpdate
    {
        public readonly string TargetId;
        /// <summary>The name of the target: for a picture or folder target of the app the id the app passed; for a registered target or a
        /// collection member the name given in the dashboard (the target id when the service sends none); for an object its id unless the
        /// collection names it. Kept with the cached targets, so an offline start reports the same names.</summary>
        public readonly string Name;
        /// <summary>True exactly when <see cref="Status"/> is <see cref="TrackingStatus.EXTENDED_TRACKED"/>: the pose was not observed in
        /// this camera frame but carried by the device pose (<see cref="HoloceiveFrame.CameraToWorld"/>).</summary>
        public readonly bool Held;
        public readonly HoloceiveKind Kind;
        public readonly TrackingStatus Status;
        public readonly TrackingStatusInfo StatusInfo;
        public readonly float[] Pose;
        public readonly float Confidence;
        public readonly float[] PhysicalSizeM;
        public readonly long FrameId, TimestampNs;
        public readonly string Metadata;
        public HoloceiveUpdate(string id, HoloceiveKind kind, TrackingStatus status, float[] pose, float confidence, float[] size, long frameId, long ts) => throw null;
        public HoloceiveUpdate(string id, string name, HoloceiveKind kind, TrackingStatus status, TrackingStatusInfo statusInfo, float[] pose, float confidence,
                               float[] size, long frameId, long ts) => throw null;
        public HoloceiveUpdate(string id, string name, HoloceiveKind kind, TrackingStatus status, TrackingStatusInfo statusInfo, float[] pose, float confidence,
                               float[] size, long frameId, long ts, string metadata) => throw null;
        public override string ToString() => throw null;
    }

    public readonly struct HoloceiveSearchStopped
    {
        public readonly string ObjectId, Name, Reason;
        public readonly string ResetsAt;
        public HoloceiveSearchStopped(string objectId, string name, string reason) => throw null;
        public HoloceiveSearchStopped(string objectId, string name, string reason, string resetsAt) => throw null;
        public override string ToString() => throw null;
    }

    public readonly struct HoloceiveTargetReady
    {
        public readonly string TargetId, Name;
        public readonly HoloceiveKind Kind;
        public readonly float[] PhysicalSizeM;
        public readonly string Metadata;
        public HoloceiveTargetReady(string targetId, string name, HoloceiveKind kind, float[] physicalSizeM) => throw null;
        public HoloceiveTargetReady(string targetId, string name, HoloceiveKind kind, float[] physicalSizeM, string metadata) => throw null;
        public override string ToString() => throw null;
    }

    public sealed class HoloceiveState
    {
        public HoloceiveDraw Draw;
        public HoloceiveCorner MarkCorner;
        public long PassExpiresUnix;
        public HoloceiveSearch Search;
        public HoloceiveSearch CloudSearch;
        public HoloceiveError LastError;
        public bool ImageReady;
        public int ObjectsReady;
        /// <summary>Why the licence passed to Initialize does not apply (Licence* codes), for as long as the app runs unlicensed (pass and mark);
        /// null when licensed or without a licence. Unlike LastError it stays for the whole run.</summary>
        public HoloceiveError LicenceError;
        public bool Licensed => throw null;
        public bool Watermark => throw null;
        public override string ToString() => throw null;
    }

    public sealed partial class HoloceiveAR : IDisposable
    {
        public sealed class Options
        {
            public IHoloceiveTransport Transport = new HttpClientTransport();
            public long MaxObjectBundleBytes = 64L << 20;
            public string DataDirectory;
            public string CacheDirectory;
            /// <summary>Seconds after it was last seen that an image target or an object stays <see cref="TrackingStatus.EXTENDED_TRACKED"/>, its
            /// pose carried by the device pose from its last world placement (<see cref="HoloceiveFrame.CameraToWorld"/>): covered, out of view or
            /// lost. An object stays held while it is covered or out of view. It is released (one LIMITED update, then NO_POSE) after about 2 s when
            /// the pose service repeatedly (3 answers in a row) cannot find it while its whole size box projects inside the image, so it should be
            /// visible; a later find tracks it again. Default float.PositiveInfinity: no limit, for as long as frames carry a device pose. More than
            /// 0: after the limit one <see cref="TrackingStatus.LIMITED"/> update, then <see cref="TrackingStatus.NO_POSE"/>. 0: off, the engine's
            /// own rule (at most 90 frames, 30 when the target may roll, while the centre projects inside the image widened by 25% per side). Frames
            /// without a device pose are never carried.</summary>
            public float HoldSeconds = float.PositiveInfinity;
            public bool GroupPartUpdates;
            public int CloudKeptTargets = 8;
            public bool ShareDeviceProfile = true;
            public string BundledPass;
            /// <summary>After the object search stopped (no object found for 20 s; <see cref="SearchStopped"/>), resume it by itself once the
            /// device moved more than 0.15 m or turned more than 20 degrees (when frames carry CameraToWorld), else once the picture clearly
            /// changed; each resumed search has the same back-off and 20 s budget. A still scene sends no further requests. Default false:
            /// call <see cref="Resume"/>.</summary>
            public bool ResumeOnMotion;
        }

        public sealed class DiagnosticsView
        {
            public HoloceiveSeedReport SeedReport(string objectId) => throw null;
            internal DiagnosticsView() => throw null;
        }

        public DiagnosticsView Diagnostics => throw null;
        public static HoloceiveAR Initialize(string key, string licence = null, Options options = null) => throw null;
        /// <summary>Stops the object search: no pose-service requests until <see cref="Resume"/>. Image tracking is not paused: image targets
        /// keep tracking on every frame still passed to ProcessFrame (stop passing frames to stop it; tracking picks up again from the next
        /// frame).</summary>
        public void Pause() => throw null;
        /// <summary>Ends <see cref="Pause"/>, restarts a stopped object search (with a fresh 20 s budget) and checks the started collection's
        /// manifest. Image tracking is unaffected.</summary>
        public void Resume() => throw null;
        public void SetMarkCorner(HoloceiveCorner corner) => throw null;
        public HoloceiveState State() => throw null;
        public void Dispose() => throw null;
        internal HoloceiveAR() => throw null;
    }

    public static class HoloceiveEndpoints
    {
        public const string KeyService = "https://keys.holoceive.com";
        public const string PoseService = "https://pose.holoceive.com";
        public const string RecoService = "https://reco.holoceive.com";
    }

    public enum HoloceiveErrorCode
    {
        PassRequired, InvalidKey, KeyBlocked, BindingMismatch, UnknownEngineBuild, TopUpNeeded, DailyCapReached,
        ObjectNotFound, ObjectNotReady, ObjectBundleTooLarge, DailyBundleCap, TargetLimit, CollectionNotFound, TargetNotFound, CollectionLimit, Offline, ServiceError, Engine, InvalidArgument,
        LicenceInvalid, LicenceExpired, LicenceNotYetValid, LicenceAppMismatch, LicenceBuild, LicenceSdkVersion, LicenceRevoked, ObjectNeedsColour, ImageTargetsNotInRelease, SeedTooLate, TooManyObjects
    }

    public sealed class HoloceiveError : Exception
    {
        public readonly HoloceiveErrorCode Code;
        public readonly int EngineCode;
        public readonly string ServiceError;
        public readonly string Subject;
        internal HoloceiveError() => throw null;
    }

    /// <summary>
    /// Converts SDK poses (target to the OpenCV camera of the frame as passed: the unrotated camera image) to Unity.
    /// Unity camera space: +X right, +Y up, +Z forward of the display-oriented AR camera (the screen as the user holds it).
    /// Target space of <see cref="ToUnityTarget(HoloceiveUpdate, int, out float[], out float[])"/>:
    /// image targets as AR Foundation's ARTrackedImage (origin at the picture centre, +X right edge, +Y the normal toward the viewer,
    /// +Z the top edge of the picture); objects in the axes Unity gives the uploaded model when it imports it (X negated,
    /// as Unity's model importers do), so the model imported into Unity and placed as a child at identity covers the real object.
    /// </summary>
    public static class HoloceivePose
    {
        /// <summary>The pose in Unity camera space for a frame passed with RotationDegrees 0, in the target axes +X right, +Y up the picture, +Z into it (objects: model Y negated). Prefer ToUnityTarget.</summary>
        public static void ToUnityCamera(float[] pose, out float[] position, out float[] rotation) => throw null;
        /// <summary>As <see cref="ToUnityCamera(float[], out float[], out float[])"/> for a frame passed with <paramref name="rotationDegrees"/>.</summary>
        public static void ToUnityCamera(float[] pose, int rotationDegrees, out float[] position, out float[] rotation) => throw null;
        /// <summary>The target in Unity camera space (position x, y, z; rotation quaternion x, y, z, w) in the target axes described on <see cref="HoloceivePose"/>.
        /// <paramref name="rotationDegrees"/>: the RotationDegrees of the frame the update belongs to (<see cref="HoloceiveARFoundationCamera"/> sets it from the screen orientation).</summary>
        public static void ToUnityTarget(HoloceiveUpdate update, int rotationDegrees, out float[] position, out float[] rotation) => throw null;
        public static void ToUnityTarget(float[] pose, HoloceiveKind kind, int rotationDegrees, out float[] position, out float[] rotation) => throw null;
        /// <summary>The target in Unity camera space as a column-major 4x4 matrix (see ToUnityTarget).</summary>
        public static float[] UnityTargetMatrix(float[] pose, HoloceiveKind kind, int rotationDegrees) => throw null;
        /// <summary>The target in Unity world space (column-major 4x4) from the Unity AR camera's world position and rotation (x, y, z, w) at the update's frame.</summary>
        public static float[] UnityWorldMatrix(float[] pose, HoloceiveKind kind, int rotationDegrees, float[] cameraPosition, float[] cameraRotation) => throw null;
        /// <summary>HoloceiveFrame.CameraToWorld (OpenGL camera of the unrotated camera image to a right-handed world) from the Unity AR camera's
        /// world position and rotation (x, y, z, w) and the frame's RotationDegrees.</summary>
        public static float[] CameraToWorld(float[] cameraPosition, float[] cameraRotation, int rotationDegrees) => throw null;
        /// <summary>Intrinsics (fx, fy, cx, cy) given for an image of width x height scaled to the image actually passed (imageWidth x imageHeight).</summary>
        public static float[] ScaleIntrinsics(float fx, float fy, float cx, float cy, int width, int height, int imageWidth, int imageHeight) => throw null;
    }

    /// <summary>A frame feed that keeps the Unity AR camera pose of the frames it passed (<see cref="HoloceiveFramePoses"/>).</summary>
    public interface IHoloceiveFrameSource
    {
        HoloceiveFramePoses Frames { get; }
    }

    /// <summary>The Unity AR camera pose and RotationDegrees of recent frames by frame id (HoloceiveARFoundationCamera fills it).</summary>
    public sealed class HoloceiveFramePoses
    {
        public HoloceiveFramePoses(int capacity = 64) => throw null;
        public void Add(long frameId, float[] cameraPosition, float[] cameraRotation, int rotationDegrees) => throw null;
        public bool TryGet(long frameId, out float[] cameraPosition, out float[] cameraRotation, out int rotationDegrees) => throw null;
        /// <summary>The update's target in Unity world space (column-major 4x4), or null when its frame is not kept or it has no pose.</summary>
        public float[] UnityWorldMatrix(HoloceiveUpdate update) => throw null;
    }

    public static class HoloceiveUnityPose
    {
        public static bool TryGetUnityWorldPose(this IHoloceiveFrameSource feed, HoloceiveUpdate update, out UnityEngine.Vector3 position, out UnityEngine.Quaternion rotation) => throw null;
        public static bool TryGetUnityWorldPose(this HoloceiveFramePoses frames, HoloceiveUpdate update, out UnityEngine.Vector3 position, out UnityEngine.Quaternion rotation) => throw null;
    }

    /// <summary>
    /// Places its GameObject on the target <see cref="targetId"/> in world space, in the axes of <see cref="HoloceivePose.ToUnityTarget(HoloceiveUpdate, int, out float[], out float[])"/>,
    /// with the AR camera pose of the update's frame from <see cref="cameraFeed"/> (HoloceiveARFoundationCamera or another <see cref="IHoloceiveFrameSource"/>; found in the scene when not set).
    /// Extended-tracked updates (pose carried from the device pose) keep it in the world unless <see cref="hideWhenExtended"/>; after no pose or Limited it stays where it was
    /// for <see cref="holdSeconds"/>, then hides when <see cref="hideWhenLost"/>.
    /// </summary>
    public sealed class HoloceiveTargetTransform : UnityEngine.MonoBehaviour
    {
        public string targetId;
        public UnityEngine.MonoBehaviour cameraFeed;
        public bool hideWhenLost = true;
        public bool hideWhenExtended;
        public bool hideWhenOccluded;
        /// <summary>True while the content is placed from an update observed in its frame (not held, not kept after a loss).</summary>
        public bool Observed { get; private set; }
        public void Bind(HoloceiveAR source) => throw null;
    }

    public sealed class HoloceiveRequest
    {
        public string Method;
        public string Url;
        public Dictionary<string, string> Headers;
        public byte[] Body;
        public long MaxResponseBytes;
        public Action<long, long> Progress;
    }

    public sealed class HoloceiveResponse
    {
        public readonly int Status;
        public readonly Dictionary<string, string> Headers;
        public readonly byte[] Body;
        public HoloceiveResponse(int status, IDictionary<string, string> headers, byte[] body) => throw null;
        public string Header(string name) => throw null;
        public string Text => throw null;
    }

    public sealed class HoloceiveTooLargeException : IOException
    {
        public HoloceiveTooLargeException(long limit) => throw null;
    }

    public interface IHoloceiveTransport
    {
        Task<HoloceiveResponse> SendAsync(HoloceiveRequest request, CancellationToken cancel);
    }

    /// <summary>The supported way to point the SDK at other service hosts (a staging stack, a local test service): every request
    /// goes through <c>baseTransport</c> with <see cref="HoloceiveEndpoints.KeyService"/> replaced by <c>keyService</c> and
    /// <see cref="HoloceiveEndpoints.PoseService"/> by <c>poseService</c> (null keeps that host). Pass it as Options.Transport.</summary>
    public sealed class HostOverrideTransport : IHoloceiveTransport
    {
        public HostOverrideTransport(IHoloceiveTransport baseTransport, string keyService, string poseService) => throw null;
        public Task<HoloceiveResponse> SendAsync(HoloceiveRequest r, CancellationToken cancel) => throw null;
    }

    public sealed class HttpClientTransport : IHoloceiveTransport
    {
        public Task<HoloceiveResponse> SendAsync(HoloceiveRequest r, CancellationToken cancel) => throw null;
    }

    /// <summary>
    /// Passes AR Foundation's CPU camera image to <see cref="Ar"/> on the main thread, with intrinsics scaled to the image,
    /// RotationDegrees from the screen orientation, and CameraToWorld from the AR camera's transform (so targets can be held in the world).
    /// The image is copied at frameReceived and passed just before the same Unity frame is drawn (Application.onBeforeRender, order 100):
    /// AR Foundation gives the AR camera the pose of that image only then. Tracking updates therefore arrive after Update and LateUpdate, and content
    /// placed from them is drawn in the same frame. CameraToWorld is left out while the session does not vouch for the device pose.
    /// Keeps the AR camera pose of the last 64 frames in <see cref="Frames"/> for HoloceiveTargetTransform and <see cref="HoloceivePose"/>.
    /// </summary>
    public sealed class HoloceiveARFoundationCamera : MonoBehaviour, IHoloceiveFrameSource
    {
        public ARCameraManager cameraManager;
        public bool passCameraToWorld = true;
        public HoloceiveAR Ar { get; set; }
        public HoloceiveFramePoses Frames { get; } = new HoloceiveFramePoses();
        public int RotationDegrees { get; private set; }
        public static int Rotation(ScreenOrientation orientation) => throw null;
    }
}
