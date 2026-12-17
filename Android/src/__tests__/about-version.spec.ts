import fs from 'node:fs'
import path from 'node:path'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import i18n, { setLocale } from '@/locales'
import arSA from '@/locales/messages/ar-SA'
import enUS from '@/locales/messages/en-US'
import zhCN from '@/locales/messages/zh-CN'
import SettingsView from '@/views/SettingsView.vue'

describe('SettingsView about version display', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
    setLocale('zh-CN')
  })

  afterEach(() => {
    setLocale('zh-CN')
  })

  it('keeps package.json, build.gradle versionName, and __APP_VERSION__ aligned to 1.1.0', () => {
    const pkgPath = path.resolve(process.cwd(), 'package.json')
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as { version: string }

    const gradlePath = path.resolve(process.cwd(), 'android', 'app', 'build.gradle')
    const gradleContent = fs.readFileSync(gradlePath, 'utf8')
    const versionNameMatch = gradleContent.match(/versionName\s+"([^"]+)"/)

    expect(pkg.version).toBe('1.1.0')
    expect(versionNameMatch?.[1]).toBe('1.1.0')
    expect(__APP_VERSION__).toBe('1.1.0')
  })

  it('renders v1.1.0 version row only (without header badge) in SettingsView across locales with LTR direction', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const wrapper = mount(SettingsView, {
      global: {
        plugins: [pinia, i18n],
      },
    })

    const badge = wrapper.find('.about-version-badge')
    const versionRowVal = wrapper.find('.meta-val.version-pill')

    expect(badge.exists()).toBe(false)

    expect(versionRowVal.exists()).toBe(true)
    expect(versionRowVal.text()).toBe('v1.1.0')
    expect(versionRowVal.attributes('dir')).toBe('ltr')

    expect(wrapper.text()).toContain(zhCN.settings.about.version)
    expect(wrapper.text()).toContain(zhCN.settings.about.versionDesc)

    setLocale('en-US')
    await nextTick()
    expect(wrapper.text()).toContain(enUS.settings.about.version)
    expect(wrapper.text()).toContain(enUS.settings.about.versionDesc)
    expect(versionRowVal.text()).toBe('v1.1.0')

    setLocale('ar-SA')
    await nextTick()
    expect(wrapper.text()).toContain(arSA.settings.about.version)
    expect(wrapper.text()).toContain(arSA.settings.about.versionDesc)
    expect(versionRowVal.attributes('dir')).toBe('ltr')
    expect(versionRowVal.text()).toBe('v1.1.0')

    wrapper.unmount()
  })
})
