import { describe, expect, it } from 'vitest'
import { getCurrentLineIndex, parseLrc, parseLyricsWithMeta } from '@/utils/lrc-parser'

describe('lrc-parser', () => {
  it('parses multi-timestamp lines and sorts chronologically', () => {
    const raw = `
[ti:测试曲目]
[ar:测试歌手]
[00:10.50][00:30.00]Chorus Line
[00:05.00]First Verse
`
    const parsed = parseLyricsWithMeta(raw)
    expect(parsed.meta.title).toBe('测试曲目')
    expect(parsed.meta.artist).toBe('测试歌手')
    expect(parsed.lines).toHaveLength(3)
    expect(parsed.lines[0]?.text).toBe('First Verse')
    expect(parsed.lines[1]?.time).toBeCloseTo(10.5, 2)
    expect(parsed.lines[2]?.time).toBeCloseTo(30.0, 2)
  })

  it('applies [offset:xxx] time shift safely', () => {
    const raw = `
[offset:500]
[00:01.00]Line One
[00:00.20]Intro
`
    const lines = parseLrc(raw)
    expect(lines[0]?.time).toBeCloseTo(0.7, 2)
    expect(lines[1]?.time).toBeCloseTo(1.5, 2)
  })

  it('merges bilingual foreign and Chinese lines sharing a timestamp', () => {
    const raw = `
[00:12.00]Hello darkness my old friend
[00:12.00]你好黑夜我的老朋友
[00:20.00]纯粹中文行
`
    const lines = parseLrc(raw)
    expect(lines).toHaveLength(2)
    expect(lines[0]?.text).toBe('Hello darkness my old friend')
    expect(lines[0]?.translation).toBe('你好黑夜我的老朋友')
    expect(lines[1]?.text).toBe('纯粹中文行')
    expect(lines[1]?.translation).toBeUndefined()
  })

  it('finds current line index via binary search', () => {
    const lines = parseLrc('[00:05.00]A\n[00:10.00]B\n[00:20.00]C')
    expect(getCurrentLineIndex(lines, 2)).toBe(-1)
    expect(getCurrentLineIndex(lines, 5)).toBe(0)
    expect(getCurrentLineIndex(lines, 15.2)).toBe(1)
    expect(getCurrentLineIndex(lines, 25)).toBe(2)
  })

  it('parses hh:mm:ss timestamps and strips enhanced inline word tags', () => {
    const raw = `
[00:05.00]Hello <00:05.50>world <00:06.10>again
[01:02:03.50]Long track line
`
    const parsed = parseLyricsWithMeta(raw)
    expect(parsed.isSynced).toBe(true)
    expect(parsed.plainLines).toEqual([])
    expect(parsed.lines).toHaveLength(2)
    expect(parsed.lines[0]?.text).toBe('Hello world again')
    expect(parsed.lines[1]?.time).toBeCloseTo(3723.5, 2)
    expect(parsed.lines[1]?.text).toBe('Long track line')
  })

  it('falls back to plainLines when lyrics contain no timestamps', () => {
    const raw = `
[ti:Plain Song]
First plain line
Second plain line
`
    const parsed = parseLyricsWithMeta(raw)
    expect(parsed.isSynced).toBe(false)
    expect(parsed.lines).toEqual([])
    expect(parsed.plainLines).toEqual(['First plain line', 'Second plain line'])
  })
})
