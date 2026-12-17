package com.guli.musicattendant;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import com.guli.musicattendant.media.MediaSyncUtils;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Collections;
import org.junit.Test;

public class MediaSyncUtilsTest {

    @Test
    public void testBuildFilterKeyNormalizesDeduplicatesAndSorts() {
        String k1 = MediaSyncUtils.buildFilterKey(30, Arrays.asList("Music\\Pop/", "Download/Audio", "music/pop"));
        String k2 = MediaSyncUtils.buildFilterKey(30, Arrays.asList("download/audio/", "MUSIC/POP"));
        assertEquals(k1, k2);
        assertEquals("30:download/audio|music/pop", k1);

        assertEquals("0:", MediaSyncUtils.buildFilterKey(-10, Collections.emptyList()));
        assertEquals("15:", MediaSyncUtils.buildFilterKey(15, null));
    }

    @Test
    public void testExtractMediaStoreAudioId() {
        assertEquals(12345L, MediaSyncUtils.extractMediaStoreAudioId("content://media/external/audio/media/12345"));
        assertEquals(
            9876L,
            MediaSyncUtils.extractMediaStoreAudioId("content://media/external_primary/audio/media/9876?param=1")
        );
        assertEquals(
            -1L,
            MediaSyncUtils.extractMediaStoreAudioId(
                "content://com.android.externalstorage.documents/tree/primary%3AMusic/document/primary%3AMusic%2Fa.mp3"
            )
        );
        assertEquals(-1L, MediaSyncUtils.extractMediaStoreAudioId("content://media/external/audio/media/abc"));
        assertEquals(-1L, MediaSyncUtils.extractMediaStoreAudioId("/storage/emulated/0/Music/a.mp3"));
        assertEquals(-1L, MediaSyncUtils.extractMediaStoreAudioId(""));
        assertEquals(-1L, MediaSyncUtils.extractMediaStoreAudioId(null));
    }

    @Test
    public void testSyncStateAndAudioSignatureChecks() {
        assertTrue(MediaSyncUtils.isSyncStateUnchanged("v10", "v10", 42L, 42L, "30:", "30:", true));
        assertTrue(MediaSyncUtils.isSyncStateUnchanged("v10", "v10", -1L, -1L, "30:", "30:", true));
        assertFalse(MediaSyncUtils.isSyncStateUnchanged("v10", "v10", 42L, 42L, "30:", "30:", false));
        assertFalse(MediaSyncUtils.isSyncStateUnchanged("v10", "v11", 42L, 42L, "30:", "30:", true));
        assertFalse(MediaSyncUtils.isSyncStateUnchanged("v10", "v10", 42L, 43L, "30:", "30:", true));
        assertFalse(MediaSyncUtils.isSyncStateUnchanged("v10", "v10", 42L, 42L, "30:", "60:", true));
        assertFalse(MediaSyncUtils.isSyncStateUnchanged("", "", -1L, -1L, "30:", "30:", true));

        String sig = MediaSyncUtils.buildAudioSignature(500, 1700000000L, 123456789L, 88L);
        assertEquals("500|1700000000|123456789|88", sig);
        assertTrue(MediaSyncUtils.isAudioSignatureUnchanged(sig, sig, "30:", "30:", true));
        assertFalse(MediaSyncUtils.isAudioSignatureUnchanged(sig, sig, "30:", "30:", false));
        assertFalse(MediaSyncUtils.isAudioSignatureUnchanged(sig, sig, "30:", "15:", true));
        assertFalse(MediaSyncUtils.isAudioSignatureUnchanged(sig, "501|1700000000|123456789|88", "30:", "30:", true));
        assertFalse(MediaSyncUtils.isAudioSignatureUnchanged("", sig, "30:", "30:", true));
    }

    @Test
    public void testProgressThrottlingAndCoverAndLyricsHelpers() {
        assertTrue(MediaSyncUtils.shouldEmitProgress(1, 500, 1000L, 1000L, 100L));
        assertTrue(MediaSyncUtils.shouldEmitProgress(500, 500, 1010L, 1000L, 100L));
        assertTrue(MediaSyncUtils.shouldEmitProgress(10, 500, 1000L, 0L, 100L));
        assertFalse(MediaSyncUtils.shouldEmitProgress(10, 500, 1050L, 1000L, 100L));
        assertTrue(MediaSyncUtils.shouldEmitProgress(11, 500, 1100L, 1000L, 100L));

        assertTrue(MediaSyncUtils.isLyricsFileName("song.lrc"));
        assertTrue(MediaSyncUtils.isLyricsFileName("SONG.TXT"));
        assertFalse(MediaSyncUtils.isLyricsFileName("track.mp3"));
        assertFalse(MediaSyncUtils.isLyricsFileName(null));

        byte[] artA = "album-cover-bytes-1".getBytes(StandardCharsets.UTF_8);
        byte[] artB = "album-cover-bytes-2".getBytes(StandardCharsets.UTF_8);
        String nameA1 = MediaSyncUtils.buildContentCoverFileName(artA);
        String nameA2 = MediaSyncUtils.buildContentCoverFileName(artA);
        String nameB = MediaSyncUtils.buildContentCoverFileName(artB);

        assertNotNull(nameA1);
        assertEquals(nameA1, nameA2);
        assertTrue(nameA1.startsWith("art_") && nameA1.endsWith(".jpg"));
        assertFalse(nameA1.equals(nameB));
        assertNull(MediaSyncUtils.buildContentCoverFileName(null));
        assertNull(MediaSyncUtils.buildContentCoverFileName(new byte[0]));
    }
}
