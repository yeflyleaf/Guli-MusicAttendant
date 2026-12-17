import fs from 'node:fs'
import path from 'node:path'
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

  it('normalizes BCP-47 and underscore locale variants to supported locales', () => {
    expect(normalizeLocale('en')).toBe('en-US')
    expect(normalizeLocale('en-GB')).toBe('en-US')
    expect(normalizeLocale('fr')).toBe('fr-FR')
    expect(normalizeLocale('ar-EG')).toBe('ar-SA')
    expect(normalizeLocale('es-MX')).toBe('es-ES')
    expect(normalizeLocale('ru')).toBe('ru-RU')
    expect(normalizeLocale('zh_CN')).toBe('zh-CN')
    expect(normalizeLocale('zh-Hant')).toBe('zh-CN')
    expect(normalizeLocale('')).toBe('zh-CN')
    expect(normalizeLocale(null)).toBe('zh-CN')
    expect(normalizeLocale('ja-JP')).toBe('zh-CN')
  })

  it('ensures every static $t/t call in src exists in all locale dictionaries', () => {
    const srcDir = path.resolve(process.cwd(), 'src')
    const walkFiles = (dir: string, acc: string[] = []): string[] => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name)
        if (entry.isDirectory()) {
          if (entry.name === '__tests__') continue
          walkFiles(fullPath, acc)
        } else if (
          (entry.name.endsWith('.vue') || entry.name.endsWith('.ts')) &&
          !fullPath.includes(path.join('locales', 'messages'))
        ) {
          acc.push(fullPath)
        }
      }
      return acc
    }

    const usedKeys = new Set<string>()
    const callPattern = /(?:^|[^\w.$])(?:\$t|t)\(\s*(['"`])([a-zA-Z0-9_.-]+)\1/g
    for (const file of walkFiles(srcDir)) {
      const content = fs.readFileSync(file, 'utf8')
      let match: RegExpExecArray | null
      while ((match = callPattern.exec(content)) !== null) {
        const key = match[2]
        if (key && key.includes('.')) {
          usedKeys.add(key)
        }
      }
    }

    expect(usedKeys.size).toBeGreaterThan(0)
    for (const key of usedKeys) {
      expect(baseMap.has(key), `Missing i18n key "${key}" in locale dictionaries`).toBe(true)
    }
  })

  it('keeps distinct terminology for queue vs playlist in Arabic', () => {
    expect(arSA.player.playQueue).not.toBe(arSA.playlist.title)
    expect(arSA.player.addToQueue).not.toBe(arSA.playlist.addToPlaylist)
  })

  it('keeps Android native strings.xml and locales_config.xml complete for all 6 locales', () => {
    const resDir = path.resolve(process.cwd(), 'android', 'app', 'src', 'main', 'res')
    const stringDirs = [
      'values',
      'values-zh-rCN',
      'values-ar',
      'values-es',
      'values-fr',
      'values-ru',
    ]
    const requiredKeys = [
      'app_name',
      'title_activity_main',
      'unknown_title',
      'unknown_artist',
      'unknown_album',
    ]

    for (const dir of stringDirs) {
      const xml = fs.readFileSync(path.join(resDir, dir, 'strings.xml'), 'utf8')
      for (const key of requiredKeys) {
        const match = xml.match(new RegExp(`<string\\s+name="${key}"[^>]*>([^<]+)</string>`))
        expect(match, `Missing <string name="${key}"> in ${dir}/strings.xml`).not.toBeNull()
        expect(match?.[1]?.trim().length ?? 0).toBeGreaterThan(0)
      }
    }

    const localesConfig = fs.readFileSync(path.join(resDir, 'xml', 'locales_config.xml'), 'utf8')
    for (const code of Object.keys(locales)) {
      expect(localesConfig).toContain(`android:name="${code}"`)
    }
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
