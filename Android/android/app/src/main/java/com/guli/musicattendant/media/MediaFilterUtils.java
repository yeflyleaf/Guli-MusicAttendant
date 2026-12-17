package com.guli.musicattendant.media;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Pure utility methods for audio format validation, folder path normalization,
 * duration filtering, and cache key hashing.
 */
public final class MediaFilterUtils {

    private static final Set<String> SUPPORTED_EXTENSIONS = Collections.unmodifiableSet(
        new HashSet<>(Arrays.asList("mp3", "flac", "wav", "aac", "m4a", "ogg", "opus", "wma"))
    );

    private static final Set<String> UNKNOWN_METADATA_PLACEHOLDERS = Collections.unmodifiableSet(
        new HashSet<>(
            Arrays.asList(
                "<unknown>",
                "unknown",
                "unknown track",
                "unknown artist",
                "unknown album",
                "未知歌曲",
                "未知歌手",
                "未知专辑",
                "مقطع غير معروف",
                "فنان غير معروف",
                "ألبوم غير معروف",
                "titre inconnu",
                "artiste inconnu",
                "album inconnu",
                "неизвестный трек",
                "неизвестный исполнитель",
                "неизвестный альбом",
                "pista desconocida",
                "artista desconocido",
                "álbum desconocido"
            )
        )
    );

    private MediaFilterUtils() {}

    public static String extractExtension(String nameOrPath) {
        if (nameOrPath == null || nameOrPath.isEmpty()) {
            return "";
        }
        int lastSlash = Math.max(nameOrPath.lastIndexOf('/'), nameOrPath.lastIndexOf('\\'));
        String filename = lastSlash >= 0 ? nameOrPath.substring(lastSlash + 1) : nameOrPath;
        int dotIdx = filename.lastIndexOf('.');
        if (dotIdx <= 0 || dotIdx == filename.length() - 1) {
            return "";
        }
        return filename.substring(dotIdx + 1).toLowerCase(Locale.ROOT);
    }

    public static boolean isSupportedAudioFile(String nameOrPath) {
        String ext = extractExtension(nameOrPath);
        return !ext.isEmpty() && SUPPORTED_EXTENSIONS.contains(ext);
    }

    public static String stripExtension(String filename) {
        if (filename == null || filename.isEmpty()) {
            return "";
        }
        int lastSlash = Math.max(filename.lastIndexOf('/'), filename.lastIndexOf('\\'));
        String base = lastSlash >= 0 ? filename.substring(lastSlash + 1) : filename;
        int dotIdx = base.lastIndexOf('.');
        if (dotIdx <= 0) {
            return base;
        }
        return base.substring(0, dotIdx);
    }

    public static String normalizeFolderPath(String path) {
        if (path == null) {
            return "";
        }
        String normalized = path.trim().replace('\\', '/');
        while (normalized.contains("//")) {
            normalized = normalized.replace("//", "/");
        }
        while (normalized.endsWith("/") && normalized.length() > 1) {
            normalized = normalized.substring(0, normalized.length() - 1);
        }
        return normalized;
    }

    public static String extractFolderFromFilePath(String filePath) {
        if (filePath == null || filePath.isEmpty()) {
            return "";
        }
        String normalized = normalizeFolderPath(filePath);
        int lastSlash = normalized.lastIndexOf('/');
        if (lastSlash <= 0) {
            return "";
        }
        return normalized.substring(0, lastSlash);
    }

    public static String extractFolderDisplayName(String folderPath) {
        String normalized = normalizeFolderPath(folderPath);
        if (normalized.isEmpty() || "/".equals(normalized)) {
            return "Root";
        }
        int lastSlash = normalized.lastIndexOf('/');
        return lastSlash >= 0 ? normalized.substring(lastSlash + 1) : normalized;
    }

    public static boolean matchesFolderFilter(String folderPath, List<String> includedFolders) {
        if (includedFolders == null || includedFolders.isEmpty()) {
            return true;
        }
        String normalizedTarget = normalizeFolderPath(folderPath).toLowerCase(Locale.ROOT);
        for (String filter : includedFolders) {
            String normalizedFilter = normalizeFolderPath(filter).toLowerCase(Locale.ROOT);
            if (normalizedFilter.isEmpty()) {
                continue;
            }
            if (
                normalizedTarget.equals(normalizedFilter) ||
                normalizedTarget.startsWith(normalizedFilter + "/")
            ) {
                return true;
            }
        }
        return false;
    }

    public static boolean meetsMinDuration(double durationSec, int minDurationSec) {
        if (minDurationSec <= 0) {
            return true;
        }
        return durationSec >= minDurationSec;
    }

    public static boolean isUnknownMetadataPlaceholder(String value) {
        if (value == null) {
            return true;
        }
        String trimmed = value.trim();
        if (trimmed.isEmpty()) {
            return true;
        }
        return UNKNOWN_METADATA_PLACEHOLDERS.contains(trimmed.toLowerCase(Locale.ROOT));
    }

    public static String md5Hex(String input) {
        String source = input == null ? "" : input;
        try {
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] digest = md.digest(source.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(digest.length * 2);
            for (byte b : digest) {
                sb.append(String.format(Locale.ROOT, "%02x", b & 0xff));
            }
            return sb.toString();
        } catch (NoSuchAlgorithmException e) {
            return Integer.toHexString(source.hashCode());
        }
    }
}
