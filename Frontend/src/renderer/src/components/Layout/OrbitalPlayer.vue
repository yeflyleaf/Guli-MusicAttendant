<template>
  <aside
    ref="anchorRef"
    class="orbital-player-anchor"
    :class="{
      expanded: isExpanded,
      dragging: isDraggingIsland,
      'queue-shifted': !hasCustomPos && playerStore.showQueue,
      'is-light': isLightTheme,
      'is-pinned': isPinned
    }"
    :style="anchorStyle"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <!-- 径向悬浮时间预览胶囊 -->
    <transition name="orbital-fade">
      <div
        v-if="showScrubPreview"
        dir="ltr"
        class="orbital-time-halo craft-surface"
      >
        <span class="time-current">{{ formatDuration(previewTime) }}</span>
        <span class="time-sep">/</span>
        <span class="time-total">{{ formatDuration(playerStore.duration) }}</span>
      </div>
    </transition>

    <!-- 中心唱盘与星轨舞台 -->
    <div
      dir="ltr"
      class="orbital-stage"
      @pointerdown="handleIslandPointerDown"
    >
      <!-- 唱盘专用对比光晕底盘（确保任何主题背景上都清晰脱颖而出） -->
      <div class="orbital-contrast-corona" aria-hidden="true"></div>

      <!-- 实时音频径向频谱画布 -->
      <canvas
        v-show="playerStore.isPlaying && settingsStore.visualizerEnabled && !isLowMemoryMode"
        ref="canvasRef"
        class="orbital-visualizer-canvas"
        width="248"
        height="248"
      ></canvas>

      <!-- 展开后的轨道半透明弧环 -->
      <svg
        class="orbital-halo-track"
        viewBox="0 0 248 248"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="orbitalTrackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" :stop-color="orbitalPalette.primaryHex" stop-opacity="0.78" />
            <stop offset="50%" :stop-color="orbitalPalette.accentHex" stop-opacity="0.45" />
            <stop offset="100%" :stop-color="orbitalPalette.primaryHex" stop-opacity="0.78" />
          </linearGradient>
        </defs>
        <circle
          class="halo-outer-ring"
          cx="124"
          cy="124"
          r="96"
          fill="none"
          stroke="url(#orbitalTrackGrad)"
          stroke-width="1.5"
          stroke-dasharray="4 7"
        />
        <circle
          class="halo-inner-ring"
          cx="124"
          cy="124"
          r="96"
          fill="none"
          :stroke="orbitalPalette.primaryHex"
          stroke-width="34"
          stroke-opacity="0.08"
        />
      </svg>

      <!-- 弧形卫星控制翼（8 颗环绕按键） -->
      <div
        class="orbital-satellites"
        :class="{ interactive: satellitesInteractive, settled: satellitesSettled }"
      >
        <!-- -148° 播放模式 -->
        <el-tooltip :content="playModeText" placement="top" :show-after="260">
          <button
            type="button"
            class="orbital-satellite sat-sm"
            style="--sat-x: -81px; --sat-y: -51px; --sat-delay: 0ms"
            :aria-label="playModeText"
            @click.stop="playerStore.togglePlayMode"
          >
            <el-icon><component :is="playModeIcon" /></el-icon>
          </button>
        </el-tooltip>

        <!-- 180° 上一首 -->
        <el-tooltip :content="$t('player.previous')" placement="left" :show-after="260">
          <button
            type="button"
            class="orbital-satellite sat-md"
            style="--sat-x: -96px; --sat-y: 0px; --sat-delay: 28ms"
            :class="{ disabled: !playerStore.hasPrevious }"
            :disabled="!playerStore.hasPrevious"
            :aria-label="$t('player.previous')"
            @click.stop="playerStore.previous"
          >
            <el-icon><CaretLeft /></el-icon>
          </button>
        </el-tooltip>

        <!-- 152° 收藏切换 -->
        <el-tooltip :content="$t('nav.favorites')" placement="left" :show-after="260">
          <button
            type="button"
            class="orbital-satellite sat-sm"
            style="--sat-x: -85px; --sat-y: 45px; --sat-delay: 52ms"
            :class="{ 'is-fav': playerStore.isFavorite, disabled: !playerStore.currentSong }"
            :disabled="!playerStore.currentSong"
            :aria-label="$t('nav.favorites')"
            @click.stop="handleToggleFavorite"
          >
            <el-icon>
              <StarFilled v-if="playerStore.isFavorite" />
              <Star v-else />
            </el-icon>
          </button>
        </el-tooltip>

        <!-- -114° 可视化风格切换 -->
        <el-tooltip :content="visualizerCycleTooltip" placement="top" :show-after="260">
          <button
            type="button"
            class="orbital-satellite sat-xs"
            style="--sat-x: -39px; --sat-y: -88px; --sat-delay: 72ms"
            :class="{ active: settingsStore.visualizerEnabled }"
            :aria-label="visualizerCycleTooltip"
            @click.stop="cycleVisualizerStyle"
          >
            <el-icon><DataAnalysis /></el-icon>
          </button>
        </el-tooltip>

        <!-- -66° 音量控制 -->
        <el-popover
          trigger="hover"
          placement="top"
          :width="68"
          :offset="12"
          :show-after="220"
          :hide-after="220"
          :disabled="!isExpanded || isDraggingIsland"
          popper-class="orbital-volume-popper"
          :popper-style="volumePopperStyle"
          @before-enter="handleVolumePopoverShow"
          @after-leave="handleVolumePopoverHide"
        >
          <template #reference>
            <button
              type="button"
              class="orbital-satellite sat-xs"
              :class="{ muted: isVolumeMuted }"
              style="--sat-x: 39px; --sat-y: -88px; --sat-delay: 92ms"
              :aria-label="$t('player.volume')"
              @click.stop="playerStore.toggleMute"
              @wheel.prevent="handleVolumeWheel"
            >
              <el-icon><component :is="volumeIcon" /></el-icon>
            </button>
          </template>
          <div
            class="orbital-volume-pod"
            :class="{ 'is-muted': isVolumeMuted }"
            @wheel.prevent="handleVolumeWheel"
          >
            <span class="vol-percent">{{ volumePercent }}%</span>
            <div class="vol-slider-stage">
              <div class="vol-ticks" aria-hidden="true">
                <i></i><i></i><i></i><i></i><i></i>
              </div>
              <el-slider
                v-model="volumePercent"
                vertical
                height="110px"
                :show-tooltip="false"
                class="orbital-vol-slider"
              />
            </div>
            <button
              type="button"
              class="vol-mute-btn"
              :aria-label="$t('player.volume')"
              @click.stop="playerStore.toggleMute"
            >
              <el-icon><component :is="volumeIcon" /></el-icon>
            </button>
          </div>
        </el-popover>

        <!-- -32° 歌词舞台 -->
        <el-tooltip :content="$t('nav.lyrics')" placement="top" :show-after="260">
          <button
            type="button"
            class="orbital-satellite sat-sm"
            style="--sat-x: 81px; --sat-y: -51px; --sat-delay: 112ms"
            :class="{ active: playerStore.showLyrics }"
            :aria-label="$t('nav.lyrics')"
            @click.stop="toggleLyrics"
          >
            <el-icon><LyricsStageIcon /></el-icon>
          </button>
        </el-tooltip>

        <!-- 0° 下一首 -->
        <el-tooltip :content="$t('player.next')" placement="right" :show-after="260">
          <button
            type="button"
            class="orbital-satellite sat-md"
            style="--sat-x: 96px; --sat-y: 0px; --sat-delay: 132ms"
            :class="{ disabled: !playerStore.hasNext }"
            :disabled="!playerStore.hasNext"
            :aria-label="$t('player.next')"
            @click.stop="playerStore.next"
          >
            <el-icon><CaretRight /></el-icon>
          </button>
        </el-tooltip>

        <!-- +28° 播放队列 -->
        <el-tooltip :content="`${$t('player.playQueue')} (${playerStore.queueLength})`" placement="right" :show-after="260">
          <button
            type="button"
            class="orbital-satellite sat-sm queue-sat"
            style="--sat-x: 85px; --sat-y: 45px; --sat-delay: 152ms"
            :class="{ active: playerStore.showQueue }"
            :aria-label="$t('player.playQueue')"
            @click.stop="playerStore.toggleQueue"
          >
            <el-icon><List /></el-icon>
            <span v-if="playerStore.queueLength > 0" class="sat-badge">{{ playerStore.queueLength }}</span>
          </button>
        </el-tooltip>
      </div>

      <!-- 360° 交互式 SVG 圆形进度环 -->
      <svg
        ref="ringSvgRef"
        class="orbital-progress-svg"
        viewBox="0 0 140 140"
      >
        <defs>
          <linearGradient id="orbitalRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" :stop-color="orbitalPalette.primaryHex" />
            <stop offset="100%" :stop-color="orbitalPalette.accentHex" />
          </linearGradient>
        </defs>

        <!-- 高对比深邃托环底盘 -->
        <circle
          class="ring-bezel-bg"
          cx="70"
          cy="70"
          :r="RING_RADIUS"
          fill="none"
          stroke-width="11"
        />

        <!-- 精细刻度外环 -->
        <circle
          cx="70"
          cy="70"
          r="66"
          fill="none"
          :stroke="orbitalPalette.primaryHex"
          stroke-opacity="0.48"
          stroke-width="1.2"
          stroke-dasharray="2 7"
        />

        <!-- 轨道底色环 -->
        <circle
          class="ring-track"
          cx="70"
          cy="70"
          :r="RING_RADIUS"
          fill="none"
          stroke-width="4"
        />

        <!-- 实时播放进度弧 -->
        <circle
          class="ring-progress"
          cx="70"
          cy="70"
          :r="RING_RADIUS"
          fill="none"
          stroke="url(#orbitalRingGrad)"
          stroke-width="4.6"
          stroke-linecap="round"
          :stroke-dasharray="RING_CIRCUMFERENCE"
          :stroke-dashoffset="ringDashOffset"
          transform="rotate(-90 70 70)"
        />

        <!-- 发光指针节点 -->
        <circle
          v-if="playerStore.duration > 0"
          class="ring-knob"
          :cx="knobPos.x"
          :cy="knobPos.y"
          :r="isScrubbing || isHoveringRing ? 5.2 : 3.6"
        />

        <!-- 透明粗触控热区（仅环线上可点击拖拽，不阻挡中央唱盘） -->
        <circle
          class="scrub-ring-hit"
          cx="70"
          cy="70"
          :r="RING_RADIUS"
          fill="none"
          stroke="transparent"
          stroke-width="18"
          pointer-events="stroke"
          @pointerdown.stop="handleRingPointerDown"
          @pointermove="handleRingPointerMove"
          @pointerleave="handleRingPointerLeave"
        />
      </svg>

      <!-- 中央黑胶唱盘主体（可点击播/停，可拖拽整座星轨岛） -->
      <div
        class="orbital-vinyl-core"
        :class="{ playing: playerStore.isPlaying && !!playerStore.currentSong }"
        v-tooltip="playerStore.currentSong ? undefined : $t('home.spinRandom')"
        @click.stop="handleDiscClick"
      >
        <div class="micro-tonearm" :class="{ active: playerStore.isPlaying && !!playerStore.currentSong }"></div>

        <div class="vinyl-platter" :class="{ spinning: playerStore.isPlaying && !!playerStore.currentSong }">
          <div class="vinyl-grooves"></div>
          <div class="vinyl-sheen"></div>

          <div class="vinyl-cover">
            <img
              v-if="coverUrl"
              :key="`orbital-cover-${playerStore.currentSong?.id}-${refreshKey}`"
              :src="coverUrl"
              alt=""
              draggable="false"
            />
            <div v-else class="vinyl-placeholder">
              <el-icon><Headset /></el-icon>
            </div>
          </div>

          <div class="vinyl-hover-veil">
            <el-icon>
              <VideoPause v-if="playerStore.isPlaying" />
              <VideoPlay v-else />
            </el-icon>
          </div>
        </div>
      </div>
    </div>

    <!-- 唱盘下方悬浮铭牌（曲名 / 歌手 / 图钉锁定 / 归位） -->
    <div
      class="orbital-crest craft-surface"
      @pointerdown.stop="handleIslandPointerDown"
      @dblclick.stop="resetCustomPosition"
    >
      <span
        class="crest-status-dot"
        :class="{ live: playerStore.isPlaying, idle: !playerStore.currentSong }"
      ></span>

      <button
        type="button"
        class="crest-track-btn"
        v-tooltip="$t('player.orbitalDragHint')"
        @click.stop="handleCrestTrackClick"
      >
        <span class="crest-title truncate" dir="auto">
          {{ playerStore.currentSong ? formatTrackTitle(playerStore.currentSong.title) : $t('home.spinRandom') }}
        </span>
        <span v-if="playerStore.currentSong" class="crest-artist truncate" dir="auto">
          {{ formatArtist(playerStore.currentSong.artist) }}
        </span>
      </button>

      <div class="crest-tools" @dblclick.stop>
        <button
          v-if="hasCustomPos"
          type="button"
          class="crest-tool-btn"
          v-tooltip="$t('player.orbitalResetPos')"
          :aria-label="$t('player.orbitalResetPos')"
          @click.stop="resetCustomPosition"
        >
          <el-icon><Aim /></el-icon>
        </button>

        <button
          type="button"
          class="crest-tool-btn"
          :class="{ active: isPinned }"
          v-tooltip="isPinned ? $t('player.orbitalUnpin') : $t('player.orbitalPin')"
          :aria-label="isPinned ? $t('player.orbitalUnpin') : $t('player.orbitalPin')"
          @click.stop="togglePin"
        >
          <svg viewBox="0 0 16 16" fill="none" class="pin-svg" aria-hidden="true">
            <path
              d="M5.5 2.5H10.5L9.8 6.8L12 9V10.2H8.5V14L8 14.6L7.5 14V10.2H4V9L6.2 6.8L5.5 2.5Z"
              :fill="isPinned ? 'currentColor' : 'none'"
              stroke="currentColor"
              stroke-width="1.25"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { LyricsStageIcon } from '@/components/Icons/LyricsStageIcon'
import { VolumeHigh, VolumeLow, VolumeMedium, VolumeMute } from '@/components/Icons/VolumeIcons'
import { useAudio } from '@/hooks/useAudio'
import { activeColorState, paletteVersion } from '@/hooks/useDynamicTheme'
import { isLowMemoryMode } from '@/hooks/useMemoryOptimization'
import { useVisualizerControls } from '@/hooks/useVisualizerControls'
import { useLibraryStore } from '@/store/library.store'
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import { rgbToHsl } from '@/utils/cover-color'
import { formatArtist, formatDuration, formatTrackTitle } from '@/utils/format'
import { hexToRgbTuple, resolveOrbitalContrastPalette } from '@/utils/palettes'
import {
  Aim,
  CaretLeft,
  CaretRight,
  DataAnalysis,
  Headset,
  List,
  Refresh,
  RefreshRight,
  Sort,
  Star,
  StarFilled,
  Switch,
  VideoPause,
  VideoPlay
} from '@element-plus/icons-vue'
import { type StyleValue, computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const STORAGE_POS_KEY = 'guli-orbital-pos'
const STORAGE_PIN_KEY = 'guli-orbital-pinned'
const RING_RADIUS = 60
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

const playerStore = usePlayerStore()
const libraryStore = useLibraryStore()
const settingsStore = useSettingsStore()
const { t } = useI18n()
const { seek, setVolume, analyser } = useAudio(false)

const isLightTheme = computed(() => {
  return settingsStore.theme === 'light' || settingsStore.theme === 'sugarland'
})

const orbitalPalette = computed(() => {
  return resolveOrbitalContrastPalette(
    settingsStore.theme,
    activeColorState.value.primaryHex,
    activeColorState.value.accentHex,
    activeColorState.value.atmosphereHex
  )
})

const coverUrl = computed(() => {
  const path = playerStore.currentSong?.cover_path
  if (path && path.length > 5) {
    return `local-image://${path.replace(/\\/g, '/')}`
  }
  return ''
})

// ==================== 展开与图钉锁定状态 ====================
const isHovered = ref(false)
const isPinned = ref(false)
const volumePopoverOpen = ref(false)
const isScrubbing = ref(false)
let hoverLeaveTimer: number | null = null

try {
  isPinned.value = localStorage.getItem(STORAGE_PIN_KEY) === 'true'
} catch {
  isPinned.value = false
}

const isExpanded = computed(() => {
  return isHovered.value || isPinned.value || volumePopoverOpen.value || isScrubbing.value
})

const satellitesInteractive = ref(isExpanded.value)
const satellitesSettled = ref(isExpanded.value)
let satellitesInteractiveTimer: number | null = null
let satellitesSettledTimer: number | null = null

const clearSatelliteTimers = () => {
  if (satellitesInteractiveTimer !== null) {
    clearTimeout(satellitesInteractiveTimer)
    satellitesInteractiveTimer = null
  }
  if (satellitesSettledTimer !== null) {
    clearTimeout(satellitesSettledTimer)
    satellitesSettledTimer = null
  }
}

watch(isExpanded, (expanded) => {
  clearSatelliteTimers()
  if (expanded) {
    satellitesInteractiveTimer = window.setTimeout(() => {
      satellitesInteractive.value = true
      satellitesInteractiveTimer = null
    }, 220)
    satellitesSettledTimer = window.setTimeout(() => {
      satellitesSettled.value = true
      satellitesSettledTimer = null
    }, 540)
  } else {
    satellitesInteractive.value = false
    satellitesSettled.value = false
  }
})

const handleMouseEnter = () => {
  if (hoverLeaveTimer !== null) {
    clearTimeout(hoverLeaveTimer)
    hoverLeaveTimer = null
  }
  isHovered.value = true
}

const handleMouseLeave = () => {
  if (hoverLeaveTimer !== null) {
    clearTimeout(hoverLeaveTimer)
  }
  hoverLeaveTimer = window.setTimeout(() => {
    isHovered.value = false
    hoverLeaveTimer = null
  }, 260)
}

const handleVolumePopoverShow = () => {
  volumePopoverOpen.value = true
}

const handleVolumePopoverHide = () => {
  volumePopoverOpen.value = false
}

const togglePin = () => {
  isPinned.value = !isPinned.value
  try {
    localStorage.setItem(STORAGE_PIN_KEY, String(isPinned.value))
  } catch {
    // 忽略本地存储写入失败
  }
}

// ==================== 自由拖拽位置管理 ====================
const anchorRef = ref<HTMLElement | null>(null)
const customPos = ref<{ x: number; y: number } | null>(null)
const isDraggingIsland = ref(false)
let suppressNextDiscClick = false
let dragStartPointerX = 0
let dragStartPointerY = 0
let dragOriginX = 0
let dragOriginY = 0
let activeDragPointerId: number | null = null

const clampPosition = (x: number, y: number): { x: number; y: number } => {
  const minX = 132
  const maxX = Math.max(minX, window.innerWidth - 132)
  const minY = 140
  const maxY = Math.max(minY, window.innerHeight - 104)
  return {
    x: Math.min(maxX, Math.max(minX, x)),
    y: Math.min(maxY, Math.max(minY, y))
  }
}

const loadSavedPosition = () => {
  try {
    const raw = localStorage.getItem(STORAGE_POS_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as { x?: unknown; y?: unknown }
    if (typeof parsed.x === 'number' && typeof parsed.y === 'number' && Number.isFinite(parsed.x) && Number.isFinite(parsed.y)) {
      customPos.value = clampPosition(parsed.x, parsed.y)
    }
  } catch {
    customPos.value = null
  }
}

const saveCustomPosition = (pos: { x: number; y: number } | null) => {
  try {
    if (pos) {
      localStorage.setItem(STORAGE_POS_KEY, JSON.stringify(pos))
    } else {
      localStorage.removeItem(STORAGE_POS_KEY)
    }
  } catch {
    // 忽略本地存储写入失败
  }
}

const hasCustomPos = computed(() => customPos.value !== null)

const orbitalCssVars = computed<Record<string, string>>(() => {
  const p = orbitalPalette.value
  return {
    '--orbital-primary': p.primaryHex,
    '--orbital-accent': p.accentHex,
    '--orbital-primary-rgb': p.primaryRgb,
    '--orbital-accent-rgb': p.accentRgb,
    '--orbital-gradient': `linear-gradient(135deg, ${p.primaryHex} 0%, ${p.accentHex} 100%)`,
    '--orbital-shell-bg': p.shellBg,
    '--orbital-shell-border': p.shellBorder,
    '--orbital-crest-bg': p.crestBg,
    '--orbital-platter-bg': p.platterBg,
    '--orbital-veil-bg': p.veilBg,
    '--orbital-text': p.textPrimary,
    '--orbital-text-muted': p.textMuted,
    '--orbital-track': p.trackStroke,
    '--orbital-halo-shadow': p.haloShadow
  }
})

const anchorStyle = computed(() => {
  if (!customPos.value) {
    return orbitalCssVars.value
  }
  return {
    ...orbitalCssVars.value,
    left: `${customPos.value.x}px`,
    top: `${customPos.value.y}px`,
    bottom: 'auto',
    transform: 'translate(-50%, -50%)'
  }
})

const volumePopperStyle = computed<StyleValue>(
  () =>
    ({
      ...orbitalCssVars.value,
      minWidth: '68px'
    }) as StyleValue
)

const resetCustomPosition = () => {
  customPos.value = null
  saveCustomPosition(null)
}

const handleIslandPointerDown = (event: PointerEvent) => {
  if (event.button !== 0) return
  const target = event.target as HTMLElement | null
  if (target?.closest('.orbital-satellite, .scrub-ring-hit, .crest-tools, .crest-tool-btn, .el-popover')) {
    return
  }

  const anchorEl = anchorRef.value
  if (!anchorEl) return

  const rect = anchorEl.getBoundingClientRect()
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + 86

  activeDragPointerId = event.pointerId
  dragStartPointerX = event.clientX
  dragStartPointerY = event.clientY
  dragOriginX = customPos.value ? customPos.value.x : centerX
  dragOriginY = customPos.value ? customPos.value.y : centerY
  isDraggingIsland.value = false

  window.addEventListener('pointermove', handleIslandPointerMove)
  window.addEventListener('pointerup', handleIslandPointerUp)
  window.addEventListener('pointercancel', handleIslandPointerUp)
}

const handleIslandPointerMove = (event: PointerEvent) => {
  if (activeDragPointerId !== event.pointerId) return
  const dx = event.clientX - dragStartPointerX
  const dy = event.clientY - dragStartPointerY

  if (!isDraggingIsland.value && Math.hypot(dx, dy) > 6) {
    isDraggingIsland.value = true
    suppressNextDiscClick = true
    volumePopoverOpen.value = false
  }

  if (isDraggingIsland.value) {
    customPos.value = clampPosition(dragOriginX + dx, dragOriginY + dy)
  }
}

const handleIslandPointerUp = (event: PointerEvent) => {
  if (activeDragPointerId !== event.pointerId) return
  activeDragPointerId = null
  window.removeEventListener('pointermove', handleIslandPointerMove)
  window.removeEventListener('pointerup', handleIslandPointerUp)
  window.removeEventListener('pointercancel', handleIslandPointerUp)

  if (isDraggingIsland.value && customPos.value) {
    saveCustomPosition(customPos.value)
  }
  isDraggingIsland.value = false

  if (suppressNextDiscClick) {
    window.setTimeout(() => {
      suppressNextDiscClick = false
    }, 80)
  }
}

const handleViewportClamp = () => {
  if (customPos.value) {
    customPos.value = clampPosition(customPos.value.x, customPos.value.y)
  }
}

// ==================== 360° 圆形进度环交互 ====================
const ringSvgRef = ref<SVGSVGElement | null>(null)
const isHoveringRing = ref(false)
const scrubPercent = ref(0)
const hoverPercent = ref(0)
let activeScrubPointerId: number | null = null

const displayProgress = computed(() => {
  const val = isScrubbing.value ? scrubPercent.value : playerStore.progress
  if (!Number.isFinite(val)) return 0
  return Math.min(100, Math.max(0, val))
})

const ringDashOffset = computed(() => {
  return RING_CIRCUMFERENCE * (1 - displayProgress.value / 100)
})

const knobPos = computed(() => {
  const rad = (displayProgress.value / 100) * Math.PI * 2 - Math.PI / 2
  return {
    x: 70 + RING_RADIUS * Math.cos(rad),
    y: 70 + RING_RADIUS * Math.sin(rad)
  }
})

const showScrubPreview = computed(() => {
  return playerStore.duration > 0 && (isScrubbing.value || isHoveringRing.value)
})

const previewTime = computed(() => {
  const pct = isScrubbing.value ? scrubPercent.value : hoverPercent.value
  return (pct / 100) * playerStore.duration
})

const calcPercentFromPointer = (clientX: number, clientY: number): number => {
  const svgEl = ringSvgRef.value
  if (!svgEl) return 0
  const rect = svgEl.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const angle = Math.atan2(clientY - cy, clientX - cx)
  let normalized = angle + Math.PI / 2
  if (normalized < 0) normalized += Math.PI * 2
  return Math.min(100, Math.max(0, (normalized / (Math.PI * 2)) * 100))
}

const handleRingPointerDown = (event: PointerEvent) => {
  if (event.button !== 0 || !playerStore.duration || !isFinite(playerStore.duration)) return
  activeScrubPointerId = event.pointerId
  isScrubbing.value = true
  scrubPercent.value = calcPercentFromPointer(event.clientX, event.clientY)

  window.addEventListener('pointermove', handleRingWindowMove)
  window.addEventListener('pointerup', handleRingWindowUp)
  window.addEventListener('pointercancel', handleRingWindowUp)
}

const handleRingWindowMove = (event: PointerEvent) => {
  if (activeScrubPointerId !== event.pointerId || !isScrubbing.value) return
  scrubPercent.value = calcPercentFromPointer(event.clientX, event.clientY)
}

const handleRingWindowUp = (event: PointerEvent) => {
  if (activeScrubPointerId !== event.pointerId) return
  activeScrubPointerId = null
  window.removeEventListener('pointermove', handleRingWindowMove)
  window.removeEventListener('pointerup', handleRingWindowUp)
  window.removeEventListener('pointercancel', handleRingWindowUp)

  if (isScrubbing.value && playerStore.duration > 0 && isFinite(playerStore.duration)) {
    const finalPct = calcPercentFromPointer(event.clientX, event.clientY)
    const targetTime = (finalPct / 100) * playerStore.duration
    playerStore.setCurrentTime(targetTime)
    seek(targetTime)
  }
  isScrubbing.value = false
}

const handleRingPointerMove = (event: PointerEvent) => {
  if (!playerStore.duration || !isFinite(playerStore.duration)) return
  hoverPercent.value = calcPercentFromPointer(event.clientX, event.clientY)
  isHoveringRing.value = true
}

const handleRingPointerLeave = () => {
  isHoveringRing.value = false
}

// ==================== 播放与轨道控制逻辑 ====================
const handleDiscClick = () => {
  if (suppressNextDiscClick) {
    suppressNextDiscClick = false
    return
  }
  if (playerStore.currentSong) {
    playerStore.togglePlay()
    return
  }
  const pool = libraryStore.allMusic
  if (pool.length > 0) {
    const randomIdx = Math.floor(Math.random() * pool.length)
    playerStore.setQueue(pool, randomIdx)
  }
}

const handleCrestTrackClick = () => {
  if (suppressNextDiscClick) {
    suppressNextDiscClick = false
    return
  }
  if (playerStore.currentSong) {
    playerStore.toggleLyrics()
  } else {
    handleDiscClick()
  }
}

const toggleLyrics = () => {
  playerStore.toggleLyrics()
}

const handleToggleFavorite = async () => {
  if (!playerStore.currentSong) return
  await libraryStore.toggleFavorite(playerStore.currentSong.id)
}

const isVolumeMuted = computed(() => playerStore.isMuted || playerStore.volume === 0)

const volumePercent = computed({
  get: () => (playerStore.isMuted ? 0 : Math.round(playerStore.volume * 100)),
  set: (val) => {
    setVolume(val / 100)
  }
})

const handleVolumeWheel = (e: WheelEvent) => {
  const step = 0.05
  const delta = e.deltaY < 0 ? step : -step
  if (playerStore.isMuted && delta < 0) return
  const baseVol = playerStore.isMuted ? 0 : playerStore.volume
  const newVolume = Math.min(Math.max(baseVol + delta, 0), 1)
  setVolume(newVolume)
}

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

const { visualizerCycleTooltip, cycleVisualizerStyle } = useVisualizerControls()

// ==================== 径向 Web Audio 频谱画布 ====================
const canvasRef = ref<HTMLCanvasElement | null>(null)
let animationId = 0
let cachedPrimaryRgb = '255, 183, 3'
let cachedAccentRgb = '255, 84, 0'
let cachedPrimaryHueDeg = 38
let phaseOffset = 0

const refreshThemeRgb = () => {
  cachedPrimaryRgb = orbitalPalette.value.primaryRgb
  cachedAccentRgb = orbitalPalette.value.accentRgb
  const [r, g, b] = hexToRgbTuple(orbitalPalette.value.primaryHex)
  const [h] = rgbToHsl(r, g, b)
  cachedPrimaryHueDeg = Math.round(h * 360)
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
  if (!canvasRef.value || !analyser.value || !playerStore.isPlaying || !settingsStore.visualizerEnabled || isLowMemoryMode.value) {
    return
  }

  cancelAnimationFrame(animationId)

  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  refreshThemeRgb()

  const bufferLength = analyser.value.frequencyBinCount
  const dataArray = new Uint8Array(bufferLength)
  const cx = canvas.width / 2
  const cy = canvas.height / 2
  const baseRadius = 67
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

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    phaseOffset += 0.025

    if (style === 'bars' || style === 'mirror') {
      const rays = 60
      for (let i = 0; i < rays; i++) {
        const binIdx = Math.floor((i / rays) * bufferLength * 0.56)
        const val = (dataArray[binIdx] ?? 0) / 255
        const angle = (i / rays) * Math.PI * 2 - Math.PI / 2
        const outLen = 4 + val * 36
        const inOffset = style === 'mirror' ? Math.min(8, val * 10) : 0
        const r1 = baseRadius - inOffset
        const r2 = baseRadius + outLen

        const x1 = cx + Math.cos(angle) * r1
        const y1 = cy + Math.sin(angle) * r1
        const x2 = cx + Math.cos(angle) * r2
        const y2 = cy + Math.sin(angle) * r2

        const mix = (Math.sin(angle * 2 + phaseOffset) + 1) / 2
        const rgb = mix > 0.5 ? cachedPrimaryRgb : cachedAccentRgb

        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.lineCap = 'round'
        ctx.lineWidth = 2.6
        ctx.strokeStyle = rgba(rgb, 0.34 + val * 0.6)
        ctx.stroke()
      }
    } else if (style === 'spectrum') {
      const rays = 64
      for (let i = 0; i < rays; i++) {
        const binIdx = Math.floor((i / rays) * bufferLength * 0.52)
        const val = (dataArray[binIdx] ?? 0) / 255
        const angle = (i / rays) * Math.PI * 2 + phaseOffset * 0.35
        const len = 5 + val * 38
        const x1 = cx + Math.cos(angle) * baseRadius
        const y1 = cy + Math.sin(angle) * baseRadius
        const x2 = cx + Math.cos(angle) * (baseRadius + len)
        const y2 = cy + Math.sin(angle) * (baseRadius + len)
        const hue = (cachedPrimaryHueDeg + (i / rays) * 240) % 360

        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.lineCap = 'round'
        ctx.lineWidth = 2.8
        ctx.strokeStyle = `hsla(${hue}, 85%, ${56 + val * 18}%, ${0.38 + val * 0.55})`
        ctx.stroke()

        if (val > 0.4) {
          ctx.beginPath()
          ctx.arc(x2, y2, 1.8, 0, Math.PI * 2)
          ctx.fillStyle = `hsla(${hue}, 95%, 78%, ${0.6 + val * 0.35})`
          ctx.fill()
        }
      }
    } else if (style === 'wave' || style === 'mountain') {
      const points = 56
      const coords: { x: number; y: number }[] = []

      for (let i = 0; i < points; i++) {
        const angle = (i / points) * Math.PI * 2
        let amp = 0
        if (style === 'wave') {
          const idx = Math.floor((i / points) * bufferLength)
          amp = Math.abs((dataArray[idx] ?? 128) - 128) / 128
        } else {
          const idx = Math.floor((i / points) * bufferLength * 0.45)
          amp = (dataArray[idx] ?? 0) / 255
        }
        const r = baseRadius + 4 + amp * 36
        coords.push({
          x: cx + Math.cos(angle) * r,
          y: cy + Math.sin(angle) * r
        })
      }

      if (coords.length > 2) {
        ctx.beginPath()
        const firstMidX = (coords[coords.length - 1].x + coords[0].x) / 2
        const firstMidY = (coords[coords.length - 1].y + coords[0].y) / 2
        ctx.moveTo(firstMidX, firstMidY)

        for (let i = 0; i < coords.length; i++) {
          const curr = coords[i]
          const next = coords[(i + 1) % coords.length]
          ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) / 2, (curr.y + next.y) / 2)
        }
        ctx.closePath()

        const grad = ctx.createRadialGradient(cx, cy, baseRadius, cx, cy, baseRadius + 40)
        grad.addColorStop(0, rgba(cachedPrimaryRgb, 0.08))
        grad.addColorStop(1, rgba(cachedAccentRgb, 0.32))
        ctx.fillStyle = grad
        ctx.fill()

        ctx.strokeStyle = rgba(cachedPrimaryRgb, 0.72)
        ctx.lineWidth = 2
        ctx.stroke()
      }
    } else if (style === 'orbit') {
      for (let ring = 0; ring < 2; ring++) {
        const isPrimary = ring === 0
        const points = 64
        ctx.beginPath()
        for (let i = 0; i <= points; i++) {
          const ratio = i / points
          const angle = ratio * Math.PI * 2
          const bin = Math.min(bufferLength - 1, Math.floor(ratio * bufferLength * 0.45))
          const energy = (dataArray[bin] ?? 0) / 255
          const ripple = Math.sin(angle * 4 + phaseOffset * (isPrimary ? 1.8 : -1.4)) * (4 + energy * 16)
          const r = baseRadius + (isPrimary ? 14 : 24) + ripple
          const x = cx + Math.cos(angle) * r
          const y = cy + Math.sin(angle) * r
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.closePath()
        ctx.strokeStyle = rgba(isPrimary ? cachedPrimaryRgb : cachedAccentRgb, isPrimary ? 0.65 : 0.44)
        ctx.lineWidth = isPrimary ? 2 : 1.4
        ctx.stroke()
      }

      const nodes = 10
      for (let n = 0; n < nodes; n++) {
        const angle = (n / nodes) * Math.PI * 2 + phaseOffset * 0.8
        const bin = Math.min(bufferLength - 1, Math.floor((n / nodes) * bufferLength * 0.4))
        const energy = (dataArray[bin] ?? 0) / 255
        if (energy < 0.22) continue
        const r = baseRadius + 16 + energy * 18
        const x = cx + Math.cos(angle) * r
        const y = cy + Math.sin(angle) * r
        ctx.beginPath()
        ctx.arc(x, y, 2 + energy * 2.4, 0, Math.PI * 2)
        ctx.fillStyle = rgba(cachedAccentRgb, 0.55 + energy * 0.4)
        ctx.fill()
      }
    }
  }

  animationId = requestAnimationFrame(draw)
}

watch(
  [() => playerStore.isPlaying, () => settingsStore.visualizerEnabled, analyser, isLowMemoryMode],
  ([playing, enabled, currentAnalyser, lowMem]) => {
    if (playing && enabled && Boolean(currentAnalyser) && !lowMem) {
      nextTick(drawVisualizer)
    } else {
      stopVisualizer()
    }
  },
  { immediate: true, flush: 'post' }
)

watch([orbitalPalette, paletteVersion, () => settingsStore.theme, () => settingsStore.accentPalette], () => {
  nextTick(refreshThemeRgb)
})

let visualizerWasActive = false
const handlePauseVisualization = () => {
  visualizerWasActive = playerStore.isPlaying && settingsStore.visualizerEnabled
  stopVisualizer()
}

const handleResumeVisualization = () => {
  if (visualizerWasActive && playerStore.isPlaying && settingsStore.visualizerEnabled) {
    nextTick(drawVisualizer)
  }
}

const refreshKey = ref(0)
const handleRestoreUI = () => {
  refreshKey.value++
}

const handleMiniPlayerModeChange = (isMini: boolean) => {
  if (!isMini && playerStore.isPlaying && settingsStore.visualizerEnabled) {
    nextTick(() => {
      window.setTimeout(drawVisualizer, 100)
    })
  }
}

onMounted(() => {
  loadSavedPosition()
  refreshThemeRgb()
  window.addEventListener('resize', handleViewportClamp)
  window.addEventListener('memory-optimization:pause-visualization', handlePauseVisualization)
  window.addEventListener('memory-optimization:resume-visualization', handleResumeVisualization)
  window.addEventListener('memory-optimization:restore-ui', handleRestoreUI)
  window.electron?.on('window:miniPlayerMode', handleMiniPlayerModeChange as (...args: unknown[]) => void)
})

onUnmounted(() => {
  stopVisualizer()
  clearSatelliteTimers()
  if (hoverLeaveTimer !== null) {
    clearTimeout(hoverLeaveTimer)
    hoverLeaveTimer = null
  }
  window.removeEventListener('resize', handleViewportClamp)
  window.removeEventListener('memory-optimization:pause-visualization', handlePauseVisualization)
  window.removeEventListener('memory-optimization:resume-visualization', handleResumeVisualization)
  window.removeEventListener('memory-optimization:restore-ui', handleRestoreUI)
  window.removeEventListener('pointermove', handleIslandPointerMove)
  window.removeEventListener('pointerup', handleIslandPointerUp)
  window.removeEventListener('pointercancel', handleIslandPointerUp)
  window.removeEventListener('pointermove', handleRingWindowMove)
  window.removeEventListener('pointerup', handleRingWindowUp)
  window.removeEventListener('pointercancel', handleRingWindowUp)
  window.electron?.off('window:miniPlayerMode', handleMiniPlayerModeChange as (...args: unknown[]) => void)
})
</script>

<style lang="scss" scoped>
.orbital-player-anchor {
  position: fixed;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  width: 248px;
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 1025;
  pointer-events: none;
  user-select: none;
  transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);

  &.queue-shifted {
    transform: translateX(calc(-50% - 164px));
  }

  &.dragging {
    transition: none;
    cursor: grabbing;
  }
}

.orbital-time-halo {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  border-radius: 9999px;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  z-index: 8;
  pointer-events: none;
  background: var(--orbital-crest-bg);
  border: 1.5px solid var(--orbital-shell-border);
  box-shadow: var(--orbital-halo-shadow);
  transition: background-color 0.45s ease, border-color 0.45s ease, box-shadow 0.45s ease;

  .time-current {
    color: var(--orbital-primary);
    font-weight: $font-weight-semibold;
  }

  .time-sep,
  .time-total {
    color: var(--orbital-text-muted);
  }
}

.orbital-stage {
  position: relative;
  width: 248px;
  height: 172px;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.orbital-contrast-corona {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 158px;
  height: 158px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  background: radial-gradient(
    circle,
    rgba(var(--orbital-primary-rgb), 0.22) 0%,
    rgba(var(--orbital-accent-rgb), 0.14) 55%,
    transparent 74%
  );
  filter: blur(10px);
  pointer-events: none;
  z-index: 0;
  transition: background 0.55s ease;
}

.orbital-visualizer-canvas {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 248px;
  height: 248px;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 0;
}

.orbital-halo-track {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 248px;
  height: 248px;
  transform: translate(-50%, -50%) scale(0.68);
  opacity: 0;
  pointer-events: none;
  z-index: 1;
  transition:
    opacity 0.3s ease,
    transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);

  .orbital-player-anchor.expanded & {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

.orbital-satellites {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
}

.orbital-satellite {
  position: absolute;
  left: 50%;
  top: 50%;
  border-radius: 50%;
  border: 1.5px solid var(--orbital-shell-border);
  background: var(--orbital-shell-bg);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  color: var(--orbital-text);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  pointer-events: none;
  opacity: 0;
  box-shadow:
    var(--orbital-halo-shadow),
    0 0 0 1px rgba(255, 255, 255, 0.08) inset;
  transform: translate(calc(-50% + var(--sat-x) * 0.42), calc(-50% + var(--sat-y) * 0.42)) scale(0.45);
  transition:
    transform 0.26s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.2s ease,
    color 0.18s ease,
    border-color 0.18s ease,
    background 0.18s ease,
    box-shadow 0.18s ease;

  &.sat-xs {
    width: 34px;
    height: 34px;
    font-size: 15px;
  }

  &.sat-sm {
    width: 36px;
    height: 36px;
    font-size: 16px;
  }

  &.sat-md {
    width: 42px;
    height: 42px;
    font-size: 20px;
  }

  .orbital-player-anchor.expanded & {
    opacity: 1;
    transform: translate(calc(-50% + var(--sat-x)), calc(-50% + var(--sat-y))) scale(1);
    transition:
      transform 0.38s cubic-bezier(0.22, 1.28, 0.36, 1) var(--sat-delay, 0ms),
      opacity 0.24s ease var(--sat-delay, 0ms),
      color 0.18s ease,
      border-color 0.18s ease,
      background 0.18s ease,
      box-shadow 0.18s ease;
  }

  .orbital-satellites.interactive & {
    pointer-events: auto;
  }

  .orbital-satellites.settled & {
    transition:
      transform 0.18s cubic-bezier(0.22, 1, 0.36, 1),
      opacity 0.2s ease,
      color 0.18s ease,
      border-color 0.18s ease,
      background 0.18s ease,
      box-shadow 0.18s ease;
  }

  .orbital-satellites.interactive &:hover:not(:disabled) {
    color: #ffffff;
    background: var(--orbital-gradient);
    border-color: rgba(255, 255, 255, 0.45);
    box-shadow:
      0 8px 22px -2px rgba(var(--orbital-primary-rgb), 0.68),
      0 0 0 1px rgba(255, 255, 255, 0.24) inset;
    transform: translate(calc(-50% + var(--sat-x)), calc(-50% + var(--sat-y))) scale(1.14);
    transition-delay: 0ms;
  }

  &.active {
    color: #ffffff;
    border-color: var(--orbital-primary);
    background: linear-gradient(
      135deg,
      rgba(var(--orbital-primary-rgb), 0.45) 0%,
      rgba(var(--orbital-accent-rgb), 0.35) 100%
    );
    box-shadow: 0 0 16px rgba(var(--orbital-primary-rgb), 0.52);
  }

  &.is-fav {
    color: #facc15;
    border-color: rgba(250, 204, 21, 0.72);
    box-shadow: 0 0 14px rgba(250, 204, 21, 0.38);
  }

  &.disabled,
  &:disabled {
    opacity: 0;
    cursor: not-allowed;

    .orbital-player-anchor.expanded & {
      opacity: 0.38;
    }
  }
}

.queue-sat .sat-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 9999px;
  background: var(--orbital-gradient);
  color: #ffffff;
  font-size: 9.5px;
  font-weight: $font-weight-semibold;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.48);
}

.orbital-progress-svg {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 140px;
  height: 140px;
  transform: translate(-50%, -50%);
  z-index: 3;
  overflow: visible;
  pointer-events: none;

  .ring-bezel-bg {
    stroke: var(--orbital-crest-bg);
    stroke-opacity: 0.88;
    transition: stroke 0.45s ease;
  }

  .ring-track {
    stroke: var(--orbital-track);
    transition: stroke 0.45s ease;
  }

  .ring-progress {
    transition: stroke-dashoffset 0.18s linear;
    filter: drop-shadow(0 0 8px rgba(var(--orbital-primary-rgb), 0.75));
  }

  .ring-knob {
    fill: #ffffff;
    stroke: var(--orbital-primary);
    stroke-width: 2.5;
    filter: drop-shadow(0 0 10px rgba(var(--orbital-primary-rgb), 0.95));
    transition: r 0.16s ease, stroke 0.45s ease;
  }

  .scrub-ring-hit {
    cursor: pointer;
  }
}

.orbital-vinyl-core {
  position: relative;
  width: 104px;
  height: 104px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
  cursor: pointer;

  .micro-tonearm {
    position: absolute;
    top: 2px;
    right: 2px;
    width: 34px;
    height: 4px;
    border-radius: 999px;
    background: linear-gradient(90deg, var(--orbital-primary), #f8fafc);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.55);
    transform-origin: right center;
    transform: rotate(-116deg);
    z-index: 5;
    pointer-events: none;
    transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), background 0.45s ease;

    &::before {
      content: '';
      position: absolute;
      left: -2px;
      top: 50%;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      transform: translateY(-50%);
      background: var(--orbital-accent);
      box-shadow: 0 0 8px rgba(var(--orbital-accent-rgb), 0.9);
    }

    &::after {
      content: '';
      position: absolute;
      right: -3px;
      top: 50%;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      transform: translateY(-50%);
      background: var(--orbital-shell-bg);
      border: 1.5px solid var(--orbital-primary);
    }

    &.active {
      transform: rotate(-36deg);
    }
  }

  .vinyl-platter {
    position: relative;
    z-index: 2;
    width: 102px;
    height: 102px;
    border-radius: 50%;
    background: var(--orbital-platter-bg);
    box-shadow:
      var(--orbital-halo-shadow),
      0 0 0 2.5px rgba(var(--orbital-primary-rgb), 0.8),
      0 0 28px rgba(var(--orbital-primary-rgb), 0.42);
    display: flex;
    align-items: center;
    justify-content: center;
    animation: vinyl-spin 16s linear infinite;
    animation-play-state: paused;
    transition:
      transform 0.24s cubic-bezier(0.22, 1, 0.36, 1),
      background 0.45s ease,
      box-shadow 0.45s ease;

    &.spinning {
      animation-play-state: running;
    }

    .vinyl-grooves {
      position: absolute;
      inset: 5px;
      border-radius: 50%;
      background: repeating-radial-gradient(
        circle,
        rgba(255, 255, 255, 0.05) 0px,
        rgba(255, 255, 255, 0.05) 1px,
        transparent 2px,
        transparent 4px
      );
      pointer-events: none;
    }

    .vinyl-sheen {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      background: conic-gradient(
        from 20deg,
        transparent 0deg,
        rgba(var(--orbital-primary-rgb), 0.22) 36deg,
        transparent 72deg,
        transparent 190deg,
        rgba(var(--orbital-accent-rgb), 0.16) 225deg,
        transparent 260deg
      );
      pointer-events: none;
    }

    .vinyl-cover {
      position: relative;
      z-index: 1;
      width: 64px;
      height: 64px;
      border-radius: 50%;
      overflow: hidden;
      border: 2px solid rgba(var(--orbital-primary-rgb), 0.55);
      background: var(--orbital-shell-bg);
      display: flex;
      align-items: center;
      justify-content: center;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        pointer-events: none;
      }

      .vinyl-placeholder {
        color: var(--orbital-primary);
        font-size: 24px;
        display: flex;
      }
    }

    .vinyl-hover-veil {
      position: absolute;
      inset: 0;
      z-index: 2;
      border-radius: 50%;
      background: var(--orbital-veil-bg);
      backdrop-filter: blur(2px);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--orbital-primary);
      font-size: 28px;
      opacity: 0;
      transition: opacity 0.2s ease;
    }
  }

  &:hover .vinyl-platter {
    transform: scale(1.04);
    box-shadow:
      var(--orbital-halo-shadow),
      0 0 0 2.5px var(--orbital-primary),
      0 0 36px rgba(var(--orbital-primary-rgb), 0.65);

    .vinyl-hover-veil {
      opacity: 1;
    }
  }
}

.orbital-crest {
  position: relative;
  margin-top: -12px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 236px;
  padding: 5px 8px 5px 10px;
  border-radius: 9999px;
  pointer-events: auto;
  cursor: grab;
  z-index: 6;
  background: var(--orbital-crest-bg);
  border: 1.5px solid var(--orbital-shell-border);
  box-shadow: var(--orbital-halo-shadow);
  transition:
    background-color 0.45s ease,
    border-color 0.45s ease,
    box-shadow 0.45s ease,
    transform 0.2s ease;

  &:hover {
    border-color: var(--orbital-primary);
    box-shadow:
      var(--orbital-halo-shadow),
      0 0 18px rgba(var(--orbital-primary-rgb), 0.42);
  }

  &:active {
    cursor: grabbing;
  }

  .crest-status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
    background: var(--orbital-primary);
    opacity: 0.8;

    &.live {
      opacity: 1;
      box-shadow: 0 0 10px rgba(var(--orbital-primary-rgb), 0.95);
      animation: crest-ping 1.6s ease-in-out infinite;
    }

    &.idle {
      background: var(--orbital-accent);
      opacity: 0.72;
    }
  }

  .crest-track-btn {
    min-width: 0;
    flex: 1;
    border: none;
    background: transparent;
    padding: 0;
    display: flex;
    align-items: baseline;
    gap: 6px;
    cursor: pointer;
    text-align: left;
  }

  .crest-title {
    max-width: 112px;
    font-size: 12px;
    font-weight: $font-weight-semibold;
    color: var(--orbital-text);
  }

  .crest-artist {
    max-width: 72px;
    font-size: 10.5px;
    color: var(--orbital-text-muted);
  }

  .crest-tools {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    flex-shrink: 0;
  }

  .crest-tool-btn {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: none;
    background: transparent;
    color: var(--orbital-text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 12px;
    transition:
      color 0.16s ease,
      background 0.16s ease,
      transform 0.16s ease;

    .pin-svg {
      width: 13px;
      height: 13px;
    }

    &:hover {
      color: var(--orbital-text);
      background: rgba(var(--orbital-primary-rgb), 0.22);
      transform: scale(1.08);
    }

    &.active {
      color: var(--orbital-primary);
      background: rgba(var(--orbital-primary-rgb), 0.24);
    }
  }
}

.orbital-satellite.muted {
  color: var(--orbital-text-muted);
  border-color: rgba(var(--orbital-accent-rgb), 0.36);

  > .el-icon {
    opacity: 0.78;
  }

  &:hover {
    color: var(--orbital-accent);
    border-color: rgba(var(--orbital-accent-rgb), 0.62);
  }
}

.orbital-player-anchor.is-light {
  .orbital-satellite {
    background: var(--orbital-shell-bg);
    border-color: var(--orbital-shell-border);
    box-shadow: var(--orbital-halo-shadow);
  }

  .orbital-progress-svg .ring-track {
    stroke: var(--orbital-track);
  }

  .orbital-vinyl-core .vinyl-platter {
    box-shadow:
      var(--orbital-halo-shadow),
      0 0 0 2.5px rgba(var(--orbital-primary-rgb), 0.86);
  }
}

.orbital-fade-enter-active,
.orbital-fade-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.orbital-fade-enter-from,
.orbital-fade-leave-to {
  opacity: 0;
  transform: translate(-50%, 6px);
}

@keyframes crest-ping {
  0%,
  100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(0.76);
    opacity: 0.45;
  }
}
</style>

<style lang="scss">
.el-popover.el-popper.orbital-volume-popper {
  --el-popover-bg-color: var(--orbital-crest-bg);
  --el-popover-border-color: var(--orbital-shell-border);
  --el-bg-color-overlay: var(--orbital-crest-bg);
  --el-border-color-light: var(--orbital-shell-border);
  --el-text-color-regular: var(--orbital-text);

  width: 68px !important;
  min-width: 68px !important;
  padding: 12px 10px 10px !important;
  border-radius: 34px !important;
  background: var(--orbital-crest-bg) !important;
  border: 1.5px solid var(--orbital-shell-border) !important;
  box-shadow: var(--orbital-halo-shadow), 0 12px 28px rgba(0, 0, 0, 0.42) !important;
  backdrop-filter: blur(20px) saturate(150%);

  .el-popper__arrow::before {
    background: var(--orbital-crest-bg) !important;
    border-color: var(--orbital-shell-border) !important;
  }

  &[data-popper-placement^='top'] > .el-popper__arrow::before {
    border-top-color: transparent !important;
    border-left-color: transparent !important;
  }

  &[data-popper-placement^='bottom'] > .el-popper__arrow::before {
    border-right-color: transparent !important;
    border-bottom-color: transparent !important;
  }

  .orbital-volume-pod {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    user-select: none;

    .vol-percent {
      font-size: 11px;
      font-weight: 700;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.02em;
      color: var(--orbital-text);
      text-shadow: 0 0 10px rgba(var(--orbital-primary-rgb), 0.55);
      padding: 4px 7px;
      border-radius: 999px;
      background: rgba(var(--orbital-primary-rgb), 0.14);
      border: 1px solid rgba(var(--orbital-primary-rgb), 0.3);
      transition:
        color 0.18s ease,
        background 0.18s ease,
        border-color 0.18s ease,
        text-shadow 0.18s ease;
    }

    .vol-slider-stage {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 118px;
    }

    .vol-ticks {
      position: absolute;
      inset: 8px 3px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      pointer-events: none;

      i {
        display: flex;
        justify-content: space-between;
        width: 100%;
        height: 1.5px;

        &::before,
        &::after {
          content: '';
          width: 4px;
          height: 1.5px;
          border-radius: 999px;
          background: rgba(var(--orbital-primary-rgb), 0.34);
        }

        &:first-child::before,
        &:first-child::after,
        &:nth-child(3)::before,
        &:nth-child(3)::after,
        &:last-child::before,
        &:last-child::after {
          width: 6px;
          background: rgba(var(--orbital-accent-rgb), 0.52);
        }
      }
    }

    .orbital-vol-slider.el-slider.is-vertical {
      --el-slider-main-bg-color: var(--orbital-primary);
      --el-slider-runway-bg-color: var(--orbital-track);
      --el-slider-button-size: 14px;

      height: auto;

      .el-slider__runway {
        width: 6px;
        margin: 0 16px;
        border-radius: 999px;
        background: var(--orbital-track);
        box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.28);
      }

      .el-slider__bar {
        width: 6px;
        border-radius: 999px;
        background: linear-gradient(180deg, var(--orbital-accent) 0%, var(--orbital-primary) 100%);
        box-shadow: 0 0 10px rgba(var(--orbital-primary-rgb), 0.65);
      }

      .el-slider__button {
        width: 14px;
        height: 14px;
        border: 2.5px solid var(--orbital-primary);
        background: #ffffff;
        box-shadow:
          0 0 0 3px rgba(var(--orbital-primary-rgb), 0.24),
          0 2px 6px rgba(0, 0, 0, 0.35);
        transition:
          transform 0.16s ease,
          border-color 0.16s ease,
          box-shadow 0.16s ease;
      }

      .el-slider__button-wrapper:hover .el-slider__button,
      .el-slider__button.dragging,
      .el-slider__button.hover {
        transform: scale(1.16);
        border-color: var(--orbital-accent);
        box-shadow:
          0 0 0 4px rgba(var(--orbital-accent-rgb), 0.32),
          0 0 12px rgba(var(--orbital-primary-rgb), 0.65);
      }
    }

    .vol-mute-btn {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid rgba(var(--orbital-primary-rgb), 0.32);
      background: rgba(var(--orbital-primary-rgb), 0.14);
      color: var(--orbital-text);
      font-size: 14px;
      cursor: pointer;
      transition:
        transform 0.16s ease,
        background 0.16s ease,
        border-color 0.16s ease,
        color 0.16s ease,
        box-shadow 0.16s ease;

      &:hover {
        transform: scale(1.06);
        background: var(--orbital-gradient);
        color: #ffffff;
        border-color: transparent;
        box-shadow: 0 4px 12px rgba(var(--orbital-primary-rgb), 0.45);
      }
    }

    &.is-muted {
      .vol-percent {
        color: var(--orbital-text-muted);
        text-shadow: none;
        background: rgba(var(--orbital-accent-rgb), 0.12);
        border-color: rgba(var(--orbital-accent-rgb), 0.3);
      }

      .orbital-vol-slider.el-slider.is-vertical {
        .el-slider__bar {
          opacity: 0.35;
          box-shadow: none;
        }

        .el-slider__button {
          border-color: var(--orbital-text-muted);
          box-shadow: 0 0 0 2px rgba(var(--orbital-accent-rgb), 0.22);
        }
      }

      .vol-mute-btn {
        color: var(--orbital-accent);
        background: rgba(var(--orbital-accent-rgb), 0.16);
        border-color: rgba(var(--orbital-accent-rgb), 0.42);
      }
    }
  }
}
</style>
