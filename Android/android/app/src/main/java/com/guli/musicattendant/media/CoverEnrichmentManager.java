package com.guli.musicattendant.media;

import android.content.Context;
import android.net.Uri;
import androidx.annotation.Nullable;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.guli.musicattendant.db.MusicDatabaseHelper;
import java.io.File;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Extracts album artwork and missing audio stream metadata asynchronously on low-priority
 * background threads, with content-addressed file deduplication and on-demand prioritization.
 */
public final class CoverEnrichmentManager {

    public interface CoverUpdateListener {
        void onCoversUpdated(JSArray updates);
    }

    private static final int FETCH_CHUNK_SIZE = 48;
    private static final int FLUSH_BATCH_SIZE = 12;
    private static final long FLUSH_INTERVAL_MS = 300L;

    private final ExecutorService bgExecutor = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(r, "GuliCoverBg");
        t.setDaemon(true);
        t.setPriority(Thread.MIN_PRIORITY + 1);
        return t;
    });

    private final ExecutorService priorityExecutor = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(r, "GuliCoverPriority");
        t.setDaemon(true);
        t.setPriority(Thread.NORM_PRIORITY);
        return t;
    });

    private final AtomicInteger cacheGeneration = new AtomicInteger(0);
    private final AtomicBoolean bgRunning = new AtomicBoolean(false);
    private final AtomicBoolean bgReschedule = new AtomicBoolean(false);
    private volatile boolean shutdownRequested = false;

    public boolean enqueuePending(
        Context context,
        MusicDatabaseHelper db,
        @Nullable CoverUpdateListener listener
    ) {
        if (shutdownRequested || context == null || db == null) {
            return false;
        }
        if (!bgRunning.compareAndSet(false, true)) {
            bgReschedule.set(true);
            return true;
        }
        final Context appContext = context.getApplicationContext();
        bgExecutor.execute(() -> {
            try {
                processPendingLoop(appContext, db, listener);
            } finally {
                bgRunning.set(false);
                if (
                    bgReschedule.compareAndSet(true, false) &&
                    !shutdownRequested &&
                    db.hasTracksPendingCover()
                ) {
                    enqueuePending(appContext, db, listener);
                }
            }
        });
        return true;
    }

    public void prioritizeTrackAsync(
        Context context,
        MusicDatabaseHelper db,
        long trackId,
        @Nullable CoverUpdateListener listener,
        @Nullable java.util.function.Consumer<String> onComplete
    ) {
        if (shutdownRequested || context == null || db == null) {
            if (onComplete != null) onComplete.accept(null);
            return;
        }
        final Context appContext = context.getApplicationContext();
        priorityExecutor.execute(() -> {
            String path = prioritizeTrack(appContext, db, trackId, listener);
            if (onComplete != null) {
                onComplete.accept(path);
            }
        });
    }

    @Nullable
    public String prioritizeTrack(
        Context context,
        MusicDatabaseHelper db,
        long trackId,
        @Nullable CoverUpdateListener listener
    ) {
        if (shutdownRequested || context == null || db == null || trackId <= 0L) {
            return null;
        }
        final int startGen = cacheGeneration.get();
        MusicDatabaseHelper.TrackCoverStub track = db.getTrackForCover(trackId);
        if (track == null) {
            return null;
        }
        if (track.coverPath != null && !track.coverPath.isEmpty()) {
            File existing = new File(track.coverPath);
            if (existing.exists() && existing.length() > 0L) {
                return track.coverPath;
            }
        }

        Uri audioUri = resolveUri(track.contentUri, track.filePath);
        boolean needBitrate = track.bitrate == null || track.bitrate <= 0;
        boolean needSampleRate = track.sampleRate == null || track.sampleRate <= 0;
        MediaStoreScanner.ExtractedAudioInfo info = MediaStoreScanner.extractCoverAndAudioMeta(
            context.getApplicationContext(),
            audioUri,
            track.filePath,
            needBitrate,
            needSampleRate
        );

        if (shutdownRequested || cacheGeneration.get() != startGen) {
            return null;
        }

        db.updateTrackCoversBatch(
            Collections.singletonList(
                new MusicDatabaseHelper.CoverEnrichmentPatch(
                    track.id,
                    info.coverPath,
                    info.bitrate,
                    info.sampleRate
                )
            )
        );

        if (
            listener != null &&
            (info.coverPath != null || info.bitrate != null || info.sampleRate != null)
        ) {
            JSArray updates = new JSArray();
            updates.put(buildUpdateObject(track.id, info.coverPath, info.bitrate, info.sampleRate));
            listener.onCoversUpdated(updates);
        }
        return info.coverPath;
    }

    public void invalidateCacheAndCancel() {
        cacheGeneration.incrementAndGet();
        bgReschedule.set(false);
    }

    public void shutdown() {
        shutdownRequested = true;
        cacheGeneration.incrementAndGet();
        bgReschedule.set(false);
        bgExecutor.shutdownNow();
        priorityExecutor.shutdownNow();
    }

    private void processPendingLoop(
        Context appContext,
        MusicDatabaseHelper db,
        @Nullable CoverUpdateListener listener
    ) {
        final int startGen = cacheGeneration.get();
        while (!shutdownRequested && cacheGeneration.get() == startGen) {
            List<MusicDatabaseHelper.TrackCoverStub> chunk = db.getTracksPendingCover(FETCH_CHUNK_SIZE);
            if (chunk.isEmpty()) {
                break;
            }

            List<MusicDatabaseHelper.CoverEnrichmentPatch> dbBatch = new ArrayList<>(FLUSH_BATCH_SIZE);
            JSArray eventUpdates = new JSArray();
            long lastFlushMs = System.currentTimeMillis();

            for (MusicDatabaseHelper.TrackCoverStub track : chunk) {
                if (shutdownRequested || cacheGeneration.get() != startGen) {
                    break;
                }

                String resolvedCover = null;
                Integer resolvedBitrate = null;
                Integer resolvedSampleRate = null;

                if (track.coverPath != null && !track.coverPath.isEmpty()) {
                    File existing = new File(track.coverPath);
                    if (existing.exists() && existing.length() > 0L) {
                        resolvedCover = track.coverPath;
                    }
                }

                if (resolvedCover == null) {
                    Uri audioUri = resolveUri(track.contentUri, track.filePath);
                    boolean needBitrate = track.bitrate == null || track.bitrate <= 0;
                    boolean needSampleRate = track.sampleRate == null || track.sampleRate <= 0;
                    MediaStoreScanner.ExtractedAudioInfo info = MediaStoreScanner.extractCoverAndAudioMeta(
                        appContext,
                        audioUri,
                        track.filePath,
                        needBitrate,
                        needSampleRate
                    );
                    resolvedCover = info.coverPath;
                    resolvedBitrate = info.bitrate;
                    resolvedSampleRate = info.sampleRate;
                }

                dbBatch.add(
                    new MusicDatabaseHelper.CoverEnrichmentPatch(
                        track.id,
                        resolvedCover,
                        resolvedBitrate,
                        resolvedSampleRate
                    )
                );

                if (resolvedCover != null || resolvedBitrate != null || resolvedSampleRate != null) {
                    eventUpdates.put(
                        buildUpdateObject(track.id, resolvedCover, resolvedBitrate, resolvedSampleRate)
                    );
                }

                long nowMs = System.currentTimeMillis();
                if (
                    dbBatch.size() >= FLUSH_BATCH_SIZE ||
                    (!dbBatch.isEmpty() && (nowMs - lastFlushMs) >= FLUSH_INTERVAL_MS)
                ) {
                    if (shutdownRequested || cacheGeneration.get() != startGen) {
                        break;
                    }
                    db.updateTrackCoversBatch(dbBatch);
                    if (listener != null && eventUpdates.length() > 0) {
                        listener.onCoversUpdated(eventUpdates);
                    }
                    dbBatch.clear();
                    eventUpdates = new JSArray();
                    lastFlushMs = nowMs;
                }
            }

            if (!dbBatch.isEmpty() && !shutdownRequested && cacheGeneration.get() == startGen) {
                db.updateTrackCoversBatch(dbBatch);
                if (listener != null && eventUpdates.length() > 0) {
                    listener.onCoversUpdated(eventUpdates);
                }
            }
        }
    }

    private static JSObject buildUpdateObject(
        long id,
        @Nullable String coverPath,
        @Nullable Integer bitrate,
        @Nullable Integer sampleRate
    ) {
        JSObject obj = new JSObject();
        obj.put("id", id);
        obj.put("cover_path", coverPath != null ? coverPath : JSObject.NULL);
        if (bitrate != null && bitrate > 0) {
            obj.put("bitrate", bitrate);
        }
        if (sampleRate != null && sampleRate > 0) {
            obj.put("sample_rate", sampleRate);
        }
        return obj;
    }

    @Nullable
    private static Uri resolveUri(@Nullable String contentUri, @Nullable String filePath) {
        if (contentUri != null && !contentUri.isEmpty()) {
            return Uri.parse(contentUri);
        }
        if (filePath != null && !filePath.isEmpty()) {
            if (filePath.startsWith("content://") || filePath.startsWith("file://")) {
                return Uri.parse(filePath);
            }
            return Uri.fromFile(new File(filePath));
        }
        return null;
    }
}
