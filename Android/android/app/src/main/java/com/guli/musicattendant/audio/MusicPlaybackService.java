package com.guli.musicattendant.audio;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.annotation.OptIn;
import androidx.core.app.ServiceCompat;
import androidx.media3.common.AudioAttributes;
import androidx.media3.common.C;
import androidx.media3.common.Player;
import androidx.media3.common.audio.AudioProcessor;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.exoplayer.DefaultRenderersFactory;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.exoplayer.audio.AudioSink;
import androidx.media3.exoplayer.audio.DefaultAudioSink;
import androidx.media3.session.MediaSession;
import androidx.media3.session.MediaSessionService;
import com.guli.musicattendant.MainActivity;
import com.guli.musicattendant.db.MusicDatabaseHelper;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Foreground Media3 MediaSessionService powering background audio playback,
 * lock-screen / notification controls, Bluetooth AVRCP headset buttons, and Audio Focus.
 */
public class MusicPlaybackService extends MediaSessionService {

    private static volatile boolean foregroundUiAttached = false;

    public static void setForegroundUiAttached(boolean attached) {
        foregroundUiAttached = attached;
    }

    private MediaSession mediaSession;
    private ExoPlayer exoPlayer;
    private final ExecutorService historyExecutor = Executors.newSingleThreadExecutor();
    private final Player.Listener servicePlayerListener = new Player.Listener() {
        @Override
        public void onMediaItemTransition(@Nullable androidx.media3.common.MediaItem mediaItem, int reason) {
            if (foregroundUiAttached || exoPlayer == null || !exoPlayer.getPlayWhenReady() || mediaItem == null) {
                return;
            }
            if (
                reason != Player.MEDIA_ITEM_TRANSITION_REASON_AUTO &&
                reason != Player.MEDIA_ITEM_TRANSITION_REASON_REPEAT &&
                reason != Player.MEDIA_ITEM_TRANSITION_REASON_SEEK
            ) {
                return;
            }
            String mediaId = mediaItem.mediaId;
            if (mediaId.isEmpty()) {
                return;
            }
            try {
                long trackId = Long.parseLong(mediaId);
                if (trackId > 0) {
                    historyExecutor.execute(() ->
                        MusicDatabaseHelper.getInstance(getApplicationContext()).incrementPlayCount(trackId)
                    );
                }
            } catch (NumberFormatException ignored) {
                // Ignore non-numeric media IDs
            }
        }
    };

    @OptIn(markerClass = UnstableApi.class)
    @Override
    public void onCreate() {
        super.onCreate();

        AudioAttributes audioAttributes = new AudioAttributes.Builder()
            .setUsage(C.USAGE_MEDIA)
            .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
            .build();

        VisualizerAudioProcessor visualizerProcessor = new VisualizerAudioProcessor();
        DefaultRenderersFactory renderersFactory = new DefaultRenderersFactory(this) {
            @Nullable
            @Override
            protected AudioSink buildAudioSink(
                @NonNull Context context,
                boolean enableFloatOutput,
                boolean enableAudioTrackPlaybackParams
            ) {
                return new DefaultAudioSink.Builder(context)
                    .setEnableFloatOutput(enableFloatOutput)
                    .setEnableAudioTrackPlaybackParams(enableAudioTrackPlaybackParams)
                    .setAudioProcessors(new AudioProcessor[] { visualizerProcessor })
                    .build();
            }
        };

        exoPlayer = new ExoPlayer.Builder(this, renderersFactory)
            .setAudioAttributes(audioAttributes, true)
            .setHandleAudioBecomingNoisy(true)
            .build();
        exoPlayer.addListener(servicePlayerListener);

        Intent openAppIntent = new Intent(this, MainActivity.class);
        PendingIntent sessionActivityPendingIntent = PendingIntent.getActivity(
            this,
            0,
            openAppIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        mediaSession = new MediaSession.Builder(this, exoPlayer)
            .setSessionActivity(sessionActivityPendingIntent)
            .build();
    }

    @Nullable
    @Override
    public MediaSession onGetSession(@NonNull MediaSession.ControllerInfo controllerInfo) {
        return mediaSession;
    }

    private void stopPlaybackAndClearForeground() {
        if (exoPlayer != null) {
            exoPlayer.setPlayWhenReady(false);
            exoPlayer.pause();
            exoPlayer.stop();
            exoPlayer.clearMediaItems();
        }
        ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE);
    }

    @OptIn(markerClass = UnstableApi.class)
    @Override
    public void onTaskRemoved(@Nullable Intent rootIntent) {
        foregroundUiAttached = false;
        stopPlaybackAndClearForeground();
        pauseAllPlayersAndStopSelf();
    }

    @Override
    public void onDestroy() {
        foregroundUiAttached = false;
        if (exoPlayer != null) {
            exoPlayer.removeListener(servicePlayerListener);
        }
        stopPlaybackAndClearForeground();
        historyExecutor.shutdownNow();
        if (mediaSession != null) {
            mediaSession.release();
            mediaSession = null;
        }
        if (exoPlayer != null) {
            exoPlayer.release();
            exoPlayer = null;
        }
        super.onDestroy();
    }
}
