// Public API of the Holoceive SDK 1.0.0 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

public class HoloceiveException extends Exception {
    public static final int NULL_SESSION = -1;
    public static final int BAD_ARG = -2;
    public static final int UNKNOWN_IMPL = -3;
    public static final int NOT_INITIALIZED = -4;
    public static final int NO_FRAME = -5;
    public static final int TRACKABLE_NOT_FOUND = -6;
    public static final int VERSION_MISMATCH = -7;
    public static final int SEALED = -8;
    public static final int NOT_IN_PACKAGE = -9;
    public static final int ENGINE_UNAVAILABLE = -10;
    public static final int BAD_STATE = -13;
    public static final int INTERNAL = -99;
    public static final int INVALID_ARGUMENT = -100;
    public static final int LICENSE_FORMAT = -101;
    public static final int LICENSE_SIGNATURE = -102;
    public static final int LICENSE_KEY_UNKNOWN = -103;
    public static final int LICENSE_EXPIRED = -104;
    public static final int LICENSE_NOT_YET_VALID = -105;
    public static final int LICENSE_APP_MISMATCH = -106;
    public static final int LICENSE_SDK_VERSION = -107;
    public static final int LICENSE_PRODUCT = -108;
    public static final int IDENTITY_UNAVAILABLE = -109;
    public static final int ENVIRONMENT = -110;
    public static final int NOT_ACTIVATED = -111;
    public static final int BUNDLE_KEY = -112;
    public static final int LICENSE_BUILD = -113;
    public static final int TARGET_QUOTA = -114;
    public static final int TARGET_NOT_LICENSED = -115;
    public static final int TARGET_UNSIGNED = -116;
    public static final int DEVICE_TOKEN = -117;
    public static final int SESSION_LIMIT = -118;
    public static final int PATH_NOT_PRIVATE = -120;
    public static final int PASS = -121;
    public static final int PASS_REQUIRED = -122;
    public static final String OWNERSHIP_NOTICE = null;
    public final int code;
    public final String reason;
    public HoloceiveException(int code) { throw new UnsupportedOperationException(); }
    public HoloceiveException(int code, String reason) { super(); throw new UnsupportedOperationException(); }
}
