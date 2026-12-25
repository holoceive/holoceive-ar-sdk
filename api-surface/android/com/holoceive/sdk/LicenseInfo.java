// Public API of the Holoceive SDK 1.0.1 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

public final class LicenseInfo {
    public static final int TIER_NONE = 0;
    public static final int TIER_EVALUATION = 1;
    public static final int TIER_COMMERCIAL = 2;
    public static final int PRODUCT_IMAGE = 1;
    public static final int PRODUCT_OBJECT = 2;
    public static final int PRODUCT_WORLD = 4;
    public static final int PRODUCT_OBJECT_GOODS = 8;
    public static final int PRODUCT_OBJECT_INDUSTRIAL = 16;
    public static final int ENVIRONMENT_COMPROMISED = 1;
    public final int tier;
    public final int products;
    public final boolean watermarkRequired;
    public final long expiresUnix;
    public final int environment;
    public final int bundleKeys;
    public final String licenseId;
    public final String licensee;
    public final String appIdentity;
    public boolean isEvaluation() { throw new UnsupportedOperationException(); }
    public boolean has(int product) { throw new UnsupportedOperationException(); }
    @Override
    public String toString() { throw new UnsupportedOperationException(); }
    private LicenseInfo() { throw new UnsupportedOperationException(); }
}
