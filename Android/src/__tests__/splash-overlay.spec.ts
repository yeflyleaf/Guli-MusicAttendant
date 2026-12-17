import { readFileSync } from 'node:fs'
import path from 'node:path'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SplashOverlay from '@/components/Layout/SplashOverlay.vue'
import i18n, { setLocale } from '@/locales'
import { useSettingsStore } from '@/stores/settings.store'
import type { SplashTheme } from '@/types/settings'

const CHILD_SPLASH_STUBS = {
  DefaultNebulaSplash: { name: 'DefaultNebulaSplash', template: '<div class="stub-cosmic" />' },
  EmeraldSanctuarySplash: { name: 'EmeraldSanctuarySplash', template: '<div class="stub-emerald" />' },
  SiliconOrderSplash: { name: 'SiliconOrderSplash', template: '<div class="stub-silicon" />' },
  EtherealGeometrySplash: { name: 'EtherealGeometrySplash', template: '<div class="stub-ethereal" />' },
}

const EXPECTED_SPLASH_RGB: Record<SplashTheme, { cssRgb: string; hex: string; isLight: boolean }> = {
  cosmic: { cssRgb: 'rgb(6, 10, 24)', hex: '#060a18', isLight: false },
  emerald: { cssRgb: 'rgb(15, 32, 21)', hex: '#0f2015', isLight: false },
  silicon: { cssRgb: 'rgb(10, 10, 10)', hex: '#0a0a0a', isLight: false },
  ethereal: { cssRgb: 'rgb(245, 247, 250)', hex: '#f5f7fa', isLight: true },
}

describe('SplashOverlay fullscreen surface & safe-area config', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    setLocale('zh-CN')
    document.documentElement.className = ''
    document.documentElement.style.backgroundColor = ''
    document.body.style.backgroundColor = ''

    let metaTheme = document.querySelector('meta[name="theme-color"]')
    if (!metaTheme) {
      metaTheme = document.createElement('meta')
      metaTheme.setAttribute('name', 'theme-color')
      document.head.appendChild(metaTheme)
    }
    metaTheme.setAttribute('content', '#000000')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('applies each splash surface color onto .splash-overlay, html/body, and theme-color', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const settingsStore = useSettingsStore()
    settingsStore.theme = 'light'

    const wrapper = mount(SplashOverlay, {
      props: { theme: 'cosmic' },
      global: {
        plugins: [pinia, i18n],
        stubs: CHILD_SPLASH_STUBS,
      },
    })

    for (const theme of ['cosmic', 'emerald', 'silicon', 'ethereal'] as const) {
      await wrapper.setProps({ theme })
      await nextTick()

      const expected = EXPECTED_SPLASH_RGB[theme]
      const overlay = wrapper.find('.splash-overlay')
      expect((overlay.element as HTMLElement).style.backgroundColor).toBe(expected.cssRgb)
      expect(overlay.classes().includes('light-surface')).toBe(expected.isLight)
      expect(document.documentElement.style.backgroundColor).toBe(expected.cssRgb)
      expect(document.body.style.backgroundColor).toBe(expected.cssRgb)
      expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(
        expected.hex,
      )
    }

    wrapper.unmount()
  })

  it('restores configured theme surface via settingsStore.applyTheme when skipped', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const settingsStore = useSettingsStore()
    settingsStore.theme = 'light'
    const applyThemeSpy = vi.spyOn(settingsStore, 'applyTheme')

    const wrapper = mount(SplashOverlay, {
      props: { theme: 'cosmic' },
      global: {
        plugins: [pinia, i18n],
        stubs: CHILD_SPLASH_STUBS,
      },
    })

    expect(document.documentElement.style.backgroundColor).toBe('rgb(6, 10, 24)')

    await wrapper.find('.skip-splash-btn').trigger('click')
    expect(wrapper.emitted('finished')).toHaveLength(1)
    expect(applyThemeSpy).toHaveBeenCalledTimes(1)

    wrapper.unmount()
  })

  it('configures SystemBars insetsHandling=disable and injected safe-area CSS fallbacks', () => {
    const capacitorConfigSrc = readFileSync(
      path.resolve(process.cwd(), 'capacitor.config.ts'),
      'utf8',
    )
    expect(capacitorConfigSrc).toContain('overlaysWebView: true')
    expect(capacitorConfigSrc).toContain("insetsHandling: 'disable'")
    expect(capacitorConfigSrc).toContain("style: 'DARK'")

    const themesScssSrc = readFileSync(
      path.resolve(process.cwd(), 'src', 'assets', 'styles', 'themes.scss'),
      'utf8',
    )
    expect(themesScssSrc).toContain(
      '--safe-top: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));',
    )
    expect(themesScssSrc).toContain(
      '--safe-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));',
    )

    const splashOverlaySrc = readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'Layout', 'SplashOverlay.vue'),
      'utf8',
    )
    expect(splashOverlaySrc).toContain('bottom: calc(28px + var(--safe-bottom));')
    expect(splashOverlaySrc).not.toContain('env(safe-area-inset-bottom')
  })
})
