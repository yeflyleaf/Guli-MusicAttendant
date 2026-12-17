export type RgbTuple = [number, number, number]

export interface CoverPalette {
  primary: RgbTuple
  secondary: RgbTuple
  atmosphere: RgbTuple
  primaryHex: string
  secondaryHex: string
  atmosphereHex: string
}

const SAMPLE_SIZE = 36
const BUCKET_COUNT = 24
const MAX_CACHE_SIZE = 120
const paletteCache = new Map<string, CoverPalette | null>()

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val))
}

function clampByte(val: number): number {
  return Math.max(0, Math.min(255, Math.round(val)))
}

/**
 * Convert an RGB [0..255] triplet into HSL [0..1] components.
 */
export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = clampByte(r) / 255
  const gn = clampByte(g) / 255
  const bn = clampByte(b) / 255

  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2

  if (max === min) {
    return [0, 0, l]
  }

  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

  let h: number
  if (max === rn) {
    h = (gn - bn) / d + (gn < bn ? 6 : 0)
  } else if (max === gn) {
    h = (bn - rn) / d + 2
  } else {
    h = (rn - gn) / d + 4
  }
  h /= 6

  return [h, s, l]
}

function hueToRgb(p: number, q: number, t: number): number {
  let tn = t
  if (tn < 0) tn += 1
  if (tn > 1) tn -= 1
  if (tn < 1 / 6) return p + (q - p) * 6 * tn
  if (tn < 1 / 2) return q
  if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6
  return p
}

/**
 * Convert HSL [0..1] components into an RGB [0..255] triplet.
 */
export function hslToRgb(h: number, s: number, l: number): RgbTuple {
  const hn = ((h % 1) + 1) % 1
  const sn = clamp01(s)
  const ln = clamp01(l)

  if (sn === 0) {
    const v = clampByte(ln * 255)
    return [v, v, v]
  }

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn
  const p = 2 * ln - q
  return [
    clampByte(hueToRgb(p, q, hn + 1 / 3) * 255),
    clampByte(hueToRgb(p, q, hn) * 255),
    clampByte(hueToRgb(p, q, hn - 1 / 3) * 255)
  ]
}

/**
 * Format an RGB triplet as a #rrggbb hex color string.
 */
export function rgbToHex(rgb: RgbTuple): string {
  const [r, g, b] = rgb
  const toHex = (n: number) => clampByte(n).toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

/**
 * Clamp saturation and luminance to ensure readable contrast on dark or light surfaces.
 */
export function adjustColorForTheme(rgb: RgbTuple, isLight: boolean): RgbTuple {
  const [h, s, l] = rgbToHsl(rgb[0], rgb[1], rgb[2])
  const clampedS = isLight
    ? Math.max(0.55, Math.min(0.85, s))
    : Math.max(0.52, Math.min(0.88, s))
  const clampedL = isLight
    ? Math.max(0.34, Math.min(0.48, l))
    : Math.max(0.56, Math.min(0.72, l))
  return hslToRgb(h, clampedS, clampedL)
}

interface HueBucket {
  weight: number
  rSum: number
  gSum: number
  bSum: number
}

function createEmptyBuckets(): HueBucket[] {
  return Array.from({ length: BUCKET_COUNT }, () => ({
    weight: 0,
    rSum: 0,
    gSum: 0,
    bSum: 0
  }))
}

function circularBucketDistance(a: number, b: number): number {
  const diff = Math.abs(a - b)
  return Math.min(diff, BUCKET_COUNT - diff)
}

function bucketAverageRgb(bucket: HueBucket): RgbTuple {
  if (bucket.weight <= 0) return [139, 92, 246]
  return [
    clampByte(bucket.rSum / bucket.weight),
    clampByte(bucket.gSum / bucket.weight),
    clampByte(bucket.bSum / bucket.weight)
  ]
}

/**
 * Extract primary, harmonizing secondary, and dominant atmospheric colors from raw RGBA pixel data.
 */
export function extractPaletteFromPixels(
  data: Uint8ClampedArray,
  isLight: boolean
): CoverPalette | null {
  const buckets = createEmptyBuckets()
  const atmosphereBuckets = createEmptyBuckets()
  let totalVibrantWeight = 0
  let totalAtmosphereWeight = 0
  let fallbackRSum = 0
  let fallbackGSum = 0
  let fallbackBSum = 0
  let fallbackCount = 0

  for (let i = 0; i + 3 < data.length; i += 4) {
    const a = data[i + 3] ?? 255
    if (a < 128) continue

    const r = data[i] ?? 0
    const g = data[i + 1] ?? 0
    const b = data[i + 2] ?? 0

    const [h, s, l] = rgbToHsl(r, g, b)
    if (l >= 0.06 && l <= 0.94) {
      fallbackRSum += r
      fallbackGSum += g
      fallbackBSum += b
      fallbackCount++
    }

    const bucketIdx = Math.min(BUCKET_COUNT - 1, Math.max(0, Math.floor(h * BUCKET_COUNT) % BUCKET_COUNT))

    if (s >= 0.08 && l >= 0.06 && l <= 0.9) {
      const atmosWeight = (0.55 + Math.min(0.85, s) * 0.65) * (0.45 + (1 - Math.abs(l - 0.48)) * 0.55)
      const atmosBucket = atmosphereBuckets[bucketIdx]
      if (atmosBucket) {
        atmosBucket.weight += atmosWeight
        atmosBucket.rSum += r * atmosWeight
        atmosBucket.gSum += g * atmosWeight
        atmosBucket.bSum += b * atmosWeight
        totalAtmosphereWeight += atmosWeight
      }
    }

    if (s < 0.14 || l < 0.08 || l > 0.92) continue

    const weight = (0.35 + s * 1.45) * Math.max(0.2, 1 - Math.abs(l - 0.52) * 1.15)
    const bucket = buckets[bucketIdx]
    if (!bucket) continue

    bucket.weight += weight
    bucket.rSum += r * weight
    bucket.gSum += g * weight
    bucket.bSum += b * weight
    totalVibrantWeight += weight
  }

  let atmosBucketIdx = -1
  let atmosMaxWeight = 0
  for (let idx = 0; idx < atmosphereBuckets.length; idx++) {
    const bucket = atmosphereBuckets[idx]
    if (bucket && bucket.weight > atmosMaxWeight) {
      atmosMaxWeight = bucket.weight
      atmosBucketIdx = idx
    }
  }

  if (totalVibrantWeight < 2.2) {
    if (fallbackCount === 0) return null
    const avgRgb: RgbTuple = [
      clampByte(fallbackRSum / fallbackCount),
      clampByte(fallbackGSum / fallbackCount),
      clampByte(fallbackBSum / fallbackCount)
    ]
    const [fh, fs] = rgbToHsl(avgRgb[0], avgRgb[1], avgRgb[2])
    const baseHue = fs < 0.05 ? 0.68 : fh
    const primary = hslToRgb(baseHue, Math.max(0.28, Math.min(0.45, fs + 0.24)), isLight ? 0.42 : 0.62)
    const secondary = hslToRgb((baseHue + 36 / 360) % 1, 0.42, isLight ? 0.44 : 0.64)
    const atmosphere =
      atmosBucketIdx !== -1 && totalAtmosphereWeight > 0
        ? bucketAverageRgb(atmosphereBuckets[atmosBucketIdx]!)
        : avgRgb
    return {
      primary,
      secondary,
      atmosphere,
      primaryHex: rgbToHex(primary),
      secondaryHex: rgbToHex(secondary),
      atmosphereHex: rgbToHex(atmosphere)
    }
  }

  let primaryBucketIdx = -1
  let primaryMaxWeight = 0
  for (let idx = 0; idx < buckets.length; idx++) {
    const bucket = buckets[idx]
    if (bucket && bucket.weight > primaryMaxWeight) {
      primaryMaxWeight = bucket.weight
      primaryBucketIdx = idx
    }
  }

  if (primaryBucketIdx === -1 || primaryMaxWeight <= 0) {
    return null
  }

  const primaryBucket = buckets[primaryBucketIdx]
  if (!primaryBucket) return null
  const rawPrimary = bucketAverageRgb(primaryBucket)
  const primary = adjustColorForTheme(rawPrimary, isLight)

  let secondaryBucketIdx = -1
  let secondaryMaxWeight = 0
  for (let idx = 0; idx < buckets.length; idx++) {
    if (circularBucketDistance(idx, primaryBucketIdx) < 3) continue
    const bucket = buckets[idx]
    if (bucket && bucket.weight > secondaryMaxWeight) {
      secondaryMaxWeight = bucket.weight
      secondaryBucketIdx = idx
    }
  }

  let rawSecondary: RgbTuple
  if (secondaryBucketIdx !== -1 && secondaryMaxWeight >= primaryMaxWeight * 0.18) {
    const secBucket = buckets[secondaryBucketIdx]
    rawSecondary = secBucket ? bucketAverageRgb(secBucket) : rawPrimary
  } else {
    const [ph, ps, pl] = rgbToHsl(primary[0], primary[1], primary[2])
    rawSecondary = hslToRgb((ph + 42 / 360) % 1, Math.max(0.58, ps), pl)
  }

  const secondary = adjustColorForTheme(rawSecondary, isLight)
  const atmosphere =
    atmosBucketIdx !== -1 && totalAtmosphereWeight > 0
      ? bucketAverageRgb(atmosphereBuckets[atmosBucketIdx]!)
      : rawPrimary

  return {
    primary,
    secondary,
    atmosphere,
    primaryHex: rgbToHex(primary),
    secondaryHex: rgbToHex(secondary),
    atmosphereHex: rgbToHex(atmosphere)
  }
}

function setCachedPalette(key: string, value: CoverPalette | null): void {
  if (paletteCache.has(key)) {
    paletteCache.delete(key)
  } else if (paletteCache.size >= MAX_CACHE_SIZE) {
    const firstKey = paletteCache.keys().next().value
    if (typeof firstKey === 'string') {
      paletteCache.delete(firstKey)
    }
  }
  paletteCache.set(key, value)
}

function loadImage(url: string, anonymousCrossOrigin = false): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    if (anonymousCrossOrigin) {
      img.crossOrigin = 'anonymous'
    }
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = url
  })
}

/**
 * Sample a local or remote album artwork file via Electron IPC data URL (falling back to local-image://)
 * so the offscreen sampling canvas stays untainted and theme-safe colors can be extracted.
 */
export async function extractCoverPaletteFromPath(
  coverPath: string | null | undefined,
  isLight: boolean
): Promise<CoverPalette | null> {
  if (!coverPath || coverPath.length < 5 || typeof document === 'undefined' || typeof Image === 'undefined') {
    return null
  }

  const cacheKey = `v2:${isLight ? 'L' : 'D'}:${coverPath}`
  if (paletteCache.has(cacheKey)) {
    const cached = paletteCache.get(cacheKey) ?? null
    setCachedPalette(cacheKey, cached)
    return cached
  }

  const isRemoteUrl = /^https?:\/\//i.test(coverPath)
  let imageSource: string | null = null
  if (isRemoteUrl) {
    imageSource = coverPath
  } else {
    try {
      if (window.electron?.media?.getCoverDataUrl) {
        imageSource = await window.electron.media.getCoverDataUrl(coverPath)
      }
    } catch {
      imageSource = null
    }

    if (!imageSource) {
      imageSource = `local-image://${coverPath.replace(/\\/g, '/')}`
    }
  }

  const img = await loadImage(imageSource, isRemoteUrl)
  if (!img) {
    setCachedPalette(cacheKey, null)
    return null
  }

  try {
    const canvas = document.createElement('canvas')
    canvas.width = SAMPLE_SIZE
    canvas.height = SAMPLE_SIZE
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) {
      setCachedPalette(cacheKey, null)
      return null
    }

    ctx.drawImage(img, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE)
    const imageData = ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE)
    const palette = extractPaletteFromPixels(imageData.data, isLight)
    setCachedPalette(cacheKey, palette)
    return palette
  } catch {
    setCachedPalette(cacheKey, null)
    return null
  }
}
