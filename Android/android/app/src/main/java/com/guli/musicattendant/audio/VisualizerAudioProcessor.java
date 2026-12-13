package com.guli.musicattendant.audio;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.annotation.OptIn;
import androidx.media3.common.C;
import androidx.media3.common.audio.AudioProcessor;
import androidx.media3.common.audio.BaseAudioProcessor;
import androidx.media3.common.util.UnstableApi;
import com.guli.musicattendant.display.DisplayFrameRateUtils;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;

/**
 * Non-intrusive Media3 AudioProcessor tapping decoded 16-bit PCM directly inside ExoPlayer's
 * audio sink pipeline without requiring RECORD_AUDIO permission or altering output audio bytes.
 */
@OptIn(markerClass = UnstableApi.class)
public final class VisualizerAudioProcessor extends BaseAudioProcessor {

    public interface VisualizerListener {
        void onVisualizerFrame(int[] frequency, int[] waveform);
    }

    private static volatile VisualizerListener sharedListener;
    private static volatile boolean sharedEnabled = false;
    private static volatile int sharedFps = DisplayFrameRateUtils.DEFAULT_FRAME_RATE;

    private final AudioVisualizerEngine engine = new AudioVisualizerEngine();
    private final short[] monoBuffer = new short[AudioVisualizerEngine.FFT_SIZE];
    private int channelCount = 2;
    private long lastEmitNs = 0L;

    public static void setSharedListener(@Nullable VisualizerListener listener) {
        sharedListener = listener;
    }

    public static void setSharedEnabled(boolean enabled, int fps) {
        sharedEnabled = enabled;
        sharedFps = DisplayFrameRateUtils.normalizeFrameRate(fps);
    }

    @NonNull
    @Override
    protected AudioFormat onConfigure(@NonNull AudioFormat inputAudioFormat)
        throws UnhandledAudioFormatException {
        if (inputAudioFormat.encoding != C.ENCODING_PCM_16BIT) {
            return AudioFormat.NOT_SET;
        }
        channelCount = Math.max(1, inputAudioFormat.channelCount);
        engine.reset();
        return inputAudioFormat;
    }

    @Override
    public void queueInput(@NonNull ByteBuffer inputBuffer) {
        int remaining = inputBuffer.remaining();
        if (remaining == 0) {
            return;
        }

        VisualizerListener listener = sharedListener;
        if (sharedEnabled && listener != null) {
            int clampedFps = DisplayFrameRateUtils.normalizeFrameRate(sharedFps);
            long minIntervalNs = Math.round((1_000_000_000.0 / clampedFps) * 0.88);
            long nowNs = System.nanoTime();
            if (nowNs - lastEmitNs >= minIntervalNs) {
                lastEmitNs = nowNs;
                analyzeSlice(inputBuffer, listener);
            }
        }

        // Strict pass-through: copy decoded PCM bytes untouched into output buffer
        ByteBuffer output = replaceOutputBuffer(remaining);
        output.put(inputBuffer);
        output.flip();
    }

    private void analyzeSlice(ByteBuffer source, VisualizerListener listener) {
        int bytesPerFrame = channelCount * 2;
        int availableFrames = source.remaining() / bytesPerFrame;
        if (availableFrames <= 0) {
            return;
        }

        ByteBuffer dup = source.duplicate();
        dup.order(ByteOrder.LITTLE_ENDIAN);

        int framesToRead = Math.min(AudioVisualizerEngine.FFT_SIZE, availableFrames);
        for (int i = 0; i < framesToRead; i++) {
            int sum = 0;
            for (int ch = 0; ch < channelCount; ch++) {
                sum += dup.getShort();
            }
            monoBuffer[i] = (short) (sum / channelCount);
        }
        for (int i = framesToRead; i < AudioVisualizerEngine.FFT_SIZE; i++) {
            monoBuffer[i] = 0;
        }

        AudioVisualizerEngine.VisualizerFrame frame = engine.analyzePcm16(monoBuffer);
        listener.onVisualizerFrame(frame.frequency, frame.waveform);
    }

    @Override
    protected void onFlush() {
        engine.reset();
        lastEmitNs = 0L;
    }

    @Override
    protected void onReset() {
        engine.reset();
        lastEmitNs = 0L;
    }
}
