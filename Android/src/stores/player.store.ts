import { defineStore } from 'pinia'
import i18n from '@/locales'
import { audioBridge, isNativeAndroid } from '@/services/bridge'
import type { TrackChangedPayload } from '@/services/native-plugins'
import type { CoverUpdateItem, Music, MusicUpdateDTO } from '@/types/music'
import type { PlayMode } from '@/types/settings'
import { formatAlbum, formatArtist } from '@/utils/format'

const PLAYER_STATUS_KEY = 'guli_android_player_status'

export type PlayerTab = 'artwork' | 'lyrics'

function localizeTrackForNative(song: Music): Music {
  const t = i18n.global.t
  return {
    ...song,
    artist: formatArtist(song.artist, t),
    album: formatAlbum(song.album, t),
  }
}

export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const a = arr[i]
    const b = arr[j]
    if (a !== undefined && b !== undefined) {
      arr[i] = b
      arr[j] = a
    }
  }
  return arr
}

interface PlayerState {
  currentSong: Music | null
  isPlaying: boolean
  isBuffering: boolean
  currentTime: number
  duration: number
  volume: number
  isMuted: boolean
  playMode: PlayMode
  queue: Music[]
  originalQueue: Music[]
  currentIndex: number
  showFullPlayer: boolean
  playerTab: PlayerTab
  showQueue: boolean
  sleepTimerRemaining: number
  sleepTimerFinishTrack: boolean
  hasRecordedCurrentPlay: boolean
  lastRecordedTrackId: number | null
  lastRecordedAt: number
}

export const usePlayerStore = defineStore('player', {
  state: (): PlayerState => ({
    currentSong: null,
    isPlaying: false,
    isBuffering: false,
    currentTime: 0,
    duration: 0,
    volume: 0.85,
    isMuted: false,
    playMode: 'sequence',
    queue: [],
    originalQueue: [],
    currentIndex: -1,
    showFullPlayer: false,
    playerTab: 'artwork',
    showQueue: false,
    sleepTimerRemaining: 0,
    sleepTimerFinishTrack: false,
    hasRecordedCurrentPlay: false,
    lastRecordedTrackId: null,
    lastRecordedAt: 0,
  }),

  getters: {
    progress: (state): number => {
      if (state.duration <= 0) return 0
      return Math.min(100, Math.max(0, (state.currentTime / state.duration) * 100))
    },

    hasPrevious: (state): boolean => {
      if (state.playMode === 'loop' || state.playMode === 'random') {
        return state.queue.length > 0
      }
      return state.currentIndex > 0
    },

    hasNext: (state): boolean => {
      if (state.playMode === 'loop' || state.playMode === 'random') {
        return state.queue.length > 0
      }
      return state.currentIndex >= 0 && state.currentIndex < state.queue.length - 1
    },

    queueLength: (state): number => state.queue.length,

    isFavorite: (state): boolean => state.currentSong?.is_favorite === 1,
  },

  actions: {
    async play(song: Music, addToQueue = true) {
      let queueChanged = false
      if (addToQueue) {
        if (!this.originalQueue.some((s) => s.id === song.id)) {
          this.originalQueue.push(song)
        }
        const existingIndex = this.queue.findIndex((s) => s.id === song.id)
        if (existingIndex === -1) {
          this.queue.push(song)
          this.currentIndex = this.queue.length - 1
          queueChanged = true
        } else {
          this.currentIndex = existingIndex
        }
      } else {
        const idx = this.queue.findIndex((s) => s.id === song.id)
        if (idx !== -1) {
          this.currentIndex = idx
        } else {
          this.queue = [song]
          this.originalQueue = [song]
          this.currentIndex = 0
          queueChanged = true
        }
      }

      this.currentSong = song
      this.currentTime = 0
      this.duration = song.duration || 0
      this.isPlaying = true

      if (queueChanged || this.queue.length === 1) {
        await audioBridge.plugin.setQueue({
          tracks: this.queue.map(localizeTrackForNative),
          startIndex: Math.max(0, this.currentIndex),
          autoPlay: true,
        })
        await audioBridge.plugin.setPlayMode({ mode: this.playMode })
      } else {
        await audioBridge.plugin.playTrackAt({ index: this.currentIndex, autoPlay: true })
      }

      this._ensureTrackCover(song)
      this._recordPlay(song.id)
    },

    async setQueue(songs: Music[], startIndex = 0) {
      this.originalQueue = [...songs]
      if (songs.length === 0) {
        await this.clearQueue()
        return
      }

      const safeStart = Math.max(0, Math.min(startIndex, songs.length - 1))
      const startSong = songs[safeStart]
      if (!startSong) return

      if (this.playMode === 'random') {
        const remaining = songs.filter((s) => s.id !== startSong.id)
        this.queue = [startSong, ...shuffleArray(remaining)]
        this.currentIndex = 0
      } else {
        this.queue = [...songs]
        this.currentIndex = safeStart
      }

      this.currentSong = startSong
      this.currentTime = 0
      this.duration = startSong.duration || 0
      this.isPlaying = true

      await audioBridge.plugin.setQueue({
        tracks: this.queue.map(localizeTrackForNative),
        startIndex: this.currentIndex,
        autoPlay: true,
      })
      await audioBridge.plugin.setPlayMode({ mode: this.playMode })
      this._ensureTrackCover(startSong)
      this._recordPlay(startSong.id)
    },

    async togglePlay() {
      if (!this.currentSong && this.queue.length > 0) {
        const first = this.queue[0]
        if (first) await this.play(first, false)
        return
      }
      if (!this.currentSong) return

      if (this.isPlaying) {
        await this.pause()
      } else {
        await this.resume()
      }
    },

    async pause() {
      this.isPlaying = false
      await audioBridge.plugin.pause()
    },

    async resume() {
      if (!this.currentSong) return
      const shouldRecord = !this.hasRecordedCurrentPlay
      this.isPlaying = true
      await audioBridge.plugin.play()
      if (shouldRecord && this.currentSong) {
        this._recordPlay(this.currentSong.id)
      }
    },

    async stop() {
      this.isPlaying = false
      this.currentTime = 0
      await audioBridge.plugin.stop()
    },

    async seek(seconds: number) {
      const clamped = Math.max(0, this.duration > 0 ? Math.min(seconds, this.duration) : seconds)
      this.currentTime = clamped
      await audioBridge.plugin.seekTo({ position: clamped })
    },

    async previous() {
      if (this.queue.length === 0) return

      if (this.currentIndex > 0) {
        this.currentIndex--
      } else if (this.playMode === 'loop' || this.playMode === 'random') {
        this.currentIndex = this.queue.length - 1
      } else {
        return
      }

      const target = this.queue[this.currentIndex]
      if (!target) return
      this.currentSong = target
      this.currentTime = 0
      this.duration = target.duration || 0
      this.isPlaying = true

      await audioBridge.plugin.playTrackAt({ index: this.currentIndex, autoPlay: true })
      this._ensureTrackCover(target)
      this._recordPlay(target.id)
    },

    async next() {
      if (this.queue.length === 0) return

      if (this.playMode === 'single') {
        await this.seek(0)
        await this.resume()
        if (this.currentSong) {
          this._recordPlay(this.currentSong.id, true)
        }
        return
      }

      if (this.currentIndex < this.queue.length - 1) {
        this.currentIndex++
      } else if (this.playMode === 'loop' || this.playMode === 'random') {
        this.currentIndex = 0
      } else {
        this.isPlaying = false
        return
      }

      const target = this.queue[this.currentIndex]
      if (!target) return
      this.currentSong = target
      this.currentTime = 0
      this.duration = target.duration || 0
      this.isPlaying = true

      await audioBridge.plugin.playTrackAt({ index: this.currentIndex, autoPlay: true })
      this._ensureTrackCover(target)
      this._recordPlay(target.id)
    },

    async addToQueue(song: Music) {
      if (!this.originalQueue.some((s) => s.id === song.id)) {
        this.originalQueue.push(song)
      }
      if (!this.queue.some((s) => s.id === song.id)) {
        const wasEmpty = this.queue.length === 0
        this.queue.push(song)
        if (wasEmpty) {
          this.currentIndex = 0
          this.currentSong = song
          this.currentTime = 0
          this.duration = song.duration || 0
          await this._syncQueueWithNative(false)
        } else {
          await audioBridge.plugin.addQueueItem({
            track: localizeTrackForNative(song),
          })
        }
      }
    },

    async addToQueueBatch(songs: Music[]) {
      if (songs.length === 0) return
      const wasEmpty = this.queue.length === 0
      const added: Music[] = []

      for (const song of songs) {
        if (!this.originalQueue.some((s) => s.id === song.id)) {
          this.originalQueue.push(song)
        }
        if (!this.queue.some((s) => s.id === song.id)) {
          this.queue.push(song)
          added.push(song)
        }
      }

      if (added.length === 0) return

      if (wasEmpty) {
        this.currentIndex = 0
        this.currentSong = this.queue[0] ?? null
        this.currentTime = 0
        this.duration = this.currentSong?.duration ?? 0
        await this._syncQueueWithNative(false)
      } else {
        for (const song of added) {
          await audioBridge.plugin.addQueueItem({
            track: localizeTrackForNative(song),
          })
        }
      }
    },

    async insertPlayNext(song: Music) {
      if (this.queue.length === 0) {
        this.originalQueue = [song]
        this.queue = [song]
        this.currentIndex = 0
        await this.play(song, false)
        return
      }

      if (this.currentSong && this.currentSong.id === song.id) {
        return
      }

      const oldIndex = this.queue.findIndex((s) => s.id === song.id)
      if (oldIndex !== -1) {
        this.queue.splice(oldIndex, 1)
        if (oldIndex < this.currentIndex) {
          this.currentIndex--
        }
        await audioBridge.plugin.removeQueueItem({ index: oldIndex })
      }
      const targetIndex = this.currentIndex + 1
      this.queue.splice(targetIndex, 0, song)

      let currentOrigIndex = this.currentSong
        ? this.originalQueue.findIndex((s) => s.id === this.currentSong?.id)
        : -1
      const oldOrigIndex = this.originalQueue.findIndex((s) => s.id === song.id)
      if (oldOrigIndex !== -1) {
        this.originalQueue.splice(oldOrigIndex, 1)
        if (oldOrigIndex < currentOrigIndex) {
          currentOrigIndex--
        }
      }
      const targetOrigIndex =
        currentOrigIndex !== -1 ? currentOrigIndex + 1 : this.originalQueue.length
      this.originalQueue.splice(targetOrigIndex, 0, song)

      await audioBridge.plugin.addQueueItem({
        track: localizeTrackForNative(song),
        index: targetIndex,
      })
    },

    async removeFromQueue(songId: number) {
      const origIdx = this.originalQueue.findIndex((s) => s.id === songId)
      if (origIdx !== -1) {
        this.originalQueue.splice(origIdx, 1)
      }

      const index = this.queue.findIndex((s) => s.id === songId)
      if (index === -1) return

      const wasPlaying = this.isPlaying
      const removingCurrent = index === this.currentIndex
      this.queue.splice(index, 1)

      if (this.queue.length === 0) {
        await this.clearQueue()
        return
      }

      if (index < this.currentIndex) {
        this.currentIndex--
      } else if (removingCurrent) {
        if (this.currentIndex >= this.queue.length) {
          this.currentIndex = this.queue.length - 1
        }
        this.currentSong = this.queue[this.currentIndex] ?? null
        this.currentTime = 0
        this.duration = this.currentSong?.duration ?? 0
      }

      await audioBridge.plugin.removeQueueItem({ index })
      if (removingCurrent && wasPlaying) {
        await audioBridge.plugin.playTrackAt({ index: this.currentIndex, autoPlay: true })
      }
    },

    async reorderQueue(fromIndex: number, toIndex: number) {
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= this.queue.length ||
        toIndex >= this.queue.length
      ) {
        return
      }

      const currentId = this.currentSong?.id
      const [moved] = this.queue.splice(fromIndex, 1)
      if (!moved) return
      this.queue.splice(toIndex, 0, moved)

      if (currentId !== undefined) {
        const newIdx = this.queue.findIndex((s) => s.id === currentId)
        if (newIdx !== -1) this.currentIndex = newIdx
      }

      if (this.playMode !== 'random') {
        this.originalQueue = [...this.queue]
      }
      await audioBridge.plugin.moveQueueItem({ fromIndex, toIndex })
    },

    async clearQueue() {
      this.queue = []
      this.originalQueue = []
      this.currentSong = null
      this.currentIndex = -1
      this.isPlaying = false
      this.currentTime = 0
      this.duration = 0
      await audioBridge.plugin.setQueue({
        tracks: [],
        startIndex: 0,
        autoPlay: false,
      })
    },

    async togglePlayMode() {
      const modes: PlayMode[] = ['sequence', 'loop', 'single', 'random']
      const idx = modes.indexOf(this.playMode)
      const nextMode = modes[(idx + 1) % modes.length] ?? 'sequence'
      await this.setPlayMode(nextMode)
    },

    async setPlayMode(mode: PlayMode) {
      const oldMode = this.playMode
      this.playMode = mode

      let queueReordered = false
      if (mode === 'random' && oldMode !== 'random') {
        if (this.originalQueue.length === 0 && this.queue.length > 0) {
          this.originalQueue = [...this.queue]
        }
        if (this.queue.length > 0) {
          const current = this.currentSong
          if (current) {
            const remaining = this.queue.filter((s) => s.id !== current.id)
            this.queue = [current, ...shuffleArray(remaining)]
            this.currentIndex = 0
          } else {
            this.queue = shuffleArray(this.queue)
            this.currentIndex = 0
          }
          queueReordered = true
        }
      } else if (oldMode === 'random' && mode !== 'random') {
        if (this.originalQueue.length > 0) {
          const current = this.currentSong
          this.queue = [...this.originalQueue]
          if (current) {
            const foundIdx = this.queue.findIndex((s) => s.id === current.id)
            this.currentIndex = foundIdx !== -1 ? foundIdx : 0
          }
          queueReordered = true
        }
      }

      await audioBridge.plugin.setPlayMode({ mode })

      if (queueReordered) {
        if (this.currentSong) {
          await audioBridge.plugin.replaceQueuePreservingCurrent({
            tracks: this.queue.map(localizeTrackForNative),
            currentIndex: Math.max(0, this.currentIndex),
            currentTrackId: this.currentSong.id,
            autoPlay: this.isPlaying,
            startPositionSec: this.currentTime,
          })
        } else {
          await this._syncQueueWithNative(false)
        }
      }

      const { useSettingsStore } = await import('./settings.store')
      void useSettingsStore().setPlayMode(mode)
    },

    async setVolume(volume: number) {
      this.volume = Math.max(0, Math.min(1, volume))
      if (this.volume > 0) this.isMuted = false
      await audioBridge.plugin.setVolume({ volume: this.volume })
    },

    async toggleMute() {
      this.isMuted = !this.isMuted
      await audioBridge.plugin.setMuted({ muted: this.isMuted })
    },

    openFullPlayer(tab: PlayerTab = 'artwork') {
      this.showQueue = false
      this.playerTab = tab
      this.showFullPlayer = true
    },

    closeFullPlayer() {
      this.showFullPlayer = false
    },

    toggleQueue() {
      this.showQueue = !this.showQueue
    },

    async setSleepTimer(minutes: number, finishCurrentTrack = false) {
      await audioBridge.plugin.setSleepTimer({ minutes, finishCurrentTrack })
    },

    async cancelSleepTimer() {
      this.sleepTimerRemaining = 0
      this.sleepTimerFinishTrack = false
      await audioBridge.plugin.cancelSleepTimer()
    },

    updateSongFavorite(musicId: number, isFavorite: boolean, favoritedAt?: string | null) {
      const flag = isFavorite ? 1 : 0
      const patchFav = (song: Music): Music => ({
        ...song,
        is_favorite: flag,
        ...(favoritedAt !== undefined
          ? { favorited_at: favoritedAt }
          : isFavorite
            ? {}
            : { favorited_at: null }),
      })
      if (this.currentSong && this.currentSong.id === musicId) {
        this.currentSong = patchFav(this.currentSong)
      }
      this.queue = this.queue.map((s) => (s.id === musicId ? patchFav(s) : s))
      this.originalQueue = this.originalQueue.map((s) => (s.id === musicId ? patchFav(s) : s))
    },

    patchSongInfo(musicId: number, dto: MusicUpdateDTO) {
      const applyPatch = (song: Music): Music => ({
        ...song,
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.artist !== undefined ? { artist: dto.artist } : {}),
        ...(dto.album !== undefined ? { album: dto.album } : {}),
        ...(dto.coverPath !== undefined ? { cover_path: dto.coverPath } : {}),
        ...(dto.lyricsPath !== undefined ? { lyrics_path: dto.lyricsPath } : {}),
        ...(dto.lyricsOffsetMs !== undefined ? { lyrics_offset_ms: dto.lyricsOffsetMs } : {}),
      })
      if (this.currentSong && this.currentSong.id === musicId) {
        this.currentSong = applyPatch(this.currentSong)
      }
      this.queue = this.queue.map((s) => (s.id === musicId ? applyPatch(s) : s))
      this.originalQueue = this.originalQueue.map((s) => (s.id === musicId ? applyPatch(s) : s))
    },

    patchSongCoversBatch(updatesById: Map<number, CoverUpdateItem>) {
      if (updatesById.size === 0) return
      const applyCover = (song: Music): Music => {
        const upd = updatesById.get(song.id)
        if (!upd) return song
        const nextCover = upd.cover_path ?? song.cover_path
        const nextBitrate = upd.bitrate ?? song.bitrate
        const nextSampleRate = upd.sample_rate ?? song.sample_rate
        if (
          nextCover === song.cover_path &&
          nextBitrate === song.bitrate &&
          nextSampleRate === song.sample_rate
        ) {
          return song
        }
        return {
          ...song,
          cover_path: nextCover,
          bitrate: nextBitrate,
          sample_rate: nextSampleRate,
        }
      }
      if (this.currentSong && updatesById.has(this.currentSong.id)) {
        this.currentSong = applyCover(this.currentSong)
      }
      let queueChanged = false
      const nextQueue = this.queue.map((s) => {
        const patched = applyCover(s)
        if (patched !== s) queueChanged = true
        return patched
      })
      if (queueChanged) {
        this.queue = nextQueue
      }
      let origChanged = false
      const nextOrig = this.originalQueue.map((s) => {
        const patched = applyCover(s)
        if (patched !== s) origChanged = true
        return patched
      })
      if (origChanged) {
        this.originalQueue = nextOrig
      }
    },

    _ensureTrackCover(song: Music | null | undefined) {
      if (!song || song.cover_path || !isNativeAndroid()) return
      void import('./library.store')
        .then(({ useLibraryStore }) => useLibraryStore().prioritizeCover(song.id))
        .catch(() => {})
    },

    patchSongStats(musicId: number, playCount: number | undefined, lastPlayedAt: string | null) {
      const applyStats = (song: Music): Music => ({
        ...song,
        ...(playCount !== undefined ? { play_count: playCount } : {}),
        last_played_at: lastPlayedAt,
      })
      if (this.currentSong && this.currentSong.id === musicId) {
        this.currentSong = applyStats(this.currentSong)
      }
      this.queue = this.queue.map((s) => (s.id === musicId ? applyStats(s) : s))
      this.originalQueue = this.originalQueue.map((s) => (s.id === musicId ? applyStats(s) : s))
    },

    _onNativePlaybackState(payload: {
      isPlaying: boolean
      isBuffering: boolean
      currentTime: number
      duration: number
      currentIndex: number
      currentTrackId: number | null
    }) {
      this.isPlaying = payload.isPlaying
      this.isBuffering = payload.isBuffering
      if (payload.duration > 0) this.duration = payload.duration
      if (payload.currentTime >= 0) this.currentTime = payload.currentTime
      let resolvedIndex = payload.currentIndex
      if (payload.currentTrackId !== null) {
        const byId = this.queue.findIndex((s) => s.id === payload.currentTrackId)
        if (byId !== -1) {
          resolvedIndex = byId
        } else if (this.currentSong?.id === payload.currentTrackId) {
          resolvedIndex = this.currentIndex
        }
      }
      if (
        resolvedIndex >= 0 &&
        resolvedIndex < this.queue.length &&
        resolvedIndex !== this.currentIndex
      ) {
        this.currentIndex = resolvedIndex
        this.currentSong = this.queue[resolvedIndex] ?? this.currentSong
      }
    },

    _onNativeTrackChanged(payload: TrackChangedPayload) {
      let nextIdx = payload.currentIndex
      if (payload.currentTrackId !== null) {
        const byId = this.queue.findIndex((s) => s.id === payload.currentTrackId)
        if (byId !== -1) nextIdx = byId
      }
      if (nextIdx >= 0 && nextIdx < this.queue.length) {
        const nextSong = this.queue[nextIdx]
        if (!nextSong) return
        const isSameSong = this.currentSong?.id === nextSong.id
        if (!isSameSong) {
          this.currentIndex = nextIdx
          this.currentSong = nextSong
          this.currentTime = 0
          this.duration = payload.duration > 0 ? payload.duration : nextSong.duration || 0
          this._ensureTrackCover(nextSong)
          if (payload.playWhenReady === false) {
            this.hasRecordedCurrentPlay = false
          } else {
            this._recordPlay(nextSong.id)
          }
        } else if (payload.reason === 'repeat' && payload.playWhenReady !== false) {
          this.currentTime = 0
          this._recordPlay(nextSong.id, true)
        }
      }
    },

    _onNativePositionUpdate(payload: { currentTime: number; duration: number }) {
      this.currentTime = payload.currentTime
      if (payload.duration > 0) {
        this.duration = payload.duration
      }
    },

    _onNativeSleepTimerTick(payload: { remainingSeconds: number; finishCurrentTrack: boolean }) {
      this.sleepTimerRemaining = payload.remainingSeconds
      this.sleepTimerFinishTrack = payload.finishCurrentTrack
    },

    _onNativeQueueEnded() {
      this.isPlaying = false
      this.isBuffering = false
      if (this.duration > 0) {
        this.currentTime = 0
      }
    },

    _recordPlay(musicId: number, force = false) {
      const now = Date.now()
      if (!force && this.lastRecordedTrackId === musicId && now - this.lastRecordedAt < 1500) {
        this.hasRecordedCurrentPlay = true
        return
      }
      this.lastRecordedTrackId = musicId
      this.lastRecordedAt = now
      this.hasRecordedCurrentPlay = true
      void import('./library.store')
        .then(({ useLibraryStore }) => useLibraryStore().recordTrackPlayed(musicId))
        .catch(() => {})
    },

    async _syncQueueWithNative(autoPlay: boolean) {
      await audioBridge.plugin.setQueue({
        tracks: this.queue.map(localizeTrackForNative),
        startIndex: Math.max(0, this.currentIndex),
        autoPlay,
        startPositionSec: this.currentTime,
      })
    },

    savePlaybackStatus() {
      const queueToSave = this.queue.slice(0, 500)
      const originalToSave = this.originalQueue.slice(0, 500)
      const payload = {
        queue: queueToSave,
        originalQueue: originalToSave,
        currentIndex: this.currentIndex,
        currentTime: this.currentTime,
        playMode: this.playMode,
        volume: this.volume,
        isMuted: this.isMuted,
      }
      try {
        localStorage.setItem(PLAYER_STATUS_KEY, JSON.stringify(payload))
      } catch {
        // Ignore storage error
      }
    },

    async restorePlaybackStatus() {
      try {
        const { useLibraryStore } = await import('./library.store')
        const libraryStore = useLibraryStore()
        const raw = localStorage.getItem(PLAYER_STATUS_KEY)
        if (!raw) {
          const recent = libraryStore.recentlyPlayed[0]
          if (recent) {
            this.queue = [recent]
            this.originalQueue = [recent]
            this.currentIndex = 0
            this.currentSong = recent
            this.duration = recent.duration || 0
            this.hasRecordedCurrentPlay = false
            await audioBridge.plugin.setQueue({
              tracks: this.queue.map(localizeTrackForNative),
              startIndex: 0,
              autoPlay: false,
              startPositionSec: 0,
            })
            this._ensureTrackCover(recent)
          }
          return
        }

        const parsed = JSON.parse(raw) as Partial<PlayerState>
        if (parsed.playMode) this.playMode = parsed.playMode
        if (typeof parsed.volume === 'number') this.volume = parsed.volume
        if (typeof parsed.isMuted === 'boolean') this.isMuted = parsed.isMuted

        const libMap = new Map<string, Music>()
        for (const m of libraryStore.recentlyPlayed) {
          libMap.set(m.file_path, m)
        }
        for (const m of libraryStore.favorites) {
          libMap.set(m.file_path, m)
        }
        for (const m of libraryStore.allMusic) {
          libMap.set(m.file_path, m)
        }

        const savedQueue = Array.isArray(parsed.queue) ? parsed.queue : []
        const validQueue = savedQueue
          .map((s) => libMap.get(s.file_path))
          .filter((m): m is Music => Boolean(m))

        const savedOriginal = Array.isArray(parsed.originalQueue) ? parsed.originalQueue : savedQueue
        const validOriginal = savedOriginal
          .map((s) => libMap.get(s.file_path))
          .filter((m): m is Music => Boolean(m))

        if (validQueue.length === 0) return

        this.queue = validQueue
        this.originalQueue = validOriginal.length > 0 ? validOriginal : [...validQueue]

        const prevCurrent =
          typeof parsed.currentIndex === 'number' ? savedQueue[parsed.currentIndex] : undefined
        const matchedIdx = prevCurrent
          ? validQueue.findIndex((s) => s.file_path === prevCurrent.file_path)
          : 0

        this.currentIndex = matchedIdx >= 0 ? matchedIdx : 0
        this.currentSong = validQueue[this.currentIndex] ?? null
        this.currentTime =
          matchedIdx >= 0 && typeof parsed.currentTime === 'number' ? parsed.currentTime : 0
        this.duration = this.currentSong?.duration ?? 0
        this.hasRecordedCurrentPlay = false

        await audioBridge.plugin.setQueue({
          tracks: this.queue.map(localizeTrackForNative),
          startIndex: this.currentIndex,
          autoPlay: false,
          startPositionSec: this.currentTime,
        })
        await audioBridge.plugin.setPlayMode({ mode: this.playMode })
        await audioBridge.plugin.setVolume({ volume: this.volume })
        await audioBridge.plugin.setMuted({ muted: this.isMuted })
        this._ensureTrackCover(this.currentSong)
      } catch (error) {
        console.error('[Player] restorePlaybackStatus failed:', error)
      }
    },
  },
})
