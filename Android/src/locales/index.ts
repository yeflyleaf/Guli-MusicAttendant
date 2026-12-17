import { createI18n } from 'vue-i18n'
import arSA from './messages/ar-SA'
import enUS from './messages/en-US'
import esES from './messages/es-ES'
import frFR from './messages/fr-FR'
import ruRU from './messages/ru-RU'
import zhCN from './messages/zh-CN'

export const supportedLocales = [
  { code: 'zh-CN', name: '简体中文', nativeName: '简体中文' },
  { code: 'en-US', name: 'English', nativeName: 'English' },
  { code: 'ar-SA', name: 'Arabic', nativeName: 'العربية' },
  { code: 'fr-FR', name: 'French', nativeName: 'Français' },
  { code: 'ru-RU', name: 'Russian', nativeName: 'Русский' },
  { code: 'es-ES', name: 'Spanish', nativeName: 'Español' },
] as const

export type LocaleCode = (typeof supportedLocales)[number]['code']

const LOCALE_CODES = new Set<string>(supportedLocales.map((l) => l.code))

const LOCALE_PREFIX_MAP: ReadonlyArray<readonly [string, LocaleCode]> = [
  ['zh', 'zh-CN'],
  ['en', 'en-US'],
  ['ar', 'ar-SA'],
  ['fr', 'fr-FR'],
  ['ru', 'ru-RU'],
  ['es', 'es-ES'],
]

export function normalizeLocale(value: unknown): LocaleCode {
  if (typeof value !== 'string') return 'zh-CN'
  const trimmed = value.trim()
  if (!trimmed) return 'zh-CN'
  if (LOCALE_CODES.has(trimmed)) {
    return trimmed as LocaleCode
  }
  const normalized = trimmed.replace(/_/g, '-').toLowerCase()
  for (const [prefix, code] of LOCALE_PREFIX_MAP) {
    if (normalized === prefix || normalized.startsWith(`${prefix}-`)) {
      return code
    }
  }
  return 'zh-CN'
}

export const i18n = createI18n({
  legacy: false,
  locale: 'zh-CN',
  fallbackLocale: 'zh-CN',
  globalInjection: true,
  missingWarn: false,
  fallbackWarn: false,
  messages: {
    'zh-CN': zhCN,
    'en-US': enUS,
    'ar-SA': arSA,
    'fr-FR': frFR,
    'ru-RU': ruRU,
    'es-ES': esES,
  },
})

export function setLocale(locale: LocaleCode | string): void {
  const normalized = normalizeLocale(locale)
  i18n.global.locale.value = normalized
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('lang', normalized)
    document.documentElement.setAttribute('dir', normalized === 'ar-SA' ? 'rtl' : 'ltr')
    const appTitle = i18n.global.t('settings.about.appName')
    if (typeof appTitle === 'string' && appTitle.trim().length > 0) {
      document.title = appTitle
    }
  }
}

export function getLocale(): LocaleCode {
  return normalizeLocale(i18n.global.locale.value)
}

export default i18n
