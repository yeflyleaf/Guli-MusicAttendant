import type { PluginListenerHandle } from '@capacitor/core'
import type {
  AudioFolderInfo,
  LyricSource,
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
import type { PlayMode, Settings } from '@/types/settings'
import { DEFAULT_FRAME_RATE, normalizeFrameRate } from '@/utils/frame-rate'
import type {
  AudioErrorPayload,
  DisplayFrameRateInfo,
  LocalMusicPluginInterface,
  NativeAudioPluginInterface,
  PlaybackStatePayload,
  PositionUpdatePayload,
  SleepTimerTickPayload,
  TrackChangedPayload,
  VisualizerDataPayload,
} from './native-plugins'

const STORAGE_KEY = 'guli_android_web_db_v1'

interface WebPlaylistRecord {
  id: number
  name: string
  description: string | null
  cover_path: string | null
  created_at: string
  updated_at: string
  musicIds: number[]
}

interface WebMusicRecord extends Music {
  hidden_from_local?: number
  playHistorySeq?: number
}

interface WebDatabaseState {
  nextMusicId: number
  nextPlaylistId: number
  nextPlayHistorySeq: number
  music: WebMusicRecord[]
  playlists: WebPlaylistRecord[]
  lyricsById: Record<string, string>
  lyricsSourceById: Record<string, LyricSource>
  settings: Settings
}

export function createDefaultSettings(): Settings {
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
    accentPalette: 'classic',
    dynamicCoverAccent: true,
    ambientBackground: true,
    ambientIntensity: 65,
    playerStageStyle: 'vinyl',
    homeSpaceStyle: 'orbital',
    playerScrubberStyle: 'waveform',
    surfaceStyle: 'fluid',
    navStyle: 'floating',
    listDensity: 'comfortable',
    homeModules: ['hero', 'stats', 'recent', 'favorites', 'playlists'],
    hiddenHomeModules: [],
  }
}

function nowIsoLocal(): string {
  const d = new Date()
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function loadWebDb(): WebDatabaseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<WebDatabaseState>
      const rawSplash = parsed.settings?.splashTheme
      const normalizedSplash: Settings['splashTheme'] =
        rawSplash === 'cosmic' ||
        rawSplash === 'emerald' ||
        rawSplash === 'silicon' ||
        rawSplash === 'ethereal'
          ? rawSplash
          : 'cosmic'
      const defaults = createDefaultSettings()
      const mergedSettings: Settings = {
        ...defaults,
        ...(parsed.settings ?? {}),
        theme: parsed.settings?.theme === 'light' ? 'light' : 'dark',
        splashTheme: normalizedSplash,
        visualizationFrameRate: normalizeFrameRate(parsed.settings?.visualizationFrameRate),
        lyricsFolders: Array.isArray(parsed.settings?.lyricsFolders)
          ? parsed.settings.lyricsFolders
          : [],
        homeModules: Array.isArray(parsed.settings?.homeModules)
          ? parsed.settings.homeModules
          : defaults.homeModules,
        hiddenHomeModules: Array.isArray(parsed.settings?.hiddenHomeModules)
          ? parsed.settings.hiddenHomeModules
          : defaults.hiddenHomeModules,
      }
      return {
        nextMusicId: parsed.nextMusicId ?? 1,
        nextPlaylistId: parsed.nextPlaylistId ?? 1,
        nextPlayHistorySeq: parsed.nextPlayHistorySeq ?? 0,
        music: Array.isArray(parsed.music) ? parsed.music : [],
        playlists: Array.isArray(parsed.playlists) ? parsed.playlists : [],
        lyricsById: parsed.lyricsById ?? {},
        lyricsSourceById: parsed.lyricsSourceById ?? {},
        settings: mergedSettings,
      }
    }
  } catch {
    // Fallback to clean memory state in restricted environments
  }
  return {
    nextMusicId: 1,
    nextPlaylistId: 1,
    nextPlayHistorySeq: 0,
    music: [],
    playlists: [],
    lyricsById: {},
    lyricsSourceById: {},
    settings: createDefaultSettings(),
  }
}

let memoryDb: WebDatabaseState | null = null

function getDb(): WebDatabaseState {
  if (!memoryDb) {
    memoryDb = loadWebDb()
  }
  return memoryDb
}

function persistDb(): void {
  if (!memoryDb) return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryDb))
  } catch {
    // Ignore quota errors in browser mode
  }
}

function stripExt(name: string): string {
  const idx = name.lastIndexOf('.')
  return idx > 0 ? name.slice(0, idx) : name
}

function getExt(name: string): string {
  const idx = name.lastIndexOf('.')
  return idx > 0 ? name.slice(idx + 1).toUpperCase() : 'MP3'
}

function decodeBrowserLyricsBytes(buffer: ArrayBuffer): string {
  const data = new Uint8Array(buffer)
  if (data.length === 0) return ''
  if (data.length >= 3 && data[0] === 0xef && data[1] === 0xbb && data[2] === 0xbf) {
    return new TextDecoder('utf-8').decode(data.subarray(3)).trim()
  }
  if (data.length >= 2 && data[0] === 0xff && data[1] === 0xfe) {
    return new TextDecoder('utf-16le').decode(data.subarray(2)).trim()
  }
  if (data.length >= 2 && data[0] === 0xfe && data[1] === 0xff) {
    return new TextDecoder('utf-16be').decode(data.subarray(2)).trim()
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(data).trim()
  } catch {
    try {
      return new TextDecoder('gb18030').decode(data).trim()
    } catch {
      return new TextDecoder('utf-8').decode(data).trim()
    }
  }
}

type ListenerMap = Map<string, Set<(payload: never) => void>>

class WebEventBus {
  private listeners: ListenerMap = new Map()

  add<T>(eventName: string, fn: (payload: T) => void): PluginListenerHandle {
    let set = this.listeners.get(eventName)
    if (!set) {
      set = new Set()
      this.listeners.set(eventName, set)
    }
    set.add(fn as (payload: never) => void)
    return {
      remove: async () => {
        set?.delete(fn as (payload: never) => void)
      },
    }
  }

  emit<T>(eventName: string, payload: T): void {
    const set = this.listeners.get(eventName)
    if (!set) return
    for (const fn of set) {
      try {
        ;(fn as (data: T) => void)(payload)
      } catch {
        // Ignore listener errors
      }
    }
  }
}

const localMusicEvents = new WebEventBus()
const audioEvents = new WebEventBus()

// In-browser session audio URLs for imported File objects
const sessionObjectUrls = new Map<number, string>()

export const webLocalMusic: LocalMusicPluginInterface & {
  importBrowserFiles(files: FileList | File[]): Promise<ScanResult>
} = {
  async checkStoragePermission(): Promise<PermissionStatus> {
    return {
      granted: true,
      audioGranted: true,
      notificationsGranted: true,
      apiLevel: 34,
    }
  },

  async requestStoragePermission(): Promise<PermissionStatus> {
    return {
      granted: true,
      audioGranted: true,
      notificationsGranted: true,
      apiLevel: 34,
    }
  },

  async getDeviceAudioFolders(): Promise<{ folders: AudioFolderInfo[] }> {
    const db = getDb()
    const counts = new Map<string, number>()
    for (const track of db.music) {
      if (track.hidden_from_local === 1) continue
      const folder = track.folder_path || 'Browser Imports'
      counts.set(folder, (counts.get(folder) ?? 0) + 1)
    }
    const folders: AudioFolderInfo[] = Array.from(counts.entries()).map(([folderPath, trackCount]) => ({
      folderPath,
      displayName: folderPath.split('/').pop() || folderPath,
      trackCount,
    }))
    return { folders }
  },

  async scanDeviceMusic(): Promise<ScanResult> {
    return { total: getDb().music.length, added: 0, skipped: getDb().music.length, failed: 0, errors: [] }
  },

  async pickFolder(): Promise<{ folderUri: string | null; scanResult?: ScanResult }> {
    return { folderUri: null }
  },

  async scanFolder(): Promise<ScanResult> {
    return { total: 0, added: 0, skipped: 0, failed: 0, errors: [] }
  },

  async clearCoverCache(): Promise<{ success: boolean }> {
    return { success: true }
  },

  async checkTracksExist(options): Promise<{ existsMap: Record<string, boolean> }> {
    const db = getDb()
    const existsMap: Record<string, boolean> = {}
    for (const t of options.tracks) {
      const found = db.music.find((m) => m.id === t.id)
      existsMap[String(t.id)] = Boolean(found)
    }
    return { existsMap }
  },

  async getMissingTrackIds(): Promise<{ missingIds: number[] }> {
    return { missingIds: [] }
  },

  async startCoverEnrichment(): Promise<{ started: boolean }> {
    return { started: false }
  },

  async prioritizeTrackCover({ id }: { id: number }): Promise<{ coverPath: string | null }> {
    const found = getDb().music.find((m) => m.id === id)
    return { coverPath: found?.cover_path ?? null }
  },

  async importBrowserFiles(files: FileList | File[]): Promise<ScanResult> {
    const db = getDb()
    const fileArray = Array.from(files)
    const lrcMap = new Map<string, File>()
    const audioFiles: File[] = []

    for (const f of fileArray) {
      const lower = f.name.toLowerCase()
      if (lower.endsWith('.lrc') || lower.endsWith('.txt')) {
        lrcMap.set(stripExt(f.name).toLowerCase(), f)
      } else if (/\.(mp3|flac|wav|aac|m4a|ogg|opus|wma)$/i.test(lower)) {
        audioFiles.push(f)
      }
    }

    let added = 0
    let skipped = 0
    for (let i = 0; i < audioFiles.length; i++) {
      const file = audioFiles[i]
      if (!file) continue
      localMusicEvents.emit<ScanProgress>('scanProgress', {
        current: i + 1,
        total: audioFiles.length,
        currentFile: file.name,
      })
      const pseudoPath = `browser://${file.name}#${file.size}`
      const existing = db.music.find((m) => m.file_path === pseudoPath)
      const matchedLrc = lrcMap.get(stripExt(file.name).toLowerCase())
      if (existing) {
        sessionObjectUrls.set(existing.id, URL.createObjectURL(file))
        if (!existing.lyrics_path && matchedLrc) {
          try {
            const text = decodeBrowserLyricsBytes(await matchedLrc.arrayBuffer())
            if (text) {
              db.lyricsById[String(existing.id)] = text
              db.lyricsSourceById[String(existing.id)] = 'file'
              existing.lyrics_path = `lrc://${existing.id}#${Date.now()}`
            }
          } catch {
            // ignore read error
          }
        }
        skipped++
        continue
      }

      const id = db.nextMusicId++
      const objectUrl = URL.createObjectURL(file)
      sessionObjectUrls.set(id, objectUrl)

      let hasMatchedLyrics = false
      if (matchedLrc) {
        try {
          const text = decodeBrowserLyricsBytes(await matchedLrc.arrayBuffer())
          if (text) {
            db.lyricsById[String(id)] = text
            db.lyricsSourceById[String(id)] = 'file'
            hasMatchedLyrics = true
          }
        } catch {
          // ignore read error
        }
      }

      const timestamp = nowIsoLocal()
      db.music.unshift({
        id,
        title: stripExt(file.name),
        artist: '',
        album: '本地导入',
        duration: 0,
        file_path: pseudoPath,
        content_uri: objectUrl,
        folder_path: 'Browser Imports',
        file_size: file.size,
        format: getExt(file.name),
        bitrate: null,
        sample_rate: null,
        cover_path: null,
        lyrics_path: hasMatchedLyrics ? `lrc://${id}` : null,
        lyrics_offset_ms: 0,
        play_count: 0,
        is_favorite: 0,
        favorited_at: null,
        hidden_from_local: 0,
        last_played_at: null,
        created_at: timestamp,
        updated_at: timestamp,
      })
      added++
    }

    persistDb()
    return { total: audioFiles.length, added, skipped, failed: 0, errors: [] }
  },

  async getAllMusic(params?: MusicQueryParams): Promise<{ tracks: Music[] }> {
    const db = getDb()
    let list = db.music.filter((m) => m.hidden_from_local !== 1)

    if (params?.keyword && params.keyword.trim()) {
      const kw = params.keyword.trim().toLowerCase()
      list = list.filter(
        (m) =>
          m.title.toLowerCase().includes(kw) ||
          m.artist.toLowerCase().includes(kw) ||
          m.album.toLowerCase().includes(kw),
      )
    }

    if (params?.isFavorite !== undefined) {
      const flag = params.isFavorite ? 1 : 0
      list = list.filter((m) => m.is_favorite === flag)
    }

    if (params?.folder) {
      list = list.filter((m) => m.folder_path === params.folder)
    }

    const orderBy = params?.orderBy ?? 'created_at'
    const dir = params?.order === 'ASC' ? 1 : -1

    list = [...list].sort((a, b) => {
      const av = a[orderBy] ?? ''
      const bv = b[orderBy] ?? ''
      if (typeof av === 'number' && typeof bv === 'number') {
        return (av - bv) * dir
      }
      return String(av).localeCompare(String(bv)) * dir
    })

    return { tracks: list }
  },

  async getMusicById({ id }): Promise<{ track: Music | null }> {
    const found = getDb().music.find((m) => m.id === id) ?? null
    return { track: found }
  },

  async updateMusic({ id, ...dto }: { id: number } & MusicUpdateDTO): Promise<{ success: boolean }> {
    const db = getDb()
    const item = db.music.find((m) => m.id === id)
    if (!item) return { success: false }
    if (dto.title !== undefined) item.title = dto.title
    if (dto.artist !== undefined) item.artist = dto.artist
    if (dto.album !== undefined) item.album = dto.album
    if (dto.coverPath !== undefined) item.cover_path = dto.coverPath
    if (dto.lyricsPath !== undefined) item.lyrics_path = dto.lyricsPath
    if (dto.lyricsOffsetMs !== undefined) {
      item.lyrics_offset_ms = Math.max(-30000, Math.min(30000, Math.round(dto.lyricsOffsetMs)))
    }
    item.updated_at = nowIsoLocal()
    persistDb()
    return { success: true }
  },

  async deleteMusic({ id }): Promise<{ success: boolean }> {
    const db = getDb()
    const prevLen = db.music.length
    db.music = db.music.filter((m) => m.id !== id)
    for (const pl of db.playlists) {
      pl.musicIds = pl.musicIds.filter((mid) => mid !== id)
    }
    persistDb()
    return { success: db.music.length < prevLen }
  },

  async deleteMusicBatch({ ids }): Promise<{ count: number }> {
    const idSet = new Set(ids)
    const db = getDb()
    const prevLen = db.music.length
    db.music = db.music.filter((m) => !idSet.has(m.id))
    for (const pl of db.playlists) {
      pl.musicIds = pl.musicIds.filter((mid) => !idSet.has(mid))
    }
    persistDb()
    return { count: prevLen - db.music.length }
  },

  async hideFromLocal({ id }): Promise<{ success: boolean }> {
    const item = getDb().music.find((m) => m.id === id)
    if (!item) return { success: false }
    item.hidden_from_local = 1
    persistDb()
    return { success: true }
  },

  async hideFromLocalBatch({ ids }): Promise<{ count: number }> {
    const idSet = new Set(ids)
    let count = 0
    for (const m of getDb().music) {
      if (idSet.has(m.id)) {
        m.hidden_from_local = 1
        count++
      }
    }
    persistDb()
    return { count }
  },

  async unhideAllFromLocal(): Promise<{ count: number }> {
    let count = 0
    for (const m of getDb().music) {
      if (m.hidden_from_local === 1) {
        m.hidden_from_local = 0
        count++
      }
    }
    persistDb()
    return { count }
  },

  async toggleFavorite({ id }): Promise<{ isFavorite: boolean }> {
    const db = getDb()
    const item = db.music.find((m) => m.id === id)
    if (!item) return { isFavorite: false }
    item.is_favorite = item.is_favorite === 1 ? 0 : 1
    const now = nowIsoLocal()
    item.favorited_at = item.is_favorite === 1 ? now : null
    item.updated_at = now
    persistDb()
    return { isFavorite: item.is_favorite === 1 }
  },

  async setFavorite({ id, isFavorite }): Promise<{ isFavorite: boolean }> {
    const db = getDb()
    const item = db.music.find((m) => m.id === id)
    if (!item) return { isFavorite: false }
    const now = nowIsoLocal()
    if (isFavorite) {
      if (item.is_favorite !== 1 || !item.favorited_at) {
        item.favorited_at = now
      }
      item.is_favorite = 1
    } else {
      item.is_favorite = 0
      item.favorited_at = null
    }
    item.updated_at = now
    persistDb()
    return { isFavorite: item.is_favorite === 1 }
  },

  async setFavoriteBatch({ ids, isFavorite }): Promise<{ count: number }> {
    const db = getDb()
    const idSet = new Set(ids)
    const now = nowIsoLocal()
    let count = 0
    for (const item of db.music) {
      if (!idSet.has(item.id)) continue
      const targetFlag = isFavorite ? 1 : 0
      if (item.is_favorite !== targetFlag) {
        item.is_favorite = targetFlag
        item.favorited_at = isFavorite ? now : null
        item.updated_at = now
        count++
      }
    }
    if (count > 0) persistDb()
    return { count }
  },

  async incrementPlayCount({ id }): Promise<{ success: boolean }> {
    const db = getDb()
    const item = db.music.find((m) => m.id === id)
    if (!item) return { success: false }
    item.play_count += 1
    item.last_played_at = nowIsoLocal()
    db.nextPlayHistorySeq = (db.nextPlayHistorySeq ?? 0) + 1
    item.playHistorySeq = db.nextPlayHistorySeq
    persistDb()
    return { success: true }
  },

  async getFavorites(): Promise<{ tracks: Music[] }> {
    const tracks = getDb()
      .music.filter((m) => m.is_favorite === 1)
      .sort((a, b) => {
        const cmp = String(b.favorited_at ?? b.updated_at).localeCompare(
          String(a.favorited_at ?? a.updated_at),
        )
        return cmp !== 0 ? cmp : b.id - a.id
      })
    return { tracks }
  },

  async getRecentlyPlayed(options): Promise<{ tracks: Music[] }> {
    const limit = options?.limit ?? 200
    const tracks = getDb()
      .music.filter((m) => Boolean(m.last_played_at))
      .sort((a, b) => {
        const cmp = String(b.last_played_at).localeCompare(String(a.last_played_at))
        if (cmp !== 0) return cmp
        const seqDiff = (b.playHistorySeq ?? 0) - (a.playHistorySeq ?? 0)
        return seqDiff !== 0 ? seqDiff : b.id - a.id
      })
      .slice(0, limit)
    return { tracks }
  },

  async removeRecentlyPlayed({ ids }): Promise<{ success: boolean }> {
    const idSet = new Set(ids)
    for (const m of getDb().music) {
      if (idSet.has(m.id)) {
        m.last_played_at = null
        m.playHistorySeq = undefined
      }
    }
    persistDb()
    return { success: true }
  },

  async clearRecentlyPlayed(): Promise<{ success: boolean }> {
    for (const m of getDb().music) {
      m.last_played_at = null
      m.playHistorySeq = undefined
    }
    persistDb()
    return { success: true }
  },

  async getAllPlaylists(): Promise<{ playlists: Playlist[] }> {
    const db = getDb()
    const playlists: Playlist[] = [...db.playlists]
      .sort((a, b) => {
        const cmp = b.updated_at.localeCompare(a.updated_at)
        if (cmp !== 0) return cmp
        const createdCmp = b.created_at.localeCompare(a.created_at)
        return createdCmp !== 0 ? createdCmp : b.id - a.id
      })
      .map((pl) => {
        const songs = pl.musicIds
          .map((mid) => db.music.find((m) => m.id === mid))
          .filter((m): m is WebMusicRecord => Boolean(m))
        const firstCover = songs.find((s) => Boolean(s.cover_path))?.cover_path ?? null
        return {
          id: pl.id,
          name: pl.name,
          description: pl.description,
          cover_path: pl.cover_path,
          song_count: songs.length,
          first_cover: firstCover,
          created_at: pl.created_at,
          updated_at: pl.updated_at,
        }
      })
    return { playlists }
  },

  async getPlaylistById({ id }): Promise<{ playlist: Playlist | null }> {
    const { playlists } = await this.getAllPlaylists()
    return { playlist: playlists.find((p) => p.id === id) ?? null }
  },

  async createPlaylist(data: PlaylistCreateDTO): Promise<{ id: number }> {
    const db = getDb()
    const id = db.nextPlaylistId++
    const now = nowIsoLocal()
    db.playlists.unshift({
      id,
      name: data.name,
      description: data.description ?? null,
      cover_path: data.coverPath ?? null,
      created_at: now,
      updated_at: now,
      musicIds: [],
    })
    persistDb()
    return { id }
  },

  async updatePlaylist({ id, ...data }): Promise<{ success: boolean }> {
    const pl = getDb().playlists.find((p) => p.id === id)
    if (!pl) return { success: false }
    if (data.name !== undefined) pl.name = data.name
    if (data.description !== undefined) pl.description = data.description
    if (data.coverPath !== undefined) pl.cover_path = data.coverPath
    pl.updated_at = nowIsoLocal()
    persistDb()
    return { success: true }
  },

  async deletePlaylist({ id }): Promise<{ success: boolean }> {
    const db = getDb()
    const prev = db.playlists.length
    db.playlists = db.playlists.filter((p) => p.id !== id)
    persistDb()
    return { success: db.playlists.length < prev }
  },

  async getPlaylistMusic({ playlistId }): Promise<{ tracks: Music[] }> {
    const db = getDb()
    const pl = db.playlists.find((p) => p.id === playlistId)
    if (!pl) return { tracks: [] }
    const tracks = pl.musicIds
      .map((mid) => db.music.find((m) => m.id === mid))
      .filter((m): m is WebMusicRecord => Boolean(m))
    return { tracks }
  },

  async addMusicToPlaylist({ playlistId, musicId }): Promise<{ success: boolean }> {
    const pl = getDb().playlists.find((p) => p.id === playlistId)
    if (!pl) return { success: false }
    if (pl.musicIds.includes(musicId)) {
      return { success: false }
    }
    pl.musicIds.push(musicId)
    pl.updated_at = nowIsoLocal()
    persistDb()
    return { success: true }
  },

  async addMusicBatchToPlaylist({ playlistId, musicIds }): Promise<{ count: number }> {
    const pl = getDb().playlists.find((p) => p.id === playlistId)
    if (!pl) return { count: 0 }
    let count = 0
    for (const mid of musicIds) {
      if (!pl.musicIds.includes(mid)) {
        pl.musicIds.push(mid)
        count++
      }
    }
    if (count > 0) {
      pl.updated_at = nowIsoLocal()
      persistDb()
    }
    return { count }
  },

  async removeMusicFromPlaylist({ playlistId, musicId }): Promise<{ success: boolean }> {
    const pl = getDb().playlists.find((p) => p.id === playlistId)
    if (!pl) return { success: false }
    const prev = pl.musicIds.length
    pl.musicIds = pl.musicIds.filter((mid) => mid !== musicId)
    const removed = pl.musicIds.length < prev
    if (removed) {
      pl.updated_at = nowIsoLocal()
      persistDb()
    }
    return { success: removed }
  },

  async removeMusicBatchFromPlaylist({ playlistId, musicIds }): Promise<{ count: number }> {
    const pl = getDb().playlists.find((p) => p.id === playlistId)
    if (!pl) return { count: 0 }
    const removeSet = new Set(musicIds)
    const prev = pl.musicIds.length
    pl.musicIds = pl.musicIds.filter((mid) => !removeSet.has(mid))
    const count = prev - pl.musicIds.length
    if (count > 0) {
      pl.updated_at = nowIsoLocal()
      persistDb()
    }
    return { count }
  },

  async getPlaylistMatchCounts({ musicIds }): Promise<{ counts: Record<string, number> }> {
    const targetSet = new Set(musicIds)
    const counts: Record<string, number> = {}
    if (targetSet.size === 0) return { counts }
    for (const pl of getDb().playlists) {
      let matched = 0
      for (const mid of pl.musicIds) {
        if (targetSet.has(mid)) matched++
      }
      if (matched > 0) {
        counts[String(pl.id)] = matched
      }
    }
    return { counts }
  },

  async clearPlaylist({ playlistId }): Promise<{ count: number }> {
    const pl = getDb().playlists.find((p) => p.id === playlistId)
    if (!pl) return { count: 0 }
    const count = pl.musicIds.length
    pl.musicIds = []
    if (count > 0) {
      pl.updated_at = nowIsoLocal()
      persistDb()
    }
    return { count }
  },

  async updatePlaylistOrder({ playlistId, musicIds }): Promise<{ success: boolean }> {
    const pl = getDb().playlists.find((p) => p.id === playlistId)
    if (!pl) return { success: false }
    pl.musicIds = [...musicIds]
    pl.updated_at = nowIsoLocal()
    persistDb()
    return { success: true }
  },

  async hasMusicInPlaylist({ playlistId, musicId }): Promise<{ exists: boolean }> {
    const pl = getDb().playlists.find((p) => p.id === playlistId)
    return { exists: pl ? pl.musicIds.includes(musicId) : false }
  },

  async getLyricsForTrack({ id }): Promise<TrackLyricsResult> {
    const db = getDb()
    const track = db.music.find((m) => m.id === id)
    const lyrics = db.lyricsById[String(id)] ?? null
    const source: LyricSource = lyrics
      ? db.lyricsSourceById[String(id)] ?? (track?.lyrics_path ? 'imported' : 'none')
      : 'none'
    return {
      lyrics,
      source,
      lyricsPath: track?.lyrics_path ?? null,
      offsetMs: track?.lyrics_offset_ms ?? 0,
    }
  },

  async importLyricsForTrack({ id }): Promise<TrackLyricsResult> {
    const emptyRes: TrackLyricsResult = { lyrics: null, source: 'none', lyricsPath: null, offsetMs: 0 }
    if (typeof document === 'undefined') {
      return emptyRes
    }
    return new Promise((resolve) => {
      let settled = false
      const finish = (res: TrackLyricsResult) => {
        if (settled) return
        settled = true
        resolve(res)
      }
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = '.lrc,.txt,text/*'
      input.addEventListener(
        'cancel',
        () => finish(emptyRes),
        { once: true },
      )
      input.onchange = async () => {
        const file = input.files?.[0]
        if (!file) {
          finish(emptyRes)
          return
        }
        try {
          const text = decodeBrowserLyricsBytes(await file.arrayBuffer())
          if (!text) {
            finish(emptyRes)
            return
          }
          const db = getDb()
          const path = `lrc://${id}#${Date.now()}`
          db.lyricsById[String(id)] = text
          db.lyricsSourceById[String(id)] = 'imported'
          const track = db.music.find((m) => m.id === id)
          if (track) {
            track.lyrics_path = path
            track.updated_at = nowIsoLocal()
          }
          persistDb()
          finish({
            lyrics: text,
            source: 'imported',
            lyricsPath: path,
            offsetMs: track?.lyrics_offset_ms ?? 0,
          })
        } catch {
          finish(emptyRes)
        }
      }
      input.click()
    })
  },

  async saveLyricsForTrack({ id, lyrics }): Promise<TrackLyricsResult> {
    const db = getDb()
    const path = `lrc://${id}#${Date.now()}`
    db.lyricsById[String(id)] = lyrics
    db.lyricsSourceById[String(id)] = 'imported'
    const track = db.music.find((m) => m.id === id)
    if (track) {
      track.lyrics_path = path
      track.updated_at = nowIsoLocal()
    }
    persistDb()
    return {
      lyrics,
      source: 'imported',
      lyricsPath: path,
      offsetMs: track?.lyrics_offset_ms ?? 0,
    }
  },

  async clearLyricsForTrack({ id }): Promise<{ success: boolean }> {
    const db = getDb()
    delete db.lyricsById[String(id)]
    delete db.lyricsSourceById[String(id)]
    const track = db.music.find((m) => m.id === id)
    if (track) {
      track.lyrics_path = null
      track.lyrics_offset_ms = 0
      track.updated_at = nowIsoLocal()
    }
    persistDb()
    return { success: true }
  },

  async setLyricsOffset({ id, offsetMs }): Promise<{ offsetMs: number }> {
    const clamped = Math.max(-30000, Math.min(30000, Math.round(offsetMs)))
    const db = getDb()
    const track = db.music.find((m) => m.id === id)
    if (track) {
      track.lyrics_offset_ms = clamped
      track.updated_at = nowIsoLocal()
      persistDb()
    }
    return { offsetMs: clamped }
  },

  async pickLyricsFolder(): Promise<{ folderUri: string | null } & Partial<LyricsMatchResult>> {
    return { folderUri: null }
  },

  async matchLocalLyrics(): Promise<LyricsMatchResult> {
    const db = getDb()
    return {
      matched: 0,
      totalLyricsFiles: Object.keys(db.lyricsById).length,
      scannedTracks: db.music.length,
    }
  },

  async getAllSettings(): Promise<Settings> {
    return { ...getDb().settings }
  },

  async setSettings({ settings }): Promise<{ success: boolean }> {
    const db = getDb()
    const normalizedSettings: Partial<Settings> = {
      ...settings,
      ...(settings.visualizationFrameRate !== undefined
        ? { visualizationFrameRate: normalizeFrameRate(settings.visualizationFrameRate) }
        : {}),
    }
    db.settings = { ...db.settings, ...normalizedSettings }
    persistDb()
    return { success: true }
  },

  async resetSettings(): Promise<Settings> {
    const db = getDb()
    db.settings = createDefaultSettings()
    persistDb()
    return { ...db.settings }
  },

  async setSystemBarsAppearance(_options: { light: boolean }): Promise<void> {
    // No-op in web preview
  },

  async setPreferredFrameRate(options: { fps: number }): Promise<DisplayFrameRateInfo> {
    return {
      requestedFps: normalizeFrameRate(options.fps),
      appliedRefreshRate: 0,
      maxRefreshRate: 0,
      supportedRefreshRates: [],
    }
  },

  async getDisplayFrameRateInfo(): Promise<DisplayFrameRateInfo> {
    return {
      appliedRefreshRate: 0,
      maxRefreshRate: 0,
      supportedRefreshRates: [],
    }
  },

  async addListener(
    eventName: string,
    listenerFunc: (payload: never) => void,
  ): Promise<PluginListenerHandle> {
    return localMusicEvents.add(eventName, listenerFunc)
  },
}

// ==================== Web HTML5 Audio Fallback ====================

class WebAudioEngineImpl implements NativeAudioPluginInterface {
  private audio: HTMLAudioElement | null = null
  private analyser: AnalyserNode | null = null
  private audioCtx: AudioContext | null = null
  private queue: Music[] = []
  private currentIndex = -1
  private playMode: PlayMode = 'sequence'
  private volume = 0.85
  private muted = false
  private gaplessPlayback = true
  private sleepRemainingSec = 0
  private sleepFinishTrack = false
  private pauseOnEnd = false
  private sleepTimerHandle: ReturnType<typeof setInterval> | null = null
  private gapTimerHandle: ReturnType<typeof setTimeout> | null = null

  private clearGapTimer(): void {
    if (this.gapTimerHandle) {
      clearTimeout(this.gapTimerHandle)
      this.gapTimerHandle = null
    }
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (this.audio) return this.audio
    if (typeof Audio === 'undefined') return null

    const el = new Audio()
    el.crossOrigin = 'anonymous'
    el.volume = this.muted ? 0 : this.volume

    el.addEventListener('timeupdate', () => {
      audioEvents.emit<PositionUpdatePayload>('positionUpdate', {
        currentTime: el.currentTime || 0,
        duration: Number.isFinite(el.duration) ? el.duration : 0,
      })
    })

    el.addEventListener('play', () => this.emitState())
    el.addEventListener('pause', () => this.emitState())
    el.addEventListener('ended', () => {
      if (this.pauseOnEnd) {
        this.pauseOnEnd = false
        this.sleepFinishTrack = false
        this.sleepRemainingSec = 0
        this.emitSleepTick()
        this.emitState()
        return
      }
      if (this.playMode === 'single') {
        el.currentTime = 0
        void safePlay(el)
        const currentSong = this.queue[this.currentIndex]
        audioEvents.emit<TrackChangedPayload>('trackChanged', {
          currentIndex: this.currentIndex,
          currentTrackId: currentSong?.id ?? null,
          duration:
            Number.isFinite(el.duration) && el.duration > 0
              ? el.duration
              : currentSong?.duration ?? 0,
          reason: 'repeat',
          playWhenReady: true,
        })
        return
      }
      const nextIndex =
        this.currentIndex < this.queue.length - 1
          ? this.currentIndex + 1
          : this.playMode === 'loop' || this.playMode === 'random'
            ? 0
            : -1
      if (nextIndex !== -1) {
        if (this.gaplessPlayback) {
          void this.loadIndex(nextIndex, true, 0, 'auto')
        } else {
          this.clearGapTimer()
          this.gapTimerHandle = setTimeout(() => {
            this.gapTimerHandle = null
            void this.loadIndex(nextIndex, true, 0, 'auto')
          }, 180)
        }
      } else {
        audioEvents.emit('queueEnded', undefined)
        this.emitState()
      }
    })

    el.addEventListener('error', () => {
      audioEvents.emit<AudioErrorPayload>('audioError', {
        message: '',
      })
      this.emitState()
    })

    this.audio = el
    return el
  }

  getAnalyser(): AnalyserNode | null {
    const el = this.ensureAudio()
    if (!el || typeof window === 'undefined') return null
    if (!this.analyser && typeof window.AudioContext !== 'undefined') {
      try {
        this.audioCtx = new window.AudioContext()
        this.analyser = this.audioCtx.createAnalyser()
        this.analyser.fftSize = 256
        const src = this.audioCtx.createMediaElementSource(el)
        src.connect(this.analyser)
        this.analyser.connect(this.audioCtx.destination)
      } catch {
        this.analyser = null
      }
    }
    return this.analyser
  }

  async setQueue(options: {
    tracks: Music[]
    startIndex: number
    autoPlay: boolean
    startPositionSec?: number
  }): Promise<void> {
    this.clearGapTimer()
    this.queue = [...options.tracks]
    if (this.queue.length === 0) {
      this.currentIndex = -1
      await this.stop()
      return
    }
    const safeIdx = Math.max(0, Math.min(options.startIndex, this.queue.length - 1))
    await this.loadIndex(safeIdx, options.autoPlay, options.startPositionSec ?? 0, 'playlist_changed')
  }

  async replaceQueuePreservingCurrent(options: {
    tracks: Music[]
    currentIndex: number
    currentTrackId?: number | null
    autoPlay?: boolean
    startPositionSec?: number
  }): Promise<void> {
    this.clearGapTimer()
    if (options.tracks.length === 0) {
      this.queue = []
      this.currentIndex = -1
      await this.stop()
      return
    }

    let targetIndex = Math.max(0, Math.min(options.currentIndex, options.tracks.length - 1))
    if (options.currentTrackId != null) {
      const candidate = options.tracks[targetIndex]
      if (!candidate || candidate.id !== options.currentTrackId) {
        const foundIdx = options.tracks.findIndex((t) => t.id === options.currentTrackId)
        if (foundIdx !== -1) {
          targetIndex = foundIdx
        }
      }
    }

    const activeSong = this.currentIndex >= 0 ? this.queue[this.currentIndex] : undefined
    const targetSong = options.tracks[targetIndex]
    if (activeSong && targetSong && activeSong.id === targetSong.id) {
      this.queue = [...options.tracks]
      this.currentIndex = targetIndex
      return
    }

    this.queue = [...options.tracks]
    await this.loadIndex(
      targetIndex,
      Boolean(options.autoPlay),
      options.startPositionSec ?? 0,
      'playlist_changed',
    )
  }

  async addQueueItem(options: { track: Music; index?: number }): Promise<void> {
    if (
      options.index !== undefined &&
      options.index >= 0 &&
      options.index <= this.queue.length
    ) {
      this.queue.splice(options.index, 0, options.track)
      if (this.currentIndex >= options.index) {
        this.currentIndex++
      }
    } else {
      this.queue.push(options.track)
    }
  }

  async removeQueueItem(options: { index: number }): Promise<void> {
    if (options.index < 0 || options.index >= this.queue.length) return
    const removingCurrent = options.index === this.currentIndex
    const wasPlaying = Boolean(this.audio && !this.audio.paused)
    this.queue.splice(options.index, 1)

    if (this.queue.length === 0) {
      this.currentIndex = -1
      await this.stop()
      return
    }

    if (options.index < this.currentIndex) {
      this.currentIndex--
    } else if (removingCurrent) {
      const nextIdx = Math.min(options.index, this.queue.length - 1)
      await this.loadIndex(nextIdx, wasPlaying, 0)
    }
  }

  async moveQueueItem(options: { fromIndex: number; toIndex: number }): Promise<void> {
    if (
      options.fromIndex === options.toIndex ||
      options.fromIndex < 0 ||
      options.toIndex < 0 ||
      options.fromIndex >= this.queue.length ||
      options.toIndex >= this.queue.length
    ) {
      return
    }
    const currentId = this.queue[this.currentIndex]?.id
    const [moved] = this.queue.splice(options.fromIndex, 1)
    if (!moved) return
    this.queue.splice(options.toIndex, 0, moved)
    if (currentId !== undefined) {
      const newIdx = this.queue.findIndex((s) => s.id === currentId)
      if (newIdx !== -1) this.currentIndex = newIdx
    }
  }

  async playTrackAt(options: { index: number; autoPlay?: boolean }): Promise<void> {
    this.clearGapTimer()
    if (options.index < 0 || options.index >= this.queue.length) return
    await this.loadIndex(options.index, options.autoPlay ?? true, 0, 'seek')
  }

  private async loadIndex(
    index: number,
    autoPlay: boolean,
    startPositionSec: number,
    reason: TrackChangedPayload['reason'] = 'playlist_changed',
  ): Promise<void> {
    this.currentIndex = index
    const song = this.queue[index]
    const el = this.ensureAudio()
    if (song && el) {
      const url = sessionObjectUrls.get(song.id) ?? song.content_uri ?? song.file_path
      if (url && !url.startsWith('browser://')) {
        el.src = url
        el.load()
        if (startPositionSec > 0) {
          const seekOnLoad = () => {
            el.currentTime = startPositionSec
            el.removeEventListener('loadedmetadata', seekOnLoad)
          }
          el.addEventListener('loadedmetadata', seekOnLoad)
        }
        if (autoPlay) {
          if (this.audioCtx?.state === 'suspended') {
            await Promise.resolve(this.audioCtx.resume()).catch(() => {})
          }
          await safePlay(el)
        }
      }
    }
    audioEvents.emit<TrackChangedPayload>('trackChanged', {
      currentIndex: this.currentIndex,
      currentTrackId: song?.id ?? null,
      duration: song?.duration ?? 0,
      reason,
      playWhenReady: autoPlay,
    })
    this.emitState()
  }

  async play(): Promise<void> {
    this.clearGapTimer()
    const el = this.ensureAudio()
    if (!el) return
    if (this.audioCtx?.state === 'suspended') {
      await Promise.resolve(this.audioCtx.resume()).catch(() => {})
    }
    await safePlay(el)
    this.emitState()
  }

  async pause(): Promise<void> {
    this.clearGapTimer()
    this.audio?.pause()
    this.emitState()
  }

  async stop(): Promise<void> {
    this.clearGapTimer()
    if (this.audio) {
      this.audio.pause()
      this.audio.currentTime = 0
    }
    this.emitState()
  }

  async seekTo(options: { position: number }): Promise<void> {
    this.clearGapTimer()
    if (this.audio) {
      this.audio.currentTime = Math.max(0, options.position)
      audioEvents.emit<PositionUpdatePayload>('positionUpdate', {
        currentTime: this.audio.currentTime,
        duration: Number.isFinite(this.audio.duration) ? this.audio.duration : 0,
      })
    }
  }

  async next(): Promise<void> {
    if (this.queue.length === 0) return
    if (this.currentIndex < this.queue.length - 1) {
      await this.playTrackAt({ index: this.currentIndex + 1, autoPlay: true })
    } else if (this.playMode === 'loop' || this.playMode === 'random') {
      await this.playTrackAt({ index: 0, autoPlay: true })
    }
  }

  async previous(): Promise<void> {
    if (this.queue.length === 0) return
    if (this.currentIndex > 0) {
      await this.playTrackAt({ index: this.currentIndex - 1, autoPlay: true })
    } else if (this.playMode === 'loop' || this.playMode === 'random') {
      await this.playTrackAt({ index: this.queue.length - 1, autoPlay: true })
    }
  }

  async setPlayMode(options: { mode: PlayMode }): Promise<void> {
    this.playMode = options.mode
  }

  async setVolume(options: { volume: number }): Promise<void> {
    this.volume = Math.max(0, Math.min(1, options.volume))
    if (this.audio) {
      this.audio.volume = this.muted ? 0 : this.volume
    }
  }

  async setMuted(options: { muted: boolean }): Promise<void> {
    this.muted = options.muted
    if (this.audio) {
      this.audio.volume = this.muted ? 0 : this.volume
    }
  }

  async setVisualizerEnabled(_options: { enabled: boolean; fps?: number }): Promise<void> {
    // Web fallback reads HTMLAudioElement AnalyserNode directly
  }

  async setGaplessPlayback(options: { enabled: boolean }): Promise<void> {
    this.gaplessPlayback = options.enabled
    if (options.enabled) {
      this.clearGapTimer()
    }
  }

  async getPlaybackState(): Promise<PlaybackStatePayload> {
    const current = this.queue[this.currentIndex]
    return {
      isPlaying: Boolean(this.audio && !this.audio.paused),
      isBuffering: false,
      currentTime: this.audio?.currentTime ?? 0,
      duration:
        this.audio && Number.isFinite(this.audio.duration)
          ? this.audio.duration
          : current?.duration ?? 0,
      currentIndex: this.currentIndex,
      currentTrackId: current?.id ?? null,
    }
  }

  async setSleepTimer(options: { minutes: number; finishCurrentTrack: boolean }): Promise<void> {
    if (this.sleepTimerHandle) {
      clearInterval(this.sleepTimerHandle)
      this.sleepTimerHandle = null
    }
    if (options.minutes <= 0 && !options.finishCurrentTrack) {
      this.sleepRemainingSec = 0
      this.sleepFinishTrack = false
      this.pauseOnEnd = false
      this.emitSleepTick()
      return
    }
    if (options.minutes <= 0 && options.finishCurrentTrack) {
      this.sleepRemainingSec = 0
      this.sleepFinishTrack = true
      this.pauseOnEnd = true
      this.emitSleepTick()
      return
    }

    this.sleepRemainingSec = options.minutes * 60
    this.sleepFinishTrack = options.finishCurrentTrack
    this.pauseOnEnd = false
    this.emitSleepTick()

    this.sleepTimerHandle = setInterval(() => {
      if (this.sleepRemainingSec <= 0) return
      this.sleepRemainingSec -= 1
      this.emitSleepTick()
      if (this.sleepRemainingSec <= 0) {
        if (this.sleepTimerHandle) {
          clearInterval(this.sleepTimerHandle)
          this.sleepTimerHandle = null
        }
        if (this.sleepFinishTrack && this.audio && !this.audio.paused) {
          this.pauseOnEnd = true
        } else {
          void this.pause()
          this.sleepFinishTrack = false
          this.emitSleepTick()
        }
      }
    }, 1000)
  }

  async cancelSleepTimer(): Promise<void> {
    if (this.sleepTimerHandle) {
      clearInterval(this.sleepTimerHandle)
      this.sleepTimerHandle = null
    }
    this.sleepRemainingSec = 0
    this.sleepFinishTrack = false
    this.pauseOnEnd = false
    this.emitSleepTick()
  }

  private emitSleepTick(): void {
    audioEvents.emit<SleepTimerTickPayload>('sleepTimerTick', {
      remainingSeconds: this.sleepRemainingSec,
      finishCurrentTrack: this.sleepFinishTrack,
    })
  }

  private emitState(): void {
    void this.getPlaybackState().then((state) => {
      audioEvents.emit<PlaybackStatePayload>('playbackStateChanged', state)
    })
  }

  addListener(
    eventName: 'playbackStateChanged',
    listenerFunc: (data: PlaybackStatePayload) => void,
  ): Promise<PluginListenerHandle>
  addListener(
    eventName: 'trackChanged',
    listenerFunc: (data: TrackChangedPayload) => void,
  ): Promise<PluginListenerHandle>
  addListener(
    eventName: 'positionUpdate',
    listenerFunc: (data: PositionUpdatePayload) => void,
  ): Promise<PluginListenerHandle>
  addListener(eventName: 'queueEnded', listenerFunc: () => void): Promise<PluginListenerHandle>
  addListener(
    eventName: 'audioError',
    listenerFunc: (data: AudioErrorPayload) => void,
  ): Promise<PluginListenerHandle>
  addListener(
    eventName: 'sleepTimerTick',
    listenerFunc: (data: SleepTimerTickPayload) => void,
  ): Promise<PluginListenerHandle>
  addListener(
    eventName: 'visualizerData',
    listenerFunc: (data: VisualizerDataPayload) => void,
  ): Promise<PluginListenerHandle>
  async addListener(
    eventName: string,
    listenerFunc: (payload: never) => void,
  ): Promise<PluginListenerHandle> {
    return audioEvents.add(eventName, listenerFunc)
  }
}

async function safePlay(el: HTMLAudioElement): Promise<void> {
  try {
    await Promise.resolve(el.play())
  } catch {
    // Ignore autoplay or unimplemented jsdom play() rejections
  }
}

export const webAudioEngine = new WebAudioEngineImpl()
