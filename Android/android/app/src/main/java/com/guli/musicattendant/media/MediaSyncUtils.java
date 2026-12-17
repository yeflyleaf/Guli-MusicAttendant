package com.guli.musicattendant.media;

import androidx.annotation.Nullable;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.TreeSet;

/**
 * Pure JVM-testable helper functions for incremental MediaStore sync state,
 * audio signatures, progress throttling, URI ID parsing, and cover deduplication keys.
 */
public final class MediaSyncUtils {

    private MediaSyncUtils() {}

    public static String buildFilterKey(int minDurationSec, @Nullable List<String> includedFolders) {
        StringBuilder sb = new StringBuilder();
        sb.append(Math.max(0, minDurationSec)).append(':');
        if (includedFolders == null || includedFolders.isEmpty()) {
            return sb.toString();
        }
        Set<String> sorted = new TreeSet<>();
        for (String folder : includedFolders) {
            if (folder == null) continue;
            String normalized = MediaFilterUtils.normalizeFolderPath(folder).toLowerCase(Locale.ROOT);
            if (!normalized.isEmpty()) {
                sorted.add(normalized);
            }
        }
        boolean first = true;
        for (String folder : sorted) {
            if (!first) sb.append('|');
            sb.append(folder);
            first = false;
        }
        return sb.toString();
    }

    public static long extractMediaStoreAudioId(@Nullable String contentUri) {
        if (contentUri == null || contentUri.isEmpty()) {
            return -1L;
        }
        String lower = contentUri.toLowerCase(Locale.ROOT);
        if (!lower.startsWith("content://media/") || !lower.contains("/audio/media/")) {
            return -1L;
        }
        int queryIdx = contentUri.indexOf('?');
        String clean = queryIdx >= 0 ? contentUri.substring(0, queryIdx) : contentUri;
        int fragIdx = clean.indexOf('#');
        if (fragIdx >= 0) {
            clean = clean.substring(0, fragIdx);
        }
        int lastSlash = clean.lastIndexOf('/');
        if (lastSlash < 0 || lastSlash >= clean.length() - 1) {
            return -1L;
        }
        String idPart = clean.substring(lastSlash + 1).trim();
        if (idPart.isEmpty()) {
            return -1L;
        }
        for (int i = 0; i < idPart.length(); i++) {
            if (!Character.isDigit(idPart.charAt(i))) {
                return -1L;
            }
        }
        try {
            long parsed = Long.parseLong(idPart);
            return parsed > 0L ? parsed : -1L;
        } catch (NumberFormatException e) {
            return -1L;
        }
    }

    public static String buildAudioSignature(int count, long maxModified, long totalSize, long maxGeneration) {
        return count + "|" + maxModified + "|" + totalSize + "|" + maxGeneration;
    }

    public static boolean isSyncStateUnchanged(
        @Nullable String savedVersion,
        @Nullable String currentVersion,
        long savedGen,
        long currentGen,
        @Nullable String savedFilterKey,
        @Nullable String currentFilterKey,
        boolean completedOnce
    ) {
        if (!completedOnce) {
            return false;
        }
        if (currentFilterKey == null || !currentFilterKey.equals(savedFilterKey)) {
            return false;
        }
        boolean hasValidVersion = currentVersion != null && !currentVersion.isEmpty();
        boolean hasValidGen = currentGen >= 0L;
        if (!hasValidVersion && !hasValidGen) {
            return false;
        }
        if (hasValidVersion && !currentVersion.equals(savedVersion)) {
            return false;
        }
        if (hasValidGen && savedGen != currentGen) {
            return false;
        }
        return true;
    }

    public static boolean isAudioSignatureUnchanged(
        @Nullable String savedSig,
        @Nullable String currentSig,
        @Nullable String savedFilterKey,
        @Nullable String currentFilterKey,
        boolean completedOnce
    ) {
        if (!completedOnce) {
            return false;
        }
        if (currentFilterKey == null || !currentFilterKey.equals(savedFilterKey)) {
            return false;
        }
        if (savedSig == null || savedSig.isEmpty() || currentSig == null || currentSig.isEmpty()) {
            return false;
        }
        return savedSig.equals(currentSig);
    }

    public static boolean shouldEmitProgress(
        int current,
        int total,
        long nowMs,
        long lastEmitMs,
        long minIntervalMs
    ) {
        if (current <= 1) {
            return true;
        }
        if (total > 0 && current >= total) {
            return true;
        }
        if (lastEmitMs <= 0L) {
            return true;
        }
        return (nowMs - lastEmitMs) >= minIntervalMs;
    }

    public static boolean isLyricsFileName(@Nullable String fileName) {
        String ext = MediaFilterUtils.extractExtension(fileName);
        return "lrc".equals(ext) || "txt".equals(ext);
    }

    public static String md5HexBytes(@Nullable byte[] data) {
        if (data == null || data.length == 0) {
            return "";
        }
        try {
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] digest = md.digest(data);
            StringBuilder sb = new StringBuilder(digest.length * 2);
            for (byte b : digest) {
                sb.append(String.format(Locale.ROOT, "%02x", b & 0xff));
            }
            return sb.toString();
        } catch (NoSuchAlgorithmException e) {
            return Integer.toHexString(Arrays.hashCode(data));
        }
    }

    @Nullable
    public static String buildContentCoverFileName(@Nullable byte[] rawCoverBytes) {
        if (rawCoverBytes == null || rawCoverBytes.length == 0) {
            return null;
        }
        String md5 = md5HexBytes(rawCoverBytes);
        if (md5.isEmpty()) {
            return null;
        }
        return "art_" + md5 + ".jpg";
    }
}
