import { defineStore } from 'pinia'
import { musicBridge } from '@/services/bridge'
import type {
  AudioFolderInfo,
  LyricsMatchResult,
  Music,
  MusicQueryParams,
  MusicUpdateDTO,
  PermissionStatus,
  ScanProgress,
  ScanResult,
  TrackLyricsResult,
} from '@/types/music'
import type { Playlist, PlaylistCreateDTO } from '@/types/playlist'
import { useSettingsStore } from './settings.store'

interface LibraryState {
  allMusic: Music[]
  playlists: Playlist[]
  favorites: Music[]
  recentlyPlayed: Music[]
  deviceFolders: AudioFolderInfo[]
  permissionStatus: PermissionStatus
  isLoaded: boolean
  isLoading: boolean
  isScanning: boolean
  scanProgress: ScanProgress | null
  searchKeyword: string
  filteredMusic: Music[]
  invalidMusicIds: Set<number>
  missingFileIds: Set<number>
  musicMutationVersion: number
  playlistMutationVersion: number
  lyricsMutationVersion: number
}

let scanListenerRegistered = false
let activeLoadPromise: Promise<void> | null = null
const pendingFavoriteOps = new Map<number, Promise<void>>()

function runSerializedFavoriteOp<T>(musicId: number, fn: () => Promise<T>): Promise<T> {
  const prev = pendingFavoriteOps.get(musicId) ?? Promise.resolve()
  const next = prev.catch(() => undefined).then(fn)
  const settled = next.then(
    () => undefined,
    () => undefined,
  )
  pendingFavoriteOps.set(musicId, settled)
  void settled.then(() => {
    if (pendingFavoriteOps.get(musicId) === settled) {
      pendingFavoriteOps.delete(musicId)
    }
  })
  return next
}

function nowLocalStamp(): string {
  const d = new Date()
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export const useLibraryStore = defineStore('library', {
  state: (): LibraryState => ({
    allMusic: [],
    playlists: [],
    favorites: [],
    recentlyPlayed: [],
    deviceFolders: [],
    permissionStatus: {
      granted: false,
      audioGranted: false,
      notificationsGranted: false,
      apiLevel: 34,
    },
    isLoaded: false,
    isLoading: false,
    isScanning: false,
    scanProgress: null,
    searchKeyword: '',
    filteredMusic: [],
    invalidMusicIds: new Set(),
    missingFileIds: new Set(),
    musicMutationVersion: 0,
    playlistMutationVersion: 0,
    lyricsMutationVersion: 0,
  }),

  getters: {
    musicCount: (state): number => state.allMusic.length,
    playlistCount: (state): number => state.playlists.length,
    favoriteCount: (state): number => state.favorites.length,
    favoriteIds: (state): Set<number> => new Set(state.favorites.map((m) => m.id)),
    displayMusic: (state): Music[] => {
      if (!state.searchKeyword.trim()) {
        return state.allMusic
      }
      return state.filteredMusic
    },
  },

  actions: {
    async ensureScanListener() {
      if (scanListenerRegistered) return
      scanListenerRegistered = true
      await musicBridge.plugin.addListener('scanProgress', (progress) => {
        this.scanProgress = progress
      })
    },

    async loadAll() {
      if (activeLoadPromise) return activeLoadPromise
      this.isLoading = true
      activeLoadPromise = (async () => {
        try {
          await this.ensureScanListener()
          const settingsStore = useSettingsStore()
          const [musicRes, playlistRes, favRes, recentRes, permRes, folderRes] = await Promise.all([
            musicBridge.plugin.getAllMusic(),
            musicBridge.plugin.getAllPlaylists(),
            musicBridge.plugin.getFavorites(),
            musicBridge.plugin.getRecentlyPlayed({ limit: 200 }),
            musicBridge.plugin.checkStoragePermission(),
            musicBridge.plugin.getDeviceAudioFolders({
              minDurationSec: settingsStore.minScanDuration,
            }),
          ])
          this.allMusic = musicRes.tracks
          this.playlists = playlistRes.playlists
          this.favorites = favRes.tracks
          this.recentlyPlayed = recentRes.tracks
          this.permissionStatus = permRes
          this.deviceFolders = folderRes.folders
          this.isLoaded = true
          void this.validateTracks()
        } catch (error) {
          console.error('[Library] loadAll failed:', error)
        } finally {
          this.isLoading = false
          activeLoadPromise = null
        }
      })()
      return activeLoadPromise
    },

    async checkPermission(): Promise<PermissionStatus> {
      const status = await musicBridge.plugin.checkStoragePermission()
      this.permissionStatus = status
      return status
    },

    async requestPermission(): Promise<PermissionStatus> {
      const status = await musicBridge.plugin.requestStoragePermission()
      this.permissionStatus = status
      if (status.granted) {
        await this.refreshFolders()
      }
      return status
    },

    async scanDevice(): Promise<ScanResult | null> {
      if (this.isScanning) return null
      await this.ensureScanListener()
      const settingsStore = useSettingsStore()
      const perm = await this.requestPermission()
      if (!perm.granted) {
        return null
      }

      this.isScanning = true
      this.scanProgress = { current: 0, total: 0, currentFile: '' }
      try {
        const result = await musicBridge.plugin.scanDeviceMusic({
          includedFolders: settingsStore.includedFolders,
          minDurationSec: settingsStore.minScanDuration,
        })
        await Promise.all([
          this.refreshMusic(),
          this.refreshFolders(),
          this.refreshPlaylists(),
          this.refreshRecentlyPlayed(),
        ])
        this.musicMutationVersion++
        this.lyricsMutationVersion++
        void this.validateTracks()
        return result
      } catch (error) {
        console.error('[Library] scanDevice failed:', error)
        return null
      } finally {
        this.isScanning = false
        this.scanProgress = null
      }
    },

    async pickAndScanFolder(): Promise<ScanResult | null> {
      await this.ensureScanListener()
      this.isScanning = true
      this.scanProgress = { current: 0, total: 0, currentFile: '' }
      try {
        const res = await musicBridge.plugin.pickFolder()
        if (res.folderUri) {
          const settingsStore = useSettingsStore()
          await settingsStore.loadSettings()
          await Promise.all([this.refreshMusic(), this.refreshFolders()])
          this.musicMutationVersion++
          this.lyricsMutationVersion++
          return res.scanResult ?? null
        }
        return null
      } catch (error) {
        console.error('[Library] pickAndScanFolder failed:', error)
        return null
      } finally {
        this.isScanning = false
        this.scanProgress = null
      }
    },

    async importBrowserFiles(files: FileList | File[]): Promise<ScanResult> {
      await this.ensureScanListener()
      this.isScanning = true
      try {
        const result = await musicBridge.importBrowserFiles(files)
        await Promise.all([this.refreshMusic(), this.refreshFolders()])
        this.musicMutationVersion++
        this.lyricsMutationVersion++
        return result
      } finally {
        this.isScanning = false
        this.scanProgress = null
      }
    },

    async refreshMusic() {
      const [musicRes, favRes] = await Promise.all([
        musicBridge.plugin.getAllMusic(),
        musicBridge.plugin.getFavorites(),
      ])
      this.allMusic = musicRes.tracks
      this.favorites = favRes.tracks
      if (this.searchKeyword.trim()) {
        await this.search(this.searchKeyword)
      }
    },

    async refreshPlaylists() {
      const res = await musicBridge.plugin.getAllPlaylists()
      this.playlists = res.playlists
    },

    async refreshRecentlyPlayed() {
      const res = await musicBridge.plugin.getRecentlyPlayed({ limit: 200 })
      this.recentlyPlayed = res.tracks
    },

    async refreshFolders() {
      const settingsStore = useSettingsStore()
      const res = await musicBridge.plugin.getDeviceAudioFolders({
        minDurationSec: settingsStore.minScanDuration,
      })
      this.deviceFolders = res.folders
    },

    async search(keyword: string) {
      this.searchKeyword = keyword
      if (!keyword.trim()) {
        this.filteredMusic = []
        return
      }
      const params: MusicQueryParams = { keyword }
      const res = await musicBridge.plugin.getAllMusic(params)
      this.filteredMusic = res.tracks
    },

    clearSearch() {
      this.searchKeyword = ''
      this.filteredMusic = []
    },

    async _applyFavoriteState(musicId: number, isFavorite: boolean, favStamp: string | null) {
      const flag = isFavorite ? 1 : 0

      const { usePlayerStore } = await import('./player.store')
      const playerStore = usePlayerStore()

      let target =
        this.allMusic.find((m) => m.id === musicId) ??
        this.favorites.find((m) => m.id === musicId) ??
        this.recentlyPlayed.find((m) => m.id === musicId) ??
        playerStore.queue.find((m) => m.id === musicId)

      if (!target && isFavorite) {
        const res = await musicBridge.plugin.getMusicById({ id: musicId }).catch(() => ({ track: null }))
        target = res.track ?? undefined
      }

      const patchItem = (list: Music[]) => {
        for (const item of list) {
          if (item.id === musicId) {
            item.is_favorite = flag
            item.favorited_at = favStamp
          }
        }
      }
      patchItem(this.allMusic)
      patchItem(this.recentlyPlayed)
      patchItem(this.filteredMusic)

      if (isFavorite) {
        if (target) {
          const existingIdx = this.favorites.findIndex((m) => m.id === musicId)
          const updatedTarget: Music = { ...target, is_favorite: 1, favorited_at: favStamp }
          if (existingIdx !== -1) {
            this.favorites.splice(existingIdx, 1, updatedTarget)
          } else {
            this.favorites.unshift(updatedTarget)
          }
        } else {
          const favRes = await musicBridge.plugin.getFavorites()
          this.favorites = favRes.tracks
        }
      } else {
        this.favorites = this.favorites.filter((m) => m.id !== musicId)
      }

      playerStore.updateSongFavorite(musicId, isFavorite, favStamp)
      this.musicMutationVersion++
    },

    async toggleFavorite(musicId: number): Promise<boolean | null> {
      return runSerializedFavoriteOp(musicId, async () => {
        try {
          const { isFavorite } = await musicBridge.plugin.toggleFavorite({ id: musicId })
          const favStamp = isFavorite ? nowLocalStamp() : null
          await this._applyFavoriteState(musicId, isFavorite, favStamp)
          return isFavorite
        } catch (error) {
          console.error('[Library] toggleFavorite failed:', error)
          return null
        }
      })
    },

    async setFavorite(musicId: number, isFavorite: boolean): Promise<boolean | null> {
      return runSerializedFavoriteOp(musicId, async () => {
        try {
          const res = await musicBridge.plugin.setFavorite({ id: musicId, isFavorite })
          const existing =
            this.favorites.find((m) => m.id === musicId) ??
            this.allMusic.find((m) => m.id === musicId)
          const favStamp = res.isFavorite
            ? existing?.is_favorite === 1 && existing.favorited_at
              ? existing.favorited_at
              : nowLocalStamp()
            : null
          await this._applyFavoriteState(musicId, res.isFavorite, favStamp)
          return res.isFavorite
        } catch (error) {
          console.error('[Library] setFavorite failed:', error)
          return null
        }
      })
    },

    async setFavoriteBatch(musicIds: number[], isFavorite: boolean): Promise<number | null> {
      if (musicIds.length === 0) return 0
      try {
        const { count } = await musicBridge.plugin.setFavoriteBatch({
          ids: musicIds,
          isFavorite,
        })
        const idSet = new Set(musicIds)
        const flag = isFavorite ? 1 : 0
        const nowStamp = nowLocalStamp()

        const favRes = await musicBridge.plugin.getFavorites()
        this.favorites = favRes.tracks
        const favStampById = new Map<number, string | null>()
        for (const fav of this.favorites) {
          favStampById.set(fav.id, fav.favorited_at ?? nowStamp)
        }

        const patchList = (list: Music[]) => {
          for (const item of list) {
            if (idSet.has(item.id)) {
              item.is_favorite = flag
              item.favorited_at = isFavorite ? (favStampById.get(item.id) ?? nowStamp) : null
            }
          }
        }
        patchList(this.allMusic)
        patchList(this.recentlyPlayed)
        patchList(this.filteredMusic)

        const { usePlayerStore } = await import('./player.store')
        const playerStore = usePlayerStore()
        for (const id of idSet) {
          playerStore.updateSongFavorite(
            id,
            isFavorite,
            isFavorite ? (favStampById.get(id) ?? nowStamp) : null,
          )
        }

        this.musicMutationVersion++
        return count
      } catch (error) {
        console.error('[Library] setFavoriteBatch failed:', error)
        return null
      }
    },

    async updateMusic(id: number, data: MusicUpdateDTO): Promise<boolean> {
      try {
        const { success } = await musicBridge.plugin.updateMusic({ id, ...data })
        if (!success) return false

        const patchList = (list: Music[]) => {
          const item = list.find((m) => m.id === id)
          if (!item) return
          if (data.title !== undefined) item.title = data.title
          if (data.artist !== undefined) item.artist = data.artist
          if (data.album !== undefined) item.album = data.album
          if (data.coverPath !== undefined) item.cover_path = data.coverPath
          if (data.lyricsPath !== undefined) item.lyrics_path = data.lyricsPath
          if (data.lyricsOffsetMs !== undefined) item.lyrics_offset_ms = data.lyricsOffsetMs
        }

        patchList(this.allMusic)
        patchList(this.favorites)
        patchList(this.recentlyPlayed)
        patchList(this.filteredMusic)

        const { usePlayerStore } = await import('./player.store')
        usePlayerStore().patchSongInfo(id, data)
        this.musicMutationVersion++
        return true
      } catch (error) {
        console.error('[Library] updateMusic failed:', error)
        return false
      }
    },

    async deleteMusic(musicId: number): Promise<boolean> {
      try {
        await musicBridge.plugin.deleteMusic({ id: musicId })
        this.allMusic = this.allMusic.filter((m) => m.id !== musicId)
        this.favorites = this.favorites.filter((m) => m.id !== musicId)
        this.recentlyPlayed = this.recentlyPlayed.filter((m) => m.id !== musicId)
        this.filteredMusic = this.filteredMusic.filter((m) => m.id !== musicId)
        const { usePlayerStore } = await import('./player.store')
        await usePlayerStore().removeFromQueue(musicId)
        await this.refreshPlaylists()
        this.musicMutationVersion++
        this.playlistMutationVersion++
        return true
      } catch {
        return false
      }
    },

    async deleteMusicBatch(musicIds: number[]): Promise<boolean> {
      try {
        await musicBridge.plugin.deleteMusicBatch({ ids: musicIds })
        const idSet = new Set(musicIds)
        this.allMusic = this.allMusic.filter((m) => !idSet.has(m.id))
        this.favorites = this.favorites.filter((m) => !idSet.has(m.id))
        this.recentlyPlayed = this.recentlyPlayed.filter((m) => !idSet.has(m.id))
        this.filteredMusic = this.filteredMusic.filter((m) => !idSet.has(m.id))
        const { usePlayerStore } = await import('./player.store')
        const playerStore = usePlayerStore()
        for (const id of idSet) {
          await playerStore.removeFromQueue(id)
        }
        await this.refreshPlaylists()
        this.musicMutationVersion++
        this.playlistMutationVersion++
        return true
      } catch {
        return false
      }
    },

    async hideFromLocal(musicId: number): Promise<boolean> {
      try {
        await musicBridge.plugin.hideFromLocal({ id: musicId })
        this.allMusic = this.allMusic.filter((m) => m.id !== musicId)
        this.filteredMusic = this.filteredMusic.filter((m) => m.id !== musicId)
        this.musicMutationVersion++
        return true
      } catch {
        return false
      }
    },

    async hideFromLocalBatch(musicIds: number[]): Promise<boolean> {
      try {
        await musicBridge.plugin.hideFromLocalBatch({ ids: musicIds })
        const idSet = new Set(musicIds)
        this.allMusic = this.allMusic.filter((m) => !idSet.has(m.id))
        this.filteredMusic = this.filteredMusic.filter((m) => !idSet.has(m.id))
        this.musicMutationVersion++
        return true
      } catch {
        return false
      }
    },

    async unhideAllFromLocal(): Promise<number> {
      const { count } = await musicBridge.plugin.unhideAllFromLocal()
      if (count > 0) {
        await this.refreshMusic()
        this.musicMutationVersion++
      }
      return count
    },

    async _syncRecentStatsToLists() {
      const recentById = new Map<number, Music>()
      for (const m of this.recentlyPlayed) {
        recentById.set(m.id, m)
      }
      const patchStats = (list: Music[]) => {
        for (const item of list) {
          const r = recentById.get(item.id)
          if (r) {
            item.play_count = r.play_count
            item.last_played_at = r.last_played_at
          }
        }
      }
      patchStats(this.allMusic)
      patchStats(this.favorites)
      patchStats(this.filteredMusic)

      const { usePlayerStore } = await import('./player.store')
      const playerStore = usePlayerStore()
      for (const r of this.recentlyPlayed) {
        playerStore.patchSongStats(r.id, r.play_count, r.last_played_at)
      }
      this.musicMutationVersion++
    },

    async recordTrackPlayed(musicId: number): Promise<void> {
      try {
        await musicBridge.plugin.incrementPlayCount({ id: musicId })
        await this.refreshRecentlyPlayed()
        await this._syncRecentStatsToLists()
      } catch {
        // Ignore history write failure
      }
    },

    async syncRecentPlayCounts(): Promise<void> {
      try {
        await this.refreshRecentlyPlayed()
        await this._syncRecentStatsToLists()
      } catch {
        // Ignore background sync failure
      }
    },

    async removeRecentlyPlayed(musicIds: number[]): Promise<boolean> {
      try {
        await musicBridge.plugin.removeRecentlyPlayed({ ids: musicIds })
        const idSet = new Set(musicIds)
        this.recentlyPlayed = this.recentlyPlayed.filter((m) => !idSet.has(m.id))
        const clearTimestamp = (list: Music[]) => {
          for (const item of list) {
            if (idSet.has(item.id)) {
              item.last_played_at = null
            }
          }
        }
        clearTimestamp(this.allMusic)
        clearTimestamp(this.favorites)
        clearTimestamp(this.filteredMusic)
        const { usePlayerStore } = await import('./player.store')
        const playerStore = usePlayerStore()
        for (const id of idSet) {
          playerStore.patchSongStats(id, undefined, null)
        }
        this.musicMutationVersion++
        return true
      } catch {
        return false
      }
    },

    async clearRecentlyPlayed(): Promise<boolean> {
      try {
        await musicBridge.plugin.clearRecentlyPlayed()
        this.recentlyPlayed = []
        const clearAllTimestamps = (list: Music[]) => {
          for (const item of list) {
            item.last_played_at = null
          }
        }
        clearAllTimestamps(this.allMusic)
        clearAllTimestamps(this.favorites)
        clearAllTimestamps(this.filteredMusic)
        const { usePlayerStore } = await import('./player.store')
        const playerStore = usePlayerStore()
        for (const q of playerStore.queue) {
          playerStore.patchSongStats(q.id, undefined, null)
        }
        this.musicMutationVersion++
        return true
      } catch {
        return false
      }
    },

    async getPlaylistMatchCounts(musicIds: number[]): Promise<Record<string, number>> {
      if (musicIds.length === 0) return {}
      try {
        const res = await musicBridge.plugin.getPlaylistMatchCounts({ musicIds })
        return res.counts ?? {}
      } catch {
        return {}
      }
    },

    async createPlaylist(name: string, description?: string): Promise<number | null> {
      try {
        const dto: PlaylistCreateDTO = { name, description }
        const { id } = await musicBridge.plugin.createPlaylist(dto)
        await this.refreshPlaylists()
        this.playlistMutationVersion++
        return id
      } catch {
        return null
      }
    },

    async updatePlaylist(id: number, data: Partial<PlaylistCreateDTO>): Promise<boolean> {
      const { success } = await musicBridge.plugin.updatePlaylist({ id, ...data })
      if (success) {
        await this.refreshPlaylists()
        this.playlistMutationVersion++
      }
      return success
    },

    async deletePlaylist(playlistId: number): Promise<boolean> {
      const { success } = await musicBridge.plugin.deletePlaylist({ id: playlistId })
      if (success) {
        this.playlists = this.playlists.filter((p) => p.id !== playlistId)
        this.playlistMutationVersion++
      }
      return success
    },

    async addToPlaylist(playlistId: number, musicId: number): Promise<boolean> {
      const { success } = await musicBridge.plugin.addMusicToPlaylist({ playlistId, musicId })
      if (success) {
        await this.refreshPlaylists()
        this.playlistMutationVersion++
      }
      return success
    },

    async addBatchToPlaylist(playlistId: number, musicIds: number[]): Promise<number> {
      const { count } = await musicBridge.plugin.addMusicBatchToPlaylist({ playlistId, musicIds })
      if (count > 0) {
        await this.refreshPlaylists()
        this.playlistMutationVersion++
      }
      return count
    },

    async removeFromPlaylist(playlistId: number, musicId: number): Promise<boolean> {
      const { success } = await musicBridge.plugin.removeMusicFromPlaylist({ playlistId, musicId })
      if (success) {
        await this.refreshPlaylists()
        this.playlistMutationVersion++
      }
      return success
    },

    async removeBatchFromPlaylist(playlistId: number, musicIds: number[]): Promise<number> {
      if (musicIds.length === 0) return 0
      const { count } = await musicBridge.plugin.removeMusicBatchFromPlaylist({
        playlistId,
        musicIds,
      })
      if (count > 0) {
        await this.refreshPlaylists()
        this.playlistMutationVersion++
      }
      return count
    },

    async clearPlaylist(playlistId: number): Promise<number> {
      const { count } = await musicBridge.plugin.clearPlaylist({ playlistId })
      if (count > 0) {
        await this.refreshPlaylists()
        this.playlistMutationVersion++
      }
      return count
    },

    async reorderPlaylist(playlistId: number, musicIds: number[]): Promise<boolean> {
      const { success } = await musicBridge.plugin.updatePlaylistOrder({ playlistId, musicIds })
      if (success) {
        await this.refreshPlaylists()
        this.playlistMutationVersion++
      }
      return success
    },

    async _patchTrackLyricsMeta(
      musicId: number,
      meta: { lyricsPath?: string | null; offsetMs?: number },
      bumpLyricsVersion = true,
    ) {
      const patchList = (list: Music[]) => {
        const item = list.find((m) => m.id === musicId)
        if (!item) return
        if (meta.lyricsPath !== undefined) item.lyrics_path = meta.lyricsPath
        if (meta.offsetMs !== undefined) item.lyrics_offset_ms = meta.offsetMs
      }
      patchList(this.allMusic)
      patchList(this.favorites)
      patchList(this.recentlyPlayed)
      patchList(this.filteredMusic)

      const { usePlayerStore } = await import('./player.store')
      usePlayerStore().patchSongInfo(musicId, {
        ...(meta.lyricsPath !== undefined ? { lyricsPath: meta.lyricsPath } : {}),
        ...(meta.offsetMs !== undefined ? { lyricsOffsetMs: meta.offsetMs } : {}),
      })
      if (bumpLyricsVersion) {
        this.lyricsMutationVersion++
      }
      this.musicMutationVersion++
    },

    async importLyricsForTrack(musicId: number): Promise<TrackLyricsResult> {
      const res = await musicBridge.plugin.importLyricsForTrack({ id: musicId })
      if (res.lyrics) {
        await this._patchTrackLyricsMeta(musicId, {
          lyricsPath: res.lyricsPath ?? null,
          offsetMs: res.offsetMs,
        })
      }
      return res
    },

    async saveLyricsForTrack(musicId: number, lyrics: string): Promise<TrackLyricsResult> {
      const res = await musicBridge.plugin.saveLyricsForTrack({ id: musicId, lyrics })
      if (res.lyrics) {
        await this._patchTrackLyricsMeta(musicId, {
          lyricsPath: res.lyricsPath ?? null,
          offsetMs: res.offsetMs,
        })
      }
      return res
    },

    async clearLyricsForTrack(musicId: number): Promise<boolean> {
      const { success } = await musicBridge.plugin.clearLyricsForTrack({ id: musicId })
      if (success) {
        await this._patchTrackLyricsMeta(musicId, {
          lyricsPath: null,
          offsetMs: 0,
        })
      }
      return success
    },

    async setLyricsOffset(musicId: number, offsetMs: number): Promise<number> {
      const res = await musicBridge.plugin.setLyricsOffset({ id: musicId, offsetMs })
      await this._patchTrackLyricsMeta(musicId, { offsetMs: res.offsetMs }, false)
      return res.offsetMs
    },

    async pickLyricsFolder(): Promise<{ folderUri: string | null } & Partial<LyricsMatchResult>> {
      const res = await musicBridge.plugin.pickLyricsFolder()
      if (res.folderUri) {
        const settingsStore = useSettingsStore()
        await settingsStore.loadSettings()
        await Promise.all([this.refreshMusic(), this.refreshRecentlyPlayed()])
        this._syncLyricsPathsToPlayer()
        this.lyricsMutationVersion++
        this.musicMutationVersion++
      }
      return res
    },

    async matchLocalLyrics(): Promise<LyricsMatchResult> {
      const res = await musicBridge.plugin.matchLocalLyrics()
      if (res.matched > 0) {
        await Promise.all([this.refreshMusic(), this.refreshRecentlyPlayed()])
        this._syncLyricsPathsToPlayer()
        this.lyricsMutationVersion++
        this.musicMutationVersion++
      }
      return res
    },

    _syncLyricsPathsToPlayer() {
      const byId = new Map<number, Music>()
      for (const m of this.allMusic) {
        byId.set(m.id, m)
      }
      void import('./player.store')
        .then(({ usePlayerStore }) => {
          const playerStore = usePlayerStore()
          for (const q of playerStore.queue) {
            const latest = byId.get(q.id)
            if (latest && latest.lyrics_path !== q.lyrics_path) {
              playerStore.patchSongInfo(q.id, { lyricsPath: latest.lyrics_path })
            }
          }
        })
        .catch(() => {})
    },

    async clearCoverCache(): Promise<void> {
      await musicBridge.plugin.clearCoverCache()
    },

    async validateTracks() {
      try {
        const settingsStore = useSettingsStore()
        const included = settingsStore.includedFolders.map((f) => f.toLowerCase())

        const trackMap = new Map<number, Music>()
        for (const m of this.allMusic) trackMap.set(m.id, m)
        for (const m of this.favorites) trackMap.set(m.id, m)
        for (const m of this.recentlyPlayed) trackMap.set(m.id, m)

        const uniqueTracks = Array.from(trackMap.values())
        if (uniqueTracks.length === 0) {
          this.invalidMusicIds = new Set()
          this.missingFileIds = new Set()
          return
        }

        const checkInput = uniqueTracks.map((m) => ({
          id: m.id,
          file_path: m.file_path,
          content_uri: m.content_uri,
        }))

        const { existsMap } = await musicBridge.plugin.checkTracksExist({ tracks: checkInput })
        const missing = new Set<number>()
        const invalid = new Set<number>()

        for (const m of uniqueTracks) {
          const exists = existsMap[String(m.id)] ?? true
          if (!exists) {
            missing.add(m.id)
          } else if (included.length > 0 && m.folder_path) {
            const folderLower = m.folder_path.toLowerCase()
            const matched = included.some(
              (f) => folderLower === f || folderLower.startsWith(`${f}/`),
            )
            if (!matched) invalid.add(m.id)
          }
        }

        this.missingFileIds = missing
        this.invalidMusicIds = invalid
      } catch {
        // Ignore validation error
      }
    },
  },
})
