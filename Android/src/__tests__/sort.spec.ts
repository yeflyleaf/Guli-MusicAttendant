import { describe, expect, it } from 'vitest'
import { compareWithEnglishFirst } from '@/utils/sort'

describe('sort utils', () => {
  it('places ASCII titles before CJK/non-ASCII titles and sorts each group cleanly', () => {
    const input = ['晴天', 'Beta Song', 'Alpha Song', '七里香', '1999']
    const sorted = [...input].sort(compareWithEnglishFirst)

    expect(sorted[0]).toBe('1999')
    expect(sorted[1]).toBe('Alpha Song')
    expect(sorted[2]).toBe('Beta Song')
    expect(sorted.slice(3)).toEqual(['晴天', '七里香'].sort((a, b) => a.localeCompare(b, 'zh-CN')))
  })

  it('handles empty and equal strings deterministically', () => {
    expect(compareWithEnglishFirst('', 'a')).toBeGreaterThan(0)
    expect(compareWithEnglishFirst('a', '')).toBeLessThan(0)
    expect(compareWithEnglishFirst('', '')).toBe(0)
    expect(compareWithEnglishFirst('Same', 'Same')).toBe(0)
  })
})
