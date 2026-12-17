import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resetVisualizerDemandsForTest, setVisualizerDemand } from '@/composables/useAudioEngine'
import { audioBridge } from '@/services/bridge'
import {
  extractFourBandLevels,
  sampleCircularWaveform,
  sampleFallbackCircularWaveform,
  sampleFallbackRadialBars,
  sampleFallbackReactiveBars,
  sampleRadialSpectrumBars,
  sampleReactiveRadialBars,
  stepEnvelope,
  stepReactiveBarEnvelope,
  stepSignedEnvelope,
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

  it('folds mirrored spectrum and fallback rings symmetrically with smooth periodic wrap', () => {
    const mirrorSpec: RadialRingSpec = {
      barCount: 48,
      startRatio: 0.02,
      endRatio: 0.86,
      gain: 1.32,
      phaseOffset: 0,
      fallbackPhase: 1.3,
      mirror: true,
    }

    const bins = new Uint8Array(64)
    for (let i = 0; i < 64; i++) {
      bins[i] = Math.round(220 * (1 - i / 64))
    }

    const mirroredOut = new Float32Array(48)
    sampleRadialSpectrumBars(bins, mirrorSpec, mirroredOut)
    expect(mirroredOut[1]).toBeCloseTo(mirroredOut[47]!, 6)
    expect(mirroredOut[8]).toBeCloseTo(mirroredOut[40]!, 6)
    for (const v of mirroredOut) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }

    const fallbackMirror = new Float32Array(48)
    sampleFallbackRadialBars(2.4, mirrorSpec, fallbackMirror)
    for (const v of fallbackMirror) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }
    const seamJump = Math.abs(fallbackMirror[0]! - fallbackMirror[47]!)
    expect(seamJump).toBeLessThan(0.15)
  })

  it('samples bipolar circular PCM and fallback waveforms within [-1, 1] with smooth wrap and decay', () => {
    const emptyWave = new Float32Array(32).fill(0.5)
    sampleCircularWaveform([], emptyWave)
    expect(Array.from(emptyWave).every((v) => v === 0)).toBe(true)

    const pcm = new Uint8Array(64)
    for (let i = 0; i < pcm.length; i++) {
      // Non-zero endpoints that would jump at the seam without crossfade
      pcm[i] = Math.round(128 + 90 * Math.cos((i / pcm.length) * Math.PI * 3))
    }
    const waveOut = new Float32Array(64)
    sampleCircularWaveform(pcm, waveOut)

    let hasPositive = false
    let hasNegative = false
    for (const v of waveOut) {
      expect(v).toBeGreaterThanOrEqual(-1)
      expect(v).toBeLessThanOrEqual(1)
      if (v > 0.2) hasPositive = true
      if (v < -0.2) hasNegative = true
    }
    expect(hasPositive).toBe(true)
    expect(hasNegative).toBe(true)
    expect(Math.abs(waveOut[0]! - waveOut[waveOut.length - 1]!)).toBeLessThan(0.05)

    const fallbackWave = new Float32Array(64)
    sampleFallbackCircularWaveform(1.85, 4.1, fallbackWave)
    let fbPos = false
    let fbNeg = false
    for (const v of fallbackWave) {
      expect(v).toBeGreaterThanOrEqual(-1)
      expect(v).toBeLessThanOrEqual(1)
      if (v > 0.15) fbPos = true
      if (v < -0.15) fbNeg = true
    }
    expect(fbPos).toBe(true)
    expect(fbNeg).toBe(true)

    const attacked = stepSignedEnvelope(0, -1, 1 / 60)
    const released = stepSignedEnvelope(-1, 0, 1 / 60)
    expect(Math.abs(attacked)).toBeGreaterThan(1 - Math.abs(released))

    let signedState = -0.02
    for (let i = 0; i < 20; i++) {
      signedState = stepSignedEnvelope(signedState, 0, 1 / 30)
    }
    expect(signedState).toBe(0)
  })

  it('samples seamless high-contrast reactive radial bars and responsive envelopes', () => {
    const reactiveSpec: RadialRingSpec = {
      barCount: 48,
      startRatio: 0.02,
      endRatio: 0.86,
      gain: 1.15,
      phaseOffset: 0,
      fallbackPhase: 0,
      mirror: true,
    }

    const out = new Float32Array(48)
    expect(sampleReactiveRadialBars([], reactiveSpec, out)).toBe(0)
    expect(Array.from(out).every((v) => v === 0)).toBe(true)

    // Simulated 64-bin logarithmic FFT with compressed midrange plateau and bin-1 clones
    const compressedFft = new Uint8Array(64)
    for (let i = 0; i < 8; i++) compressedFft[i] = 200
    for (let i = 8; i < 64; i++) {
      compressedFft[i] = Math.round(145 + 32 * Math.sin(i * 0.45))
    }

    const frameEnergy = sampleReactiveRadialBars(compressedFft, reactiveSpec, out)
    expect(frameEnergy).toBeGreaterThan(0.3)
    expect(frameEnergy).toBeLessThanOrEqual(1)
    expect(Math.abs((out[0] ?? 0) - (out[47] ?? 0))).toBeLessThan(0.2)
    expect(Math.max(...out) - Math.min(...out)).toBeGreaterThan(0.5)
    for (const v of out) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }

    const saturated = new Uint8Array(256).fill(255)
    sampleReactiveRadialBars(saturated, reactiveSpec, out)
    for (const v of out) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }

    const fbOut = new Float32Array(48)
    sampleFallbackReactiveBars(2.15, 48, fbOut, 0)
    expect(Math.abs((fbOut[0] ?? 0) - (fbOut[47] ?? 0))).toBeLessThan(0.25)
    expect(Math.max(...fbOut) - Math.min(...fbOut)).toBeGreaterThan(0.35)
    for (const v of fbOut) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }

    const reactiveAttack = stepReactiveBarEnvelope(0, 1, 1 / 60)
    const baseAttack = stepEnvelope(0, 1, 1 / 60)
    const reactiveRelease = stepReactiveBarEnvelope(1, 0, 1 / 60)
    const baseRelease = stepEnvelope(1, 0, 1 / 60)
    expect(reactiveAttack).toBeGreaterThan(baseAttack)
    expect(1 - reactiveRelease).toBeGreaterThan(1 - baseRelease)

    let decaying = 0.02
    for (let i = 0; i < 20; i++) {
      decaying = stepReactiveBarEnvelope(decaying, 0, 1 / 30)
    }
    expect(decaying).toBe(0)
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
