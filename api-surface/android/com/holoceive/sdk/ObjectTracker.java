// Public API of the Holoceive SDK 1.0.1 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

import java.nio.ByteBuffer;

public final class ObjectTracker implements AutoCloseable {
    public void useStaticWorldTracking() throws HoloceiveException { throw new UnsupportedOperationException(); }
    public void useMovingTracking() throws HoloceiveException { throw new UnsupportedOperationException(); }
    public static ObjectTracker createMoving(String targetsRoot, String targetId, String preset) throws HoloceiveException { throw new UnsupportedOperationException(); }
    public enum SeedResult {
        SEEDED, KEPT, STALE;
    }

    public SeedResult seedFromFrame(String targetId, long frameId, long timestampNs, float[] meshToSensor)
            throws HoloceiveException { throw new UnsupportedOperationException(); }
    public void setSeedHistory(int frames, int catchupSteps, long maxBytes) throws HoloceiveException { throw new UnsupportedOperationException(); }
    public long[] seedHistoryKept() throws HoloceiveException { throw new UnsupportedOperationException(); }
    public byte[] occluderMesh(String targetId) throws HoloceiveException { throw new UnsupportedOperationException(); }
    public static final class Edges {
        public final float[] segments;
        public final int silhouetteFloats;
        private Edges() { throw new UnsupportedOperationException(); }
    }

    public Edges edges(String targetId, float[] pose, float fx, float fy, float cx, float cy) throws HoloceiveException { throw new UnsupportedOperationException(); }
    public float[] focus(String targetId, float[] pose, float fx, float fy, float cx, float cy) throws HoloceiveException { throw new UnsupportedOperationException(); }
    public static ObjectTracker createStatic(String targetsRoot, String targetId, String preset) throws HoloceiveException { throw new UnsupportedOperationException(); }
    public void setDisplayOrientation(int orientation) throws HoloceiveException { throw new UnsupportedOperationException(); }
    public int processFrame(ByteBuffer y, ByteBuffer u, ByteBuffer v, int width, int height, int yRowStride,
                            int uvRowStride, int uvPixelStride, float fx, float fy, float cx, float cy, long frameId,
                            long timestampNs, float[] cameraToWorld) { throw new UnsupportedOperationException(); }
    public TrackedTarget[] targets() { throw new UnsupportedOperationException(); }
    public FocusTarget focusTarget() { throw new UnsupportedOperationException(); }
    public int setFocusTargetMode(boolean on) { throw new UnsupportedOperationException(); }
    public int setFocusTargetPick(String targetId) { throw new UnsupportedOperationException(); }
    @Override
    public void close() { throw new UnsupportedOperationException(); }
    private ObjectTracker() { throw new UnsupportedOperationException(); }
}
