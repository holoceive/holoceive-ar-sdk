// Public API of the Holoceive SDK 1.0.0 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

import java.nio.ByteBuffer;

public final class SeedHelper implements AutoCloseable {
    public static final int SEARCHING = 0;
    public static final int ASK_NONE = 0;
    public static final int AGREE = 0;
    public SeedHelper(int recheckEveryMs) { throw new UnsupportedOperationException(); }
    public void observe(long nowMs, int phase, float[] poseColumnMajor, float objectSizeM, float fxPx,
                        float confidence, float sharpness, float exposure) { throw new UnsupportedOperationException(); }
    public int decide(long nowMs, ByteBuffer luma, int width, int height, int stride) { throw new UnsupportedOperationException(); }
    public void reply(long nowMs, boolean found) { throw new UnsupportedOperationException(); }
    public int recheckReply(long nowMs, float[] serverPose, float[] trackerPose, float objectSizeM, float[] angleAndOffset) { throw new UnsupportedOperationException(); }
    public void resume(long nowMs) { throw new UnsupportedOperationException(); }
    public long[] counters() { throw new UnsupportedOperationException(); }
    public double[][] drainDiary() { throw new UnsupportedOperationException(); }
    @Override public void close() { throw new UnsupportedOperationException(); }
}
