import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { musicBridge } from '@/services/bridge'
import type { CoverUpdateItem, Music } from '@/types/music'
import { resetLibraryStateForTest, useLibraryStore } from '@/stores/library.store'
import { usePlayerStore } from '@/stores/player.store'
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
    resetLibraryStateForTest()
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

function makeSampleTrack(id: number, overrides: Partial<Music> = {}): Music {
  return {
    id,
    title: `Track ${id}`,
    artist: 'Artist',
    album: 'Album',
    duration: 210,
    file_path: `/storage/emulated/0/Music/track_${id}.mp3`,
    content_uri: `content://media/external/audio/media/${id}`,
    folder_path: 'Music',
    file_size: 4096,
    format: 'MP3',
    bitrate: null,
    sample_rate: null,
    cover_path: null,
    lyrics_path: null,
    play_count: 0,
    is_favorite: 0,
    last_played_at: null,
    created_at: '2026-01-01 00:00:00',
    updated_at: '2026-01-01 00:00:00',
    ...overrides,
  }
}

describe('startup indexing & background cover enrichment optimization', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    resetLibraryStateForTest()
    vi.restoreAllMocks()
  })

  it('loadAll() skips getDeviceAudioFolders and checkTracksExist to keep cold start non-blocking', async () => {
    const libraryStore = useLibraryStore()
    const track = makeSampleTrack(101)

    vi.spyOn(musicBridge.plugin, 'getAllMusic').mockResolvedValue({ tracks: [track] })
    vi.spyOn(musicBridge.plugin, 'getAllPlaylists').mockResolvedValue({ playlists: [] })
    vi.spyOn(musicBridge.plugin, 'getFavorites').mockResolvedValue({ tracks: [] })
    vi.spyOn(musicBridge.plugin, 'getRecentlyPlayed').mockResolvedValue({ tracks: [] })
    vi.spyOn(musicBridge.plugin, 'checkStoragePermission').mockResolvedValue({
      granted: true,
      audioGranted: true,
      notificationsGranted: true,
      apiLevel: 34,
    })

    const foldersSpy = vi.spyOn(musicBridge.plugin, 'getDeviceAudioFolders')
    const existsSpy = vi.spyOn(musicBridge.plugin, 'checkTracksExist')

    await libraryStore.loadAll()

    expect(libraryStore.isLoaded).toBe(true)
    expect(libraryStore.allMusic).toHaveLength(1)
    expect(foldersSpy).not.toHaveBeenCalled()
    expect(existsSpy).not.toHaveBeenCalled()
  })

  it('syncLibraryIncremental() skips DB reload on unchanged state and refreshes only when tracks change', async () => {
    const libraryStore = useLibraryStore()
    const existing = makeSampleTrack(1)
    libraryStore.allMusic = [existing]
    libraryStore.isLoaded = true

    const scanSpy = vi
      .spyOn(musicBridge.plugin, 'scanDeviceMusic')
      .mockResolvedValueOnce({
        total: 1,
        added: 0,
        skipped: 1,
        failed: 0,
        errors: [],
        unchanged: true,
        updated: 0,
      })
      .mockResolvedValueOnce({
        total: 2,
        added: 1,
        skipped: 1,
        failed: 0,
        errors: [],
        unchanged: false,
        updated: 0,
        missingIds: [],
      })

    const getAllMusicSpy = vi
      .spyOn(musicBridge.plugin, 'getAllMusic')
      .mockResolvedValue({ tracks: [makeSampleTrack(2), existing] })
    vi.spyOn(musicBridge.plugin, 'getFavorites').mockResolvedValue({ tracks: [] })

    const v0 = libraryStore.musicMutationVersion
    const r1 = await libraryStore.syncLibraryIncremental()

    expect(r1?.unchanged).toBe(true)
    expect(scanSpy).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ mode: 'incremental' }),
    )
    expect(getAllMusicSpy).not.toHaveBeenCalled()
    expect(libraryStore.musicMutationVersion).toBe(v0)

    const r2 = await libraryStore.syncLibraryIncremental()
    expect(r2?.added).toBe(1)
    expect(getAllMusicSpy).toHaveBeenCalledTimes(1)
    expect(libraryStore.allMusic).toHaveLength(2)
    expect(libraryStore.musicMutationVersion).toBe(v0 + 1)
  })

  it('applies coversUpdated events in-place across library lists and playerStore without re-querying DB', async () => {
    const libraryStore = useLibraryStore()
    const playerStore = usePlayerStore()
    const track = makeSampleTrack(42, { is_favorite: 1 })

    let capturedCoversHandler: ((data: { updates: CoverUpdateItem[] }) => void) | null = null
    vi.spyOn(musicBridge.plugin, 'addListener').mockImplementation(
      async (eventName: string, listener: (payload: never) => void) => {
        if (eventName === 'coversUpdated') {
          capturedCoversHandler = listener as unknown as (data: {
            updates: CoverUpdateItem[]
          }) => void
        }
        return { remove: async () => {} }
      },
    )

    vi.spyOn(musicBridge.plugin, 'getAllMusic').mockResolvedValue({ tracks: [track] })
    vi.spyOn(musicBridge.plugin, 'getAllPlaylists').mockResolvedValue({ playlists: [] })
    vi.spyOn(musicBridge.plugin, 'getFavorites').mockResolvedValue({ tracks: [{ ...track }] })
    vi.spyOn(musicBridge.plugin, 'getRecentlyPlayed').mockResolvedValue({ tracks: [{ ...track }] })
    vi.spyOn(musicBridge.plugin, 'checkStoragePermission').mockResolvedValue({
      granted: true,
      audioGranted: true,
      notificationsGranted: true,
      apiLevel: 34,
    })

    await libraryStore.loadAll()
    await playerStore.setQueue([track], 0)
    const getAllMusicSpy = vi.mocked(musicBridge.plugin.getAllMusic)
    getAllMusicSpy.mockClear()

    expect(capturedCoversHandler).not.toBeNull()
    const vBefore = libraryStore.musicMutationVersion

    capturedCoversHandler!({
      updates: [
        {
          id: 42,
          cover_path: '/data/user/0/com.guli.musicattendant/cache/covers/art_abc.jpg',
          bitrate: 320000,
          sample_rate: 44100,
        },
      ],
    })

    expect(libraryStore.allMusic[0]?.cover_path).toBe(
      '/data/user/0/com.guli.musicattendant/cache/covers/art_abc.jpg',
    )
    expect(libraryStore.allMusic[0]?.bitrate).toBe(320000)
    expect(libraryStore.favorites[0]?.cover_path).toBe(
      '/data/user/0/com.guli.musicattendant/cache/covers/art_abc.jpg',
    )
    expect(libraryStore.recentlyPlayed[0]?.cover_path).toBe(
      '/data/user/0/com.guli.musicattendant/cache/covers/art_abc.jpg',
    )
    expect(libraryStore.musicMutationVersion).toBe(vBefore + 1)
    await vi.waitFor(() => {
      expect(playerStore.currentSong?.cover_path).toBe(
        '/data/user/0/com.guli.musicattendant/cache/covers/art_abc.jpg',
      )
    })
    expect(getAllMusicSpy).not.toHaveBeenCalled()
  })
})
