package com.guli.musicattendant.audio;

import java.util.Arrays;

/**
 * Pure Java radix-2 Cooley-Tukey FFT and waveform analyzer for decoded 16-bit mono PCM.
 * Kept free of Android framework dependencies so it runs directly under local JVM unit tests.
 */
public final class AudioVisualizerEngine {

    public static final int FFT_SIZE = 256;
    public static final int BIN_COUNT = 64;

    private static final double MIN_DB = -75.0;
    private static final double MAX_DB = -10.0;
    private static final double DB_SPAN = MAX_DB - MIN_DB;

    public static final class VisualizerFrame {
        public final int[] frequency;
        public final int[] waveform;

        public VisualizerFrame(int[] frequency, int[] waveform) {
            this.frequency = frequency;
            this.waveform = waveform;
        }
    }

    private final float[] hannWindow = new float[FFT_SIZE];
    private final double[] real = new double[FFT_SIZE];
    private final double[] imag = new double[FFT_SIZE];
    private final int[] bitReversed = new int[FFT_SIZE];
    private final float[] smoothedBins = new float[BIN_COUNT];

    public AudioVisualizerEngine() {
        for (int i = 0; i < FFT_SIZE; i++) {
            hannWindow[i] = (float) (0.5 * (1.0 - Math.cos((2.0 * Math.PI * i) / (FFT_SIZE - 1))));
        }
        int log2N = Integer.numberOfTrailingZeros(FFT_SIZE);
        for (int i = 0; i < FFT_SIZE; i++) {
            bitReversed[i] = Integer.reverse(i) >>> (32 - log2N);
        }
    }

    public void reset() {
        Arrays.fill(smoothedBins, 0.0f);
    }

    public VisualizerFrame analyzePcm16(short[] monoSamples) {
        int[] freqOut = new int[BIN_COUNT];
        int[] waveOut = new int[BIN_COUNT];
        Arrays.fill(waveOut, 128);

        if (monoSamples == null || monoSamples.length == 0) {
            for (int i = 0; i < BIN_COUNT; i++) {
                smoothedBins[i] *= 0.72f;
                freqOut[i] = Math.round(smoothedBins[i]);
            }
            return new VisualizerFrame(freqOut, waveOut);
        }

        int sampleCount = Math.min(monoSamples.length, FFT_SIZE);
        boolean hasSignal = false;

        for (int i = 0; i < BIN_COUNT; i++) {
            int idx = Math.min(sampleCount - 1, (i * sampleCount) / BIN_COUNT);
            short sample = monoSamples[idx];
            if (sample != 0) {
                hasSignal = true;
            }
            int byteVal = 128 + Math.round(sample / 256.0f);
            waveOut[i] = Math.max(0, Math.min(255, byteVal));
        }

        if (!hasSignal) {
            for (int i = 0; i < sampleCount; i++) {
                if (monoSamples[i] != 0) {
                    hasSignal = true;
                    break;
                }
            }
        }

        if (!hasSignal) {
            Arrays.fill(smoothedBins, 0.0f);
            return new VisualizerFrame(freqOut, waveOut);
        }

        Arrays.fill(real, 0.0);
        Arrays.fill(imag, 0.0);
        for (int i = 0; i < sampleCount; i++) {
            double normalized = monoSamples[i] / 32768.0;
            real[bitReversed[i]] = normalized * hannWindow[i];
        }
        for (int i = sampleCount; i < FFT_SIZE; i++) {
            real[bitReversed[i]] = 0.0;
        }

        // In-place radix-2 iterative Cooley-Tukey FFT
        for (int size = 2; size <= FFT_SIZE; size <<= 1) {
            int halfSize = size >>> 1;
            double angleStep = -2.0 * Math.PI / size;
            double wStepRe = Math.cos(angleStep);
            double wStepIm = Math.sin(angleStep);

            for (int start = 0; start < FFT_SIZE; start += size) {
                double wRe = 1.0;
                double wIm = 0.0;
                for (int k = 0; k < halfSize; k++) {
                    int evenIdx = start + k;
                    int oddIdx = evenIdx + halfSize;
                    double tRe = wRe * real[oddIdx] - wIm * imag[oddIdx];
                    double tIm = wRe * imag[oddIdx] + wIm * real[oddIdx];

                    real[oddIdx] = real[evenIdx] - tRe;
                    imag[oddIdx] = imag[evenIdx] - tIm;
                    real[evenIdx] += tRe;
                    imag[evenIdx] += tIm;

                    double nextWRe = wRe * wStepRe - wIm * wStepIm;
                    wIm = wRe * wStepIm + wIm * wStepRe;
                    wRe = nextWRe;
                }
            }
        }

        int nyquistBin = (FFT_SIZE / 2) - 1;
        double normDivisor = FFT_SIZE * 0.25;

        for (int i = 0; i < BIN_COUNT; i++) {
            int low = (int) Math.floor(Math.pow(nyquistBin, i / (double) BIN_COUNT));
            int high = (int) Math.floor(Math.pow(nyquistBin, (i + 1) / (double) BIN_COUNT));
            low = Math.max(1, Math.min(nyquistBin, low));
            high = Math.max(low, Math.min(nyquistBin, high));

            double peakMag = 0.0;
            for (int bin = low; bin <= high; bin++) {
                double mag = Math.hypot(real[bin], imag[bin]) / normDivisor;
                if (mag > peakMag) {
                    peakMag = mag;
                }
            }

            double db = peakMag > 1e-9 ? 20.0 * Math.log10(peakMag) : MIN_DB;
            double scaled = ((db - MIN_DB) / DB_SPAN) * 255.0;
            float clamped = (float) Math.max(0.0, Math.min(255.0, scaled));

            // Fast attack, smooth decay matching Web Audio AnalyserNode (~0.75 smoothing)
            float prev = smoothedBins[i];
            float next = clamped >= prev ? clamped : (prev * 0.68f + clamped * 0.32f);
            smoothedBins[i] = next;
            freqOut[i] = Math.round(next);
        }

        return new VisualizerFrame(freqOut, waveOut);
    }
}
