// Public API of the Holoceive SDK 1.0.0 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

public final class PresentationFrame {
    public static final int HIDE = 0;
    public static final int REASON_NO_POSE = 0;
    public static final int DISPLAY_FRAME = 0;
    public static final long DISPLAY_DRAW_AHEAD = -1;
    public static final int PAIR_NONE = 0;
    public static final long REPEAT_WINDOW_NS = 40_000_000L;
    public static final int FLAG_MOVING = 0;
    public static final int MASK_NONE = 0;
    public static final int DEPTH_GRID_MAX = 0;
    public final int version, displaySource, pairing, targetsDropped;
    public final long frameId, captureTimestampNs, displayTimestampNs;
    public final Mask mask;
    public final Optics optics;
    public final Target[] targets;
    public static final class Mask {
        public final boolean present;
        public final int kind, sensorWidth, sensorHeight, width, height, sensorLeft, sensorTop, sensorRight, sensorBottom,
                viewWidth, viewHeight, threshold, depthGridWidth, depthGridHeight;
        public final long frameId, timestampNs;
        public final float handDepthM;
        public final float[] sensorToView = null;
        public final float[] depthGrid;
        private Mask() { throw new UnsupportedOperationException(); }
    }

    public static final class Optics {
        public final boolean present;
        public final int focusSource, baseSource, measured, tracked, afOnTarget;
        public final long frameId;
        public final float focusDistanceM, baseSigmaPx, cameraFocalPx, sigmaPx;
        private Optics() { throw new UnsupportedOperationException(); }
    }

    public static final class Target {
        public final String id;
        public final int kind, visibility, reason, ruleCase, trackingStatus, evidence, flags, occluderId, occluderKind;
        public final float alpha, confidence, lostMs, seenMs;
        public final long poseFrameId, poseTimestampNs;
        public final float[] cameraFromTarget = null;
        public final float[] worldFromTarget = null;
        public final float[] physicalSizeM = null;
        public final float[] occluderSizeM = null;
        public boolean drawn() { throw new UnsupportedOperationException(); }
        private Target() { throw new UnsupportedOperationException(); }
    }

    private PresentationFrame() { throw new UnsupportedOperationException(); }
}
