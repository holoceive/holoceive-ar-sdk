// Public API of the Holoceive SDK 1.0.1 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

public final class SearchStats {
    public static final int BINS = 8;
    public final int version;
    public final long submitted, refusedPending, refusedInflight, started, completed, unreadReplaced;
    public final long delivered, tooOld, noHit, shapeMismatch, futureSource;
    public final float latencyLastMs, latencyMaxMs, wakeLastMs, wakeMaxMs;
    public final int[] latencyHist = null;
    public final long lastJobId, lastJobFrame, lastPublishFrame;
    public final int maxAgeFrames;
    public final int threadPriorityMode, threadPriorityBefore, threadPriorityNow, threadPriorityResult;
    private SearchStats() { throw new UnsupportedOperationException(); }
}
