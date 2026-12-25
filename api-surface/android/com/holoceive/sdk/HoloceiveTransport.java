// Public API of the Holoceive SDK 1.0.1 for Android (com.holoceive:holoceive-sdk), generated from the AAR's sources:
// public types and members with their signatures and doc comments; bodies are stubs.
package com.holoceive.sdk;

import java.io.IOException;
import java.util.Map;

public interface HoloceiveTransport {
    Response send(Request request) throws IOException;
    interface Progress {
        void onProgress(long bytesDone, long bytesTotal);
    }

    final class Request {
        public final String method;
        public final String url;
        public final Map<String, String> headers;
        public final byte[] body;
        public final long maxResponseBytes;
        public final Progress progress;
        public Request(String method, String url, Map<String, String> headers, byte[] body, long maxResponseBytes,
                       Progress progress) { throw new UnsupportedOperationException(); }
    }

    final class Response {
        public final int status;
        public final Map<String, String> headers;
        public final byte[] body;
        public Response(int status, Map<String, String> headers, byte[] body) { throw new UnsupportedOperationException(); }
        public String header(String name) { throw new UnsupportedOperationException(); }
        public String text() { throw new UnsupportedOperationException(); }
    }

    final class TooLarge extends IOException {
        public final long limit;
        public TooLarge(long limit) { super("response larger than " + limit + " bytes"); throw new UnsupportedOperationException(); }
    }

    static HoloceiveTransport withHosts(HoloceiveTransport base, String keyService, String poseService) { throw new UnsupportedOperationException(); }
    HoloceiveTransport DEFAULT = null;
}
