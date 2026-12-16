// Public API of the Holoceive SDK 1.0.0 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

import android.content.Context;

public final class Holoceive {
    public static String version() { throw new UnsupportedOperationException(); }
    public static LicenseInfo activate(String licenseText) throws HoloceiveException { throw new UnsupportedOperationException(); }
    public static LicenseInfo activate(Context context, String licenseText) throws HoloceiveException { throw new UnsupportedOperationException(); }
    public static LicenseInfo licenseInfo() { throw new UnsupportedOperationException(); }
    public interface PassFetcher {
        String fetch() throws Exception;
    }

    public static int setPass(Context context, String passText) { throw new UnsupportedOperationException(); }
    public static int setRevocation(String answerText) { throw new UnsupportedOperationException(); }
    public static int setMarkCorner(int corner) { throw new UnsupportedOperationException(); }
    public static LicenseState licenseState() { throw new UnsupportedOperationException(); }
    public static void setArView(android.view.View view) { throw new UnsupportedOperationException(); }
    public static int reportMarkVisibility(long nowMs, boolean arViewVisible, boolean markVisible) { throw new UnsupportedOperationException(); }
    public static void showMark(Context context) { throw new UnsupportedOperationException(); }
    public static void renewPassIfDue(final Context context, final PassFetcher fetcher) { throw new UnsupportedOperationException(); }
    public static String errorMessage(int code) { throw new UnsupportedOperationException(); }
    private Holoceive() { throw new UnsupportedOperationException(); }
}
