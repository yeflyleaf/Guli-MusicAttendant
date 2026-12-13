import { App } from '@capacitor/app'
import { Capacitor, type PluginListenerHandle } from '@capacitor/core'
import { onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { usePlayerStore } from '@/stores/player.store'
import { resolveConfirm, useConfirm } from './useConfirm'
import { showToast } from './useToast'

export function useBackButton(closeTopModal?: () => boolean) {
  const router = useRouter()
  const route = useRoute()
  const playerStore = usePlayerStore()
  const { confirmState } = useConfirm()
  const { t } = useI18n()

  let handle: PluginListenerHandle | null = null
  let lastBackPress = 0

  onMounted(async () => {
    if (!Capacitor.isNativePlatform()) return

    handle = await App.addListener('backButton', ({ canGoBack }) => {
      if (confirmState.visible) {
        resolveConfirm(false)
        return
      }
      if (closeTopModal && closeTopModal()) {
        return
      }
      if (playerStore.showQueue) {
        playerStore.showQueue = false
        return
      }
      if (playerStore.showFullPlayer) {
        playerStore.closeFullPlayer()
        return
      }
      if (route.path !== '/' && canGoBack) {
        router.back()
        return
      }
      if (route.path !== '/') {
        void router.push('/')
        return
      }

      const now = Date.now()
      if (now - lastBackPress < 1800) {
        void App.minimizeApp()
      } else {
        lastBackPress = now
        showToast(t('android.pressBackAgain'), 'info', 1800)
      }
    })
  })

  onUnmounted(() => {
    if (handle) {
      void handle.remove()
    }
  })
}
