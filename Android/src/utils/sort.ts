const collatorCache = new Map<string, Intl.Collator>()

function getCollator(locale: string): Intl.Collator | null {
  const cached = collatorCache.get(locale)
  if (cached) return cached
  if (typeof Intl === 'undefined' || typeof Intl.Collator !== 'function') {
    return null
  }
  try {
    const collator = new Intl.Collator(locale)
    collatorCache.set(locale, collator)
    return collator
  } catch {
    return null
  }
}

/**
 * English-first string comparator matching desktop LocalMusic sorting:
 * ASCII characters sort before CJK/non-ASCII characters, then localeCompare.
 */
export function compareWithEnglishFirst(strA: string, strB: string, locale = 'zh-CN'): number {
  const a = strA || ''
  const b = strB || ''

  const aFirst = a.charCodeAt(0)
  const bFirst = b.charCodeAt(0)

  const aIsAscii = !Number.isNaN(aFirst) && aFirst < 128
  const bIsAscii = !Number.isNaN(bFirst) && bFirst < 128

  if (aIsAscii && !bIsAscii) return -1
  if (!aIsAscii && bIsAscii) return 1

  const collator = getCollator(locale)
  return collator ? collator.compare(a, b) : a.localeCompare(b, locale)
}
