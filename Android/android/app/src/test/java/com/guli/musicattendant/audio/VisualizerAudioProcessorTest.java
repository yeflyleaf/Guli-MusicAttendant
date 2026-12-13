package com.guli.musicattendant.audio;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

public class VisualizerAudioProcessorTest {

    @Test
    public void testSilenceProducesZeroFrequencyAndCenteredWaveform() {
        AudioVisualizerEngine engine = new AudioVisualizerEngine();
        short[] silence = new short[AudioVisualizerEngine.FFT_SIZE];

        AudioVisualizerEngine.VisualizerFrame frame = engine.analyzePcm16(silence);
        assertNotNull(frame);
        assertEquals(AudioVisualizerEngine.BIN_COUNT, frame.frequency.length);
        assertEquals(AudioVisualizerEngine.BIN_COUNT, frame.waveform.length);

        for (int i = 0; i < AudioVisualizerEngine.BIN_COUNT; i++) {
            assertEquals(0, frame.frequency[i]);
            assertEquals(128, frame.waveform[i]);
        }
    }

    @Test
    public void testSineWaveFrequencySeparation() {
        AudioVisualizerEngine lowEngine = new AudioVisualizerEngine();
        short[] lowSine = new short[AudioVisualizerEngine.FFT_SIZE];
        for (int i = 0; i < AudioVisualizerEngine.FFT_SIZE; i++) {
            lowSine[i] = (short) (24000.0 * Math.sin((2.0 * Math.PI * 4 * i) / AudioVisualizerEngine.FFT_SIZE));
        }
        AudioVisualizerEngine.VisualizerFrame lowFrame = lowEngine.analyzePcm16(lowSine);

        int lowPeakIdx = 0;
        int lowPeakVal = -1;
        for (int i = 0; i < lowFrame.frequency.length; i++) {
            if (lowFrame.frequency[i] > lowPeakVal) {
                lowPeakVal = lowFrame.frequency[i];
                lowPeakIdx = i;
            }
        }
        assertTrue("Low frequency peak expected in lower bins, got " + lowPeakIdx, lowPeakIdx < 24);
        assertTrue("Low frequency peak should have strong amplitude", lowPeakVal > 120);

        AudioVisualizerEngine highEngine = new AudioVisualizerEngine();
        short[] highSine = new short[AudioVisualizerEngine.FFT_SIZE];
        for (int i = 0; i < AudioVisualizerEngine.FFT_SIZE; i++) {
            highSine[i] = (short) (24000.0 * Math.sin((2.0 * Math.PI * 56 * i) / AudioVisualizerEngine.FFT_SIZE));
        }
        AudioVisualizerEngine.VisualizerFrame highFrame = highEngine.analyzePcm16(highSine);

        int highPeakIdx = 0;
        int highPeakVal = -1;
        for (int i = 0; i < highFrame.frequency.length; i++) {
            if (highFrame.frequency[i] > highPeakVal) {
                highPeakVal = highFrame.frequency[i];
                highPeakIdx = i;
            }
        }
        assertTrue("High frequency peak expected in upper bins, got " + highPeakIdx, highPeakIdx > 38);
        assertTrue("High frequency peak should have strong amplitude", highPeakVal > 120);
    }

    @Test
    public void testHandlesNullAndShortBuffersSafely() {
        AudioVisualizerEngine engine = new AudioVisualizerEngine();

        AudioVisualizerEngine.VisualizerFrame nullFrame = engine.analyzePcm16(null);
        assertEquals(AudioVisualizerEngine.BIN_COUNT, nullFrame.frequency.length);
        assertEquals(AudioVisualizerEngine.BIN_COUNT, nullFrame.waveform.length);

        short[] tiny = new short[] { 12000, -12000, 6000, -6000 };
        AudioVisualizerEngine.VisualizerFrame tinyFrame = engine.analyzePcm16(tiny);
        assertEquals(AudioVisualizerEngine.BIN_COUNT, tinyFrame.frequency.length);
        assertEquals(AudioVisualizerEngine.BIN_COUNT, tinyFrame.waveform.length);
        for (int v : tinyFrame.frequency) {
            assertTrue(v >= 0 && v <= 255);
        }
        for (int v : tinyFrame.waveform) {
            assertTrue(v >= 0 && v <= 255);
        }
    }
}
