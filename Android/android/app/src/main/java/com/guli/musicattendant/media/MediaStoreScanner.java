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
import androidx.annotation.Nullable;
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
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Scans device MediaStore audio and SAF DocumentFile directory trees,
 * extracts metadata and compressed album artwork thumbnails, and detects matching LRC files.
 */
public final class MediaStoreScanner {

    public interface ProgressCallback {
        void onProgress(int current, int total, String currentFile);
    }

    private static final int MAX_COVER_SIZE_PX = 512;
    private static final long PROGRESS_THROTTLE_MS = 100L;
    private static final Object COVER_WRITE_LOCK = new Object();
    private static final Pattern NORMALIZE_LYRIC_PATTERN = Pattern.compile("[\\s_\\-–—·•.]+");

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
        return scanMediaStore(context, db, includedFolders, minDurationSec, false, callback);
    }

    public static JSObject scanMediaStore(
        Context context,
        MusicDatabaseHelper db,
        List<String> includedFolders,
        int minDurationSec,
        boolean incremental,
        ProgressCallback callback
    ) {
        int totalMatched = 0;
        int added = 0;
        int skipped = 0;
        int updated = 0;
        int failed = 0;
        JSArray errors = new JSArray();

        ContentResolver resolver = context.getContentResolver();
        Uri collectionUri = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI;

        String currentFilterKey = MediaSyncUtils.buildFilterKey(minDurationSec, includedFolders);
        MusicDatabaseHelper.SyncCheckpoint checkpoint = db.getSyncCheckpoint();

        String currentVolumeVersion = "";
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            try {
                String ver = MediaStore.getVersion(context);
                if (ver != null) {
                    currentVolumeVersion = ver;
                }
            } catch (Exception ignored) {
                currentVolumeVersion = "";
            }
        }
        long currentVolumeGen = -1L;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            try {
                currentVolumeGen = MediaStore.getGeneration(context, MediaStore.VOLUME_EXTERNAL);
            } catch (Exception ignored) {
                currentVolumeGen = -1L;
            }
        }

        if (
            incremental &&
            MediaSyncUtils.isSyncStateUnchanged(
                checkpoint.volumeVersion,
                currentVolumeVersion,
                checkpoint.volumeGeneration,
                currentVolumeGen,
                checkpoint.filterKey,
                currentFilterKey,
                checkpoint.completedOnce
            )
        ) {
            int totalDb = db.getTotalMusicCount();
            JSObject fastRes = buildScanResult(totalDb, 0, totalDb, 0, errors);
            fastRes.put("unchanged", true);
            fastRes.put("updated", 0);
            return fastRes;
        }

        if (incremental && checkpoint.completedOnce && currentFilterKey.equals(checkpoint.filterKey)) {
            String currentSig = queryAudioSignature(resolver);
            if (
                MediaSyncUtils.isAudioSignatureUnchanged(
                    checkpoint.audioSignature,
                    currentSig,
                    checkpoint.filterKey,
                    currentFilterKey,
                    checkpoint.completedOnce
                )
            ) {
                db.saveSyncCheckpoint(
                    new MusicDatabaseHelper.SyncCheckpoint(
                        true,
                        currentVolumeVersion,
                        currentVolumeGen,
                        currentSig,
                        currentFilterKey
                    )
                );
                int totalDb = db.getTotalMusicCount();
                JSObject sigRes = buildScanResult(totalDb, 0, totalDb, 0, errors);
                sigRes.put("unchanged", true);
                sigRes.put("updated", 0);
                return sigRes;
            }
        }

        if (!incremental) {
            db.requeueClearedCovers();
        }

        Map<String, MusicDatabaseHelper.ExistingTrackMeta> existingByPath = db.getExistingTrackMetaByPath();
        Set<String> seenPaths = new HashSet<>(existingByPath.keySet());
        Map<String, SafLyricsIndex> dirLyricsCache = new HashMap<>();
        File coverDir = getCoverCacheDir(context);

        List<String> projectionList = new ArrayList<>();
        projectionList.add(MediaStore.Audio.Media._ID);
        projectionList.add(MediaStore.Audio.Media.TITLE);
        projectionList.add(MediaStore.Audio.Media.ARTIST);
        projectionList.add(MediaStore.Audio.Media.ALBUM);
        projectionList.add(MediaStore.Audio.Media.DURATION);
        projectionList.add(MediaStore.Audio.Media.SIZE);
        projectionList.add(MediaStore.Audio.Media.DISPLAY_NAME);
        projectionList.add(MediaStore.Audio.Media.DATE_MODIFIED);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            projectionList.add(MediaStore.Audio.Media.RELATIVE_PATH);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            projectionList.add(MediaStore.Audio.Media.BITRATE);
            projectionList.add(MediaStore.Audio.Media.GENERATION_MODIFIED);
        }
        addLegacyDataColumn(projectionList);

        String selection = MediaStore.Audio.Media.IS_MUSIC + " != 0";
        List<ContentValues> pendingBatch = new ArrayList<>();
        List<MusicDatabaseHelper.TrackMetadataPatch> metadataPatches = new ArrayList<>();
        Map<Long, String> lyricsBackfill = new HashMap<>();
        Set<Long> liveMediaStoreIds = new HashSet<>();

        int sigCount = 0;
        long sigMaxMod = 0L;
        long sigTotalSize = 0L;
        long sigMaxGen = 0L;
        boolean querySucceeded = false;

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
                int modIdx = cursor.getColumnIndex(MediaStore.Audio.Media.DATE_MODIFIED);
                int relIdx = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
                    ? cursor.getColumnIndex(MediaStore.Audio.Media.RELATIVE_PATH)
                    : -1;
                int bitrateIdx = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R
                    ? cursor.getColumnIndex(MediaStore.Audio.Media.BITRATE)
                    : -1;
                int genModIdx = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R
                    ? cursor.getColumnIndex(MediaStore.Audio.Media.GENERATION_MODIFIED)
                    : -1;
                int dataIdx = getLegacyDataIndex(cursor);

                int index = 0;
                long lastProgressEmitMs = 0L;
                while (cursor.moveToNext()) {
                    index++;
                    long mediaId = idIdx >= 0 ? cursor.getLong(idIdx) : -1L;
                    if (mediaId < 0) continue;

                    liveMediaStoreIds.add(mediaId);
                    long dateModified = modIdx >= 0 ? cursor.getLong(modIdx) : 0L;
                    long fileSize = sizeIdx >= 0 ? cursor.getLong(sizeIdx) : 0L;
                    long genMod = genModIdx >= 0 ? cursor.getLong(genModIdx) : 0L;
                    sigCount++;
                    if (dateModified > sigMaxMod) sigMaxMod = dateModified;
                    if (fileSize > 0L) sigTotalSize += fileSize;
                    if (genMod > sigMaxGen) sigMaxGen = genMod;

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
                        long nowMs = System.currentTimeMillis();
                        if (MediaSyncUtils.shouldEmitProgress(index, count, nowMs, lastProgressEmitMs, PROGRESS_THROTTLE_MS)) {
                            lastProgressEmitMs = nowMs;
                            String label = (displayName != null && !displayName.isEmpty()) ? displayName : "Audio #" + mediaId;
                            callback.onProgress(index, count, label);
                        }
                    }

                    Uri contentUri = ContentUris.withAppendedId(collectionUri, mediaId);
                    String contentUriStr = contentUri.toString();
                    String uniquePath = (rawFilePath != null && !rawFilePath.isEmpty()) ? rawFilePath : contentUriStr;
                    String rawTitle = titleIdx >= 0 ? cursor.getString(titleIdx) : null;
                    String rawArtist = artistIdx >= 0 ? cursor.getString(artistIdx) : null;
                    Integer bitrate = (bitrateIdx >= 0 && !cursor.isNull(bitrateIdx)) ? cursor.getInt(bitrateIdx) : null;

                    MusicDatabaseHelper.ExistingTrackMeta existing = existingByPath.get(uniquePath);
                    if (existing == null) {
                        existing = existingByPath.get(contentUriStr);
                    }
                    if (existing != null) {
                        skipped++;
                        if (existing.dateModified == 0L && dateModified > 0L) {
                            metadataPatches.add(
                                new MusicDatabaseHelper.TrackMetadataPatch(
                                    existing.id,
                                    true,
                                    0.0,
                                    0L,
                                    null,
                                    null,
                                    dateModified
                                )
                            );
                        } else if (
                            existing.dateModified > 0L &&
                            dateModified > 0L &&
                            (existing.dateModified != dateModified || existing.fileSize != fileSize)
                        ) {
                            metadataPatches.add(
                                new MusicDatabaseHelper.TrackMetadataPatch(
                                    existing.id,
                                    false,
                                    durationSec,
                                    fileSize,
                                    folderPath,
                                    bitrate,
                                    dateModified
                                )
                            );
                            updated++;
                        }
                        if (!incremental && (existing.lyricsPath == null || existing.lyricsPath.trim().isEmpty())) {
                            String backfilledLrc = findSiblingLrcPathCached(rawFilePath, rawTitle, rawArtist, dirLyricsCache);
                            if (backfilledLrc != null) {
                                lyricsBackfill.put(existing.id, backfilledLrc);
                            }
                        }
                        continue;
                    }

                    if (seenPaths.contains(uniquePath) || seenPaths.contains(contentUriStr)) {
                        skipped++;
                        continue;
                    }

                    try {
                        String title = cleanTagOrFallback(context, rawTitle, MediaFilterUtils.stripExtension(displayName));
                        String artist = cleanArtist(context, rawArtist);
                        String album = cleanAlbum(context, albumIdx >= 0 ? cursor.getString(albumIdx) : null);
                        String format = MediaFilterUtils.extractExtension(
                            (displayName != null && !displayName.isEmpty()) ? displayName : rawFilePath
                        );
                        Integer sampleRate = null;

                        if (durationSec <= 0) {
                            AudioExtraMeta extra = readExtraMetadata(context, contentUri);
                            if (extra.durationSec > 0) durationSec = extra.durationSec;
                            if (bitrate == null && extra.bitrate != null) bitrate = extra.bitrate;
                            sampleRate = extra.sampleRate;
                        }

                        String coverPath = null;
                        int coverChecked = 0;
                        File legacyCover = new File(coverDir, MediaFilterUtils.md5Hex(uniquePath) + ".jpg");
                        if (legacyCover.exists() && legacyCover.length() > 0L) {
                            coverPath = legacyCover.getAbsolutePath();
                            coverChecked = 1;
                        }
                        String lyricsPath = findSiblingLrcPathCached(rawFilePath, title, artist, dirLyricsCache);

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
                        cv.put("date_modified", dateModified);
                        cv.put("cover_checked", coverChecked);
                        if (bitrate != null && bitrate > 0) cv.put("bitrate", bitrate);
                        if (sampleRate != null && sampleRate > 0) cv.put("sample_rate", sampleRate);
                        if (coverPath != null) cv.put("cover_path", coverPath);
                        if (lyricsPath != null) cv.put("lyrics_path", lyricsPath);

                        pendingBatch.add(cv);
                        seenPaths.add(uniquePath);
                        seenPaths.add(contentUriStr);
                    } catch (Exception e) {
                        failed++;
                        errors.put(displayName + ": " + e.getMessage());
                    }
                }
                querySucceeded = true;
            }
        } catch (Exception e) {
            failed++;
            errors.put(e.getMessage() != null ? e.getMessage() : "MediaStore query failed");
        }

        if (!pendingBatch.isEmpty()) {
            added = db.insertTracksBatch(pendingBatch);
        }
        if (!metadataPatches.isEmpty()) {
            db.updateTracksMetadataBatch(metadataPatches);
        }
        if (!lyricsBackfill.isEmpty()) {
            db.updateLyricsPathBatch(lyricsBackfill);
        }

        JSArray missingArr = new JSArray();
        if (querySucceeded) {
            String currentAudioSig = MediaSyncUtils.buildAudioSignature(sigCount, sigMaxMod, sigTotalSize, sigMaxGen);
            db.saveSyncCheckpoint(
                new MusicDatabaseHelper.SyncCheckpoint(
                    true,
                    currentVolumeVersion,
                    currentVolumeGen,
                    currentAudioSig,
                    currentFilterKey
                )
            );
            List<Long> missingList = findMissingTrackIds(context, db, liveMediaStoreIds);
            for (Long mid : missingList) {
                missingArr.put(mid);
            }
        }

        JSObject result = buildScanResult(totalMatched, added, skipped, failed, errors);
        result.put("unchanged", false);
        result.put("updated", updated);
        result.put("missingIds", missingArr);
        result.put("pendingCovers", db.countTracksPendingCover());
        return result;
    }

    @Nullable
    private static String queryAudioSignature(ContentResolver resolver) {
        Uri collectionUri = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI;
        List<String> projection = new ArrayList<>(4);
        projection.add(MediaStore.Audio.Media._ID);
        projection.add(MediaStore.Audio.Media.DATE_MODIFIED);
        projection.add(MediaStore.Audio.Media.SIZE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            projection.add(MediaStore.Audio.Media.GENERATION_MODIFIED);
        }
        String selection = MediaStore.Audio.Media.IS_MUSIC + " != 0";
        try (Cursor cursor = resolver.query(collectionUri, projection.toArray(new String[0]), selection, null, null)) {
            if (cursor == null) {
                return null;
            }
            int modIdx = cursor.getColumnIndex(MediaStore.Audio.Media.DATE_MODIFIED);
            int sizeIdx = cursor.getColumnIndex(MediaStore.Audio.Media.SIZE);
            int genIdx = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R
                ? cursor.getColumnIndex(MediaStore.Audio.Media.GENERATION_MODIFIED)
                : -1;
            int count = 0;
            long maxMod = 0L;
            long totalSize = 0L;
            long maxGen = 0L;
            while (cursor.moveToNext()) {
                count++;
                long mod = modIdx >= 0 ? cursor.getLong(modIdx) : 0L;
                long size = sizeIdx >= 0 ? cursor.getLong(sizeIdx) : 0L;
                long gen = genIdx >= 0 ? cursor.getLong(genIdx) : 0L;
                if (mod > maxMod) maxMod = mod;
                if (size > 0L) totalSize += size;
                if (gen > maxGen) maxGen = gen;
            }
            return MediaSyncUtils.buildAudioSignature(count, maxMod, totalSize, maxGen);
        } catch (Exception e) {
            return null;
        }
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
        Map<Long, String> safLyricsBackfill = new HashMap<>();
        List<ContentValues> pendingBatch = new ArrayList<>();

        long lastProgressEmitMs = 0L;
        for (int i = 0; i < candidates.size(); i++) {
            SafTrackCandidate item = candidates.get(i);
            String fileName = item.audioFile.getName() != null ? item.audioFile.getName() : "track";
            if (callback != null) {
                long nowMs = System.currentTimeMillis();
                if (MediaSyncUtils.shouldEmitProgress(i + 1, total, nowMs, lastProgressEmitMs, PROGRESS_THROTTLE_MS)) {
                    lastProgressEmitMs = nowMs;
                    callback.onProgress(i + 1, total, fileName);
                }
            }

            String uriStr = item.audioFile.getUri().toString();
            if (existingPaths.contains(uriStr)) {
                skipped++;
                Long missingTrackId = missingLyricsByPath.get(uriStr);
                if (missingTrackId != null && item.lyricsUri != null) {
                    safLyricsBackfill.put(missingTrackId, item.lyricsUri);
                    missingLyricsByPath.remove(uriStr);
                }
                continue;
            }

            try {
                AudioExtraMeta meta = readFullMetadataAndCover(context, item.audioFile.getUri(), fileName);
                if (!MediaFilterUtils.meetsMinDuration(meta.durationSec, minDurationSec)) {
                    skipped++;
                    continue;
                }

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
                cv.put("cover_checked", 1);
                if (meta.bitrate != null && meta.bitrate > 0) cv.put("bitrate", meta.bitrate);
                if (meta.sampleRate != null && meta.sampleRate > 0) cv.put("sample_rate", meta.sampleRate);
                if (meta.coverPath != null) cv.put("cover_path", meta.coverPath);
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
        if (!safLyricsBackfill.isEmpty()) {
            db.updateLyricsPathBatch(safLyricsBackfill);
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

    public static File getCoverCacheDir(Context context) {
        File coverDir = new File(context.getCacheDir(), "covers");
        if (!coverDir.exists()) {
            //noinspection ResultOfMethodCallIgnored
            coverDir.mkdirs();
        }
        return coverDir;
    }

    public static ExtractedAudioInfo extractCoverAndAudioMeta(
        Context context,
        @Nullable Uri audioUri,
        @Nullable String filePath,
        boolean needBitrate,
        boolean needSampleRate
    ) {
        ExtractedAudioInfo info = new ExtractedAudioInfo();
        byte[] rawCover = null;
        MediaMetadataRetriever retriever = new MediaMetadataRetriever();
        try {
            boolean sourceSet = false;
            if (audioUri != null) {
                try {
                    retriever.setDataSource(context, audioUri);
                    sourceSet = true;
                } catch (Exception ignored) {
                    sourceSet = false;
                }
            }
            if (!sourceSet && filePath != null && !filePath.isEmpty() && !filePath.startsWith("content://")) {
                retriever.setDataSource(filePath);
                sourceSet = true;
            }
            if (sourceSet) {
                rawCover = retriever.getEmbeddedPicture();
                if (needBitrate) {
                    String brStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_BITRATE);
                    if (brStr != null) {
                        int br = Integer.parseInt(brStr);
                        if (br > 0) info.bitrate = br;
                    }
                }
                if (needSampleRate && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    String srStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_SAMPLERATE);
                    if (srStr != null) {
                        int sr = Integer.parseInt(srStr);
                        if (sr > 0) info.sampleRate = sr;
                    }
                }
            }
        } catch (Exception ignored) {
            // Fall through to thumbnail attempt
        } finally {
            try {
                retriever.release();
            } catch (Exception ignored) {
                // ignore release errors
            }
        }

        info.coverPath = resolveAndCacheCoverBitmap(context, audioUri, rawCover);
        return info;
    }

    @Nullable
    private static String resolveAndCacheCoverBitmap(
        Context context,
        @Nullable Uri audioUri,
        @Nullable byte[] rawCover
    ) {
        File coverDir = getCoverCacheDir(context);
        if (!coverDir.exists() && !coverDir.mkdirs()) {
            return null;
        }

        if (rawCover != null && rawCover.length > 0) {
            String dedupName = MediaSyncUtils.buildContentCoverFileName(rawCover);
            if (dedupName != null) {
                File existing = new File(coverDir, dedupName);
                if (existing.exists() && existing.length() > 0L) {
                    return existing.getAbsolutePath();
                }
                Bitmap bitmap = null;
                try {
                    bitmap = decodeSampledBitmap(rawCover, MAX_COVER_SIZE_PX);
                    if (bitmap == null) {
                        return null;
                    }
                    byte[] compressed = compressBitmapJpeg(bitmap);
                    if (compressed == null || compressed.length == 0) {
                        return null;
                    }
                    return writeDedupedCoverBytes(coverDir, dedupName, compressed);
                } finally {
                    if (bitmap != null && !bitmap.isRecycled()) {
                        bitmap.recycle();
                    }
                }
            }
        }

        if (
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q &&
            audioUri != null &&
            "content".equals(audioUri.getScheme())
        ) {
            Bitmap thumb = null;
            try {
                thumb = context.getContentResolver().loadThumbnail(
                    audioUri,
                    new Size(MAX_COVER_SIZE_PX, MAX_COVER_SIZE_PX),
                    null
                );
                if (thumb == null) {
                    return null;
                }
                byte[] compressed = compressBitmapJpeg(thumb);
                if (compressed == null || compressed.length == 0) {
                    return null;
                }
                String dedupName = MediaSyncUtils.buildContentCoverFileName(compressed);
                if (dedupName == null) {
                    return null;
                }
                return writeDedupedCoverBytes(coverDir, dedupName, compressed);
            } catch (Exception ignored) {
                return null;
            } finally {
                if (thumb != null && !thumb.isRecycled()) {
                    thumb.recycle();
                }
            }
        }
        return null;
    }

    @Nullable
    private static String writeDedupedCoverBytes(File coverDir, String fileName, byte[] compressed) {
        File targetFile = new File(coverDir, fileName);
        synchronized (COVER_WRITE_LOCK) {
            if (targetFile.exists() && targetFile.length() > 0L) {
                return targetFile.getAbsolutePath();
            }
            File tempFile = new File(coverDir, fileName + "." + Thread.currentThread().getId() + ".tmp");
            try (FileOutputStream fos = new FileOutputStream(tempFile)) {
                fos.write(compressed);
                fos.flush();
            } catch (IOException e) {
                //noinspection ResultOfMethodCallIgnored
                tempFile.delete();
                return null;
            }
            if (tempFile.renameTo(targetFile)) {
                return targetFile.getAbsolutePath();
            }
            if (targetFile.exists() && targetFile.length() > 0L) {
                //noinspection ResultOfMethodCallIgnored
                tempFile.delete();
                return targetFile.getAbsolutePath();
            }
            //noinspection ResultOfMethodCallIgnored
            tempFile.delete();
            return null;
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

    private static AudioExtraMeta readFullMetadataAndCover(Context context, Uri uri, String fallbackFilename) {
        AudioExtraMeta meta = new AudioExtraMeta();
        meta.title = MediaFilterUtils.stripExtension(fallbackFilename);
        meta.artist = context.getString(R.string.unknown_artist);
        meta.album = context.getString(R.string.unknown_album);

        byte[] rawCover = null;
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
            rawCover = retriever.getEmbeddedPicture();
        } catch (Exception ignored) {
            // fallback values retained
        } finally {
            try {
                retriever.release();
            } catch (Exception ignored) {
                // ignore
            }
        }
        meta.coverPath = resolveAndCacheCoverBitmap(context, uri, rawCover);
        return meta;
    }

    public static String findSiblingLrcPath(String audioFilePath) {
        return findSiblingLrcPath(audioFilePath, null, null);
    }

    public static String findSiblingLrcPath(String audioFilePath, String title, String artist) {
        return findSiblingLrcPathCached(audioFilePath, title, artist, new HashMap<>());
    }

    public static String findSiblingLrcPathCached(
        String audioFilePath,
        String title,
        String artist,
        Map<String, SafLyricsIndex> dirCache
    ) {
        if (audioFilePath == null || audioFilePath.isEmpty() || audioFilePath.startsWith("content://")) {
            return null;
        }
        File audioFile = new File(audioFilePath);
        File parent = audioFile.getParentFile();
        if (parent == null) {
            return null;
        }
        String parentKey = parent.getAbsolutePath();
        SafLyricsIndex localIndex = dirCache.get(parentKey);
        if (localIndex == null) {
            localIndex = new SafLyricsIndex();
            if (parent.exists() && parent.isDirectory()) {
                List<File> searchDirs = new ArrayList<>(5);
                searchDirs.add(parent);
                for (String sub : new String[] { "Lyrics", "lyrics", "LRC", "lrc" }) {
                    File subDir = new File(parent, sub);
                    if (subDir.exists() && subDir.isDirectory()) {
                        searchDirs.add(subDir);
                    }
                }
                for (File dir : searchDirs) {
                    File[] files = dir.listFiles();
                    if (files == null) continue;
                    for (File f : files) {
                        String name = f.getName();
                        if (!MediaSyncUtils.isLyricsFileName(name)) {
                            continue;
                        }
                        if (f.isFile() && f.canRead()) {
                            addToSafLyricsIndex(localIndex, name, f.getAbsolutePath());
                        }
                    }
                }
            }
            dirCache.put(parentKey, localIndex);
        }
        if (localIndex.totalLyricsFiles == 0) {
            return null;
        }
        String baseName = MediaFilterUtils.stripExtension(audioFile.getName());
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
        Map<String, SafLyricsIndex> dirLyricsCache = new HashMap<>();
        Map<Long, String> lyricsUpdates = new HashMap<>();

        for (MusicDatabaseHelper.TrackLyricsStub track : tracks) {
            if (track.lyricsPath != null && track.lyricsPath.startsWith(internalLyricsPrefix)) {
                continue;
            }
            if (isLyricsPathAccessible(context, track.lyricsPath)) {
                continue;
            }

            String found = findSiblingLrcPathCached(track.filePath, track.title, track.artist, dirLyricsCache);
            if (found == null && safIndex.totalLyricsFiles > 0) {
                String stem = extractFileStem(track.filePath);
                found = resolveFromSafLyricsIndex(safIndex, stem, track.title, track.artist);
            }
            if (found != null && !found.equals(track.lyricsPath)) {
                lyricsUpdates.put(track.id, found);
            }
        }

        int matched = db.updateLyricsPathBatch(lyricsUpdates);

        JSObject res = new JSObject();
        res.put("matched", matched);
        res.put("totalLyricsFiles", safIndex.totalLyricsFiles);
        res.put("scannedTracks", tracks.size());
        return res;
    }

    @Nullable
    public static Set<Long> queryLiveMediaStoreIds(Context context) {
        Set<Long> ids = new HashSet<>();
        ContentResolver resolver = context.getContentResolver();
        Uri uri = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI;
        String[] projection = new String[] { MediaStore.Audio.Media._ID };
        try (Cursor cursor = resolver.query(uri, projection, null, null, null)) {
            if (cursor == null) {
                return null;
            }
            int idIdx = cursor.getColumnIndex(MediaStore.Audio.Media._ID);
            if (idIdx < 0) {
                return null;
            }
            while (cursor.moveToNext()) {
                long id = cursor.getLong(idIdx);
                if (id > 0L) {
                    ids.add(id);
                }
            }
            return ids;
        } catch (Exception e) {
            return null;
        }
    }

    public static boolean isTrackAccessibleFast(
        Context context,
        @Nullable String filePath,
        @Nullable String contentUri,
        @Nullable Set<Long> liveMediaStoreIds
    ) {
        if (contentUri != null && contentUri.startsWith("content://")) {
            long mediaId = MediaSyncUtils.extractMediaStoreAudioId(contentUri);
            if (mediaId > 0L && liveMediaStoreIds != null) {
                if (liveMediaStoreIds.contains(mediaId)) {
                    return true;
                }
                if (filePath != null && !filePath.isEmpty() && !filePath.startsWith("content://")) {
                    File f = new File(filePath);
                    return f.exists() && f.isFile();
                }
                return false;
            }
            try (
                android.os.ParcelFileDescriptor pfd = context
                    .getContentResolver()
                    .openFileDescriptor(Uri.parse(contentUri), "r")
            ) {
                if (pfd != null) return true;
            } catch (Exception ignored) {
                // fall through
            }
        }
        if (filePath != null && !filePath.isEmpty() && !filePath.startsWith("content://")) {
            File f = new File(filePath);
            return f.exists() && f.isFile();
        }
        return false;
    }

    public static List<Long> findMissingTrackIds(
        Context context,
        MusicDatabaseHelper db,
        @Nullable Set<Long> preloadedLiveIds
    ) {
        List<Long> missingIds = new ArrayList<>();
        Set<Long> liveIds = preloadedLiveIds != null ? preloadedLiveIds : queryLiveMediaStoreIds(context);
        if (liveIds == null) {
            return missingIds;
        }
        List<MusicDatabaseHelper.TrackExistenceStub> tracks = db.getAllTracksForExistenceCheck();
        for (MusicDatabaseHelper.TrackExistenceStub track : tracks) {
            if (!isTrackAccessibleFast(context, track.filePath, track.contentUri, liveIds)) {
                missingIds.add(track.id);
            }
        }
        return missingIds;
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
        return !MediaFilterUtils.isUnknownMetadataPlaceholder(val);
    }

    private static String normalizeLyricMatchKey(String raw) {
        if (raw == null) return "";
        String lower = raw.trim().toLowerCase(Locale.ROOT);
        return NORMALIZE_LYRIC_PATTERN.matcher(lower).replaceAll(" ").trim();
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

    public static final class ExtractedAudioInfo {
        public String coverPath = null;
        public Integer bitrate = null;
        public Integer sampleRate = null;
    }

    private static final class AudioExtraMeta {
        String title = "";
        String artist = "";
        String album = "";
        double durationSec = 0;
        Integer bitrate = null;
        Integer sampleRate = null;
        String coverPath = null;
    }
}
