export interface Music {
  id: number
  title: string
  artist: string
  album: string
  duration: number
  file_path: string
  content_uri: string | null
  folder_path: string | null
  file_size: number
  format: string | null
  bitrate: number | null
  sample_rate: number | null
  cover_path: string | null
  lyrics_path: string | null
  lyrics_offset_ms?: number
  play_count: number
  is_favorite: number
  favorited_at?: string | null
  last_played_at: string | null
  created_at: string
  updated_at: string
}

export interface MusicQueryParams {
  keyword?: string
  isFavorite?: boolean
  folder?: string
  orderBy?: 'title' | 'artist' | 'album' | 'created_at' | 'play_count' | 'duration'
  order?: 'ASC' | 'DESC'
  limit?: number
  offset?: number
}

export interface MusicUpdateDTO {
  title?: string
  artist?: string
  album?: string
  coverPath?: string | null
  lyricsPath?: string | null
  lyricsOffsetMs?: number
}

export type LyricSource = 'imported' | 'file' | 'embedded' | 'none'

export interface TrackLyricsResult {
  lyrics: string | null
  source: LyricSource
  lyricsPath: string | null
  offsetMs: number
}

export interface LyricsMatchResult {
  matched: number
  totalLyricsFiles: number
  scannedTracks: number
}

export interface ScanResult {
  total: number
  added: number
  skipped: number
  failed: number
  errors: string[]
  unchanged?: boolean
  updated?: number
  missingIds?: number[]
  pendingCovers?: number
}

export interface CoverUpdateItem {
  id: number
  cover_path: string | null
  bitrate?: number | null
  sample_rate?: number | null
}

export interface ScanProgress {
  current: number
  total: number
  currentFile: string
}

export interface AudioFolderInfo {
  folderPath: string
  displayName: string
  trackCount: number
}

export interface PermissionStatus {
  granted: boolean
  audioGranted: boolean
  notificationsGranted: boolean
  apiLevel: number
}
