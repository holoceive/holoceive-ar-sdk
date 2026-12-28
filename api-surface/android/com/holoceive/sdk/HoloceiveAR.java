// Public API of the Holoceive SDK 1.1.0 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

import android.content.Context;
import java.io.File;
import java.nio.ByteBuffer;
import java.util.List;
import java.util.concurrent.Executor;

public final class HoloceiveAR implements AutoCloseable {
    public enum Kind {
        IMAGE, OBJECT;
    }

    public enum TrackingStatus {
        TRACKED, EXTENDED_TRACKED, LIMITED, NO_POSE;
    }

    public enum TrackingStatusInfo {
        NORMAL, OUT_OF_VIEW, OCCLUDED, NOT_OBSERVED, UNKNOWN;
    }

    public enum Draw {
        LICENSED, PASS, WATERMARK, DEVELOPMENT;
    }

    public enum Search {
        IDLE, SEARCHING, TRACKED, PAUSED, STOPPED;
    }

    public enum Corner {
        BOTTOM_RIGHT, BOTTOM_LEFT, TOP_LEFT, TOP_RIGHT;
    }

    public static final class Options {
        public HoloceiveTransport transport = HoloceiveTransport.DEFAULT;
        public Executor callbackExecutor;
        public long maxObjectBundleBytes = 64L << 20;
        public File dataDir;
        public File cacheDir;
        public double holdSeconds = Double.POSITIVE_INFINITY;
        public boolean resumeOnMotion;
        public boolean groupPartUpdates;
        public int cloudKeptTargets = 8;
        public boolean shareDeviceProfile = true;
        public String bundledPass;
    }

    public static final class Frame {
        public final ByteBuffer y, u, v;
        public final int width, height, yRowStride, uvRowStride, uvPixelStride;
        public final float fx, fy, cx, cy;
        public final long frameId, timestampNs;
        public final float[] cameraToWorld;
        public int rotationDegrees;
        public Frame(ByteBuffer y, ByteBuffer u, ByteBuffer v, int width, int height, int yRowStride, int uvRowStride,
                     int uvPixelStride, float fx, float fy, float cx, float cy, long frameId, long timestampNs,
                     float[] cameraToWorld) { throw new UnsupportedOperationException(); }
        public static Frame fromImage(android.media.Image image, float fx, float fy, float cx, float cy, long frameId,
                                      int rotationDegrees) { throw new UnsupportedOperationException(); }
        public static Frame fromImage(android.media.Image image, float fx, float fy, float cx, float cy, long frameId,
                                      int rotationDegrees, float[] cameraToWorld) { throw new UnsupportedOperationException(); }
        public Frame rotated(int degrees) { throw new UnsupportedOperationException(); }
        public static Frame luma(ByteBuffer y, int width, int height, int rowStride, float fx, float fy, float cx, float cy,
                                 long frameId, long timestampNs) { throw new UnsupportedOperationException(); }
    }

    public static final class SeedReport {
        public final int result, framesBehind, catchupFrames, catchupState, seeds, kept;
        public final long sourceFrameId, sourceTimestampNs;
        public final float seedQuality, trackQuality;
        private SeedReport() { throw new UnsupportedOperationException(); }
    }

    public final class Diagnostics {
        public SeedReport seedReport(String objectId) { throw new UnsupportedOperationException(); }
    }

    public Diagnostics diagnostics() { throw new UnsupportedOperationException(); }
    public static final class TargetGroup {
        public final String id, name;
        public TargetGroup(String id) throws HoloceiveError { throw new UnsupportedOperationException(); }
        public TargetGroup(String id, String name) throws HoloceiveError { throw new UnsupportedOperationException(); }
        public TargetGroup part(String targetId, float x, float y, float z) throws HoloceiveError { throw new UnsupportedOperationException(); }
        public TargetGroup part(String targetId, float[] positionM, float[] rotationXyzw) throws HoloceiveError { throw new UnsupportedOperationException(); }
    }

    public static final class ImageTarget {
        public final String id;
        public final byte[] image;
        public final float widthMeters;
        public final boolean registered;
        public ImageTarget(String id, byte[] image, float widthMeters) { throw new UnsupportedOperationException(); }
        public ImageTarget width(double meters) throws HoloceiveError { throw new UnsupportedOperationException(); }
        public static ImageTarget registered(String targetId) throws HoloceiveError { throw new UnsupportedOperationException(); }
        public static ImageTarget fromFile(String id, File image, float widthMeters) throws HoloceiveError { throw new UnsupportedOperationException(); }
    }

    public static final class CloudCollection {
        public final String collectionId;
        public static CloudCollection id(String collectionId) throws HoloceiveError { throw new UnsupportedOperationException(); }
        private CloudCollection() { throw new UnsupportedOperationException(); }
    }
    public static final class CloudCandidate {
        public final String targetId, name;
        @Override public String toString() { throw new UnsupportedOperationException(); }
        private CloudCandidate() { throw new UnsupportedOperationException(); }
    }
    public static final class CloudAmbiguous {
        public final String collectionId;
        public final List<CloudCandidate> candidates;
        @Override public String toString() { throw new UnsupportedOperationException(); }
        private CloudAmbiguous() { throw new UnsupportedOperationException(); }
    }
    public static final class CloudSearchStopped {
        public final String collectionId, reason;
        @Override public String toString() { throw new UnsupportedOperationException(); }
        private CloudSearchStopped() { throw new UnsupportedOperationException(); }
    }

    public static final class Collection {
        public final String collectionId;
        public static Collection id(String collectionId) throws HoloceiveError { throw new UnsupportedOperationException(); }
        private Collection() { throw new UnsupportedOperationException(); }
    }

    public static final class Update {
        public final String targetId;
        public final String name;
        public final Kind kind;
        public final TrackingStatus status;
        public final TrackingStatusInfo statusInfo;
        public final float[] pose;
        public final boolean held;
        public final float confidence;
        public final float[] physicalSizeM;
        public final long frameId, timestampNs;
        public final String metadata;
        @Override public String toString() { throw new UnsupportedOperationException(); }
        private Update() { throw new UnsupportedOperationException(); }
    }

    public static final class State {
        public final Draw draw;
        public final Corner markCorner;
        public final long passExpiresUnix;
        public final Search search;
        public final Search cloudSearch;
        public final HoloceiveError lastError;
        public final boolean imageReady;
        public final int objectsReady;
        public final HoloceiveError licenceError;
        public boolean licensed() { throw new UnsupportedOperationException(); }
        public boolean watermark() { throw new UnsupportedOperationException(); }
        @Override public String toString() { throw new UnsupportedOperationException(); }
        private State() { throw new UnsupportedOperationException(); }
    }

    public interface Listener {
        default void onTracking(Update update) { throw new UnsupportedOperationException(); }
        default void onState(State state) { throw new UnsupportedOperationException(); }
        default void onError(HoloceiveError error) { throw new UnsupportedOperationException(); }
        default void onObjectProgress(String objectId, long bytesDone, long bytesTotal) { throw new UnsupportedOperationException(); }
        default void onSearchStopped(String reason) { throw new UnsupportedOperationException(); }
        default void onSearchStopped(SearchStopped stopped) { throw new UnsupportedOperationException(); }
        default void onCloudAmbiguous(CloudAmbiguous ambiguous) { throw new UnsupportedOperationException(); }
        default void onCloudSearchStopped(CloudSearchStopped stopped) { throw new UnsupportedOperationException(); }
        default void onTargetReady(TargetReady ready) { throw new UnsupportedOperationException(); }
        default void onFound(Update update) { throw new UnsupportedOperationException(); }
        default void onLost(Update update) { throw new UnsupportedOperationException(); }
    }

    public static final class TargetReady {
        public final String targetId, name;
        public final Kind kind;
        public final float[] physicalSizeM;
        public final String metadata;
        @Override public String toString() { throw new UnsupportedOperationException(); }
        private TargetReady() { throw new UnsupportedOperationException(); }
    }

    public static final class SearchStopped {
        public final String objectId, name, reason;
        public final String resetsAt;
        @Override public String toString() { throw new UnsupportedOperationException(); }
        private SearchStopped() { throw new UnsupportedOperationException(); }
    }

    public static HoloceiveAR initialize(Context context, String key) throws HoloceiveError { throw new UnsupportedOperationException(); }
    public static HoloceiveAR initialize(Context context, String key, String licence) throws HoloceiveError { throw new UnsupportedOperationException(); }
    public static HoloceiveAR initialize(Context context, String key, String licence, Options options) throws HoloceiveError { throw new UnsupportedOperationException(); }
    public HoloceiveAR setListener(Listener l) { throw new UnsupportedOperationException(); }
    public void startImageTracking(File targets, String... targetIds) throws HoloceiveError { throw new UnsupportedOperationException(); }
    public void startObjectTracking(String... objectIds) throws HoloceiveError { throw new UnsupportedOperationException(); }
    public void startCloudImageTracking(CloudCollection collection) throws HoloceiveError { throw new UnsupportedOperationException(); }
    public void stopCloudImageTracking() { throw new UnsupportedOperationException(); }
    public void startImageTracking(Collection collection) throws HoloceiveError { throw new UnsupportedOperationException(); }
    public void startObjectTracking(Collection collection) throws HoloceiveError { throw new UnsupportedOperationException(); }
    public void refreshTargets() { throw new UnsupportedOperationException(); }
    public void setHoldSeconds(String targetId, Double seconds) throws HoloceiveError { throw new UnsupportedOperationException(); }
    public void startImageTracking(TargetGroup group) throws HoloceiveError { throw new UnsupportedOperationException(); }
    public void stopImageTracking() { throw new UnsupportedOperationException(); }
    public void stopImageTracking(String... targetIds) { throw new UnsupportedOperationException(); }
    public void stopObjectTracking() { throw new UnsupportedOperationException(); }
    public void stopObjectTracking(String... objectIds) { throw new UnsupportedOperationException(); }
    public float[] worldPose(Update update) { throw new UnsupportedOperationException(); }
    public static float[] worldPose(Update update, float[] cameraToWorld) { throw new UnsupportedOperationException(); }
    public float[] imageAnchorPose(Update update) { throw new UnsupportedOperationException(); }
    public static float[] imageAnchorPose(Update update, float[] cameraToWorld) { throw new UnsupportedOperationException(); }
    public float[] arCorePose(Update update) { throw new UnsupportedOperationException(); }
    public static float[] arCorePose(Update update, float[] cameraToWorld) { throw new UnsupportedOperationException(); }
    public void pause() { throw new UnsupportedOperationException(); }
    public void resume() { throw new UnsupportedOperationException(); }
    public void setMarkCorner(Corner corner) throws HoloceiveError { throw new UnsupportedOperationException(); }
    public State state() { throw new UnsupportedOperationException(); }
    public void startImageTracking(ImageTarget... targets) throws HoloceiveError { throw new UnsupportedOperationException(); }
    public int processFrame(Frame f) { throw new UnsupportedOperationException(); }
    public List<String> objectIds() { throw new UnsupportedOperationException(); }
    @Override public void close() { throw new UnsupportedOperationException(); }
    private HoloceiveAR() { throw new UnsupportedOperationException(); }
}
