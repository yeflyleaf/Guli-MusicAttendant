export type TranslateFn = (key: string, params?: Record<string, unknown>) => string

const UNKNOWN_ARTIST_TOKENS = new Set([
  '<unknown>',
  'unknown',
  'unknown artist',
  '未知歌手',
  'فنان غير معروف',
  'artiste inconnu',
  'неизвестный исполнитель',
  'artista desconocido',
])

const UNKNOWN_ALBUM_TOKENS = new Set([
  '<unknown>',
  'unknown',
  'unknown album',
  '未知专辑',
  'ألبوم غير معروف',
  'album inconnu',
  'неизвестный альбом',
  'álbum desconocido',
])

const LOCAL_IMPORT_ALBUM_TOKENS = new Set([
  '本地导入',
  'local import',
  'استيراد محلي',
  'importation locale',
  'локальный импорт',
  'importación local',
])

export function formatArtist(artist: string | null | undefined, t: TranslateFn): string {
  const trimmed = (artist ?? '').trim()
  if (!trimmed || UNKNOWN_ARTIST_TOKENS.has(trimmed.toLowerCase())) {
    return t('android.unknownArtist')
  }
  return trimmed
}

export function formatAlbum(album: string | null | undefined, t: TranslateFn): string {
  const trimmed = (album ?? '').trim()
  const lower = trimmed.toLowerCase()
  if (!trimmed || UNKNOWN_ALBUM_TOKENS.has(lower)) {
    return t('android.unknownAlbum')
  }
  if (LOCAL_IMPORT_ALBUM_TOKENS.has(lower)) {
    return t('android.localImportAlbum')
  }
  return trimmed
}

export function formatFolderDisplayName(name: string | null | undefined, t: TranslateFn): string {
  const trimmed = (name ?? '').trim()
  if (trimmed === 'Browser Imports') {
    return t('android.browserImportsFolder')
  }
  if (trimmed === 'Root') {
    return t('android.rootFolder')
  }
  return name || ''
}

export function formatDuration(seconds: number): string {
  if (!seconds || !Number.isFinite(seconds) || seconds < 0) return '00:00'

  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)

  const pad = (num: number) => num.toString().padStart(2, '0')

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(secs)}`
  }
  return `${pad(minutes)}:${pad(secs)}`
}

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes < 0) return '0 B'

  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let unitIndex = 0
  let size = bytes

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }

  const unit = units[unitIndex] ?? 'B'
  return `${size.toFixed(unitIndex === 0 ? 0 : 1)} ${unit}`
}

const TIMESTAMP_CACHE_MAX = 4096
const timestampMsCache = new Map<string, number>()

export function parseTimestampMs(dateStr: string | null | undefined): number {
  if (!dateStr) return 0
  const cached = timestampMsCache.get(dateStr)
  if (cached !== undefined) return cached

  const trimmed = dateStr.trim()
  if (!trimmed) return 0
  const normalized =
    trimmed.includes(' ') && !trimmed.includes('T') ? trimmed.replace(' ', 'T') : trimmed
  const ms = new Date(normalized).getTime()
  const result = Number.isFinite(ms) ? ms : 0

  if (timestampMsCache.size >= TIMESTAMP_CACHE_MAX) {
    timestampMsCache.clear()
  }
  timestampMsCache.set(dateStr, result)
  return result
}

export function formatDate(dateStr: string | null | undefined): string {
  const ms = parseTimestampMs(dateStr)
  if (!ms) return '-'
  const date = new Date(ms)

  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatRelativeTime(
  dateStr: string | null | undefined,
  t?: TranslateFn,
): string {
  if (!dateStr) return '-'
  const normalized = dateStr.includes(' ') && !dateStr.includes('T') ? dateStr.replace(' ', 'T') : dateStr
  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) return '-'

  const diff = Date.now() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (t) {
    if (minutes < 1) return t('android.justNow')
    if (minutes < 60) return t('android.minutesAgo', { count: minutes })
    if (hours < 24) return t('android.hoursAgo', { count: hours })
    if (days < 7) return t('android.daysAgo', { count: days })
    if (days < 30) return t('android.weeksAgo', { count: Math.floor(days / 7) })
    if (days < 365) return t('android.monthsAgo', { count: Math.floor(days / 30) })
    return t('android.yearsAgo', { count: Math.floor(days / 365) })
  }

  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  if (days < 30) return `${Math.floor(days / 7)}w ago`
  if (days < 365) return `${Math.floor(days / 30)}mo ago`
  return `${Math.floor(days / 365)}y ago`
}

export function formatBitrate(bitrate: number | null | undefined): string {
  if (!bitrate || bitrate <= 0) return '-'
  return `${Math.round(bitrate / 1000)} kbps`
}

export function formatSampleRate(sampleRate: number | null | undefined): string {
  if (!sampleRate || sampleRate <= 0) return '-'
  return `${(sampleRate / 1000).toFixed(1)} kHz`
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return '-'
  const normalized =
    dateStr.includes(' ') && !dateStr.includes('T') ? dateStr.replace(' ', 'T') : dateStr
  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) return '-'

  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')

  return `${year}-${month}-${day} ${hours}:${minutes}`
}

export function formatPlayCount(count: number, locale?: string): string {
  if (!count || count < 0) return '0'
  if (count < 1000) return count.toString()
  if (locale && !locale.toLowerCase().startsWith('zh')) {
    if (count < 1_000_000) return `${(count / 1000).toFixed(1)}K`
    if (count < 1_000_000_000) return `${(count / 1_000_000).toFixed(1)}M`
    return `${(count / 1_000_000_000).toFixed(1)}B`
  }
  if (count < 10000) return `${(count / 1000).toFixed(1)}K`
  if (count < 100000000) return `${Math.floor(count / 10000)}万`
  return `${(count / 100000000).toFixed(1)}亿`
}

export function formatTotalDuration(totalSeconds: number, t?: TranslateFn): string {
  if (!totalSeconds || !Number.isFinite(totalSeconds) || totalSeconds <= 0) return '00:00'
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  if (hours > 0) {
    return t ? t('android.durationHoursMinutes', { hours, minutes }) : `${hours}h ${minutes}m`
  }
  return formatDuration(totalSeconds)
}
