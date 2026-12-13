package com.guli.musicattendant.media;

import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Size;
import androidx.documentfile.provider.DocumentFile;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.guli.musicattendant.R;
import com.guli.musicattendant.db.MusicDatabaseHelper;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Scans device MediaStore audio and SAF DocumentFile directory trees,
 * extracts metadata and compressed album artwork thumbnails, and detects matching LRC files.
 */
public final class MediaStoreScanner {

    public interface ProgressCallback {
        void onProgress(int current, int total, String currentFile);
    }

    private static final int MAX_COVER_SIZE_PX = 512;

    private MediaStoreScanner() {}

    public static JSArray getDeviceAudioFolders(Context context, int minDurationSec) {
        Map<String, Integer> folderCounts = new LinkedHashMap<>();
        ContentResolver resolver = context.getContentResolver();
        Uri uri = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI;

        List<String> projectionList = new ArrayList<>();
        projectionList.add(MediaStore.Audio.Media._ID);
        projectionList.add(MediaStore.Audio.Media.DISPLAY_NAME);
        projectionList.add(MediaStore.Audio.Media.DURATION);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            projectionList.add(MediaStore.Audio.Media.RELATIVE_PATH);
        }
        addLegacyDataColumn(projectionList);

        String selection = MediaStore.Audio.Media.IS_MUSIC + " != 0";
        try (Cursor cursor = resolver.query(uri, projectionList.toArray(new String[0]), selection, null, null)) {
            if (cursor != null) {
                int nameIdx = cursor.getColumnIndex(MediaStore.Audio.Media.DISPLAY_NAME);
                int durIdx = cursor.getColumnIndex(MediaStore.Audio.Media.DURATION);
                int relIdx = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
                    ? cursor.getColumnIndex(MediaStore.Audio.Media.RELATIVE_PATH)
                    : -1;
                int dataIdx = getLegacyDataIndex(cursor);

                while (cursor.moveToNext()) {
                    String displayName = nameIdx >= 0 ? cursor.getString(nameIdx) : "";
                    long durationMs = durIdx >= 0 ? cursor.getLong(durIdx) : 0L;
                    double durationSec = durationMs / 1000.0;
                    if (!MediaFilterUtils.meetsMinDuration(durationSec, minDurationSec)) {
                        continue;
                    }

                    String relPath = relIdx >= 0 ? cursor.getString(relIdx) : null;
                    String filePath = dataIdx >= 0 ? cursor.getString(dataIdx) : null;
                    if (!MediaFilterUtils.isSupportedAudioFile(displayName) && !MediaFilterUtils.isSupportedAudioFile(filePath)) {
                        continue;
                    }

                    String folderPath = resolveFolderPath(relPath, filePath);
                    if (folderPath.isEmpty()) {
                        folderPath = "Music";
                    }
                    Integer currentCount = folderCounts.get(folderPath);
                    folderCounts.put(folderPath, (currentCount != null ? currentCount : 0) + 1);
                }
            }
        } catch (Exception ignored) {
            // Return whatever was gathered safely
        }

        JSArray result = new JSArray();
        for (Map.Entry<String, Integer> entry : folderCounts.entrySet()) {
            JSObject folderObj = new JSObject();
            folderObj.put("folderPath", entry.getKey());
            folderObj.put("displayName", MediaFilterUtils.extractFolderDisplayName(entry.getKey()));
            folderObj.put("trackCount", entry.getValue());
            result.put(folderObj);
        }
        return result;
    }

    public static JSObject scanMediaStore(
        Context context,
        MusicDatabaseHelper db,
        List<String> includedFolders,
        int minDurationSec,
        ProgressCallback callback
    ) {
        int totalMatched = 0;
        int added = 0;
        int skipped = 0;
        int failed = 0;
        JSArray errors = new JSArray();

        ContentResolver resolver = context.getContentResolver();
        Uri collectionUri = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI;
        Set<String> existingPaths = db.getAllStoredPaths();

        List<String> projectionList = new ArrayList<>();
        projectionList.add(MediaStore.Audio.Media._ID);
        projectionList.add(MediaStore.Audio.Media.TITLE);
        projectionList.add(MediaStore.Audio.Media.ARTIST);
        projectionList.add(MediaStore.Audio.Media.ALBUM);
        projectionList.add(MediaStore.Audio.Media.DURATION);
        projectionList.add(MediaStore.Audio.Media.SIZE);
        projectionList.add(MediaStore.Audio.Media.DISPLAY_NAME);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            projectionList.add(MediaStore.Audio.Media.RELATIVE_PATH);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            projectionList.add(MediaStore.Audio.Media.BITRATE);
        }
        addLegacyDataColumn(projectionList);

        String selection = MediaStore.Audio.Media.IS_MUSIC + " != 0";
        List<ContentValues> pendingBatch = new ArrayList<>();
        Map<String, Long> missingLyricsByPath = db.getMissingLyricsTrackIdsByPath();

        try (
            Cursor cursor = resolver.query(
                collectionUri,
                projectionList.toArray(new String[0]),
                selection,
                null,
                MediaStore.Audio.Media.DATE_ADDED + " DESC"
            )
        ) {
            if (cursor != null) {
                int count = cursor.getCount();
                int idIdx = cursor.getColumnIndex(MediaStore.Audio.Media._ID);
                int titleIdx = cursor.getColumnIndex(MediaStore.Audio.Media.TITLE);
                int artistIdx = cursor.getColumnIndex(MediaStore.Audio.Media.ARTIST);
                int albumIdx = cursor.getColumnIndex(MediaStore.Audio.Media.ALBUM);
                int durIdx = cursor.getColumnIndex(MediaStore.Audio.Media.DURATION);
                int sizeIdx = cursor.getColumnIndex(MediaStore.Audio.Media.SIZE);
                int nameIdx = cursor.getColumnIndex(MediaStore.Audio.Media.DISPLAY_NAME);
                int relIdx = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
                    ? cursor.getColumnIndex(MediaStore.Audio.Media.RELATIVE_PATH)
                    : -1;
                int bitrateIdx = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R
                    ? cursor.getColumnIndex(MediaStore.Audio.Media.BITRATE)
                    : -1;
                int dataIdx = getLegacyDataIndex(cursor);

                int index = 0;
                while (cursor.moveToNext()) {
                    index++;
                    long mediaId = idIdx >= 0 ? cursor.getLong(idIdx) : -1L;
                    if (mediaId < 0) continue;

                    String displayName = nameIdx >= 0 ? cursor.getString(nameIdx) : "";
                    String rawFilePath = dataIdx >= 0 ? cursor.getString(dataIdx) : null;
                    String relPath = relIdx >= 0 ? cursor.getString(relIdx) : null;

                    if (
                        !MediaFilterUtils.isSupportedAudioFile(displayName) &&
                        !MediaFilterUtils.isSupportedAudioFile(rawFilePath)
                    ) {
                        continue;
                    }

                    long durationMs = durIdx >= 0 ? cursor.getLong(durIdx) : 0L;
                    double durationSec = durationMs / 1000.0;
                    if (!MediaFilterUtils.meetsMinDuration(durationSec, minDurationSec)) {
                        continue;
                    }

                    String folderPath = resolveFolderPath(relPath, rawFilePath);
                    if (folderPath.isEmpty()) folderPath = "Music";
                    if (!MediaFilterUtils.matchesFolderFilter(folderPath, includedFolders)) {
                        continue;
                    }

                    totalMatched++;
                    if (callback != null) {
                        String label = (displayName != null && !displayName.isEmpty()) ? displayName : "Audio #" + mediaId;
                        callback.onProgress(index, count, label);
                    }

                    Uri contentUri = ContentUris.withAppendedId(collectionUri, mediaId);
                    String contentUriStr = contentUri.toString();
                    String uniquePath = (rawFilePath != null && !rawFilePath.isEmpty()) ? rawFilePath : contentUriStr;
                    String rawTitle = titleIdx >= 0 ? cursor.getString(titleIdx) : null;
                    String rawArtist = artistIdx >= 0 ? cursor.getString(artistIdx) : null;

                    if (existingPaths.contains(uniquePath) || existingPaths.contains(contentUriStr)) {
                        skipped++;
                        Long missingTrackId = missingLyricsByPath.get(uniquePath);
                        if (missingTrackId == null) {
                            missingTrackId = missingLyricsByPath.get(contentUriStr);
                        }
                        if (missingTrackId != null) {
                            String backfilledLrc = findSiblingLrcPath(rawFilePath, rawTitle, rawArtist);
                            if (backfilledLrc != null) {
                                db.updateLyricsPath(missingTrackId, backfilledLrc);
                                missingLyricsByPath.remove(uniquePath);
                                missingLyricsByPath.remove(contentUriStr);
                            }
                        }
                        continue;
                    }

                    try {
                        String title = cleanTagOrFallback(context, rawTitle, MediaFilterUtils.stripExtension(displayName));
                        String artist = cleanArtist(context, rawArtist);
                        String album = cleanAlbum(context, albumIdx >= 0 ? cursor.getString(albumIdx) : null);
                        long fileSize = sizeIdx >= 0 ? cursor.getLong(sizeIdx) : 0L;
                        String format = MediaFilterUtils.extractExtension(
                            (displayName != null && !displayName.isEmpty()) ? displayName : rawFilePath
                        );
                        Integer bitrate = (bitrateIdx >= 0 && !cursor.isNull(bitrateIdx)) ? cursor.getInt(bitrateIdx) : null;
                        Integer sampleRate = null;

                        if (durationSec <= 0 || bitrate == null) {
                            AudioExtraMeta extra = readExtraMetadata(context, contentUri);
                            if (durationSec <= 0 && extra.durationSec > 0) durationSec = extra.durationSec;
                            if (bitrate == null && extra.bitrate != null) bitrate = extra.bitrate;
                            sampleRate = extra.sampleRate;
                        }

                        String coverPath = extractAndCacheCover(context, contentUri, uniquePath);
                        String lyricsPath = findSiblingLrcPath(rawFilePath, title, artist);

                        ContentValues cv = new ContentValues();
                        cv.put("title", title);
                        cv.put("artist", artist);
                        cv.put("album", album);
                        cv.put("duration", durationSec);
                        cv.put("file_path", uniquePath);
                        cv.put("content_uri", contentUriStr);
                        cv.put("folder_path", folderPath);
                        cv.put("file_size", fileSize);
                        cv.put("format", format.toUpperCase(Locale.ROOT));
                        if (bitrate != null && bitrate > 0) cv.put("bitrate", bitrate);
                        if (sampleRate != null && sampleRate > 0) cv.put("sample_rate", sampleRate);
                        if (coverPath != null) cv.put("cover_path", coverPath);
                        if (lyricsPath != null) cv.put("lyrics_path", lyricsPath);

                        pendingBatch.add(cv);
                        existingPaths.add(uniquePath);
                        existingPaths.add(contentUriStr);
                    } catch (Exception e) {
                        failed++;
                        errors.put(displayName + ": " + e.getMessage());
                    }
                }
            }
        } catch (Exception e) {
            failed++;
            errors.put(e.getMessage() != null ? e.getMessage() : "MediaStore query failed");
        }

        if (!pendingBatch.isEmpty()) {
            added = db.insertTracksBatch(pendingBatch);
        }

        JSObject result = new JSObject();
        result.put("total", totalMatched);
        result.put("added", added);
        result.put("skipped", skipped);
        result.put("failed", failed);
        result.put("errors", errors);
        return result;
    }

    public static JSObject scanSafFolder(
        Context context,
        MusicDatabaseHelper db,
        Uri treeUri,
        int minDurationSec,
        ProgressCallback callback
    ) {
        int total = 0;
        int added = 0;
        int skipped = 0;
        int failed = 0;
        JSArray errors = new JSArray();

        DocumentFile rootDir = DocumentFile.fromTreeUri(context, treeUri);
        if (rootDir == null || !rootDir.exists() || !rootDir.isDirectory()) {
            errors.put("Cannot access selected SAF directory");
            return buildScanResult(0, 0, 0, 1, errors);
        }

        List<SafTrackCandidate> candidates = new ArrayList<>();
        collectSafCandidates(rootDir, rootDir.getName() != null ? rootDir.getName() : "SAF", candidates);
        total = candidates.size();

        Set<String> existingPaths = db.getAllStoredPaths();
        Map<String, Long> missingLyricsByPath = db.getMissingLyricsTrackIdsByPath();
        List<ContentValues> pendingBatch = new ArrayList<>();

        for (int i = 0; i < candidates.size(); i++) {
            SafTrackCandidate item = candidates.get(i);
            String fileName = item.audioFile.getName() != null ? item.audioFile.getName() : "track";
            if (callback != null) {
                callback.onProgress(i + 1, total, fileName);
            }

            String uriStr = item.audioFile.getUri().toString();
            if (existingPaths.contains(uriStr)) {
                skipped++;
                Long missingTrackId = missingLyricsByPath.get(uriStr);
                if (missingTrackId != null && item.lyricsUri != null) {
                    db.updateLyricsPath(missingTrackId, item.lyricsUri);
                    missingLyricsByPath.remove(uriStr);
                }
                continue;
            }

            try {
                AudioExtraMeta meta = readFullMetadata(context, item.audioFile.getUri(), fileName);
                if (!MediaFilterUtils.meetsMinDuration(meta.durationSec, minDurationSec)) {
                    skipped++;
                    continue;
                }

                String coverPath = extractAndCacheCover(context, item.audioFile.getUri(), uriStr);

                ContentValues cv = new ContentValues();
                cv.put("title", meta.title);
                cv.put("artist", meta.artist);
                cv.put("album", meta.album);
                cv.put("duration", meta.durationSec);
                cv.put("file_path", uriStr);
                cv.put("content_uri", uriStr);
                cv.put("folder_path", item.folderPath);
                cv.put("file_size", item.audioFile.length());
                cv.put("format", MediaFilterUtils.extractExtension(fileName).toUpperCase(Locale.ROOT));
                if (meta.bitrate != null && meta.bitrate > 0) cv.put("bitrate", meta.bitrate);
                if (meta.sampleRate != null && meta.sampleRate > 0) cv.put("sample_rate", meta.sampleRate);
                if (coverPath != null) cv.put("cover_path", coverPath);
                if (item.lyricsUri != null) cv.put("lyrics_path", item.lyricsUri);

                pendingBatch.add(cv);
                existingPaths.add(uriStr);
            } catch (Exception e) {
                failed++;
                errors.put(fileName + ": " + e.getMessage());
            }
        }

        if (!pendingBatch.isEmpty()) {
            added = db.insertTracksBatch(pendingBatch);
        }

        return buildScanResult(total, added, skipped, failed, errors);
    }

    public static void clearCoverCache(Context context) {
        File coverDir = new File(context.getCacheDir(), "covers");
        if (coverDir.exists() && coverDir.isDirectory()) {
            File[] files = coverDir.listFiles();
            if (files != null) {
                for (File f : files) {
                    //noinspection ResultOfMethodCallIgnored
                    f.delete();
                }
            }
        }
    }

    private static void collectSafCandidates(
        DocumentFile dir,
        String folderLabel,
        List<SafTrackCandidate> out
    ) {
        DocumentFile[] children = dir.listFiles();
        SafLyricsIndex localLrcIndex = new SafLyricsIndex();
        List<DocumentFile> subDirs = new ArrayList<>();
        List<DocumentFile> audioFiles = new ArrayList<>();

        for (DocumentFile child : children) {
            String name = child.getName();
            if (name == null || name.startsWith(".")) continue;
            if (child.isDirectory()) {
                subDirs.add(child);
                if (isLyricsSubfolderName(name)) {
                    for (DocumentFile lrcChild : child.listFiles()) {
                        if (lrcChild.isFile() && lrcChild.getName() != null) {
                            addToSafLyricsIndex(localLrcIndex, lrcChild.getName(), lrcChild.getUri().toString());
                        }
                    }
                }
            } else if (child.isFile()) {
                String ext = MediaFilterUtils.extractExtension(name);
                if ("lrc".equals(ext) || "txt".equals(ext)) {
                    addToSafLyricsIndex(localLrcIndex, name, child.getUri().toString());
                } else if (MediaFilterUtils.isSupportedAudioFile(name)) {
                    audioFiles.add(child);
                }
            }
        }

        for (DocumentFile audio : audioFiles) {
            String audioName = audio.getName() != null ? audio.getName() : "";
            String base = MediaFilterUtils.stripExtension(audioName);
            String matchedLrc = resolveFromSafLyricsIndex(localLrcIndex, base, null, null);
            out.add(new SafTrackCandidate(audio, folderLabel, matchedLrc));
        }

        for (DocumentFile subDir : subDirs) {
            String subName = subDir.getName() != null ? subDir.getName() : "Subfolder";
            collectSafCandidates(subDir, folderLabel + "/" + subName, out);
        }
    }

    private static String extractAndCacheCover(Context context, Uri audioUri, String uniqueKey) {
        File coverDir = new File(context.getCacheDir(), "covers");
        if (!coverDir.exists() && !coverDir.mkdirs()) {
            return null;
        }
        String hash = MediaFilterUtils.md5Hex(uniqueKey);
        File targetFile = new File(coverDir, hash + ".jpg");
        if (targetFile.exists() && targetFile.length() > 0) {
            return targetFile.getAbsolutePath();
        }

        byte[] rawCover = null;
        MediaMetadataRetriever retriever = new MediaMetadataRetriever();
        try {
            retriever.setDataSource(context, audioUri);
            rawCover = retriever.getEmbeddedPicture();
        } catch (Exception ignored) {
            // Fall through to thumbnail attempt
        } finally {
            try {
                retriever.release();
            } catch (Exception ignored) {
                // ignore release errors
            }
        }

        Bitmap bitmap = null;
        try {
            if (rawCover != null && rawCover.length > 0) {
                bitmap = decodeSampledBitmap(rawCover, MAX_COVER_SIZE_PX);
            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && "content".equals(audioUri.getScheme())) {
                try {
                    bitmap = context.getContentResolver().loadThumbnail(
                        audioUri,
                        new Size(MAX_COVER_SIZE_PX, MAX_COVER_SIZE_PX),
                        null
                    );
                } catch (Exception ignored) {
                    bitmap = null;
                }
            }

            if (bitmap == null) {
                return null;
            }

            byte[] compressed = compressBitmapJpeg(bitmap);
            if (compressed == null || compressed.length == 0) {
                return null;
            }
            try (FileOutputStream fos = new FileOutputStream(targetFile)) {
                fos.write(compressed);
                return targetFile.getAbsolutePath();
            }
        } catch (IOException e) {
            return null;
        } finally {
            if (bitmap != null && !bitmap.isRecycled()) {
                bitmap.recycle();
            }
        }
    }

    private static Bitmap decodeSampledBitmap(byte[] data, int maxDim) {
        BitmapFactory.Options bounds = new BitmapFactory.Options();
        bounds.inJustDecodeBounds = true;
        BitmapFactory.decodeByteArray(data, 0, data.length, bounds);

        int inSampleSize = 1;
        while ((bounds.outWidth / inSampleSize) > maxDim * 2 || (bounds.outHeight / inSampleSize) > maxDim * 2) {
            inSampleSize *= 2;
        }

        BitmapFactory.Options opts = new BitmapFactory.Options();
        opts.inSampleSize = inSampleSize;
        Bitmap decoded = BitmapFactory.decodeByteArray(data, 0, data.length, opts);
        if (decoded == null) return null;

        int w = decoded.getWidth();
        int h = decoded.getHeight();
        if (w <= maxDim && h <= maxDim) {
            return decoded;
        }
        float scale = Math.min((float) maxDim / w, (float) maxDim / h);
        Bitmap scaled = Bitmap.createScaledBitmap(
            decoded,
            Math.max(1, Math.round(w * scale)),
            Math.max(1, Math.round(h * scale)),
            true
        );
        if (scaled != decoded) {
            decoded.recycle();
        }
        return scaled;
    }

    private static byte[] compressBitmapJpeg(Bitmap bitmap) {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        if (bitmap.compress(Bitmap.CompressFormat.JPEG, 85, baos)) {
            return baos.toByteArray();
        }
        return null;
    }

    private static AudioExtraMeta readExtraMetadata(Context context, Uri uri) {
        AudioExtraMeta meta = new AudioExtraMeta();
        MediaMetadataRetriever retriever = new MediaMetadataRetriever();
        try {
            retriever.setDataSource(context, uri);
            String durStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION);
            if (durStr != null) {
                meta.durationSec = Long.parseLong(durStr) / 1000.0;
            }
            String brStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_BITRATE);
            if (brStr != null) {
                meta.bitrate = Integer.parseInt(brStr);
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                String srStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_SAMPLERATE);
                if (srStr != null) {
                    meta.sampleRate = Integer.parseInt(srStr);
                }
            }
        } catch (Exception ignored) {
            // ignore
        } finally {
            try {
                retriever.release();
            } catch (Exception ignored) {
                // ignore
            }
        }
        return meta;
    }

    private static AudioExtraMeta readFullMetadata(Context context, Uri uri, String fallbackFilename) {
        AudioExtraMeta meta = new AudioExtraMeta();
        meta.title = MediaFilterUtils.stripExtension(fallbackFilename);
        meta.artist = context.getString(R.string.unknown_artist);
        meta.album = context.getString(R.string.unknown_album);

        MediaMetadataRetriever retriever = new MediaMetadataRetriever();
        try {
            retriever.setDataSource(context, uri);
            String title = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_TITLE);
            if (title != null && !title.trim().isEmpty()) meta.title = title.trim();

            String artist = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_ARTIST);
            if (artist != null && !artist.trim().isEmpty()) meta.artist = cleanArtist(context, artist);

            String album = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_ALBUM);
            if (album != null && !album.trim().isEmpty()) meta.album = cleanAlbum(context, album);

            String durStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION);
            if (durStr != null) meta.durationSec = Long.parseLong(durStr) / 1000.0;

            String brStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_BITRATE);
            if (brStr != null) meta.bitrate = Integer.parseInt(brStr);

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                String srStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_SAMPLERATE);
                if (srStr != null) meta.sampleRate = Integer.parseInt(srStr);
            }
        } catch (Exception ignored) {
            // fallback values retained
        } finally {
            try {
                retriever.release();
            } catch (Exception ignored) {
                // ignore
            }
        }
        return meta;
    }

    public static String findSiblingLrcPath(String audioFilePath) {
        return findSiblingLrcPath(audioFilePath, null, null);
    }

    public static String findSiblingLrcPath(String audioFilePath, String title, String artist) {
        if (audioFilePath == null || audioFilePath.isEmpty() || audioFilePath.startsWith("content://")) {
            return null;
        }
        File audioFile = new File(audioFilePath);
        File parent = audioFile.getParentFile();
        if (parent == null || !parent.exists()) {
            return null;
        }
        String baseName = MediaFilterUtils.stripExtension(audioFile.getName());
        List<File> searchDirs = new ArrayList<>();
        searchDirs.add(parent);
        for (String sub : new String[] { "Lyrics", "lyrics", "LRC", "lrc" }) {
            File subDir = new File(parent, sub);
            if (subDir.exists() && subDir.isDirectory()) {
                searchDirs.add(subDir);
            }
        }

        // Fast exact check preferring .lrc over .txt across parent and Lyrics subfolders
        for (String ext : new String[] { ".lrc", ".LRC", ".txt", ".TXT" }) {
            for (File dir : searchDirs) {
                File lrcFile = new File(dir, baseName + ext);
                if (lrcFile.exists() && lrcFile.isFile() && lrcFile.canRead()) {
                    return lrcFile.getAbsolutePath();
                }
            }
        }

        // Normalized case-insensitive search using stem, artist - title, title - artist, and title
        SafLyricsIndex localIndex = new SafLyricsIndex();
        for (File dir : searchDirs) {
            File[] files = dir.listFiles();
            if (files == null) continue;
            for (File f : files) {
                if (f.isFile() && f.canRead()) {
                    addToSafLyricsIndex(localIndex, f.getName(), f.getAbsolutePath());
                }
            }
        }
        return resolveFromSafLyricsIndex(localIndex, baseName, title, artist);
    }

    public static String findLyricsUriInSafFolders(
        Context context,
        List<String> safFolderUris,
        String filePath,
        String title,
        String artist
    ) {
        if (safFolderUris == null || safFolderUris.isEmpty()) {
            return null;
        }
        SafLyricsIndex index = buildSafLyricsIndex(context, safFolderUris);
        if (index.totalLyricsFiles == 0) {
            return null;
        }
        String stem = extractFileStem(filePath);
        return resolveFromSafLyricsIndex(index, stem, title, artist);
    }

    public static JSObject matchLyricsInSafFolders(
        Context context,
        MusicDatabaseHelper db,
        List<String> safFolderUris
    ) {
        SafLyricsIndex safIndex = buildSafLyricsIndex(context, safFolderUris);
        List<MusicDatabaseHelper.TrackLyricsStub> tracks = db.getAllTracksForLyricsMatch();
        String internalLyricsPrefix = new File(context.getFilesDir(), "lyrics").getAbsolutePath();

        int matched = 0;
        for (MusicDatabaseHelper.TrackLyricsStub track : tracks) {
            if (track.lyricsPath != null && track.lyricsPath.startsWith(internalLyricsPrefix)) {
                continue;
            }
            if (isLyricsPathAccessible(context, track.lyricsPath)) {
                continue;
            }

            String found = findSiblingLrcPath(track.filePath, track.title, track.artist);
            if (found == null && safIndex.totalLyricsFiles > 0) {
                String stem = extractFileStem(track.filePath);
                found = resolveFromSafLyricsIndex(safIndex, stem, track.title, track.artist);
            }
            if (found != null && !found.equals(track.lyricsPath)) {
                db.updateLyricsPath(track.id, found);
                matched++;
            }
        }

        JSObject res = new JSObject();
        res.put("matched", matched);
        res.put("totalLyricsFiles", safIndex.totalLyricsFiles);
        res.put("scannedTracks", tracks.size());
        return res;
    }

    private static boolean isLyricsPathAccessible(Context context, String pathOrUri) {
        if (pathOrUri == null || pathOrUri.trim().isEmpty()) {
            return false;
        }
        if (pathOrUri.startsWith("content://")) {
            try (android.os.ParcelFileDescriptor pfd = context.getContentResolver().openFileDescriptor(Uri.parse(pathOrUri), "r")) {
                return pfd != null;
            } catch (Exception e) {
                return false;
            }
        }
        File f = new File(pathOrUri);
        return f.exists() && f.isFile() && f.canRead();
    }

    private static SafLyricsIndex buildSafLyricsIndex(Context context, List<String> safFolderUris) {
        SafLyricsIndex index = new SafLyricsIndex();
        if (safFolderUris == null || safFolderUris.isEmpty()) {
            return index;
        }
        java.util.Set<String> seenTrees = new java.util.HashSet<>();
        for (String uriStr : safFolderUris) {
            if (uriStr == null || !uriStr.startsWith("content://") || !seenTrees.add(uriStr)) {
                continue;
            }
            try {
                DocumentFile root = DocumentFile.fromTreeUri(context, Uri.parse(uriStr));
                if (root != null && root.exists() && root.isDirectory()) {
                    collectSafLyricsRecursive(root, index, 0);
                }
            } catch (Exception ignored) {
                // Skip inaccessible SAF tree
            }
        }
        return index;
    }

    private static void collectSafLyricsRecursive(DocumentFile dir, SafLyricsIndex index, int depth) {
        if (depth > 8) return;
        DocumentFile[] children = dir.listFiles();
        for (DocumentFile child : children) {
            String name = child.getName();
            if (name == null || name.startsWith(".")) continue;
            if (child.isDirectory()) {
                collectSafLyricsRecursive(child, index, depth + 1);
            } else if (child.isFile()) {
                addToSafLyricsIndex(index, name, child.getUri().toString());
            }
        }
    }

    private static void addToSafLyricsIndex(SafLyricsIndex index, String fileName, String pathOrUri) {
        String ext = MediaFilterUtils.extractExtension(fileName);
        if (!"lrc".equals(ext) && !"txt".equals(ext)) {
            return;
        }
        String stem = MediaFilterUtils.stripExtension(fileName);
        String exactStem = stem.trim().toLowerCase(Locale.ROOT);
        String normStem = normalizeLyricMatchKey(stem);
        if (exactStem.isEmpty() && normStem.isEmpty()) {
            return;
        }
        index.totalLyricsFiles++;
        if ("lrc".equals(ext)) {
            if (!exactStem.isEmpty() && !index.exactLrcByStem.containsKey(exactStem)) {
                index.exactLrcByStem.put(exactStem, pathOrUri);
            }
            if (!normStem.isEmpty() && !index.normLrcByKey.containsKey(normStem)) {
                index.normLrcByKey.put(normStem, pathOrUri);
            }
        } else {
            if (!exactStem.isEmpty() && !index.exactTxtByStem.containsKey(exactStem)) {
                index.exactTxtByStem.put(exactStem, pathOrUri);
            }
            if (!normStem.isEmpty() && !index.normTxtByKey.containsKey(normStem)) {
                index.normTxtByKey.put(normStem, pathOrUri);
            }
        }
    }

    private static String resolveFromSafLyricsIndex(
        SafLyricsIndex index,
        String fileStem,
        String title,
        String artist
    ) {
        List<String> exactCandidates = new ArrayList<>();
        List<String> normCandidates = new ArrayList<>();

        if (fileStem != null && !fileStem.trim().isEmpty()) {
            exactCandidates.add(fileStem.trim().toLowerCase(Locale.ROOT));
            String norm = normalizeLyricMatchKey(fileStem);
            if (!norm.isEmpty()) normCandidates.add(norm);
        }

        boolean hasTitle = isMatchableTag(title);
        boolean hasArtist = isMatchableTag(artist);
        if (hasTitle && hasArtist) {
            String at = artist.trim() + " - " + title.trim();
            String ta = title.trim() + " - " + artist.trim();
            exactCandidates.add(at.toLowerCase(Locale.ROOT));
            exactCandidates.add(ta.toLowerCase(Locale.ROOT));
            String nat = normalizeLyricMatchKey(at);
            String nta = normalizeLyricMatchKey(ta);
            if (!nat.isEmpty()) normCandidates.add(nat);
            if (!nta.isEmpty()) normCandidates.add(nta);
        }

        if (hasTitle && title.trim().length() >= 2) {
            exactCandidates.add(title.trim().toLowerCase(Locale.ROOT));
            String nt = normalizeLyricMatchKey(title);
            if (!nt.isEmpty()) normCandidates.add(nt);
        }

        // Prefer .lrc over .txt
        for (String key : exactCandidates) {
            String hit = index.exactLrcByStem.get(key);
            if (hit != null) return hit;
        }
        for (String key : normCandidates) {
            String hit = index.normLrcByKey.get(key);
            if (hit != null) return hit;
        }
        for (String key : exactCandidates) {
            String hit = index.exactTxtByStem.get(key);
            if (hit != null) return hit;
        }
        for (String key : normCandidates) {
            String hit = index.normTxtByKey.get(key);
            if (hit != null) return hit;
        }
        return null;
    }

    private static String extractFileStem(String filePath) {
        if (filePath == null || filePath.trim().isEmpty()) {
            return "";
        }
        if (filePath.startsWith("content://")) {
            String decoded = Uri.decode(filePath);
            int slash = Math.max(decoded.lastIndexOf('/'), decoded.lastIndexOf(':'));
            String tail = slash >= 0 ? decoded.substring(slash + 1) : decoded;
            if (MediaFilterUtils.isSupportedAudioFile(tail)) {
                return MediaFilterUtils.stripExtension(tail);
            }
            return "";
        }
        return MediaFilterUtils.stripExtension(filePath);
    }

    private static boolean isLyricsSubfolderName(String name) {
        return "lyrics".equalsIgnoreCase(name) || "lrc".equalsIgnoreCase(name);
    }

    private static boolean isMatchableTag(String val) {
        if (val == null) return false;
        String trimmed = val.trim().toLowerCase(Locale.ROOT);
        if (trimmed.isEmpty()) return false;
        return (
            !"<unknown>".equals(trimmed) &&
            !"unknown".equals(trimmed) &&
            !"unknown artist".equals(trimmed) &&
            !"unknown album".equals(trimmed) &&
            !"未知歌手".equals(trimmed) &&
            !"未知专辑".equals(trimmed)
        );
    }

    private static String normalizeLyricMatchKey(String raw) {
        if (raw == null) return "";
        String lower = raw.trim().toLowerCase(Locale.ROOT);
        String collapsed = lower.replaceAll("[\\s_\\-–—·•.]+", " ").trim();
        return collapsed;
    }

    private static final class SafLyricsIndex {
        final Map<String, String> exactLrcByStem = new HashMap<>();
        final Map<String, String> exactTxtByStem = new HashMap<>();
        final Map<String, String> normLrcByKey = new HashMap<>();
        final Map<String, String> normTxtByKey = new HashMap<>();
        int totalLyricsFiles = 0;
    }

    private static String resolveFolderPath(String relativePath, String filePath) {
        if (relativePath != null && !relativePath.trim().isEmpty()) {
            return MediaFilterUtils.normalizeFolderPath(relativePath);
        }
        return MediaFilterUtils.extractFolderFromFilePath(filePath);
    }

    private static String cleanTagOrFallback(Context context, String value, String fallback) {
        if (value == null || value.trim().isEmpty() || "<unknown>".equalsIgnoreCase(value.trim())) {
            return (fallback != null && !fallback.isEmpty()) ? fallback : context.getString(R.string.unknown_title);
        }
        return value.trim();
    }

    private static String cleanArtist(Context context, String artist) {
        if (artist == null || artist.trim().isEmpty() || "<unknown>".equalsIgnoreCase(artist.trim())) {
            return context.getString(R.string.unknown_artist);
        }
        return artist.trim();
    }

    private static String cleanAlbum(Context context, String album) {
        if (album == null || album.trim().isEmpty() || "<unknown>".equalsIgnoreCase(album.trim())) {
            return context.getString(R.string.unknown_album);
        }
        return album.trim();
    }

    @SuppressWarnings("deprecation")
    private static void addLegacyDataColumn(List<String> projection) {
        projection.add(MediaStore.Audio.Media.DATA);
    }

    @SuppressWarnings("deprecation")
    private static int getLegacyDataIndex(Cursor cursor) {
        return cursor.getColumnIndex(MediaStore.Audio.Media.DATA);
    }

    private static JSObject buildScanResult(int total, int added, int skipped, int failed, JSArray errors) {
        JSObject obj = new JSObject();
        obj.put("total", total);
        obj.put("added", added);
        obj.put("skipped", skipped);
        obj.put("failed", failed);
        obj.put("errors", errors);
        return obj;
    }

    private static final class SafTrackCandidate {
        final DocumentFile audioFile;
        final String folderPath;
        final String lyricsUri;

        SafTrackCandidate(DocumentFile audioFile, String folderPath, String lyricsUri) {
            this.audioFile = audioFile;
            this.folderPath = folderPath;
            this.lyricsUri = lyricsUri;
        }
    }

    private static final class AudioExtraMeta {
        String title = "";
        String artist = "";
        String album = "";
        double durationSec = 0;
        Integer bitrate = null;
        Integer sampleRate = null;
    }
}
