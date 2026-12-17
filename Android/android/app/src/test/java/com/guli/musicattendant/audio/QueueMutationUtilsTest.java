package com.guli.musicattendant.audio;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import java.util.Arrays;
import java.util.Collections;
import org.junit.Test;

public class QueueMutationUtilsTest {

    @Test
    public void testResolveTargetIndexPrefersMatchingExpectedMediaId() {
        assertEquals(
            1,
            QueueMutationUtils.resolveTargetIndex(Arrays.asList("10", "20", "30"), 1, "20")
        );
        // Even if requestedIndex points elsewhere, expectedMediaId wins when present in list
        assertEquals(
            2,
            QueueMutationUtils.resolveTargetIndex(Arrays.asList("10", "30", "20"), 0, "20")
        );
        // Fallback clamp when expectedMediaId is null or not found
        assertEquals(
            2,
            QueueMutationUtils.resolveTargetIndex(Arrays.asList("10", "20", "30"), 9, "99")
        );
        assertEquals(
            0,
            QueueMutationUtils.resolveTargetIndex(Arrays.asList("10", "20", "30"), -3, null)
        );
        assertEquals(
            -1,
            QueueMutationUtils.resolveTargetIndex(Collections.emptyList(), 0, "20")
        );
    }

    @Test
    public void testCanPreserveActiveItemRequiresNonIdleMatchingTrack() {
        final int idleState = 1;
        final int readyState = 3;

        assertTrue(
            QueueMutationUtils.canPreserveActiveItem(
                "20",
                1,
                4,
                readyState,
                idleState,
                "20",
                0,
                4
            )
        );
        assertFalse(
            QueueMutationUtils.canPreserveActiveItem(
                "20",
                1,
                4,
                idleState,
                idleState,
                "20",
                0,
                4
            )
        );
        assertFalse(
            QueueMutationUtils.canPreserveActiveItem(
                "20",
                1,
                4,
                readyState,
                idleState,
                "30",
                0,
                4
            )
        );
        assertFalse(
            QueueMutationUtils.canPreserveActiveItem(
                null,
                1,
                4,
                readyState,
                idleState,
                "20",
                0,
                4
            )
        );
        assertFalse(
            QueueMutationUtils.canPreserveActiveItem(
                "20",
                4,
                4,
                readyState,
                idleState,
                "20",
                0,
                4
            )
        );
        assertFalse(
            QueueMutationUtils.canPreserveActiveItem(
                "20",
                1,
                4,
                readyState,
                idleState,
                "20",
                4,
                4
            )
        );
    }
}
