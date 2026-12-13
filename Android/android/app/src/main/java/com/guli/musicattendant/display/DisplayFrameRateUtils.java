package com.guli.musicattendant.display;

import java.util.ArrayList;
import java.util.List;
import java.util.TreeSet;

/**
 * Pure-Java helper for normalizing three-tier frame rate preferences (30 / 60 / 120)
 * and selecting the best matching physical Display.Mode without Android framework dependencies.
 */
public final class DisplayFrameRateUtils {

    public static final int FPS_LOW = 30;
    public static final int FPS_STANDARD = 60;
    public static final int FPS_HIGH = 120;
    public static final int DEFAULT_FRAME_RATE = FPS_STANDARD;

    private static final float RATE_TOLERANCE_HZ = 1.5f;

    public static final class DisplayModeSpec {
        public final int modeId;
        public final int physicalWidth;
        public final int physicalHeight;
        public final float refreshRate;

        public DisplayModeSpec(int modeId, int physicalWidth, int physicalHeight, float refreshRate) {
            this.modeId = modeId;
            this.physicalWidth = physicalWidth;
            this.physicalHeight = physicalHeight;
            this.refreshRate = refreshRate;
        }
    }

    private DisplayFrameRateUtils() {}

    public static int normalizeFrameRate(double fps) {
        if (!Double.isFinite(fps) || fps <= 0.0) {
            return DEFAULT_FRAME_RATE;
        }
        if (fps < 45.0) {
            return FPS_LOW;
        }
        if (fps < 90.0) {
            return FPS_STANDARD;
        }
        return FPS_HIGH;
    }

    public static int selectPreferredModeId(
        DisplayModeSpec[] modes,
        int currentWidth,
        int currentHeight,
        int targetFps
    ) {
        if (modes == null || modes.length == 0) {
            return 0;
        }

        List<DisplayModeSpec> matching = new ArrayList<>();
        for (DisplayModeSpec mode : modes) {
            if (
                mode != null &&
                mode.physicalWidth == currentWidth &&
                mode.physicalHeight == currentHeight &&
                mode.refreshRate > 0.0f
            ) {
                matching.add(mode);
            }
        }
        if (matching.isEmpty()) {
            return 0;
        }

        int normalizedTarget = normalizeFrameRate(targetFps);
        if (normalizedTarget == FPS_LOW) {
            // 1. Prefer native ~30Hz if display exposes it
            DisplayModeSpec best30 = null;
            for (DisplayModeSpec mode : matching) {
                if (Math.abs(mode.refreshRate - FPS_LOW) <= RATE_TOLERANCE_HZ) {
                    if (
                        best30 == null ||
                        Math.abs(mode.refreshRate - FPS_LOW) < Math.abs(best30.refreshRate - FPS_LOW)
                    ) {
                        best30 = mode;
                    }
                }
            }
            if (best30 != null) {
                return best30.modeId;
            }

            // 2. Otherwise prefer lowest >= 58.5Hz for clean 2:1 frame pacing (avoid 24Hz/48Hz judder)
            DisplayModeSpec best60Plus = null;
            for (DisplayModeSpec mode : matching) {
                if (mode.refreshRate >= FPS_STANDARD - RATE_TOLERANCE_HZ) {
                    if (
                        best60Plus == null ||
                        mode.refreshRate < best60Plus.refreshRate
                    ) {
                        best60Plus = mode;
                    }
                }
            }
            if (best60Plus != null) {
                return best60Plus.modeId;
            }

            // 3. Fallback to lowest >= 28.5Hz, or highest available
            DisplayModeSpec bestAboveFloor = null;
            for (DisplayModeSpec mode : matching) {
                if (mode.refreshRate >= FPS_LOW - RATE_TOLERANCE_HZ) {
                    if (bestAboveFloor == null || mode.refreshRate < bestAboveFloor.refreshRate) {
                        bestAboveFloor = mode;
                    }
                }
            }
            if (bestAboveFloor != null) {
                return bestAboveFloor.modeId;
            }
            return findHighestRefreshRateMode(matching).modeId;
        }

        // For 60Hz or 120Hz: prefer lowest mode >= target - 1.5Hz (closest to target on ties)
        DisplayModeSpec bestCandidate = null;
        for (DisplayModeSpec mode : matching) {
            if (mode.refreshRate >= normalizedTarget - RATE_TOLERANCE_HZ) {
                if (bestCandidate == null) {
                    bestCandidate = mode;
                } else {
                    float candDiff = Math.abs(mode.refreshRate - normalizedTarget);
                    float bestDiff = Math.abs(bestCandidate.refreshRate - normalizedTarget);
                    if (
                        candDiff < bestDiff - 0.001f ||
                        (Math.abs(candDiff - bestDiff) <= 0.001f && mode.refreshRate < bestCandidate.refreshRate)
                    ) {
                        bestCandidate = mode;
                    }
                }
            }
        }
        if (bestCandidate != null) {
            return bestCandidate.modeId;
        }

        // Hardware ceiling is lower than requested tier (e.g. 60Hz/90Hz panel when 120Hz requested)
        return findHighestRefreshRateMode(matching).modeId;
    }

    private static DisplayModeSpec findHighestRefreshRateMode(List<DisplayModeSpec> matching) {
        DisplayModeSpec highest = matching.get(0);
        for (int i = 1; i < matching.size(); i++) {
            DisplayModeSpec mode = matching.get(i);
            if (mode.refreshRate > highest.refreshRate) {
                highest = mode;
            }
        }
        return highest;
    }

    public static float getMaxRefreshRate(
        DisplayModeSpec[] modes,
        int currentWidth,
        int currentHeight,
        float fallbackRefreshRate
    ) {
        float maxRate = 0.0f;
        if (modes != null) {
            for (DisplayModeSpec mode : modes) {
                if (
                    mode != null &&
                    mode.physicalWidth == currentWidth &&
                    mode.physicalHeight == currentHeight &&
                    mode.refreshRate > maxRate
                ) {
                    maxRate = mode.refreshRate;
                }
            }
        }
        if (maxRate > 0.0f) {
            return maxRate;
        }
        return fallbackRefreshRate > 0.0f ? fallbackRefreshRate : (float) FPS_STANDARD;
    }

    public static int[] getSupportedRefreshRates(
        DisplayModeSpec[] modes,
        int currentWidth,
        int currentHeight
    ) {
        TreeSet<Integer> unique = new TreeSet<>();
        if (modes != null) {
            for (DisplayModeSpec mode : modes) {
                if (
                    mode != null &&
                    mode.physicalWidth == currentWidth &&
                    mode.physicalHeight == currentHeight &&
                    mode.refreshRate > 0.0f
                ) {
                    unique.add(Math.round(mode.refreshRate));
                }
            }
        }
        int[] out = new int[unique.size()];
        int idx = 0;
        for (int rate : unique) {
            out[idx++] = rate;
        }
        return out;
    }
}
