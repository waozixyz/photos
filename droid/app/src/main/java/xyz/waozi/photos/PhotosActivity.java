package xyz.waozi.photos;

import android.app.NativeActivity;
import android.content.res.Configuration;
import android.graphics.Insets;
import android.graphics.Rect;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.util.DisplayMetrics;
import android.util.Log;
import android.view.DisplayCutout;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewTreeObserver;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.view.inputmethod.InputMethodManager;
import android.widget.EditText;

import java.nio.charset.StandardCharsets;

/**
 * The native surface activity: edge-to-edge under the system bars, with the
 * window insets, IME state, display density, soft-keyboard text and
 * lifecycle mirrored into the Kryon host through JNI. Extend this class and
 * add your own native methods for application services.
 */
public class PhotosActivity extends NativeActivity {
    static {
        System.loadLibrary("main");
    }

    private static final String TAG = "PhotosActivity";
    // Read by the periodic backup job: staging waits while the UI is shown.
    static volatile boolean visible;

    // [system bars, IME, cutouts] mirrored in native.
    private final int[] cachedInsets = new int[9];
    private boolean activityPaused = false;
    private boolean windowFocused = true;
    private boolean firstFrameReady = false;
    private long startupStarted;
    private int lastDeleteRepeatCount = -1;
    private EditText inputEditor;
    private boolean applyingInput;
    private long inputTarget;
    private long inputRevision;
    private DeviceGallery gallery;
    volatile byte[] nativeViewerName = new byte[0];
    volatile int backupCryptoStatus;
    volatile int cjkGlyphWidth;
    public void onTypefaceChecked(int result) { if (BuildConfig.DEBUG) cjkGlyphWidth = result; }
    public void onBackupCryptoChecked(int result) { if (BuildConfig.DEBUG) backupCryptoStatus = result; }
    public void onGalleryRenderedName(byte[] name) { if (BuildConfig.DEBUG) nativeViewerName = name; }

    public byte[] galleryState() { return gallery == null ? new byte[]{123, 125} : gallery.state(); }
    public void galleryAction(String request) { if (gallery != null) gallery.action(request); }
    native byte[] nativeReadBackupIdentity(byte[] recovery, byte[] password);
    static native byte[] nativeStageBackupOriginal(Object guard, byte[] identity, int descriptor, long size, byte[] directory);
    public boolean backupStageCurrent() { return gallery != null && gallery.backupStageCurrent(); }
    static native int nativeBackupCandidate(int access, int type, boolean selected, boolean pending, boolean trashed, long size, long id);
    static native int nativeRetainBackupConfirmation(boolean confirmed, long oldSize, long size, long oldModified, long modified, long oldGeneration, long generation);
    // Pinned ThinkPad upload: Ziran/DaochiClient sign and seal; Java only moves bytes.
    static native byte[] nativeBackupNewDevice();
    static native int nativeBackupNode(byte[] identity, byte[] node);
    static native byte[] nativeBackupLogin(byte[] identity, byte[] client, byte[] challenge);
    static native byte[] nativeBackupRegistration(byte[] identity, byte[] seed, byte[] client, long now);
    static native byte[] nativeBackupHeader(byte[] identity, byte[] seed, int method, byte[] path, byte[] digest, long expires);
    static native byte[] nativeBackupPreview(byte[] identity, byte[] jpeg);
    static native byte[] nativeBackupRequest(byte[] identity, byte[] client, long since, byte[] name, byte[] mime, boolean video,
        long taken, long width, long height, byte[] staged, byte[] previewId, byte[] previewBlob);
    static native long nativeBackupConfirmed(byte[] response, long since);
    public void restoreBackup(byte[] password) { if (gallery != null) gallery.restoreBackup(password); else java.util.Arrays.fill(password, (byte)0); }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, android.content.Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == DeviceLock.REQUEST && gallery != null) gallery.authenticationResult(resultCode);
        if (requestCode == DeviceBackup.REQUEST && gallery != null) gallery.backupResult(resultCode, data);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode == 301 && gallery != null) gallery.permissionResult();
    }

    private native void nativeSetInsets(int left, int top, int right, int bottom, int imeBottom,
        int cutoutLeft, int cutoutTop, int cutoutRight, int cutoutBottom);
    private native void nativeSetDeviceDensity(float density);
    private native void nativeSetSystemDark(int dark);
    private native void nativeSetOrientation(int orientation);
    private native void nativeTextInputCommit(int codepoint);
    private native void nativeTextInputBackspace();
    private native void nativeTextInputEnter();
    private native int nativeSyncLifecycleState(boolean paused, boolean windowFocused);
    private native void nativeInvalidateGraphicsResources();
    // The Kryon registrar also binds the document callbacks. Photos' recovery
    // picker continues to use the dedicated DeviceBackup route.
    private native void nativeImportSelectedFile(int request, String path);
    private native void nativeImportCancelled(int request);
    private native void nativeTextInputState(long target, long revision, byte[] value, int cursor, int anchor);

    private EditText inputEditor() {
        if (inputEditor != null) return inputEditor;
        inputEditor = new EditText(this) {
            @Override protected void onSelectionChanged(int start, int end) {
                super.onSelectionChanged(start, end);
                publishInput();
            }
        };
        inputEditor.setAlpha(0);
        inputEditor.setSaveEnabled(false);
        inputEditor.setPadding(0, 0, 0, 0);
        inputEditor.setBackgroundColor(android.graphics.Color.TRANSPARENT);
        inputEditor.setFocusableInTouchMode(true);
        inputEditor.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        inputEditor.addTextChangedListener(new TextWatcher() {
            public void beforeTextChanged(CharSequence value, int start, int count, int after) {}
            public void onTextChanged(CharSequence value, int start, int before, int count) {}
            public void afterTextChanged(Editable value) { publishInput(); }
        });
        inputEditor.setOnEditorActionListener((view, action, event) -> {
            nativeTextInputEnter();
            return true;
        });
        addContentView(inputEditor, new ViewGroup.LayoutParams(1, 1));
        return inputEditor;
    }

    private void publishInput() {
        if (applyingInput || inputEditor == null || inputTarget == 0) return;
        String text = inputEditor.getText().toString();
        int start = Math.max(0, inputEditor.getSelectionStart());
        int end = Math.max(0, inputEditor.getSelectionEnd());
        nativeTextInputState(inputTarget, ++inputRevision, text.getBytes(StandardCharsets.UTF_8),
            text.substring(0, end).getBytes(StandardCharsets.UTF_8).length,
            text.substring(0, start).getBytes(StandardCharsets.UTF_8).length);
    }

    private static int utf16Offset(String text, int bytes) {
        int at = 0;
        int used = 0;
        while (at < text.length() && used < bytes) {
            int next = at + Character.charCount(text.codePointAt(at));
            int size = text.substring(at, next).getBytes(StandardCharsets.UTF_8).length;
            if (used + size > bytes) break;
            used += size;
            at = next;
        }
        return at;
    }

    public void setTextInputState(long target, long revision, byte[] value, int cursor, int anchor,
                                  boolean secure, boolean numeric, boolean multiline) {
        runOnUiThread(() -> {
            if (isFinishing() || isDestroyed() || (inputTarget == target && revision < inputRevision)) return;
            EditText editor = inputEditor();
            applyingInput = true;
            try {
                int type = numeric ? InputType.TYPE_CLASS_NUMBER : InputType.TYPE_CLASS_TEXT;
                if (secure) type |= numeric ? InputType.TYPE_NUMBER_VARIATION_PASSWORD : InputType.TYPE_TEXT_VARIATION_PASSWORD;
                if (multiline) type |= InputType.TYPE_TEXT_FLAG_MULTI_LINE;
                if (editor.getInputType() != type) editor.setInputType(type);
                inputTarget = target;
                inputRevision = revision;
                String text = new String(value, StandardCharsets.UTF_8);
                if (!editor.getText().toString().equals(text)) editor.setText(text);
                editor.setSelection(utf16Offset(text, anchor), utf16Offset(text, cursor));
            } finally {
                applyingInput = false;
            }
        });
    }

    public void onNativeFirstFrame() {
        runOnUiThread(() -> {
            if (firstFrameReady || isFinishing() || isDestroyed()) {
                return;
            }
            firstFrameReady = true;
            reportFullyDrawn();
            Log.i(TAG, "First native frame ready in "
                + (SystemClock.elapsedRealtime() - startupStarted) + " ms");
        });
    }

    public void setSoftKeyboardVisible(final boolean visible) {
        runOnUiThread(() -> {
            InputMethodManager imm =
                (InputMethodManager)getSystemService(INPUT_METHOD_SERVICE);
            if (isFinishing() || isDestroyed()) return;
            EditText editor = visible ? inputEditor() : inputEditor;
            if (editor == null) return;
            if (visible) {
                editor.requestFocus();
                if (imm != null) imm.showSoftInput(editor, InputMethodManager.SHOW_IMPLICIT);
            } else {
                if (imm != null) imm.hideSoftInputFromWindow(editor.getWindowToken(), 0);
                clearInputEditor();
            }
        });
    }

    private void clearInputEditor() {
        if (inputEditor == null) return;
        inputTarget = 0;
        inputRevision = 0;
        inputEditor.getText().clear();
        inputEditor.clearFocus();
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        if (inputEditor != null && inputEditor.hasFocus() && inputTarget != 0) {
            return super.dispatchKeyEvent(event);
        }
        if (event != null && event.getAction() == KeyEvent.ACTION_DOWN) {
            int keyCode = event.getKeyCode();
            if (keyCode == KeyEvent.KEYCODE_DEL) {
                int repeatCount = event.getRepeatCount();
                int deleteCount = lastDeleteRepeatCount < 0
                    ? 1
                    : Math.max(1, repeatCount - lastDeleteRepeatCount);
                lastDeleteRepeatCount = repeatCount;
                for (int i = 0; i < deleteCount; i++) {
                    nativeTextInputBackspace();
                }
            } else if (keyCode == KeyEvent.KEYCODE_ENTER ||
                       keyCode == KeyEvent.KEYCODE_NUMPAD_ENTER) {
                lastDeleteRepeatCount = -1;
                nativeTextInputEnter();
            } else {
                lastDeleteRepeatCount = -1;
                int unicode = event.getUnicodeChar();
                if (unicode >= 32) {
                    nativeTextInputCommit(unicode);
                }
            }
        } else if (event != null && event.getAction() == KeyEvent.ACTION_UP) {
            if (event.getKeyCode() == KeyEvent.KEYCODE_DEL) {
                lastDeleteRepeatCount = -1;
            }
        } else if (event != null && event.getAction() == KeyEvent.ACTION_MULTIPLE &&
                   event.getCharacters() != null) {
            lastDeleteRepeatCount = -1;
            String chars = event.getCharacters();
            for (int i = 0; i < chars.length();) {
                int codepoint = chars.codePointAt(i);
                if (codepoint >= 32) {
                    nativeTextInputCommit(codepoint);
                }
                i += Character.charCount(codepoint);
            }
        }
        return super.dispatchKeyEvent(event);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        startupStarted = SystemClock.elapsedRealtime();
        // Only window attribute calls run before the decor view exists.
        configureWindowFlags();
        FontAsset.prepare(this);
        super.onCreate(savedInstanceState);
        gallery = new DeviceGallery(this);
        configureSystemBars();

        synchronized (cachedInsets) {
            for (int i = 0; i < cachedInsets.length; i++) {
                cachedInsets[i] = 0;
            }
        }
        setupInsetsListener();
        pushDeviceConfiguration();
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        nativeInvalidateGraphicsResources();
        configureWindowFlags();
        configureSystemBars();
        pushDeviceConfiguration();
        requestInsetRefresh();
    }

    // Window flags and cutout mode need no decor view; set them before the
    // activity attaches so the first frame is already edge-to-edge.
    private void configureWindowFlags() {
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION);
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS);
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams attrs = getWindow().getAttributes();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                attrs.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS;
            } else {
                attrs.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            }
            getWindow().setAttributes(attrs);
        }
    }

    private void configureSystemBars() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.hide(WindowInsets.Type.statusBars());
                controller.show(WindowInsets.Type.navigationBars());
            }
        } else {
            int flags = getWindow().getDecorView().getSystemUiVisibility();
            flags |= View.SYSTEM_UI_FLAG_LAYOUT_STABLE;
            flags |= View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
            flags |= View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN;
            getWindow().getDecorView().setSystemUiVisibility(flags);
        }
    }

    private void pushDeviceConfiguration() {
        Configuration config = getResources().getConfiguration();
        int nightMask = config.uiMode & Configuration.UI_MODE_NIGHT_MASK;
        int dark = nightMask == Configuration.UI_MODE_NIGHT_YES ? 1 : 0;
        int orientation = 0;
        if (config.orientation == Configuration.ORIENTATION_PORTRAIT) {
            orientation = 1;
        } else if (config.orientation == Configuration.ORIENTATION_LANDSCAPE) {
            orientation = 2;
        }
        nativeSetSystemDark(dark);
        nativeSetOrientation(orientation);
    }

    private void requestInsetRefresh() {
        final View decorView = getWindow().getDecorView();
        decorView.post(() -> decorView.requestApplyInsets());
    }

    private void setupInsetsListener() {
        final View decorView = getWindow().getDecorView();
        decorView.setOnApplyWindowInsetsListener((v, insets) -> {
            updateInsets(insets);
            return insets;
        });
        // Startup safety net: catches frame sizing on the initial layout pass.
        decorView.getViewTreeObserver().addOnGlobalLayoutListener(
            new ViewTreeObserver.OnGlobalLayoutListener() {
                @Override
                public void onGlobalLayout() {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        WindowInsets insets = decorView.getRootWindowInsets();
                        if (insets != null) {
                            updateInsets(insets);
                        }
                    }
                    decorView.getViewTreeObserver().removeOnGlobalLayoutListener(this);
                }
            });
        decorView.post(() -> decorView.requestApplyInsets());
    }

    private void updateInsets(WindowInsets insets) {
        if (insets == null) return;

        try {
            int systemLeft = 0;
            int systemTop = 0;
            int systemRight = 0;
            int systemBottom = 0;
            int imeBottom = 0;
            int cLeft = 0, cTop = 0, cRight = 0, cBottom = 0;

            // This activity owns a single edge-to-edge native surface. Java
            // reports the system bar insets; native applies them against the
            // real GL surface through Kryon's viewport policies.
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                Insets systemBars =
                    insets.getInsetsIgnoringVisibility(WindowInsets.Type.systemBars());
                Insets ime = insets.getInsets(WindowInsets.Type.ime());
                systemLeft = systemBars.left;
                systemTop = systemBars.top;
                systemRight = systemBars.right;
                systemBottom = systemBars.bottom;
                imeBottom = ime.bottom;
            } else {
                systemLeft = insets.getSystemWindowInsetLeft();
                systemTop = insets.getSystemWindowInsetTop();
                systemRight = insets.getSystemWindowInsetRight();
                systemBottom = insets.getSystemWindowInsetBottom();
                imeBottom = inferImeBottom(systemBottom);
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                DisplayCutout cutout = insets.getDisplayCutout();
                if (cutout != null) {
                    cLeft = cutout.getSafeInsetLeft();
                    cTop = cutout.getSafeInsetTop();
                    cRight = cutout.getSafeInsetRight();
                    cBottom = cutout.getSafeInsetBottom();
                }
            }

            synchronized (cachedInsets) {
                cachedInsets[0] = systemLeft;
                cachedInsets[1] = systemTop;
                cachedInsets[2] = systemRight;
                cachedInsets[3] = systemBottom;
                cachedInsets[4] = imeBottom;
                cachedInsets[5] = cLeft;
                cachedInsets[6] = cTop;
                cachedInsets[7] = cRight;
                cachedInsets[8] = cBottom;
            }

            nativeSetInsets(systemLeft, systemTop, systemRight, systemBottom, imeBottom,
                cLeft, cTop, cRight, cBottom);

            DisplayMetrics metrics = new DisplayMetrics();
            getWindowManager().getDefaultDisplay().getMetrics(metrics);
            nativeSetDeviceDensity(metrics.density);
        } catch (Exception e) {
            Log.e(TAG, "Error structuralizing window layout properties: " + e.getMessage());
        }
    }

    private int inferImeBottom(int navBar) {
        View decorView = getWindow().getDecorView();
        Rect visible = new Rect();
        decorView.getWindowVisibleDisplayFrame(visible);
        int rootHeight = decorView.getRootView().getHeight();
        int hiddenBottom = rootHeight - visible.bottom;

        if (hiddenBottom <= navBar) return 0;
        return hiddenBottom;
    }

    private void syncLifecycleState() {
        nativeSyncLifecycleState(activityPaused, windowFocused);
    }

    @Override
    protected void onPause() {
        visible = false;
        activityPaused = true;
        syncLifecycleState();
        if (gallery != null) gallery.pause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        visible = true;
        if (gallery != null) gallery.resume();
        activityPaused = false;
        configureSystemBars();
        nativeInvalidateGraphicsResources();
        requestInsetRefresh();
        syncLifecycleState();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        windowFocused = hasFocus;
        if (hasFocus) {
            configureSystemBars();
            requestInsetRefresh();
        }
        syncLifecycleState();
    }

    @Override
    protected void onDestroy() {
        clearInputEditor();
        if (gallery != null) gallery.close();
        super.onDestroy();
    }
}
