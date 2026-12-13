package com.guli.musicattendant.display;

import android.app.Activity;
import android.os.Build;
import android.view.Display;
import android.view.Window;
import android.view.WindowManager;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.guli.musicattendant.display.DisplayFrameRateUtils.DisplayModeSpec;

/**
 * Applies preferred display refresh rate modes on the Activity Window and reports hardware
 * refresh rate capabilities back to the Capacitor web layer.
 */
public final class DisplayFrameRateController {

    private DisplayFrameRateController() {}

    @NonNull
    public static JSObject applyPreferredFrameRate(@Nullable Activity activity, int requestedFps) {
        int normalizedFps = DisplayFrameRateUtils.normalizeFrameRate(requestedFps);
        Display display = resolveDisplay(activity);
        if (activity == null || display == null) {
            return emptyInfoObject(normalizedFps);
        }

        Display.Mode currentMode = display.getMode();
        Display.Mode[] supportedModes = display.getSupportedModes();
        DisplayModeSpec[] specs = toSpecs(supportedModes);
        int currentWidth = currentMode != null ? currentMode.getPhysicalWidth() : 0;
        int currentHeight = currentMode != null ? currentMode.getPhysicalHeight() : 0;
        float currentRefreshRate = currentMode != null ? currentMode.getRefreshRate() : display.getRefreshRate();

        int selectedModeId = DisplayFrameRateUtils.selectPreferredModeId(
            specs,
            currentWidth,
            currentHeight,
            normalizedFps
        );
        float maxRefreshRate = DisplayFrameRateUtils.getMaxRefreshRate(
            specs,
            currentWidth,
            currentHeight,
            currentRefreshRate
        );
        int[] supportedRates = DisplayFrameRateUtils.getSupportedRefreshRates(
            specs,
            currentWidth,
            currentHeight
        );

        float appliedRefreshRate = currentRefreshRate;
        Window window = activity.getWindow();
        if (window != null) {
            WindowManager.LayoutParams lp = window.getAttributes();
            if (selectedModeId != 0) {
                if (lp.preferredDisplayModeId != selectedModeId) {
                    lp.preferredDisplayModeId = selectedModeId;
                    window.setAttributes(lp);
                }
                for (DisplayModeSpec spec : specs) {
                    if (spec.modeId == selectedModeId) {
                        appliedRefreshRate = spec.refreshRate;
                        break;
                    }
                }
            } else {
                float fallbackRate = Math.min(normalizedFps, maxRefreshRate);
                if (setLegacyPreferredRefreshRate(lp, fallbackRate)) {
                    window.setAttributes(lp);
                }
                appliedRefreshRate = fallbackRate;
            }
        }

        return buildInfoObject(normalizedFps, appliedRefreshRate, maxRefreshRate, supportedRates);
    }

    @NonNull
    public static JSObject getDisplayFrameRateInfo(@Nullable Activity activity) {
        Display display = resolveDisplay(activity);
        if (display == null) {
            return emptyInfoObject(null);
        }

        Display.Mode currentMode = display.getMode();
        Display.Mode[] supportedModes = display.getSupportedModes();
        DisplayModeSpec[] specs = toSpecs(supportedModes);
        int currentWidth = currentMode != null ? currentMode.getPhysicalWidth() : 0;
        int currentHeight = currentMode != null ? currentMode.getPhysicalHeight() : 0;
        float currentRefreshRate = currentMode != null ? currentMode.getRefreshRate() : display.getRefreshRate();

        float maxRefreshRate = DisplayFrameRateUtils.getMaxRefreshRate(
            specs,
            currentWidth,
            currentHeight,
            currentRefreshRate
        );
        int[] supportedRates = DisplayFrameRateUtils.getSupportedRefreshRates(
            specs,
            currentWidth,
            currentHeight
        );

        return buildInfoObject(null, currentRefreshRate, maxRefreshRate, supportedRates);
    }

    @NonNull
    public static JSObject emptyInfoObject(@Nullable Integer requestedFps) {
        return buildInfoObject(requestedFps, 0.0f, 0.0f, new int[0]);
    }

    @NonNull
    private static JSObject buildInfoObject(
        @Nullable Integer requestedFps,
        float appliedRefreshRate,
        float maxRefreshRate,
        @NonNull int[] supportedRates
    ) {
        JSObject out = new JSObject();
        if (requestedFps != null) {
            out.put("requestedFps", requestedFps);
        }
        out.put("appliedRefreshRate", appliedRefreshRate);
        out.put("maxRefreshRate", maxRefreshRate);
        JSArray ratesArr = new JSArray();
        for (int rate : supportedRates) {
            ratesArr.put(rate);
        }
        out.put("supportedRefreshRates", ratesArr);
        return out;
    }

    @NonNull
    private static DisplayModeSpec[] toSpecs(@Nullable Display.Mode[] modes) {
        if (modes == null || modes.length == 0) {
            return new DisplayModeSpec[0];
        }
        DisplayModeSpec[] specs = new DisplayModeSpec[modes.length];
        for (int i = 0; i < modes.length; i++) {
            Display.Mode mode = modes[i];
            specs[i] = new DisplayModeSpec(
                mode.getModeId(),
                mode.getPhysicalWidth(),
                mode.getPhysicalHeight(),
                mode.getRefreshRate()
            );
        }
        return specs;
    }

    @Nullable
    private static Display resolveDisplay(@Nullable Activity activity) {
        if (activity == null) {
            return null;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            return activity.getDisplay();
        }
        return getDefaultDisplayLegacy(activity);
    }

    @SuppressWarnings("deprecation")
    @Nullable
    private static Display getDefaultDisplayLegacy(@NonNull Activity activity) {
        WindowManager wm = activity.getWindowManager();
        return wm != null ? wm.getDefaultDisplay() : null;
    }

    @SuppressWarnings("deprecation")
    private static boolean setLegacyPreferredRefreshRate(
        @NonNull WindowManager.LayoutParams lp,
        float refreshRate
    ) {
        if (Math.abs(lp.preferredRefreshRate - refreshRate) > 0.05f) {
            lp.preferredRefreshRate = refreshRate;
            return true;
        }
        return false;
    }
}
