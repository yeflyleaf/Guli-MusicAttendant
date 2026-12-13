package com.guli.musicattendant.display;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;

import com.guli.musicattendant.display.DisplayFrameRateUtils.DisplayModeSpec;
import org.junit.Test;

public class DisplayFrameRateUtilsTest {

    @Test
    public void testNormalizeFrameRateMapsAllInputsToThreeTiers() {
        assertEquals(30, DisplayFrameRateUtils.normalizeFrameRate(30));
        assertEquals(60, DisplayFrameRateUtils.normalizeFrameRate(60));
        assertEquals(120, DisplayFrameRateUtils.normalizeFrameRate(120));

        // Legacy tiers and intermediate values
        assertEquals(30, DisplayFrameRateUtils.normalizeFrameRate(15));
        assertEquals(30, DisplayFrameRateUtils.normalizeFrameRate(44.9));
        assertEquals(60, DisplayFrameRateUtils.normalizeFrameRate(45));
        assertEquals(60, DisplayFrameRateUtils.normalizeFrameRate(89.9));
        assertEquals(120, DisplayFrameRateUtils.normalizeFrameRate(90));
        assertEquals(120, DisplayFrameRateUtils.normalizeFrameRate(144));

        // Invalid inputs fall back to default 60
        assertEquals(60, DisplayFrameRateUtils.normalizeFrameRate(0));
        assertEquals(60, DisplayFrameRateUtils.normalizeFrameRate(-60));
        assertEquals(60, DisplayFrameRateUtils.normalizeFrameRate(Double.NaN));
        assertEquals(60, DisplayFrameRateUtils.normalizeFrameRate(Double.POSITIVE_INFINITY));
    }

    @Test
    public void testSelectPreferredModeIdOn120HzDisplayWithNative30Hz() {
        DisplayModeSpec[] modes = new DisplayModeSpec[] {
            new DisplayModeSpec(1, 1080, 2400, 30.0f),
            new DisplayModeSpec(2, 1080, 2400, 60.0f),
            new DisplayModeSpec(3, 1080, 2400, 120.0f),
        };

        assertEquals(1, DisplayFrameRateUtils.selectPreferredModeId(modes, 1080, 2400, 30));
        assertEquals(2, DisplayFrameRateUtils.selectPreferredModeId(modes, 1080, 2400, 60));
        assertEquals(3, DisplayFrameRateUtils.selectPreferredModeId(modes, 1080, 2400, 120));
    }

    @Test
    public void testSelectPreferredModeIdOnLtpoDisplayAvoids24And48HzFor30Fps() {
        DisplayModeSpec[] modes = new DisplayModeSpec[] {
            new DisplayModeSpec(10, 1440, 3200, 24.0f),
            new DisplayModeSpec(11, 1440, 3200, 48.0f),
            new DisplayModeSpec(12, 1440, 3200, 60.0f),
            new DisplayModeSpec(13, 1440, 3200, 120.0f),
        };

        // 30 FPS should pick 60Hz for clean 2:1 cadence rather than 24Hz or 48Hz
        assertEquals(12, DisplayFrameRateUtils.selectPreferredModeId(modes, 1440, 3200, 30));
        assertEquals(12, DisplayFrameRateUtils.selectPreferredModeId(modes, 1440, 3200, 60));
        assertEquals(13, DisplayFrameRateUtils.selectPreferredModeId(modes, 1440, 3200, 120));
    }

    @Test
    public void testSelectPreferredModeIdOn60Hz90Hz144HzAndFractionalDisplays() {
        // 60Hz-only display
        DisplayModeSpec[] modes60 = new DisplayModeSpec[] {
            new DisplayModeSpec(1, 1080, 1920, 60.0f),
        };
        assertEquals(1, DisplayFrameRateUtils.selectPreferredModeId(modes60, 1080, 1920, 30));
        assertEquals(1, DisplayFrameRateUtils.selectPreferredModeId(modes60, 1080, 1920, 60));
        assertEquals(1, DisplayFrameRateUtils.selectPreferredModeId(modes60, 1080, 1920, 120));

        // 90Hz display (120 FPS degrades to max 90Hz)
        DisplayModeSpec[] modes90 = new DisplayModeSpec[] {
            new DisplayModeSpec(1, 1080, 2400, 60.0f),
            new DisplayModeSpec(2, 1080, 2400, 90.0f),
        };
        assertEquals(1, DisplayFrameRateUtils.selectPreferredModeId(modes90, 1080, 2400, 30));
        assertEquals(1, DisplayFrameRateUtils.selectPreferredModeId(modes90, 1080, 2400, 60));
        assertEquals(2, DisplayFrameRateUtils.selectPreferredModeId(modes90, 1080, 2400, 120));

        // 144Hz display (120 FPS prefers 120Hz instead of 144Hz)
        DisplayModeSpec[] modes144 = new DisplayModeSpec[] {
            new DisplayModeSpec(1, 1080, 2400, 60.0f),
            new DisplayModeSpec(2, 1080, 2400, 120.0f),
            new DisplayModeSpec(3, 1080, 2400, 144.0f),
        };
        assertEquals(2, DisplayFrameRateUtils.selectPreferredModeId(modes144, 1080, 2400, 120));

        // Fractional NTSC refresh rates (59.94Hz, 119.88Hz)
        DisplayModeSpec[] modesNtsc = new DisplayModeSpec[] {
            new DisplayModeSpec(5, 1080, 2400, 59.94f),
            new DisplayModeSpec(6, 1080, 2400, 119.88f),
        };
        assertEquals(5, DisplayFrameRateUtils.selectPreferredModeId(modesNtsc, 1080, 2400, 60));
        assertEquals(6, DisplayFrameRateUtils.selectPreferredModeId(modesNtsc, 1080, 2400, 120));
    }

    @Test
    public void testRespectsResolutionAndHandlesEmptyModes() {
        DisplayModeSpec[] multiRes = new DisplayModeSpec[] {
            new DisplayModeSpec(1, 720, 1600, 120.0f),
            new DisplayModeSpec(2, 1080, 2400, 60.0f),
            new DisplayModeSpec(3, 1080, 2400, 90.0f),
        };

        assertEquals(3, DisplayFrameRateUtils.selectPreferredModeId(multiRes, 1080, 2400, 120));
        assertEquals(90.0f, DisplayFrameRateUtils.getMaxRefreshRate(multiRes, 1080, 2400, 60.0f), 0.01f);
        assertArrayEquals(new int[] { 60, 90 }, DisplayFrameRateUtils.getSupportedRefreshRates(multiRes, 1080, 2400));

        assertEquals(0, DisplayFrameRateUtils.selectPreferredModeId(null, 1080, 2400, 60));
        assertEquals(0, DisplayFrameRateUtils.selectPreferredModeId(new DisplayModeSpec[0], 1080, 2400, 60));
        assertEquals(60.0f, DisplayFrameRateUtils.getMaxRefreshRate(null, 1080, 2400, 0.0f), 0.01f);
    }
}
