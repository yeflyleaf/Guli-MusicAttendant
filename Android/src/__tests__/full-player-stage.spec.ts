import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import FullPlayerOverlay from '@/components/Layout/FullPlayerOverlay.vue'
import { resetVisualizerDemandsForTest } from '@/composables/useAudioEngine'
import i18n, { setLocale } from '@/locales'
import { audioBridge, musicBridge } from '@/services/bridge'
import { usePlayerStore } from '@/stores/player.store'
import { useSettingsStore } from '@/stores/settings.store'
import type { Music } from '@/types/music'
import { PLAYER_STAGE_OPTIONS } from '@/types/settings'
import SettingsView from '@/views/SettingsView.vue'

function makeTrack(id: number): Music {
  return {
    id,
    title: `Song ${id}`,
    artist: `Artist ${id}`,
    album: 'Album',
    duration: 180,
    file_path: `/music/song_${id}.mp3`,
    content_uri: null,
    folder_path: 'Music',
    file_size: 1024,
    format: 'FLAC',
    bitrate: 960000,
    sample_rate: 44100,
    cover_path: null,
    lyrics_path: null,
    play_count: 0,
    is_favorite: 0,
    last_played_at: null,
    created_at: '2026-01-01 00:00:00',
    updated_at: '2026-01-01 00:00:00',
  }
}

describe('FullPlayerOverlay stage without audio visualizer', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    resetVisualizerDemandsForTest()
    vi.restoreAllMocks()
    setLocale('zh-CN')
    vi.spyOn(musicBridge.plugin, 'getLyricsForTrack').mockResolvedValue({
      lyrics: null,
      source: 'none',
      lyricsPath: null,
      offsetMs: 0,
    })
  })

  it('renders no visualizer canvases and requests no native FFT across all stage morphologies', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const playerStore = usePlayerStore()
    const settingsStore = useSettingsStore()

    playerStore.currentSong = makeTrack(1)
    playerStore.showFullPlayer = true
    playerStore.playerTab = 'artwork'
    playerStore.isPlaying = true
    playerStore.duration = 180
    playerStore.currentTime = 45

    settingsStore.visualizerEnabled = true
    settingsStore.visualizationStyle = 'orbit'

    const visualizerSpy = vi
      .spyOn(audioBridge.plugin, 'setVisualizerEnabled')
      .mockResolvedValue(undefined)

    const wrapper = mount(FullPlayerOverlay, {
      global: {
        plugins: [pinia, i18n],
      },
    })

    for (const visStyle of ['orbit', 'bars'] as const) {
      settingsStore.visualizationStyle = visStyle
      for (const stageStyle of PLAYER_STAGE_OPTIONS) {
        settingsStore.playerStageStyle = stageStyle
        await nextTick()

        expect(wrapper.find('canvas').exists()).toBe(false)
        expect(wrapper.find('.visualizer-canvas').exists()).toBe(false)
        expect(wrapper.find('.visualizer-tap-wrap').exists()).toBe(false)
      }
    }

    expect(visualizerSpy).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('removes vinyl center circle and keeps fixed-height caption/lyric slots to prevent track-switch vertical jitter', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const playerStore = usePlayerStore()
    const settingsStore = useSettingsStore()

    const trackWithMeta = { ...makeTrack(1), cover_path: '/covers/1.jpg', format: 'FLAC', bitrate: 960000 }
    const trackWithoutMeta = { ...makeTrack(2), cover_path: '/covers/2.jpg', format: null, bitrate: null }

    playerStore.currentSong = trackWithMeta
    playerStore.showFullPlayer = true
    playerStore.playerTab = 'artwork'
    settingsStore.playerStageStyle = 'vinyl'

    const wrapper = mount(FullPlayerOverlay, {
      global: {
        plugins: [pinia, i18n],
      },
    })
    await nextTick()

    expect(wrapper.find('.vinyl-label img').exists()).toBe(true)
    expect(wrapper.find('.vinyl-center-pin').exists()).toBe(false)
    expect(wrapper.find('.live-lyric-slot').exists()).toBe(true)
    expect(wrapper.find('.live-lyric-pill').exists()).toBe(false)
    expect(wrapper.find('.caption-tags').exists()).toBe(true)
    expect(wrapper.find('.caption-tags').classes()).not.toContain('is-empty')

    // Switch to track without format metadata: caption-tags & live-lyric-slot remain in DOM flow
    playerStore.currentSong = trackWithoutMeta
    await nextTick()

    expect(wrapper.find('.live-lyric-slot').exists()).toBe(true)
    expect(wrapper.find('.caption-tags').exists()).toBe(true)
    expect(wrapper.find('.caption-tags').classes()).toContain('is-empty')

    wrapper.unmount()
  })

  it('removes visualizer style selector from SettingsView while keeping toggle and frame rate options', () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const settingsStore = useSettingsStore()
    settingsStore.visualizerEnabled = true

    const wrapper = mount(SettingsView, {
      global: {
        plugins: [pinia, i18n],
      },
    })

    const buttonTexts = wrapper.findAll('button').map((btn) => btn.text())
    expect(buttonTexts).not.toContain('柱状图')
    expect(buttonTexts).not.toContain('环形光环')
    expect(buttonTexts).not.toContain('山脉曲线')

    expect(wrapper.find('.fps-segmented').exists()).toBe(true)
    expect(wrapper.findAll('.fps-segmented button[role="radio"]')).toHaveLength(3)
    expect(wrapper.text()).toContain('启用可视化')

    wrapper.unmount()
  })

  it('emits fullyCoveredChange around enter/leave lifecycle and promotes spinning vinyl platter', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const playerStore = usePlayerStore()
    const settingsStore = useSettingsStore()

    playerStore.currentSong = { ...makeTrack(1), cover_path: '/covers/1.jpg' }
    playerStore.showFullPlayer = true
    playerStore.playerTab = 'artwork'
    playerStore.isPlaying = true
    settingsStore.playerStageStyle = 'vinyl'

    const wrapper = mount(FullPlayerOverlay, {
      global: {
        plugins: [pinia, i18n],
      },
    })
    await nextTick()

    expect(wrapper.find('.vinyl-platter').classes()).toContain('spinning')
    expect(wrapper.find('.blurred-cover-bg').exists()).toBe(true)

    const transitionComp = wrapper.findComponent({ name: 'Transition' })
    expect(transitionComp.exists()).toBe(true)
    transitionComp.vm.$emit('after-enter')
    await nextTick()
    expect(wrapper.emitted('fullyCoveredChange')?.at(-1)).toEqual([true])

    playerStore.showFullPlayer = false
    await nextTick()
    expect(wrapper.emitted('fullyCoveredChange')?.at(-1)).toEqual([false])

    wrapper.unmount()
  })
})
