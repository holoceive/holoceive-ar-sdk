// Public API of the Holoceive SDK 1.1.1 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

public final class HoloceiveError extends Exception {
    public enum Code {
        PASS_REQUIRED,
        INVALID_KEY,
        KEY_BLOCKED,
        BINDING_MISMATCH,
        UNKNOWN_ENGINE_BUILD,
        TOP_UP_NEEDED,
        DAILY_CAP_REACHED,
        OBJECT_NOT_FOUND,
        OBJECT_NOT_READY,
        OBJECT_BUNDLE_TOO_LARGE,
        DAILY_BUNDLE_CAP,
        TARGET_LIMIT,
        COLLECTION_NOT_FOUND,
        TARGET_NOT_FOUND,
        COLLECTION_LIMIT,
        OFFLINE,
        SERVICE_ERROR,
        ENGINE,
        INVALID_ARGUMENT,
        LICENCE_INVALID,
        LICENCE_EXPIRED,
        LICENCE_NOT_YET_VALID,
        LICENCE_APP_MISMATCH,
        LICENCE_BUILD,
        LICENCE_SDK_VERSION,
        LICENCE_REVOKED,
        OBJECT_NEEDS_COLOUR,
        IMAGE_TARGETS_NOT_IN_RELEASE,
        SEED_TOO_LATE,
        TOO_MANY_OBJECTS;
    }

    public final Code code;
    public final int engineCode;
    public final String serviceError;
    public final String subject;
    private HoloceiveError() { throw new UnsupportedOperationException(); }
}
