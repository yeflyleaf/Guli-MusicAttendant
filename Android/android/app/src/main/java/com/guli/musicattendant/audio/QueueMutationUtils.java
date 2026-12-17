package com.guli.musicattendant.audio;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import java.util.List;

/**
 * Pure-Java queue index resolution and seamless preservation guards shared with
 * NativeAudioPlugin so queue reorder logic can be unit-tested without MediaController.
 */
public final class QueueMutationUtils {

    private QueueMutationUtils() {}

    /**
     * Resolves the target index of the currently active track inside the reordered mediaId list.
     */
    public static int resolveTargetIndex(
        @NonNull List<String> mediaIds,
        int requestedIndex,
        @Nullable String expectedMediaId
    ) {
        if (mediaIds.isEmpty()) {
            return -1;
        }
        if (expectedMediaId != null && !expectedMediaId.isEmpty()) {
            if (
                requestedIndex >= 0 &&
                requestedIndex < mediaIds.size() &&
                expectedMediaId.equals(mediaIds.get(requestedIndex))
            ) {
                return requestedIndex;
            }
            for (int i = 0; i < mediaIds.size(); i++) {
                if (expectedMediaId.equals(mediaIds.get(i))) {
                    return i;
                }
            }
        }
        return Math.max(0, Math.min(requestedIndex, mediaIds.size() - 1));
    }

    /**
     * Returns true when the native player already holds the target active item in a non-idle state,
     * allowing neighbors before and after it to be mutated without re-preparing or pausing audio.
     */
    public static boolean canPreserveActiveItem(
        @Nullable String activeMediaId,
        int activeIndex,
        int currentCount,
        int playbackState,
        int idleState,
        @Nullable String targetMediaId,
        int targetIndex,
        int newCount
    ) {
        if (activeMediaId == null || activeMediaId.isEmpty() || targetMediaId == null) {
            return false;
        }
        if (!activeMediaId.equals(targetMediaId)) {
            return false;
        }
        if (activeIndex < 0 || activeIndex >= currentCount) {
            return false;
        }
        if (targetIndex < 0 || targetIndex >= newCount) {
            return false;
        }
        return playbackState != idleState;
    }
}
