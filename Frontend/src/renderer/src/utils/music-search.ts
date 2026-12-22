/**
 * 高性能内存检索与排序引擎
 * - 使用 WeakMap 缓存标准化检索字段与时间戳，避免排序/过滤期间重复分配 Date 或 toLowerCase
 * - 缓存 Intl.Collator 实例，避免大列表排序频繁构造本地化比较器
 * - 支持多关键词空格分词 AND 检索与字段加权相关性排序
 */
import type { Music } from '@/types/music'
import type { Playlist } from '@/types/playlist'

export type MusicSortField =
  | 'default'
  | 'custom'
  | 'title'
  | 'artist'
  | 'album'
  | 'duration'
  | 'created_at'
  | 'play_count'
  | 'last_played_at'
  | 'updated_at'

export type SortOrder = 'ASC' | 'DESC'

export type PlaylistSortField = 'created_at' | 'name' | 'song_count'

interface IndexedSongMeta {
  title: string
  artist: string
  album: string
  titleLower: string
  artistLower: string
  albumLower: string
  formatLower: string
  fileNameLower: string
  combinedLower: string
  createdAtTs: number
  lastPlayedAtTs: number
  updatedAtTs: number
}

interface IndexedPlaylistMeta {
  name: string
  description: string
  nameLower: string
  descriptionLower: string
  combinedLower: string
  createdAtTs: number
}

const songMetaCache = new WeakMap<Music, IndexedSongMeta>()
const playlistMetaCache = new WeakMap<Playlist, IndexedPlaylistMeta>()
const collatorCache = new Map<string, Intl.Collator>()

function parseTimestamp(value: string | null | undefined): number {
  if (!value) return 0
  const ts = Date.parse(value)
  return Number.isNaN(ts) ? 0 : ts
}

function extractFileName(filePath: string | null | undefined): string {
  if (!filePath) return ''
  const slashIdx = Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\'))
  return slashIdx >= 0 ? filePath.slice(slashIdx + 1) : filePath
}

function getCollator(locale: string): Intl.Collator {
  const key = locale || 'zh-CN'
  let collator = collatorCache.get(key)
  if (!collator) {
    collator = new Intl.Collator(key, { sensitivity: 'base', numeric: true })
    collatorCache.set(key, collator)
  }
  return collator
}

function getSongMeta(song: Music): IndexedSongMeta {
  let cached = songMetaCache.get(song)
  if (
    cached &&
    cached.title === song.title &&
    cached.artist === song.artist &&
    cached.album === song.album
  ) {
    return cached
  }

  const titleLower = (song.title || '').toLowerCase()
  const artistLower = (song.artist || '').toLowerCase()
  const albumLower = (song.album || '').toLowerCase()
  const formatLower = (song.format || '').toLowerCase()
  const fileNameLower = extractFileName(song.file_path).toLowerCase()

  cached = {
    title: song.title,
    artist: song.artist,
    album: song.album,
    titleLower,
    artistLower,
    albumLower,
    formatLower,
    fileNameLower,
    combinedLower: `${titleLower}\u0000${artistLower}\u0000${albumLower}\u0000${fileNameLower}\u0000${formatLower}`,
    createdAtTs: parseTimestamp(song.created_at),
    lastPlayedAtTs: parseTimestamp(song.last_played_at),
    updatedAtTs: parseTimestamp(song.updated_at)
  }
  songMetaCache.set(song, cached)
  return cached
}

function getPlaylistMeta(playlist: Playlist): IndexedPlaylistMeta {
  let cached = playlistMetaCache.get(playlist)
  const desc = playlist.description || ''
  if (cached && cached.name === playlist.name && cached.description === desc) {
    return cached
  }

  const nameLower = (playlist.name || '').toLowerCase()
  const descriptionLower = desc.toLowerCase()

  cached = {
    name: playlist.name,
    description: desc,
    nameLower,
    descriptionLower,
    combinedLower: `${nameLower}\u0000${descriptionLower}`,
    createdAtTs: parseTimestamp(playlist.created_at)
  }
  playlistMetaCache.set(playlist, cached)
  return cached
}

function compareEnglishFirst(strA: string, strB: string, collator: Intl.Collator): number {
  const a = strA || ''
  const b = strB || ''
  const aCode = a.length > 0 ? a.charCodeAt(0) : 128
  const bCode = b.length > 0 ? b.charCodeAt(0) : 128
  const aIsAscii = aCode < 128
  const bIsAscii = bCode < 128
  if (aIsAscii && !bIsAscii) return -1
  if (!aIsAscii && bIsAscii) return 1
  return collator.compare(a, b)
}

function scoreSongMatch(meta: IndexedSongMeta, tokens: string[]): number {
  let score = 0
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    if (!meta.combinedLower.includes(token)) {
      return -1
    }

    if (meta.titleLower === token) {
      score += 120
    } else if (meta.titleLower.startsWith(token)) {
      score += 80
    } else if (meta.titleLower.includes(token)) {
      score += 50
    } else if (meta.artistLower === token) {
      score += 45
    } else if (meta.artistLower.startsWith(token)) {
      score += 36
    } else if (meta.artistLower.includes(token)) {
      score += 28
    } else if (meta.albumLower.startsWith(token)) {
      score += 22
    } else if (meta.albumLower.includes(token)) {
      score += 16
    } else if (meta.fileNameLower.includes(token)) {
      score += 10
    } else {
      score += 6
    }
  }
  return score
}

/**
 * 多关键词 AND 检索并按字段权重稳定排序
 */
export function searchMusicList(list: readonly Music[], rawQuery: string): Music[] {
  const trimmed = rawQuery.trim().toLowerCase()
  if (!trimmed) {
    return list as Music[]
  }

  const tokens = trimmed.split(/\s+/).filter(Boolean)
  if (tokens.length === 0) {
    return list as Music[]
  }

  const scored: Array<{ song: Music; score: number; index: number }> = []
  for (let i = 0; i < list.length; i++) {
    const song = list[i]
    const meta = getSongMeta(song)
    const score = scoreSongMatch(meta, tokens)
    if (score >= 0) {
      scored.push({ song, score, index: i })
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return a.index - b.index
  })

  return scored.map((entry) => entry.song)
}

/**
 * 在浏览器空闲时段分片预热歌曲检索与时间戳索引，使首次搜索与排序即时响应
 */
export function warmMusicSearchIndex(list: readonly Music[]): void {
  if (list.length === 0) return

  const CHUNK_SIZE = 250
  let cursor = 0

  const scheduleNext = (cb: () => void) => {
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => cb(), { timeout: 1000 })
    } else {
      setTimeout(cb, 0)
    }
  }

  const processChunk = () => {
    const end = Math.min(cursor + CHUNK_SIZE, list.length)
    for (let i = cursor; i < end; i++) {
      getSongMeta(list[i])
    }
    cursor = end
    if (cursor < list.length) {
      scheduleNext(processChunk)
    }
  }

  scheduleNext(processChunk)
}

/**
 * 高性能歌曲列表排序（英文/ASCII 优先 + 预解析时间戳）
 */
export function sortMusicList(
  list: readonly Music[],
  sortBy: MusicSortField,
  sortOrder: SortOrder,
  locale: string
): Music[] {
  if (sortBy === 'default' || sortBy === 'custom' || list.length <= 1) {
    return list as Music[]
  }

  const dir = sortOrder === 'ASC' ? 1 : -1
  const collator = getCollator(locale)
  const copy = list.slice()

  switch (sortBy) {
    case 'title':
      return copy.sort((a, b) => dir * compareEnglishFirst(a.title, b.title, collator))
    case 'artist':
      return copy.sort(
        (a, b) => dir * compareEnglishFirst(a.artist || '', b.artist || '', collator)
      )
    case 'album':
      return copy.sort(
        (a, b) => dir * compareEnglishFirst(a.album || '', b.album || '', collator)
      )
    case 'duration':
      return copy.sort((a, b) => dir * ((a.duration || 0) - (b.duration || 0)))
    case 'play_count':
      return copy.sort((a, b) => dir * ((a.play_count || 0) - (b.play_count || 0)))
    case 'last_played_at':
      return copy.sort(
        (a, b) => dir * (getSongMeta(a).lastPlayedAtTs - getSongMeta(b).lastPlayedAtTs)
      )
    case 'updated_at':
      return copy.sort((a, b) => dir * (getSongMeta(a).updatedAtTs - getSongMeta(b).updatedAtTs))
    case 'created_at':
    default:
      return copy.sort((a, b) => dir * (getSongMeta(a).createdAtTs - getSongMeta(b).createdAtTs))
  }
}

/**
 * 歌单多关键词 AND 检索并按名称权重排序
 */
export function searchPlaylistList(list: readonly Playlist[], rawQuery: string): Playlist[] {
  const trimmed = rawQuery.trim().toLowerCase()
  if (!trimmed) {
    return list as Playlist[]
  }

  const tokens = trimmed.split(/\s+/).filter(Boolean)
  if (tokens.length === 0) {
    return list as Playlist[]
  }

  const scored: Array<{ playlist: Playlist; score: number; index: number }> = []
  for (let i = 0; i < list.length; i++) {
    const playlist = list[i]
    const meta = getPlaylistMeta(playlist)
    let score = 0
    let matched = true

    for (let t = 0; t < tokens.length; t++) {
      const token = tokens[t]
      if (!meta.combinedLower.includes(token)) {
        matched = false
        break
      }
      if (meta.nameLower === token) {
        score += 100
      } else if (meta.nameLower.startsWith(token)) {
        score += 70
      } else if (meta.nameLower.includes(token)) {
        score += 45
      } else {
        score += 15
      }
    }

    if (matched) {
      scored.push({ playlist, score, index: i })
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return a.index - b.index
  })

  return scored.map((entry) => entry.playlist)
}

/**
 * 歌单列表排序
 */
export function sortPlaylistList(
  list: readonly Playlist[],
  sortBy: PlaylistSortField,
  sortOrder: SortOrder,
  locale: string
): Playlist[] {
  if (list.length <= 1) {
    return list as Playlist[]
  }

  const dir = sortOrder === 'ASC' ? 1 : -1
  const collator = getCollator(locale)
  const copy = list.slice()

  switch (sortBy) {
    case 'name':
      return copy.sort((a, b) => dir * compareEnglishFirst(a.name, b.name, collator))
    case 'song_count':
      return copy.sort((a, b) => dir * ((a.song_count || 0) - (b.song_count || 0)))
    case 'created_at':
    default:
      return copy.sort(
        (a, b) => dir * (getPlaylistMeta(a).createdAtTs - getPlaylistMeta(b).createdAtTs)
      )
  }
}
