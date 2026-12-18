import { useSettingsStore } from '@/store/settings.store'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

export const VISUALIZER_STYLES = ['bars', 'wave', 'spectrum', 'mirror', 'mountain', 'orbit'] as const
export type VisualizerStyle = (typeof VISUALIZER_STYLES)[number]

export const VISUALIZER_STYLE_LABEL_MAP: Record<VisualizerStyle, string> = {
  bars: 'settings.appearance.styleBars',
  wave: 'settings.appearance.styleWave',
  spectrum: 'settings.appearance.styleSpectrum',
  mirror: 'settings.appearance.styleMirror',
  mountain: 'settings.appearance.styleMountain',
  orbit: 'settings.appearance.styleOrbit'
}

/**
 * 播放坞音频可视化样式切换与提示文案控制
 */
export function useVisualizerControls() {
  const settingsStore = useSettingsStore()
  const { t } = useI18n()

  const isKnownStyle = (style: string): style is VisualizerStyle =>
    VISUALIZER_STYLES.includes(style as VisualizerStyle)

  const currentStyle = computed<VisualizerStyle>(() =>
    isKnownStyle(settingsStore.visualizationStyle) ? settingsStore.visualizationStyle : VISUALIZER_STYLES[0]
  )

  const nextStyle = computed<VisualizerStyle>(() => {
    const idx = VISUALIZER_STYLES.indexOf(currentStyle.value)
    return VISUALIZER_STYLES[(idx + 1) % VISUALIZER_STYLES.length]
  })

  const visualizerCycleTooltip = computed(() => {
    if (!settingsStore.visualizerEnabled) {
      const enableLabel = t(VISUALIZER_STYLE_LABEL_MAP[currentStyle.value])
      return t('player.visualizerStyleEnable', { next: enableLabel })
    }
    const nextLabel = t(VISUALIZER_STYLE_LABEL_MAP[nextStyle.value])
    return t('player.visualizerStyleCycle', { next: nextLabel })
  })

  const cycleVisualizerStyle = async () => {
    if (!settingsStore.visualizerEnabled) {
      await settingsStore.saveSettings(
        isKnownStyle(settingsStore.visualizationStyle)
          ? { visualizerEnabled: true }
          : { visualizerEnabled: true, visualizationStyle: currentStyle.value }
      )
      return
    }
    await settingsStore.saveSettings({ visualizationStyle: nextStyle.value })
  }

  return {
    currentStyle,
    nextStyle,
    visualizerCycleTooltip,
    cycleVisualizerStyle
  }
}
