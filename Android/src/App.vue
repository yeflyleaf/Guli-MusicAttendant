<template>
  <div class="app-shell">
    <AmbientAuraBackground :class="{ 'occluded-by-player': isOccludedByFullPlayer }" />

    <SplashOverlay
      v-if="showSplash && settingsStore.isLoaded"
      :theme="settingsStore.splashTheme"
      :disabled="isStartup && settingsStore.disableSplashScreen"
      @finished="handleSplashFinished"
    />

    <main
      ref="mainScrollRef"
      class="main-scroll"
      :class="{
        'has-mini-player': Boolean(playerStore.currentSong && !playerStore.showFullPlayer),
        'startup-hidden': showSplash && isStartup && !settingsStore.disableSplashScreen,
        'occluded-by-player': isOccludedByFullPlayer,
      }"
    >
      <router-view v-slot="{ Component }">
        <transition name="view-morph" mode="out-in">
          <keep-alive
            :include="['HomeView', 'LocalMusicView', 'FavoritesView', 'RecentlyPlayedView', 'PlaylistsView']"
            :max="6"
          >
            <component :is="Component" :key="route.fullPath" />
          </keep-alive>
        </transition>
      </router-view>
    </main>

    <MiniPlayerBar
      :class="{ 'startup-hidden': showSplash && isStartup && !settingsStore.disableSplashScreen }"
    />
    <BottomNav
      :class="{
        'startup-hidden': showSplash && isStartup && !settingsStore.disableSplashScreen,
        'occluded-by-player': isOccludedByFullPlayer,
      }"
    />

    <FullPlayerOverlay
      @open-sleep-timer="openSleepTimer()"
      @open-song-actions="handleOpenCurrentActions"
      @open-add-to-playlist="handleOpenCurrentPlaylistAdd"
      @fully-covered-change="isFullPlayerCovered = $event"
    />

    <PlayQueueSheet />

    <SongActionSheet
      :visible="sheets.songActionVisible"
      :song="sheets.songActionTarget"
      :show-remove-from-playlist="sheets.songActionOptions.showRemoveFromPlaylist"
      :show-remove-from-history="sheets.songActionOptions.showRemoveFromHistory"
      :show-hide-from-local="sheets.songActionOptions.showHideFromLocal"
      :show-delete="sheets.songActionOptions.showDelete"
      @close="closeSongActions()"
      @action="handleSongAction"
    />

    <AddToPlaylistSheet
      :visible="sheets.addToPlaylistVisible"
      :song-ids="sheets.addToPlaylistIds"
      :on-added="sheets.addToPlaylistOnAdded"
      @close="closeAddToPlaylist()"
    />

    <EditSongModal
      :visible="sheets.editSongVisible"
      :song="sheets.editSongTarget"
      @close="closeEditSong()"
      @save="handleSaveSongInfo"
    />

    <LyricsEditorModal
      :visible="sheets.lyricsEditorVisible"
      :song="sheets.lyricsEditorTarget"
      @close="closeLyricsEditor()"
    />

    <CreatePlaylistModal
      :visible="sheets.playlistModalVisible"
      :mode="sheets.playlistModalMode"
      :initial-name="sheets.playlistModalName"
      :initial-description="sheets.playlistModalDesc"
      @close="closePlaylistModal()"
      @submit="handlePlaylistSubmit"
    />

    <FolderFilterSheet
      :visible="sheets.folderFilterVisible"
      @close="closeFolderFilter()"
    />

    <SleepTimerSheet
      :visible="sheets.sleepTimerVisible"
      @close="closeSleepTimer()"
    />

    <HomeCustomizeSheet
      :visible="sheets.homeCustomizeVisible"
      @close="closeHomeCustomize()"
    />

    <ConfirmDialog />
    <ToastContainer />
  </div>
</template>

<script setup lang="ts">
import { App } from '@capacitor/app'
import { Capacitor, type PluginListenerHandle } from '@capacitor/core'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import AddToPlaylistSheet from '@/components/Base/AddToPlaylistSheet.vue'
import ConfirmDialog from '@/components/Base/ConfirmDialog.vue'
import CreatePlaylistModal from '@/components/Base/CreatePlaylistModal.vue'
import EditSongModal from '@/components/Base/EditSongModal.vue'
import FolderFilterSheet from '@/components/Base/FolderFilterSheet.vue'
import HomeCustomizeSheet from '@/components/Base/HomeCustomizeSheet.vue'
import LyricsEditorModal from '@/components/Base/LyricsEditorModal.vue'
import SleepTimerSheet from '@/components/Base/SleepTimerSheet.vue'
import SongActionSheet, { type SongActionType } from '@/components/Base/SongActionSheet.vue'
import ToastContainer from '@/components/Base/ToastContainer.vue'
import AmbientAuraBackground from '@/components/Layout/AmbientAuraBackground.vue'
import BottomNav from '@/components/Layout/BottomNav.vue'
import FullPlayerOverlay from '@/components/Layout/FullPlayerOverlay.vue'
import MiniPlayerBar from '@/components/Layout/MiniPlayerBar.vue'
import PlayQueueSheet from '@/components/Layout/PlayQueueSheet.vue'
import SplashOverlay from '@/components/Layout/SplashOverlay.vue'
import { useAudioEngine } from '@/composables/useAudioEngine'
import { useBackButton } from '@/composables/useBackButton'
import { showConfirm } from '@/composables/useConfirm'
import { useDynamicTheme } from '@/composables/useDynamicTheme'
import { triggerLightHaptic } from '@/composables/useHaptics'
import { useMemoryOptimization } from '@/composables/useMemoryOptimization'
import { useOverlaySheets } from '@/composables/useOverlaySheets'
import { usePlaybackGuard } from '@/composables/usePlaybackGuard'
import { bindMainScrollContainer } from '@/composables/useScrollState'
import { showToast } from '@/composables/useToast'
import { isNativeAndroid } from '@/services/bridge'
import { useLibraryStore } from '@/stores/library.store'
import { usePlayerStore } from '@/stores/player.store'
import { useSettingsStore } from '@/stores/settings.store'
import { debounce } from '@/utils/debounce'

const route = useRoute()
const router = useRouter()
const settingsStore = useSettingsStore()
const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const { t } = useI18n()

const { init: initAudioEngine } = useAudioEngine()
useDynamicTheme()
useMemoryOptimization()
const { confirmPlayIfInvalid } = usePlaybackGuard()
const {
  sheets,
  openSongActions,
  closeSongActions,
  openAddToPlaylist,
  closeAddToPlaylist,
  openEditSong,
  closeEditSong,
  openLyricsEditor,
  closeLyricsEditor,
  openSleepTimer,
  closeSleepTimer,
  closeFolderFilter,
  closeHomeCustomize,
  closePlaylistModal,
  closeTopSheet,
} = useOverlaySheets()

useBackButton(closeTopSheet)

const showSplash = ref(true)
const isStartup = ref(true)
const isFullPlayerCovered = ref(false)
const isOccludedByFullPlayer = computed(
  () => isFullPlayerCovered.value && playerStore.showFullPlayer && Boolean(playerStore.currentSong),
)
watch(
  () => playerStore.showFullPlayer,
  (open) => {
    if (!open) {
      isFullPlayerCovered.value = false
    }
  },
)
const mainScrollRef = ref<HTMLElement | null>(null)
const routeScrollPositions = new Map<string, number>()

const removeScrollGuard = router.beforeEach((_to, from) => {
  if (mainScrollRef.value) {
    routeScrollPositions.set(from.fullPath, mainScrollRef.value.scrollTop)
  }
})

watch(
  () => route.fullPath,
  async (path) => {
    await nextTick()
    if (mainScrollRef.value) {
      mainScrollRef.value.scrollTop = routeScrollPositions.get(path) ?? 0
    }
  },
)

const handleSplashFinished = () => {
  showSplash.value = false
  isStartup.value = false
}

const onShowSplash = () => {
  isStartup.value = false
  showSplash.value = true
}

const handleOpenCurrentActions = () => {
  if (!playerStore.currentSong) return
  openSongActions(playerStore.currentSong)
}

const handleOpenCurrentPlaylistAdd = () => {
  if (!playerStore.currentSong) return
  openAddToPlaylist([playerStore.currentSong.id])
}

const handleSongAction = async (type: SongActionType) => {
  const song = sheets.songActionTarget
  const options = sheets.songActionOptions
  closeSongActions()
  if (!song) return

  switch (type) {
    case 'play':
      if (await confirmPlayIfInvalid(song)) {
        await playerStore.play(song)
      }
      break
    case 'playNext':
      await playerStore.insertPlayNext(song)
      showToast(t('player.addedToPlayNext'), 'success')
      break
    case 'addToQueue':
      await playerStore.addToQueue(song)
      showToast(t('player.addedToQueue'), 'success')
      break
    case 'toggleFavorite': {
      const nextFav = await libraryStore.toggleFavorite(song.id)
      if (nextFav !== null) {
        void triggerLightHaptic()
        showToast(
          nextFav ? t('favoriteMusic.addedToFavorites') : t('favoriteMusic.removedFromFavorites'),
          'success',
        )
      } else {
        showToast(t('favoriteMusic.favoriteFailed'), 'error')
      }
      break
    }
    case 'addToPlaylist':
      openAddToPlaylist([song.id])
      break
    case 'editInfo':
      openEditSong(song)
      break
    case 'importLyrics': {
      try {
        const res = await libraryStore.importLyricsForTrack(song.id)
        if (res.lyrics) {
          showToast(t('lyrics.importSuccess'), 'success')
        }
      } catch {
        showToast(t('lyrics.importFailed'), 'error')
      }
      break
    }
    case 'editLyrics':
      openLyricsEditor(song)
      break
    case 'removeFromPlaylist':
      if (options.onRemoveFromPlaylist) {
        await options.onRemoveFromPlaylist(song)
      }
      break
    case 'removeFromHistory':
      if (options.onRemoveFromHistory) {
        await options.onRemoveFromHistory(song)
      }
      break
    case 'hideFromLocal': {
      await libraryStore.hideFromLocal(song.id)
      showToast(t('localMusic.removeSuccess'), 'success')
      break
    }
    case 'delete': {
      const ok = await showConfirm({
        message: t('localMusic.confirmDeleteSingle'),
        type: 'danger',
      })
      if (ok) {
        await libraryStore.deleteMusic(song.id)
        showToast(t('localMusic.deleteSuccess', { count: 1 }), 'success')
      }
      break
    }
  }
}

const handleSaveSongInfo = async (payload: { title: string; artist: string; album: string }) => {
  const song = sheets.editSongTarget
  closeEditSong()
  if (!song) return
  const ok = await libraryStore.updateMusic(song.id, payload)
  if (ok) {
    showToast(t('android.songUpdated'), 'success')
  }
}

const handlePlaylistSubmit = async (payload: { name: string; description: string }) => {
  const submitFn = sheets.playlistModalSubmit
  closePlaylistModal()
  if (submitFn) {
    await submitFn(payload)
  }
}

const saveStatusDebounced = debounce(() => {
  if (settingsStore.rememberPlaybackStatus) {
    playerStore.savePlaybackStatus()
  }
}, 1500)

watch(
  () => [
    playerStore.queue.length,
    playerStore.currentIndex,
    playerStore.playMode,
    playerStore.volume,
    playerStore.isMuted,
  ],
  () => saveStatusDebounced(),
)

let progressInterval: ReturnType<typeof setInterval> | null = null
watch(
  () => playerStore.isPlaying,
  (playing) => {
    if (playing && settingsStore.rememberPlaybackStatus) {
      if (progressInterval) clearInterval(progressInterval)
      progressInterval = setInterval(() => {
        playerStore.savePlaybackStatus()
      }, 15000)
    } else {
      if (progressInterval) {
        clearInterval(progressInterval)
        progressInterval = null
      }
      if (settingsStore.rememberPlaybackStatus && playerStore.currentSong) {
        playerStore.savePlaybackStatus()
      }
    }
  },
)

let appStateHandle: PluginListenerHandle | null = null
let deferredStartupSyncTimer: ReturnType<typeof setTimeout> | null = null
let unbindMainScroll: (() => void) | null = null

const handleBeforeUnload = () => {
  if (settingsStore.rememberPlaybackStatus && playerStore.currentSong) {
    playerStore.savePlaybackStatus()
  }
}

onMounted(async () => {
  unbindMainScroll = bindMainScrollContainer(mainScrollRef.value)
  window.addEventListener('show-splash-screen', onShowSplash)
  window.addEventListener('beforeunload', handleBeforeUnload)

  await Promise.all([
    initAudioEngine(),
    window.__preloadPromise ? window.__preloadPromise.catch(() => undefined) : Promise.resolve(),
  ])

  if (!settingsStore.isLoaded) {
    await settingsStore.loadSettings()
  }
  if (!libraryStore.isLoaded) {
    await libraryStore.loadAll()
  }

  if (settingsStore.rememberPlaybackStatus) {
    await playerStore.restorePlaybackStatus()
  }

  deferredStartupSyncTimer = setTimeout(() => {
    deferredStartupSyncTimer = null
    if (isNativeAndroid() && settingsStore.autoScan && libraryStore.permissionStatus.granted) {
      void libraryStore.syncLibraryIncremental()
    } else if (libraryStore.allMusic.length > 0) {
      void libraryStore.validateTracks()
    }
  }, 350)

  if (Capacitor.isNativePlatform()) {
    appStateHandle = await App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        void libraryStore.syncRecentPlayCounts()
      } else if (settingsStore.rememberPlaybackStatus && playerStore.currentSong) {
        playerStore.savePlaybackStatus()
      }
    })
  }
})

onUnmounted(() => {
  removeScrollGuard()
  if (unbindMainScroll) {
    unbindMainScroll()
    unbindMainScroll = null
  }
  window.removeEventListener('show-splash-screen', onShowSplash)
  window.removeEventListener('beforeunload', handleBeforeUnload)
  if (deferredStartupSyncTimer) {
    clearTimeout(deferredStartupSyncTimer)
    deferredStartupSyncTimer = null
  }
  if (progressInterval) clearInterval(progressInterval)
  if (appStateHandle) void appStateHandle.remove()
})
</script>

<style lang="scss" scoped>
.app-shell {
  position: relative;
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  background: var(--gradient-bg);
  overflow: hidden;
}

.main-scroll {
  position: relative;
  z-index: 1;
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-y: contain;
  isolation: isolate;
  contain: layout style;
  padding: calc(var(--safe-top) + 14px) 16px var(--main-bottom-pad);

  &.has-mini-player {
    padding-bottom: var(--main-bottom-pad-mini);
  }
}

.startup-hidden {
  opacity: 0 !important;
  pointer-events: none !important;
  transition: opacity 0.25s ease;
}

.occluded-by-player {
  visibility: hidden !important;
  pointer-events: none !important;
}
</style>
