import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { musicBridge } from '@/services/bridge'
import {
  PALETTE_SURFACE_COLORS,
  normalizeAccentPalette,
  normalizeAmbientIntensity,
  normalizeHomeModules,
  normalizeHomeSpaceStyle,
  normalizeListDensity,
  normalizeNavStyle,
  normalizePlayerScrubberStyle,
  normalizePlayerStageStyle,
  normalizeSurfaceStyle,
  normalizeVisualizerStyle,
  parseBooleanSetting,
  resolveThemeSurfaceColor,
  useSettingsStore,
} from '@/stores/settings.store'
import {
  ACCENT_PALETTE_OPTIONS,
  DEFAULT_HOME_MODULES,
  type Settings,
} from '@/types/settings'
import {
  adjustColorForTheme,
  extractPaletteFromPixels,
  rgbToHsl,
} from '@/utils/cover-color'
import { DEFAULT_WAVEFORM_BARS, generateTrackWaveform } from '@/utils/waveform'

describe('appearance customization store & normalization', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
    document.documentElement.removeAttribute('data-palette')
    document.documentElement.removeAttribute('data-home-space')
    document.documentElement.removeAttribute('data-scrubber')
    document.documentElement.removeAttribute('data-surface')
    document.documentElement.removeAttribute('data-nav')
    document.documentElement.removeAttribute('data-density')
    document.documentElement.style.removeProperty('--ambient-opacity')
  })

  it('normalizes primitive helpers and native SQLite string serializations safely', () => {
    expect(parseBooleanSetting('true', false)).toBe(true)
    expect(parseBooleanSetting('false', true)).toBe(false)
    expect(parseBooleanSetting('1', false)).toBe(true)
    expect(parseBooleanSetting('0', true)).toBe(false)
    expect(parseBooleanSetting('invalid', true)).toBe(true)

    expect(normalizeAccentPalette('classic')).toBe('classic')
    expect(normalizeAccentPalette('vinylGold')).toBe('vinylGold')
    expect(normalizeAccentPalette('unknown-palette')).toBe('classic')

    expect(normalizePlayerStageStyle('liquid')).toBe('liquid')
    expect(normalizePlayerStageStyle('cassette')).toBe('cassette')
    expect(normalizePlayerStageStyle('poster')).toBe('poster')
    expect(normalizePlayerStageStyle('halo')).toBe('vinyl')
    expect(normalizePlayerStageStyle('square')).toBe('vinyl')

    expect(normalizeHomeSpaceStyle('orbital')).toBe('orbital')
    expect(normalizeHomeSpaceStyle('classic')).toBe('classic')
    expect(normalizeHomeSpaceStyle('unknown')).toBe('orbital')

    expect(normalizePlayerScrubberStyle('waveform')).toBe('waveform')
    expect(normalizePlayerScrubberStyle('line')).toBe('line')
    expect(normalizePlayerScrubberStyle('other')).toBe('waveform')

    expect(normalizeSurfaceStyle('editorial')).toBe('editorial')
    expect(normalizeSurfaceStyle('vinyl')).toBe('fluid')
    expect(normalizeSurfaceStyle('boxy')).toBe('fluid')

    expect(normalizeNavStyle('docked')).toBe('docked')
    expect(normalizeNavStyle('other')).toBe('floating')

    expect(normalizeListDensity('compact')).toBe('compact')
    expect(normalizeListDensity('huge')).toBe('comfortable')

    expect(normalizeVisualizerStyle('orbit')).toBe('orbit')
    expect(normalizeVisualizerStyle('nope')).toBe('bars')

    expect(normalizeAmbientIntensity('85')).toBe(85)
    expect(normalizeAmbientIntensity(-20)).toBe(0)
    expect(normalizeAmbientIntensity(180)).toBe(100)
    expect(normalizeAmbientIntensity('NaN')).toBe(65)
  })

  it('deduplicates and auto-completes homeModules from arrays or JSON strings', () => {
    expect(normalizeHomeModules('["favorites","hero","favorites","invalid"]')).toEqual([
      'favorites',
      'hero',
      'stats',
      'recent',
      'playlists',
    ])
    expect(normalizeHomeModules('corrupted-json')).toEqual([...DEFAULT_HOME_MODULES])
  })

  it('loads SQLite-serialized customization settings and applies DOM data-* attributes', async () => {
    const store = useSettingsStore()

    vi.spyOn(musicBridge.plugin, 'getAllSettings').mockResolvedValue({
      theme: 'light',
      splashTheme: 'emerald',
      volume: 0.85,
      playMode: 'sequence',
      language: 'zh-CN',
      fontSize: 15,
      visualizationStyle: 'orbit',
      visualizationFrameRate: 60,
      rememberPlaybackStatus: true,
      gaplessPlayback: true,
      musicFolders: [],
      includedFolders: [],
      lyricsFolders: [],
      minScanDuration: 30,
      autoScan: true,
      visualizerEnabled: true,
      disableSplashScreen: false,
      accentPalette: 'jadeMist',
      dynamicCoverAccent: 'false' as unknown as boolean,
      ambientBackground: 'true' as unknown as boolean,
      ambientIntensity: '40' as unknown as number,
      playerStageStyle: 'poster',
      homeSpaceStyle: 'classic',
      playerScrubberStyle: 'line',
      surfaceStyle: 'editorial',
      navStyle: 'docked',
      listDensity: 'compact',
      homeModules: '["playlists","stats"]' as unknown as Settings['homeModules'],
      hiddenHomeModules: '["recent"]' as unknown as Settings['hiddenHomeModules'],
    })

    await store.loadSettings()

    expect(store.accentPalette).toBe('jadeMist')
    expect(store.dynamicCoverAccent).toBe(false)
    expect(store.ambientBackground).toBe(true)
    expect(store.ambientIntensity).toBe(40)
    expect(store.playerStageStyle).toBe('poster')
    expect(store.homeSpaceStyle).toBe('classic')
    expect(store.playerScrubberStyle).toBe('line')
    expect(store.surfaceStyle).toBe('editorial')
    expect(store.navStyle).toBe('docked')
    expect(store.listDensity).toBe('compact')
    expect(store.visualizationStyle).toBe('orbit')
    expect(store.homeModules).toEqual(['playlists', 'stats', 'hero', 'recent', 'favorites'])
    expect(store.hiddenHomeModules).toEqual(['recent'])

    expect(document.documentElement.getAttribute('data-palette')).toBe('jadeMist')
    expect(document.documentElement.getAttribute('data-home-space')).toBe('classic')
    expect(document.documentElement.getAttribute('data-scrubber')).toBe('line')
    expect(document.documentElement.getAttribute('data-surface')).toBe('editorial')
    expect(document.documentElement.getAttribute('data-nav')).toBe('docked')
    expect(document.documentElement.getAttribute('data-density')).toBe('compact')
    expect(document.documentElement.style.getPropertyValue('--ambient-opacity')).toBe('0.4')
  })

  it('cycles playerStageStyle and resets all personalization fields via resetSettings()', async () => {
    const store = useSettingsStore()
    vi.spyOn(musicBridge.plugin, 'setSettings').mockResolvedValue({ success: true })
    vi.spyOn(musicBridge.plugin, 'resetSettings').mockResolvedValue({
      theme: 'dark',
      splashTheme: 'cosmic',
      volume: 0.85,
      playMode: 'sequence',
      language: 'zh-CN',
      fontSize: 14,
      visualizationStyle: 'bars',
      visualizationFrameRate: 60,
      rememberPlaybackStatus: true,
      gaplessPlayback: true,
      musicFolders: [],
      includedFolders: [],
      lyricsFolders: [],
      minScanDuration: 30,
      autoScan: true,
      visualizerEnabled: true,
      disableSplashScreen: false,
    })

    expect(await store.cyclePlayerStageStyle()).toBe('liquid')
    expect(await store.cyclePlayerStageStyle()).toBe('cassette')
    expect(await store.cyclePlayerStageStyle()).toBe('poster')
    expect(await store.cyclePlayerStageStyle()).toBe('vinyl')

    await store.setAccentPalette('crimsonVelvet')
    await store.setHomeSpaceStyle('classic')
    await store.setPlayerScrubberStyle('line')
    await store.setNavStyle('docked')
    await store.setHomeLayout(['playlists', 'hero', 'stats', 'recent', 'favorites'], ['stats'])
    expect(document.documentElement.getAttribute('data-palette')).toBe('crimsonVelvet')
    expect(document.documentElement.getAttribute('data-home-space')).toBe('classic')
    expect(document.documentElement.getAttribute('data-scrubber')).toBe('line')

    const resetOk = await store.resetSettings()
    expect(resetOk).toBe(true)
    expect(store.accentPalette).toBe('classic')
    expect(store.playerStageStyle).toBe('vinyl')
    expect(store.homeSpaceStyle).toBe('orbital')
    expect(store.playerScrubberStyle).toBe('waveform')
    expect(store.navStyle).toBe('floating')
    expect(store.surfaceStyle).toBe('fluid')
    expect(store.listDensity).toBe('comfortable')
    expect(store.homeModules).toEqual([...DEFAULT_HOME_MODULES])
    expect(store.hiddenHomeModules).toEqual([])
    expect(document.documentElement.getAttribute('data-palette')).toBe('classic')
  })

  it('resolves distinct dark and light surface colors for all 6 palettes and restores classic defaults', async () => {
    const store = useSettingsStore()
    vi.spyOn(musicBridge.plugin, 'setSettings').mockResolvedValue({ success: true })

    expect(ACCENT_PALETTE_OPTIONS).toHaveLength(6)
    for (const palette of ACCENT_PALETTE_OPTIONS) {
      const darkHex = resolveThemeSurfaceColor('dark', palette)
      const lightHex = resolveThemeSurfaceColor('light', palette)
      expect(darkHex).toBe(PALETTE_SURFACE_COLORS[palette].dark)
      expect(lightHex).toBe(PALETTE_SURFACE_COLORS[palette].light)
      expect(darkHex).not.toBe(lightHex)
    }

    await store.setAccentPalette('vinylGold')
    expect(document.documentElement.getAttribute('data-palette')).toBe('vinylGold')
    const vinylDarkBg = document.documentElement.style.backgroundColor

    await store.setAccentPalette('classic')
    expect(document.documentElement.getAttribute('data-palette')).toBe('classic')
    const classicDarkBg = document.documentElement.style.backgroundColor
    expect(classicDarkBg).not.toBe(vinylDarkBg)

    await store.setTheme('light')
    expect(document.documentElement.classList.contains('light')).toBe(true)
    const classicLightBg = document.documentElement.style.backgroundColor
    expect(classicLightBg).not.toBe(classicDarkBg)
  })
})

describe('cover color extraction', () => {
  it('extracts vibrant primary and secondary colors from pixel data', () => {
    // Build a 4x4 RGBA buffer dominated by rich cyan/blue + warm coral accent
    const pixels = new Uint8ClampedArray(16 * 4)
    for (let i = 0; i < 12; i++) {
      pixels[i * 4] = 24
      pixels[i * 4 + 1] = 195
      pixels[i * 4 + 2] = 225
      pixels[i * 4 + 3] = 255
    }
    for (let i = 12; i < 16; i++) {
      pixels[i * 4] = 240
      pixels[i * 4 + 1] = 86
      pixels[i * 4 + 2] = 132
      pixels[i * 4 + 3] = 255
    }

    const darkPalette = extractPaletteFromPixels(pixels, false)
    expect(darkPalette).not.toBeNull()
    expect(darkPalette?.primaryHex).toMatch(/^#[0-9a-f]{6}$/)
    expect(darkPalette?.secondaryHex).toMatch(/^#[0-9a-f]{6}$/)

    const [, , darkLum] = rgbToHsl(
      darkPalette!.primary[0],
      darkPalette!.primary[1],
      darkPalette!.primary[2],
    )
    expect(darkLum).toBeGreaterThanOrEqual(0.54)
    expect(darkLum).toBeLessThanOrEqual(0.74)

    const lightPalette = extractPaletteFromPixels(pixels, true)
    expect(lightPalette).not.toBeNull()
    const [, , lightLum] = rgbToHsl(
      lightPalette!.primary[0],
      lightPalette!.primary[1],
      lightPalette!.primary[2],
    )
    expect(lightLum).toBeGreaterThanOrEqual(0.32)
    expect(lightLum).toBeLessThanOrEqual(0.5)
  })

  it('returns null for monochrome grayscale images and clamps extreme luminances safely', () => {
    const gray = new Uint8ClampedArray(16 * 4)
    for (let i = 0; i < 16; i++) {
      gray[i * 4] = 128
      gray[i * 4 + 1] = 128
      gray[i * 4 + 2] = 128
      gray[i * 4 + 3] = 255
    }
    expect(extractPaletteFromPixels(gray, false)).toBeNull()

    const adjustedDark = adjustColorForTheme([20, 40, 200], false)
    const [, , lDark] = rgbToHsl(adjustedDark[0], adjustedDark[1], adjustedDark[2])
    expect(lDark).toBeGreaterThanOrEqual(0.55)

    const adjustedLight = adjustColorForTheme([160, 240, 255], true)
    const [, , lLight] = rgbToHsl(adjustedLight[0], adjustedLight[1], adjustedLight[2])
    expect(lLight).toBeLessThanOrEqual(0.5)
  })
})

describe('deterministic track waveform generator', () => {
  it('generates bounded deterministic waveforms that vary by track seed', () => {
    const waveA1 = generateTrackWaveform('101-Nocturne-240')
    const waveA2 = generateTrackWaveform('101-Nocturne-240')
    const waveB = generateTrackWaveform('202-Daybreak-185', 32)
    const waveEmpty = generateTrackWaveform('')

    expect(waveA1).toHaveLength(DEFAULT_WAVEFORM_BARS)
    expect(waveA1).toEqual(waveA2)
    expect(waveB).toHaveLength(32)
    expect(waveA1.slice(0, 32)).not.toEqual(waveB)
    expect(waveEmpty).toHaveLength(DEFAULT_WAVEFORM_BARS)

    for (const amp of [...waveA1, ...waveB, ...waveEmpty]) {
      expect(amp).toBeGreaterThanOrEqual(0.22)
      expect(amp).toBeLessThanOrEqual(1)
    }
  })
})
