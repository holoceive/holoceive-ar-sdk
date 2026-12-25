// Public API of the Holoceive SDK 1.0.1 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

public final class PresentationParams {
    public static final int EVIDENCE_UNKNOWN = 0;
    public static final int STATUS_TRACKED_ONLY = 0;
    public int measuredStatusMask, measuredEvidenceMask, groupId;
    public float confirmMs, fadeInMs, staticHoldMs, staticFadeMs, movingHoldMs, movingFadeMs, drawAlphaMin;
    public PresentationParams() { throw new UnsupportedOperationException(); }
    public static int evidenceMask(int... evidence) { throw new UnsupportedOperationException(); }
}
