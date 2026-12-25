// Public API of the Holoceive SDK 1.0.1 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

import android.content.Context;
import com.google.ar.core.Config;
import com.google.ar.core.Frame;
import com.google.ar.core.Session;
import java.util.List;
import java.util.function.Consumer;

public final class ArCoreCamera implements AutoCloseable {
    public static final int FORMAT_CURRENT = 0;
    public static final class AppConfig {
        public int formatRule;
        public Config.LightEstimationMode lightEstimation;
        public Config.PlaneFindingMode planeFinding;
        public Config.UpdateMode updateMode;
    }

    public ArCoreCamera(Context context, Session session) { throw new UnsupportedOperationException(); }
    public void configure(AppConfig wants, int screenLongPx, int screenShortPx) { throw new UnsupportedOperationException(); }
    public void setEventSink(Consumer<String> sink) { throw new UnsupportedOperationException(); }
    public void attach(ImageTracker tracker) { throw new UnsupportedOperationException(); }
    public void attach(ObjectTracker tracker) { throw new UnsupportedOperationException(); }
    public void setTrackers(List<?> list) { throw new UnsupportedOperationException(); }
    public void detach(Object tracker) { throw new UnsupportedOperationException(); }
    public void onFrame(Frame frame) { throw new UnsupportedOperationException(); }
    public double[] cameraState(long frameTimestampNs) { throw new UnsupportedOperationException(); }
    public String facts() { throw new UnsupportedOperationException(); }
    public void close() { throw new UnsupportedOperationException(); }
    public void release() { throw new UnsupportedOperationException(); }
}
