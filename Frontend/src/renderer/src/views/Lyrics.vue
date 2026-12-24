<template>
  <div
    class="lyrics-view"
    :class="[`dock-${settingsStore.dockStyle}`, { 'is-light': settingsStore.theme === 'light' || settingsStore.theme === 'sugarland' }]"
  >
    <div v-if="playerStore.currentSong" class="lyrics-container">
      <!-- Studio 模式下的模糊封面大气背景（动态场景主题下隐藏以保留场景背景） -->
      <div v-if="showBlurBackground" class="lyrics-bg" :style="coverBgStyle" :key="'bg-' + refreshKey"></div>
      <div v-if="showBlurBackground" class="lyrics-bg-scrim"></div>

      <!-- 顶部悬浮舞台控制胶囊 -->
      <div class="stage-topbar">
        <div class="stage-controls craft-surface">
          <button
            v-for="mode in stageModes"
            :key="mode.id"
            type="button"
            class="stage-mode-btn"
            :class="{ active: stageStyle === mode.id }"
            @click="setStageStyle(mode.id)"
          >
            {{ $t(mode.labelKey) }}
          </button>

          <span v-if="hasTranslation || isStudioTheme" class="controls-divider"></span>

          <button
            v-if="hasTranslation"
            type="button"
            class="stage-toggle-btn"
            :class="{ active: showTranslation }"
            v-tooltip.bottom="$t('lyrics.toggleTranslation')"
            @click="showTranslation = !showTranslation"
          >
            {{ $t('lyrics.toggleTranslation') }}
          </button>

          <button
            v-if="isStudioTheme"
            type="button"
            class="stage-toggle-btn"
            :class="{ active: settingsStore.dynamicCoverAccent }"
            v-tooltip.bottom="$t('lyrics.dynamicColor')"
            @click="toggleDynamicCoverColor"
          >
            <span class="color-dot"></span>
            <span>{{ $t('lyrics.dynamicColor') }}</span>
          </button>
        </div>

        <el-tooltip :content="$t('lyrics.close')" placement="left">
          <button type="button" class="close-stage-btn craft-surface" @click="closeLyrics">
            <el-icon><ArrowDown /></el-icon>
          </button>
        </el-tooltip>
      </div>

      <!-- 宽屏分栏舞台 / 极简居中舞台 -->
      <div class="stage-layout" :class="{ 'is-minimal': stageStyle === 'minimal' }">
        <!-- 左侧艺术舞台 -->
        <section v-if="stageStyle !== 'minimal'" class="art-stage">
          <div
            dir="ltr"
            class="stage-visual-frame"
            :style="stageStyle === 'poster' ? tiltStyle : undefined"
            v-tooltip="$t('lyrics.doubleClickFavorite')"
            @mousemove="stageStyle === 'poster' ? onMouseMove($event) : undefined"
            @mouseleave="stageStyle === 'poster' ? onMouseLeave() : undefined"
            @dblclick="handleDoubleClickFavorite"
          >
            <!-- 黑胶唱片机模式 -->
            <div v-if="stageStyle === 'vinyl'" class="vinyl-turntable">
              <div class="turntable-halo" :class="{ active: playerStore.isPlaying }"></div>
              <div class="tonearm" :class="{ playing: playerStore.isPlaying }">
                <div class="tonearm-pivot"></div>
                <div class="tonearm-shaft"></div>
                <div class="tonearm-head"></div>
              </div>

              <div class="vinyl-platter" :class="{ spinning: playerStore.isPlaying }">
                <div class="vinyl-grooves"></div>
                <div class="vinyl-sheen"></div>
                <div class="vinyl-label">
                  <img
                    v-if="coverUrl"
                    :key="'vinyl-cover-' + refreshKey"
                    :src="coverUrl"
                    alt=""
                  />
                  <div v-else class="cover-placeholder">
                    <el-icon><Headset /></el-icon>
                  </div>
                </div>
              </div>
            </div>

            <!-- 频谱渐变光环模式 -->
            <div v-else-if="stageStyle === 'halo'" class="halo-stage">
              <div
                class="halo-spectrum-glow"
                :class="{ playing: playerStore.isPlaying }"
                aria-hidden="true"
              ></div>
              <canvas ref="haloCanvasRef" class="halo-canvas"></canvas>
              <div
                class="halo-pulse-ring"
                :class="{ playing: playerStore.isPlaying }"
                aria-hidden="true"
              ></div>
              <div class="halo-cover" :class="{ spinning: playerStore.isPlaying }">
                <img
                  v-if="coverUrl"
                  :key="'halo-cover-' + refreshKey"
                  :src="coverUrl"
                  alt=""
                />
                <div v-else class="cover-placeholder">
                  <el-icon><Headset /></el-icon>
                </div>
              </div>
            </div>

            <!-- 立体海报模式 -->
            <div v-else class="poster-stage">
              <div class="poster-card">
                <img
                  v-if="coverUrl"
                  :key="'poster-cover-' + refreshKey"
                  :src="coverUrl"
                  alt=""
                />
                <div v-else class="cover-placeholder">
                  <el-icon><Headset /></el-icon>
                </div>
                <div class="poster-glare"></div>
              </div>
              <div
                v-if="coverUrl"
                class="poster-reflection"
                :style="{ backgroundImage: `url('${coverUrl}')` }"
              ></div>
            </div>

            <!-- 双击收藏星光爆发反馈 -->
            <transition name="burst">
              <div v-if="showStarBurst" class="favorite-burst">
                <el-icon><StarFilled /></el-icon>
              </div>
            </transition>
          </div>

          <!-- 曲目元信息与快捷控制 -->
          <div class="track-meta">
            <h2 class="track-title" dir="auto" v-tooltip="formatTrackTitle(playerStore.currentSong.title)">
              {{ formatTrackTitle(playerStore.currentSong.title) }}
            </h2>
            <div class="track-sub">
              <span class="artist-name" dir="auto">{{ formatArtist(playerStore.currentSong.artist) }}</span>
              <span v-if="playerStore.currentSong.album" class="album-pill" dir="auto">
                {{ formatAlbum(playerStore.currentSong.album) }}
              </span>
            </div>

            <div class="stage-quick-actions">
              <button
                type="button"
                class="quick-action-pill"
                :class="{ active: playerStore.isFavorite }"
                @click="handleToggleFavorite"
              >
                <el-icon>
                  <StarFilled v-if="playerStore.isFavorite" />
                  <Star v-else />
                </el-icon>
                <span>{{ $t('nav.favorites') }}</span>
              </button>

              <button type="button" class="quick-play-pill" @click="playerStore.togglePlay">
                <el-icon>
                  <VideoPause v-if="playerStore.isPlaying" />
                  <VideoPlay v-else />
                </el-icon>
                <span>{{ playerStore.isPlaying ? $t('player.pause') : $t('player.play') }}</span>
              </button>

              <button type="button" class="quick-action-pill" @click="playerStore.togglePlayMode">
                <el-icon><component :is="playModeIcon" /></el-icon>
              </button>
            </div>
          </div>
        </section>

        <!-- 右侧同步歌词流 -->
        <section class="lyrics-stage">
          <div v-if="stageStyle === 'minimal'" class="minimal-header">
            <h2 class="track-title" dir="auto">{{ formatTrackTitle(playerStore.currentSong.title) }}</h2>
            <p class="track-artist" dir="auto">{{ formatArtist(playerStore.currentSong.artist) }}</p>
          </div>

          <div
            class="lyrics-content"
            ref="lyricsContainerRef"
            :key="playerStore.currentSong?.id"
            @wheel.passive="handleUserScrollIntent"
            @touchstart.passive="handleUserScrollIntent"
            @touchmove.passive="handleUserScrollIntent"
          >
            <div v-if="lyrics.length > 0" class="lyrics-scroll">
              <div
                v-for="(line, index) in lyrics"
                :key="`${index}-${line.time}`"
                class="lyric-line"
                :ref="(el) => setLyricLineRef(el, index)"
                :class="{
                  active: index === currentLineIndex,
                  near: currentLineIndex >= 0 && Math.abs(index - currentLineIndex) <= 2 && index !== currentLineIndex,
                  'has-translation': showTranslation && !!line.translation
                }"
                v-tooltip="$t('lyrics.clickLineToSeek')"
                @click="handleSeekToLine(line.time)"
              >
                <span class="seek-time-pill" dir="ltr">{{ formatDuration(line.time) }}</span>
                <div class="lyric-text-group">
                  <div class="lyric-main" dir="auto">{{ line.text }}</div>
                  <div v-if="showTranslation && line.translation" class="lyric-translation" dir="auto">
                    {{ line.translation }}
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="no-lyrics">
              <div class="no-lyrics-orb">
                <el-icon><Document /></el-icon>
              </div>
              <p>{{ t('lyrics.noLyrics') }}</p>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- 无歌曲状态 -->
    <div v-else class="empty-state">
      <div class="empty-orb">
        <el-icon class="empty-icon"><Headset /></el-icon>
      </div>
      <p>{{ t('player.noPlaying') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAudio } from '@/hooks/useAudio'
import { useCardTilt } from '@/hooks/useCardTilt'
import { paletteVersion } from '@/hooks/useDynamicTheme'
import { isLowMemoryMode } from '@/hooks/useMemoryOptimization'
import { useLibraryStore } from '@/store/library.store'
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import type { LyricsStageStyle } from '@/types/settings'
import { rgbToHsl } from '@/utils/cover-color'
import { formatAlbum, formatArtist, formatDuration, formatTrackTitle } from '@/utils/format'
import { getLocalImageUrl } from '@/utils/media-url'
import { parseLrc, type LyricLine } from '@/utils/lrc-parser'
import {
  ArrowDown,
  Document,
  Headset,
  Refresh,
  RefreshRight,
  Sort,
  Star,
  StarFilled,
  Switch,
  VideoPause,
  VideoPlay
} from '@element-plus/icons-vue'
import { computed, nextTick, onMounted, onUnmounted, ref, watch, type ComponentPublicInstance } from 'vue'
import { useI18n } from 'vue-i18n'

const stageModes: { id: LyricsStageStyle; labelKey: string }[] = [
  { id: 'vinyl', labelKey: 'lyrics.stageVinyl' },
  { id: 'halo', labelKey: 'lyrics.stageHalo' },
  { id: 'poster', labelKey: 'lyrics.stagePoster' },
  { id: 'minimal', labelKey: 'lyrics.stageMinimal' }
]

const playerStore = usePlayerStore()
const libraryStore = useLibraryStore()
const settingsStore = useSettingsStore()
const { seek, seekPercent, analyser } = useAudio(false)
const { t } = useI18n()
const { tiltStyle, onMouseMove, onMouseLeave } = useCardTilt(5)

const stageStyle = computed<LyricsStageStyle>(() => settingsStore.lyricsStageStyle)
const showTranslation = ref(true)
const showStarBurst = ref(false)
let starBurstTimer: ReturnType<typeof setTimeout> | null = null

const isStudioTheme = computed(() => ['dark', 'light'].includes(settingsStore.theme))
const showBlurBackground = computed(() => isStudioTheme.value)

const coverUrl = computed(() => {
  return getLocalImageUrl(playerStore.currentSong?.cover_path) || ''
})

const hasTranslation = computed(() => lyrics.value.some((line) => Boolean(line.translation)))

const playModeIcon = computed(() => {
  switch (playerStore.playMode) {
    case 'sequence': return Sort
    case 'loop': return Refresh
    case 'single': return RefreshRight
    case 'random': return Switch
    default: return Sort
  }
})

const setStageStyle = async (style: LyricsStageStyle) => {
  await settingsStore.saveSettings({ lyricsStageStyle: style })
}

const toggleDynamicCoverColor = async () => {
  await settingsStore.saveSettings({ dynamicCoverAccent: !settingsStore.dynamicCoverAccent })
}

const closeLyrics = () => {
  playerStore.showLyrics = false
}

const triggerStarBurst = () => {
  if (starBurstTimer) clearTimeout(starBurstTimer)
  showStarBurst.value = true
  starBurstTimer = setTimeout(() => {
    showStarBurst.value = false
    starBurstTimer = null
  }, 650)
}

const handleToggleFavorite = async () => {
  if (!playerStore.currentSong) return
  const wasFavorite = playerStore.isFavorite
  const success = await libraryStore.toggleFavorite(playerStore.currentSong.id)
  if (success && !wasFavorite) {
    triggerStarBurst()
  }
}

const handleDoubleClickFavorite = async () => {
  if (!playerStore.currentSong) return
  if (!playerStore.isFavorite) {
    await handleToggleFavorite()
  } else {
    triggerStarBurst()
  }
}

// ============ 内存恢复 & 歌词状态 ============
const refreshKey = ref(0)
const lyricsContainerRef = ref<HTMLElement | null>(null)
const lyrics = ref<LyricLine[]>([])
const currentLineIndex = ref(-1)
const lyricLineRefs = ref<HTMLElement[]>([])
const isUserScrolling = ref(false)
let scrollTimeout: ReturnType<typeof setTimeout> | null = null
let recenterRaf1 = 0
let recenterRaf2 = 0
let recenterSettleTimer: ReturnType<typeof setTimeout> | null = null
let lyricsResizeObserver: ResizeObserver | null = null
let lastContainerWidth = 0
let lastContainerHeight = 0

const cancelPendingRecenter = () => {
  if (recenterRaf1) {
    cancelAnimationFrame(recenterRaf1)
    recenterRaf1 = 0
  }
  if (recenterRaf2) {
    cancelAnimationFrame(recenterRaf2)
    recenterRaf2 = 0
  }
  if (recenterSettleTimer) {
    clearTimeout(recenterSettleTimer)
    recenterSettleTimer = null
  }
}

const clearUserScrolling = () => {
  isUserScrolling.value = false
  if (scrollTimeout) {
    clearTimeout(scrollTimeout)
    scrollTimeout = null
  }
}

const handleRestoreUI = async () => {
  console.log('[Lyrics] Memory optimization: restoring UI, refreshing cover image and lyrics')
  refreshKey.value++
  await loadLyrics()
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && playerStore.showLyrics) {
    closeLyrics()
  }
}

const setLyricLineRef = (el: Element | ComponentPublicInstance | null, index: number) => {
  if (el instanceof HTMLElement) {
    lyricLineRefs.value[index] = el
  }
}

const getActiveLineElement = (container: HTMLElement): HTMLElement | null => {
  const refEl = lyricLineRefs.value[currentLineIndex.value]
  if (refEl && refEl.isConnected) {
    return refEl
  }
  return container.querySelector('.lyric-line.active') as HTMLElement | null
}

const scrollToCurrentLine = (options: { immediate?: boolean; force?: boolean } = {}) => {
  const { immediate = false, force = false } = options
  if ((!force && isUserScrolling.value) || !lyricsContainerRef.value || currentLineIndex.value < 0) {
    return
  }

  const container = lyricsContainerRef.value
  const activeLine = getActiveLineElement(container)
  if (!activeLine) return

  const containerRect = container.getBoundingClientRect()
  const lineRect = activeLine.getBoundingClientRect()
  if (containerRect.height <= 0) return

  const centerOffset =
    lineRect.top - containerRect.top + lineRect.height / 2 - containerRect.height / 2
  if (Math.abs(centerOffset) < 1) return

  const maxScrollTop = Math.max(0, container.scrollHeight - container.clientHeight)
  const targetScrollTop = Math.min(maxScrollTop, Math.max(0, container.scrollTop + centerOffset))

  if (immediate) {
    container.scrollTop = targetScrollTop
  } else {
    container.scrollTo({
      top: targetScrollTop,
      behavior: 'smooth'
    })
  }
}

const scheduleLayoutRecenter = (clearUserScroll = true) => {
  cancelPendingRecenter()
  if (clearUserScroll) {
    clearUserScrolling()
  }

  nextTick(() => {
    scrollToCurrentLine({ immediate: true, force: clearUserScroll })
    recenterRaf1 = requestAnimationFrame(() => {
      recenterRaf1 = 0
      scrollToCurrentLine({ immediate: true, force: clearUserScroll })
      recenterRaf2 = requestAnimationFrame(() => {
        recenterRaf2 = 0
        scrollToCurrentLine({ immediate: true, force: clearUserScroll })
      })
    })
    recenterSettleTimer = setTimeout(() => {
      recenterSettleTimer = null
      if (!isUserScrolling.value) {
        scrollToCurrentLine({ immediate: true, force: clearUserScroll })
      }
    }, 120)
  })
}

const handleUserScrollIntent = () => {
  cancelPendingRecenter()
  isUserScrolling.value = true
  if (scrollTimeout) clearTimeout(scrollTimeout)

  scrollTimeout = setTimeout(() => {
    scrollTimeout = null
    isUserScrolling.value = false
    if (playerStore.isPlaying) {
      scrollToCurrentLine({ immediate: false })
    }
  }, 2500)
}

const coverBgStyle = computed(() => {
  if (coverUrl.value) {
    return {
      backgroundImage: `url('${coverUrl.value}')`
    }
  }
  return {}
})

const loadLyrics = async () => {
  clearUserScrolling()
  cancelPendingRecenter()

  lyrics.value = []
  currentLineIndex.value = -1
  lyricLineRefs.value = []

  if (window.electron?.window?.clearMemoryCache) {
    window.electron.window.clearMemoryCache()
  }

  if (!playerStore.currentSong?.lyrics_path) {
    return
  }

  try {
    const content = await window.electron.dialog.readFile(playerStore.currentSong.lyrics_path)
    if (content) {
      lyrics.value = parseLrc(content)
      await nextTick()

      updateCurrentLine(playerStore.currentTime, true)
      if (currentLineIndex.value < 0 && lyrics.value.length > 0) {
        currentLineIndex.value = 0
      }

      scheduleLayoutRecenter(true)
    }
  } catch (error) {
    console.error('加载歌词失败:', error)
    lyrics.value = []
  }
}

const updateCurrentLine = (time: number, immediate = false) => {
  if (lyrics.value.length === 0) return

  if (lyrics.value.length === 1) {
    if (currentLineIndex.value !== 0) {
      currentLineIndex.value = 0
      nextTick(() => scrollToCurrentLine({ immediate }))
    }
    return
  }

  let index = -1
  for (let i = 0; i < lyrics.value.length; i++) {
    if (time >= lyrics.value[i].time) {
      index = i
    } else {
      break
    }
  }

  if (index === -1 && lyrics.value.length > 0) {
    index = 0
  }

  if (index !== currentLineIndex.value) {
    currentLineIndex.value = index
    nextTick(() => scrollToCurrentLine({ immediate }))
  }
}

const handleSeekToLine = (time: number) => {
  if (!playerStore.duration || playerStore.duration <= 0) return
  clearUserScrolling()
  if (typeof seek === 'function') {
    seek(time)
    playerStore.setCurrentTime(time)
  } else {
    const percent = (time / playerStore.duration) * 100
    seekPercent(percent)
  }
  nextTick(() => {
    scrollToCurrentLine({ immediate: false, force: true })
  })
}

// ============ Halo 360° 径向频谱渐变画布 ============
const HALO_RAY_COUNT = 72
const haloCanvasRef = ref<HTMLCanvasElement | null>(null)
let haloAnimId = 0
let haloResizeObserver: ResizeObserver | null = null
let haloLogicalSize = 360
let haloDpr = 1
let cachedPrimaryHueDeg = 258
let haloRotation = 0
let haloPhase = 0
let haloFrequencyData: Uint8Array<ArrayBuffer> | null = null
const haloSmoothed = new Float32Array(HALO_RAY_COUNT)
const haloPeaks = new Float32Array(HALO_RAY_COUNT)

const getIdleSpectrumValue = (rayIndex: number): number => {
  const half = HALO_RAY_COUNT / 2
  const dist = rayIndex < half ? rayIndex : HALO_RAY_COUNT - rayIndex
  const t = dist / half
  return 0.08 + 0.12 * Math.sin(t * Math.PI) * (0.65 + 0.35 * Math.cos(rayIndex * 0.7))
}

const syncHaloCanvasSize = (): boolean => {
  const canvas = haloCanvasRef.value
  if (!canvas) return false

  const measured = canvas.getBoundingClientRect().width || canvas.clientWidth || 360
  if (measured <= 0) return false

  const nextSize = Math.round(measured)
  const nextDpr = Math.min(window.devicePixelRatio || 1, 2)
  const targetWidth = Math.round(nextSize * nextDpr)
  const targetHeight = Math.round(nextSize * nextDpr)

  if (
    haloLogicalSize !== nextSize ||
    haloDpr !== nextDpr ||
    canvas.width !== targetWidth ||
    canvas.height !== targetHeight
  ) {
    haloLogicalSize = nextSize
    haloDpr = nextDpr
    canvas.width = targetWidth
    canvas.height = targetHeight
  }

  return true
}

const renderHaloFrame = (isLive: boolean, dtSec: number) => {
  const canvas = haloCanvasRef.value
  if (!canvas || haloLogicalSize <= 0) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const size = haloLogicalSize
  ctx.setTransform(haloDpr, 0, 0, haloDpr, 0, 0)
  ctx.clearRect(0, 0, size, size)

  const cx = size * 0.5
  const cy = size * 0.5
  const baseRadius = size * 0.302
  const minRayLen = size * 0.018
  const maxRayExtra = size * 0.145
  const rayWidth = Math.max(2.2, size * 0.0085)
  const isLight = settingsStore.theme === 'light' || settingsStore.theme === 'sugarland'

  let bassEnergy = 0
  let bufLen = 0
  let maxBin = 0

  if (isLive && analyser.value) {
    bufLen = analyser.value.frequencyBinCount
    if (!haloFrequencyData || haloFrequencyData.length !== bufLen) {
      haloFrequencyData = new Uint8Array(new ArrayBuffer(bufLen))
    }
    analyser.value.getByteFrequencyData(haloFrequencyData)

    maxBin = Math.max(4, Math.floor(bufLen * 0.56))
    const bassEnd = Math.min(bufLen, 10)
    if (bassEnd > 2) {
      let bassSum = 0
      for (let b = 2; b < bassEnd; b++) {
        bassSum += haloFrequencyData[b] ?? 0
      }
      bassEnergy = bassSum / ((bassEnd - 2) * 255)
    }

    haloRotation = (haloRotation + dtSec * 0.22) % (Math.PI * 2)
    haloPhase = (haloPhase + dtSec * 12) % 360
  }

  // Layer 1: 低频驱动的柔和频谱泛光环
  const baseHue = (cachedPrimaryHueDeg + haloPhase) % 360
  const bloomOuter = baseRadius + size * (0.045 + bassEnergy * 0.085)
  const bloomGrad = ctx.createRadialGradient(cx, cy, baseRadius * 0.92, cx, cy, bloomOuter)
  bloomGrad.addColorStop(
    0,
    `hsla(${baseHue}, ${isLight ? 78 : 88}%, ${isLight ? 52 : 60}%, ${isLight ? 0.14 + bassEnergy * 0.14 : 0.24 + bassEnergy * 0.2})`
  )
  bloomGrad.addColorStop(
    0.55,
    `hsla(${(baseHue + 120) % 360}, ${isLight ? 76 : 86}%, ${isLight ? 50 : 58}%, ${isLight ? 0.07 + bassEnergy * 0.08 : 0.12 + bassEnergy * 0.12})`
  )
  bloomGrad.addColorStop(1, 'transparent')
  ctx.beginPath()
  ctx.arc(cx, cy, bloomOuter, 0, Math.PI * 2)
  ctx.fillStyle = bloomGrad
  ctx.fill()

  // Layer 2: 72 道镜像频谱渐变射线与峰值光点
  const half = HALO_RAY_COUNT / 2
  const smoothAlpha = isLive ? 1 - Math.exp(-dtSec * 18) : 1
  const peakDecay = dtSec * 0.72

  ctx.lineCap = 'round'
  ctx.lineWidth = rayWidth

  for (let i = 0; i < HALO_RAY_COUNT; i++) {
    let rawVal: number
    if (isLive && haloFrequencyData && bufLen > 0) {
      const mirroredIdx = i < half ? i : HALO_RAY_COUNT - i
      const normFreq = mirroredIdx / half
      const binIdx = Math.min(bufLen - 1, 2 + Math.floor(Math.pow(normFreq, 1.32) * (maxBin - 2)))
      const nextBinIdx = Math.min(bufLen - 1, binIdx + 1)
      const blended =
        ((haloFrequencyData[binIdx] ?? 0) * 0.7 + (haloFrequencyData[nextBinIdx] ?? 0) * 0.3) / 255
      rawVal = Math.min(1, blended * (0.92 + normFreq * 0.32))
    } else {
      rawVal = getIdleSpectrumValue(i)
    }

    const smoothed = haloSmoothed[i] + (rawVal - haloSmoothed[i]) * smoothAlpha
    haloSmoothed[i] = smoothed

    if (isLive) {
      if (smoothed >= haloPeaks[i]) {
        haloPeaks[i] = smoothed
      } else {
        haloPeaks[i] = Math.max(smoothed, haloPeaks[i] - peakDecay)
      }
    }

    const angle = (i / HALO_RAY_COUNT) * Math.PI * 2 - Math.PI / 2 + haloRotation
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const rayLen = minRayLen + smoothed * maxRayExtra
    const x1 = cx + cos * baseRadius
    const y1 = cy + sin * baseRadius
    const x2 = cx + cos * (baseRadius + rayLen)
    const y2 = cy + sin * (baseRadius + rayLen)

    const hue = (cachedPrimaryHueDeg + (i / HALO_RAY_COUNT) * 360 + haloPhase) % 360
    const tipHue = (hue + 22) % 360
    const sat = isLight ? 78 : 88
    const tipSat = isLight ? 86 : 95
    const rootLight = isLight ? 44 + smoothed * 10 : 52 + smoothed * 14
    const tipLight = isLight ? 52 + smoothed * 14 : 68 + smoothed * 18
    const rootAlpha = isLive ? (isLight ? 0.42 + smoothed * 0.34 : 0.46 + smoothed * 0.34) : isLight ? 0.32 : 0.38
    const tipAlpha = isLive ? (isLight ? 0.8 + smoothed * 0.18 : 0.84 + smoothed * 0.16) : isLight ? 0.56 : 0.64

    const rayGrad = ctx.createLinearGradient(x1, y1, x2, y2)
    rayGrad.addColorStop(0, `hsla(${hue}, ${sat}%, ${rootLight}%, ${rootAlpha})`)
    rayGrad.addColorStop(1, `hsla(${tipHue}, ${tipSat}%, ${tipLight}%, ${tipAlpha})`)

    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.strokeStyle = rayGrad
    ctx.stroke()

    if (isLive && haloPeaks[i] > 0.16) {
      const peakLen = minRayLen + haloPeaks[i] * maxRayExtra
      const dotDist = baseRadius + peakLen + Math.max(4.5, size * 0.014)
      const dx = cx + cos * dotDist
      const dy = cy + sin * dotDist
      const dotRadius = Math.max(1.3, rayWidth * 0.52)
      const dotLight = isLight ? 48 : 80
      const dotAlpha = isLight ? 0.65 + haloPeaks[i] * 0.3 : 0.68 + haloPeaks[i] * 0.32

      ctx.beginPath()
      ctx.arc(dx, dy, dotRadius, 0, Math.PI * 2)
      ctx.fillStyle = `hsla(${tipHue}, 95%, ${dotLight}%, ${dotAlpha})`
      ctx.fill()
    }
  }
}

const refreshHaloColors = (redrawIfIdle = false) => {
  if (typeof document === 'undefined') return
  const styles = getComputedStyle(document.documentElement)
  const p = styles.getPropertyValue('--primary-color-rgb').trim()
  if (p) {
    const parts = p.split(',').map((v) => Number(v.trim()))
    if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
      const [h] = rgbToHsl(parts[0], parts[1], parts[2])
      cachedPrimaryHueDeg = Math.round(h * 360)
    }
  }
  if (
    redrawIfIdle &&
    !haloAnimId &&
    stageStyle.value === 'halo' &&
    !isLowMemoryMode.value &&
    haloCanvasRef.value &&
    syncHaloCanvasSize()
  ) {
    renderHaloFrame(false, 0)
  }
}

const stopHaloLoop = (clearCanvas = false) => {
  if (haloAnimId) {
    cancelAnimationFrame(haloAnimId)
    haloAnimId = 0
  }
  haloSmoothed.fill(0)
  haloPeaks.fill(0)

  if (!haloCanvasRef.value) return
  if (clearCanvas) {
    const ctx = haloCanvasRef.value.getContext('2d')
    ctx?.setTransform(1, 0, 0, 1, 0, 0)
    ctx?.clearRect(0, 0, haloCanvasRef.value.width, haloCanvasRef.value.height)
  } else if (stageStyle.value === 'halo' && !isLowMemoryMode.value && syncHaloCanvasSize()) {
    renderHaloFrame(false, 0)
  }
}

const startHaloLoop = () => {
  if (haloAnimId) {
    cancelAnimationFrame(haloAnimId)
    haloAnimId = 0
  }

  if (stageStyle.value !== 'halo' || !haloCanvasRef.value || isLowMemoryMode.value) {
    stopHaloLoop(true)
    return
  }

  refreshHaloColors(false)
  if (!syncHaloCanvasSize()) return

  if (!playerStore.isPlaying || !analyser.value) {
    stopHaloLoop(false)
    return
  }

  let lastTime = 0

  const renderFrame = (timestamp: number) => {
    if (
      stageStyle.value !== 'halo' ||
      !playerStore.isPlaying ||
      isLowMemoryMode.value ||
      !analyser.value ||
      !haloCanvasRef.value
    ) {
      stopHaloLoop(stageStyle.value !== 'halo' || isLowMemoryMode.value)
      return
    }

    haloAnimId = requestAnimationFrame(renderFrame)

    const fps = settingsStore.visualizationFrameRate || 60
    const interval = 1000 / fps
    if (lastTime === 0) {
      lastTime = timestamp
      renderHaloFrame(true, 1 / fps)
      return
    }
    const elapsed = timestamp - lastTime
    if (elapsed < interval) return
    lastTime = timestamp - (elapsed % interval)

    const dtSec = Math.min(0.05, Math.max(0.004, elapsed / 1000))
    renderHaloFrame(true, dtSec)
  }

  haloAnimId = requestAnimationFrame(renderFrame)
}

watch(
  haloCanvasRef,
  (el) => {
    if (haloResizeObserver) {
      haloResizeObserver.disconnect()
      haloResizeObserver = null
    }
    if (!el || typeof ResizeObserver === 'undefined') return

    haloResizeObserver = new ResizeObserver(() => {
      if (!syncHaloCanvasSize()) return
      if (!haloAnimId && stageStyle.value === 'halo' && !isLowMemoryMode.value) {
        renderHaloFrame(false, 0)
      }
    })
    haloResizeObserver.observe(el)
  },
  { immediate: true, flush: 'post' }
)

watch(
  [stageStyle, () => playerStore.isPlaying, isLowMemoryMode, haloCanvasRef, analyser],
  ([style, , lowMem, canvasEl]) => {
    if (style === 'halo' && !lowMem && canvasEl) {
      startHaloLoop()
    } else {
      stopHaloLoop(true)
    }
  },
  { immediate: true, flush: 'post' }
)

watch(
  [
    paletteVersion,
    () => settingsStore.theme,
    () => settingsStore.accentPalette,
    () => settingsStore.customPrimaryColor
  ],
  () => {
    nextTick(() => refreshHaloColors(true))
  }
)

watch(
  [
    stageStyle,
    showTranslation,
    () => settingsStore.dynamicCoverAccent,
    () => settingsStore.dockStyle,
    () => settingsStore.fontSize
  ],
  () => {
    if (lyrics.value.length > 0) {
      scheduleLayoutRecenter(true)
    }
  }
)

watch(
  lyricsContainerRef,
  (el) => {
    if (lyricsResizeObserver) {
      lyricsResizeObserver.disconnect()
      lyricsResizeObserver = null
    }
    if (!el || typeof ResizeObserver === 'undefined') return

    lastContainerWidth = el.clientWidth
    lastContainerHeight = el.clientHeight

    lyricsResizeObserver = new ResizeObserver(() => {
      if (!lyricsContainerRef.value) return
      const nextWidth = lyricsContainerRef.value.clientWidth
      const nextHeight = lyricsContainerRef.value.clientHeight
      if (
        Math.abs(nextWidth - lastContainerWidth) > 1 ||
        Math.abs(nextHeight - lastContainerHeight) > 1
      ) {
        lastContainerWidth = nextWidth
        lastContainerHeight = nextHeight
        if (!isUserScrolling.value && lyrics.value.length > 0) {
          scrollToCurrentLine({ immediate: true })
        }
      }
    })
    lyricsResizeObserver.observe(el)
  },
  { immediate: true, flush: 'post' }
)

watch(() => playerStore.currentSong?.id, loadLyrics, { immediate: true })
watch(() => playerStore.currentTime, (time) => updateCurrentLine(time))

onMounted(() => {
  refreshHaloColors(true)
  window.addEventListener('memory-optimization:restore-ui', handleRestoreUI)
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  stopHaloLoop(true)
  if (haloResizeObserver) {
    haloResizeObserver.disconnect()
    haloResizeObserver = null
  }
  cancelPendingRecenter()
  if (lyricsResizeObserver) {
    lyricsResizeObserver.disconnect()
    lyricsResizeObserver = null
  }
  window.removeEventListener('memory-optimization:restore-ui', handleRestoreUI)
  window.removeEventListener('keydown', handleKeydown)
  if (scrollTimeout) clearTimeout(scrollTimeout)
  if (starBurstTimer) clearTimeout(starBurstTimer)

  lyrics.value = []
  lyricLineRefs.value = []

  if (window.electron?.window?.clearMemoryCache) {
    console.log('[Lyrics] Unmounted, triggering memory cache cleanup')
    window.electron.window.clearMemoryCache()
  }
})
</script>

<style lang="scss" scoped>
.lyrics-view {
  height: 100%;
  position: relative;
  padding-bottom: var(--player-height);
  box-sizing: border-box;

  &.dock-floating {
    padding-bottom: 108px;
  }

  &.dock-orbital {
    padding-bottom: 45px;
  }

  &.is-light {
    .lyrics-bg {
      filter: blur(56px) saturate(1.15) brightness(1.08);
      opacity: 0.34;
    }

    .lyrics-bg-scrim {
      background: radial-gradient(
        circle at 30% 45%,
        rgba(var(--bg-primary-rgb), 0.56) 0%,
        rgba(var(--bg-primary-rgb), 0.86) 100%
      );
    }

    .lyric-line.active .lyric-main {
      text-shadow: 0 0 18px rgba(var(--primary-color-rgb), 0.18);
    }

    .halo-spectrum-glow {
      opacity: 0.2;

      &.playing {
        opacity: 0.34;
      }
    }

    .halo-cover {
      border-color: rgba(255, 255, 255, 0.72);
      box-shadow:
        0 14px 34px rgba(15, 23, 42, 0.22),
        0 0 0 1px rgba(15, 23, 42, 0.06);
    }
  }
}

.lyrics-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.lyrics-bg {
  position: absolute;
  inset: -60px;
  background-size: cover;
  background-position: center;
  filter: blur(56px) saturate(1.25) brightness(0.36);
  z-index: 0;
  transition: background-image 0.6s ease;
}

.lyrics-bg-scrim {
  position: absolute;
  inset: 0;
  z-index: 0;
  background: radial-gradient(circle at 30% 45%, transparent 0%, rgba(var(--bg-primary-rgb), 0.58) 100%);
  transition: background 0.6s ease;
}

// ==================== 顶部控制栏 ====================
.stage-topbar {
  position: relative;
  z-index: 5;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 28px 6px;
}

.stage-controls {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  max-width: calc(100% - 52px);
  gap: 4px;
  padding: 4px;
  border-radius: 9999px;
}

.stage-mode-btn,
.stage-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: none;
  border-radius: 9999px;
  background: transparent;
  color: $text-secondary;
  font-size: 12px;
  font-weight: $font-weight-medium;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: $text-primary;
    background: var(--bg-hover);
  }

  &.active {
    color: $primary-color;
    background: rgba(var(--primary-color-rgb), 0.16);
    font-weight: $font-weight-semibold;
  }

  .color-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: $gradient-primary;
  }
}

.controls-divider {
  width: 1px;
  height: 14px;
  background: var(--border-color-light);
  margin: 0 2px;
}

.close-stage-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: $text-secondary;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: $text-primary;
    transform: translateY(2px);
    border-color: rgba(var(--primary-color-rgb), 0.45);
  }
}

// ==================== 分栏舞台 ====================
.stage-layout {
  position: relative;
  z-index: 2;
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(320px, 44%) 1fr;
  grid-template-rows: minmax(0, 1fr);
  align-items: center;
  gap: clamp(20px, 4vw, 56px);
  padding: 0 clamp(24px, 5vw, 72px) 16px;

  &.is-minimal {
    grid-template-columns: 1fr;
    max-width: 900px;
    width: 100%;
    margin: 0 auto;
  }
}

@media (max-width: 880px) {
  .stage-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(0, 1fr);
    gap: 12px;
  }

  .halo-stage {
    width: clamp(248px, 56vw, 310px);
    height: clamp(248px, 56vw, 310px);
  }
}

.art-stage {
  min-height: 0;
  align-self: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
}

.stage-visual-frame {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.22s ease;
}

// ============ Vinyl 黑胶唱机 ============
.vinyl-turntable {
  position: relative;
  width: clamp(248px, 27vw, 336px);
  height: clamp(248px, 27vw, 336px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.turntable-halo {
  position: absolute;
  inset: -16px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(var(--primary-color-rgb), 0.34) 0%,
    rgba(var(--accent-color-rgb), 0.14) 55%,
    transparent 74%
  );
  filter: blur(22px);
  opacity: 0.45;
  transition: opacity 0.6s ease, transform 0.6s ease;

  &.active {
    opacity: 0.95;
    transform: scale(1.06);
  }
}

.vinyl-platter {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    #1f2029 0%,
    #0e0f14 48%,
    #161821 62%,
    #0a0b10 82%,
    #040407 100%
  );
  box-shadow:
    0 24px 54px rgba(0, 0, 0, 0.68),
    inset 0 0 0 2px rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: vinyl-spin 18s linear infinite;
  animation-play-state: paused;

  &.spinning {
    animation-play-state: running;
  }

  .vinyl-grooves {
    position: absolute;
    inset: 14px;
    border-radius: 50%;
    background: repeating-radial-gradient(
      circle,
      rgba(255, 255, 255, 0.03) 0px,
      rgba(255, 255, 255, 0.03) 1px,
      transparent 2px,
      transparent 5px
    );
    pointer-events: none;
  }

  .vinyl-sheen {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: conic-gradient(
      from 35deg,
      rgba(255, 255, 255, 0.12) 0deg,
      transparent 52deg,
      transparent 175deg,
      rgba(255, 255, 255, 0.08) 215deg,
      transparent 275deg,
      rgba(255, 255, 255, 0.12) 360deg
    );
    mix-blend-mode: screen;
    pointer-events: none;
  }

  .vinyl-label {
    position: relative;
    z-index: 1;
    width: 52%;
    height: 52%;
    border-radius: 50%;
    overflow: hidden;
    border: 4px solid rgba(255, 255, 255, 0.12);
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.6);
    background: $gradient-card;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .cover-placeholder {
      font-size: 46px;
      color: $text-muted;
    }
  }
}

.tonearm {
  position: absolute;
  top: -10px;
  right: -4px;
  z-index: 4;
  transform-origin: 14px 14px;
  transform: rotate(-16deg);
  transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;

  &.playing {
    transform: rotate(14deg);
  }

  .tonearm-pivot {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: radial-gradient(circle, #e2e8f0 0%, #64748b 75%, #1e293b 100%);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45);
  }

  .tonearm-shaft {
    width: 5px;
    height: 118px;
    margin: -4px auto 0;
    border-radius: 4px;
    background: linear-gradient(90deg, #64748b, #e2e8f0, #475569);
    transform: rotate(14deg);
    transform-origin: top center;
  }

  .tonearm-head {
    width: 14px;
    height: 24px;
    margin-left: -18px;
    margin-top: -6px;
    border-radius: 4px;
    background: linear-gradient(135deg, var(--primary-color), #1e293b);
    transform: rotate(28deg);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.5);
  }
}

// ============ Halo 径向频谱渐变 ============
.halo-stage {
  position: relative;
  width: clamp(308px, 31vw, 384px);
  height: clamp(308px, 31vw, 384px);
  max-width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.halo-spectrum-glow {
  position: absolute;
  z-index: 0;
  width: 68%;
  height: 68%;
  border-radius: 50%;
  background: conic-gradient(
    #38bdf8,
    #6366f1,
    #a855f7,
    #ec4899,
    #f59e0b,
    #10b981,
    #22d3ee,
    #38bdf8
  );
  filter: blur(28px);
  opacity: 0.28;
  transition: opacity 0.45s ease;
  animation: vinyl-spin 20s linear infinite;
  animation-play-state: paused;
  pointer-events: none;

  &.playing {
    opacity: 0.5;
    animation-play-state: running;
  }
}

.halo-canvas {
  position: absolute;
  z-index: 2;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.halo-pulse-ring {
  position: absolute;
  z-index: 1;
  width: 59.5%;
  height: 59.5%;
  border-radius: 50%;
  padding: 2px;
  background: conic-gradient(
    #38bdf8,
    #6366f1,
    #a855f7,
    #ec4899,
    #f59e0b,
    #10b981,
    #22d3ee,
    #38bdf8
  );
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  mask-composite: exclude;
  opacity: 0.52;
  transition: opacity 0.4s ease;
  animation: vinyl-spin 16s linear infinite;
  animation-play-state: paused;
  pointer-events: none;

  &.playing {
    opacity: 0.92;
    animation-play-state: running;
  }
}

.halo-cover {
  position: relative;
  z-index: 3;
  width: 56%;
  height: 56%;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.55);
  background: $gradient-card;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: vinyl-spin 26s linear infinite;
  animation-play-state: paused;

  &.spinning {
    animation-play-state: running;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .cover-placeholder {
    font-size: 60px;
    color: $text-muted;
  }
}

// ============ Poster 立体海报 ============
.poster-stage {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.poster-card {
  position: relative;
  width: clamp(248px, 27vw, 330px);
  height: clamp(248px, 27vw, 330px);
  border-radius: 26px;
  overflow: hidden;
  background: $gradient-card;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow:
    0 28px 58px -18px rgba(0, 0, 0, 0.65),
    0 0 36px -12px rgba(var(--primary-color-rgb), 0.35);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .cover-placeholder {
    font-size: 72px;
    color: $text-muted;
  }

  .poster-glare {
    position: absolute;
    inset: 0;
    background: radial-gradient(
      circle at var(--glare-x, 50%) var(--glare-y, 50%),
      rgba(255, 255, 255, 0.22) 0%,
      transparent 55%
    );
    opacity: var(--tilt-hover, 0);
    transition: opacity 0.25s ease;
    pointer-events: none;
  }
}

.poster-reflection {
  width: 82%;
  height: 36px;
  margin-top: 8px;
  border-radius: 20px;
  background-size: cover;
  background-position: bottom center;
  transform: scaleY(-1);
  opacity: 0.22;
  filter: blur(10px);
  mask-image: linear-gradient(to bottom, black 0%, transparent 100%);
  pointer-events: none;
}

// ============ 双击收藏特效 ============
.favorite-burst {
  position: absolute;
  z-index: 10;
  font-size: 64px;
  color: #facc15;
  filter: drop-shadow(0 0 20px rgba(250, 204, 21, 0.8));
  pointer-events: none;
}

.burst-enter-active {
  transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.burst-leave-active {
  transition: all 0.3s ease;
}

.burst-enter-from {
  opacity: 0;
  transform: scale(0.4);
}

.burst-leave-to {
  opacity: 0;
  transform: scale(1.45);
}

// ============ 歌曲信息与快捷操作 ============
.track-meta {
  text-align: center;
  max-width: min(460px, 100%);

  .track-title {
    font-size: clamp(1.35rem, 2.2vw, 1.8rem);
    font-weight: $font-weight-bold;
    color: $text-primary;
    margin-bottom: 6px;
    line-height: 1.25;
  }

  .track-sub {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 16px;
  }

  .artist-name {
    font-size: $font-size-md;
    color: $text-secondary;
  }

  .album-pill {
    padding: 2px 10px;
    border-radius: 9999px;
    background: rgba(var(--primary-color-rgb), 0.14);
    border: 1px solid rgba(var(--primary-color-rgb), 0.24);
    color: $text-secondary;
    font-size: 11px;
    max-width: min(320px, 100%);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.stage-quick-actions {
  display: inline-flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 10px;
}

.quick-action-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: 9999px;
  border: 1px solid var(--surface-border);
  background: var(--surface-bg);
  backdrop-filter: blur(14px);
  color: $text-secondary;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: $text-primary;
    border-color: var(--border-color-active);
    transform: translateY(-1px);
  }

  &.active {
    color: #facc15;
    border-color: rgba(250, 204, 21, 0.45);
    background: rgba(250, 204, 21, 0.12);
  }
}

.quick-play-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  padding: 0 18px;
  border-radius: 9999px;
  border: none;
  background: $gradient-primary;
  color: #ffffff;
  font-size: 13px;
  font-weight: $font-weight-semibold;
  cursor: pointer;
  box-shadow: 0 8px 20px -6px rgba(var(--primary-color-rgb), 0.65);
  transition: all 0.2s ease;

  &:hover {
    transform: scale(1.04);
    box-shadow: var(--shadow-glow);
  }
}

// ==================== 右侧歌词舞台 ====================
.lyrics-stage {
  align-self: stretch;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.minimal-header {
  text-align: center;
  padding: 6px 0 14px;

  .track-title {
    font-size: $font-size-xl;
    font-weight: $font-weight-bold;
    margin-bottom: 4px;
  }

  .track-artist {
    font-size: $font-size-md;
    color: $text-secondary;
  }
}

.lyrics-content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  overflow-anchor: none;
  scroll-behavior: auto;
  position: relative;
  mask-image: linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%);

  &::-webkit-scrollbar {
    display: none;
  }

  scrollbar-width: none;
}

.lyrics-scroll {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 100%;
  padding: 46vh 12px;
  gap: 14px;

  .is-minimal & {
    align-items: center;
  }
}

.lyric-line {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 6px 14px;
  border-radius: 14px;
  cursor: pointer;
  transition:
    transform 0.34s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.3s ease,
    background 0.2s ease;
  opacity: 0.42;

  .is-minimal & {
    justify-content: center;
    text-align: center;
  }

  .seek-time-pill {
    flex-shrink: 0;
    padding: 2px 8px;
    border-radius: 9999px;
    background: rgba(var(--primary-color-rgb), 0.18);
    color: $primary-color;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    opacity: 0;
    transform: translateX(-4px);
    transition: all 0.18s ease;

    .is-minimal & {
      position: absolute;
      left: 16px;
    }
  }

  &:hover {
    opacity: 0.92;
    background: rgba(var(--primary-color-rgb), 0.08);

    .seek-time-pill {
      opacity: 1;
      transform: translateX(0);
    }
  }

  &.near {
    opacity: 0.68;
  }

  &.active {
    opacity: 1;

    .lyric-main {
      font-size: clamp(1.35rem, 2.2vw, 1.75rem);
      font-weight: $font-weight-bold;
      color: $text-primary;
      text-shadow: 0 0 24px rgba(var(--primary-color-rgb), 0.35);
    }

    .lyric-translation {
      color: $text-secondary;
      opacity: 1;
    }
  }

  .lyric-text-group {
    min-width: 0;
  }

  .lyric-main {
    font-size: clamp(1.05rem, 1.5vw, 1.25rem);
    line-height: 1.5;
    color: $text-secondary;
    transition:
      color 0.28s ease,
      text-shadow 0.28s ease;
  }

  .lyric-translation {
    font-size: $font-size-md;
    line-height: 1.45;
    color: $text-muted;
    opacity: 0.82;
    margin-top: 4px;
    transition:
      color 0.28s ease,
      opacity 0.28s ease;
  }
}

.no-lyrics,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 260px;
  color: $text-muted;
  gap: 14px;

  .no-lyrics-orb,
  .empty-orb {
    width: 82px;
    height: 82px;
    border-radius: 50%;
    background: $gradient-card;
    border: 1px solid var(--surface-border);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 36px;
    color: $primary-color;
  }
}
</style>
