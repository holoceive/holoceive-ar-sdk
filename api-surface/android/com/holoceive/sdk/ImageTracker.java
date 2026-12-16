// Public API of the Holoceive SDK 1.0.0 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

import java.nio.ByteBuffer;

public final class ImageTracker implements AutoCloseable {
    public static final int ORIENTATION_IDENTITY = 0;
    public static final int ORIENTATION_PORTRAIT = 1;
    public static final int ORIENTATION_PORTRAIT_UPSIDE_DOWN = 2;
    public static final int ORIENTATION_LANDSCAPE_LEFT = 3;
    public static final int ORIENTATION_LANDSCAPE_RIGHT = 4;
    public static ImageTracker create(String bundleRoot, String[] targetIds, boolean liveCamera) throws HoloceiveException { throw new UnsupportedOperationException(); }
    public static String mountEncryptedTargets(String hcskbPath) throws HoloceiveException { throw new UnsupportedOperationException(); }
    public int setActiveTargets(java.util.List<String> ids) { throw new UnsupportedOperationException(); }
    public int addTarget(String bundleRoot, String targetId) { throw new UnsupportedOperationException(); }
    public int removeTarget(String targetId) { throw new UnsupportedOperationException(); }
    public void setDisplayOrientation(int orientation) throws HoloceiveException { throw new UnsupportedOperationException(); }
    public int processFrame(ByteBuffer y, int width, int height, int rowStride, float fx, float fy, float cx,
                            float cy, long frameId, long timestampNs, float[] cameraToWorld) { throw new UnsupportedOperationException(); }
    public TrackedTarget[] targets() { throw new UnsupportedOperationException(); }
    public float[] targetDisplay(String targetId, long displayTimestampNs) { throw new UnsupportedOperationException(); }
    public long[] targetDisplayFrame(String targetId) { throw new UnsupportedOperationException(); }
    public PresentationFrame presentation(long displayTimestampNs) { throw new UnsupportedOperationException(); }
    public int setPresentationParams(String targetId, PresentationParams params) { throw new UnsupportedOperationException(); }
    public PresentationParams presentationParams(String targetId) { throw new UnsupportedOperationException(); }
    public SearchStats searchStats() { throw new UnsupportedOperationException(); }
    public static int setSearchThreadPriority(boolean raised) { throw new UnsupportedOperationException(); }
    public FocusTarget focusTarget() { throw new UnsupportedOperationException(); }
    public int setFocusTargetMode(boolean on) { throw new UnsupportedOperationException(); }
    public int setFocusTargetPick(String targetId) { throw new UnsupportedOperationException(); }
    @Override
    public void close() { throw new UnsupportedOperationException(); }
    private ImageTracker() { throw new UnsupportedOperationException(); }
}
