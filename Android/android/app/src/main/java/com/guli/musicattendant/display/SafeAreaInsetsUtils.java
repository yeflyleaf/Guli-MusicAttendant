package com.guli.musicattendant.display;

import java.util.Locale;

/**
 * Pure-Java helpers for converting Android window/cutout insets into CSS safe-area pixels
 * and generating deterministic JavaScript updates without Android framework dependencies.
 */
public final class SafeAreaInsetsUtils {

    private SafeAreaInsetsUtils() {}

    /**
     * Converts a physical pixel inset into whole CSS pixels, rounding up so fixed overlays
     * padded by CSS safe-area variables never clip underneath system bars on fractional densities.
     */
    public static int toCssPixels(int insetPx, float density) {
        if (insetPx <= 0 || density <= 0f || Float.isNaN(density) || Float.isInfinite(density)) {
            return 0;
        }
        return (int) Math.ceil(insetPx / density);
    }

    /**
     * Computes the remaining bottom safe area in physical pixels when an IME may be visible.
     * A docked IME covers the navigation bar, whereas a floating IME leaves the nav bar inset intact.
     */
    public static int resolveBottomSafeAreaPx(
        int systemBottomPx,
        int imeBottomPx,
        boolean keyboardVisible
    ) {
        int safeSystemBottom = Math.max(0, systemBottomPx);
        if (keyboardVisible) {
            return Math.max(0, safeSystemBottom - Math.max(0, imeBottomPx));
        }
        return safeSystemBottom;
    }

    /**
     * Builds the JavaScript snippet that writes the four `--safe-area-inset-*` CSS variables
     * onto `document.documentElement.style`.
     */
    public static String buildSafeAreaCssScript(
        int topCssPx,
        int rightCssPx,
        int bottomCssPx,
        int leftCssPx
    ) {
        int safeTop = Math.max(0, topCssPx);
        int safeRight = Math.max(0, rightCssPx);
        int safeBottom = Math.max(0, bottomCssPx);
        int safeLeft = Math.max(0, leftCssPx);

        return String.format(
            Locale.US,
            "try {"
                + "var s = document.documentElement.style;"
                + "s.setProperty('--safe-area-inset-top', '%dpx');"
                + "s.setProperty('--safe-area-inset-right', '%dpx');"
                + "s.setProperty('--safe-area-inset-bottom', '%dpx');"
                + "s.setProperty('--safe-area-inset-left', '%dpx');"
                + "} catch (e) {}",
            safeTop,
            safeRight,
            safeBottom,
            safeLeft
        );
    }
}
