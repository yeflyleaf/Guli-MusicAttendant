import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import { defineStore } from 'pinia'
import { normalizeLocale, setLocale, type LocaleCode } from '@/locales'
import { musicBridge } from '@/services/bridge'
import type { DisplayFrameRateInfo } from '@/services/native-plugins'
import { createDefaultSettings } from '@/services/web-fallback'
import {
  DEFAULT_HOME_MODULES,
  type AccentPalette,
  type FrameRateOption,
  type HomeModuleId,
  type HomeSpaceStyle,
  type ListDensity,
  type NavStyle,
  type PlayerScrubberStyle,
  type PlayerStageStyle,
  type PlayMode,
  type Settings,
  type SplashTheme,
  type SurfaceStyle,
  type Theme,
  type VisualizerStyle,
} from '@/types/settings'
import { normalizeFrameRate } from '@/utils/frame-rate'

export { normalizeFrameRate }

interface SettingsState extends Settings {
  accentPalette: AccentPalette
  dynamicCoverAccent: boolean
  ambientBackground: boolean
  ambientIntensity: number
  playerStageStyle: PlayerStageStyle
  homeSpaceStyle: HomeSpaceStyle
  playerScrubberStyle: PlayerScrubberStyle
  surfaceStyle: SurfaceStyle
  navStyle: NavStyle
  listDensity: ListDensity
  homeModules: HomeModuleId[]
  hiddenHomeModules: HomeModuleId[]
  isLoaded: boolean
  displayMaxRefreshRate: number | null
  displayCurrentRefreshRate: number | null
  supportedRefreshRates: number[]
}

const ALL_THEMES: Theme[] = ['dark', 'light']
const VALID_HOME_MODULES = new Set<HomeModuleId>(DEFAULT_HOME_MODULES)

export const PALETTE_SURFACE_COLORS: Record<AccentPalette, Record<Theme, string>> = {
  classic: { dark: '#0f1117', light: '#eef2f6' },
  aurora: { dark: '#10091d', light: '#f1ecfa' },
  vinylGold: { dark: '#120e0a', light: '#f5efe6' },
  jadeMist: { dark: '#071314', light: '#e9f3f1' },
  crimsonVelvet: { dark: '#14090e', light: '#f6edf0' },
  electricCyan: { dark: '#060d18', light: '#e9f2f9' },
}

export const THEME_SURFACE_COLORS: Record<Theme, string> = {
  dark: PALETTE_SURFACE_COLORS.classic.dark,
  light: PALETTE_SURFACE_COLORS.classic.light,
}

export function resolveThemeSurfaceColor(theme: Theme, palette: AccentPalette): string {
  const normalizedTheme = normalizeTheme(theme)
  const normalizedPalette = normalizeAccentPalette(palette)
  return PALETTE_SURFACE_COLORS[normalizedPalette][normalizedTheme]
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

export function parseBooleanSetting(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') return value !== 0
  if (typeof value === 'string') {
    const trimmed = value.trim().toLowerCase()
    if (trimmed === 'true' || trimmed === '1') return true
    if (trimmed === 'false' || trimmed === '0') return false
  }
  return fallback
}

export function normalizeAccentPalette(value: unknown): AccentPalette {
  if (
    value === 'classic' ||
    value === 'aurora' ||
    value === 'vinylGold' ||
    value === 'jadeMist' ||
    value === 'crimsonVelvet' ||
    value === 'electricCyan'
  ) {
    return value
  }
  return 'classic'
}

export function normalizePlayerStageStyle(value: unknown): PlayerStageStyle {
  if (
    value === 'vinyl' ||
    value === 'liquid' ||
    value === 'cassette' ||
    value === 'poster'
  ) {
    return value
  }
  return 'vinyl'
}

export function normalizeHomeSpaceStyle(value: unknown): HomeSpaceStyle {
  return value === 'classic' ? 'classic' : 'orbital'
}

export function normalizePlayerScrubberStyle(value: unknown): PlayerScrubberStyle {
  return value === 'line' ? 'line' : 'waveform'
}

export function normalizeSurfaceStyle(value: unknown): SurfaceStyle {
  return value === 'editorial' ? 'editorial' : 'fluid'
}

export function normalizeNavStyle(value: unknown): NavStyle {
  return value === 'docked' ? 'docked' : 'floating'
}

export function normalizeListDensity(value: unknown): ListDensity {
  return value === 'compact' ? 'compact' : 'comfortable'
}

export function normalizeAmbientIntensity(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(num)) return 65
  return Math.max(0, Math.min(100, Math.round(num)))
}

export function normalizeVisualizerStyle(value: unknown): VisualizerStyle {
  if (
    value === 'bars' ||
    value === 'wave' ||
    value === 'spectrum' ||
    value === 'mirror' ||
    value === 'mountain' ||
    value === 'orbit'
  ) {
    return value
  }
  return 'bars'
}

function parseModuleArray(value: unknown): HomeModuleId[] {
  let rawList: unknown[] = []
  if (Array.isArray(value)) {
    rawList = value
  } else if (typeof value === 'string') {
    const trimmed = value.trim()
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed) as unknown
        if (Array.isArray(parsed)) rawList = parsed
      } catch {
        rawList = []
      }
    }
  }

  const seen = new Set<HomeModuleId>()
  const result: HomeModuleId[] = []
  for (const item of rawList) {
    if (typeof item === 'string' && VALID_HOME_MODULES.has(item as HomeModuleId)) {
      const mod = item as HomeModuleId
      if (!seen.has(mod)) {
        seen.add(mod)
        result.push(mod)
      }
    }
  }
  return result
}

export function normalizeHomeModules(value: unknown): HomeModuleId[] {
  const parsed = parseModuleArray(value)
  const seen = new Set<HomeModuleId>(parsed)
  for (const mod of DEFAULT_HOME_MODULES) {
    if (!seen.has(mod)) {
      seen.add(mod)
      parsed.push(mod)
    }
  }
  return parsed
}

export function normalizeHiddenHomeModules(value: unknown): HomeModuleId[] {
  return parseModuleArray(value)
}

function createInitialSettingsState(): SettingsState {
  const defaults = createDefaultSettings()
  return {
    ...defaults,
    accentPalette: normalizeAccentPalette(defaults.accentPalette),
    dynamicCoverAccent: parseBooleanSetting(defaults.dynamicCoverAccent, true),
    ambientBackground: parseBooleanSetting(defaults.ambientBackground, true),
    ambientIntensity: normalizeAmbientIntensity(defaults.ambientIntensity),
    playerStageStyle: normalizePlayerStageStyle(defaults.playerStageStyle),
    homeSpaceStyle: normalizeHomeSpaceStyle(defaults.homeSpaceStyle),
    playerScrubberStyle: normalizePlayerScrubberStyle(defaults.playerScrubberStyle),
    surfaceStyle: normalizeSurfaceStyle(defaults.surfaceStyle),
    navStyle: normalizeNavStyle(defaults.navStyle),
    listDensity: normalizeListDensity(defaults.listDensity),
    homeModules: normalizeHomeModules(defaults.homeModules),
    hiddenHomeModules: normalizeHiddenHomeModules(defaults.hiddenHomeModules),
    isLoaded: false,
    displayMaxRefreshRate: null,
    displayCurrentRefreshRate: null,
    supportedRefreshRates: [],
  }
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
  state: (): SettingsState => createInitialSettingsState(),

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
          this.visualizationStyle = normalizeVisualizerStyle(settings.visualizationStyle)
          this.visualizationFrameRate = normalizeFrameRate(settings.visualizationFrameRate)
          this.rememberPlaybackStatus = parseBooleanSetting(settings.rememberPlaybackStatus, true)
          this.gaplessPlayback = parseBooleanSetting(settings.gaplessPlayback, true)
          this.musicFolders = Array.isArray(settings.musicFolders) ? settings.musicFolders : []
          this.includedFolders = Array.isArray(settings.includedFolders)
            ? settings.includedFolders
            : []
          this.lyricsFolders = Array.isArray(settings.lyricsFolders)
            ? settings.lyricsFolders
            : []
          this.minScanDuration = Number(settings.minScanDuration ?? 30)
          this.autoScan = parseBooleanSetting(settings.autoScan, true)
          this.visualizerEnabled = parseBooleanSetting(settings.visualizerEnabled, true)
          this.disableSplashScreen = parseBooleanSetting(settings.disableSplashScreen, false)
          this.accentPalette = normalizeAccentPalette(settings.accentPalette)
          this.dynamicCoverAccent = parseBooleanSetting(settings.dynamicCoverAccent, true)
          this.ambientBackground = parseBooleanSetting(settings.ambientBackground, true)
          this.ambientIntensity = normalizeAmbientIntensity(settings.ambientIntensity)
          this.playerStageStyle = normalizePlayerStageStyle(settings.playerStageStyle)
          this.homeSpaceStyle = normalizeHomeSpaceStyle(settings.homeSpaceStyle)
          this.playerScrubberStyle = normalizePlayerScrubberStyle(settings.playerScrubberStyle)
          this.surfaceStyle = normalizeSurfaceStyle(settings.surfaceStyle)
          this.navStyle = normalizeNavStyle(settings.navStyle)
          this.listDensity = normalizeListDensity(settings.listDensity)
          this.homeModules = normalizeHomeModules(settings.homeModules)
          this.hiddenHomeModules = normalizeHiddenHomeModules(settings.hiddenHomeModules)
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
          ...(partial.visualizationStyle !== undefined
            ? { visualizationStyle: normalizeVisualizerStyle(partial.visualizationStyle) }
            : {}),
          ...(partial.visualizationFrameRate !== undefined
            ? { visualizationFrameRate: normalizeFrameRate(partial.visualizationFrameRate) }
            : {}),
          ...(partial.accentPalette !== undefined
            ? { accentPalette: normalizeAccentPalette(partial.accentPalette) }
            : {}),
          ...(partial.dynamicCoverAccent !== undefined
            ? { dynamicCoverAccent: parseBooleanSetting(partial.dynamicCoverAccent, true) }
            : {}),
          ...(partial.ambientBackground !== undefined
            ? { ambientBackground: parseBooleanSetting(partial.ambientBackground, true) }
            : {}),
          ...(partial.ambientIntensity !== undefined
            ? { ambientIntensity: normalizeAmbientIntensity(partial.ambientIntensity) }
            : {}),
          ...(partial.playerStageStyle !== undefined
            ? { playerStageStyle: normalizePlayerStageStyle(partial.playerStageStyle) }
            : {}),
          ...(partial.homeSpaceStyle !== undefined
            ? { homeSpaceStyle: normalizeHomeSpaceStyle(partial.homeSpaceStyle) }
            : {}),
          ...(partial.playerScrubberStyle !== undefined
            ? { playerScrubberStyle: normalizePlayerScrubberStyle(partial.playerScrubberStyle) }
            : {}),
          ...(partial.surfaceStyle !== undefined
            ? { surfaceStyle: normalizeSurfaceStyle(partial.surfaceStyle) }
            : {}),
          ...(partial.navStyle !== undefined
            ? { navStyle: normalizeNavStyle(partial.navStyle) }
            : {}),
          ...(partial.listDensity !== undefined
            ? { listDensity: normalizeListDensity(partial.listDensity) }
            : {}),
          ...(partial.homeModules !== undefined
            ? { homeModules: normalizeHomeModules(partial.homeModules) }
            : {}),
          ...(partial.hiddenHomeModules !== undefined
            ? { hiddenHomeModules: normalizeHiddenHomeModules(partial.hiddenHomeModules) }
            : {}),
        }
        const raw = JSON.parse(JSON.stringify(normalizedPartial)) as Partial<Settings>
        Object.assign(this, normalizedPartial)
        await musicBridge.plugin.setSettings({ settings: raw })

        if (normalizedPartial.theme) this.applyTheme()
        if (
          normalizedPartial.fontSize !== undefined ||
          normalizedPartial.accentPalette !== undefined ||
          normalizedPartial.ambientBackground !== undefined ||
          normalizedPartial.ambientIntensity !== undefined ||
          normalizedPartial.homeSpaceStyle !== undefined ||
          normalizedPartial.playerScrubberStyle !== undefined ||
          normalizedPartial.surfaceStyle !== undefined ||
          normalizedPartial.navStyle !== undefined ||
          normalizedPartial.listDensity !== undefined
        ) {
          this.applyAppearance()
        }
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
      syncSystemBarsForSurface(
        isLightSurface,
        resolveThemeSurfaceColor(currentTheme, this.accentPalette),
      )
    },

    applyAppearance() {
      const root = document.documentElement
      root.style.setProperty('--font-size-base', `${this.fontSize}px`)
      root.style.setProperty(
        '--ambient-opacity',
        String(this.ambientBackground ? this.ambientIntensity / 100 : 0),
      )
      const currentPalette = normalizeAccentPalette(this.accentPalette)
      this.accentPalette = currentPalette
      root.setAttribute('data-palette', currentPalette)
      root.setAttribute('data-home-space', this.homeSpaceStyle)
      root.setAttribute('data-scrubber', this.playerScrubberStyle)
      root.setAttribute('data-surface', this.surfaceStyle)
      root.setAttribute('data-nav', this.navStyle)
      root.setAttribute('data-density', this.listDensity)

      const currentTheme = normalizeTheme(this.theme)
      syncSystemBarsForSurface(
        currentTheme === 'light',
        resolveThemeSurfaceColor(currentTheme, currentPalette),
      )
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

    async setAccentPalette(palette: AccentPalette) {
      await this.saveSettings({ accentPalette: palette })
    },

    async setPlayerStageStyle(style: PlayerStageStyle) {
      await this.saveSettings({ playerStageStyle: style })
    },

    async cyclePlayerStageStyle(): Promise<PlayerStageStyle> {
      const order: PlayerStageStyle[] = ['vinyl', 'liquid', 'cassette', 'poster']
      const idx = order.indexOf(this.playerStageStyle)
      const next = order[(idx + 1) % order.length] ?? 'vinyl'
      await this.setPlayerStageStyle(next)
      return next
    },

    async setHomeSpaceStyle(style: HomeSpaceStyle) {
      await this.saveSettings({ homeSpaceStyle: style })
    },

    async setPlayerScrubberStyle(style: PlayerScrubberStyle) {
      await this.saveSettings({ playerScrubberStyle: style })
    },

    async setSurfaceStyle(style: SurfaceStyle) {
      await this.saveSettings({ surfaceStyle: style })
    },

    async setNavStyle(style: NavStyle) {
      await this.saveSettings({ navStyle: style })
    },

    async setListDensity(density: ListDensity) {
      await this.saveSettings({ listDensity: density })
    },

    async setAmbientIntensity(intensity: number) {
      await this.saveSettings({ ambientIntensity: intensity })
    },

    async setHomeLayout(modules: HomeModuleId[], hidden: HomeModuleId[]) {
      await this.saveSettings({
        homeModules: modules,
        hiddenHomeModules: hidden,
      })
    },

    async resetHomeLayout() {
      await this.setHomeLayout([...DEFAULT_HOME_MODULES], [])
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
        const nativeDefaults = await musicBridge.plugin.resetSettings()
        const frontendDefaults = createDefaultSettings()
        const merged = { ...frontendDefaults, ...nativeDefaults }
        Object.assign(this, merged)
        this.theme = normalizeTheme(merged.theme)
        this.splashTheme = normalizeSplashTheme(merged.splashTheme)
        this.language = normalizeLocale(merged.language)
        this.visualizationStyle = normalizeVisualizerStyle(merged.visualizationStyle)
        this.visualizationFrameRate = normalizeFrameRate(merged.visualizationFrameRate)
        this.accentPalette = normalizeAccentPalette(merged.accentPalette)
        this.dynamicCoverAccent = parseBooleanSetting(merged.dynamicCoverAccent, true)
        this.ambientBackground = parseBooleanSetting(merged.ambientBackground, true)
        this.ambientIntensity = normalizeAmbientIntensity(merged.ambientIntensity)
        this.playerStageStyle = normalizePlayerStageStyle(merged.playerStageStyle)
        this.homeSpaceStyle = normalizeHomeSpaceStyle(merged.homeSpaceStyle)
        this.playerScrubberStyle = normalizePlayerScrubberStyle(merged.playerScrubberStyle)
        this.surfaceStyle = normalizeSurfaceStyle(merged.surfaceStyle)
        this.navStyle = normalizeNavStyle(merged.navStyle)
        this.listDensity = normalizeListDensity(merged.listDensity)
        this.homeModules = normalizeHomeModules(merged.homeModules)
        this.hiddenHomeModules = normalizeHiddenHomeModules(merged.hiddenHomeModules)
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
