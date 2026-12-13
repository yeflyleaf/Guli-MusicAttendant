import { afterEach, describe, expect, it } from 'vitest'
import { getLocale, normalizeLocale, setLocale } from '@/locales'
import arSA from '@/locales/messages/ar-SA'
import enUS from '@/locales/messages/en-US'
import esES from '@/locales/messages/es-ES'
import frFR from '@/locales/messages/fr-FR'
import ruRU from '@/locales/messages/ru-RU'
import zhCN from '@/locales/messages/zh-CN'

function flattenEntries(
  obj: Record<string, unknown>,
  prefix = '',
): Array<[string, string]> {
  const result: Array<[string, string]> = []
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      result.push(...flattenEntries(value as Record<string, unknown>, fullKey))
    } else {
      result.push([fullKey, String(value ?? '')])
    }
  }
  return result.sort((a, b) => a[0].localeCompare(b[0]))
}

function extractPlaceholders(text: string): string[] {
  const matches = text.match(/\{([a-zA-Z0-9_]+)\}/g) ?? []
  return [...new Set(matches)].sort()
}

describe('i18n locale parity', () => {
  const locales = {
    'zh-CN': zhCN,
    'en-US': enUS,
    'ar-SA': arSA,
    'es-ES': esES,
    'fr-FR': frFR,
    'ru-RU': ruRU,
  } as const

  const baseEntries = flattenEntries(zhCN as unknown as Record<string, unknown>)
  const baseKeys = baseEntries.map(([k]) => k)
  const baseMap = new Map(baseEntries)

  afterEach(() => {
    setLocale('zh-CN')
  })

  it.each(Object.entries(locales))(
    '%s has identical keys, placeholders, and non-empty strings',
    (_code, msg) => {
      const entries = flattenEntries(msg as unknown as Record<string, unknown>)
      const keys = entries.map(([k]) => k)
      expect(keys).toEqual(baseKeys)

      for (const [k, val] of entries) {
        expect(val.trim().length, `Key "${k}" should not be empty`).toBeGreaterThan(0)
        const expectedVars = extractPlaceholders(baseMap.get(k) ?? '')
        const actualVars = extractPlaceholders(val)
        expect(actualVars, `Key "${k}" placeholder mismatch`).toEqual(expectedVars)
      }
    },
  )

  it('updates lang, dir, and document title in setLocale and normalizes unknown locales', () => {
    expect(normalizeLocale('invalid')).toBe('zh-CN')
    expect(normalizeLocale('fr-FR')).toBe('fr-FR')

    setLocale('ar-SA')
    expect(getLocale()).toBe('ar-SA')
    expect(document.documentElement.getAttribute('lang')).toBe('ar-SA')
    expect(document.documentElement.getAttribute('dir')).toBe('rtl')
    expect(document.title).toBe(arSA.settings.about.appName)

    setLocale('en-US')
    expect(getLocale()).toBe('en-US')
    expect(document.documentElement.getAttribute('lang')).toBe('en-US')
    expect(document.documentElement.getAttribute('dir')).toBe('ltr')
    expect(document.title).toBe(enUS.settings.about.appName)
  })

  it.each([
    ['zh-CN', zhCN],
    ['ar-SA', arSA],
    ['fr-FR', frFR],
    ['ru-RU', ruRU],
    ['es-ES', esES],
  ] as const)(
    '%s avoids untranslated English framework or acronym leaks in settings and android copy',
    (_code, msg) => {
      const forbiddenTokens = [
        'Vue 3',
        'Capacitor',
        'TypeScript',
        'AndroidX',
        'Media3',
        'SQLite',
        'GitHub',
        'SAF',
      ]
      const scopedEntries = flattenEntries({
        settings: msg.settings,
        android: msg.android,
      })

      for (const [key, val] of scopedEntries) {
        for (const token of forbiddenTokens) {
          expect(val, `Key "${key}" should not contain "${token}"`).not.toContain(token)
        }
      }
    },
  )
})
