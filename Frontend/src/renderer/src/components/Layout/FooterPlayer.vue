<template>
  <footer
    ref="footerRef"
    class="footer-player craft-surface"
    :class="`dock-${settingsStore.dockStyle}`"
  >
    <!-- 动态主题感知可视化 Canvas -->
    <canvas
      v-show="playerStore.isPlaying && settingsStore.visualizerEnabled && !isLowMemoryMode"
      ref="canvasRef"
      class="visualizer-canvas"
    ></canvas>

    <!-- 左侧：旋转黑胶封面 + 歌曲信息 -->
    <div class="player-left">
      <div v-if="playerStore.currentSong" class="song-info">
        <div class="vinyl-thumb" :class="{ spinning: playerStore.isPlaying }" @click="toggleLyrics">
          <div class="vinyl-groove"></div>
          <div class="thumb-core">
            <img
              v-if="playerStore.currentSong.cover_path && playerStore.currentSong.cover_path.length > 5"
              :key="`cover-${playerStore.currentSong.id}-${refreshKey}`"
              :src="`local-image://${playerStore.currentSong.cover_path.replace(/\\\\/g, '/')}`"
              alt=""
            />
            <div v-else class="cover-placeholder">
              <el-icon><Headset /></el-icon>
            </div>
          </div>
          <div class="cover-overlay">
            <el-icon><Expand /></el-icon>
          </div>
        </div>

        <div class="song-detail">
          <div class="song-title-row">
            <div class="song-title truncate" :title="formatTrackTitle(playerStore.currentSong.title)">
              {{ formatTrackTitle(playerStore.currentSong.title) }}
            </div>
            <button
              type="button"
              class="favorite-pill"
              :class="{ active: playerStore.currentSong.is_favorite }"
              @click="handleToggleFavorite"
            >
              <el-icon>
                <StarFilled v-if="playerStore.currentSong.is_favorite" />
                <Star v-else />
              </el-icon>
            </button>
          </div>
          <div class="song-artist truncate" :title="formatArtist(playerStore.currentSong.artist)">
            {{ formatArtist(playerStore.currentSong.artist) }}
          </div>
        </div>
      </div>

      <div v-else class="no-song">
        <span class="idle-disc"></span>
        <span class="text-muted">{{ $t('player.noPlaying') }}</span>
      </div>
    </div>

    <!-- 中间：控制岛 + 悬浮时间提示进度条 -->
    <div class="player-center">
      <div class="control-buttons">
        <el-tooltip :content="playModeText" placement="top">
          <button type="button" class="control-pill small" @click="playerStore.togglePlayMode">
            <el-icon><component :is="playModeIcon" /></el-icon>
          </button>
        </el-tooltip>

        <button
          type="button"
          class="control-pill"
          :class="{ disabled: !playerStore.hasPrevious }"
          :disabled="!playerStore.hasPrevious"
          @click="playerStore.previous"
        >
          <el-icon><CaretLeft /></el-icon>
        </button>

        <button
          type="button"
          class="play-orb"
          :class="{ playing: playerStore.isPlaying }"
          @click="playerStore.togglePlay"
        >
          <el-icon>
            <VideoPause v-if="playerStore.isPlaying" />
            <VideoPlay v-else />
          </el-icon>
        </button>

        <button
          type="button"
          class="control-pill"
          :class="{ disabled: !playerStore.hasNext }"
          :disabled="!playerStore.hasNext"
          @click="playerStore.next"
        >
          <el-icon><CaretRight /></el-icon>
        </button>

        <!-- 一键切换频谱样式 -->
        <el-tooltip :content="visualizerCycleTooltip" placement="top">
          <button
            type="button"
            class="control-pill small"
            :class="{ active: settingsStore.visualizerEnabled }"
            @click="cycleVisualizerStyle"
          >
            <el-icon><DataAnalysis /></el-icon>
          </button>
        </el-tooltip>
      </div>

      <div class="progress-bar">
        <span class="time-text">{{ formatDuration(playerStore.currentTime) }}</span>
        <div
          ref="progressTrackRef"
          class="progress-slider-wrap"
          @mousemove="handleProgressMouseMove"
          @mouseleave="isHoveringProgress = false"
        >
          <div
            v-show="isHoveringProgress && playerStore.duration > 0"
            class="progress-hover-pill"
            :style="{ left: `${hoverPercent}%` }"
          >
            {{ formatDuration(hoverTime) }}
          </div>
          <el-slider
            v-model="localProgress"
            :show-tooltip="false"
            class="progress-slider"
            @input="onSliderInput"
            @change="onSliderChange"
          />
        </div>
        <span class="time-text right">{{ formatDuration(playerStore.duration) }}</span>
      </div>
    </div>

    <!-- 右侧：音量、歌词与队列 -->
    <div class="player-right">
      <el-popover trigger="hover" placement="top" :width="44" popper-style="min-width: auto; padding: 14px 4px;">
        <template #reference>
          <button type="button" class="func-pill" @click="playerStore.toggleMute">
            <el-icon><component :is="volumeIcon" /></el-icon>
          </button>
        </template>
        <div class="volume-slider" @wheel.prevent="handleVolumeWheel">
          <el-slider v-model="volumePercent" vertical height="100px" :show-tooltip="false" />
          <span class="volume-value">{{ volumePercent }}%</span>
        </div>
      </el-popover>

      <el-tooltip :content="$t('nav.lyrics') || $t('player.nowPlaying')" placement="top">
        <button
          type="button"
          class="func-pill"
          :class="{ active: playerStore.showLyrics }"
          @click="toggleLyrics"
        >
          <el-icon><Reading /></el-icon>
        </button>
      </el-tooltip>

      <el-tooltip :content="`${$t('player.playQueue')} (${playerStore.queueLength})`" placement="top">
        <button
          type="button"
          class="func-pill queue-btn"
          :class="{ active: playerStore.showQueue }"
          @click="playerStore.toggleQueue"
        >
          <el-icon><List /></el-icon>
          <span v-if="playerStore.queueLength > 0" class="queue-badge">{{ playerStore.queueLength }}</span>
        </button>
      </el-tooltip>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { VolumeHigh, VolumeLow, VolumeMedium, VolumeMute } from '@/components/Icons/VolumeIcons'
import { useAudio } from '@/hooks/useAudio'
import { paletteVersion } from '@/hooks/useDynamicTheme'
import { isLowMemoryMode } from '@/hooks/useMemoryOptimization'
import { useLibraryStore } from '@/store/library.store'
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import { rgbToHsl } from '@/utils/cover-color'
import { formatArtist, formatDuration, formatTrackTitle } from '@/utils/format'
import {
  CaretLeft,
  CaretRight,
  DataAnalysis,
  Expand,
  Headset,
  List,
  Reading,
  Refresh,
  RefreshRight,
  Sort,
  Star,
  StarFilled,
  Switch,
  VideoPause,
  VideoPlay
} from '@element-plus/icons-vue'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const VISUALIZER_STYLES = ['bars', 'wave', 'spectrum', 'mirror', 'mountain', 'orbit'] as const

const playerStore = usePlayerStore()
const libraryStore = useLibraryStore()
const settingsStore = useSettingsStore()
const { t } = useI18n()
const { seek, setVolume, analyser } = useAudio(false)

// ============ 进度条逻辑 ============
const localProgress = ref(0)
const isDragging = ref(false)
const progressTrackRef = ref<HTMLElement | null>(null)
const isHoveringProgress = ref(false)
const hoverPercent = ref(0)
const hoverTime = ref(0)

watch(() => playerStore.progress, (newVal) => {
  if (!isDragging.value) {
    localProgress.value = newVal
  }
})

const handleProgressMouseMove = (event: MouseEvent) => {
  if (!progressTrackRef.value || !playerStore.duration) return
  const rect = progressTrackRef.value.getBoundingClientRect()
  if (rect.width <= 0) return
  const pct = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100))
  hoverPercent.value = pct
  hoverTime.value = (pct / 100) * playerStore.duration
  isHoveringProgress.value = true
}

const onSliderInput = (val: number) => {
  isDragging.value = true
  localProgress.value = val
}

const onSliderChange = (val: number) => {
  if (!playerStore.duration || !isFinite(playerStore.duration)) {
    localProgress.value = 0
    return
  }

  isDragging.value = true
  const targetTime = (val / 100) * playerStore.duration
  playerStore.setCurrentTime(targetTime)
  seek(targetTime)

  setTimeout(() => {
    isDragging.value = false
  }, 200)
}

const volumePercent = computed({
  get: () => Math.round(playerStore.volume * 100),
  set: (val) => {
    setVolume(val / 100)
  }
})

const playModeIcon = computed(() => {
  switch (playerStore.playMode) {
    case 'sequence': return Sort
    case 'loop': return Refresh
    case 'single': return RefreshRight
    case 'random': return Switch
    default: return Sort
  }
})

const playModeText = computed(() => {
  switch (playerStore.playMode) {
    case 'sequence': return t('player.playModeSequence')
    case 'loop': return t('player.playModeLoop')
    case 'single': return t('player.playModeSingle')
    case 'random': return t('player.playModeRandom')
    default: return t('player.playModeSequence')
  }
})

const volumeIcon = computed(() => {
  const vol = playerStore.volume * 100
  if (vol === 0 || playerStore.isMuted) return VolumeMute
  if (vol < 30) return VolumeLow
  if (vol < 70) return VolumeMedium
  return VolumeHigh
})

const visualizerStyleLabelMap: Record<string, string> = {
  bars: 'settings.appearance.styleBars',
  wave: 'settings.appearance.styleWave',
  spectrum: 'settings.appearance.styleSpectrum',
  mirror: 'settings.appearance.styleMirror',
  mountain: 'settings.appearance.styleMountain',
  orbit: 'settings.appearance.styleOrbit'
}

const visualizerCycleTooltip = computed(() => {
  const styleKey = visualizerStyleLabelMap[settingsStore.visualizationStyle] ?? 'settings.appearance.styleBars'
  return `${t('player.visualizerStyleCycle')}: ${t(styleKey)}`
})

const cycleVisualizerStyle = async () => {
  if (!settingsStore.visualizerEnabled) {
    await settingsStore.saveSettings({ visualizerEnabled: true })
    return
  }
  const idx = VISUALIZER_STYLES.indexOf(settingsStore.visualizationStyle as typeof VISUALIZER_STYLES[number])
  const nextStyle = VISUALIZER_STYLES[(idx + 1) % VISUALIZER_STYLES.length]
  await settingsStore.saveSettings({ visualizationStyle: nextStyle })
}

const handleVolumeWheel = (e: WheelEvent) => {
  const step = 0.05
  const delta = e.deltaY < 0 ? step : -step
  const newVolume = Math.min(Math.max(playerStore.volume + delta, 0), 1)
  setVolume(newVolume)
}

const handleToggleFavorite = async () => {
  if (!playerStore.currentSong) return
  const success = await libraryStore.toggleFavorite(playerStore.currentSong.id)
  if (success) {
    playerStore.updateCurrentSongFavorite(!playerStore.isFavorite)
  }
}

const toggleLyrics = () => {
  playerStore.toggleLyrics()
}

// ============ 动态主题感知可视化 ============
const footerRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
let animationId = 0
let cachedPrimaryRgb = '139, 92, 246'
let cachedAccentRgb = '236, 72, 153'
let cachedPrimaryHueDeg = 260
let phaseOffset = 0

const refreshThemeRgb = () => {
  if (typeof document === 'undefined') return
  const styles = getComputedStyle(document.documentElement)
  const p = styles.getPropertyValue('--primary-color-rgb').trim()
  const a = styles.getPropertyValue('--accent-color-rgb').trim()
  if (p) {
    cachedPrimaryRgb = p
    const parts = p.split(',').map((v) => Number(v.trim()))
    if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
      const [h] = rgbToHsl(parts[0], parts[1], parts[2])
      cachedPrimaryHueDeg = Math.round(h * 360)
    }
  }
  if (a) cachedAccentRgb = a
}

const syncCanvasSize = () => {
  if (!canvasRef.value) return
  const nextWidth = canvasRef.value.offsetWidth || footerRef.value?.clientWidth || 800
  const nextHeight = canvasRef.value.offsetHeight || footerRef.value?.clientHeight || 82
  if (canvasRef.value.width !== nextWidth) {
    canvasRef.value.width = nextWidth
  }
  if (canvasRef.value.height !== nextHeight) {
    canvasRef.value.height = nextHeight
  }
}

const rgba = (rgb: string, alpha: number) => `rgba(${rgb}, ${alpha})`

const stopVisualizer = () => {
  cancelAnimationFrame(animationId)
  animationId = 0
  if (canvasRef.value) {
    const ctx = canvasRef.value.getContext('2d')
    ctx?.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height)
  }
}

const drawVisualizer = () => {
  if (
    !canvasRef.value ||
    !analyser.value ||
    !playerStore.isPlaying ||
    !settingsStore.visualizerEnabled ||
    isLowMemoryMode.value
  ) {
    return
  }

  cancelAnimationFrame(animationId)

  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  refreshThemeRgb()

  const bufferLength = analyser.value.frequencyBinCount
  const dataArray = new Uint8Array(bufferLength)

  let lastTime = 0

  const draw = (timestamp: number) => {
    if (!playerStore.isPlaying || !settingsStore.visualizerEnabled || isLowMemoryMode.value) {
      animationId = 0
      return
    }

    animationId = requestAnimationFrame(draw)

    const fps = settingsStore.visualizationFrameRate || 60
    const interval = 1000 / fps
    const elapsed = timestamp - lastTime
    if (elapsed < interval) return
    lastTime = timestamp - (elapsed % interval)

    const style = settingsStore.visualizationStyle || 'bars'

    if (analyser.value) {
      if (style === 'wave') {
        analyser.value.getByteTimeDomainData(dataArray)
      } else {
        analyser.value.getByteFrequencyData(dataArray)
      }
    }

    const width = canvas.width
    const height = canvas.height
    ctx.clearRect(0, 0, width, height)

    if (style === 'bars') {
      const barsToDraw = Math.floor(bufferLength * 0.56)
      const barWidth = width / barsToDraw
      let x = 0

      for (let i = 0; i < barsToDraw; i++) {
        const barHeight = (dataArray[i] / 255) * height
        const gradient = ctx.createLinearGradient(0, height, 0, height - barHeight)
        gradient.addColorStop(0, rgba(cachedPrimaryRgb, 0.14))
        gradient.addColorStop(1, rgba(cachedAccentRgb, 0.58))

        ctx.fillStyle = gradient
        ctx.fillRect(x, height - barHeight, Math.max(1, barWidth - 1.5), barHeight)
        x += barWidth
      }
    } else if (style === 'wave') {
      ctx.lineWidth = 2
      const grad = ctx.createLinearGradient(0, 0, width, 0)
      grad.addColorStop(0, rgba(cachedPrimaryRgb, 0.78))
      grad.addColorStop(1, rgba(cachedAccentRgb, 0.78))
      ctx.strokeStyle = grad
      ctx.beginPath()

      const sliceWidth = width / bufferLength
      let x = 0

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0
        const y = (v * height) / 2
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
        x += sliceWidth
      }

      ctx.lineTo(width, height / 2)
      ctx.stroke()
    } else if (style === 'spectrum') {
      const barsToDraw = Math.floor(bufferLength * 0.5)
      const barWidth = width / barsToDraw
      let x = 0

      for (let i = 0; i < barsToDraw; i++) {
        const val = dataArray[i] / 255
        const barHeight = val * height
        const hue = (cachedPrimaryHueDeg + (i / barsToDraw) * 240) % 360
        const lightness = 52 + val * 18

        ctx.fillStyle = `hsla(${hue}, 82%, ${lightness}%, 0.65)`
        ctx.fillRect(x, height - barHeight, Math.max(1, barWidth - 1.5), barHeight)

        ctx.fillStyle = `hsla(${hue}, 90%, ${lightness + 18}%, 0.9)`
        ctx.fillRect(x, height - barHeight, Math.max(1, barWidth - 1.5), 2)
        x += barWidth
      }
    } else if (style === 'mirror') {
      const barsToDraw = Math.floor(bufferLength * 0.5)
      const barWidth = width / barsToDraw
      const centerY = height / 2
      let x = 0

      for (let i = 0; i < barsToDraw; i++) {
        const percent = dataArray[i] / 255
        const barHeight = percent * (height / 2) * 0.88

        const gradientUp = ctx.createLinearGradient(0, centerY, 0, centerY - barHeight)
        gradientUp.addColorStop(0, rgba(cachedPrimaryRgb, 0.25 + percent * 0.35))
        gradientUp.addColorStop(1, rgba(cachedAccentRgb, 0.45 + percent * 0.45))

        const gradientDown = ctx.createLinearGradient(0, centerY, 0, centerY + barHeight)
        gradientDown.addColorStop(0, rgba(cachedPrimaryRgb, 0.25 + percent * 0.35))
        gradientDown.addColorStop(1, rgba(cachedPrimaryRgb, 0.4 + percent * 0.35))

        ctx.fillStyle = gradientUp
        ctx.fillRect(x, centerY - barHeight, Math.max(1, barWidth - 1.5), barHeight)

        ctx.fillStyle = gradientDown
        ctx.fillRect(x, centerY, Math.max(1, barWidth - 1.5), barHeight)
        x += barWidth
      }

      ctx.strokeStyle = rgba(cachedPrimaryRgb, 0.28)
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, centerY)
      ctx.lineTo(width, centerY)
      ctx.stroke()
    } else if (style === 'mountain') {
      const points = Math.floor(bufferLength * 0.4)
      const segmentWidth = width / (points - 1)
      const getY = (index: number) => {
        const value = dataArray[Math.floor((index / points) * bufferLength)] ?? 0
        return height - (value / 255) * height * 0.85
      }

      const gradient = ctx.createLinearGradient(0, 0, 0, height)
      gradient.addColorStop(0, rgba(cachedPrimaryRgb, 0.56))
      gradient.addColorStop(0.55, rgba(cachedAccentRgb, 0.28))
      gradient.addColorStop(1, rgba(cachedPrimaryRgb, 0.04))

      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.moveTo(0, height)

      for (let i = 0; i < points; i++) {
        const x = i * segmentWidth
        const y = getY(i)
        if (i === 0) ctx.lineTo(x, y)
        else {
          const prevX = (i - 1) * segmentWidth
          const prevY = getY(i - 1)
          const cpX = (prevX + x) / 2
          ctx.quadraticCurveTo(prevX, prevY, cpX, (prevY + y) / 2)
        }
      }

      ctx.lineTo(width, getY(points - 1))
      ctx.lineTo(width, height)
      ctx.closePath()
      ctx.fill()

      ctx.strokeStyle = rgba(cachedAccentRgb, 0.8)
      ctx.lineWidth = 2
      ctx.beginPath()
      for (let i = 0; i < points; i++) {
        const x = i * segmentWidth
        const y = getY(i)
        if (i === 0) ctx.moveTo(x, y)
        else {
          const prevX = (i - 1) * segmentWidth
          const prevY = getY(i - 1)
          const cpX = (prevX + x) / 2
          ctx.quadraticCurveTo(prevX, prevY, cpX, (prevY + y) / 2)
        }
      }
      ctx.lineTo(width, getY(points - 1))
      ctx.stroke()
    } else if (style === 'orbit') {
      phaseOffset += 0.045
      const points = 48
      const midY = height * 0.56

      for (let ribbon = 0; ribbon < 2; ribbon++) {
        const isPrimary = ribbon === 0
        ctx.beginPath()
        for (let i = 0; i <= points; i++) {
          const ratio = i / points
          const x = ratio * width
          const bin = Math.min(bufferLength - 1, Math.floor(ratio * bufferLength * 0.45))
          const energy = (dataArray[bin] ?? 0) / 255
          const wave = Math.sin(ratio * Math.PI * 3.5 + phaseOffset + ribbon * 1.4)
          const amp = (8 + energy * height * 0.42) * (isPrimary ? 1 : 0.72)
          const y = midY + wave * amp

          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = rgba(isPrimary ? cachedPrimaryRgb : cachedAccentRgb, isPrimary ? 0.68 : 0.48)
        ctx.lineWidth = isPrimary ? 2.2 : 1.5
        ctx.stroke()
      }

      const nodes = 18
      for (let n = 0; n < nodes; n++) {
        const ratio = (n + 0.5) / nodes
        const x = ratio * width
        const bin = Math.min(bufferLength - 1, Math.floor(ratio * bufferLength * 0.45))
        const energy = (dataArray[bin] ?? 0) / 255
        if (energy < 0.25) continue
        const y = midY + Math.sin(ratio * Math.PI * 3.5 + phaseOffset) * (8 + energy * height * 0.42)
        ctx.beginPath()
        ctx.arc(x, y, 1.8 + energy * 2.5, 0, Math.PI * 2)
        ctx.fillStyle = rgba(cachedAccentRgb, 0.5 + energy * 0.45)
        ctx.fill()
      }
    }
  }

  animationId = requestAnimationFrame(draw)
}

watch(
  [
    () => playerStore.isPlaying,
    () => settingsStore.visualizerEnabled,
    () => settingsStore.dockStyle,
    analyser,
    isLowMemoryMode
  ],
  ([playing, enabled, , currentAnalyser, lowMem]) => {
    if (playing && enabled && Boolean(currentAnalyser) && !lowMem) {
      nextTick(() => {
        syncCanvasSize()
        drawVisualizer()
      })
    } else {
      stopVisualizer()
    }
  },
  { immediate: true, flush: 'post' }
)

watch([paletteVersion, () => settingsStore.theme, () => settingsStore.accentPalette], () => {
  nextTick(refreshThemeRgb)
})

const handleMiniPlayerModeChange = (isMini: boolean) => {
  if (!isMini && playerStore.isPlaying && settingsStore.visualizerEnabled && !isLowMemoryMode.value) {
    nextTick(() => {
      setTimeout(() => {
        syncCanvasSize()
        drawVisualizer()
      }, 100)
    })
  }
}

const handleResize = () => {
  syncCanvasSize()
}

let visualizerWasActive = false

const handlePauseVisualization = () => {
  console.log('[FooterPlayer] Memory optimization: pausing visualizer')
  visualizerWasActive = playerStore.isPlaying && settingsStore.visualizerEnabled
  stopVisualizer()
}

const handleResumeVisualization = () => {
  console.log('[FooterPlayer] Memory optimization: resuming visualizer')
  if (visualizerWasActive && playerStore.isPlaying && settingsStore.visualizerEnabled && !isLowMemoryMode.value) {
    nextTick(() => {
      syncCanvasSize()
      drawVisualizer()
    })
  }
}

const refreshKey = ref(0)
const handleRestoreUI = () => {
  console.log('[FooterPlayer] Memory optimization: restoring UI, refreshing cover image')
  refreshKey.value++
}

let footerObserver: ResizeObserver | null = null

onMounted(() => {
  refreshThemeRgb()
  window.addEventListener('resize', handleResize)
  window.addEventListener('memory-optimization:pause-visualization', handlePauseVisualization)
  window.addEventListener('memory-optimization:resume-visualization', handleResumeVisualization)
  window.addEventListener('memory-optimization:restore-ui', handleRestoreUI)
  window.electron?.on('window:miniPlayerMode', handleMiniPlayerModeChange as (...args: unknown[]) => void)

  if (footerRef.value && typeof ResizeObserver !== 'undefined') {
    footerObserver = new ResizeObserver(syncCanvasSize)
    footerObserver.observe(footerRef.value)
  }
})

onUnmounted(() => {
  stopVisualizer()
  footerObserver?.disconnect()
  footerObserver = null
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('memory-optimization:pause-visualization', handlePauseVisualization)
  window.removeEventListener('memory-optimization:resume-visualization', handleResumeVisualization)
  window.removeEventListener('memory-optimization:restore-ui', handleRestoreUI)
  window.electron?.off('window:miniPlayerMode', handleMiniPlayerModeChange as (...args: unknown[]) => void)
})
</script>

<style lang="scss" scoped>
.footer-player {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $spacing-md;
  height: $player-height;
  padding: 0 $spacing-lg;
  z-index: 1025;
  overflow: hidden;
  transition:
    width 0.3s ease,
    border-radius 0.3s ease,
    bottom 0.3s ease;

  &.dock-floating {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    bottom: 14px;
    width: min(1180px, calc(100vw - 32px));
    height: 82px;
    border-radius: 28px;
    padding: 0 22px;
    background: var(--surface-bg-elevated);
    box-shadow:
      var(--surface-shadow),
      0 0 0 1px var(--surface-border);
  }

  &.dock-docked {
    border-radius: 0;
    border-left: none;
    border-right: none;
    border-bottom: none;
  }
}

.player-left {
  width: 270px;
  min-width: 210px;
  flex-shrink: 1;
}

.song-info {
  display: flex;
  align-items: center;
  gap: 14px;
}

.vinyl-thumb {
  position: relative;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  flex-shrink: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle, #2a2c38 0%, #101118 65%, #07080d 100%);
  box-shadow:
    0 6px 18px rgba(0, 0, 0, 0.45),
    0 0 0 2px rgba(var(--primary-color-rgb), 0.25);
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  .vinyl-groove {
    position: absolute;
    inset: 3px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.08);
    pointer-events: none;
  }

  .thumb-core {
    position: relative;
    z-index: 1;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $gradient-card;
    animation: vinyl-spin 16s linear infinite;
    animation-play-state: paused;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .cover-placeholder {
      color: $text-muted;
      font-size: 18px;
      display: flex;
    }
  }

  &.spinning .thumb-core {
    animation-play-state: running;
  }

  .cover-overlay {
    position: absolute;
    inset: 0;
    z-index: 2;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.56);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
    font-size: 18px;
    opacity: 0;
    transition: opacity 0.2s ease;
  }

  &:hover {
    transform: scale(1.06);
    box-shadow:
      0 10px 24px rgba(0, 0, 0, 0.55),
      0 0 0 2px rgba(var(--primary-color-rgb), 0.55);

    .cover-overlay {
      opacity: 1;
    }
  }
}

.song-detail {
  min-width: 0;
  flex: 1;

  .song-title-row {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 3px;
  }

  .song-title {
    font-size: $font-size-base;
    font-weight: $font-weight-semibold;
    color: $text-primary;
    max-width: 168px;
  }

  .favorite-pill {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    border: none;
    background: transparent;
    color: $text-muted;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 15px;
    transition: all 0.2s ease;

    &:hover {
      background: var(--bg-hover);
      color: $text-primary;
      transform: scale(1.12);
    }

    &.active {
      color: #facc15;
    }
  }

  .song-artist {
    font-size: $font-size-xs;
    color: $text-muted;
  }
}

.no-song {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: $font-size-sm;

  .idle-disc {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: radial-gradient(circle, var(--surface-bg-elevated) 28%, rgba(var(--primary-color-rgb), 0.18) 100%);
    border: 1px dashed var(--surface-border);
  }
}

.player-center {
  flex: 1;
  max-width: 560px;
  min-width: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.control-buttons {
  display: flex;
  align-items: center;
  gap: 12px;
}

.control-pill {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: $text-secondary;
  font-size: 19px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;

  &.small {
    font-size: 16px;
  }

  &:hover:not(:disabled) {
    color: $text-primary;
    background: var(--bg-hover);
    transform: scale(1.08);
  }

  &.active {
    color: $primary-color;
  }

  &.disabled,
  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
}

.play-orb {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: none;
  background: $gradient-primary;
  color: #ffffff;
  font-size: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 6px 20px -4px rgba(var(--primary-color-rgb), 0.6);
  transition: all 0.22s cubic-bezier(0.22, 1, 0.36, 1);

  &:hover {
    transform: scale(1.09);
    box-shadow: var(--shadow-glow-strong);
  }

  &:active {
    transform: scale(0.95);
  }
}

.progress-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;

  .time-text {
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    color: $text-muted;
    min-width: 38px;

    &.right {
      text-align: right;
    }
  }

  .progress-slider-wrap {
    position: relative;
    flex: 1;
    display: flex;
    align-items: center;
  }

  .progress-hover-pill {
    position: absolute;
    bottom: 20px;
    transform: translateX(-50%);
    padding: 2px 8px;
    border-radius: 9999px;
    background: var(--surface-bg-elevated);
    border: 1px solid var(--surface-border);
    color: $text-primary;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    pointer-events: none;
    white-space: nowrap;
    box-shadow: var(--shadow-sm);
    z-index: 5;
  }

  .progress-slider {
    width: 100%;
    height: 18px;

    :deep(.el-slider__runway) {
      height: 4px;
      background: rgba(148, 163, 184, 0.22);
      border-radius: 999px;
      transition: height 0.16s ease;
    }

    :deep(.el-slider__bar) {
      height: 4px;
      background: $gradient-primary;
      border-radius: 999px;
      transition: height 0.16s ease;
    }

    :deep(.el-slider__button-wrapper) {
      opacity: 0;
      transition: opacity 0.15s ease;
    }

    &:hover {
      :deep(.el-slider__runway),
      :deep(.el-slider__bar) {
        height: 6px;
      }

      :deep(.el-slider__button-wrapper) {
        opacity: 1;
      }

      :deep(.el-slider__button) {
        width: 13px;
        height: 13px;
        border: 2px solid var(--primary-color);
        background: #ffffff;
        box-shadow: 0 0 10px rgba(var(--primary-color-rgb), 0.65);
      }
    }
  }
}

.player-right {
  width: 210px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex-shrink: 0;
}

.func-pill {
  position: relative;
  width: 36px;
  height: 36px;
  border-radius: 9999px;
  border: 1px solid transparent;
  background: transparent;
  color: $text-secondary;
  font-size: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: $text-primary;
    background: var(--bg-hover);
    border-color: var(--surface-border);
  }

  &.active {
    color: $primary-color;
    background: rgba(var(--primary-color-rgb), 0.16);
    border-color: rgba(var(--primary-color-rgb), 0.34);
  }
}

.queue-btn .queue-badge {
  position: absolute;
  top: -3px;
  right: -4px;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  font-size: 10px;
  font-weight: $font-weight-semibold;
  color: #ffffff;
  background: $gradient-primary;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
}

.volume-slider {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2px 0;

  .volume-value {
    margin-top: $spacing-sm;
    font-size: 11px;
    color: $text-muted;
  }
}

.visualizer-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: -1;
  opacity: 0.38;
}
</style>
