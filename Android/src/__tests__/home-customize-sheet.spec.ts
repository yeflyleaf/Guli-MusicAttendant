import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import Sortable from 'sortablejs'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import HomeCustomizeSheet from '@/components/Base/HomeCustomizeSheet.vue'
import i18n, { setLocale } from '@/locales'
import { useSettingsStore } from '@/stores/settings.store'

describe('HomeCustomizeSheet zero-flash rendering and deferred Sortable setup', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    setLocale('zh-CN')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('uses isolated sheet-scrim/sheet-panel layers without glass-elevated and defers Sortable.create until after-enter', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const settingsStore = useSettingsStore()

    const destroySpy = vi.fn()
    const createSpy = vi
      .spyOn(Sortable, 'create')
      .mockImplementation(() => ({ destroy: destroySpy }) as unknown as Sortable)
    const setLayoutSpy = vi.spyOn(settingsStore, 'setHomeLayout').mockResolvedValue(undefined)

    const wrapper = mount(HomeCustomizeSheet, {
      props: { visible: false },
      global: {
        plugins: [pinia, i18n],
      },
    })

    await wrapper.setProps({ visible: true })
    await nextTick()

    expect(wrapper.find('.sheet-backdrop').exists()).toBe(true)
    expect(wrapper.find('.sheet-scrim').exists()).toBe(true)
    expect(wrapper.find('.sheet-panel').exists()).toBe(true)
    expect(wrapper.find('.sheet-panel').classes()).not.toContain('glass-elevated')
    expect(createSpy).not.toHaveBeenCalled()

    const transitionComp = wrapper.findComponent({ name: 'Transition' })
    expect(transitionComp.exists()).toBe(true)
    transitionComp.vm.$emit('after-enter')
    await nextTick()

    expect(createSpy).toHaveBeenCalledTimes(1)

    const firstToggle = wrapper.find('.switch-input')
    await firstToggle.setValue(false)
    await firstToggle.trigger('change')
    expect(setLayoutSpy).toHaveBeenCalled()

    await wrapper.find('.sheet-scrim').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)

    await wrapper.setProps({ visible: false })
    await nextTick()
    expect(destroySpy).toHaveBeenCalledTimes(1)

    wrapper.unmount()
  })
})
