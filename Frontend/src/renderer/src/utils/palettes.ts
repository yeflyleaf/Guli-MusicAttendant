import type { AccentPalette, Theme } from '@/types/settings'
import { hslToRgb, rgbToHex, rgbToHsl, type RgbTuple } from './cover-color'

export interface StudioPalettePair {
  primary: string
  accent: string
}

export interface StudioPaletteDef {
  value: Exclude<AccentPalette, 'custom'>
  labelKey: string
  dark: StudioPalettePair
  light: StudioPalettePair
}

export const STUDIO_PALETTES: readonly StudioPaletteDef[] = [
  {
    value: 'aurora',
    labelKey: 'settings.appearance.paletteAurora',
    dark: { primary: '#8b5cf6', accent: '#ec4899' },
    light: { primary: '#7c3aed', accent: '#db2777' }
  },
  {
    value: 'amber',
    labelKey: 'settings.appearance.paletteAmber',
    dark: { primary: '#f59e0b', accent: '#f97316' },
    light: { primary: '#d97706', accent: '#ea580c' }
  },
  {
    value: 'emerald',
    labelKey: 'settings.appearance.paletteEmerald',
    dark: { primary: '#10b981', accent: '#06b6d4' },
    light: { primary: '#059669', accent: '#0891b2' }
  },
  {
    value: 'ocean',
    labelKey: 'settings.appearance.paletteOcean',
    dark: { primary: '#38bdf8', accent: '#6366f1' },
    light: { primary: '#0284c7', accent: '#4f46e5' }
  },
  {
    value: 'crimson',
    labelKey: 'settings.appearance.paletteCrimson',
    dark: { primary: '#f43f5e', accent: '#fb923c' },
    light: { primary: '#e11d48', accent: '#ea580c' }
  },
  {
    value: 'sakura',
    labelKey: 'settings.appearance.paletteSakura',
    dark: { primary: '#f472b6', accent: '#c084fc' },
    light: { primary: '#db2777', accent: '#9333ea' }
  },
  {
    value: 'indigo',
    labelKey: 'settings.appearance.paletteIndigo',
    dark: { primary: '#818cf8', accent: '#22d3ee' },
    light: { primary: '#4f46e5', accent: '#0891b2' }
  },
  {
    value: 'gold',
    labelKey: 'settings.appearance.paletteGold',
    dark: { primary: '#eab308', accent: '#fb7185' },
    light: { primary: '#ca8a04', accent: '#e11d48' }
  }
] as const

export const DYNAMIC_COLOR_PROPS = [
  '--primary-color',
  '--primary-color-rgb',
  '--primary-light',
  '--primary-dark',
  '--accent-color',
  '--accent-color-rgb',
  '--bg-hover',
  '--border-color-active',
  '--gradient-primary',
  '--gradient-card',
  '--shadow-glow',
  '--shadow-glow-strong',
  '--scrollbar-thumb',
  '--scrollbar-thumb-hover',
  '--el-color-primary',
  '--el-color-primary-light-3',
  '--el-color-primary-light-5',
  '--el-color-primary-light-7',
  '--el-color-primary-light-8',
  '--el-color-primary-light-9',
  '--el-color-primary-dark-2'
] as const

/**
 * Normalize #rrggbb, #rgb, or rgb(r, g, b) / rgba(...) color strings to lowercase #rrggbb.
 */
export function normalizeHexColor(input: string | null | undefined, fallback: string): string {
  if (!input || typeof input !== 'string') return fallback
  const trimmed = input.trim()

  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toLowerCase()
  }

  const shortMatch = /^#([0-9a-fA-F]{3})$/.exec(trimmed)
  if (shortMatch) {
    const [r, g, b] = shortMatch[1].split('')
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase()
  }

  const rgbMatch = /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)/.exec(trimmed)
  if (rgbMatch) {
    const r = Math.max(0, Math.min(255, Math.round(Number(rgbMatch[1]))))
    const g = Math.max(0, Math.min(255, Math.round(Number(rgbMatch[2]))))
    const b = Math.max(0, Math.min(255, Math.round(Number(rgbMatch[3]))))
    return rgbToHex([r, g, b])
  }

  return fallback
}

/**
 * Convert a #rrggbb hex string to an [r, g, b] tuple.
 */
export function hexToRgbTuple(hex: string): RgbTuple {
  const safe = normalizeHexColor(hex, '#8b5cf6')
  const r = parseInt(safe.slice(1, 3), 16)
  const g = parseInt(safe.slice(3, 5), 16)
  const b = parseInt(safe.slice(5, 7), 16)
  return [r, g, b]
}

/**
 * Blend two hex colors linearly using weightA in [0, 1].
 */
export function mixHex(hexA: string, hexB: string, weightA: number): string {
  const w = Math.max(0, Math.min(1, weightA))
  const [r1, g1, b1] = hexToRgbTuple(hexA)
  const [r2, g2, b2] = hexToRgbTuple(hexB)
  return rgbToHex([
    Math.round(r1 * w + r2 * (1 - w)),
    Math.round(g1 * w + g2 * (1 - w)),
    Math.round(b1 * w + b2 * (1 - w))
  ])
}

/**
 * Derive perceptually balanced light and dark shades from a primary hex color.
 */
export function deriveLightDarkShades(hex: string, isLight: boolean): { light: string; dark: string } {
  const [r, g, b] = hexToRgbTuple(hex)
  const [h, s, l] = rgbToHsl(r, g, b)
  const lightRgb = hslToRgb(h, Math.max(0.45, Math.min(0.92, s)), Math.min(0.84, l + (isLight ? 0.12 : 0.11)))
  const darkRgb = hslToRgb(h, Math.max(0.45, Math.min(0.95, s + 0.04)), Math.max(0.24, l - 0.11))
  return {
    light: rgbToHex(lightRgb),
    dark: rgbToHex(darkRgb)
  }
}

export interface ResolvedStudioPalette {
  primaryHex: string
  accentHex: string
  primaryRgb: string
  accentRgb: string
}

/**
 * Resolve final Studio primary and accent colors for preset or custom palette choices.
 */
export function getResolvedStudioPalette(
  paletteId: AccentPalette,
  isLight: boolean,
  customPrimary: string,
  customAccent: string
): ResolvedStudioPalette {
  let primaryHex: string
  let accentHex: string

  if (paletteId === 'custom') {
    primaryHex = normalizeHexColor(customPrimary, isLight ? '#7c3aed' : '#8b5cf6')
    accentHex = normalizeHexColor(customAccent, isLight ? '#db2777' : '#ec4899')
  } else {
    const preset = STUDIO_PALETTES.find((p) => p.value === paletteId) ?? STUDIO_PALETTES[0]
    const pair = isLight ? preset.light : preset.dark
    primaryHex = pair.primary
    accentHex = pair.accent
  }

  const [pr, pg, pb] = hexToRgbTuple(primaryHex)
  const [ar, ag, ab] = hexToRgbTuple(accentHex)

  return {
    primaryHex,
    accentHex,
    primaryRgb: `${pr}, ${pg}, ${pb}`,
    accentRgb: `${ar}, ${ag}, ${ab}`
  }
}

/**
 * Clear inline dynamic color overrides so authored dynamic scene themes retain full CSS control.
 */
export function clearStudioColorTokens(): void {
  if (typeof document === 'undefined') return
  const style = document.documentElement.style
  for (const prop of DYNAMIC_COLOR_PROPS) {
    style.removeProperty(prop)
  }
}

/**
 * Apply synchronized Studio primary, accent, surface, glow, scrollbar, and Element Plus CSS tokens.
 */
export function applyStudioColorTokens(primaryHex: string, accentHex: string, isLight: boolean): void {
  if (typeof document === 'undefined') return
  const safePrimary = normalizeHexColor(primaryHex, isLight ? '#7c3aed' : '#8b5cf6')
  const safeAccent = normalizeHexColor(accentHex, isLight ? '#db2777' : '#ec4899')
  const [pr, pg, pb] = hexToRgbTuple(safePrimary)
  const [ar, ag, ab] = hexToRgbTuple(safeAccent)
  const primaryRgb = `${pr}, ${pg}, ${pb}`
  const accentRgb = `${ar}, ${ag}, ${ab}`
  const { light, dark } = deriveLightDarkShades(safePrimary, isLight)
  const mixTarget = isLight ? '#ffffff' : '#121324'

  const style = document.documentElement.style
  style.setProperty('--primary-color', safePrimary)
  style.setProperty('--primary-color-rgb', primaryRgb)
  style.setProperty('--primary-light', light)
  style.setProperty('--primary-dark', dark)
  style.setProperty('--accent-color', safeAccent)
  style.setProperty('--accent-color-rgb', accentRgb)

  style.setProperty('--bg-hover', `rgba(${primaryRgb}, ${isLight ? '0.09' : '0.12'})`)
  style.setProperty('--border-color-active', `rgba(${primaryRgb}, ${isLight ? '0.46' : '0.52'})`)
  style.setProperty('--gradient-primary', `linear-gradient(135deg, ${safePrimary} 0%, ${safeAccent} 100%)`)
  style.setProperty(
    '--gradient-card',
    `linear-gradient(135deg, rgba(${primaryRgb}, ${isLight ? '0.12' : '0.16'}) 0%, rgba(${accentRgb}, ${isLight ? '0.09' : '0.12'}) 100%)`
  )
  style.setProperty('--shadow-glow', `0 0 24px rgba(${primaryRgb}, ${isLight ? '0.24' : '0.34'})`)
  style.setProperty('--shadow-glow-strong', `0 0 44px rgba(${primaryRgb}, ${isLight ? '0.36' : '0.52'})`)
  style.setProperty('--scrollbar-thumb', `rgba(${primaryRgb}, ${isLight ? '0.24' : '0.26'})`)
  style.setProperty('--scrollbar-thumb-hover', `rgba(${primaryRgb}, ${isLight ? '0.42' : '0.44'})`)

  style.setProperty('--el-color-primary', safePrimary)
  style.setProperty('--el-color-primary-light-3', mixHex(safePrimary, mixTarget, 0.7))
  style.setProperty('--el-color-primary-light-5', mixHex(safePrimary, mixTarget, 0.5))
  style.setProperty('--el-color-primary-light-7', mixHex(safePrimary, mixTarget, 0.3))
  style.setProperty('--el-color-primary-light-8', mixHex(safePrimary, mixTarget, 0.2))
  style.setProperty('--el-color-primary-light-9', mixHex(safePrimary, mixTarget, 0.1))
  style.setProperty('--el-color-primary-dark-2', dark)
}

export interface OrbitalContrastPalette {
  primaryHex: string
  accentHex: string
  primaryRgb: string
  accentRgb: string
  shellBg: string
  shellBorder: string
  crestBg: string
  textPrimary: string
  textMuted: string
  trackStroke: string
  haloShadow: string
  isLightScene: boolean
}

const SCENE_ORBITAL_PAIRS: Partial<Record<Theme, StudioPalettePair>> = {
  interstellar: { primary: '#ffb703', accent: '#ff5400' },
  gothic: { primary: '#38f2ff', accent: '#a78bfa' },
  papercut: { primary: '#10f5b2', accent: '#00c2ff' },
  quantum: { primary: '#ff3b9a', accent: '#ffbe0b' },
  sugarland: { primary: '#38bdf8', accent: '#facc15' },
  wasteland: { primary: '#00f5ff', accent: '#a3ff12' }
}

function circularHueDistance(a: number, b: number): number {
  const diff = Math.abs(a - b)
  return Math.min(diff, 1 - diff)
}

function computeStudioCounterPair(themePrimaryHex: string, themeAccentHex: string): StudioPalettePair {
  const [pr, pg, pb] = hexToRgbTuple(themePrimaryHex)
  const [ar, ag, ab] = hexToRgbTuple(themeAccentHex)
  const [ph] = rgbToHsl(pr, pg, pb)
  const [ah] = rgbToHsl(ar, ag, ab)

  let bestHue = (ph + 0.5) % 1
  let bestScore = -1

  for (let deg = 0; deg < 360; deg += 15) {
    const candidateHue = deg / 360
    const distPrimary = circularHueDistance(candidateHue, ph)
    const distAccent = circularHueDistance(candidateHue, ah)
    const score = Math.min(distPrimary, distAccent * 0.88)
    if (score > bestScore) {
      bestScore = score
      bestHue = candidateHue
    }
  }

  const primary = rgbToHex(hslToRgb(bestHue, 0.9, 0.62))
  const accent = rgbToHex(hslToRgb((bestHue + 34 / 360) % 1, 0.92, 0.65))
  return { primary, accent }
}

/**
 * Resolve a dedicated, intentionally counter-hued high-contrast palette for OrbitalPlayer
 * so it stands out sharply against every dynamic scene theme and Studio color palette.
 */
export function resolveOrbitalContrastPalette(
  theme: Theme,
  themePrimaryHex: string,
  themeAccentHex: string
): OrbitalContrastPalette {
  const isLightScene = theme === 'light' || theme === 'sugarland'
  const pair = SCENE_ORBITAL_PAIRS[theme] ?? computeStudioCounterPair(themePrimaryHex, themeAccentHex)
  const [pr, pg, pb] = hexToRgbTuple(pair.primary)
  const [ar, ag, ab] = hexToRgbTuple(pair.accent)
  const primaryRgb = `${pr}, ${pg}, ${pb}`
  const accentRgb = `${ar}, ${ag}, ${ab}`

  if (isLightScene) {
    return {
      primaryHex: pair.primary,
      accentHex: pair.accent,
      primaryRgb,
      accentRgb,
      shellBg: 'rgba(13, 16, 28, 0.95)',
      shellBorder: `rgba(${primaryRgb}, 0.72)`,
      crestBg: 'rgba(11, 14, 24, 0.96)',
      textPrimary: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.78)',
      trackStroke: `rgba(${primaryRgb}, 0.28)`,
      haloShadow: `0 16px 38px -8px rgba(15, 23, 42, 0.45), 0 0 28px rgba(${primaryRgb}, 0.4)`,
      isLightScene: true
    }
  }

  return {
    primaryHex: pair.primary,
    accentHex: pair.accent,
    primaryRgb,
    accentRgb,
    shellBg: 'rgba(16, 20, 36, 0.94)',
    shellBorder: `rgba(${primaryRgb}, 0.65)`,
    crestBg: 'rgba(12, 15, 28, 0.96)',
    textPrimary: '#ffffff',
    textMuted: 'rgba(226, 232, 240, 0.76)',
    trackStroke: `rgba(${primaryRgb}, 0.26)`,
    haloShadow: `0 18px 42px rgba(0, 0, 0, 0.66), 0 0 32px rgba(${primaryRgb}, 0.46)`,
    isLightScene: false
  }
}
