import { Capacitor } from '@capacitor/core'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import i18n, { setLocale } from '@/locales'
import { musicBridge } from '@/services/bridge'
import { webLocalMusic } from '@/services/web-fallback'
import { useSettingsStore } from '@/stores/settings.store'
import { DEFAULT_FRAME_RATE, FRAME_RATE_OPTIONS, type Settings } from '@/types/settings'
import {
  computeDeltaSeconds,
  getFrameIntervalThresholdMs,
  normalizeFrameRate,
  scaleSmoothingFactor,
} from '@/utils/frame-rate'
import SettingsView from '@/views/SettingsView.vue'

function makeSettings(overrides: Partial<Settings> = {}): Settings {
  return {
    theme: 'dark',
    splashTheme: 'cosmic',
    volume: 0.85,
    playMode: 'sequence',
    language: 'zh-CN',
    fontSize: 14,
    visualizationStyle: 'bars',
    visualizationFrameRate: DEFAULT_FRAME_RATE,
    rememberPlaybackStatus: true,
    gaplessPlayback: true,
    musicFolders: [],
    includedFolders: [],
    lyricsFolders: [],
    minScanDuration: 30,
    autoScan: true,
    visualizerEnabled: true,
    disableSplashScreen: false,
    ...overrides,
  }
}

describe('frame-rate helpers', () => {
  it('exposes the exact three-tier options 30, 60, 120 with 60 as default', () => {
    expect(FRAME_RATE_OPTIONS).toEqual([30, 60, 120])
    expect(DEFAULT_FRAME_RATE).toBe(60)
  })

  it('normalizes valid, legacy, string, and invalid frame rates into 30 / 60 / 120', () => {
    expect(normalizeFrameRate(30)).toBe(30)
    expect(normalizeFrameRate(60)).toBe(60)
    expect(normalizeFrameRate(120)).toBe(120)

    // Legacy 6-tier values
    expect(normalizeFrameRate(15)).toBe(30)
    expect(normalizeFrameRate(45)).toBe(60)
    expect(normalizeFrameRate(90)).toBe(120)

    // String & boundary values
    expect(normalizeFrameRate('30')).toBe(30)
    expect(normalizeFrameRate('60')).toBe(60)
    expect(normalizeFrameRate('120')).toBe(120)
    expect(normalizeFrameRate('44.9')).toBe(30)
    expect(normalizeFrameRate('89.9')).toBe(60)
    expect(normalizeFrameRate(144)).toBe(120)

    // Invalid / missing values fall back to default 60
    expect(normalizeFrameRate(0)).toBe(60)
    expect(normalizeFrameRate(-30)).toBe(60)
    expect(normalizeFrameRate(Number.NaN)).toBe(60)
    expect(normalizeFrameRate(Number.POSITIVE_INFINITY)).toBe(60)
    expect(normalizeFrameRate('invalid')).toBe(60)
    expect(normalizeFrameRate(undefined)).toBe(60)
    expect(normalizeFrameRate(null)).toBe(60)
  })

  it('computes jitter-tolerant frame intervals, clamped delta seconds, and equivalent smoothing', () => {
    expect(getFrameIntervalThresholdMs(30)).toBeCloseTo((1000 / 30) * 0.88, 5)
    expect(getFrameIntervalThresholdMs(60)).toBeCloseTo((1000 / 60) * 0.88, 5)
    expect(getFrameIntervalThresholdMs(120)).toBeCloseTo((1000 / 120) * 0.88, 5)

    expect(computeDeltaSeconds(1000, 0, 60)).toBeCloseTo(1 / 60, 5)
    expect(computeDeltaSeconds(1001, 1000, 120)).toBe(0.004)
    expect(computeDeltaSeconds(2000, 1000, 30)).toBe(0.1)
    expect(computeDeltaSeconds(1016, 1000, 60)).toBeCloseTo(0.016, 5)

    // Smoothing at 120 FPS composed 4 times matches 1 step at 30 FPS
    const step120 = scaleSmoothingFactor(0.65, 1 / 120, 30)
    const remainingAfter4 = Math.pow(1 - step120, 4)
    expect(1 - remainingAfter4).toBeCloseTo(0.65, 5)
  })
})

describe('settings.store frame rate management', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
    setLocale('zh-CN')
  })

  it('normalizes legacy persisted frame rates on loadSettings and resets to 60 on resetSettings', async () => {
    const store = useSettingsStore()

    vi.spyOn(musicBridge.plugin, 'getAllSettings').mockResolvedValue(
      makeSettings({ visualizationFrameRate: 90 as unknown as Settings['visualizationFrameRate'] }),
    )
    await store.loadSettings()
    expect(store.visualizationFrameRate).toBe(120)

    vi.spyOn(musicBridge.plugin, 'resetSettings').mockResolvedValue(makeSettings())
    await store.resetSettings()
    expect(store.visualizationFrameRate).toBe(60)
  })

  it('persists three-tier frame rate via setFrameRate and normalizes saveSettings input', async () => {
    const store = useSettingsStore()
    const setSettingsSpy = vi
      .spyOn(musicBridge.plugin, 'setSettings')
      .mockResolvedValue({ success: true })

    await store.setFrameRate(30)
    expect(store.visualizationFrameRate).toBe(30)
    expect(setSettingsSpy).toHaveBeenCalledWith({ settings: { visualizationFrameRate: 30 } })

    await store.saveSettings({
      visualizationFrameRate: 15 as unknown as Settings['visualizationFrameRate'],
    })
    expect(store.visualizationFrameRate).toBe(30)
    expect(setSettingsSpy).toHaveBeenLastCalledWith({
      settings: { visualizationFrameRate: 30 },
    })

    await store.setFrameRate(120)
    expect(store.visualizationFrameRate).toBe(120)
    expect(setSettingsSpy).toHaveBeenLastCalledWith({
      settings: { visualizationFrameRate: 120 },
    })
  })

  it('syncs display refresh rate info from native platform when available', async () => {
    const store = useSettingsStore()
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
    const setSettingsMock = vi.fn().mockResolvedValue({ success: true })
    const setPreferredMock = vi.fn().mockResolvedValue({
      requestedFps: 120,
      appliedRefreshRate: 119.88,
      maxRefreshRate: 119.88,
      supportedRefreshRates: [60, 120],
    })
    const getInfoMock = vi.fn().mockResolvedValue({
      appliedRefreshRate: 60,
      maxRefreshRate: 90,
      supportedRefreshRates: [60, 90],
    })
    vi.spyOn(musicBridge, 'plugin', 'get').mockReturnValue({
      ...webLocalMusic,
      setSettings: setSettingsMock,
      setPreferredFrameRate: setPreferredMock,
      getDisplayFrameRateInfo: getInfoMock,
    })

    await store.setFrameRate(120)

    expect(setSettingsMock).toHaveBeenCalledWith({ settings: { visualizationFrameRate: 120 } })
    expect(setPreferredMock).toHaveBeenCalledWith({ fps: 120 })
    expect(store.displayMaxRefreshRate).toBe(120)
    expect(store.displayCurrentRefreshRate).toBe(120)
    expect(store.supportedRefreshRates).toEqual([60, 120])

    await store.refreshDisplayFrameRateInfo()
    expect(getInfoMock).toHaveBeenCalledTimes(1)
    expect(store.displayMaxRefreshRate).toBe(90)
    expect(store.displayCurrentRefreshRate).toBe(60)
    expect(store.supportedRefreshRates).toEqual([60, 90])
  })
})

describe('SettingsView frame rate control', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
    setLocale('zh-CN')
  })

  it('renders three frame rate buttons (30 / 60 / 120), updates selection on click, and shows hardware cap hint', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const store = useSettingsStore()
    store.visualizationFrameRate = 60
    store.displayMaxRefreshRate = 60

    const setSettingsSpy = vi
      .spyOn(musicBridge.plugin, 'setSettings')
      .mockResolvedValue({ success: true })

    const wrapper = mount(SettingsView, {
      global: {
        plugins: [pinia, i18n],
      },
    })

    const buttons = wrapper.findAll('.fps-segmented button[role="radio"]')
    expect(buttons).toHaveLength(3)
    expect(buttons.map((b) => b.find('.fps-value').text())).toEqual([
      '30 帧/秒',
      '60 帧/秒',
      '120 帧/秒',
    ])
    expect(buttons[1]?.attributes('aria-checked')).toBe('true')
    expect(buttons[1]?.classes()).toContain('active')

    // At 60 FPS on a 60Hz display, hint should not be marked capped
    const initialHint = wrapper.find('.fps-hint')
    expect(initialHint.exists()).toBe(true)
    expect(initialHint.classes()).not.toContain('is-capped')

    // Click 120 FPS -> should update store and show hardware cap hint
    await buttons[2]?.trigger('click')
    expect(store.visualizationFrameRate).toBe(120)
    expect(setSettingsSpy).toHaveBeenCalledWith({ settings: { visualizationFrameRate: 120 } })
    expect(buttons[2]?.attributes('aria-checked')).toBe('true')

    const cappedHint = wrapper.find('.fps-hint')
    expect(cappedHint.exists()).toBe(true)
    expect(cappedHint.classes()).toContain('is-capped')
    expect(cappedHint.text()).toContain('60 Hz')

    // Click 30 FPS -> updates store and clears capped state
    await buttons[0]?.trigger('click')
    expect(store.visualizationFrameRate).toBe(30)
    expect(setSettingsSpy).toHaveBeenLastCalledWith({ settings: { visualizationFrameRate: 30 } })
    expect(buttons[0]?.attributes('aria-checked')).toBe('true')
    expect(wrapper.find('.fps-hint').classes()).not.toContain('is-capped')
  })
})
