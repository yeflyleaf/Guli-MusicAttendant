export interface LyricLine {
  time: number
  text: string
  translation?: string
}

export interface LyricMeta {
  title?: string
  artist?: string
  album?: string
  author?: string
  offset?: number
}

export interface ParsedLyrics {
  meta: LyricMeta
  lines: LyricLine[]
  isSynced: boolean
  plainLines: string[]
}

function isMainlyChinese(text: string): boolean {
  const cleanText = text.replace(/[\s\p{P}]/gu, '')
  if (cleanText.length === 0) return false
  const chineseChars = cleanText.match(/[\u4e00-\u9fa5]/g) || []
  return chineseChars.length / cleanText.length > 0.5
}

function mergeBilingualLyrics(lines: LyricLine[]): LyricLine[] {
  if (lines.length === 0) return lines

  const result: LyricLine[] = []
  let i = 0

  while (i < lines.length) {
    const current = lines[i]
    if (!current) {
      i++
      continue
    }

    const next = lines[i + 1]
    if (next && Math.abs(current.time - next.time) < 0.05) {
      const currentIsChinese = isMainlyChinese(current.text)
      const nextIsChinese = isMainlyChinese(next.text)

      if (currentIsChinese && !nextIsChinese) {
        result.push({
          time: next.time,
          text: next.text,
          translation: current.text,
        })
        i += 2
        continue
      } else if (!currentIsChinese && nextIsChinese) {
        result.push({
          time: current.time,
          text: current.text,
          translation: next.text,
        })
        i += 2
        continue
      }
    }

    result.push(current)
    i++
  }

  return result
}

function parseMetaLine(line: string, meta: LyricMeta): boolean {
  const metaMatch = line.match(/^\[([a-zA-Z]{2,10}):([^\]]*)\]$/)
  if (!metaMatch) return false

  const tag = metaMatch[1]?.toLowerCase()
  const value = metaMatch[2]?.trim() ?? ''

  switch (tag) {
    case 'ti':
      meta.title = value
      break
    case 'ar':
      meta.artist = value
      break
    case 'al':
      meta.album = value
      break
    case 'by':
      meta.author = value
      break
    case 'offset': {
      const parsed = Number.parseInt(value, 10)
      if (!Number.isNaN(parsed)) {
        meta.offset = parsed
      }
      break
    }
  }

  return true
}

function parseTimestamp(timeTag: string): number {
  const match = timeTag.match(
    /\[(?:(\d{1,2}):(\d{2}):(\d{2})[.:](\d{1,3})|(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?)\]/,
  )
  if (!match) return -1

  if (match[1] !== undefined) {
    const hours = Number.parseInt(match[1] ?? '0', 10)
    const minutes = Number.parseInt(match[2] ?? '0', 10)
    const seconds = Number.parseInt(match[3] ?? '0', 10)
    const fracRaw = match[4]
    const ms = fracRaw ? Number.parseFloat(`0.${fracRaw}`) : 0
    return hours * 3600 + minutes * 60 + seconds + ms
  }

  const minutes = Number.parseInt(match[5] ?? '0', 10)
  const seconds = Number.parseInt(match[6] ?? '0', 10)
  const fracRaw = match[7]
  const ms = fracRaw ? Number.parseFloat(`0.${fracRaw}`) : 0

  return minutes * 60 + seconds + ms
}

export function parseLyricsWithMeta(lrcContent: string): ParsedLyrics {
  const result: ParsedLyrics = {
    meta: {},
    lines: [],
    isSynced: false,
    plainLines: [],
  }

  if (!lrcContent) return result

  const rawLines = lrcContent.split(/\r?\n/)
  const timeTagReg = /\[(?:\d{1,2}:\d{2}:\d{2}[.:]\d{1,3}|\d{1,3}:\d{2}(?:[.:]\d{1,3})?)\]/g
  const inlineWordTagReg = /<\d{1,3}:\d{2}(?::\d{2})?(?:[.:]\d{1,3})?>/g
  const plainCandidateLines: string[] = []

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim()
    if (!trimmed) continue

    if (parseMetaLine(trimmed, result.meta)) {
      continue
    }

    const timeMatches = trimmed.match(timeTagReg)
    if (!timeMatches || timeMatches.length === 0) {
      const cleanPlain = trimmed.replace(inlineWordTagReg, '').trim()
      if (cleanPlain) {
        plainCandidateLines.push(cleanPlain)
      }
      continue
    }

    const text = trimmed.replace(timeTagReg, '').replace(inlineWordTagReg, '').trim()
    if (!text) continue

    for (const timeTag of timeMatches) {
      const time = parseTimestamp(timeTag)
      if (time >= 0) {
        result.lines.push({ time, text })
      }
    }
  }

  result.lines.sort((a, b) => a.time - b.time)

  if (result.meta.offset) {
    const offsetSec = result.meta.offset / 1000
    result.lines = result.lines.map((line) => ({
      ...line,
      time: Math.max(0, line.time + offsetSec),
    }))
  }

  result.lines = mergeBilingualLyrics(result.lines)

  if (result.lines.length > 0) {
    result.isSynced = true
    result.plainLines = []
  } else {
    result.isSynced = false
    result.plainLines = plainCandidateLines
  }

  return result
}

export function parseLrc(lrcContent: string): LyricLine[] {
  return parseLyricsWithMeta(lrcContent).lines
}

export function getCurrentLineIndex(lines: LyricLine[], currentTime: number): number {
  if (lines.length === 0) return -1

  let left = 0
  let right = lines.length - 1
  let result = -1

  while (left <= right) {
    const mid = Math.floor((left + right) / 2)
    const midLine = lines[mid]
    if (!midLine) break

    if (midLine.time <= currentTime) {
      result = mid
      left = mid + 1
    } else {
      right = mid - 1
    }
  }

  return result
}
