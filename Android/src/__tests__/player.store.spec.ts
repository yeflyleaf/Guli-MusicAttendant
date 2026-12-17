import { createPinia, setActivePinia } from 'pinia'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { audioBridge } from '@/services/bridge'
import { usePlayerStore } from '@/stores/player.store'
import type { Music } from '@/types/music'

beforeAll(() => {
  if (typeof HTMLMediaElement !== 'undefined') {
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  }
})

function makeTrack(id: number): Music {
  return {
    id,
    title: `Song ${id}`,
    artist: `Artist ${id}`,
    album: 'Album',
    duration: 180,
    file_path: `/music/song_${id}.mp3`,
    content_uri: null,
    folder_path: 'Music',
    file_size: 1024,
    format: 'MP3',
    bitrate: 320000,
    sample_rate: 44100,
    cover_path: null,
    lyrics_path: null,
    play_count: 0,
    is_favorite: 0,
    last_played_at: null,
    created_at: '2026-01-01 00:00:00',
    updated_at: '2026-01-01 00:00:00',
  }
}

describe('player.store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('sets queue, navigates next/previous, and respects loop/sequence boundaries', async () => {
    const store = usePlayerStore()
    const tracks = [makeTrack(1), makeTrack(2), makeTrack(3)]
    await store.setQueue(tracks, 0)

    expect(store.currentSong?.id).toBe(1)
    expect(store.hasPrevious).toBe(false)
    expect(store.hasNext).toBe(true)

    await store.next()
    expect(store.currentSong?.id).toBe(2)

    await store.next()
    expect(store.currentSong?.id).toBe(3)
    expect(store.hasNext).toBe(false)

    // Switch to loop and wrap around
    await store.setPlayMode('loop')
    expect(store.hasNext).toBe(true)
    await store.next()
    expect(store.currentSong?.id).toBe(1)

    await store.previous()
    expect(store.currentSong?.id).toBe(3)
  })

  it('handles random mode shuffle keeping current track first and restores originalQueue', async () => {
    const store = usePlayerStore()
    const tracks = [makeTrack(1), makeTrack(2), makeTrack(3), makeTrack(4)]
    await store.setQueue(tracks, 1) // track 2

    expect(store.currentSong?.id).toBe(2)
    await store.setPlayMode('random')
    expect(store.queue[0]?.id).toBe(2)
    expect(store.queue).toHaveLength(4)

    await store.setPlayMode('sequence')
    expect(store.queue.map((t) => t.id)).toEqual([1, 2, 3, 4])
    expect(store.currentIndex).toBe(1)
  })

  it('reorders queue seamlessly without reloading audio or pausing when toggling shuffle/sequence during playback', async () => {
    const store = usePlayerStore()
    const tracks = [makeTrack(1), makeTrack(2), makeTrack(3), makeTrack(4)]
    await store.setQueue(tracks, 1) // track 2 active
    store.currentTime = 64

    const setQueueSpy = vi.spyOn(audioBridge.plugin, 'setQueue')
    const replaceSpy = vi.spyOn(audioBridge.plugin, 'replaceQueuePreservingCurrent')
    const loadSpy =
      typeof HTMLMediaElement !== 'undefined' ? vi.spyOn(HTMLMediaElement.prototype, 'load') : null
    loadSpy?.mockClear()
    setQueueSpy.mockClear()

    await store.setPlayMode('random')
    expect(replaceSpy).toHaveBeenCalledTimes(1)
    expect(setQueueSpy).not.toHaveBeenCalled()
    if (loadSpy) expect(loadSpy).not.toHaveBeenCalled()
    expect(store.queue[0]?.id).toBe(2)
    expect(store.currentSong?.id).toBe(2)
    expect(store.isPlaying).toBe(true)
    expect(store.currentTime).toBe(64)

    await store.setPlayMode('sequence')
    expect(replaceSpy).toHaveBeenCalledTimes(2)
    expect(setQueueSpy).not.toHaveBeenCalled()
    if (loadSpy) expect(loadSpy).not.toHaveBeenCalled()
    expect(store.queue.map((t) => t.id)).toEqual([1, 2, 3, 4])
    expect(store.currentIndex).toBe(1)
    expect(store.currentSong?.id).toBe(2)
    expect(store.isPlaying).toBe(true)
    expect(store.currentTime).toBe(64)

    // Native playbackStateChanged with transient pre-reorder index resolves by currentTrackId
    store._onNativePlaybackState({
      isPlaying: true,
      isBuffering: false,
      currentTime: 65,
      duration: 180,
      currentIndex: 0,
      currentTrackId: 2,
    })
    expect(store.currentIndex).toBe(1)
    expect(store.currentSong?.id).toBe(2)
  })

  it('supports incremental addToQueue, addToQueueBatch, insertPlayNext, reorderQueue, removeFromQueue, and queueEnded', async () => {
    const store = usePlayerStore()
    const addSpy = vi.spyOn(audioBridge.plugin, 'addQueueItem')
    const removeSpy = vi.spyOn(audioBridge.plugin, 'removeQueueItem')
    const moveSpy = vi.spyOn(audioBridge.plugin, 'moveQueueItem')

    await store.setQueue([makeTrack(1), makeTrack(2), makeTrack(3)], 0)

    await store.addToQueue(makeTrack(4))
    expect(addSpy).toHaveBeenCalledTimes(1)
    expect(store.queue.map((t) => t.id)).toEqual([1, 2, 3, 4])

    await store.addToQueueBatch([makeTrack(4), makeTrack(5)])
    expect(addSpy).toHaveBeenCalledTimes(2)
    expect(store.queue.map((t) => t.id)).toEqual([1, 2, 3, 4, 5])

    await store.insertPlayNext(makeTrack(3))
    expect(removeSpy).toHaveBeenCalledWith({ index: 2 })
    expect(store.queue.map((t) => t.id)).toEqual([1, 3, 2, 4, 5])
    expect(store.currentIndex).toBe(0)

    await store.reorderQueue(2, 1)
    expect(moveSpy).toHaveBeenCalledWith({ fromIndex: 2, toIndex: 1 })
    expect(store.queue.map((t) => t.id)).toEqual([1, 2, 3, 4, 5])

    await store.removeFromQueue(1)
    expect(removeSpy).toHaveBeenLastCalledWith({ index: 0 })
    expect(store.queue.map((t) => t.id)).toEqual([2, 3, 4, 5])
    expect(store.currentSong?.id).toBe(2)

    store.currentTime = 42
    store._onNativeQueueEnded()
    expect(store.isPlaying).toBe(false)
    expect(store.currentTime).toBe(0)
  })
})
