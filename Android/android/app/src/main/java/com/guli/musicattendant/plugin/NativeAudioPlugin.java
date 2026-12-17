package com.guli.musicattendant.plugin;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MediaMetadata;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.session.MediaController;
import androidx.media3.session.SessionToken;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.common.util.concurrent.ListenableFuture;
import com.guli.musicattendant.R;
import com.guli.musicattendant.audio.MusicPlaybackService;
import com.guli.musicattendant.audio.QueueMutationUtils;
import com.guli.musicattendant.audio.VisualizerAudioProcessor;
import com.guli.musicattendant.display.DisplayFrameRateUtils;
import java.io.File;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;
import org.json.JSONObject;

@CapacitorPlugin(name = "NativeAudio")
public class NativeAudioPlugin extends Plugin {

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final List<Runnable> pendingControllerActions = new ArrayList<>();

    private ListenableFuture<MediaController> controllerFuture;
    private MediaController mediaController;

    private float targetVolume = 1.0f;
    private boolean isMuted = false;

    private long sleepTimerRemainingSec = 0L;
    private boolean sleepFinishCurrentTrack = false;
    private boolean pauseOnTrackTransition = false;
    private boolean gaplessPlayback = true;
    private boolean suppressingPlaylistMutationEvents = false;
    private final AtomicReference<int[][]> pendingVisualizerFrame = new AtomicReference<>();
    private final AtomicBoolean visualizerDispatchScheduled = new AtomicBoolean(false);
    private final Runnable visualizerDispatchRunnable = () -> {
        visualizerDispatchScheduled.set(false);
        int[][] frame = pendingVisualizerFrame.getAndSet(null);
        if (frame != null && frame.length == 2) {
            emitVisualizerData(frame[0], frame[1]);
        }
    };

    private final Runnable gapResumeRunnable = () -> {
        if (mediaController != null) {
            mediaController.play();
        }
    };

    private final Runnable positionPollRunnable = new Runnable() {
        @Override
        public void run() {
            if (mediaController != null && mediaController.isPlaying()) {
                emitPositionUpdate();
                mainHandler.postDelayed(this, 250L);
            }
        }
    };

    private final Runnable sleepTickRunnable = new Runnable() {
        @Override
        public void run() {
            if (sleepTimerRemainingSec <= 0L) {
                return;
            }
            sleepTimerRemainingSec--;
            emitSleepTimerTick();
            if (sleepTimerRemainingSec <= 0L) {
                if (sleepFinishCurrentTrack && mediaController != null && mediaController.isPlaying()) {
                    pauseOnTrackTransition = true;
                } else {
                    if (mediaController != null) {
                        mediaController.pause();
                    }
                    sleepFinishCurrentTrack = false;
                    pauseOnTrackTransition = false;
                    emitSleepTimerTick();
                }
            } else {
                mainHandler.postDelayed(this, 1000L);
            }
        }
    };

    private final Player.Listener playerListener = new Player.Listener() {
        @Override
        public void onIsPlayingChanged(boolean isPlaying) {
            if (!suppressingPlaylistMutationEvents) {
                emitPlaybackStateChanged();
            }
            mainHandler.removeCallbacks(positionPollRunnable);
            if (isPlaying) {
                mainHandler.post(positionPollRunnable);
            }
        }

        @Override
        public void onPlaybackStateChanged(int playbackState) {
            if (!suppressingPlaylistMutationEvents) {
                emitPlaybackStateChanged();
            }
            if (playbackState == Player.STATE_ENDED) {
                if (pauseOnTrackTransition) {
                    pauseOnTrackTransition = false;
                    sleepFinishCurrentTrack = false;
                    sleepTimerRemainingSec = 0L;
                    emitSleepTimerTick();
                }
                notifyListeners("queueEnded", new JSObject());
            }
        }

        @Override
        public void onMediaItemTransition(@Nullable MediaItem mediaItem, int reason) {
            if (
                suppressingPlaylistMutationEvents &&
                reason == Player.MEDIA_ITEM_TRANSITION_REASON_PLAYLIST_CHANGED
            ) {
                return;
            }
            mainHandler.removeCallbacks(gapResumeRunnable);
            if (
                pauseOnTrackTransition &&
                (reason == Player.MEDIA_ITEM_TRANSITION_REASON_AUTO ||
                    reason == Player.MEDIA_ITEM_TRANSITION_REASON_REPEAT)
            ) {
                pauseOnTrackTransition = false;
                sleepFinishCurrentTrack = false;
                sleepTimerRemainingSec = 0L;
                if (mediaController != null) {
                    mediaController.pause();
                }
                emitSleepTimerTick();
            } else if (
                !gaplessPlayback &&
                reason == Player.MEDIA_ITEM_TRANSITION_REASON_AUTO &&
                mediaController != null &&
                mediaController.getPlayWhenReady()
            ) {
                mediaController.pause();
                mainHandler.postDelayed(gapResumeRunnable, 180L);
            }
            emitTrackChanged(mediaItem, mapTransitionReason(reason));
        }

        @Override
        public void onPlayerError(@NonNull PlaybackException error) {
            JSObject err = new JSObject();
            err.put("message", error.getMessage() != null ? error.getMessage() : "");
            notifyListeners("audioError", err);
        }
    };

    @Override
    public void load() {
        MusicPlaybackService.setForegroundUiAttached(true);
        VisualizerAudioProcessor.setSharedListener((frequency, waveform) -> {
            pendingVisualizerFrame.set(new int[][] { frequency, waveform });
            if (visualizerDispatchScheduled.compareAndSet(false, true)) {
                mainHandler.post(visualizerDispatchRunnable);
            }
        });
        mainHandler.post(this::connectController);
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        MusicPlaybackService.setForegroundUiAttached(true);
    }

    @Override
    protected void handleOnPause() {
        MusicPlaybackService.setForegroundUiAttached(false);
        super.handleOnPause();
    }

    private void connectController() {
        if (controllerFuture != null) {
            return;
        }
        SessionToken sessionToken = new SessionToken(
            getContext(),
            new ComponentName(getContext(), MusicPlaybackService.class)
        );
        controllerFuture = new MediaController.Builder(getContext(), sessionToken).buildAsync();
        controllerFuture.addListener(
            () -> {
                try {
                    mediaController = controllerFuture.get();
                    mediaController.addListener(playerListener);
                    applyVolume();
                    List<Runnable> actions = new ArrayList<>(pendingControllerActions);
                    pendingControllerActions.clear();
                    for (Runnable action : actions) {
                        action.run();
                    }
                } catch (Exception e) {
                    JSObject err = new JSObject();
                    err.put("message", e.getMessage() != null ? e.getMessage() : "");
                    notifyListeners("audioError", err);
                }
            },
            ContextCompat.getMainExecutor(getContext())
        );
    }

    private void withController(Runnable action) {
        mainHandler.post(() -> {
            if (mediaController != null) {
                action.run();
            } else {
                pendingControllerActions.add(action);
                connectController();
            }
        });
    }

    @Override
    protected void handleOnDestroy() {
        Activity activity = getActivity();
        boolean isExitingApp = activity != null && activity.isFinishing() && !activity.isChangingConfigurations();
        MusicPlaybackService.setForegroundUiAttached(false);
        VisualizerAudioProcessor.setSharedEnabled(false, DisplayFrameRateUtils.DEFAULT_FRAME_RATE);
        VisualizerAudioProcessor.setSharedListener(null);
        pendingVisualizerFrame.set(null);
        visualizerDispatchScheduled.set(false);
        mainHandler.removeCallbacks(visualizerDispatchRunnable);
        mainHandler.removeCallbacks(positionPollRunnable);
        mainHandler.removeCallbacks(sleepTickRunnable);
        mainHandler.removeCallbacks(gapResumeRunnable);
        if (mediaController != null) {
            mediaController.removeListener(playerListener);
            if (isExitingApp) {
                mediaController.setPlayWhenReady(false);
                mediaController.stop();
                mediaController.clearMediaItems();
            }
        }
        if (controllerFuture != null) {
            MediaController.releaseFuture(controllerFuture);
            controllerFuture = null;
            mediaController = null;
        }
        if (isExitingApp) {
            Context context = getContext();
            if (context != null) {
                context.stopService(new Intent(context, MusicPlaybackService.class));
            }
        }
        super.handleOnDestroy();
    }

    @PluginMethod
    public void setQueue(PluginCall call) {
        JSArray tracks = call.getArray("tracks");
        int startIndex = PluginParamUtils.getInt(call, "startIndex", 0);
        boolean autoPlay = Boolean.TRUE.equals(call.getBoolean("autoPlay", false));
        long startPositionMs = Math.max(0L, Math.round(call.getDouble("startPositionSec", 0.0) * 1000.0));

        int safeVerifyIndex = tracks != null && tracks.length() > 0
            ? Math.max(0, Math.min(startIndex, tracks.length() - 1))
            : -1;
        List<MediaItem> mediaItems = buildMediaItems(tracks, safeVerifyIndex);
        withController(() -> {
            mainHandler.removeCallbacks(gapResumeRunnable);
            if (mediaItems.isEmpty()) {
                mediaController.stop();
                mediaController.clearMediaItems();
                emitPlaybackStateChanged();
                call.resolve();
                return;
            }
            int safeIndex = Math.max(0, Math.min(startIndex, mediaItems.size() - 1));
            mediaController.setMediaItems(mediaItems, safeIndex, startPositionMs);
            mediaController.prepare();
            mediaController.setPlayWhenReady(autoPlay);
            applyVolume();
            emitTrackChanged(mediaController.getCurrentMediaItem(), "playlist_changed");
            emitPlaybackStateChanged();
            call.resolve();
        });
    }

    @PluginMethod
    public void replaceQueuePreservingCurrent(PluginCall call) {
        JSArray tracks = call.getArray("tracks");
        int requestedIndex = PluginParamUtils.getInt(call, "currentIndex", 0);
        Long currentTrackIdObj = PluginParamUtils.coerceLong(call.getData().opt("currentTrackId"));
        String expectedMediaId = currentTrackIdObj != null ? String.valueOf(currentTrackIdObj) : null;
        boolean autoPlay = Boolean.TRUE.equals(call.getBoolean("autoPlay", false));
        long startPositionMs = Math.max(0L, Math.round(call.getDouble("startPositionSec", 0.0) * 1000.0));

        List<MediaItem> mediaItems = buildMediaItems(tracks, -1);
        List<String> mediaIds = new ArrayList<>(mediaItems.size());
        for (MediaItem item : mediaItems) {
            mediaIds.add(item.mediaId);
        }
        int targetIndex = QueueMutationUtils.resolveTargetIndex(mediaIds, requestedIndex, expectedMediaId);

        withController(() -> {
            if (mediaItems.isEmpty()) {
                mainHandler.removeCallbacks(gapResumeRunnable);
                mediaController.stop();
                mediaController.clearMediaItems();
                emitPlaybackStateChanged();
                call.resolve();
                return;
            }

            MediaItem activeItem = mediaController.getCurrentMediaItem();
            int oldIdx = mediaController.getCurrentMediaItemIndex();
            int count = mediaController.getMediaItemCount();
            int playbackState = mediaController.getPlaybackState();
            String activeMediaId = activeItem != null ? activeItem.mediaId : null;
            String targetMediaId = (targetIndex >= 0 && targetIndex < mediaItems.size())
                ? mediaItems.get(targetIndex).mediaId
                : null;

            if (
                QueueMutationUtils.canPreserveActiveItem(
                    activeMediaId,
                    oldIdx,
                    count,
                    playbackState,
                    Player.STATE_IDLE,
                    targetMediaId,
                    targetIndex,
                    mediaItems.size()
                )
            ) {
                suppressingPlaylistMutationEvents = true;
                try {
                    if (oldIdx + 1 < count) {
                        mediaController.removeMediaItems(oldIdx + 1, count);
                    }
                    if (oldIdx > 0) {
                        mediaController.removeMediaItems(0, oldIdx);
                    }
                    if (targetIndex > 0) {
                        mediaController.addMediaItems(
                            0,
                            new ArrayList<>(mediaItems.subList(0, targetIndex))
                        );
                    }
                    if (targetIndex + 1 < mediaItems.size()) {
                        mediaController.addMediaItems(
                            new ArrayList<>(mediaItems.subList(targetIndex + 1, mediaItems.size()))
                        );
                    }
                } finally {
                    suppressingPlaylistMutationEvents = false;
                }
                call.resolve();
                return;
            }

            mainHandler.removeCallbacks(gapResumeRunnable);
            int safeIndex = Math.max(
                0,
                Math.min(targetIndex >= 0 ? targetIndex : requestedIndex, mediaItems.size() - 1)
            );
            mediaController.setMediaItems(mediaItems, safeIndex, startPositionMs);
            mediaController.prepare();
            mediaController.setPlayWhenReady(autoPlay);
            applyVolume();
            emitTrackChanged(mediaController.getCurrentMediaItem(), "playlist_changed");
            emitPlaybackStateChanged();
            call.resolve();
        });
    }

    @PluginMethod
    public void addQueueItem(PluginCall call) {
        JSObject track = call.getObject("track");
        Integer index = PluginParamUtils.getIntNullable(call, "index");
        MediaItem item = buildMediaItem(track, true);
        withController(() -> {
            if (item != null) {
                int count = mediaController.getMediaItemCount();
                if (index != null && index >= 0 && index <= count) {
                    mediaController.addMediaItem(index, item);
                } else {
                    mediaController.addMediaItem(item);
                }
                mediaController.prepare();
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void removeQueueItem(PluginCall call) {
        int index = PluginParamUtils.getInt(call, "index", -1);
        withController(() -> {
            int count = mediaController.getMediaItemCount();
            if (index >= 0 && index < count) {
                mediaController.removeMediaItem(index);
                emitPlaybackStateChanged();
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void moveQueueItem(PluginCall call) {
        int fromIndex = PluginParamUtils.getInt(call, "fromIndex", -1);
        int toIndex = PluginParamUtils.getInt(call, "toIndex", -1);
        withController(() -> {
            int count = mediaController.getMediaItemCount();
            if (
                fromIndex >= 0 &&
                fromIndex < count &&
                toIndex >= 0 &&
                toIndex < count &&
                fromIndex != toIndex
            ) {
                mediaController.moveMediaItem(fromIndex, toIndex);
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void playTrackAt(PluginCall call) {
        int index = PluginParamUtils.getInt(call, "index", 0);
        boolean autoPlay = Boolean.TRUE.equals(call.getBoolean("autoPlay", true));
        withController(() -> {
            mainHandler.removeCallbacks(gapResumeRunnable);
            int count = mediaController.getMediaItemCount();
            if (count > 0 && index >= 0 && index < count) {
                mediaController.seekToDefaultPosition(index);
                mediaController.setPlayWhenReady(autoPlay);
                mediaController.prepare();
                emitTrackChanged(mediaController.getCurrentMediaItem(), "seek");
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void play(PluginCall call) {
        withController(() -> {
            mainHandler.removeCallbacks(gapResumeRunnable);
            mediaController.prepare();
            mediaController.play();
            call.resolve();
        });
    }

    @PluginMethod
    public void pause(PluginCall call) {
        withController(() -> {
            mainHandler.removeCallbacks(gapResumeRunnable);
            mediaController.pause();
            call.resolve();
        });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        withController(() -> {
            mainHandler.removeCallbacks(gapResumeRunnable);
            mediaController.pause();
            mediaController.seekTo(0L);
            emitPlaybackStateChanged();
            call.resolve();
        });
    }

    @PluginMethod
    public void seekTo(PluginCall call) {
        double positionSec = call.getDouble("position", 0.0);
        long posMs = Math.max(0L, Math.round(positionSec * 1000.0));
        withController(() -> {
            mainHandler.removeCallbacks(gapResumeRunnable);
            mediaController.seekTo(posMs);
            emitPositionUpdate();
            call.resolve();
        });
    }

    @PluginMethod
    public void next(PluginCall call) {
        withController(() -> {
            if (mediaController.hasNextMediaItem()) {
                mediaController.seekToNextMediaItem();
                mediaController.play();
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void previous(PluginCall call) {
        withController(() -> {
            if (mediaController.hasPreviousMediaItem()) {
                mediaController.seekToPreviousMediaItem();
                mediaController.play();
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void setPlayMode(PluginCall call) {
        String mode = call.getString("mode", "sequence");
        withController(() -> {
            switch (mode) {
                case "single":
                    mediaController.setRepeatMode(Player.REPEAT_MODE_ONE);
                    break;
                case "loop":
                case "random":
                    // Queue is shuffled by the store in random mode so visual queue matches playback order
                    mediaController.setRepeatMode(Player.REPEAT_MODE_ALL);
                    break;
                default:
                    mediaController.setRepeatMode(Player.REPEAT_MODE_OFF);
                    break;
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void setVolume(PluginCall call) {
        Double vol = call.getDouble("volume", 1.0);
        targetVolume = (float) Math.max(0.0, Math.min(1.0, vol != null ? vol : 1.0));
        withController(() -> {
            applyVolume();
            call.resolve();
        });
    }

    @PluginMethod
    public void setMuted(PluginCall call) {
        isMuted = Boolean.TRUE.equals(call.getBoolean("muted", false));
        withController(() -> {
            applyVolume();
            call.resolve();
        });
    }

    @PluginMethod
    public void getPlaybackState(PluginCall call) {
        withController(() -> call.resolve(buildPlaybackStateObject()));
    }

    @PluginMethod
    public void setSleepTimer(PluginCall call) {
        int minutes = PluginParamUtils.getInt(call, "minutes", 0);
        boolean finishTrack = Boolean.TRUE.equals(call.getBoolean("finishCurrentTrack", false));

        mainHandler.post(() -> {
            mainHandler.removeCallbacks(sleepTickRunnable);
            if (minutes <= 0 && !finishTrack) {
                sleepTimerRemainingSec = 0L;
                sleepFinishCurrentTrack = false;
                pauseOnTrackTransition = false;
                emitSleepTimerTick();
                call.resolve();
                return;
            }
            if (minutes <= 0 && finishTrack) {
                sleepTimerRemainingSec = 0L;
                sleepFinishCurrentTrack = true;
                pauseOnTrackTransition = true;
                emitSleepTimerTick();
                call.resolve();
                return;
            }

            sleepTimerRemainingSec = minutes * 60L;
            sleepFinishCurrentTrack = finishTrack;
            pauseOnTrackTransition = false;
            emitSleepTimerTick();
            mainHandler.postDelayed(sleepTickRunnable, 1000L);
            call.resolve();
        });
    }

    @PluginMethod
    public void cancelSleepTimer(PluginCall call) {
        mainHandler.post(() -> {
            mainHandler.removeCallbacks(sleepTickRunnable);
            sleepTimerRemainingSec = 0L;
            sleepFinishCurrentTrack = false;
            pauseOnTrackTransition = false;
            emitSleepTimerTick();
            call.resolve();
        });
    }

    @PluginMethod
    public void setVisualizerEnabled(PluginCall call) {
        boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
        int fps = DisplayFrameRateUtils.normalizeFrameRate(
            PluginParamUtils.getInt(call, "fps", DisplayFrameRateUtils.DEFAULT_FRAME_RATE)
        );
        VisualizerAudioProcessor.setSharedEnabled(enabled, fps);
        call.resolve();
    }

    @PluginMethod
    public void setGaplessPlayback(PluginCall call) {
        gaplessPlayback = Boolean.TRUE.equals(call.getBoolean("enabled", true));
        if (gaplessPlayback) {
            mainHandler.removeCallbacks(gapResumeRunnable);
        }
        call.resolve();
    }

    private void applyVolume() {
        if (mediaController != null) {
            mediaController.setVolume(isMuted ? 0.0f : targetVolume);
        }
    }

    private List<MediaItem> buildMediaItems(JSArray tracks, int verifyIndex) {
        List<MediaItem> items = new ArrayList<>();
        if (tracks == null) return items;

        for (int i = 0; i < tracks.length(); i++) {
            JSONObject obj = tracks.optJSONObject(i);
            MediaItem item = buildMediaItem(obj, i == verifyIndex);
            if (item != null) {
                items.add(item);
            }
        }
        return items;
    }

    @Nullable
    private MediaItem buildMediaItem(@Nullable JSONObject obj, boolean verifyCoverFile) {
        if (obj == null) return null;

        Long idObj = PluginParamUtils.coerceLong(obj.opt("id"));
        long id = idObj != null ? idObj : -1L;
        String rawTitle = PluginParamUtils.optNonNullString(obj, "title").trim();
        String rawArtist = PluginParamUtils.optNonNullString(obj, "artist").trim();
        String rawAlbum = PluginParamUtils.optNonNullString(obj, "album").trim();
        String title = !rawTitle.isEmpty() ? rawTitle : getContext().getString(R.string.unknown_title);
        String artist = !rawArtist.isEmpty() ? rawArtist : getContext().getString(R.string.unknown_artist);
        String album = !rawAlbum.isEmpty() ? rawAlbum : getContext().getString(R.string.unknown_album);
        String contentUri = PluginParamUtils.optNonNullString(obj, "content_uri");
        String filePath = PluginParamUtils.optNonNullString(obj, "file_path");
        String coverPath = PluginParamUtils.optNonNullString(obj, "cover_path");

        Uri mediaUri = resolveMediaUri(contentUri, filePath);
        if (mediaUri == null) return null;

        MediaMetadata.Builder metaBuilder = new MediaMetadata.Builder()
            .setTitle(title)
            .setArtist(artist)
            .setAlbumTitle(album);

        if (!coverPath.isEmpty()) {
            if (
                coverPath.startsWith("content://") ||
                coverPath.startsWith("file://") ||
                coverPath.startsWith("http://") ||
                coverPath.startsWith("https://")
            ) {
                metaBuilder.setArtworkUri(Uri.parse(coverPath));
            } else {
                File coverFile = new File(coverPath);
                if (!verifyCoverFile || coverFile.exists()) {
                    metaBuilder.setArtworkUri(Uri.fromFile(coverFile));
                }
            }
        }

        return new MediaItem.Builder()
            .setMediaId(String.valueOf(id))
            .setUri(mediaUri)
            .setMediaMetadata(metaBuilder.build())
            .build();
    }

    private Uri resolveMediaUri(String contentUri, String filePath) {
        if (contentUri != null && !contentUri.isEmpty()) {
            return Uri.parse(contentUri);
        }
        if (filePath != null && !filePath.isEmpty()) {
            if (
                filePath.startsWith("content://") ||
                filePath.startsWith("file://") ||
                filePath.startsWith("http://") ||
                filePath.startsWith("https://")
            ) {
                return Uri.parse(filePath);
            }
            return Uri.fromFile(new File(filePath));
        }
        return null;
    }

    private JSObject buildPlaybackStateObject() {
        JSObject state = new JSObject();
        if (mediaController == null) {
            state.put("isPlaying", false);
            state.put("isBuffering", false);
            state.put("currentTime", 0);
            state.put("duration", 0);
            state.put("currentIndex", -1);
            state.put("currentTrackId", JSObject.NULL);
            return state;
        }
        long posMs = Math.max(0L, mediaController.getCurrentPosition());
        long durMs = mediaController.getDuration();
        double durSec = durMs > 0 ? durMs / 1000.0 : 0.0;
        MediaItem currentItem = mediaController.getCurrentMediaItem();

        state.put("isPlaying", mediaController.isPlaying());
        state.put("isBuffering", mediaController.getPlaybackState() == Player.STATE_BUFFERING);
        state.put("currentTime", posMs / 1000.0);
        state.put("duration", durSec);
        state.put("currentIndex", mediaController.getCurrentMediaItemIndex());
        state.put("currentTrackId", parseTrackId(currentItem));
        return state;
    }

    private Object parseTrackId(@Nullable MediaItem item) {
        if (item == null || item.mediaId.isEmpty()) {
            return JSObject.NULL;
        }
        try {
            return Long.parseLong(item.mediaId);
        } catch (NumberFormatException e) {
            return JSObject.NULL;
        }
    }

    private void emitPlaybackStateChanged() {
        notifyListeners("playbackStateChanged", buildPlaybackStateObject());
    }

    private void emitPositionUpdate() {
        if (mediaController == null) return;
        long posMs = Math.max(0L, mediaController.getCurrentPosition());
        long durMs = mediaController.getDuration();
        JSObject data = new JSObject();
        data.put("currentTime", posMs / 1000.0);
        data.put("duration", durMs > 0 ? durMs / 1000.0 : 0.0);
        notifyListeners("positionUpdate", data);
    }

    private void emitTrackChanged(@Nullable MediaItem item, String reason) {
        if (mediaController == null) return;
        long durMs = mediaController.getDuration();
        JSObject data = new JSObject();
        data.put("currentIndex", mediaController.getCurrentMediaItemIndex());
        data.put("currentTrackId", parseTrackId(item));
        data.put("duration", durMs > 0 ? durMs / 1000.0 : 0.0);
        data.put("reason", reason);
        data.put("playWhenReady", mediaController.getPlayWhenReady());
        notifyListeners("trackChanged", data);
    }

    private String mapTransitionReason(int reason) {
        switch (reason) {
            case Player.MEDIA_ITEM_TRANSITION_REASON_REPEAT:
                return "repeat";
            case Player.MEDIA_ITEM_TRANSITION_REASON_SEEK:
                return "seek";
            case Player.MEDIA_ITEM_TRANSITION_REASON_PLAYLIST_CHANGED:
                return "playlist_changed";
            default:
                return "auto";
        }
    }

    private void emitSleepTimerTick() {
        JSObject data = new JSObject();
        data.put("remainingSeconds", sleepTimerRemainingSec);
        data.put("finishCurrentTrack", sleepFinishCurrentTrack);
        notifyListeners("sleepTimerTick", data);
    }

    private void emitVisualizerData(int[] frequency, int[] waveform) {
        JSArray freqArr = new JSArray();
        for (int v : frequency) {
            freqArr.put(v);
        }
        JSArray waveArr = new JSArray();
        for (int v : waveform) {
            waveArr.put(v);
        }
        JSObject data = new JSObject();
        data.put("frequency", freqArr);
        data.put("waveform", waveArr);
        notifyListeners("visualizerData", data);
    }
}
