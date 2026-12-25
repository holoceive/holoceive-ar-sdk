package com.example.holoceive.quickstart;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.media.Image;
import android.opengl.GLES11Ext;
import android.opengl.GLES20;
import android.opengl.GLSurfaceView;
import android.opengl.Matrix;
import android.os.Bundle;
import android.util.Log;
import android.view.Surface;

import com.google.ar.core.ArCoreApk;
import com.google.ar.core.CameraIntrinsics;
import com.google.ar.core.Coordinates2d;
import com.google.ar.core.Frame;
import com.google.ar.core.Session;
import com.google.ar.core.TrackingState;
import com.google.ar.core.exceptions.NotYetAvailableException;
import com.holoceive.sdk.HoloceiveAR;
import com.holoceive.sdk.HoloceiveError;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import javax.microedition.khronos.egl.EGLConfig;
import javax.microedition.khronos.opengles.GL10;

public final class ImageSampleActivity extends Activity implements GLSurfaceView.Renderer {
    private GLSurfaceView view;
    private Session session;
    private HoloceiveAR ar;
    private boolean installRequested;
    private int sensorOrientation = 90;
    private int texture, program, cubeProgram;
    private long frameNumber, lastFrameTime;
    private final FloatBuffer quad = floats(-1, -1, 1, -1, -1, 1, 1, 1), uv = floats(0, 0, 0, 0, 0, 0, 0, 0);
    private final FloatBuffer cube = cube();
    private final Map<String, float[]> placed = new ConcurrentHashMap<>();
    private final Map<String, String> shown = new ConcurrentHashMap<>();

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        view = new GLSurfaceView(this);
        view.setEGLContextClientVersion(2);
        view.setRenderer(this);
        view.setRenderMode(GLSurfaceView.RENDERMODE_CONTINUOUSLY);
        setContentView(view);
        try {
            startTracking();
        } catch (HoloceiveError e) {
            Log.e("holoceive", e.code + ": " + e.getMessage());
        }
    }

    private void startTracking() throws HoloceiveError {
        ar = HoloceiveAR.initialize(this, BuildConfig.HOLOCEIVE_KEY);
        ar.setListener(new HoloceiveAR.Listener() {
            @Override public void onTracking(HoloceiveAR.Update u) {
                if (u.kind != HoloceiveAR.Kind.IMAGE) return;
                float[] world = u.status == HoloceiveAR.TrackingStatus.TRACKED || u.status == HoloceiveAR.TrackingStatus.EXTENDED_TRACKED ? ar.worldPose(u) : null;
                if (world != null) placed.put(u.targetId, world);
                else placed.remove(u.targetId);
                String line = u.status + " " + u.statusInfo;
                if (!line.equals(shown.put(u.targetId, line))) Log.i("holoceive", u.name + " " + line);
            }
            @Override public void onError(HoloceiveError e) { Log.w("holoceive", e.code + ": " + e.getMessage()); }
        });
        if (!BuildConfig.HOLOCEIVE_IMAGE_TARGET_ID.isEmpty()) {
            ar.startImageTracking(HoloceiveAR.ImageTarget.registered(BuildConfig.HOLOCEIVE_IMAGE_TARGET_ID));
        } else if (!BuildConfig.HOLOCEIVE_COLLECTION_ID.isEmpty()) {
            ar.startImageTracking(HoloceiveAR.Collection.id(BuildConfig.HOLOCEIVE_COLLECTION_ID));
        } else {
            byte[] picture = asset("holoceive_sample.png");
            if (picture != null) ar.startImageTracking(new HoloceiveAR.ImageTarget("holoceive_sample", picture, 0.2f));
        }
    }

    private byte[] asset(String name) {
        try (InputStream in = getAssets().open(name)) {
            ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            byte[] chunk = new byte[16384];
            for (int n; (n = in.read(chunk)) > 0; ) bytes.write(chunk, 0, n);
            return bytes.toByteArray();
        } catch (IOException e) {
            Log.w("holoceive", "assets/" + name + ": " + e.getMessage() + " (copy the sample picture there or set holoceive.imageTargetId)");
            return null;
        }
    }

    private void track(Frame frame) {
        if (frame.getTimestamp() == lastFrameTime) return;
        lastFrameTime = frame.getTimestamp();
        CameraIntrinsics k = frame.getCamera().getImageIntrinsics();
        float[] cameraToWorld = frame.getCamera().getTrackingState() == TrackingState.TRACKING ? new float[16] : null;
        if (cameraToWorld != null) frame.getCamera().getPose().toMatrix(cameraToWorld, 0);
        try (Image image = frame.acquireCameraImage()) {
            int rotation = (sensorOrientation - 90 * getWindowManager().getDefaultDisplay().getRotation() + 360) % 360;
            ar.processFrame(HoloceiveAR.Frame.fromImage(image, k.getFocalLength()[0], k.getFocalLength()[1],
                    k.getPrincipalPoint()[0], k.getPrincipalPoint()[1], ++frameNumber, rotation, cameraToWorld));
        } catch (NotYetAvailableException e) {
            Log.d("holoceive", "no camera image yet");
        }
    }

    @Override protected void onResume() {
        super.onResume();
        if (checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.CAMERA}, 1);
            return;
        }
        try {
            if (session == null) {
                if (ArCoreApk.getInstance().requestInstall(this, !installRequested) == ArCoreApk.InstallStatus.INSTALL_REQUESTED) {
                    installRequested = true;
                    return;
                }
                session = new Session(this);
                CameraManager cameras = getSystemService(CameraManager.class);
                Integer o = cameras.getCameraCharacteristics(session.getCameraConfig().getCameraId()).get(CameraCharacteristics.SENSOR_ORIENTATION);
                if (o != null) sensorOrientation = o;
            }
            session.resume();
        } catch (Exception e) {
            Log.e("holoceive", "ARCore: " + e);
            session = null;
            return;
        }
        view.onResume();
    }

    @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        if (results.length == 0 || results[0] != PackageManager.PERMISSION_GRANTED) finish();
    }

    @Override protected void onPause() {
        super.onPause();
        view.onPause();
        if (session != null) session.pause();
    }

    @Override protected void onDestroy() {
        if (ar != null) ar.close();
        if (session != null) session.close();
        super.onDestroy();
    }

    @Override public void onSurfaceCreated(GL10 gl, EGLConfig config) {
        int[] t = new int[1];
        GLES20.glGenTextures(1, t, 0);
        texture = t[0];
        GLES20.glBindTexture(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, texture);
        GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_MIN_FILTER, GLES20.GL_LINEAR);
        GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_MAG_FILTER, GLES20.GL_LINEAR);
        program = GLES20.glCreateProgram();
        GLES20.glAttachShader(program, shader(GLES20.GL_VERTEX_SHADER,
                "attribute vec4 p; attribute vec2 t; varying vec2 v; void main() { gl_Position = p; v = t; }"));
        GLES20.glAttachShader(program, shader(GLES20.GL_FRAGMENT_SHADER,
                "#extension GL_OES_EGL_image_external : require\nprecision mediump float; varying vec2 v; uniform samplerExternalOES s; void main() { gl_FragColor = texture2D(s, v); }"));
        GLES20.glLinkProgram(program);
        cubeProgram = GLES20.glCreateProgram();
        GLES20.glAttachShader(cubeProgram, shader(GLES20.GL_VERTEX_SHADER,
                "uniform mat4 m; attribute vec4 p; varying vec3 c; void main() { gl_Position = m * p; c = p.xyz + 0.5; }"));
        GLES20.glAttachShader(cubeProgram, shader(GLES20.GL_FRAGMENT_SHADER,
                "precision mediump float; varying vec3 c; void main() { gl_FragColor = vec4(c, 1.0); }"));
        GLES20.glLinkProgram(cubeProgram);
    }

    @Override public void onSurfaceChanged(GL10 gl, int width, int height) {
        GLES20.glViewport(0, 0, width, height);
        if (session != null) session.setDisplayGeometry(getWindowManager().getDefaultDisplay().getRotation(), width, height);
    }

    @Override public void onDrawFrame(GL10 gl) {
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT);
        if (session == null) return;
        try {
            session.setCameraTextureName(texture);
            Frame frame = session.update();
            if (frame.hasDisplayGeometryChanged())
                frame.transformCoordinates2d(Coordinates2d.OPENGL_NORMALIZED_DEVICE_COORDINATES, quad, Coordinates2d.TEXTURE_NORMALIZED, uv);
            if (frame.getTimestamp() == 0) return;
            drawBackground();
            if (ar != null) track(frame);
            drawCubes(frame);
        } catch (Exception e) {
            Log.w("holoceive", "ARCore frame: " + e);
        }
    }

    private void drawBackground() {
        GLES20.glUseProgram(program);
        GLES20.glBindTexture(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, texture);
        int p = GLES20.glGetAttribLocation(program, "p"), t = GLES20.glGetAttribLocation(program, "t");
        quad.position(0);
        uv.position(0);
        GLES20.glVertexAttribPointer(p, 2, GLES20.GL_FLOAT, false, 0, quad);
        GLES20.glVertexAttribPointer(t, 2, GLES20.GL_FLOAT, false, 0, uv);
        GLES20.glEnableVertexAttribArray(p);
        GLES20.glEnableVertexAttribArray(t);
        GLES20.glDrawArrays(GLES20.GL_TRIANGLE_STRIP, 0, 4);
    }

    private void drawCubes(Frame frame) {
        if (placed.isEmpty() || frame.getCamera().getTrackingState() != TrackingState.TRACKING) return;
        float[] proj = new float[16], view = new float[16], vp = new float[16], model = new float[16], mvp = new float[16];
        frame.getCamera().getProjectionMatrix(proj, 0, 0.05f, 100f);
        frame.getCamera().getViewMatrix(view, 0);
        Matrix.multiplyMM(vp, 0, proj, 0, view, 0);
        GLES20.glEnable(GLES20.GL_DEPTH_TEST);
        GLES20.glClear(GLES20.GL_DEPTH_BUFFER_BIT);
        GLES20.glUseProgram(cubeProgram);
        int p = GLES20.glGetAttribLocation(cubeProgram, "p");
        cube.position(0);
        GLES20.glVertexAttribPointer(p, 3, GLES20.GL_FLOAT, false, 0, cube);
        GLES20.glEnableVertexAttribArray(p);
        for (float[] world : placed.values()) {
            Matrix.translateM(model, 0, world, 0, 0, 0, -0.025f);
            Matrix.scaleM(model, 0, 0.05f, 0.05f, 0.05f);
            Matrix.multiplyMM(mvp, 0, vp, 0, model, 0);
            GLES20.glUniformMatrix4fv(GLES20.glGetUniformLocation(cubeProgram, "m"), 1, false, mvp, 0);
            GLES20.glDrawArrays(GLES20.GL_TRIANGLES, 0, 36);
        }
        GLES20.glDisable(GLES20.GL_DEPTH_TEST);
    }

    private static FloatBuffer cube() {
        int[][] faces = {{0, 1, 3, 2}, {4, 6, 7, 5}, {0, 4, 5, 1}, {2, 3, 7, 6}, {0, 2, 6, 4}, {1, 5, 7, 3}};
        float[] v = new float[36 * 3];
        int o = 0;
        for (int[] f : faces)
            for (int i : new int[]{f[0], f[1], f[2], f[0], f[2], f[3]}) {
                v[o++] = (i & 1) != 0 ? 0.5f : -0.5f;
                v[o++] = (i & 2) != 0 ? 0.5f : -0.5f;
                v[o++] = (i & 4) != 0 ? 0.5f : -0.5f;
            }
        return floats(v);
    }

    private static int shader(int type, String source) {
        int s = GLES20.glCreateShader(type);
        GLES20.glShaderSource(s, source);
        GLES20.glCompileShader(s);
        return s;
    }

    private static FloatBuffer floats(float... v) {
        FloatBuffer b = ByteBuffer.allocateDirect(v.length * 4).order(ByteOrder.nativeOrder()).asFloatBuffer();
        b.put(v).position(0);
        return b;
    }
}
