<template>
  <el-config-provider :locale="elementLocale">
    <!-- 星际巡航动态背景 -->
    <InterstellarCruiseBackground v-if="showInterstellarBackground" />

  <!-- 暗夜哥特动态背景 -->
  <GothicSanctuaryBackground v-if="showGothicBackground" />

  <!-- 剪纸戏梦动态背景 -->
  <PapercutTheatreBackground v-if="showPapercutBackground" />

  <!-- 量子泡沫动态背景 -->
  <QuantumFoamBackground v-if="showQuantumBackground" />

  <!-- 糖果乐园动态背景 -->
  <SugarLandBackground v-if="showSugarLandBackground" />

  <!-- 废土余晖动态背景 -->
  <WastelandAfterglowBackground v-if="showWastelandBackground" />

  <!-- 启动屏幕 - 等待设置加载完成后再渲染，避免使用默认主题值导致闪烁 -->
  <SplashScreen
    v-if="showSplash && settingsStore.isLoaded && settingsStore.splashTheme === 'cosmic'"
    :disabled="isStartup && settingsStore.disableSplashScreen"
    @finished="handleSplashFinish"
  />
  <EmeraldSanctuarySplash
    v-if="showSplash && settingsStore.isLoaded && settingsStore.splashTheme === 'emerald'"
    :disabled="isStartup && settingsStore.disableSplashScreen"
    @finished="handleSplashFinish"
  />
  <MoltenForgeSplash
    v-if="showSplash && settingsStore.isLoaded && settingsStore.splashTheme === 'molten'"
    :disabled="isStartup && settingsStore.disableSplashScreen"
    @finished="handleSplashFinish"
  />
  <BioluminescentAbyssSplash
    v-if="showSplash && settingsStore.isLoaded && settingsStore.splashTheme === 'abyss'"
    :disabled="isStartup && settingsStore.disableSplashScreen"
    @finished="handleSplashFinish"
  />
  <BrassEraSplash
    v-if="showSplash && settingsStore.isLoaded && settingsStore.splashTheme === 'brass'"
    :disabled="isStartup && settingsStore.disableSplashScreen"
    @finished="handleSplashFinish"
  />
  <SubzeroPrismSplash
    v-if="showSplash && settingsStore.isLoaded && settingsStore.splashTheme === 'prism'"
    :disabled="isStartup && settingsStore.disableSplashScreen"
    @finished="handleSplashFinish"
  />
  <SanctumOfTruthSplash
    v-if="showSplash && settingsStore.isLoaded && settingsStore.splashTheme === 'sanctum'"
    :disabled="isStartup && settingsStore.disableSplashScreen"
    @finished="handleSplashFinish"
  />
  <SiliconOrderSplash
    v-if="showSplash && settingsStore.isLoaded && settingsStore.splashTheme === 'silicon'"
    :disabled="isStartup && settingsStore.disableSplashScreen"
    @finished="handleSplashFinish"
  />
  <EtherealGeometrySplash
    v-if="showSplash && settingsStore.isLoaded && settingsStore.splashTheme === 'ethereal'"
    :disabled="isStartup && settingsStore.disableSplashScreen"
    @finished="handleSplashFinish"
  />
  <CyberCityscapeSplash
    v-if="showSplash && settingsStore.isLoaded && settingsStore.splashTheme === 'cyber'"
    :disabled="isStartup && settingsStore.disableSplashScreen"
    @finished="handleSplashFinish"
  />
  <ZenCherryBlossomSplash
    v-if="showSplash && settingsStore.isLoaded && settingsStore.splashTheme === 'sakura'"
    :disabled="isStartup && settingsStore.disableSplashScreen"
    @finished="handleSplashFinish"
  />
  <ChronosRiftSplash
    v-if="showSplash && settingsStore.isLoaded && settingsStore.splashTheme === 'chronos'"
    :disabled="isStartup && settingsStore.disableSplashScreen"
    @finished="handleSplashFinish"
  />

  <!-- 迷你播放器模式 -->
  <MiniPlayer v-if="isMiniPlayerMode && !showSplash" />

  <!-- 完整播放器模式 -->
  <div
    v-show="!isMiniPlayerMode"
    class="app-container"
    :class="[`dock-${settingsStore.dockStyle}`, `nav-${settingsStore.navLayout}`]"
    :style="{ opacity: isStartup ? 0 : 1 }"
  >
    <!-- Studio 流体光影氛围背景 -->
    <AmbientAuraBackground v-if="showAmbientAura" />

    <!-- 自定义标题栏 -->
    <Header />

    <!-- 主内容区域 -->
    <div class="app-main">
      <!-- 左侧悬浮导航栏（当用户选择 rail 布局时显示） -->
      <FloatingNavRail v-if="settingsStore.navLayout === 'rail'" />

      <!-- 左下角弧形罗盘导航（当用户选择 arc 布局时显示） -->
      <RadialArcNav v-if="settingsStore.navLayout === 'arc'" />

      <!-- 页面内容 -->
      <main class="app-content" :class="{ 'queue-visible': playerStore.showQueue }">
        <router-view v-slot="{ Component }">
          <keep-alive :include="['LocalMusic', 'Favorites', 'RecentlyPlayed', 'Playlists', 'PlaylistDetail']" :max="10">
            <component :is="Component" :key="route.fullPath" />
          </keep-alive>
        </router-view>
      </main>

      <!-- 播放队列抽屉 -->
      <PlayQueue />
    </div>

    <!-- 底部播放控制栏 / 星轨唱盘悬浮岛 -->
    <OrbitalPlayer v-if="settingsStore.dockStyle === 'orbital'" />
    <FooterPlayer v-else />

    <!-- 歌词全屏覆盖层 -->
    <transition name="slide-up">
      <div v-if="playerStore.showLyrics" class="lyrics-overlay">
        <AmbientAuraBackground v-if="showAmbientAura" :embedded="true" />
        <InterstellarCruiseBackground v-if="settingsStore.theme === 'interstellar'" :embedded="true" />
        <GothicSanctuaryBackground v-if="settingsStore.theme === 'gothic'" :embedded="true" />
        <PapercutTheatreBackground v-if="settingsStore.theme === 'papercut'" :embedded="true" />
        <QuantumFoamBackground v-if="settingsStore.theme === 'quantum'" :embedded="true" />
        <SugarLandBackground v-if="settingsStore.theme === 'sugarland'" :embedded="true" />
        <WastelandAfterglowBackground v-if="settingsStore.theme === 'wasteland'" :embedded="true" />

        <Lyrics />
      </div>
    </transition>
  </div>
  </el-config-provider>
</template>

<script setup lang="ts">
import BioluminescentAbyssSplash from '@/components/Layout/BioluminescentAbyssSplash.vue'
import BrassEraSplash from '@/components/Layout/BrassEraSplash.vue'
import ChronosRiftSplash from '@/components/Layout/ChronosRiftSplash.vue'
import CyberCityscapeSplash from '@/components/Layout/CyberCityscapeSplash.vue'
import EmeraldSanctuarySplash from '@/components/Layout/EmeraldSanctuarySplash.vue'
import EtherealGeometrySplash from '@/components/Layout/EtherealGeometrySplash.vue'
import FloatingNavRail from '@/components/Layout/FloatingNavRail.vue'
import FooterPlayer from '@/components/Layout/FooterPlayer.vue'
import Header from '@/components/Layout/Header.vue'
import MiniPlayer from '@/components/Layout/MiniPlayer.vue'
import MoltenForgeSplash from '@/components/Layout/MoltenForgeSplash.vue'
import OrbitalPlayer from '@/components/Layout/OrbitalPlayer.vue'
import PlayQueue from '@/components/Layout/PlayQueue.vue'
import RadialArcNav from '@/components/Layout/RadialArcNav.vue'
import SanctumOfTruthSplash from '@/components/Layout/SanctumOfTruthSplash.vue'
import SiliconOrderSplash from '@/components/Layout/SiliconOrderSplash.vue'
import SplashScreen from '@/components/Layout/SplashScreen.vue'
import SubzeroPrismSplash from '@/components/Layout/SubzeroPrismSplash.vue'
import ZenCherryBlossomSplash from '@/components/Layout/ZenCherryBlossomSplash.vue'
import AmbientAuraBackground from '@/components/Theme/AmbientAuraBackground.vue'
import GothicSanctuaryBackground from '@/components/Theme/GothicSanctuaryBackground.vue'
import InterstellarCruiseBackground from '@/components/Theme/InterstellarCruiseBackground.vue'
import PapercutTheatreBackground from '@/components/Theme/PapercutTheatreBackground.vue'
import QuantumFoamBackground from '@/components/Theme/QuantumFoamBackground.vue'
import SugarLandBackground from '@/components/Theme/SugarLandBackground.vue'
import WastelandAfterglowBackground from '@/components/Theme/WastelandAfterglowBackground.vue'
import { useAudio } from '@/hooks/useAudio'
import { showConfirm } from '@/hooks/useConfirm'
import { useDynamicTheme } from '@/hooks/useDynamicTheme'
import { useShortcuts } from '@/hooks/useIpc'
import { useKeyboardControls } from '@/hooks/useKeyboardControls'
import { useMemoryOptimization } from '@/hooks/useMemoryOptimization'
import { useLibraryStore } from '@/store/library.store'
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import type { Music } from '@/types/music'
import { debounce } from '@/utils/debounce'
import Lyrics from '@/views/Lyrics.vue'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { getElementLocale } from './locales'
import { updateDocumentTitle } from './router'

const route = useRoute()
const playerStore = usePlayerStore()
const settingsStore = useSettingsStore()
const libraryStore = useLibraryStore()
const { t, locale } = useI18n()
const elementLocale = computed(() => getElementLocale(locale.value))

watch(
  () => locale.value,
  () => {
    updateDocumentTitle(route)
  },
  { immediate: true }
)

// 全局初始化音频系统（确保无论完整模式还是迷你模式，音频控制都能正常工作）
useAudio(true)

// 动态封面取色引擎（Studio dark / light 主题生效）
useDynamicTheme()

// 初始化内存优化系统（仅在窗口最小化或隐藏到托盘时启用）
useMemoryOptimization()

// 启动屏幕控制
const showSplash = ref(true)
const isStartup = ref(true)

// 迷你播放器模式
const isMiniPlayerMode = ref(false)

// Studio 流体光影背景显示控制
const showAmbientAura = computed(() => {
  return (
    settingsStore.isLoaded &&
    (settingsStore.theme === 'dark' || settingsStore.theme === 'light') &&
    settingsStore.ambientBackground &&
    !showSplash.value
  )
})

// 动态场景背景显示控制
const showInterstellarBackground = computed(() => {
  return settingsStore.isLoaded && settingsStore.theme === 'interstellar' && !showSplash.value
})

const showGothicBackground = computed(() => {
  return settingsStore.isLoaded && settingsStore.theme === 'gothic' && !showSplash.value
})

const showPapercutBackground = computed(() => {
  return settingsStore.isLoaded && settingsStore.theme === 'papercut' && !showSplash.value
})

const showQuantumBackground = computed(() => {
  return settingsStore.isLoaded && settingsStore.theme === 'quantum' && !showSplash.value
})

const showSugarLandBackground = computed(() => {
  return settingsStore.isLoaded && settingsStore.theme === 'sugarland' && !showSplash.value
})

const showWastelandBackground = computed(() => {
  return settingsStore.isLoaded && settingsStore.theme === 'wasteland' && !showSplash.value
})

const handleSplashFinish = () => {
  showSplash.value = false
  isStartup.value = false
}

// 监听主题变化：如果是从动态主题切走，立即触发深度清理释放显存和内存
watch(
  () => settingsStore.theme,
  async (newTheme, oldTheme) => {
    console.log('[App] Theme transition:', oldTheme, '=>', newTheme)

    const dynamicThemes = [
      'interstellar',
      'gothic',
      'papercut',
      'quantum',
      'sugarland',
      'wasteland'
    ]

    if (oldTheme && dynamicThemes.includes(oldTheme) && !dynamicThemes.includes(newTheme)) {
      console.log('[App] Abandoning dynamic theme - triggering proactive memory cleanup...')
      await nextTick()
      window.dispatchEvent(new CustomEvent('memory-optimization:theme-cleanup'))
    }
  },
  { immediate: false }
)

// 监听设置加载完成，然后通知主进程显示窗口
watch(
  () => settingsStore.isLoaded,
  async (isLoaded) => {
    if (isLoaded) {
      console.log(
        '[App] Settings loaded, theme:',
        settingsStore.theme,
        'splashTheme:',
        settingsStore.splashTheme,
        'disableSplash:',
        settingsStore.disableSplashScreen
      )

      await nextTick()

      setTimeout(() => {
        const electron = window.electron
        if (electron?.window?.show) {
          electron.window.show()
        }
        console.log('[App] Window shown')
      }, 100)

      if (settingsStore.disableSplashScreen) {
        console.log('[App] Splash disabled, showing main content immediately')
        handleSplashFinish()
        return
      }

      setTimeout(() => {
        if (isStartup.value) {
          console.warn('[App] Splash screen timeout, forcing main content display')
          handleSplashFinish()
        }
      }, 6000)
    }
  },
  { immediate: true }
)

const handleShowSplashScreen = () => {
  showSplash.value = true
}

// 处理音乐路径验证失败事件
const handleMusicPathValidationFailed = async (event: Event) => {
  const customEvent = event as CustomEvent<{
    song: Music
    fileExists?: boolean
    musicFolders?: string[]
  }>
  const { song, fileExists, musicFolders } = customEvent.detail

  let message = `<div style="line-height: 1.8;">`
  message += `<p style="margin: 0 0 12px 0;">${t('player.pathValidationFailed', { title: song.title })}</p>`
  message += `<p style="margin: 0 0 12px 0; word-break: break-all;">${t('player.filePath', { path: song.file_path })}</p>`
  message += `<p style="margin: 0 0 12px 0;">${t('player.notInMusicFolder')}</p>`

  if (musicFolders && musicFolders.length > 0) {
    message += `<p style="margin: 0 0 8px 0;">${t('player.currentMusicFolders')}</p>`
    message += `<ul style="margin: 0 0 12px 0; padding-left: 20px;">`
    musicFolders.forEach(folder => {
      message += `<li style="word-break: break-all;">${folder}</li>`
    })
    message += `</ul>`
  } else {
    message += `<p style="margin: 0 0 12px 0; color: #e6a23c; font-weight: bold;">${t('player.noMusicFolders')}</p>`
  }

  if (fileExists) {
    message += `<p style="margin: 12px 0 0 0; color: #f56c6c; font-weight: bold;">${t('player.fileExistsButNotInFolder')}</p>`
  } else {
    message += `<p style="margin: 12px 0 0 0; color: #f56c6c; font-weight: bold;">${t('player.fileNotFound')}</p>`
  }

  message += `</div>`

  try {
    const confirmed = await showConfirm({
      message,
      title: t('player.pathValidationTitle'),
      type: 'warning',
      confirmText: t('player.removeFromList'),
      cancelText: t('common.cancel')
    })

    if (confirmed) {
      await libraryStore.deleteMusic(song.id)
      console.log(`[App] Song "${song.title}" removed from library`)
    } else {
      console.log(`[App] User cancelled removing song "${song.title}"`)
    }
  } catch (error) {
    console.error('[App] Error handling music path validation:', error)
  }
}

const handleMiniPlayerModeChange = (isMini: boolean) => {
  isMiniPlayerMode.value = isMini
  console.log('[App] Mini player mode:', isMini)
}

const handleEnterLowMemory = () => {
  console.log('[App] Entering low memory mode - clearing store data...')
  libraryStore.enterLowMemoryMode()
  playerStore.enterLowMemoryMode()
}

const handleExitLowMemory = () => {
  console.log('[App] Exiting low memory mode - restoring store data...')
  libraryStore.exitLowMemoryMode()
  playerStore.exitLowMemoryMode()
}

onMounted(() => {
  const handler = handleMusicPathValidationFailed as unknown as (event: Event) => void
  window.addEventListener('music-path-validation-failed', handler)
  window.addEventListener('show-splash-screen', handleShowSplashScreen)
  window.electron?.on('window:miniPlayerMode', handleMiniPlayerModeChange as (...args: unknown[]) => void)
  window.addEventListener('memory-optimization:enter-low-memory', handleEnterLowMemory)
  window.addEventListener('memory-optimization:exit-low-memory', handleExitLowMemory)
})

onUnmounted(() => {
  const handler = handleMusicPathValidationFailed as unknown as (event: Event) => void
  window.removeEventListener('music-path-validation-failed', handler)
  window.removeEventListener('show-splash-screen', handleShowSplashScreen)
  window.removeEventListener('memory-optimization:enter-low-memory', handleEnterLowMemory)
  window.removeEventListener('memory-optimization:exit-low-memory', handleExitLowMemory)
})

useShortcuts()
useKeyboardControls()

onMounted(async () => {
  const preloadPromise = (window as Window & { __preloadPromise?: Promise<void> }).__preloadPromise
  if (preloadPromise) {
    await preloadPromise
  }

  if (settingsStore.rememberPlaybackStatus) {
    console.log('[App] Restoring playback status...')
    await playerStore.restorePlaybackStatus()
  }
})

const saveQueueDebounced = debounce(() => {
  if (settingsStore.rememberPlaybackStatus) {
    playerStore.saveQueueSnapshot()
  }
}, 1500)

const saveProgressDebounced = debounce(() => {
  if (settingsStore.rememberPlaybackStatus) {
    playerStore.saveProgressSnapshot()
  }
}, 800)

watch(() => playerStore.queueVersion, () => saveQueueDebounced())
watch(
  [
    () => playerStore.currentIndex,
    () => playerStore.playMode,
    () => playerStore.volume,
    () => playerStore.isMuted
  ],
  () => saveProgressDebounced()
)

let progressSaveInterval: number | null = null
watch(
  () => playerStore.isPlaying,
  (isPlaying) => {
    if (isPlaying && settingsStore.rememberPlaybackStatus) {
      if (progressSaveInterval) clearInterval(progressSaveInterval)
      progressSaveInterval = window.setInterval(() => {
        playerStore.saveProgressSnapshot()
      }, 30000)
    } else if (progressSaveInterval) {
      clearInterval(progressSaveInterval)
      progressSaveInterval = null
      if (settingsStore.rememberPlaybackStatus && playerStore.currentSong) {
        playerStore.saveProgressSnapshot()
      }
    }
  }
)

watch(
  [() => playerStore.isPlaying, () => playerStore.currentSong],
  ([isPlaying, currentSong]) => {
    window.electron?.tray?.updateStatus({
      isPlaying,
      title: currentSong?.title || '',
      artist: currentSong?.artist || ''
    })
  },
  { immediate: true }
)

window.addEventListener('beforeunload', () => {
  if (settingsStore.rememberPlaybackStatus && playerStore.currentSong) {
    console.log('[App] Saving playback status before unload...')
    playerStore.savePlaybackStatus()
  }
})
</script>

<style lang="scss">
#app {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: transparent;
}

.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  position: relative;
  background: var(--bg-primary);
  transition: opacity 0.5s ease, background-color 0.6s ease, color 0.4s ease;

  &.dock-floating {
    .app-content {
      padding-bottom: 118px;

      &.queue-visible {
        margin-right: 356px;
      }
    }
  }

  &.dock-orbital {
    .app-content {
      padding-bottom: 56px;

      &.queue-visible {
        margin-right: 356px;
      }
    }
  }

  &.nav-arc {
    .app-content {
      padding-left: 88px;
    }
  }
}

.app-main {
  display: flex;
  flex: 1;
  overflow: hidden;
  position: relative;
  z-index: 1;
}

.app-content {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: $spacing-lg $spacing-xl;
  background: linear-gradient(180deg, rgba(var(--bg-primary-rgb), 0.24) 0%, transparent 52%);
  transition: margin-right 0.3s cubic-bezier(0.22, 1, 0.36, 1);

  &.queue-visible {
    margin-right: 320px;
  }
}

.lyrics-overlay {
  position: absolute;
  top: $header-height;
  left: 0;
  width: 100%;
  height: calc(100% - #{$header-height});
  z-index: 1010;
  background: var(--bg-primary);
  transition: background-color 0.6s ease;
  overflow: hidden;

  .lyrics-interstellar-bg {
    position: absolute;
    inset: 0;
    z-index: 0;
  }

  :deep(.lyrics-container) {
    position: relative;
    z-index: 1;
  }
}

html.interstellar .lyrics-overlay {
  background: #090a0f;
}

html.gothic .lyrics-overlay {
  background: #050505;
}

html.papercut .lyrics-overlay {
  background: #1a1c29;
}

html.quantum .lyrics-overlay {
  background: #020c1b;
}

html.sugarland .lyrics-overlay {
  background: #fff0f5;
}

html.wasteland .lyrics-overlay {
  background: #120b0b;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(36px);
  opacity: 0;
}
</style>
