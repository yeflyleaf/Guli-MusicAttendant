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
  source: ActiveColorSource
}

export const activeCoverPalette = ref<CoverPalette | null>(null)
export const activeColorState = ref<ActiveColorState>({
  primaryHex: '#8b5cf6',
  accentHex: '#ec4899',
  source: 'preset'
})
export const paletteVersion = ref(0)

/**
 * Preview custom dual colors immediately while dragging a color picker,
 * without waiting for database persistence.
 */
export function previewStudioColors(primaryHex: string, accentHex: string, isLight: boolean): void {
  const safePrimary = normalizeHexColor(primaryHex, isLight ? '#7c3aed' : '#8b5cf6')
  const safeAccent = normalizeHexColor(accentHex, isLight ? '#db2777' : '#ec4899')
  applyStudioColorTokens(safePrimary, safeAccent, isLight)
  activeColorState.value = {
    primaryHex: safePrimary,
    accentHex: safeAccent,
    source: 'custom'
  }
  paletteVersion.value++
}

/**
 * Watch current track artwork and color/theme settings to synchronize Studio palettes,
 * custom dual colors, cover-extracted accents, and scene theme palettes seamlessly.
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

      if (!isStudioTheme) {
        clearStudioColorTokens()
        activeCoverPalette.value = null
        await nextTick()
        if (seq !== requestSeq) return
        if (typeof document !== 'undefined') {
          const styles = getComputedStyle(document.documentElement)
          const pHex = normalizeHexColor(styles.getPropertyValue('--primary-color'), '#8b5cf6')
          const aHex = normalizeHexColor(styles.getPropertyValue('--accent-color'), '#ec4899')
          activeColorState.value = {
            primaryHex: pHex,
            accentHex: aHex,
            source: 'scene'
          }
        }
        paletteVersion.value++
        return
      }

      if (dynamicEnabled && coverPath && coverPath.length >= 5) {
        const palette = await extractCoverPaletteFromPath(coverPath, isLight)
        if (seq !== requestSeq) return

        if (palette) {
          activeCoverPalette.value = palette
          applyStudioColorTokens(palette.primaryHex, palette.secondaryHex, isLight)
          activeColorState.value = {
            primaryHex: palette.primaryHex,
            accentHex: palette.secondaryHex,
            source: 'cover'
          }
          paletteVersion.value++
          return
        }
      }

      activeCoverPalette.value = null
      const resolved = getResolvedStudioPalette(accentPalette, isLight, customPrimary, customAccent)
      applyStudioColorTokens(resolved.primaryHex, resolved.accentHex, isLight)
      activeColorState.value = {
        primaryHex: resolved.primaryHex,
        accentHex: resolved.accentHex,
        source: accentPalette === 'custom' ? 'custom' : 'preset'
      }
      paletteVersion.value++
    },
    { immediate: true }
  )
}
