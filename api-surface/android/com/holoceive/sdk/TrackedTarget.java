// Public API of the Holoceive SDK 1.0.1 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

public final class TrackedTarget {
    public static final int NO_POSE = 0;
    public static final int LIMITED = 1;
    public static final int TRACKED = 2;
    public static final int EXTENDED_TRACKED = 3;
    public final String id;
    public final int status;
    public final float[] pose;
    public final float[] sizeM;
    public final float confidence;
    public final long timestampNs;
    public boolean isTracked() { throw new UnsupportedOperationException(); }
    private TrackedTarget() { throw new UnsupportedOperationException(); }
}
