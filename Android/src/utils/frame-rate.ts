import {
  DEFAULT_FRAME_RATE,
  FRAME_RATE_OPTIONS,
  type FrameRateOption,
} from '@/types/settings'

export { DEFAULT_FRAME_RATE, FRAME_RATE_OPTIONS, type FrameRateOption }

/**
 * Normalize persisted or legacy frame rate values into the supported three-tier options (30 / 60 / 120).
 */
export function normalizeFrameRate(value: unknown): FrameRateOption {
  const num = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(num) || num <= 0) {
    return DEFAULT_FRAME_RATE
  }
  if (num < 45) return 30
  if (num < 90) return 60
  return 120
}

/**
 * Apply a 12% VSync jitter tolerance to the target frame interval so minor rAF timing drift
 * does not skip a frame and halve the effective refresh rate.
 */
export function getFrameIntervalThresholdMs(fps: FrameRateOption): number {
  return (1000 / fps) * 0.88
}

/**
 * Compute clamped elapsed seconds since the previous rendered frame.
 */
export function computeDeltaSeconds(
  nowMs: number,
  lastDrawMs: number,
  fps: FrameRateOption,
): number {
  if (lastDrawMs <= 0) {
    return 1 / fps
  }
  return Math.min(0.1, Math.max(0.004, (nowMs - lastDrawMs) / 1000))
}

/**
 * Convert a per-frame smoothing/decay factor tuned at referenceFps into an equivalent factor for dtSec.
 */
export function scaleSmoothingFactor(
  baseFactor: number,
  dtSec: number,
  referenceFps = 30,
): number {
  if (baseFactor <= 0) return 0
  if (baseFactor >= 1) return 1
  return 1 - Math.pow(1 - baseFactor, dtSec * referenceFps)
}
