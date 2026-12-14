import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resetVisualizerDemandsForTest, setVisualizerDemand } from '@/composables/useAudioEngine'
import { audioBridge } from '@/services/bridge'
import {
  extractFourBandLevels,
  sampleFallbackRadialBars,
  sampleRadialSpectrumBars,
  stepEnvelope,
  ZERO_BAND_LEVELS,
  type RadialRingSpec,
} from '@/utils/audio-bands'

describe('extractFourBandLevels & stepEnvelope', () => {
  it('returns zero band levels for empty frequency buffer', () => {
    expect(extractFourBandLevels([])).toEqual(ZERO_BAND_LEVELS)
  })

  it('isolates bass energy vs treble energy into distinct planet bands', () => {
    const bassBins = new Uint8Array(64)
    for (let i = 0; i < 6; i++) bassBins[i] = 240
    const bassResult = extractFourBandLevels(bassBins)
    expect(bassResult.bass).toBeGreaterThan(0.75)
    expect(bassResult.treble).toBe(0)
    expect(bassResult.overall).toBeGreaterThan(0.25)

    const trebleBins = new Uint8Array(64)
    for (let i = 34; i < 52; i++) trebleBins[i] = 220
    const trebleResult = extractFourBandLevels(trebleBins)
    expect(trebleResult.treble).toBeGreaterThan(0.8)
    expect(trebleResult.bass).toBe(0)
  })

  it('keeps full-scale 64-bin and 256-bin arrays bounded in [0, 1]', () => {
    for (const size of [64, 256]) {
      const saturated = new Uint8Array(size).fill(255)
      const res = extractFourBandLevels(saturated)
      for (const value of [res.bass, res.lowMid, res.highMid, res.treble, res.overall]) {
        expect(value).toBeGreaterThanOrEqual(0)
        expect(value).toBeLessThanOrEqual(1)
      }
    }
  })

  it('smooths envelopes with faster attack than release and decays to 0', () => {
    const attacked = stepEnvelope(0, 1, 1 / 60)
    const released = stepEnvelope(1, 0, 1 / 60)
    expect(attacked).toBeGreaterThan(1 - released)

    let current = 0.01
    for (let i = 0; i < 20; i++) {
      current = stepEnvelope(current, 0, 1 / 30)
    }
    expect(current).toBe(0)
  })

  it('samples linear clockwise full-spectrum radial bars and fallback silhouettes bounded in [0, 1]', () => {
    const bassRing: RadialRingSpec = {
      barCount: 40,
      startRatio: 0,
      endRatio: 0.85,
      gain: 1.28,
      phaseOffset: 0,
      fallbackPhase: 0,
    }
    const trebleRing: RadialRingSpec = {
      barCount: 28,
      startRatio: 0.45,
      endRatio: 0.9,
      gain: 1.35,
      phaseOffset: 4,
      fallbackPhase: 1.3,
    }

    const emptyOut = new Float32Array(40).fill(0.5)
    sampleRadialSpectrumBars([], bassRing, emptyOut)
    expect(Array.from(emptyOut).every((v) => v === 0)).toBe(true)

    const bassBins = new Uint8Array(64)
    for (let i = 0; i < 12; i++) bassBins[i] = 220

    const bassOut = new Float32Array(40)
    const rotatedOut = new Float32Array(40)
    const trebleOut = new Float32Array(28)
    sampleRadialSpectrumBars(bassBins, bassRing, bassOut)
    sampleRadialSpectrumBars(bassBins, { ...bassRing, phaseOffset: 6 }, rotatedOut)
    sampleRadialSpectrumBars(bassBins, trebleRing, trebleOut)

    expect(bassOut[0]).toBeGreaterThan(0.7)
    expect(bassOut[39]).toBe(0)
    expect(rotatedOut[6]).toBeCloseTo(bassOut[0]!, 5)
    expect(Math.max(...trebleOut)).toBe(0)

    const saturated = new Uint8Array(256).fill(255)
    sampleRadialSpectrumBars(saturated, trebleRing, trebleOut)
    for (const v of trebleOut) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }

    const fallbackOut = new Float32Array(32)
    sampleFallbackRadialBars(1.75, { ...bassRing, barCount: 32, phaseOffset: 0 }, fallbackOut)
    const uniqueRounded = new Set(Array.from(fallbackOut).map((v) => Math.round(v * 100)))
    expect(uniqueRounded.size).toBeGreaterThan(5)
    expect(fallbackOut[0]).toBeGreaterThan(fallbackOut[28]!)
    for (const v of fallbackOut) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }
  })
})

describe('setVisualizerDemand coordinator', () => {
  beforeEach(() => {
    resetVisualizerDemandsForTest()
    vi.restoreAllMocks()
  })

  it('coordinates multiple consumers using max requested FPS and disables when last releases', () => {
    const spy = vi.spyOn(audioBridge.plugin, 'setVisualizerEnabled').mockResolvedValue()

    setVisualizerDemand('home-constellation', true, 60)
    expect(spy).toHaveBeenLastCalledWith({ enabled: true, fps: 60 })

    setVisualizerDemand('full-player', true, 120)
    expect(spy).toHaveBeenLastCalledWith({ enabled: true, fps: 120 })

    // Releasing higher-rate consumer steps down cleanly while keeping capture active
    setVisualizerDemand('full-player', false, 120)
    expect(spy).toHaveBeenLastCalledWith({ enabled: true, fps: 60 })

    // Releasing final consumer disables capture
    setVisualizerDemand('home-constellation', false, 60)
    expect(spy).toHaveBeenLastCalledWith({ enabled: false, fps: 60 })
    expect(spy).toHaveBeenCalledTimes(4)
  })
})
