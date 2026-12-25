// Public API of the Holoceive SDK 1.0.1 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

public final class LicenseState {
    public static final int LICENSED = 0;
    public static final int PASS = 1;
    public static final int WATERMARK = 2;
    public static final int DEVELOPMENT = 3;
    public static final int BOTTOM_RIGHT = 0;
    public static final int BOTTOM_LEFT = 1;
    public static final int TOP_LEFT = 2;
    public static final int TOP_RIGHT = 3;
    public final int state;
    public final int markCorner;
    public final int passError;
    public final long passIssuedUnix;
    public final long passExpiresUnix;
    public final long renewAfterUnix;
    public final long arVisibleMs;
    public final long markVisibleMs;
    public boolean renewalDue(long nowUnix) { throw new UnsupportedOperationException(); }
    private LicenseState() { throw new UnsupportedOperationException(); }
}
