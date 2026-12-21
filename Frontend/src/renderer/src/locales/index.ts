/**
 * Vue I18n 国际化配置
 * 使用构建时预编译消息，避免 Electron CSP 限制并提升性能
 */
import ar from 'element-plus/es/locale/lang/ar'
import en from 'element-plus/es/locale/lang/en'
import es from 'element-plus/es/locale/lang/es'
import fr from 'element-plus/es/locale/lang/fr'
import ru from 'element-plus/es/locale/lang/ru'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import type { Language } from 'element-plus/es/locale'
import { createI18n } from 'vue-i18n'

// 导入语言包
import arSA from './messages/ar-SA'
import enUS from './messages/en-US'
import esES from './messages/es-ES'
import frFR from './messages/fr-FR'
import ruRU from './messages/ru-RU'
import zhCN from './messages/zh-CN'

// 支持的语言列表
export const supportedLocales = [
  { code: 'zh-CN', name: '简体中文', nativeName: '简体中文' },
  { code: 'en-US', name: 'English', nativeName: 'English' },
  { code: 'ar-SA', name: 'Arabic', nativeName: 'العربية' },
  { code: 'fr-FR', name: 'French', nativeName: 'Français' },
  { code: 'ru-RU', name: 'Russian', nativeName: 'Русский' },
  { code: 'es-ES', name: 'Spanish', nativeName: 'Español' }
] as const

export type LocaleCode = (typeof supportedLocales)[number]['code']
export type MessageSchema = typeof zhCN

export const elementLocales: Record<LocaleCode, Language> = {
  'zh-CN': zhCn,
  'en-US': en,
  'ar-SA': ar,
  'fr-FR': fr,
  'ru-RU': ru,
  'es-ES': es
}

export function isSupportedLocale(locale: string): locale is LocaleCode {
  return supportedLocales.some((item) => item.code === locale)
}

const messages = {
  'zh-CN': zhCN,
  'en-US': enUS,
  'ar-SA': arSA,
  'fr-FR': frFR,
  'ru-RU': ruRU,
  'es-ES': esES
}

const pluralRules = {
  'fr-FR': (choice: number) => (Math.abs(choice) <= 1 ? 0 : 1),
  'ru-RU': (choice: number) => {
    const n = Math.abs(choice) % 100
    const n1 = n % 10
    if (n > 10 && n < 20) return 2
    if (n1 > 1 && n1 < 5) return 1
    if (n1 === 1) return 0
    return 2
  },
  'ar-SA': (choice: number) => {
    const n = Math.abs(choice)
    if (n === 0) return 0
    if (n === 1) return 1
    if (n === 2) return 2
    const mod100 = n % 100
    if (mod100 >= 3 && mod100 <= 10) return 3
    if (mod100 >= 11 && mod100 <= 99) return 4
    return 5
  }
}

const I18N_SINGLETON_KEY = '__GULI_VUE_I18N_INSTANCE__'

function createAppI18n() {
  return createI18n({
    legacy: false,
    locale: 'zh-CN',
    fallbackLocale: 'zh-CN',
    globalInjection: true,
    missingWarn: false,
    fallbackWarn: false,
    messages,
    pluralRules
  })
}

type AppI18n = ReturnType<typeof createAppI18n>

const globalRegistry = globalThis as typeof globalThis & {
  [I18N_SINGLETON_KEY]?: AppI18n
}

// 创建或复用全局 i18n 单例，避免跨别名/HMR 场景产生多个实例导致语言不同步
export const i18n: AppI18n =
  globalRegistry[I18N_SINGLETON_KEY] ?? (globalRegistry[I18N_SINGLETON_KEY] = createAppI18n())

if (globalRegistry[I18N_SINGLETON_KEY] === i18n) {
  for (const [code, pack] of Object.entries(messages)) {
    i18n.global.setLocaleMessage(code, pack)
  }
}

/**
 * 判断指定语言是否为 RTL 书写方向
 */
export function isRtlLocale(locale: string = getLocale()): boolean {
  return locale === 'ar-SA'
}

/**
 * 获取当前 Element Plus 语言包
 */
export function getElementLocale(locale: string = i18n.global.locale.value): Language {
  const safeLocale: LocaleCode = isSupportedLocale(locale) ? locale : 'zh-CN'
  return elementLocales[safeLocale]
}

/**
 * 拆分过场动画展示标题：阿拉伯语连写文字不拆分字符
 */
export function splitDisplayTitle(
  title: string,
  locale: string = i18n.global.locale.value
): string[] {
  if (!title) return []
  if (locale === 'ar-SA' || /[\u0600-\u06FF]/.test(title)) {
    return [title]
  }
  return Array.from(title, (char) => (char === ' ' ? '\u00A0' : char))
}

/**
 * 设置当前语言
 */
export function setLocale(locale: LocaleCode | string) {
  const safeLocale: LocaleCode = isSupportedLocale(locale) ? locale : 'zh-CN'
  i18n.global.locale.value = safeLocale
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('lang', safeLocale)
    document.documentElement.setAttribute('dir', isRtlLocale(safeLocale) ? 'rtl' : 'ltr')
    const metaDescription = document.querySelector('meta[name="description"]')
    if (metaDescription) {
      metaDescription.setAttribute('content', i18n.global.t('settings.about.description'))
    }
  }
}

/**
 * 获取当前语言
 */
export function getLocale(): LocaleCode {
  const current = i18n.global.locale.value
  return isSupportedLocale(current) ? current : 'zh-CN'
}

if (typeof document !== 'undefined' && !document.documentElement.getAttribute('dir')) {
  document.documentElement.setAttribute('dir', isRtlLocale(getLocale()) ? 'rtl' : 'ltr')
}

export default i18n
