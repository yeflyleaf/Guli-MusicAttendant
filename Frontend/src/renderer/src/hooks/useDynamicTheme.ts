import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import { extractCoverPaletteFromPath, type CoverPalette } from '@/utils/cover-color'
import {
  applyStudioColorTokens,
  clearStudioColorTokens,
  getResolvedStudioPalette,
  normalizeHexColor
} from '@/utils/palettes'
import { nextTick, ref, watch } from 'vue'

export type ActiveColorSource = 'cover' | 'custom' | 'preset' | 'scene'

export interface ActiveColorState {
  primaryHex: string
  accentHex: string
  atmosphereHex: string
  bgPrimaryHex: string
  bgSecondaryHex: string
  source: ActiveColorSource
}

export const activeCoverPalette = ref<CoverPalette | null>(null)
export const activeColorState = ref<ActiveColorState>({
  primaryHex: '#8b5cf6',
  accentHex: '#ec4899',
  atmosphereHex: '#8b5cf6',
  bgPrimaryHex: '#0f101d',
  bgSecondaryHex: '#181a2f',
  source: 'preset'
})
export const paletteVersion = ref(0)

function rgbTokenToHex(raw: string, fallback: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return fallback
  if (trimmed.startsWith('#') || trimmed.startsWith('rgb')) {
    return normalizeHexColor(trimmed, fallback)
  }
  return normalizeHexColor(`rgb(${trimmed})`, fallback)
}

/**
 * Preview custom dual colors immediately while dragging a color picker,
 * without waiting for database persistence.
 */
export function previewStudioColors(primaryHex: string, accentHex: string, isLight: boolean): void {
  const tokens = applyStudioColorTokens(primaryHex, accentHex, isLight)
  activeColorState.value = {
    primaryHex: tokens.primaryHex,
    accentHex: tokens.accentHex,
    atmosphereHex: tokens.atmosphereHex,
    bgPrimaryHex: tokens.bgPrimaryHex,
    bgSecondaryHex: tokens.bgSecondaryHex,
    source: 'custom'
  }
  paletteVersion.value++
}

/**
 * Watch current track artwork and color/theme settings to synchronize Studio palettes,
 * custom dual colors, cover-extracted accents, full-spectrum tonal backgrounds, and scene themes.
 */
export function useDynamicTheme(): void {
  const playerStore = usePlayerStore()
  const settingsStore = useSettingsStore()
  let requestSeq = 0

  watch(
    () =>
      [
        playerStore.currentSong?.cover_path,
        settingsStore.dynamicCoverAccent,
        settingsStore.theme,
        settingsStore.accentPalette,
        settingsStore.customPrimaryColor,
        settingsStore.customAccentColor
      ] as const,
    async ([coverPath, dynamicEnabled, theme, accentPalette, customPrimary, customAccent]) => {
      const seq = ++requestSeq
      const isStudioTheme = theme === 'dark' || theme === 'light'
      const isLight = theme === 'light'
      const isCoverMode = accentPalette === 'cover' || dynamicEnabled

      if (!isStudioTheme) {
        clearStudioColorTokens()
        activeCoverPalette.value = null
        await nextTick()
        if (seq !== requestSeq) return
        if (typeof document !== 'undefined') {
          const styles = getComputedStyle(document.documentElement)
          const pHex = normalizeHexColor(styles.getPropertyValue('--primary-color'), '#8b5cf6')
          const aHex = normalizeHexColor(styles.getPropertyValue('--accent-color'), '#ec4899')
          const bgPrimaryHex = rgbTokenToHex(
            styles.getPropertyValue('--bg-primary-rgb'),
            isLight ? '#fff0f5' : '#090a0f'
          )
          const bgSecondaryHex = rgbTokenToHex(
            styles.getPropertyValue('--bg-secondary-rgb'),
            isLight ? '#ffe6f0' : '#12131f'
          )
          activeColorState.value = {
            primaryHex: pHex,
            accentHex: aHex,
            atmosphereHex: pHex,
            bgPrimaryHex,
            bgSecondaryHex,
            source: 'scene'
          }
        }
        paletteVersion.value++
        return
      }

      if (isCoverMode && coverPath && coverPath.length >= 5) {
        const palette = await extractCoverPaletteFromPath(coverPath, isLight)
        if (seq !== requestSeq) return

        if (palette) {
          activeCoverPalette.value = palette
          const tokens = applyStudioColorTokens(
            palette.primaryHex,
            palette.secondaryHex,
            isLight,
            palette.atmosphereHex
          )
          activeColorState.value = {
            primaryHex: tokens.primaryHex,
            accentHex: tokens.accentHex,
            atmosphereHex: tokens.atmosphereHex,
            bgPrimaryHex: tokens.bgPrimaryHex,
            bgSecondaryHex: tokens.bgSecondaryHex,
            source: 'cover'
          }
          paletteVersion.value++
          return
        }
      }

      activeCoverPalette.value = null
      const resolved = getResolvedStudioPalette(accentPalette, isLight, customPrimary, customAccent)
      const tokens = applyStudioColorTokens(resolved.primaryHex, resolved.accentHex, isLight)
      activeColorState.value = {
        primaryHex: tokens.primaryHex,
        accentHex: tokens.accentHex,
        atmosphereHex: tokens.atmosphereHex,
        bgPrimaryHex: tokens.bgPrimaryHex,
        bgSecondaryHex: tokens.bgSecondaryHex,
        source: accentPalette === 'custom' ? 'custom' : 'preset'
      }
      paletteVersion.value++
    },
    { immediate: true }
  )
}
