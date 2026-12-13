import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import { defineStore } from 'pinia'
import { normalizeLocale, setLocale, type LocaleCode } from '@/locales'
import { musicBridge } from '@/services/bridge'
import type { DisplayFrameRateInfo } from '@/services/native-plugins'
import { createDefaultSettings } from '@/services/web-fallback'
import type {
  FrameRateOption,
  PlayMode,
  Settings,
  SplashTheme,
  Theme,
  VisualizerStyle,
} from '@/types/settings'
import { normalizeFrameRate } from '@/utils/frame-rate'

export { normalizeFrameRate }

interface SettingsState extends Settings {
  isLoaded: boolean
  displayMaxRefreshRate: number | null
  displayCurrentRefreshRate: number | null
  supportedRefreshRates: number[]
}

const ALL_THEMES: Theme[] = ['dark', 'light']

export const THEME_SURFACE_COLORS: Record<Theme, string> = {
  dark: '#0f0f1a',
  light: '#ffffff',
}

export function normalizeTheme(value: unknown): Theme {
  return value === 'light' ? 'light' : 'dark'
}

export function normalizeSplashTheme(value: unknown): SplashTheme {
  if (
    value === 'cosmic' ||
    value === 'emerald' ||
    value === 'silicon' ||
    value === 'ethereal'
  ) {
    return value
  }
  return 'cosmic'
}

let activeSettingsPromise: Promise<void> | null = null

export function syncSystemBarsForSurface(isLightSurface: boolean, surfaceColor?: string): void {
  if (surfaceColor) {
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
      metaTheme.setAttribute('content', surfaceColor)
    }
    document.documentElement.style.backgroundColor = surfaceColor
    document.body.style.backgroundColor = surfaceColor
  }

  if (Capacitor.isNativePlatform()) {
    void StatusBar.setOverlaysWebView({ overlay: true }).catch(() => {})
    void StatusBar.setStyle({
      style: isLightSurface ? Style.Light : Style.Dark,
    }).catch(() => {})
    void musicBridge.plugin.setSystemBarsAppearance({ light: isLightSurface }).catch(() => {})
  }
}

export const useSettingsStore = defineStore('settings', {
  state: (): SettingsState => ({
    ...createDefaultSettings(),
    isLoaded: false,
    displayMaxRefreshRate: null,
    displayCurrentRefreshRate: null,
    supportedRefreshRates: [],
  }),

  actions: {
    async loadSettings() {
      if (activeSettingsPromise) return activeSettingsPromise
      activeSettingsPromise = (async () => {
        try {
          const settings = await musicBridge.plugin.getAllSettings()
          this.theme = normalizeTheme(settings.theme)
          this.splashTheme = normalizeSplashTheme(settings.splashTheme)
          this.volume = Number(settings.volume ?? 0.85)
          this.playMode = (settings.playMode as PlayMode) || 'sequence'
          this.language = normalizeLocale(settings.language)
          this.fontSize = Number(settings.fontSize ?? 14)
          this.visualizationStyle = (settings.visualizationStyle as VisualizerStyle) || 'bars'
          this.visualizationFrameRate = normalizeFrameRate(settings.visualizationFrameRate)
          this.rememberPlaybackStatus = Boolean(settings.rememberPlaybackStatus ?? true)
          this.gaplessPlayback = Boolean(settings.gaplessPlayback ?? true)
          this.musicFolders = Array.isArray(settings.musicFolders) ? settings.musicFolders : []
          this.includedFolders = Array.isArray(settings.includedFolders)
            ? settings.includedFolders
            : []
          this.lyricsFolders = Array.isArray(settings.lyricsFolders)
            ? settings.lyricsFolders
            : []
          this.minScanDuration = Number(settings.minScanDuration ?? 30)
          this.autoScan = Boolean(settings.autoScan ?? true)
          this.visualizerEnabled = Boolean(settings.visualizerEnabled ?? true)
          this.disableSplashScreen = Boolean(settings.disableSplashScreen ?? false)
        } catch (error) {
          console.error('[Settings] Load failed:', error)
        } finally {
          this.isLoaded = true
          this.applyTheme()
          this.applyAppearance()
          this.applyLanguage()
          void this.applyFrameRate()
          activeSettingsPromise = null
        }
      })()
      return activeSettingsPromise
    },

    async saveSettings(partial: Partial<Settings>): Promise<boolean> {
      try {
        const normalizedPartial: Partial<Settings> = {
          ...partial,
          ...(partial.theme !== undefined ? { theme: normalizeTheme(partial.theme) } : {}),
          ...(partial.splashTheme !== undefined
            ? { splashTheme: normalizeSplashTheme(partial.splashTheme) }
            : {}),
          ...(partial.language !== undefined
            ? { language: normalizeLocale(partial.language) }
            : {}),
          ...(partial.visualizationFrameRate !== undefined
            ? { visualizationFrameRate: normalizeFrameRate(partial.visualizationFrameRate) }
            : {}),
        }
        const raw = JSON.parse(JSON.stringify(normalizedPartial)) as Partial<Settings>
        Object.assign(this, normalizedPartial)
        await musicBridge.plugin.setSettings({ settings: raw })

        if (normalizedPartial.theme) this.applyTheme()
        if (normalizedPartial.fontSize !== undefined) this.applyAppearance()
        if (normalizedPartial.language) this.applyLanguage()
        if (normalizedPartial.visualizationFrameRate !== undefined) {
          void this.applyFrameRate()
        }
        return true
      } catch (error) {
        console.error('[Settings] Save failed:', error)
        return false
      }
    },

    async setTheme(theme: Theme) {
      const normalized = normalizeTheme(theme)
      this.theme = normalized
      this.applyTheme()
      await musicBridge.plugin.setSettings({ settings: { theme: normalized } })
    },

    async toggleTheme() {
      await this.setTheme(this.theme === 'dark' ? 'light' : 'dark')
    },

    applyTheme() {
      const root = document.documentElement
      for (const themeName of ALL_THEMES) {
        root.classList.remove(themeName)
      }
      const currentTheme = normalizeTheme(this.theme)
      this.theme = currentTheme
      root.classList.add(currentTheme)

      const isLightSurface = currentTheme === 'light'
      syncSystemBarsForSurface(isLightSurface, THEME_SURFACE_COLORS[currentTheme])
    },

    applyAppearance() {
      document.documentElement.style.setProperty('--font-size-base', `${this.fontSize}px`)
    },

    applyLanguage() {
      const normalized = normalizeLocale(this.language)
      this.language = normalized
      setLocale(normalized)
    },

    async setLanguage(language: LocaleCode) {
      const normalized = normalizeLocale(language)
      this.language = normalized
      this.applyLanguage()
      await musicBridge.plugin.setSettings({ settings: { language: normalized } })
    },

    async setVolume(volume: number) {
      this.volume = volume
      await musicBridge.plugin.setSettings({ settings: { volume } })
    },

    async setPlayMode(mode: PlayMode) {
      this.playMode = mode
      await musicBridge.plugin.setSettings({ settings: { playMode: mode } })
    },

    _applyDisplayInfo(info: DisplayFrameRateInfo | null | undefined) {
      if (!info || !(info.maxRefreshRate > 0)) return
      this.displayMaxRefreshRate = Math.round(info.maxRefreshRate)
      this.displayCurrentRefreshRate =
        info.appliedRefreshRate > 0 ? Math.round(info.appliedRefreshRate) : null
      this.supportedRefreshRates = Array.isArray(info.supportedRefreshRates)
        ? info.supportedRefreshRates
        : []
    },

    async applyFrameRate() {
      const normalized = normalizeFrameRate(this.visualizationFrameRate)
      this.visualizationFrameRate = normalized
      if (!Capacitor.isNativePlatform()) return
      try {
        const info = await musicBridge.plugin.setPreferredFrameRate({ fps: normalized })
        this._applyDisplayInfo(info)
      } catch (error) {
        console.warn('[Settings] Apply frame rate failed:', error)
      }
    },

    async refreshDisplayFrameRateInfo() {
      if (!Capacitor.isNativePlatform()) return
      try {
        const info = await musicBridge.plugin.getDisplayFrameRateInfo()
        this._applyDisplayInfo(info)
      } catch (error) {
        console.warn('[Settings] Get display frame rate info failed:', error)
      }
    },

    async setFrameRate(fps: FrameRateOption) {
      const normalized = normalizeFrameRate(fps)
      this.visualizationFrameRate = normalized
      await musicBridge.plugin.setSettings({
        settings: { visualizationFrameRate: normalized },
      })
      await this.applyFrameRate()
    },

    async setMinScanDuration(seconds: number) {
      this.minScanDuration = seconds
      await musicBridge.plugin.setSettings({ settings: { minScanDuration: seconds } })
    },

    async setIncludedFolders(folders: string[]) {
      this.includedFolders = [...folders]
      await musicBridge.plugin.setSettings({
        settings: { includedFolders: JSON.parse(JSON.stringify(folders)) as string[] },
      })
    },

    async removeMusicFolder(folder: string) {
      const updated = this.musicFolders.filter((f) => f !== folder)
      this.musicFolders = updated
      await musicBridge.plugin.setSettings({ settings: { musicFolders: updated } })
    },

    async removeLyricsFolder(folder: string) {
      const updated = this.lyricsFolders.filter((f) => f !== folder)
      this.lyricsFolders = updated
      await musicBridge.plugin.setSettings({
        settings: { lyricsFolders: JSON.parse(JSON.stringify(updated)) as string[] },
      })
    },

    async resetSettings(): Promise<boolean> {
      try {
        const defaults = await musicBridge.plugin.resetSettings()
        Object.assign(this, defaults)
        this.theme = normalizeTheme(defaults.theme)
        this.splashTheme = normalizeSplashTheme(defaults.splashTheme)
        this.language = normalizeLocale(defaults.language)
        this.visualizationFrameRate = normalizeFrameRate(defaults.visualizationFrameRate)
        this.applyTheme()
        this.applyAppearance()
        this.applyLanguage()
        void this.applyFrameRate()
        return true
      } catch (error) {
        console.error('[Settings] Reset failed:', error)
        return false
      }
    },
  },
})
