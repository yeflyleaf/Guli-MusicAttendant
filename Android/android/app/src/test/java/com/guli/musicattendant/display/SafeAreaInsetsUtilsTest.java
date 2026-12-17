package com.guli.musicattendant.display;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

public class SafeAreaInsetsUtilsTest {

    @Test
    public void testToCssPixelsHandlesInvalidAndZeroInputs() {
        assertEquals(0, SafeAreaInsetsUtils.toCssPixels(0, 3.0f));
        assertEquals(0, SafeAreaInsetsUtils.toCssPixels(-24, 3.0f));
        assertEquals(0, SafeAreaInsetsUtils.toCssPixels(96, 0f));
        assertEquals(0, SafeAreaInsetsUtils.toCssPixels(96, -2.0f));
        assertEquals(0, SafeAreaInsetsUtils.toCssPixels(96, Float.NaN));
        assertEquals(0, SafeAreaInsetsUtils.toCssPixels(96, Float.POSITIVE_INFINITY));
    }

    @Test
    public void testToCssPixelsDividesExactAndCeilsFractionalInsets() {
        assertEquals(32, SafeAreaInsetsUtils.toCssPixels(96, 3.0f));
        assertEquals(24, SafeAreaInsetsUtils.toCssPixels(48, 2.0f));
        // 97 / 2.8125 = 34.4888... -> ceil to 35px so content stays clear of system bars
        assertEquals(35, SafeAreaInsetsUtils.toCssPixels(97, 2.8125f));
        assertEquals(1, SafeAreaInsetsUtils.toCssPixels(1, 3.0f));
    }

    @Test
    public void testResolveBottomSafeAreaPxAccountsForImeAndClamping() {
        // Keyboard hidden: full system bottom inset remains
        assertEquals(126, SafeAreaInsetsUtils.resolveBottomSafeAreaPx(126, 0, false));
        assertEquals(126, SafeAreaInsetsUtils.resolveBottomSafeAreaPx(126, 800, false));

        // Docked IME taller than nav bar: 0px remaining bottom inset for page
        assertEquals(0, SafeAreaInsetsUtils.resolveBottomSafeAreaPx(126, 900, true));

        // Floating or shorter IME: only the uncovered portion of nav bar remains
        assertEquals(66, SafeAreaInsetsUtils.resolveBottomSafeAreaPx(126, 60, true));

        // Negative values clamp safely to 0
        assertEquals(0, SafeAreaInsetsUtils.resolveBottomSafeAreaPx(-10, 0, false));
        assertEquals(120, SafeAreaInsetsUtils.resolveBottomSafeAreaPx(120, -40, true));
    }

    @Test
    public void testBuildSafeAreaCssScriptSetsVariablesAndClampsNegatives() {
        String script = SafeAreaInsetsUtils.buildSafeAreaCssScript(38, 12, 24, 8);
        assertTrue(script.contains("s.setProperty('--safe-area-inset-top', '38px');"));
        assertTrue(script.contains("s.setProperty('--safe-area-inset-right', '12px');"));
        assertTrue(script.contains("s.setProperty('--safe-area-inset-bottom', '24px');"));
        assertTrue(script.contains("s.setProperty('--safe-area-inset-left', '8px');"));

        String clamped = SafeAreaInsetsUtils.buildSafeAreaCssScript(-5, -1, 16, -9);
        assertTrue(clamped.contains("s.setProperty('--safe-area-inset-top', '0px');"));
        assertTrue(clamped.contains("s.setProperty('--safe-area-inset-right', '0px');"));
        assertTrue(clamped.contains("s.setProperty('--safe-area-inset-bottom', '16px');"));
        assertTrue(clamped.contains("s.setProperty('--safe-area-inset-left', '0px');"));
    }
}
