package com.guli.musicattendant;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;
import com.guli.musicattendant.display.SafeAreaInsetsUtils;
import com.guli.musicattendant.plugin.LocalMusicPlugin;
import com.guli.musicattendant.plugin.NativeAudioPlugin;

public class MainActivity extends BridgeActivity {

    private static final int LAUNCH_SURFACE_COLOR = 0xFF060A18;

    private int lastSafeTopCssPx = 0;
    private int lastSafeRightCssPx = 0;
    private int lastSafeBottomCssPx = 0;
    private int lastSafeLeftCssPx = 0;
    private boolean hasMeasuredSafeArea = false;
    private WebViewListener safeAreaWebViewListener;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(LocalMusicPlugin.class);
        registerPlugin(NativeAudioPlugin.class);
        super.onCreate(savedInstanceState);
        configureFullscreenEdgeToEdge();
    }

    @Override
    public void onDestroy() {
        if (bridge != null && safeAreaWebViewListener != null) {
            bridge.removeWebViewListener(safeAreaWebViewListener);
            safeAreaWebViewListener = null;
        }
        super.onDestroy();
    }

    private void configureFullscreenEdgeToEdge() {
        EdgeToEdge.enable(
            this,
            SystemBarStyle.dark(Color.TRANSPARENT),
            SystemBarStyle.dark(Color.TRANSPARENT)
        );

        Window window = getWindow();
        if (window == null) {
            return;
        }

        View decorView = window.getDecorView();
        WindowCompat.setDecorFitsSystemWindows(window, false);

        WindowManager.LayoutParams layoutParams = window.getAttributes();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            layoutParams.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS;
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            layoutParams.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        window.setAttributes(layoutParams);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            window.setStatusBarContrastEnforced(false);
            window.setNavigationBarContrastEnforced(false);
        }

        decorView.setPadding(0, 0, 0, 0);
        decorView.setBackgroundColor(LAUNCH_SURFACE_COLOR);

        Bridge currentBridge = this.bridge;
        if (currentBridge != null && currentBridge.getWebView() != null) {
            currentBridge.getWebView().setBackgroundColor(LAUNCH_SURFACE_COLOR);
        }

        ViewCompat.setOnApplyWindowInsetsListener(decorView, (view, insets) -> {
            Insets systemBarsInsets = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
            );
            Insets imeInsets = insets.getInsets(WindowInsetsCompat.Type.ime());

            boolean keyboardOverlaysWebView =
                (window.getAttributes().softInputMode & WindowManager.LayoutParams.SOFT_INPUT_MASK_ADJUST) ==
                WindowManager.LayoutParams.SOFT_INPUT_ADJUST_NOTHING;
            boolean keyboardVisible =
                !keyboardOverlaysWebView && insets.isVisible(WindowInsetsCompat.Type.ime());

            // Keep top/left/right edge-to-edge at 0; only reserve bottom padding for visible IME.
            view.setPadding(0, 0, 0, keyboardVisible ? imeInsets.bottom : 0);

            int resolvedBottomPx = SafeAreaInsetsUtils.resolveBottomSafeAreaPx(
                systemBarsInsets.bottom,
                imeInsets.bottom,
                keyboardVisible
            );

            float density = getResources().getDisplayMetrics().density;
            int topCssPx = SafeAreaInsetsUtils.toCssPixels(systemBarsInsets.top, density);
            int rightCssPx = SafeAreaInsetsUtils.toCssPixels(systemBarsInsets.right, density);
            int bottomCssPx = SafeAreaInsetsUtils.toCssPixels(resolvedBottomPx, density);
            int leftCssPx = SafeAreaInsetsUtils.toCssPixels(systemBarsInsets.left, density);

            if (
                !hasMeasuredSafeArea ||
                topCssPx != lastSafeTopCssPx ||
                rightCssPx != lastSafeRightCssPx ||
                bottomCssPx != lastSafeBottomCssPx ||
                leftCssPx != lastSafeLeftCssPx
            ) {
                lastSafeTopCssPx = topCssPx;
                lastSafeRightCssPx = rightCssPx;
                lastSafeBottomCssPx = bottomCssPx;
                lastSafeLeftCssPx = leftCssPx;
                hasMeasuredSafeArea = true;
                injectSafeAreaCssToWebView();
            }

            WindowInsetsCompat.Builder builder = new WindowInsetsCompat.Builder(insets).setInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout(),
                Insets.of(
                    systemBarsInsets.left,
                    systemBarsInsets.top,
                    systemBarsInsets.right,
                    resolvedBottomPx
                )
            );
            if (keyboardVisible || keyboardOverlaysWebView) {
                builder
                    .setInsets(WindowInsetsCompat.Type.ime(), Insets.NONE)
                    .setVisible(WindowInsetsCompat.Type.ime(), false);
            }
            return builder.build();
        });

        if (currentBridge != null && safeAreaWebViewListener == null) {
            safeAreaWebViewListener = new WebViewListener() {
                @Override
                public void onPageCommitVisible(WebView view, String url) {
                    super.onPageCommitVisible(view, url);
                    if (hasMeasuredSafeArea) {
                        injectSafeAreaCssToWebView();
                    } else {
                        ViewCompat.requestApplyInsets(decorView);
                    }
                }

                @Override
                public void onPageLoaded(WebView webView) {
                    super.onPageLoaded(webView);
                    if (hasMeasuredSafeArea) {
                        injectSafeAreaCssToWebView();
                    } else {
                        ViewCompat.requestApplyInsets(decorView);
                    }
                }
            };
            currentBridge.addWebViewListener(safeAreaWebViewListener);
        }

        ViewCompat.requestApplyInsets(decorView);
    }

    private void injectSafeAreaCssToWebView() {
        if (isDestroyed()) {
            return;
        }
        Bridge currentBridge = this.bridge;
        if (currentBridge == null) {
            return;
        }
        String script = SafeAreaInsetsUtils.buildSafeAreaCssScript(
            lastSafeTopCssPx,
            lastSafeRightCssPx,
            lastSafeBottomCssPx,
            lastSafeLeftCssPx
        );
        currentBridge.executeOnMainThread(() -> {
            if (isDestroyed() || this.bridge == null) {
                return;
            }
            WebView webView = this.bridge.getWebView();
            if (webView != null) {
                webView.evaluateJavascript(script, null);
            }
        });
    }
}

