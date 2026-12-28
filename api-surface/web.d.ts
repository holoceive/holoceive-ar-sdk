// Public API of @holoceive/sdk 1.1.0: the package's typings (holoceive_sdk.d.ts) as published.
/** Poses are column-major 4x4, metres: an image target's plane (+X right, +Y down, +Z into the picture, origin at its centre) or an
 * object's model frame, to the OpenCV camera of the frame (+X right, +Y down, +Z forward). */

export interface Intrinsics { fx: number; fy: number; cx: number; cy: number; }

/** Intrinsics of frames of one size, as estimateIntrinsics returns them. */
export interface FrameIntrinsics extends Intrinsics { width: number; height: number; }

export interface EstimateIntrinsicsOptions {
  /** Focal length / long side of the frame. Default FOCAL_PER_LONG_SIDE (0.77). */
  focalPerLongSide?: number;
  fx?: number; fy?: number; cx?: number; cy?: number;
  deviceCameras?: { format: 1; models: Record<string, { seed?: { focalPerLongSide: number; above?: { longSide: number; focalPerLongSide: number } }; measured?: Array<{ width: number; height: number; fx?: number; fy?: number; cx?: number; cy?: number; focalPerLongSide?: number; confidence?: 'high' | 'medium' | 'low' }> }> };
}

/** The one rule for browser camera frames (browsers report no focal length): fx = fy = 0.77 x the long side of the frame you
 * pass to processFrame, principal point at the centre. Pass your own focal length when you know it. */
export function estimateIntrinsics(source: { videoWidth: number; videoHeight: number } | { width: number; height: number },
                                   options?: EstimateIntrinsicsOptions): FrameIntrinsics;
export const FOCAL_PER_LONG_SIDE: number;

export type TargetStatus = 'tracked' | 'extendedTracked' | 'limited' | 'noPose';
export type TargetStatusInfo = 'normal' | 'outOfView' | 'occluded' | 'notObserved' | 'unknown';

/** engine: the engine host; engineBuild: the engine build this package loads; engineFiles: SHA-256 of every engine file of that build
 * ("mt/libhc_runtime.js", ...), checked when the engine is loaded. */
export const ENDPOINTS: { keyService: string; poseService: string; engine: string; engineBuild: string; engineFiles: Record<string, string> };

export type HoloceiveErrorCode = 'PASS_REQUIRED' | 'INVALID_KEY' | 'KEY_BLOCKED' | 'BINDING_MISMATCH' | 'UNKNOWN_ENGINE_BUILD' |
  'TOP_UP_NEEDED' | 'DAILY_CAP_REACHED' | 'OBJECT_NOT_FOUND' | 'OBJECT_NOT_READY' | 'OBJECT_BUNDLE_TOO_LARGE' | 'DAILY_BUNDLE_CAP' | 'TARGET_LIMIT' |
  'COLLECTION_NOT_FOUND' | 'TARGET_NOT_FOUND' | 'COLLECTION_LIMIT' | 'OBJECT_NEEDS_COLOUR' | 'IMAGE_TARGETS_NOT_IN_RELEASE' | 'SEED_TOO_LATE' | 'SEED_NOT_TRACKED' | 'TOO_MANY_OBJECTS' |
  'PAGE_NOT_ISOLATED' | 'OFFLINE' | 'SERVICE_ERROR' | 'ENGINE' | 'INVALID_ARGUMENT' | HoloceiveLicenceErrorCode;

/** Why the licence passed to initialize does not apply (a 'warning' event, once; kept in state().licenceError). The page goes on in the
 * free state (valid pass required) and tracks. LICENCE_BUILD: online, the SDK fetches a licence file for this engine build by itself and
 * switches to it in the same run. */
export type HoloceiveLicenceErrorCode = 'LICENCE_INVALID' | 'LICENCE_EXPIRED' | 'LICENCE_NOT_YET_VALID' | 'LICENCE_APP_MISMATCH' |
  'LICENCE_BUILD' | 'LICENCE_SDK_VERSION' | 'LICENCE_REVOKED';

export class HoloceiveError extends Error {
  code: HoloceiveErrorCode;
  subject: string | null;
  engineCode: number;
  serviceError: string | null;
  reason?: string;
}

export interface HoloceiveTransportRequest {
  method: string; url: string; headers: Record<string, string>; body?: Uint8Array; maxResponseBytes?: number;
  progress?: (bytesDone: number, bytesTotal: number) => void;
  signal?: AbortSignal;
  /** Reject when no byte of the answer arrives for this long. The SDK's own transport does; a rejected request counts as OFFLINE and is retried. */
  silenceMs?: number;
}

export interface HoloceiveTransport {
  send(request: HoloceiveTransportRequest): Promise<{ status: number; headers: Record<string, string>; body: Uint8Array }>;
}

export interface HoloceiveAROptions {
  /** The SDK key. Without it the page's <meta name="holoceive-key" content="..."> is read. */
  key?: string;
  /** The licence file's whole text. Only an engine that refuses this environment (ENGINE -110) makes initialize reject; any other licence
   * problem is a 'warning' (LICENCE_*) and the page runs in the free state. */
  licence?: string;
  transport?: HoloceiveTransport;
  maxObjectBundleBytes?: number;
  /** Fail with PAGE_NOT_ISOLATED instead of running the single-thread engine on a page that is not cross-origin isolated. */
  requireThreads?: boolean;
  /** URL of a folder you host that holds <engine build>/mt/, st/ and basic/ exactly as in the engine files archive of this package
   * version (default: the engine host; or the page's <meta name="holoceive-engine-base" content="...">). Every file is checked against
   * ENDPOINTS.engineFiles. Another origin must answer with Access-Control-Allow-Origin. */
  engineBase?: string;
  /** After an object search has stopped (20 s without the object), search again once the view has clearly changed
   * (the camera moved: cameraToWorld when frames carry it, else the picture). Default false: resume() restarts it. */
  resumeOnMotion?: boolean;
  /** A target that was tracked keeps its last pose for up to this many milliseconds of frames after it is lost (updates with
   * tracking 'tracked', status 'extendedTracked', statusInfo 'unknown'); 'lost' comes when it is still not tracked after that. Default 0 (off). */
  holdMs?: number;
  /** Longest time in seconds an image target or object the engine carries by the device pose (status 'extendedTracked', frames with cameraToWorld)
   * keeps that status after it was last seen: covered, out of view or lost. An object stays held while it is covered or out of view. It is released
   * (one 'limited' update, then 'noPose') after about 2 s when the pose service repeatedly (3 answers in a row) cannot find it while its whole size
   * box projects inside the image, so it should be visible; a later find tracks it again. Default Infinity: no limit, while frames carry
   * cameraToWorld. More than 0: then one 'limited' update and 'noPose'. 0: off, the engine's own rule. */
  holdSeconds?: number;
  groupPartUpdates?: boolean;
  shareDeviceProfile?: boolean;
  cloudKeptTargets?: number;
}

export interface HoloceiveImageTarget {
  id: string;
  image: Uint8Array | ArrayBuffer;
  widthMeters: number;
}

export interface WorldMotionSample {
  timestampNs: number;
  angularVelocity: ArrayLike<number>;
  specificForce: ArrayLike<number>;
  up?: ArrayLike<number>;
}

export interface WorldTrackingUpdate {
  status: 'initializing' | 'tracking' | 'limited' | 'lost';
  frameId: number;
  timestampNs: number;
  sourceTimestampNs: number | null;
  cameraToWorld: Float32Array | null;
}

export interface HoloceiveARFrame {
  rgba?: Uint8Array | Uint8ClampedArray;
  luma?: Uint8Array;
  uv?: Uint8Array;
  width: number; height: number; fx: number; fy: number; cx: number; cy: number;
  frameId: number; timestampNs: number; captureTimeNs?: number;
  rotationDegrees?: 0 | 90 | 180 | 270;
  /** The device pose of this frame when you have one (WebXR: XRView.transform.matrix of the camera's view): OpenGL camera to a
   * right-handed world, column-major. Image targets and objects then stay in the world while out of view (updates with status 'extendedTracked'). */
  cameraToWorld?: Float32Array | number[];
}

export interface HoloceiveARUpdate {
  targetId: string;
  /** The name you gave the target: the id you passed for pictures and objects; a registered target's name when the service sends one, else its id. */
  name: string;
  /** 'tracked': seen in this frame; 'extendedTracked': not seen in this frame, pose carried by the device pose (frames with cameraToWorld)
   * or by holdMs; 'limited': still followed, no reliable pose this frame; 'noPose': not tracked. */
  status: TargetStatus;
  /** 'normal' while tracked; for 'extendedTracked' carried by the device pose: 'outOfView' (its centre is outside the frame) or
   * 'occluded' (in the frame, not seen); 'notObserved' with 'noPose'; otherwise 'unknown'. */
  statusInfo: TargetStatusInfo;
  /** true exactly when status is 'extendedTracked'. */
  held: boolean;
  kind: 'image' | 'object';
  pose: Float32Array | null;
  confidence: number;
  physicalSizeM: Float32Array;
  frameId: number;
  timestampNs: number;
  /** Object carried at half rate (single-thread engine): this frame was not processed, the pose is extrapolated from the last two. */
  predicted?: boolean;
  /** The target was stopped (stopImageTracking / stopObjectTracking): the last update for it. */
  stopped?: boolean;
  metadata?: string;
}

export interface HoloceiveTargetReady { targetId: string; name: string; kind: 'image' | 'object'; physicalSizeM: Float32Array; metadata?: string; }
export interface HoloceiveSearchStopped { objectId: string; name: string; reason: 'timeout' | 'session_refinds_used' | 'not_found_ceiling'; resetsAt?: string; }
export interface HoloceiveCloudCandidate { targetId: string; name: string; }
export interface HoloceiveCloudAmbiguous { collectionId: string; candidates: HoloceiveCloudCandidate[]; }
export interface HoloceiveCloudSearchStopped { collectionId: string; reason: 'timeout'; }

export interface HoloceiveARState {
  draw: 'licensed' | 'pass' | 'watermark' | 'development';
  markCorner: 'bottom-right' | 'bottom-left' | 'top-left' | 'top-right';
  passExpires: number | null;
  search: 'idle' | 'searching' | 'tracked' | 'paused' | 'stopped';
  cloudSearch: 'idle' | 'searching' | 'tracked' | 'paused' | 'stopped';
  lastError: HoloceiveError | null;
  imageReady: boolean;
  objectsReady: number;
  /** 'threaded' on a cross-origin isolated page, otherwise 'single-thread'. */
  engine: 'threaded' | 'single-thread';
  /** Which of the three engines of this build was loaded (its folder on the engine host): 'mt' threads and SIMD, 'st' one thread and SIMD,
   * 'basic' one thread without SIMD, for Safari before 16.4, Chrome before 95 and Firefox before 100. Name it in a support request. */
  engineVariant: 'mt' | 'st' | 'basic' | null;
  /** Single-thread engine only: 'half-rate' while carrying objects costs more than a 30 fps frame (every 2nd frame carried, the others extrapolated). */
  quality: 'full' | 'half-rate';
  /** Set while the single-thread engine runs: what makes the page use a faster one (headers, or a newer browser). */
  engineHint: string | null;
  imageWorker: boolean;
  /** null without a licence. applied false: the page runs in the free state (valid pass required). source: 'page' (the file you passed),
   * 'refreshed' (a file for this engine build fetched from Holoceive in this run) or 'device' (that file, kept on the device). */
  licence: { applied: boolean; source: 'page' | 'device' | 'refreshed' | null } | null;
  intrinsicsSource: 'device-cameras' | 'given' | 'rule-0.77' | null;
  /** Why the licence does not apply, while draw is not 'licensed'; null otherwise. */
  licenceError: HoloceiveError | null;
}

/** All updates of one processed camera frame: every target tracked in it and every state change, with that frame's id. */
export interface HoloceiveARFrameUpdates { frameId: number; timestampNs: number; updates: HoloceiveARUpdate[]; }

/** An image-target / object collection of the account, by id ('all': every image target of the account). */
export class Collection {
  readonly collectionId: string;
  static id(collectionId: string): Collection;
}
/** An image target registered in the dashboard (picture and printed width live there). */
export interface RegisteredImageTarget {
  readonly targetId: string;
  readonly widthMeters: number | null;
  /** The same target printed at another width (metres): tracked with that width, so poses and physicalSizeM are those of the print.
   *  Starting an added target with another width adds it again: its track ends and it is found anew. */
  width(meters: number): RegisteredImageTarget;
}
export class CloudCollection {
  readonly collectionId: string;
  static id(collectionId: string): CloudCollection;
}
export const ImageTarget: { registered(targetId: string): RegisteredImageTarget; id(targetId: string): RegisteredImageTarget };

export class TargetGroup {
  constructor(groupId: string, name?: string);
  readonly groupId: string;
  readonly name: string;
  part(targetId: string, positionM: ArrayLike<number>, rotationXyzw?: ArrayLike<number>): TargetGroup;
}

/** Points the SDK at other service hosts (staging, a local test service): pass the result as the `transport` option. */
export function hostOverrideTransport(keyService: string | null, poseService: string | null, base?: HoloceiveTransport): HoloceiveTransport;

export class HoloceiveAR {
  static initialize(options?: HoloceiveAROptions): Promise<HoloceiveAR>;
  /** Adds targets: ids already tracked are kept as they are (not restarted). A second collection replaces the first collection. */
  startImageTracking(images: Array<HoloceiveImageTarget | RegisteredImageTarget>): Promise<void>;
  startImageTracking(collection: Collection): Promise<void>;
  startImageTracking(group: TargetGroup): Promise<void>;
  setHoldSeconds(targetId: string, seconds: number | null): void;
  startObjectTracking(collection: Collection): Promise<void>;
  /** Checks the started collection's manifest now (also every refreshAfterS, at least 60 s, and when the page becomes visible). */
  refreshTargets(): Promise<void>;
  startImageTracking(targets: Record<string, Record<string, Uint8Array | string>> | Uint8Array, ids: string[]): Promise<void>;
  startObjectTracking(ids: string[]): Promise<void[]>;
  /** Stops all image targets, or the given ones (a collection's members stay stopped until started again). A target that was
   * tracked or limited gets a last 'lost' update with stopped: true. */
  stopImageTracking(ids?: Array<string | RegisteredImageTarget>): Promise<void>;
  stopObjectTracking(ids?: string[]): Promise<void>;
  startCloudImageTracking(collection: CloudCollection): Promise<void>;
  stopCloudImageTracking(): Promise<void>;
  processFrame(frame: HoloceiveARFrame): number;
  startWorldTracking(options?: { motion?: 'device' | 'manual' }): Promise<void>;
  submitMotion(sample: WorldMotionSample): boolean;
  stopWorldTracking(): void;
  on(event: 'world', fn: (u: WorldTrackingUpdate) => void): this;
  worldPose(update: HoloceiveARUpdate, cameraToWorld?: ArrayLike<number>): Float32Array | null;
  on(event: 'tracking', fn: (u: HoloceiveARUpdate) => void): this;
  on(event: 'state', fn: (s: HoloceiveARState) => void): this;
  on(event: 'error', fn: (e: HoloceiveError) => void): this;
  on(event: 'progress', fn: (p: { objectId: string; bytesDone: number; bytesTotal: number }) => void): this;
  /** A target became tracked after searching or lost. */
  on(event: 'found', fn: (u: HoloceiveARUpdate) => void): this;
  /** A target was lost. Not sent when frames stop arriving: updates come only from processed frames. */
  on(event: 'lost', fn: (u: HoloceiveARUpdate) => void): this;
  /** An object search stopped. 'timeout': 20 s without the object: show "point at the object"; resume() or resumeOnMotion searches again.
   * 'session_refinds_used': the object's free re-finds in this run are used; nothing searches it again by itself, startObjectTracking
   * with its id does (a new counted session). 'not_found_ceiling': the account's searches without a find are used until resetsAt
   * (ISO 8601 UTC); new searches wait until then and start again by themselves, re-finds of an object found in this session go on. */
  on(event: 'searchStopped', fn: (e: HoloceiveSearchStopped) => void): this;
  /** Something that does not stop the page: a licence that does not apply (LICENCE_*), once. */
  on(event: 'warning', fn: (e: HoloceiveError) => void): this;
  /** Once per processed frame that has updates. With the image worker, image targets and objects of one camera frame come in two events. */
  on(event: 'frame', fn: (f: HoloceiveARFrameUpdates) => void): this;
  on(event: 'targetReady', fn: (r: HoloceiveTargetReady) => void): this;
  on(event: 'cloudAmbiguous', fn: (a: HoloceiveCloudAmbiguous) => void): this;
  on(event: 'cloudSearchStopped', fn: (e: HoloceiveCloudSearchStopped) => void): this;
  updates(): AsyncIterableIterator<HoloceiveARUpdate>;
  /** Stops object search requests; image tracking goes on for every frame you pass. */
  pause(): void;
  /** Ends pause() and restarts a stopped object search. */
  resume(): void;
  setMarkCorner(corner: HoloceiveARState['markCorner']): void;
  state(): HoloceiveARState;
  close(): Promise<void>;
}
/** Integer BT.601 luma of RGBA pixels (canvas getImageData). */
export function rgbaToLuma(rgba: Uint8ClampedArray | Uint8Array, width: number, height: number, out?: Uint8Array): Uint8Array;
/** The pose of b in a's target space (metres; +X right, +Y down, +Z into the picture), column-major; null when either has no pose.
 * Pass two updates of the same 'frame' event. */
export function relativePose(a: HoloceiveARUpdate | Float32Array, b: HoloceiveARUpdate | Float32Array): Float32Array | null;
export const version: string;
