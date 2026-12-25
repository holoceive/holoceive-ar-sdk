// Public API of the Holoceive SDK 1.0.1 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

public final class FocusTarget {
    public static final int KIND_NONE = 0;
    public static final int PICK_NONE = 0;
    public final String targetId;
    public final int version, kind, pick, candidates;
    public final boolean tracked;
    public final long frameId, timestampNs;
    public final float[] pose = null;
    public final float[] sizeM = null;
    public final float focusDistanceM, centreDistanceM, nearestM, farthestM;
    public final float[] point = null;
    public final float[] regionPx = null;
    public final float speedPxPerS, sharpness;
    public final int sampleCount;
    private FocusTarget() { throw new UnsupportedOperationException(); }
}
