import { ref, watch } from 'vue'
import { resolveCoverUrl } from '@/services/media-url'
import { usePlayerStore } from '@/stores/player.store'
import { useSettingsStore } from '@/stores/settings.store'
import { extractCoverPalette, type CoverPalette } from '@/utils/cover-color'

export const activeCoverPalette = ref<CoverPalette | null>(null)
export const paletteVersion = ref(0)

const DYNAMIC_STYLE_PROPS = [
  '--primary-color',
  '--primary-color-rgb',
  '--accent-color',
  '--accent-color-rgb',
  '--secondary-color-rgb',
  '--primary-light',
  '--primary-dark',
  '--shadow-glow',
  '--shadow-glow-strong',
] as const

function clearDynamicThemeStyles(): void {
  if (typeof document === 'undefined') return
  const style = document.documentElement.style
  for (const prop of DYNAMIC_STYLE_PROPS) {
    style.removeProperty(prop)
  }
}

function applyDynamicPaletteStyles(palette: CoverPalette, isLight: boolean): void {
  if (typeof document === 'undefined') return
  const style = document.documentElement.style
  const [pr, pg, pb] = palette.primary
  const [sr, sg, sb] = palette.secondary
  const primaryRgb = `${pr}, ${pg}, ${pb}`
  const secondaryRgb = `${sr}, ${sg}, ${sb}`

  style.setProperty('--primary-color', palette.primaryHex)
  style.setProperty('--primary-color-rgb', primaryRgb)
  style.setProperty('--accent-color', palette.secondaryHex)
  style.setProperty('--accent-color-rgb', secondaryRgb)
  style.setProperty('--secondary-color-rgb', secondaryRgb)
  style.setProperty('--primary-light', palette.primaryHex)
  style.setProperty('--primary-dark', palette.primaryHex)
  style.setProperty(
    '--shadow-glow',
    `0 0 24px rgba(${primaryRgb}, ${isLight ? '0.26' : '0.38'})`,
  )
  style.setProperty(
    '--shadow-glow-strong',
    `0 0 42px rgba(${primaryRgb}, ${isLight ? '0.38' : '0.55'})`,
  )
}

/**
 * Watch current track artwork and appearance settings to dynamically tint the app
 * with theme-safe colors extracted from album covers.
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
      ] as const,
    async ([coverPath, enabled, theme]) => {
      const seq = ++requestSeq
      const isLight = theme === 'light'

      if (!enabled || !coverPath) {
        clearDynamicThemeStyles()
        activeCoverPalette.value = null
        paletteVersion.value++
        return
      }

      const coverUrl = resolveCoverUrl(coverPath)
      const palette = await extractCoverPalette(coverUrl, isLight)
      if (seq !== requestSeq) return

      if (!palette) {
        clearDynamicThemeStyles()
        activeCoverPalette.value = null
        paletteVersion.value++
        return
      }

      applyDynamicPaletteStyles(palette, isLight)
      activeCoverPalette.value = palette
      paletteVersion.value++
    },
    { immediate: true },
  )
}
