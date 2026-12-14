export const DEFAULT_WAVEFORM_BARS = 44

function hashSeedFnv1a(seed: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

function createMulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function clampBar(value: number): number {
  const clamped = Math.max(0.22, Math.min(1, value))
  return Math.round(clamped * 1000) / 1000
}

/**
 * Generates a deterministic, musically contoured acoustic waveform for a track seed.
 */
export function generateTrackWaveform(
  seed: string,
  barCount: number = DEFAULT_WAVEFORM_BARS,
): number[] {
  const count = Math.max(4, Math.floor(barCount))
  const safeSeed = seed.trim() || 'guli-default-track'
  const hashed = hashSeedFnv1a(safeSeed)
  const rand = createMulberry32(hashed)

  const phaseA = rand() * Math.PI * 2
  const phaseB = rand() * Math.PI * 2
  const raw: number[] = []

  for (let i = 0; i < count; i++) {
    const t = count > 1 ? i / (count - 1) : 0.5
    // Gentle intro swell -> energetic chorus plateau -> expressive bridge dip -> outro taper
    const macroEnvelope =
      0.46 +
      0.34 * Math.sin(Math.PI * Math.pow(t, 0.85)) +
      0.16 * Math.sin(t * Math.PI * 3 + phaseA) +
      0.1 * Math.cos(t * Math.PI * 6 + phaseB)
    const microTexture = (rand() - 0.5) * 0.44
    raw.push(macroEnvelope + microTexture)
  }

  // 3-tap smoothing so adjacent bars form a cohesive silhouette
  const result: number[] = []
  for (let i = 0; i < count; i++) {
    const prev = raw[Math.max(0, i - 1)] ?? raw[i] ?? 0.5
    const curr = raw[i] ?? 0.5
    const next = raw[Math.min(count - 1, i + 1)] ?? raw[i] ?? 0.5
    const smoothed = prev * 0.22 + curr * 0.56 + next * 0.22
    result.push(clampBar(smoothed))
  }

  return result
}
