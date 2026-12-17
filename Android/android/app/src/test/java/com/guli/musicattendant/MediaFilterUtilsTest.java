package com.guli.musicattendant;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import com.guli.musicattendant.media.MediaFilterUtils;
import java.util.Arrays;
import java.util.Collections;
import org.junit.Test;

public class MediaFilterUtilsTest {

    @Test
    public void testSupportedAudioExtensions() {
        assertTrue(MediaFilterUtils.isSupportedAudioFile("/storage/emulated/0/Music/song.mp3"));
        assertTrue(MediaFilterUtils.isSupportedAudioFile("track.FLAC"));
        assertTrue(MediaFilterUtils.isSupportedAudioFile("voice.m4a"));
        assertTrue(MediaFilterUtils.isSupportedAudioFile("demo.opus"));
        assertFalse(MediaFilterUtils.isSupportedAudioFile("lyrics.lrc"));
        assertFalse(MediaFilterUtils.isSupportedAudioFile("cover.jpg"));
        assertFalse(MediaFilterUtils.isSupportedAudioFile("noext"));
    }

    @Test
    public void testFolderNormalizationAndMatching() {
        assertEquals("Music/Chinese", MediaFilterUtils.normalizeFolderPath("Music\\Chinese/"));
        assertEquals("Chinese", MediaFilterUtils.extractFolderDisplayName("Music/Chinese/"));
        assertEquals("/storage/emulated/0/Music", MediaFilterUtils.extractFolderFromFilePath("/storage/emulated/0/Music/a.mp3"));

        assertTrue(MediaFilterUtils.matchesFolderFilter("Music/Pop", Collections.emptyList()));
        assertTrue(MediaFilterUtils.matchesFolderFilter("Music/Pop", Arrays.asList("Music")));
        assertTrue(MediaFilterUtils.matchesFolderFilter("music/pop", Arrays.asList("Music/Pop")));
        assertFalse(MediaFilterUtils.matchesFolderFilter("Download/Audio", Arrays.asList("Music")));
    }

    @Test
    public void testDurationAndMd5() {
        assertTrue(MediaFilterUtils.meetsMinDuration(5.0, 0));
        assertTrue(MediaFilterUtils.meetsMinDuration(30.0, 30));
        assertFalse(MediaFilterUtils.meetsMinDuration(12.5, 30));
        assertEquals(32, MediaFilterUtils.md5Hex("/storage/emulated/0/Music/test.mp3").length());
        assertEquals("test", MediaFilterUtils.stripExtension("/a/b/test.flac"));
    }

    @Test
    public void testUnknownMetadataPlaceholdersAllSixLocales() {
        assertTrue(MediaFilterUtils.isUnknownMetadataPlaceholder(null));
        assertTrue(MediaFilterUtils.isUnknownMetadataPlaceholder("   "));
        assertTrue(MediaFilterUtils.isUnknownMetadataPlaceholder("<unknown>"));
        assertTrue(MediaFilterUtils.isUnknownMetadataPlaceholder("Unknown Artist"));
        assertTrue(MediaFilterUtils.isUnknownMetadataPlaceholder("未知歌手"));
        assertTrue(MediaFilterUtils.isUnknownMetadataPlaceholder("未知专辑"));
        assertTrue(MediaFilterUtils.isUnknownMetadataPlaceholder("فنان غير معروف"));
        assertTrue(MediaFilterUtils.isUnknownMetadataPlaceholder("ألبوم غير معروف"));
        assertTrue(MediaFilterUtils.isUnknownMetadataPlaceholder("Artiste inconnu"));
        assertTrue(MediaFilterUtils.isUnknownMetadataPlaceholder("Album inconnu"));
        assertTrue(MediaFilterUtils.isUnknownMetadataPlaceholder("Неизвестный исполнитель"));
        assertTrue(MediaFilterUtils.isUnknownMetadataPlaceholder("Неизвестный альбом"));
        assertTrue(MediaFilterUtils.isUnknownMetadataPlaceholder("Artista desconocido"));
        assertTrue(MediaFilterUtils.isUnknownMetadataPlaceholder("Álbum desconocido"));

        assertFalse(MediaFilterUtils.isUnknownMetadataPlaceholder("周杰伦"));
        assertFalse(MediaFilterUtils.isUnknownMetadataPlaceholder("Fantasy"));
        assertFalse(MediaFilterUtils.isUnknownMetadataPlaceholder("فيروز"));
        assertFalse(MediaFilterUtils.isUnknownMetadataPlaceholder("Édith Piaf"));
        assertFalse(MediaFilterUtils.isUnknownMetadataPlaceholder("Виктор Цой"));
        assertFalse(MediaFilterUtils.isUnknownMetadataPlaceholder("Rosalía"));
    }
}
