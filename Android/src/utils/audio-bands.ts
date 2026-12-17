import { scaleSmoothingFactor } from '@/utils/frame-rate'

export interface FourBandLevels {
  bass: number
  lowMid: number
  highMid: number
  treble: number
  overall: number
}

export const ZERO_BAND_LEVELS: Readonly<FourBandLevels> = {
  bass: 0,
  lowMid: 0,
  highMid: 0,
  treble: 0,
  overall: 0,
}

function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(1, value))
}

function clampSigned(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(-1, Math.min(1, value))
}

function sampleSliceMean(frequency: ArrayLike<number>, start: number, end: number): number {
  const safeStart = Math.max(0, Math.min(frequency.length - 1, start))
  const safeEnd = Math.max(safeStart + 1, Math.min(frequency.length, end))
  let sum = 0
  const count = safeEnd - safeStart
  for (let i = safeStart; i < safeEnd; i++) {
    const val = Number(frequency[i] ?? 0)
    sum += Number.isFinite(val) ? Math.max(0, Math.min(255, val)) : 0
  }
  return count > 0 ? sum / (count * 255) : 0
}

function shapePerceptualBand(rawMean: number, gain: number): number {
  const scaled = rawMean * gain
  const gated = Math.max(0, scaled - 0.05) / 0.95
  return clampUnit(Math.pow(gated, 1.12))
}

/**
 * Extracts normalized 4-band energy levels from an FFT magnitude buffer (0..255).
 */
export function extractFourBandLevels(frequency: ArrayLike<number>): FourBandLevels {
  const len = frequency.length
  if (len <= 0) {
    return { ...ZERO_BAND_LEVELS }
  }

  const bassEnd = Math.max(1, Math.floor(len * 0.1))
  const lowMidEnd = Math.max(bassEnd + 1, Math.floor(len * 0.24))
  const highMidEnd = Math.max(lowMidEnd + 1, Math.floor(len * 0.48))
  const trebleEnd = Math.max(highMidEnd + 1, Math.floor(len * 0.84))

  const bass = shapePerceptualBand(sampleSliceMean(frequency, 0, bassEnd), 1.08)
  const lowMid = shapePerceptualBand(sampleSliceMean(frequency, bassEnd, lowMidEnd), 1.15)
  const highMid = shapePerceptualBand(sampleSliceMean(frequency, lowMidEnd, highMidEnd), 1.24)
  const treble = shapePerceptualBand(sampleSliceMean(frequency, highMidEnd, trebleEnd), 1.42)
  const overall = clampUnit(bass * 0.36 + lowMid * 0.24 + highMid * 0.24 + treble * 0.16)

  return { bass, lowMid, highMid, treble, overall }
}

/**
 * Smooths an envelope follower with fast attack and controlled release, normalized across FPS.
 */
export function stepEnvelope(current: number, target: number, dtSec: number): number {
  const clampedTarget = clampUnit(target)
  const clampedCurrent = clampUnit(current)
  const baseAlpha = clampedTarget > clampedCurrent ? 0.64 : 0.22
  const alpha = scaleSmoothingFactor(baseAlpha, dtSec, 30)
  const next = clampedCurrent + (clampedTarget - clampedCurrent) * alpha
  if (clampedTarget === 0 && next < 0.004) {
    return 0
  }
  return clampUnit(next)
}

/**
 * Smooths a bipolar waveform sample in [-1, 1] with responsive excursion attack
 * and smooth decay normalized across FPS.
 */
export function stepSignedEnvelope(current: number, target: number, dtSec: number): number {
  const clampedTarget = clampSigned(target)
  const clampedCurrent = clampSigned(current)
  const baseAlpha = Math.abs(clampedTarget) > Math.abs(clampedCurrent) ? 0.68 : 0.36
  const alpha = scaleSmoothingFactor(baseAlpha, dtSec, 30)
  const next = clampedCurrent + (clampedTarget - clampedCurrent) * alpha
  if (clampedTarget === 0 && Math.abs(next) < 0.004) {
    return 0
  }
  return clampSigned(next)
}

export type PlanetEqStyle = 'bars' | 'spectrum' | 'orbit' | 'wave'

export interface RadialRingSpec {
  barCount: number
  startRatio: number
  endRatio: number
  gain: number
  phaseOffset: number
  fallbackPhase?: number
  mirror?: boolean
}

/**
 * Samples a slice of FFT magnitude bins (0..255) into a linear clockwise
 * 360-degree radial bar array from bass to treble, with wrap-safe rotation.
 * When `spec.mirror` is enabled, folds the spectrum symmetrically around the ring
 * so closed rings wrap seamlessly without seam cliffs.
 */
export function sampleRadialSpectrumBars(
  frequency: ArrayLike<number>,
  spec: RadialRingSpec,
  out: Float32Array,
): void {
  const barCount = Math.min(out.length, Math.max(0, Math.floor(spec.barCount)))
  if (barCount <= 0) return

  const len = frequency.length
  if (len <= 0) {
    out.fill(0, 0, barCount)
    return
  }

  const startIdx = Math.max(0, Math.min(len - 1, Math.floor(len * spec.startRatio)))
  const endIdx = Math.max(startIdx + 1, Math.min(len, Math.ceil(len * spec.endRatio)))
  const span = endIdx - startIdx

  for (let i = 0; i < barCount; i++) {
    const rawIdx = (i - spec.phaseOffset) % barCount
    const shifted = rawIdx < 0 ? rawIdx + barCount : rawIdx
    const t = spec.mirror
      ? 1 - Math.abs(2 * (shifted / barCount) - 1)
      : barCount > 1
        ? shifted / (barCount - 1)
        : 0
    const floatIdx = startIdx + t * (span - 1)
    const idx0 = Math.min(endIdx - 1, Math.max(startIdx, Math.floor(floatIdx)))
    const idx1 = Math.min(endIdx - 1, idx0 + 1)
    const frac = floatIdx - idx0
    const raw0 = Number(frequency[idx0] ?? 0)
    const raw1 = Number(frequency[idx1] ?? 0)
    const v0 = Number.isFinite(raw0) ? Math.max(0, Math.min(255, raw0)) : 0
    const v1 = Number.isFinite(raw1) ? Math.max(0, Math.min(255, raw1)) : 0
    const normalized = (v0 + (v1 - v0) * frac) / 255
    const tilted = normalized * spec.gain * (1 + t * 0.24)
    const gated = Math.max(0, tilted - 0.02) / 0.98
    out[i] = clampUnit(Math.pow(gated, 0.92))
  }
}

/**
 * Generates an animated full-spectrum clockwise sunburst silhouette for fallback
 * playback when live FFT capture is unavailable.
 */
export function sampleFallbackRadialBars(
  timeSec: number,
  spec: RadialRingSpec,
  out: Float32Array,
): void {
  const barCount = Math.min(out.length, Math.max(0, Math.floor(spec.barCount)))
  if (barCount <= 0) return

  const seed = (spec.fallbackPhase ?? 0) + spec.phaseOffset * 0.35
  const kickPulse = 0.5 + 0.5 * Math.sin(timeSec * 5.2 + seed)

  for (let i = 0; i < barCount; i++) {
    const rawIdx = (i - spec.phaseOffset) % barCount
    const shifted = rawIdx < 0 ? rawIdx + barCount : rawIdx
    if (spec.mirror) {
      const u = shifted / barCount
      const t = 1 - Math.abs(2 * u - 1)
      const angle = u * Math.PI * 2
      const spectral = Math.exp(-t * 1.9) * 0.78 + 0.22
      const waveA = 0.5 + 0.5 * Math.sin(angle * 3 - timeSec * 3.8 + seed)
      const waveB = 0.5 + 0.5 * Math.cos(angle * 5 + timeSec * 2.6 - seed * 0.7)
      const envelope = spectral * (0.52 + 0.24 * kickPulse + 0.16 * waveA + 0.08 * waveB)
      const crest = Math.exp(-Math.pow(t / 0.24, 2)) * (0.14 + 0.14 * kickPulse)
      out[i] = clampUnit(envelope + crest)
      continue
    }

    const t = barCount > 1 ? shifted / (barCount - 1) : 0
    const spectral = Math.exp(-t * 2.25) * 0.86 + 0.14
    const midRipple = 0.5 + 0.5 * Math.sin(t * Math.PI * 5 - timeSec * 4.4 + seed)
    const trebleShimmer = 0.5 + 0.5 * Math.cos(t * Math.PI * 10 + timeSec * 3.1 - seed * 0.7)
    const envelope = spectral * (0.58 + 0.24 * kickPulse + 0.18 * midRipple)
    const crest = Math.exp(-Math.pow(t / 0.22, 2)) * (0.16 + 0.14 * kickPulse)
    const detail = (trebleShimmer - 0.5) * 0.12 * (0.35 + 0.65 * t)
    out[i] = clampUnit(envelope + crest + detail)
  }
}

/**
 * Resamples 0..255 PCM time-domain waveform samples centered at 128 into [-1, 1]
 * and crossfades the wrap-around seam so closed circular oscilloscopes stay continuous.
 */
export function sampleCircularWaveform(waveform: ArrayLike<number>, out: Float32Array): void {
  const count = out.length
  if (count <= 0) return

  const len = waveform.length
  if (len <= 0) {
    out.fill(0)
    return
  }

  for (let i = 0; i < count; i++) {
    const floatIdx = count > 1 && len > 1 ? (i / (count - 1)) * (len - 1) : 0
    const idx0 = Math.min(len - 1, Math.max(0, Math.floor(floatIdx)))
    const idx1 = Math.min(len - 1, idx0 + 1)
    const frac = floatIdx - idx0
    const raw0 = Number(waveform[idx0] ?? 128)
    const raw1 = Number(waveform[idx1] ?? 128)
    const v0 = Number.isFinite(raw0) ? Math.max(0, Math.min(255, raw0)) : 128
    const v1 = Number.isFinite(raw1) ? Math.max(0, Math.min(255, raw1)) : 128
    const raw = v0 + (v1 - v0) * frac
    out[i] = clampSigned(Math.tanh(((raw - 128) / 128) * 2.4))
  }

  const blendLen = Math.min(4, Math.floor(count / 6))
  if (blendLen > 0) {
    const mid = ((out[0] ?? 0) + (out[count - 1] ?? 0)) * 0.5
    for (let k = 0; k < blendLen; k++) {
      const weight = (blendLen - k) / blendLen
      const left = out[k] ?? 0
      const right = out[count - 1 - k] ?? 0
      out[k] = clampSigned(left + (mid - left) * weight)
      out[count - 1 - k] = clampSigned(right + (mid - right) * weight)
    }
  }
}

/**
 * Generates a strictly 2*PI-periodic bipolar oscilloscope waveform in [-1, 1]
 * when live time-domain PCM capture is unavailable.
 */
export function sampleFallbackCircularWaveform(
  timeSec: number,
  seed: number,
  out: Float32Array,
): void {
  const count = out.length
  if (count <= 0) return

  const beatPulse = 0.58 + 0.42 * (0.5 + 0.5 * Math.sin(timeSec * 4.8 + seed))
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2
    const carrier =
      Math.sin(angle * 6 - timeSec * 7.2 + seed) * 0.52 +
      Math.sin(angle * 11 + timeSec * 5.4 - seed * 0.7) * 0.3 +
      Math.cos(angle * 3 - timeSec * 3.1 + seed * 0.4) * 0.18
    const mod = beatPulse * (0.68 + 0.32 * Math.cos(angle * 2 - timeSec * 2.4))
    out[i] = clampSigned(carrier * mod)
  }
}

let reactiveScratch = new Float32Array(0)

/**
 * Envelope follower tuned for radial bar equalizers: snappy beat attack
 * with brisk release so kicks and transients visibly bounce without blurring.
 */
export function stepReactiveBarEnvelope(current: number, target: number, dtSec: number): number {
  const clampedTarget = clampUnit(target)
  const clampedCurrent = clampUnit(current)
  const baseAlpha = clampedTarget > clampedCurrent ? 0.86 : 0.46
  const alpha = scaleSmoothingFactor(baseAlpha, dtSec, 30)
  const next = clampedCurrent + (clampedTarget - clampedCurrent) * alpha
  if (clampedTarget === 0 && next < 0.004) {
    return 0
  }
  return clampUnit(next)
}

/**
 * Samples FFT magnitude bins (0..255) around 360 degrees using a seamless 2-cycle
 * symmetric fold, adaptive contrast normalization, and local spectral relief so
 * the circumference wraps smoothly at 12 o'clock while preserving sharp peaks.
 * Returns the raw pre-normalization mean frame energy in [0, 1] for beat-flux detection.
 */
export function sampleReactiveRadialBars(
  frequency: ArrayLike<number>,
  spec: RadialRingSpec,
  out: Float32Array,
): number {
  const barCount = Math.min(out.length, Math.max(0, Math.floor(spec.barCount)))
  if (barCount <= 0) return 0

  const len = frequency.length
  if (len <= 0) {
    out.fill(0, 0, barCount)
    return 0
  }

  const startIdx = Math.max(0, Math.min(len - 1, Math.floor(len * spec.startRatio)))
  const endIdx = Math.max(startIdx + 1, Math.min(len, Math.ceil(len * spec.endRatio)))
  // Native 64-bin logarithmic FFT duplicates bin 1 across indices 0..9; skip past duplicates.
  const effectiveStart =
    len <= 64 ? Math.max(startIdx, Math.min(len - 2, Math.floor(len * 0.14))) : startIdx
  const span = Math.max(1, endIdx - effectiveStart)
  const freqExponent = len <= 64 ? 1.25 : 1.85

  let rawSum = 0
  let rawMin = 1
  let rawMax = 0

  for (let i = 0; i < barCount; i++) {
    const rawIdx = (i - spec.phaseOffset) % barCount
    const shifted = rawIdx < 0 ? rawIdx + barCount : rawIdx
    const u = shifted / barCount
    // Smooth C-infinity 2-cycle raised-cosine fold keeps seam bar heights continuous
    const tri = 0.5 - 0.5 * Math.cos(u * Math.PI * 4)
    const stagger = 0.045 * Math.sin(u * Math.PI)
    const curvedT = clampUnit(tri + stagger * (1 - tri * 0.5))
    const floatIdx = effectiveStart + Math.pow(curvedT, freqExponent) * (span - 1)

    const idx0 = Math.min(endIdx - 1, Math.max(effectiveStart, Math.floor(floatIdx)))
    const idx1 = Math.min(endIdx - 1, idx0 + 1)
    const frac = floatIdx - idx0
    const raw0 = Number(frequency[idx0] ?? 0)
    const raw1 = Number(frequency[idx1] ?? 0)
    const v0 = Number.isFinite(raw0) ? Math.max(0, Math.min(255, raw0)) : 0
    const v1 = Number.isFinite(raw1) ? Math.max(0, Math.min(255, raw1)) : 0
    const normalized = (v0 + (v1 - v0) * frac) / 255
    const val = clampUnit(normalized * spec.gain * (1 + tri * 0.42))

    out[i] = val
    rawSum += val
    if (val < rawMin) rawMin = val
    if (val > rawMax) rawMax = val
  }

  if (rawMax < 0.015) {
    out.fill(0, 0, barCount)
    return 0
  }

  const rawMean = rawSum / barCount
  const loudnessGate = clampUnit((rawMax - 0.02) / 0.18)
  const floor = rawMin * 0.88
  const denom = Math.max(0.14, rawMax - floor)

  if (reactiveScratch.length < barCount) {
    reactiveScratch = new Float32Array(barCount)
  }

  for (let i = 0; i < barCount; i++) {
    const raw = out[i] ?? 0
    const stretched = clampUnit((raw - floor) / denom)
    reactiveScratch[i] = (stretched * 0.76 + raw * 0.24) * loudnessGate
  }

  for (let i = 0; i < barCount; i++) {
    const m3 = reactiveScratch[(i - 3 + barCount) % barCount] ?? 0
    const m2 = reactiveScratch[(i - 2 + barCount) % barCount] ?? 0
    const m1 = reactiveScratch[(i - 1 + barCount) % barCount] ?? 0
    const center = reactiveScratch[i] ?? 0
    const p1 = reactiveScratch[(i + 1) % barCount] ?? 0
    const p2 = reactiveScratch[(i + 2) % barCount] ?? 0
    const p3 = reactiveScratch[(i + 3) % barCount] ?? 0
    const localCore = m1 * 0.2 + center * 0.6 + p1 * 0.2
    const wideMean = (m3 + m2 + m1 + p1 + p2 + p3) / 6
    const relief = localCore - wideMean
    const enhanced = clampUnit(localCore + relief * 0.85)
    out[i] = clampUnit(Math.pow(enhanced, 1.15))
  }

  return rawMean
}

/**
 * Strictly 2*PI-periodic multi-harmonic radial bars for fallback playback when live FFT
 * capture is unavailable, ensuring seamless wrap-around and energetic beat undulation.
 */
export function sampleFallbackReactiveBars(
  timeSec: number,
  barCount: number,
  out: Float32Array,
  seed = 0,
): void {
  const count = Math.min(out.length, Math.max(0, Math.floor(barCount)))
  if (count <= 0) return

  const kick = 0.5 + 0.5 * Math.sin(timeSec * 5.6 + seed)
  const groove = Math.pow(kick, 1.6)

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2
    const waveA = 0.5 + 0.5 * Math.sin(angle * 2 - timeSec * 3.4 + seed)
    const waveB = 0.5 + 0.5 * Math.cos(angle * 4 + timeSec * 4.9 - seed * 0.6)
    const waveC = 0.5 + 0.5 * Math.sin(angle * 7 - timeSec * 6.2 + seed * 1.1)
    const base = waveA * 0.42 + waveB * 0.36 + waveC * 0.22
    out[i] = clampUnit(0.04 + base * (0.48 + 0.48 * groove))
  }
}
