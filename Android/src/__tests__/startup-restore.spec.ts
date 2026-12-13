import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { musicBridge } from '@/services/bridge'
import { useLibraryStore } from '@/stores/library.store'
import { useSettingsStore } from '@/stores/settings.store'
import type { Settings } from '@/types/settings'

function createDeferred<T>() {
  let resolve!: (val: T) => void
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

describe('startup concurrent store deduplication', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  it('deduplicates concurrent libraryStore.loadAll() calls so second caller waits for loaded data', async () => {
    const libraryStore = useLibraryStore()
    const deferred = createDeferred<{ tracks: [] }>()

    const getAllMusicSpy = vi
      .spyOn(musicBridge.plugin, 'getAllMusic')
      .mockImplementation(() => deferred.promise)
    vi.spyOn(musicBridge.plugin, 'getFavorites').mockResolvedValue({ tracks: [] })
    vi.spyOn(musicBridge.plugin, 'getRecentlyPlayed').mockResolvedValue({ tracks: [] })
    vi.spyOn(musicBridge.plugin, 'getAllPlaylists').mockResolvedValue({ playlists: [] })

    const p1 = libraryStore.loadAll()
    const p2 = libraryStore.loadAll()

    let p2ResolvedEarly = false
    void p2.then(() => {
      p2ResolvedEarly = true
    })
    await Promise.resolve()

    await vi.waitFor(() => {
      expect(getAllMusicSpy).toHaveBeenCalledTimes(1)
    })

    expect(p2ResolvedEarly).toBe(false)

    deferred.resolve({ tracks: [] })
    await Promise.all([p1, p2])

    expect(libraryStore.isLoaded).toBe(true)
    expect(p2ResolvedEarly).toBe(true)
  })

  it('deduplicates concurrent settingsStore.loadSettings() calls', async () => {
    const settingsStore = useSettingsStore()
    const deferred = createDeferred<Settings>()

    const getAllSettingsSpy = vi
      .spyOn(musicBridge.plugin, 'getAllSettings')
      .mockImplementation(() => deferred.promise)

    const p1 = settingsStore.loadSettings()
    const p2 = settingsStore.loadSettings()

    let p2Done = false
    void p2.then(() => {
      p2Done = true
    })
    await Promise.resolve()

    expect(p2Done).toBe(false)
    expect(getAllSettingsSpy).toHaveBeenCalledTimes(1)

    deferred.resolve({
      theme: 'dark',
      splashTheme: 'cosmic',
      volume: 0.85,
      playMode: 'sequence',
      language: 'zh-CN',
      fontSize: 16,
      visualizationStyle: 'bars',
      visualizationFrameRate: 30,
      rememberPlaybackStatus: true,
      gaplessPlayback: true,
      musicFolders: [],
      includedFolders: [],
      lyricsFolders: [],
      minScanDuration: 0,
      autoScan: true,
      visualizerEnabled: true,
      disableSplashScreen: false,
    })

    await Promise.all([p1, p2])
    expect(settingsStore.isLoaded).toBe(true)
    expect(settingsStore.volume).toBe(0.85)
    expect(p2Done).toBe(true)
  })

  it('normalizes legacy unsupported themes to dark while preserving splashTheme, and toggles dark <-> light', async () => {
    document.documentElement.className = ''
    const settingsStore = useSettingsStore()

    vi.spyOn(musicBridge.plugin, 'getAllSettings').mockResolvedValue({
      theme: 'legacy-dynamic' as unknown as Settings['theme'],
      splashTheme: 'emerald',
      volume: 0.85,
      playMode: 'sequence',
      language: 'zh-CN',
      fontSize: 14,
      visualizationStyle: 'bars',
      visualizationFrameRate: 30,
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
    const setSettingsSpy = vi
      .spyOn(musicBridge.plugin, 'setSettings')
      .mockResolvedValue({ success: true })

    await settingsStore.loadSettings()

    expect(settingsStore.theme).toBe('dark')
    expect(settingsStore.splashTheme).toBe('emerald')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.classList.contains('light')).toBe(false)

    await settingsStore.toggleTheme()
    expect(settingsStore.theme).toBe('light')
    expect(document.documentElement.classList.contains('light')).toBe(true)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(setSettingsSpy).toHaveBeenCalledWith({ settings: { theme: 'light' } })

    await settingsStore.toggleTheme()
    expect(settingsStore.theme).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.classList.contains('light')).toBe(false)
    expect(setSettingsSpy).toHaveBeenCalledWith({ settings: { theme: 'dark' } })
  })

  it('normalizes legacy unsupported splashTheme values to cosmic', async () => {
    const settingsStore = useSettingsStore()

    vi.spyOn(musicBridge.plugin, 'getAllSettings').mockResolvedValue({
      theme: 'dark',
      splashTheme: 'legacy-splash' as unknown as Settings['splashTheme'],
      volume: 0.85,
      playMode: 'sequence',
      language: 'zh-CN',
      fontSize: 14,
      visualizationStyle: 'bars',
      visualizationFrameRate: 30,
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

    await settingsStore.loadSettings()

    expect(settingsStore.splashTheme).toBe('cosmic')
  })
})
