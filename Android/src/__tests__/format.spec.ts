import { describe, expect, it } from 'vitest'
import {
  formatAlbum,
  formatArtist,
  formatBitrate,
  formatDateTime,
  formatDuration,
  formatFileSize,
  formatFolderDisplayName,
  formatPlayCount,
  formatSampleRate,
  formatTotalDuration,
  parseTimestampMs,
} from '@/utils/format'

describe('format utils', () => {
  it('formats durations properly', () => {
    expect(formatDuration(0)).toBe('00:00')
    expect(formatDuration(-5)).toBe('00:00')
    expect(formatDuration(65)).toBe('01:05')
    expect(formatDuration(3661)).toBe('01:01:01')
  })

  it('formats file sizes, bitrates, and sample rates', () => {
    expect(formatFileSize(0)).toBe('0 B')
    expect(formatFileSize(1536)).toBe('1.5 KB')
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5.0 MB')
    expect(formatBitrate(320000)).toBe('320 kbps')
    expect(formatBitrate(null)).toBe('-')
    expect(formatSampleRate(44100)).toBe('44.1 kHz')
    expect(formatSampleRate(undefined)).toBe('-')
  })

  it('formats date-time, play counts, and total durations cleanly', () => {
    expect(formatDateTime(null)).toBe('-')
    expect(formatDateTime('2026-06-15 08:09:10')).toBe('2026-06-15 08:09')

    expect(formatPlayCount(0)).toBe('0')
    expect(formatPlayCount(420)).toBe('420')
    expect(formatPlayCount(1500)).toBe('1.5K')
    expect(formatPlayCount(15000, 'zh-CN')).toBe('1万')
    expect(formatPlayCount(15000, 'en-US')).toBe('15.0K')
    expect(formatPlayCount(1_500_000, 'en-US')).toBe('1.5M')

    expect(formatTotalDuration(0)).toBe('00:00')
    expect(formatTotalDuration(125)).toBe('02:05')
    expect(formatTotalDuration(3725)).toBe('1h 2m')
    expect(
      formatTotalDuration(3725, (key, params) => `${key}:${params?.hours}:${params?.minutes}`),
    ).toBe('android.durationHoursMinutes:1:2')
  })

  it('localizes unknown artist/album/import placeholders and passes real names through', () => {
    const mockT = (key: string) => `t(${key})`

    expect(formatArtist('', mockT)).toBe('t(android.unknownArtist)')
    expect(formatArtist('<unknown>', mockT)).toBe('t(android.unknownArtist)')
    expect(formatArtist('未知歌手', mockT)).toBe('t(android.unknownArtist)')
    expect(formatArtist('فنان غير معروف', mockT)).toBe('t(android.unknownArtist)')
    expect(formatArtist('Artiste inconnu', mockT)).toBe('t(android.unknownArtist)')
    expect(formatArtist('Неизвестный исполнитель', mockT)).toBe('t(android.unknownArtist)')
    expect(formatArtist('Artista desconocido', mockT)).toBe('t(android.unknownArtist)')
    expect(formatArtist('Jay Chou', mockT)).toBe('Jay Chou')

    expect(formatAlbum('', mockT)).toBe('t(android.unknownAlbum)')
    expect(formatAlbum('<unknown>', mockT)).toBe('t(android.unknownAlbum)')
    expect(formatAlbum('未知专辑', mockT)).toBe('t(android.unknownAlbum)')
    expect(formatAlbum('ألبوم غير معروف', mockT)).toBe('t(android.unknownAlbum)')
    expect(formatAlbum('Album inconnu', mockT)).toBe('t(android.unknownAlbum)')
    expect(formatAlbum('Неизвестный альбом', mockT)).toBe('t(android.unknownAlbum)')
    expect(formatAlbum('Álbum desconocido', mockT)).toBe('t(android.unknownAlbum)')
    expect(formatAlbum('本地导入', mockT)).toBe('t(android.localImportAlbum)')
    expect(formatAlbum('Local Import', mockT)).toBe('t(android.localImportAlbum)')
    expect(formatAlbum('استيراد محلي', mockT)).toBe('t(android.localImportAlbum)')
    expect(formatAlbum('Importation locale', mockT)).toBe('t(android.localImportAlbum)')
    expect(formatAlbum('Локальный импорт', mockT)).toBe('t(android.localImportAlbum)')
    expect(formatAlbum('Importación local', mockT)).toBe('t(android.localImportAlbum)')
    expect(formatAlbum('Fantasy', mockT)).toBe('Fantasy')

    expect(formatFolderDisplayName('Browser Imports', mockT)).toBe('t(android.browserImportsFolder)')
    expect(formatFolderDisplayName('Root', mockT)).toBe('t(android.rootFolder)')
    expect(formatFolderDisplayName('Music', mockT)).toBe('Music')
  })

  it('parses SQLite local timestamps and ISO strings safely', () => {
    expect(parseTimestampMs(null)).toBe(0)
    expect(parseTimestampMs('   ')).toBe(0)
    expect(parseTimestampMs('not-a-date')).toBe(0)
    expect(parseTimestampMs('2026-06-15 08:09:10')).toBe(new Date('2026-06-15T08:09:10').getTime())
    expect(parseTimestampMs('2026-06-15T08:09:10Z')).toBe(Date.UTC(2026, 5, 15, 8, 9, 10))
  })
})
