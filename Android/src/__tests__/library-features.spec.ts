import { createPinia, setActivePinia } from 'pinia'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { musicBridge } from '@/services/bridge'
import { useLibraryStore } from '@/stores/library.store'
import { usePlayerStore } from '@/stores/player.store'

beforeAll(() => {
  if (typeof HTMLMediaElement !== 'undefined') {
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  }
  if (typeof URL.createObjectURL !== 'function') {
    URL.createObjectURL = vi.fn(() => 'blob:mock-url')
  } else {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-url')
  }
})

let fileSeq = 1

async function seedTracks(count: number) {
  const files = Array.from({ length: count }, () => {
    const idx = fileSeq++
    return new File(['dummy-audio-data'], `TestTrack_${idx}.mp3`, { type: 'audio/mpeg' })
  })
  const libraryStore = useLibraryStore()
  await libraryStore.importBrowserFiles(files)
  await libraryStore.loadAll()
  return libraryStore.allMusic.slice(0, count)
}

describe('library & player integrated features', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('supports favorites toggle, hidden-track favorite fallback, batch set, and favorited_at ordering', async () => {
    const libraryStore = useLibraryStore()
    const playerStore = usePlayerStore()
    const [t1, t2, t3] = await seedTracks(3)
    expect(t1 && t2 && t3).toBeTruthy()
    if (!t1 || !t2 || !t3) return

    await playerStore.setQueue([t1, t2, t3], 0)
    expect(playerStore.currentSong?.is_favorite).toBe(0)

    const favRes = await libraryStore.toggleFavorite(t1.id)
    expect(favRes).toBe(true)
    expect(libraryStore.favoriteIds.has(t1.id)).toBe(true)
    expect(playerStore.currentSong?.is_favorite).toBe(1)

    // Hide t2 from local list then favorite it -> still resolves via fallback and enters favorites
    await libraryStore.hideFromLocal(t2.id)
    expect(libraryStore.allMusic.some((m) => m.id === t2.id)).toBe(false)
    expect(await libraryStore.toggleFavorite(t2.id)).toBe(true)
    expect(libraryStore.favorites.some((m) => m.id === t2.id)).toBe(true)
    expect(libraryStore.favorites[0]?.id).toBe(t2.id)

    // Batch favorite: t1 is already favorited so only t3 changes
    const addedCount = await libraryStore.setFavoriteBatch([t1.id, t3.id], true)
    expect(addedCount).toBe(1)
    expect(libraryStore.favoriteIds.has(t3.id)).toBe(true)

    // Unfavorite batch idempotently & restore via setFavorite (Undo path)
    const alreadyAdded = await libraryStore.setFavoriteBatch([t1.id, t3.id], true)
    expect(alreadyAdded).toBe(0)

    const removedCount = await libraryStore.setFavoriteBatch([t1.id, t2.id, t3.id], false)
    expect(removedCount).toBe(3)
    expect(libraryStore.favorites.some((m) => m.id === t1.id || m.id === t2.id || m.id === t3.id)).toBe(false)

    // Restore via idempotent setFavorite(true)
    expect(await libraryStore.setFavorite(t1.id, true)).toBe(true)
    expect(await libraryStore.setFavorite(t1.id, true)).toBe(true)
    expect(libraryStore.favoriteIds.has(t1.id)).toBe(true)
    expect(playerStore.currentSong?.is_favorite).toBe(1)

    // Clean back to false
    expect(await libraryStore.setFavorite(t1.id, false)).toBe(false)
    expect(playerStore.currentSong?.is_favorite).toBe(0)
  })

  it('serializes concurrent toggleFavorite calls per track and returns null on batch error', async () => {
    const libraryStore = useLibraryStore()
    const [t1] = await seedTracks(1)
    if (!t1) return

    let releaseFirst!: () => void
    const firstGate = new Promise<void>((res) => {
      releaseFirst = res
    })
    let callOrder = 0
    let secondStartedBeforeFirstSettled = false
    let firstSettled = false
    const origToggle = musicBridge.plugin.toggleFavorite.bind(musicBridge.plugin)
    const toggleSpy = vi.spyOn(musicBridge.plugin, 'toggleFavorite').mockImplementation(async (args) => {
      callOrder++
      if (callOrder === 1) {
        await firstGate
        const res = await origToggle(args)
        firstSettled = true
        return res
      }
      if (!firstSettled) {
        secondStartedBeforeFirstSettled = true
      }
      return origToggle(args)
    })

    try {
      const p1 = libraryStore.toggleFavorite(t1.id)
      const p2 = libraryStore.toggleFavorite(t1.id)
      await Promise.resolve()
      releaseFirst()
      const [r1, r2] = await Promise.all([p1, p2])
      expect(secondStartedBeforeFirstSettled).toBe(false)
      expect(r1).toBe(true)
      expect(r2).toBe(false)
      expect(libraryStore.favoriteIds.has(t1.id)).toBe(false)
    } finally {
      toggleSpy.mockRestore()
    }

    const batchErrSpy = vi
      .spyOn(musicBridge.plugin, 'setFavoriteBatch')
      .mockRejectedValue(new Error('DB failure'))
    try {
      expect(await libraryStore.setFavoriteBatch([t1.id], true)).toBeNull()
    } finally {
      batchErrSpy.mockRestore()
    }
  })

  it('preserves favorited hidden tracks when restoring playback status', async () => {
    const libraryStore = useLibraryStore()
    const playerStore = usePlayerStore()
    const [t1] = await seedTracks(1)
    if (!t1) return

    expect(await libraryStore.setFavorite(t1.id, true)).toBe(true)
    await playerStore.setQueue([t1], 0)
    playerStore.savePlaybackStatus()

    await libraryStore.hideFromLocal(t1.id)
    await libraryStore.refreshMusic()
    expect(libraryStore.allMusic.some((m) => m.id === t1.id)).toBe(false)
    expect(libraryStore.favorites.some((m) => m.id === t1.id)).toBe(true)

    playerStore.$patch({
      queue: [],
      originalQueue: [],
      currentSong: null,
      currentIndex: -1,
    })

    await playerStore.restorePlaybackStatus()
    expect(playerStore.queue.some((m) => m.id === t1.id)).toBe(true)
    expect(playerStore.currentSong?.id).toBe(t1.id)
    expect(playerStore.currentSong?.is_favorite).toBe(1)
  })

  it('tracks playlist match counts, prevents duplicates, supports batch remove/clear, and bumps version', async () => {
    const libraryStore = useLibraryStore()
    const [t1, t2, t3] = await seedTracks(3)
    if (!t1 || !t2 || !t3) return

    const v0 = libraryStore.playlistMutationVersion
    const p1 = await libraryStore.createPlaylist('Playlist A')
    const p2 = await libraryStore.createPlaylist('Playlist B')
    expect(p1).toBeTruthy()
    expect(p2).toBeTruthy()
    if (!p1 || !p2) return
    expect(libraryStore.playlistMutationVersion).toBe(v0 + 2)

    expect(await libraryStore.addToPlaylist(p1, t1.id)).toBe(true)
    expect(await libraryStore.addToPlaylist(p1, t1.id)).toBe(false)

    expect(await libraryStore.addBatchToPlaylist(p1, [t1.id, t2.id])).toBe(1)
    expect(await libraryStore.addBatchToPlaylist(p2, [t1.id, t2.id, t3.id])).toBe(3)

    const counts = await libraryStore.getPlaylistMatchCounts([t1.id, t2.id, t3.id])
    expect(counts[String(p1)]).toBe(2)
    expect(counts[String(p2)]).toBe(3)

    const removed = await libraryStore.removeBatchFromPlaylist(p2, [t1.id, t3.id])
    expect(removed).toBe(2)
    expect(await libraryStore.clearPlaylist(p1)).toBe(2)
  })

  it('records recently played on play, first resume after restore, single repeat, and syncs removals', async () => {
    const libraryStore = useLibraryStore()
    const playerStore = usePlayerStore()
    const [t1, t2] = await seedTracks(2)
    if (!t1 || !t2) return

    await libraryStore.clearRecentlyPlayed()

    await libraryStore.recordTrackPlayed(t1.id)
    await libraryStore.recordTrackPlayed(t2.id)

    expect(libraryStore.recentlyPlayed.slice(0, 2).map((m) => m.id)).toEqual([t2.id, t1.id])
    expect(libraryStore.allMusic.find((m) => m.id === t1.id)?.play_count).toBe(1)

    // Simulated restored track (hasRecordedCurrentPlay === false) records once on first resume()
    playerStore.queue = [t1]
    playerStore.originalQueue = [t1]
    playerStore.currentIndex = 0
    playerStore.currentSong = t1
    playerStore.hasRecordedCurrentPlay = false

    await playerStore.resume()
    await vi.waitFor(() => {
      expect(libraryStore.allMusic.find((m) => m.id === t1.id)?.play_count).toBe(2)
    })

    // Second resume after pause should NOT double record
    await playerStore.pause()
    await playerStore.resume()
    await Promise.resolve()
    expect(libraryStore.allMusic.find((m) => m.id === t1.id)?.play_count).toBe(2)

    // Single repeat transition increments play count
    playerStore._onNativeTrackChanged({
      currentIndex: 0,
      currentTrackId: t1.id,
      duration: 180,
      reason: 'repeat',
      playWhenReady: true,
    })
    await vi.waitFor(() => {
      expect(libraryStore.allMusic.find((m) => m.id === t1.id)?.play_count).toBe(3)
    })

    await libraryStore.removeRecentlyPlayed([t1.id])
    expect(libraryStore.allMusic.find((m) => m.id === t1.id)?.last_played_at).toBeNull()
    expect(playerStore.currentSong?.last_played_at).toBeNull()

    await libraryStore.clearRecentlyPlayed()
    expect(libraryStore.recentlyPlayed).toHaveLength(0)
    expect(libraryStore.allMusic.find((m) => m.id === t2.id)?.last_played_at).toBeNull()
  })

  it('saves, offsets, clamps, and clears local lyrics with version bumps', async () => {
    const libraryStore = useLibraryStore()
    const [t1] = await seedTracks(1)
    if (!t1) return

    const v0 = libraryStore.lyricsMutationVersion
    const saved = await libraryStore.saveLyricsForTrack(t1.id, '[00:10.00]Saved Line')
    expect(saved.source).toBe('imported')
    expect(saved.lyrics).toBe('[00:10.00]Saved Line')
    expect(libraryStore.lyricsMutationVersion).toBe(v0 + 1)

    // Clamps extreme offsets to [-30000, 30000]
    const clamped = await libraryStore.setLyricsOffset(t1.id, 95000)
    expect(clamped).toBe(30000)

    const fetched = await musicBridge.plugin.getLyricsForTrack({ id: t1.id })
    expect(fetched.offsetMs).toBe(30000)
    expect(fetched.lyrics).toBe('[00:10.00]Saved Line')

    expect(await libraryStore.clearLyricsForTrack(t1.id)).toBe(true)
    const afterClear = await musicBridge.plugin.getLyricsForTrack({ id: t1.id })
    expect(afterClear.lyrics).toBeNull()
    expect(afterClear.offsetMs).toBe(0)
  })
})
