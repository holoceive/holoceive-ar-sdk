// Public API of @holoceive/sdk/three 1.1.1: the package's typings (holoceive_three.d.ts) as published;
// The local web.js import represents the package root.

import type { FrameIntrinsics, HoloceiveAR, HoloceiveARFrame, HoloceiveARUpdate, EstimateIntrinsicsOptions } from './web.js';
export { estimateIntrinsics } from './web.js';

export interface ViewSize { width: number; height: number; }
/** cover: the frame fills the view and is cropped (CSS object-fit: cover); contain: the whole frame is shown. Default cover. */
export type Fit = 'cover' | 'contain';
export interface ProjectionOptions { fit?: Fit; near?: number; far?: number; }

/** 'print': +X right, +Y up (top edge of the picture), +Z out of the picture toward the viewer (default for image targets).
 * 'sdk': the SDK's own target frame, +X right, +Y down, +Z into the picture; an object's model frame as uploaded (default for objects). */
export type TargetSpace = 'print' | 'sdk';
/** meters (default); 'width' / 'height': 1 = the target's width / height; a number: metres per content unit. */
export type ContentUnits = 'meters' | 'width' | 'height' | number;
export interface PoseOptions { space?: TargetSpace; units?: ContentUnits; }

export interface Matrix4Like { fromArray(array: ArrayLike<number>): unknown; copy?(m: Matrix4Like): Matrix4Like; invert?(): unknown; }
export interface CameraLike { projectionMatrix: Matrix4Like; projectionMatrixInverse?: Matrix4Like & { copy(m: Matrix4Like): { invert(): unknown } }; }
export interface Object3DLike { matrix: Matrix4Like; matrixAutoUpdate: boolean; matrixWorldNeedsUpdate: boolean; visible: boolean; }

/** The frame's intrinsics in pixels of the view, after the frame is fitted into it. */
export function viewIntrinsics(K: FrameIntrinsics, view: ViewSize, options?: ProjectionOptions): FrameIntrinsics & { scale: number };
/** OpenGL projection (column-major) of a camera at the origin looking down -Z, for a view showing the frame with that fit. */
export function projectionMatrix(K: FrameIntrinsics, view: ViewSize, options?: ProjectionOptions): Float32Array;
/** Sets a THREE.PerspectiveCamera's projectionMatrix (and its inverse). Keep the camera at the origin, unrotated. */
export function setProjection(camera: CameraLike, K: FrameIntrinsics, view: ViewSize, options?: ProjectionOptions): Float32Array;
/** Content (in the chosen space and units) to the OpenGL camera, column-major; null when the update has no pose. */
export function poseMatrix(update: HoloceiveARUpdate | Float32Array, options?: PoseOptions): Float32Array | null;
/** b's content to a's content in metres (each in its default or the given space): place b relative to a. Pass two updates of the same 'frame' event. */
export function relativePose(a: HoloceiveARUpdate | Float32Array, b: HoloceiveARUpdate | Float32Array, options?: { space?: TargetSpace }): Float32Array | null;
/** Sets object3D.matrix from the update and shows it, also while the status is 'extendedTracked' (options.hideWhenExtended hides it
 * then); hides it on 'noPose'; keeps the last pose on 'limited' (options.hideWhenLimited hides it). Parent the object to the scene
 * (identity), not to the camera. */
export function applyPose(object3D: Object3DLike, update: HoloceiveARUpdate, options?: PoseOptions & { hideWhenLimited?: boolean; hideWhenExtended?: boolean }): boolean;
/** Where a content point lands in view pixels. */
export function projectPoint(K: FrameIntrinsics, view: ViewSize, update: HoloceiveARUpdate, point: [number, number, number], options?: PoseOptions & ProjectionOptions): [number, number];

export interface CameraLoopOptions {
  /** Frames are scaled so that their long side is at most this (default 640). */
  maxLongSide?: number;
  intrinsics?: EstimateIntrinsicsOptions & { width?: number; height?: number };
  /** Stop frames and pause() while the page is hidden; open the camera again and resume() when it is visible. Default true. */
  pauseWhenHidden?: boolean;
  /** Release the camera while hidden (only a camera the loop opened). Default true. */
  releaseCameraWhenHidden?: boolean;
  /** Open the back camera when the video has no stream (default true). */
  openCamera?: boolean;
  facingMode?: string;
  video?: MediaTrackConstraints;
  cameraToWorld?: (frame: HoloceiveARFrame) => Float32Array | number[] | null;
  onFrame?: (frame: HoloceiveARFrame, K: FrameIntrinsics) => void;
  onError?: (e: unknown) => void;
}
export interface CameraLoop {
  readonly ready: Promise<void>;
  readonly running: boolean;
  readonly intrinsics: FrameIntrinsics | null;
  readonly frameId: number;
  stop(): void;
}
/** Reads the video's frames (requestVideoFrameCallback, else requestAnimationFrame) and passes each to ar.processFrame. */
export function createCameraLoop(video: HTMLVideoElement, ar: HoloceiveAR, options?: CameraLoopOptions): CameraLoop;
