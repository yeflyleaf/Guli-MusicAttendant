<template>
  <aside
    v-if="playerStore.currentSong"
    class="classic-hero-aside"
    :class="{ 'is-playing': playerStore.isPlaying }"
  >
    <!-- 顶部切换栏：实时词幕 / 声纹律动 + 可视化样式胶囊 -->
    <div class="aside-header">
      <div class="aside-mode-group">
        <span
          class="aside-dot"
          :class="{ live: playerStore.isPlaying && (activeViewMode === 'lyrics' || settingsStore.visualizerEnabled) }"
        ></span>
        <div class="aside-mode-switch" role="tablist">
          <el-tooltip :content="$t('lyrics.noLyrics')" placement="top" :disabled="hasValidLyrics" :show-after="220">
            <button
              type="button"
              role="tab"
              class="aside-mode-tab"
              :class="{ active: activeViewMode === 'lyrics', unavailable: !hasValidLyrics }"
              :aria-selected="activeViewMode === 'lyrics'"
              :aria-disabled="!hasValidLyrics"
              @click="setPreferredMode('lyrics')"
            >
              {{ $t('home.classicAside.lyricsPreview') }}
            </button>
          </el-tooltip>
          <button
            type="button"
            role="tab"
            class="aside-mode-tab"
            :class="{ active: activeViewMode === 'visualizer' }"
            :aria-selected="activeViewMode === 'visualizer'"
            @click="setPreferredMode('visualizer')"
          >
            {{ $t('home.classicAside.liveWaveform') }}
          </button>
        </div>
      </div>

      <el-tooltip v-if="activeViewMode === 'visualizer'" :content="visualizerCycleTooltip" placement="top" :show-after="260">
        <button
          type="button"
          class="aside-style-pill"
          :class="{ muted: !settingsStore.visualizerEnabled }"
          :aria-label="visualizerCycleTooltip"
          @click="cycleVisualizerStyle"
        >
          <span>{{ $t(VISUALIZER_STYLE_LABEL_MAP[currentStyle]) }}</span>
        </button>
      </el-tooltip>
    </div>

    <!-- 上半区：实时词幕模式下展示 3 行同步歌词，声纹律动模式下展示 6 种音频可视化效果 -->
    <button
      v-if="activeViewMode === 'lyrics'"
      type="button"
      class="aside-lyrics-viewport"
      v-tooltip="$t('nav.lyrics')"
      @click="playerStore.toggleLyrics"
    >
      <transition name="lyric-glide" mode="out-in">
        <div :key="currentLineIndex" class="lyrics-window">
          <p class="lyric-row is-muted is-prev truncate" dir="auto">{{ prevLine?.text || '\u00A0' }}</p>
          <div class="lyric-row is-active">
            <span class="lyric-main line-clamp-2" dir="auto">{{ activeLine?.text }}</span>
            <span v-if="activeLine?.translation" class="lyric-trans truncate" dir="auto">{{ activeLine.translation }}</span>
          </div>
          <p class="lyric-row is-muted is-next truncate" dir="auto">{{ nextLine?.text || '\u00A0' }}</p>
        </div>
      </transition>
    </button>

    <button
      v-else
      type="button"
      class="aside-wave-viewport"
      v-tooltip="$t('nav.lyrics')"
      @click="playerStore.toggleLyrics"
    >
      <div ref="waveContainerRef" class="aside-wave-stage">
        <canvas ref="waveCanvasRef" class="aside-wave-canvas"></canvas>
      </div>
    </button>

    <!-- 底部极简 Hi-Fi 音质铭牌 -->
    <div class="aside-spec-strip">
      <span v-if="playerStore.currentSong.format" class="spec-format-pill" dir="ltr">
        {{ playerStore.currentSong.format.toUpperCase() }}
      </span>
      <span v-if="playerStore.currentSong.sample_rate" class="spec-chip" dir="ltr">
        {{ formatSampleRate(playerStore.currentSong.sample_rate) }}
      </span>
      <span v-if="playerStore.currentSong.bitrate" class="spec-chip" dir="ltr">
        {{ formatBitrate(playerStore.currentSong.bitrate) }}
      </span>
      <span v-if="playerStore.currentSong.file_size" class="spec-chip" dir="ltr">
        {{ formatFileSize(playerStore.currentSong.file_size) }}
      </span>
      <span class="spec-chip">
        {{
          $t(
            'home.classicAside.playCount',
            { count: formatPlayCount(playerStore.currentSong.play_count || 0) },
            playerStore.currentSong.play_count || 0
          )
        }}
      </span>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { useAudio } from '@/hooks/useAudio'
import { paletteVersion } from '@/hooks/useDynamicTheme'
import { isLowMemoryMode } from '@/hooks/useMemoryOptimization'
import { useSyncedLyrics } from '@/hooks/useSyncedLyrics'
import { useVisualizerControls, VISUALIZER_STYLE_LABEL_MAP } from '@/hooks/useVisualizerControls'
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import { rgbToHsl } from '@/utils/cover-color'
import { formatBitrate, formatFileSize, formatPlayCount, formatSampleRate } from '@/utils/format'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

const playerStore = usePlayerStore()
const settingsStore = useSettingsStore()
const { analyser } = useAudio(false)
const { currentStyle, visualizerCycleTooltip, cycleVisualizerStyle } = useVisualizerControls()

const { hasValidLyrics, currentLineIndex, prevLine, activeLine, nextLine } = useSyncedLyrics()

const MODE_STORAGE_KEY = 'guli-classic-aside-mode'
const preferredMode = ref<'lyrics' | 'visualizer'>('lyrics')

try {
  const savedMode = localStorage.getItem(MODE_STORAGE_KEY)
  if (savedMode === 'lyrics' || savedMode === 'visualizer') {
    preferredMode.value = savedMode
  }
} catch {
  // 忽略本地存储读取异常
}

const activeViewMode = computed<'lyrics' | 'visualizer'>(() => {
  if (preferredMode.value === 'visualizer' || !hasValidLyrics.value) {
    return 'visualizer'
  }
  return 'lyrics'
})

const isVisualizerMode = computed(() => activeViewMode.value === 'visualizer')

const setPreferredMode = (mode: 'lyrics' | 'visualizer') => {
  if (mode === 'lyrics' && !hasValidLyrics.value) return
  preferredMode.value = mode
  try {
    localStorage.setItem(MODE_STORAGE_KEY, mode)
  } catch {
    // 忽略本地存储写入异常
  }
}

// ==================== 无歌词音频可视化绘制 ====================
const waveContainerRef = ref<HTMLElement | null>(null)
const waveCanvasRef = ref<HTMLCanvasElement | null>(null)
const isVisualizationPaused = ref(false)
const isDocumentHidden = ref(typeof document !== 'undefined' ? document.hidden : false)

let primaryRgb = '139, 92, 246'
let accentRgb = '236, 72, 153'
let primaryHueDeg = 260
let rafId = 0
let lastFrameTime = 0
let wavePhase = 0
let logicalWidth = 260
let logicalHeight = 68
let currentDpr = 1
let audioBuffer: Uint8Array<ArrayBuffer> | null = null
let resizeObserver: ResizeObserver | null = null

const SAMPLE_COUNT = 36
const primaryPointsX = new Float32Array(SAMPLE_COUNT)
const primaryPointsY = new Float32Array(SAMPLE_COUNT)
const secondaryPointsY = new Float32Array(SAMPLE_COUNT)

const refreshThemeColors = () => {
  if (typeof document === 'undefined') return
  const styles = getComputedStyle(document.documentElement)
  const p = styles.getPropertyValue('--primary-color-rgb').trim()
  const a = styles.getPropertyValue('--accent-color-rgb').trim()
  if (p) {
    primaryRgb = p
    const parts = p.split(',').map((v) => Number(v.trim()))
    if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
      const [h] = rgbToHsl(parts[0], parts[1], parts[2])
      primaryHueDeg = Math.round(h * 360)
    }
  }
  if (a) accentRgb = a
}

const syncCanvasSize = () => {
  const container = waveContainerRef.value
  const canvas = waveCanvasRef.value
  if (!container || !canvas) return

  const width = Math.max(120, Math.round(container.clientWidth))
  const height = Math.max(48, Math.round(container.clientHeight))
  const dpr = Math.min(window.devicePixelRatio || 1, 2)

  logicalWidth = width
  logicalHeight = height
  currentDpr = dpr

  const targetW = Math.round(width * dpr)
  const targetH = Math.round(height * dpr)
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW
    canvas.height = targetH
  }
}

const drawSmoothCurve = (
  ctx: CanvasRenderingContext2D,
  xs: Float32Array,
  ys: Float32Array,
  count: number
) => {
  ctx.beginPath()
  ctx.moveTo(xs[0], ys[0])
  for (let i = 1; i < count - 1; i++) {
    const midX = (xs[i] + xs[i + 1]) * 0.5
    const midY = (ys[i] + ys[i + 1]) * 0.5
    ctx.quadraticCurveTo(xs[i], ys[i], midX, midY)
  }
  ctx.lineTo(xs[count - 1], ys[count - 1])
}

const getIdleRatio = (i: number, count: number): number => {
  const t = count > 1 ? i / (count - 1) : 0
  return 0.08 + 0.11 * Math.sin(t * Math.PI) * (0.65 + 0.35 * Math.sin(i * 0.85))
}

const drawVisualizerFrame = (isLive: boolean) => {
  const canvas = waveCanvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const w = logicalWidth
  const h = logicalHeight
  const style = currentStyle.value

  ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0)
  ctx.clearRect(0, 0, w, h)

  const activeAnalyser = isLive ? analyser.value : null
  if (activeAnalyser) {
    const binCount = activeAnalyser.frequencyBinCount
    if (!audioBuffer || audioBuffer.length !== binCount) {
      audioBuffer = new Uint8Array(new ArrayBuffer(binCount))
    }
    if (style === 'wave') {
      activeAnalyser.getByteTimeDomainData(audioBuffer)
    } else {
      activeAnalyser.getByteFrequencyData(audioBuffer)
    }
  }

  const hasLiveData = Boolean(isLive && audioBuffer)
  const bufLen = audioBuffer?.length ?? 0

  if (style === 'bars') {
    const barCount = Math.max(18, Math.min(34, Math.floor(w / 9)))
    const step = w / barCount
    const barW = Math.max(2, step - 2.5)
    for (let i = 0; i < barCount; i++) {
      const val = hasLiveData && audioBuffer
        ? audioBuffer[Math.min(bufLen - 1, Math.floor((i / barCount) * bufLen * 0.56))] / 255
        : getIdleRatio(i, barCount)
      const barH = Math.max(3, val * (h - 6))
      const y = h - barH
      const grad = ctx.createLinearGradient(0, h, 0, y)
      grad.addColorStop(0, `rgba(${primaryRgb}, ${hasLiveData ? 0.2 : 0.12})`)
      grad.addColorStop(1, `rgba(${accentRgb}, ${hasLiveData ? 0.84 : 0.42})`)
      ctx.fillStyle = grad
      ctx.fillRect(i * step + 1, y, barW, barH)
    }
    return
  }

  if (style === 'spectrum') {
    const barCount = Math.max(18, Math.min(34, Math.floor(w / 9)))
    const step = w / barCount
    const barW = Math.max(2, step - 2.5)
    for (let i = 0; i < barCount; i++) {
      const val = hasLiveData && audioBuffer
        ? audioBuffer[Math.min(bufLen - 1, Math.floor((i / barCount) * bufLen * 0.5))] / 255
        : getIdleRatio(i, barCount)
      const barH = Math.max(3, val * (h - 8))
      const y = h - barH
      const hue = (primaryHueDeg + (i / barCount) * 240) % 360
      const lightness = 52 + val * 18
      ctx.fillStyle = `hsla(${hue}, 82%, ${lightness}%, ${hasLiveData ? 0.68 : 0.36})`
      ctx.fillRect(i * step + 1, y, barW, barH)
      ctx.fillStyle = `hsla(${hue}, 90%, ${Math.min(88, lightness + 18)}%, ${hasLiveData ? 0.92 : 0.5})`
      ctx.fillRect(i * step + 1, y, barW, 2)
    }
    return
  }

  if (style === 'mirror') {
    const barCount = Math.max(18, Math.min(34, Math.floor(w / 9)))
    const step = w / barCount
    const barW = Math.max(2, step - 2.5)
    const centerY = h * 0.5
    const maxHalf = centerY - 4

    ctx.strokeStyle = `rgba(${primaryRgb}, 0.25)`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, centerY)
    ctx.lineTo(w, centerY)
    ctx.stroke()

    for (let i = 0; i < barCount; i++) {
      const val = hasLiveData && audioBuffer
        ? audioBuffer[Math.min(bufLen - 1, Math.floor((i / barCount) * bufLen * 0.5))] / 255
        : getIdleRatio(i, barCount) * 0.85
      const halfH = Math.max(2, val * maxHalf)

      const gradUp = ctx.createLinearGradient(0, centerY, 0, centerY - halfH)
      gradUp.addColorStop(0, `rgba(${primaryRgb}, ${0.26 + val * 0.35})`)
      gradUp.addColorStop(1, `rgba(${accentRgb}, ${hasLiveData ? 0.5 + val * 0.42 : 0.32})`)
      ctx.fillStyle = gradUp
      ctx.fillRect(i * step + 1, centerY - halfH, barW, halfH)

      const gradDown = ctx.createLinearGradient(0, centerY, 0, centerY + halfH)
      gradDown.addColorStop(0, `rgba(${primaryRgb}, ${0.26 + val * 0.35})`)
      gradDown.addColorStop(1, `rgba(${primaryRgb}, ${hasLiveData ? 0.45 + val * 0.38 : 0.28})`)
      ctx.fillStyle = gradDown
      ctx.fillRect(i * step + 1, centerY, barW, halfH)
    }
    return
  }

  if (style === 'mountain') {
    for (let i = 0; i < SAMPLE_COUNT; i++) {
      const t = i / (SAMPLE_COUNT - 1)
      primaryPointsX[i] = t * w
      const val = hasLiveData && audioBuffer
        ? audioBuffer[Math.min(bufLen - 1, Math.floor(t * bufLen * 0.42))] / 255
        : getIdleRatio(i, SAMPLE_COUNT) * 1.15
      primaryPointsY[i] = Math.max(4, h - 3 - val * (h - 10))
    }

    drawSmoothCurve(ctx, primaryPointsX, primaryPointsY, SAMPLE_COUNT)
    ctx.lineTo(w, h)
    ctx.lineTo(0, h)
    ctx.closePath()
    const fillGrad = ctx.createLinearGradient(0, 0, 0, h)
    fillGrad.addColorStop(0, `rgba(${primaryRgb}, ${hasLiveData ? 0.52 : 0.26})`)
    fillGrad.addColorStop(0.55, `rgba(${accentRgb}, ${hasLiveData ? 0.26 : 0.14})`)
    fillGrad.addColorStop(1, `rgba(${primaryRgb}, 0.03)`)
    ctx.fillStyle = fillGrad
    ctx.fill()

    drawSmoothCurve(ctx, primaryPointsX, primaryPointsY, SAMPLE_COUNT)
    ctx.strokeStyle = `rgba(${accentRgb}, ${hasLiveData ? 0.85 : 0.48})`
    ctx.lineWidth = hasLiveData ? 2 : 1.5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.stroke()
    return
  }

  if (style === 'orbit') {
    const midY = h * 0.52
    const maxAmp = Math.max(10, (h - 14) * 0.44)

    for (let ribbon = 0; ribbon < 2; ribbon++) {
      const isPrimary = ribbon === 0
      for (let i = 0; i < SAMPLE_COUNT; i++) {
        const t = i / (SAMPLE_COUNT - 1)
        const taper = Math.sin(t * Math.PI)
        primaryPointsX[i] = t * w
        const energy = hasLiveData && audioBuffer
          ? audioBuffer[Math.min(bufLen - 1, Math.floor(t * bufLen * 0.45))] / 255
          : 0.14
        const wave = Math.sin(t * Math.PI * 3.5 + wavePhase + ribbon * 1.4)
        const amp = (4 + energy * maxAmp) * (isPrimary ? 1 : 0.7) * taper
        primaryPointsY[i] = Math.max(4, Math.min(h - 4, midY + wave * amp))
      }
      drawSmoothCurve(ctx, primaryPointsX, primaryPointsY, SAMPLE_COUNT)
      ctx.strokeStyle = isPrimary
        ? `rgba(${primaryRgb}, ${hasLiveData ? 0.82 : 0.46})`
        : `rgba(${accentRgb}, ${hasLiveData ? 0.58 : 0.3})`
      ctx.lineWidth = isPrimary ? 2 : 1.4
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.stroke()
    }

    if (hasLiveData && audioBuffer) {
      const nodes = 12
      for (let n = 0; n < nodes; n++) {
        const t = (n + 0.5) / nodes
        const energy = audioBuffer[Math.min(bufLen - 1, Math.floor(t * bufLen * 0.45))] / 255
        if (energy < 0.25) continue
        const taper = Math.sin(t * Math.PI)
        const y = midY + Math.sin(t * Math.PI * 3.5 + wavePhase) * (4 + energy * maxAmp) * taper
        ctx.beginPath()
        ctx.arc(t * w, y, 1.5 + energy * 2, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${accentRgb}, ${0.5 + energy * 0.45})`
        ctx.fill()
      }
    }
    return
  }

  // 默认 wave：双层平滑声波
  const midY = h * 0.54
  const maxAmp = Math.max(12, h * 0.38)
  for (let i = 0; i < SAMPLE_COUNT; i++) {
    const t = i / (SAMPLE_COUNT - 1)
    const taper = Math.sin(t * Math.PI)
    primaryPointsX[i] = t * w

    let signalOffset = 0
    if (hasLiveData && audioBuffer) {
      const sampleIdx = Math.min(bufLen - 1, Math.floor(t * (bufLen - 1)))
      const normalized = (audioBuffer[sampleIdx] - 128) / 128
      const carrier = Math.sin(t * Math.PI * 3.2 + wavePhase) * 2.8
      signalOffset = (normalized * maxAmp * 1.45 + carrier) * taper
      secondaryPointsY[i] = midY - (normalized * maxAmp * 0.85 - Math.cos(t * Math.PI * 2.4 - wavePhase) * 2.4) * taper
    } else {
      signalOffset = Math.sin(t * Math.PI * 2.6 + wavePhase) * 4.2 * taper
      secondaryPointsY[i] = midY - Math.sin(t * Math.PI * 2.1 - wavePhase * 0.8) * 2.8 * taper
    }

    primaryPointsY[i] = Math.max(4, Math.min(h - 4, midY + signalOffset))
  }

  drawSmoothCurve(ctx, primaryPointsX, secondaryPointsY, SAMPLE_COUNT)
  ctx.strokeStyle = `rgba(${accentRgb}, ${hasLiveData ? 0.36 : 0.2})`
  ctx.lineWidth = 1.25
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke()

  drawSmoothCurve(ctx, primaryPointsX, primaryPointsY, SAMPLE_COUNT)
  ctx.lineTo(w, h)
  ctx.lineTo(0, h)
  ctx.closePath()
  const areaGrad = ctx.createLinearGradient(0, midY - maxAmp, 0, h)
  areaGrad.addColorStop(0, `rgba(${primaryRgb}, ${hasLiveData ? 0.22 : 0.12})`)
  areaGrad.addColorStop(1, `rgba(${primaryRgb}, 0)`)
  ctx.fillStyle = areaGrad
  ctx.fill()

  drawSmoothCurve(ctx, primaryPointsX, primaryPointsY, SAMPLE_COUNT)
  const strokeGrad = ctx.createLinearGradient(0, 0, w, 0)
  strokeGrad.addColorStop(0, `rgba(${primaryRgb}, 0.85)`)
  strokeGrad.addColorStop(0.5, `rgba(${accentRgb}, 0.92)`)
  strokeGrad.addColorStop(1, `rgba(${primaryRgb}, 0.85)`)
  ctx.strokeStyle = strokeGrad
  ctx.lineWidth = hasLiveData ? 2.1 : 1.6
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke()
}

const stopWaveLoop = () => {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
}

const shouldAnimateWave = computed(() => {
  return (
    isVisualizerMode.value &&
    !!playerStore.currentSong &&
    playerStore.isPlaying &&
    settingsStore.visualizerEnabled &&
    !isLowMemoryMode.value &&
    !isVisualizationPaused.value &&
    !isDocumentHidden.value
  )
})

const startOrStopWave = () => {
  stopWaveLoop()
  if (!isVisualizerMode.value || !waveCanvasRef.value) return

  syncCanvasSize()
  refreshThemeColors()

  if (!shouldAnimateWave.value) {
    drawVisualizerFrame(false)
    return
  }

  lastFrameTime = 0
  const tick = (timestamp: number) => {
    if (!shouldAnimateWave.value) {
      rafId = 0
      drawVisualizerFrame(false)
      return
    }

    rafId = requestAnimationFrame(tick)

    const fps = settingsStore.visualizationFrameRate || 60
    const interval = 1000 / fps
    const elapsed = timestamp - lastFrameTime
    if (elapsed < interval) return
    lastFrameTime = timestamp - (elapsed % interval)

    wavePhase += 0.055
    drawVisualizerFrame(true)
  }

  rafId = requestAnimationFrame(tick)
}

const attachResizeObserver = () => {
  resizeObserver?.disconnect()
  resizeObserver = null
  if (waveContainerRef.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      syncCanvasSize()
      if (!shouldAnimateWave.value) {
        drawVisualizerFrame(false)
      }
    })
    resizeObserver.observe(waveContainerRef.value)
  }
}

watch(
  [
    isVisualizerMode,
    () => playerStore.currentSong?.id,
    () => playerStore.isPlaying,
    () => settingsStore.visualizerEnabled,
    () => settingsStore.visualizationStyle,
    () => isLowMemoryMode.value,
    () => isVisualizationPaused.value,
    () => isDocumentHidden.value
  ],
  async () => {
    await nextTick()
    if (isVisualizerMode.value) {
      attachResizeObserver()
    } else {
      resizeObserver?.disconnect()
      resizeObserver = null
    }
    startOrStopWave()
  },
  { immediate: true }
)

watch(
  [() => paletteVersion.value, () => settingsStore.theme],
  () => {
    refreshThemeColors()
    if (isVisualizerMode.value && !shouldAnimateWave.value) {
      drawVisualizerFrame(false)
    }
  }
)

const handlePauseVis = () => {
  isVisualizationPaused.value = true
}

const handleResumeVis = () => {
  isVisualizationPaused.value = false
}

const handleVisibilityChange = () => {
  isDocumentHidden.value = document.hidden
}

onMounted(() => {
  window.addEventListener('memory-optimization:pause-visualization', handlePauseVis)
  window.addEventListener('memory-optimization:resume-visualization', handleResumeVis)
  document.addEventListener('visibilitychange', handleVisibilityChange)
  nextTick(() => {
    if (isVisualizerMode.value) {
      attachResizeObserver()
      startOrStopWave()
    }
  })
})

onUnmounted(() => {
  stopWaveLoop()
  resizeObserver?.disconnect()
  resizeObserver = null
  window.removeEventListener('memory-optimization:pause-visualization', handlePauseVis)
  window.removeEventListener('memory-optimization:resume-visualization', handleResumeVis)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})
</script>

<style lang="scss" scoped>
.classic-hero-aside {
  position: relative;
  z-index: 1;
  min-width: 0;
  align-self: stretch;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  padding-left: clamp(18px, 2.4vw, 28px);
  border-left: 1px solid var(--border-color-light);
}

.aside-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 8px;
}

.aside-mode-group {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  max-width: 100%;

  .aside-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--primary-color);
    opacity: 0.6;
    flex-shrink: 0;

    &.live {
      opacity: 1;
      box-shadow: 0 0 8px rgba(var(--primary-color-rgb), 0.9);
      animation: aside-pulse 1.6s ease-in-out infinite;
    }
  }
}

.aside-mode-switch {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 2px;
  padding: 2px;
  max-width: 100%;
  border-radius: 9999px;
  background: rgba(var(--bg-secondary-rgb), 0.38);
  border: 1px solid var(--border-color-light);
}

.aside-mode-tab {
  border: none;
  background: transparent;
  color: $text-muted;
  font-size: 11px;
  font-weight: $font-weight-medium;
  padding: 2px 8px;
  border-radius: 9999px;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  line-height: 1.4;
  transition: color 0.18s ease, background 0.18s ease, opacity 0.18s ease;

  &:hover:not(.unavailable) {
    color: $text-primary;
  }

  &.active {
    color: $text-primary;
    font-weight: $font-weight-semibold;
    background: rgba(var(--primary-color-rgb), 0.18);
  }

  &.unavailable {
    opacity: 0.4;
    cursor: not-allowed;
  }
}

.aside-style-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 9999px;
  border: 1px solid rgba(var(--primary-color-rgb), 0.28);
  background: rgba(var(--primary-color-rgb), 0.12);
  color: $primary-color;
  font-size: 10.5px;
  font-weight: $font-weight-medium;
  line-height: 1.4;
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover {
    border-color: rgba(var(--primary-color-rgb), 0.55);
    background: rgba(var(--primary-color-rgb), 0.2);
  }

  &.muted {
    color: $text-muted;
    border-color: var(--surface-border);
    background: rgba(var(--bg-secondary-rgb), 0.35);
    opacity: 0.72;
  }
}

.aside-lyrics-viewport,
.aside-wave-viewport {
  flex: 1;
  min-height: 76px;
  width: 100%;
  padding: 4px 6px;
  margin: 0 -6px;
  border: none;
  border-radius: 12px;
  background: transparent;
  text-align: start;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  justify-content: center;
  transition: background 0.2s ease;

  &:hover {
    background: rgba(var(--primary-color-rgb), 0.06);
  }
}

.lyrics-window {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 100%;
}

.lyric-row {
  margin: 0;
  width: 100%;
  line-height: 1.38;

  &.is-muted {
    font-size: 12px;
    color: $text-muted;
    opacity: 0.68;
  }

  &.is-active {
    display: flex;
    flex-direction: column;
    gap: 2px;

    .lyric-main {
      font-size: $font-size-base;
      font-weight: $font-weight-semibold;
      color: $text-primary;
    }

    .lyric-trans {
      font-size: 11.5px;
      color: $text-secondary;
      opacity: 0.88;
    }
  }
}

.aside-wave-stage {
  width: 100%;
  height: 72px;
  display: flex;
  align-items: center;
}

.aside-wave-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.aside-spec-strip {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  padding-top: 10px;
  border-top: 1px solid var(--border-color-light);
}

.spec-format-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 9999px;
  font-size: 10.5px;
  font-weight: $font-weight-semibold;
  letter-spacing: 0.04em;
  color: $primary-color;
  background: rgba(var(--primary-color-rgb), 0.14);
  border: 1px solid rgba(var(--primary-color-rgb), 0.28);
}

.spec-chip {
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: $text-muted;
  white-space: nowrap;

  & + .spec-chip::before {
    content: '·';
    margin-right: 8px;
    opacity: 0.5;
  }
}

.lyric-glide-enter-active,
.lyric-glide-leave-active {
  transition: opacity 0.22s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.lyric-glide-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.lyric-glide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@keyframes aside-pulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.45;
    transform: scale(0.76);
  }
}
</style>
