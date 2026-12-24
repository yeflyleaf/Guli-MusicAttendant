import type { AccentPalette, Theme } from '@/types/settings'
import { hslToRgb, rgbToHex, rgbToHsl, type RgbTuple } from './cover-color'

export interface StudioPalettePair {
  primary: string
  accent: string
}

export type FixedStudioPalette = Exclude<AccentPalette, 'custom' | 'cover'>

export interface StudioPaletteDef {
  value: FixedStudioPalette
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
  '--bg-primary',
  '--bg-primary-rgb',
  '--bg-secondary',
  '--bg-secondary-rgb',
  '--bg-tertiary',
  '--bg-card',
  '--bg-hover',
  '--text-primary',
  '--text-secondary',
  '--text-muted',
  '--border-color',
  '--border-color-light',
  '--border-color-hover',
  '--border-color-active',
  '--gradient-primary',
  '--gradient-bg',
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

export interface StudioThemeTokens {
  primaryHex: string
  primaryRgb: string
  primaryLight: string
  primaryDark: string
  accentHex: string
  accentRgb: string
  atmosphereHex: string
  bgPrimaryHex: string
  bgPrimaryRgb: string
  bgSecondaryHex: string
  bgSecondaryRgb: string
  bgTertiaryHex: string
  bgCard: string
  bgHover: string
  textPrimary: string
  textSecondary: string
  textMuted: string
  borderColor: string
  borderColorLight: string
  borderColorHover: string
  borderColorActive: string
  gradientPrimary: string
  gradientBg: string
  gradientCard: string
  shadowGlow: string
  shadowGlowStrong: string
  scrollbarThumb: string
  scrollbarThumbHover: string
}

function clampRange(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function blendHue(h1: number, h2: number, t: number): number {
  let diff = h2 - h1
  if (diff > 0.5) diff -= 1
  if (diff < -0.5) diff += 1
  return (((h1 + diff * t) % 1) + 1) % 1
}

function rgbTupleToString(rgb: RgbTuple): string {
  return `${rgb[0]}, ${rgb[1]}, ${rgb[2]}`
}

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

/**
 * Compute full-spectrum Studio theme tokens (canvas, elevated surfaces, borders, text harmony,
 * gradients, glows, and scrollbars) derived from primary, accent, and optional atmosphere hues.
 */
export function computeStudioThemeTokens(
  primaryHex: string,
  accentHex: string,
  isLight: boolean,
  atmosphereHex?: string
): StudioThemeTokens {
  const safePrimary = normalizeHexColor(primaryHex, isLight ? '#7c3aed' : '#8b5cf6')
  const safeAccent = normalizeHexColor(accentHex, isLight ? '#db2777' : '#ec4899')
  const safeAtmosphere = normalizeHexColor(atmosphereHex, safePrimary)

  const primaryTuple = hexToRgbTuple(safePrimary)
  const accentTuple = hexToRgbTuple(safeAccent)
  const atmosTuple = hexToRgbTuple(safeAtmosphere)

  const primaryRgb = rgbTupleToString(primaryTuple)
  const accentRgb = rgbTupleToString(accentTuple)

  const [ph, ps] = rgbToHsl(primaryTuple[0], primaryTuple[1], primaryTuple[2])
  const [ah] = rgbToHsl(accentTuple[0], accentTuple[1], accentTuple[2])
  const [atmh, atms] = rgbToHsl(atmosTuple[0], atmosTuple[1], atmosTuple[2])

  const canvasH = atms >= 0.1 ? atmh : ph
  const { light: primaryLight, dark: primaryDark } = deriveLightDarkShades(safePrimary, isLight)
  const gradientPrimary = `linear-gradient(135deg, ${safePrimary} 0%, ${safeAccent} 100%)`

  if (isLight) {
    const bgPrimaryTuple = hslToRgb(canvasH, clampRange(ps * 0.52, 0.28, 0.48), 0.935)
    const bgSecondaryTuple = hslToRgb(canvasH, clampRange(ps * 0.36, 0.18, 0.34), 0.978)
    const bgTertiaryTuple = hslToRgb(blendHue(canvasH, ah, 0.22), clampRange(ps * 0.42, 0.22, 0.4), 0.895)

    const bgPrimaryHex = rgbToHex(bgPrimaryTuple)
    const bgPrimaryRgb = rgbTupleToString(bgPrimaryTuple)
    const bgSecondaryHex = rgbToHex(bgSecondaryTuple)
    const bgSecondaryRgb = rgbTupleToString(bgSecondaryTuple)
    const bgTertiaryHex = rgbToHex(bgTertiaryTuple)

    const borderInkRgb = rgbTupleToString(hslToRgb(canvasH, 0.36, 0.3))

    return {
      primaryHex: safePrimary,
      primaryRgb,
      primaryLight,
      primaryDark,
      accentHex: safeAccent,
      accentRgb,
      atmosphereHex: safeAtmosphere,
      bgPrimaryHex,
      bgPrimaryRgb,
      bgSecondaryHex,
      bgSecondaryRgb,
      bgTertiaryHex,
      bgCard: `rgba(${bgSecondaryRgb}, 0.8)`,
      bgHover: `rgba(${primaryRgb}, 0.11)`,
      textPrimary: rgbToHex(hslToRgb(canvasH, 0.26, 0.13)),
      textSecondary: rgbToHex(hslToRgb(canvasH, 0.18, 0.34)),
      textMuted: rgbToHex(hslToRgb(canvasH, 0.14, 0.48)),
      borderColor: `rgba(${borderInkRgb}, 0.15)`,
      borderColorLight: `rgba(${borderInkRgb}, 0.09)`,
      borderColorHover: `rgba(${primaryRgb}, 0.3)`,
      borderColorActive: `rgba(${primaryRgb}, 0.5)`,
      gradientPrimary,
      gradientBg: `radial-gradient(circle at 18% 12%, rgba(${primaryRgb}, 0.11) 0%, transparent 54%), radial-gradient(circle at 84% 86%, rgba(${accentRgb}, 0.09) 0%, transparent 56%), linear-gradient(180deg, ${bgPrimaryHex} 0%, ${bgSecondaryHex} 100%)`,
      gradientCard: `linear-gradient(135deg, rgba(${primaryRgb}, 0.12) 0%, rgba(${accentRgb}, 0.09) 100%)`,
      shadowGlow: `0 0 24px rgba(${primaryRgb}, 0.24)`,
      shadowGlowStrong: `0 0 44px rgba(${primaryRgb}, 0.36)`,
      scrollbarThumb: `rgba(${primaryRgb}, 0.24)`,
      scrollbarThumbHover: `rgba(${primaryRgb}, 0.42)`
    }
  }

  const bgPrimaryTuple = hslToRgb(canvasH, clampRange(ps * 0.52, 0.3, 0.46), 0.075)
  const bgSecondaryTuple = hslToRgb(canvasH, clampRange(ps * 0.46, 0.26, 0.4), 0.125)
  const bgTertiaryTuple = hslToRgb(blendHue(canvasH, ah, 0.25), clampRange(ps * 0.42, 0.24, 0.38), 0.165)

  const bgPrimaryHex = rgbToHex(bgPrimaryTuple)
  const bgPrimaryRgb = rgbTupleToString(bgPrimaryTuple)
  const bgSecondaryHex = rgbToHex(bgSecondaryTuple)
  const bgSecondaryRgb = rgbTupleToString(bgSecondaryTuple)
  const bgTertiaryHex = rgbToHex(bgTertiaryTuple)

  const borderTintRgb = rgbTupleToString(hslToRgb(canvasH, 0.38, 0.76))

  return {
    primaryHex: safePrimary,
    primaryRgb,
    primaryLight,
    primaryDark,
    accentHex: safeAccent,
    accentRgb,
    atmosphereHex: safeAtmosphere,
    bgPrimaryHex,
    bgPrimaryRgb,
    bgSecondaryHex,
    bgSecondaryRgb,
    bgTertiaryHex,
    bgCard: `rgba(${bgSecondaryRgb}, 0.68)`,
    bgHover: `rgba(${primaryRgb}, 0.14)`,
    textPrimary: rgbToHex(hslToRgb(canvasH, 0.14, 0.96)),
    textSecondary: rgbToHex(hslToRgb(canvasH, 0.16, 0.72)),
    textMuted: rgbToHex(hslToRgb(canvasH, 0.14, 0.51)),
    borderColor: `rgba(${borderTintRgb}, 0.18)`,
    borderColorLight: `rgba(${borderTintRgb}, 0.09)`,
    borderColorHover: `rgba(${primaryRgb}, 0.34)`,
    borderColorActive: `rgba(${primaryRgb}, 0.58)`,
    gradientPrimary,
    gradientBg: `radial-gradient(circle at 18% 12%, rgba(${primaryRgb}, 0.14) 0%, transparent 52%), radial-gradient(circle at 84% 86%, rgba(${accentRgb}, 0.12) 0%, transparent 54%), linear-gradient(180deg, ${bgPrimaryHex} 0%, ${bgSecondaryHex} 100%)`,
    gradientCard: `linear-gradient(135deg, rgba(${primaryRgb}, 0.16) 0%, rgba(${accentRgb}, 0.12) 100%)`,
    shadowGlow: `0 0 24px rgba(${primaryRgb}, 0.34)`,
    shadowGlowStrong: `0 0 44px rgba(${primaryRgb}, 0.52)`,
    scrollbarThumb: `rgba(${primaryRgb}, 0.26)`,
    scrollbarThumbHover: `rgba(${primaryRgb}, 0.44)`
  }
}

export interface ResolvedStudioPalette {
  primaryHex: string
  accentHex: string
  primaryRgb: string
  accentRgb: string
}

/**
 * Resolve final Studio primary and accent colors for preset, custom, or cover-fallback palette choices.
 */
export function getResolvedStudioPalette(
  paletteId: AccentPalette,
  isLight: boolean,
  customPrimary: string,
  customAccent: string,
  fallbackPreset: FixedStudioPalette = 'aurora'
): ResolvedStudioPalette {
  let primaryHex: string
  let accentHex: string

  if (paletteId === 'custom') {
    primaryHex = normalizeHexColor(customPrimary, isLight ? '#7c3aed' : '#8b5cf6')
    accentHex = normalizeHexColor(customAccent, isLight ? '#db2777' : '#ec4899')
  } else {
    const targetValue = paletteId === 'cover' ? fallbackPreset : paletteId
    const preset = STUDIO_PALETTES.find((p) => p.value === targetValue) ?? STUDIO_PALETTES[0]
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
 * Apply synchronized Studio primary, accent, canvas, surface, border, typography, glow,
 * scrollbar, and Element Plus CSS tokens.
 */
export function applyStudioColorTokens(
  primaryHex: string,
  accentHex: string,
  isLight: boolean,
  atmosphereHex?: string
): StudioThemeTokens {
  const tokens = computeStudioThemeTokens(primaryHex, accentHex, isLight, atmosphereHex)
  if (typeof document === 'undefined') return tokens

  const style = document.documentElement.style
  style.setProperty('--primary-color', tokens.primaryHex)
  style.setProperty('--primary-color-rgb', tokens.primaryRgb)
  style.setProperty('--primary-light', tokens.primaryLight)
  style.setProperty('--primary-dark', tokens.primaryDark)
  style.setProperty('--accent-color', tokens.accentHex)
  style.setProperty('--accent-color-rgb', tokens.accentRgb)

  style.setProperty('--bg-primary', tokens.bgPrimaryHex)
  style.setProperty('--bg-primary-rgb', tokens.bgPrimaryRgb)
  style.setProperty('--bg-secondary', tokens.bgSecondaryHex)
  style.setProperty('--bg-secondary-rgb', tokens.bgSecondaryRgb)
  style.setProperty('--bg-tertiary', tokens.bgTertiaryHex)
  style.setProperty('--bg-card', tokens.bgCard)
  style.setProperty('--bg-hover', tokens.bgHover)

  style.setProperty('--text-primary', tokens.textPrimary)
  style.setProperty('--text-secondary', tokens.textSecondary)
  style.setProperty('--text-muted', tokens.textMuted)

  style.setProperty('--border-color', tokens.borderColor)
  style.setProperty('--border-color-light', tokens.borderColorLight)
  style.setProperty('--border-color-hover', tokens.borderColorHover)
  style.setProperty('--border-color-active', tokens.borderColorActive)

  style.setProperty('--gradient-primary', tokens.gradientPrimary)
  style.setProperty('--gradient-bg', tokens.gradientBg)
  style.setProperty('--gradient-card', tokens.gradientCard)
  style.setProperty('--shadow-glow', tokens.shadowGlow)
  style.setProperty('--shadow-glow-strong', tokens.shadowGlowStrong)
  style.setProperty('--scrollbar-thumb', tokens.scrollbarThumb)
  style.setProperty('--scrollbar-thumb-hover', tokens.scrollbarThumbHover)

  style.setProperty('--el-color-primary', tokens.primaryHex)
  style.setProperty('--el-color-primary-light-3', mixHex(tokens.primaryHex, tokens.bgSecondaryHex, 0.7))
  style.setProperty('--el-color-primary-light-5', mixHex(tokens.primaryHex, tokens.bgSecondaryHex, 0.5))
  style.setProperty('--el-color-primary-light-7', mixHex(tokens.primaryHex, tokens.bgSecondaryHex, 0.3))
  style.setProperty('--el-color-primary-light-8', mixHex(tokens.primaryHex, tokens.bgSecondaryHex, 0.2))
  style.setProperty('--el-color-primary-light-9', mixHex(tokens.primaryHex, tokens.bgSecondaryHex, 0.1))
  style.setProperty('--el-color-primary-dark-2', tokens.primaryDark)

  return tokens
}

export interface OrbitalContrastPalette {
  primaryHex: string
  accentHex: string
  primaryRgb: string
  accentRgb: string
  shellBg: string
  shellBorder: string
  crestBg: string
  platterBg: string
  veilBg: string
  textPrimary: string
  textMuted: string
  trackStroke: string
  haloShadow: string
  isLightScene: boolean
}

const SCENE_ORBITAL_PAIRS: Partial<Record<Theme, StudioPalettePair>> = {
  interstellar: { primary: '#ffb703', accent: '#ff5400' },
  gothic: { primary: '#38f2ff', accent: '#a78bfa' },
  papercut: { primary: '#26f0c8', accent: '#ffd166' },
  quantum: { primary: '#ff3b9a', accent: '#ffbe0b' },
  sugarland: { primary: '#ff6bb5', accent: '#2ee6d0' },
  wasteland: { primary: '#00f5ff', accent: '#a3ff12' }
}

const SCENE_ORBITAL_SURFACE_HUES: Partial<Record<Theme, { h: number; s: number }>> = {
  interstellar: { h: 225 / 360, s: 0.45 },
  gothic: { h: 34 / 360, s: 0.34 },
  papercut: { h: 348 / 360, s: 0.34 },
  quantum: { h: 268 / 360, s: 0.46 },
  sugarland: { h: 334 / 360, s: 0.5 },
  wasteland: { h: 24 / 360, s: 0.38 }
}

function circularHueDistance(a: number, b: number): number {
  const diff = Math.abs(a - b)
  return Math.min(diff, 1 - diff)
}

function buildOrbitalSurfaces(
  baseH: number,
  baseSat: number,
  primaryRgb: string,
  primaryHex: string,
  accentHex: string,
  accentRgb: string,
  isLightScene: boolean
): OrbitalContrastPalette {
  const platterCoreHex = rgbToHex(hslToRgb(baseH, clampRange(baseSat * 0.65, 0.22, 0.48), 0.21))
  const platterMidHex = rgbToHex(hslToRgb(baseH, clampRange(baseSat * 0.55, 0.18, 0.42), 0.09))
  const platterEdgeHex = rgbToHex(hslToRgb(baseH, clampRange(baseSat * 0.48, 0.14, 0.36), 0.04))
  const platterBg = `radial-gradient(circle, ${platterCoreHex} 0%, ${platterMidHex} 64%, ${platterEdgeHex} 100%)`

  const veilTuple = hslToRgb(baseH, clampRange(baseSat * 0.55, 0.2, 0.45), 0.08)
  const veilBg = `rgba(${rgbTupleToString(veilTuple)}, 0.52)`

  if (isLightScene) {
    const shellTuple = hslToRgb(baseH, clampRange(baseSat * 0.64, 0.36, 0.52), 0.14)
    const crestTuple = hslToRgb(baseH, clampRange(baseSat * 0.6, 0.32, 0.48), 0.11)
    const crestRgb = rgbTupleToString(crestTuple)
    const textPrimary = rgbToHex(hslToRgb(baseH, 0.18, 0.97))
    const mutedRgb = rgbTupleToString(hslToRgb(baseH, 0.24, 0.85))

    return {
      primaryHex,
      accentHex,
      primaryRgb,
      accentRgb,
      shellBg: `rgba(${rgbTupleToString(shellTuple)}, 0.94)`,
      shellBorder: `rgba(${primaryRgb}, 0.72)`,
      crestBg: `rgba(${crestRgb}, 0.96)`,
      platterBg,
      veilBg,
      textPrimary,
      textMuted: `rgba(${mutedRgb}, 0.82)`,
      trackStroke: `rgba(${primaryRgb}, 0.28)`,
      haloShadow: `0 16px 38px -8px rgba(${crestRgb}, 0.45), 0 0 28px rgba(${primaryRgb}, 0.42)`,
      isLightScene: true
    }
  }

  const shellTuple = hslToRgb(baseH, clampRange(baseSat * 0.62, 0.28, 0.52), 0.13)
  const crestTuple = hslToRgb(baseH, clampRange(baseSat * 0.58, 0.26, 0.48), 0.1)
  const crestRgb = rgbTupleToString(crestTuple)
  const mutedRgb = rgbTupleToString(hslToRgb(baseH, 0.22, 0.86))

  return {
    primaryHex,
    accentHex,
    primaryRgb,
    accentRgb,
    shellBg: `rgba(${rgbTupleToString(shellTuple)}, 0.93)`,
    shellBorder: `rgba(${primaryRgb}, 0.65)`,
    crestBg: `rgba(${crestRgb}, 0.96)`,
    platterBg,
    veilBg,
    textPrimary: '#ffffff',
    textMuted: `rgba(${mutedRgb}, 0.8)`,
    trackStroke: `rgba(${primaryRgb}, 0.26)`,
    haloShadow: `0 18px 42px rgba(${crestRgb}, 0.68), 0 0 32px rgba(${primaryRgb}, 0.48)`,
    isLightScene: false
  }
}

/**
 * Resolve a harmonic, theme-reactive high-contrast palette for OrbitalPlayer so every
 * cover extraction, Studio palette, and dynamic scene theme visibly transforms the turntable.
 */
export function resolveOrbitalContrastPalette(
  theme: Theme,
  themePrimaryHex: string,
  themeAccentHex: string,
  atmosphereHex?: string
): OrbitalContrastPalette {
  const isLightScene = theme === 'light' || theme === 'sugarland'
  const scenePair = SCENE_ORBITAL_PAIRS[theme]

  if (scenePair) {
    const [pr, pg, pb] = hexToRgbTuple(scenePair.primary)
    const [ar, ag, ab] = hexToRgbTuple(scenePair.accent)
    const primaryRgb = `${pr}, ${pg}, ${pb}`
    const accentRgb = `${ar}, ${ag}, ${ab}`
    const surfaceHue = SCENE_ORBITAL_SURFACE_HUES[theme] ?? { h: 225 / 360, s: 0.42 }
    return buildOrbitalSurfaces(
      surfaceHue.h,
      surfaceHue.s,
      primaryRgb,
      scenePair.primary,
      scenePair.accent,
      accentRgb,
      isLightScene
    )
  }

  const safePrimary = normalizeHexColor(themePrimaryHex, isLightScene ? '#7c3aed' : '#8b5cf6')
  const safeAccent = normalizeHexColor(themeAccentHex, isLightScene ? '#db2777' : '#ec4899')
  const safeAtmos = normalizeHexColor(atmosphereHex, safePrimary)

  const [pr, pg, pb] = hexToRgbTuple(safePrimary)
  const [ar, ag, ab] = hexToRgbTuple(safeAccent)
  const [atmr, atmg, atmb] = hexToRgbTuple(safeAtmos)

  const [ph, ps, pl] = rgbToHsl(pr, pg, pb)
  const [ah, as, al] = rgbToHsl(ar, ag, ab)
  const [atmh, atms] = rgbToHsl(atmr, atmg, atmb)

  const orbPrimaryHex = rgbToHex(
    hslToRgb(
      ph,
      clampRange(Math.max(ps, 0.78), 0.78, 0.95),
      clampRange(pl < 0.63 ? 0.66 : pl, 0.63, 0.72)
    )
  )
  const orbAccentHue = circularHueDistance(ph, ah) < 22 / 360 ? (ph + 38 / 360) % 1 : ah
  const orbAccentHex = rgbToHex(
    hslToRgb(
      orbAccentHue,
      clampRange(Math.max(as, 0.78), 0.78, 0.95),
      clampRange(al < 0.63 ? 0.67 : al, 0.63, 0.72)
    )
  )

  const primaryRgb = rgbTupleToString(hexToRgbTuple(orbPrimaryHex))
  const accentRgb = rgbTupleToString(hexToRgbTuple(orbAccentHex))
  const baseH = atms >= 0.1 ? atmh : ph
  const baseSat = atms >= 0.1 ? atms : ps

  return buildOrbitalSurfaces(baseH, baseSat, primaryRgb, orbPrimaryHex, orbAccentHex, accentRgb, isLightScene)
}
