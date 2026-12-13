import type { PluginListenerHandle } from '@capacitor/core'
import { onUnmounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { audioBridge } from '@/services/bridge'
import { usePlayerStore } from '@/stores/player.store'
import { useSettingsStore } from '@/stores/settings.store'
import { showToast } from './useToast'

let engineInitialized = false
const listenerHandles: PluginListenerHandle[] = []

export const latestVisualizerFrame = {
  frequency: [] as number[],
  waveform: [] as number[],
  updatedAt: 0,
}

export function useAudioEngine() {
  const playerStore = usePlayerStore()
  const settingsStore = useSettingsStore()
  const { t } = useI18n()

  const init = async () => {
    if (engineInitialized) return
    engineInitialized = true

    const plugin = audioBridge.plugin

    listenerHandles.push(
      await plugin.addListener('playbackStateChanged', (payload) => {
        playerStore._onNativePlaybackState(payload)
      }),
    )

    listenerHandles.push(
      await plugin.addListener('trackChanged', (payload) => {
        playerStore._onNativeTrackChanged(payload)
      }),
    )

    listenerHandles.push(
      await plugin.addListener('positionUpdate', (payload) => {
        playerStore._onNativePositionUpdate(payload)
      }),
    )

    listenerHandles.push(
      await plugin.addListener('queueEnded', () => {
        playerStore._onNativeQueueEnded()
      }),
    )

    listenerHandles.push(
      await plugin.addListener('visualizerData', (payload) => {
        latestVisualizerFrame.frequency = payload.frequency
        latestVisualizerFrame.waveform = payload.waveform
        latestVisualizerFrame.updatedAt = Date.now()
      }),
    )

    listenerHandles.push(
      await plugin.addListener('sleepTimerTick', (payload) => {
        playerStore._onNativeSleepTimerTick(payload)
      }),
    )

    listenerHandles.push(
      await plugin.addListener('audioError', (payload) => {
        showToast(payload.message || t('player.playbackError'), 'error')
      }),
    )

    watch(
      () => settingsStore.gaplessPlayback,
      (enabled) => {
        void plugin.setGaplessPlayback({ enabled })
      },
      { immediate: true },
    )

    const initial = await plugin.getPlaybackState().catch(() => null)
    if (initial && initial.currentTrackId !== null) {
      playerStore._onNativePlaybackState(initial)
    }
  }

  onUnmounted(() => {
    // Keep singleton listeners active for lifetime of root App
  })

  return {
    init,
  }
}
