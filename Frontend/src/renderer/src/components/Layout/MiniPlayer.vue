<template>
  <div class="mini-player">
    <!-- 顶部封面区域 300x300 -->
    <div class="cover-section">
      <div class="cover-wrapper">
        <img
          v-if="currentCoverUrl"
          :key="`mini-cover-${playerStore.currentSong?.id}-${refreshKey}`"
          :src="currentCoverUrl"
          alt=""
          class="cover-image"
          decoding="async"
        />
        <div v-else class="cover-placeholder">
          <el-icon><Headset /></el-icon>
        </div>

        <!-- 旋转唱片状态微徽标 -->
        <div class="mini-vinyl-badge" :class="{ spinning: playerStore.isPlaying }">
          <span class="badge-ring"></span>
          <span class="badge-dot"></span>
        </div>

        <div class="cover-overlay">
          <!-- 窗口控制按钮组 - 悬停时显示 -->
          <div class="window-controls">
            <button type="button" class="window-btn expand-btn" @click="handleSwitchToFull" v-tooltip.bottom="$t('miniPlayer.switchToFull')" :aria-label="$t('miniPlayer.switchToFull')">
              <el-icon><FullScreen /></el-icon>
            </button>
            <button type="button" class="window-btn minimize-btn" @click="handleMinimize" v-tooltip.bottom="$t('header.minimize')" :aria-label="$t('header.minimize')">
              <el-icon><Minus /></el-icon>
            </button>
            <button type="button" class="window-btn close-btn" @click="handleClose" v-tooltip.bottom="$t('header.close')" :aria-label="$t('header.close')">
              <el-icon><Close /></el-icon>
            </button>
          </div>

          <div class="song-info">
            <div
              class="song-title truncate"
              dir="auto"
              v-tooltip="playerStore.currentSong ? formatTrackTitle(playerStore.currentSong.title) : $t('miniPlayer.noPlaying')"
            >
              {{ playerStore.currentSong ? formatTrackTitle(playerStore.currentSong.title) : $t('miniPlayer.noPlaying') }}
            </div>
            <div
              class="song-artist truncate"
              dir="auto"
              v-tooltip="playerStore.currentSong ? formatArtist(playerStore.currentSong.artist) : ''"
            >
              {{ playerStore.currentSong ? formatArtist(playerStore.currentSong.artist) : '' }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部控制栏 300x60 -->
    <div class="control-section" dir="ltr">
      <div class="progress-bar">
        <el-slider
          v-model="localProgress"
          :show-tooltip="false"
          class="progress-slider"
          @input="onSliderInput"
          @change="onSliderChange"
        />
      </div>

      <div class="controls">
        <div class="controls-left">
          <el-popover
            v-model:visible="queuePopoverVisible"
            trigger="click"
            placement="top"
            :width="280"
            popper-style="padding: 0;"
          >
            <template #reference>
              <div class="queue-btn-wrapper">
                <el-icon class="control-btn small"><List /></el-icon>
                <span v-if="playerStore.queueLength > 0" class="queue-badge">{{ playerStore.queueLength }}</span>
              </div>
            </template>
            <div class="mini-queue" @mouseenter="handleQueueMouseEnter" @mouseleave="handleQueueMouseLeave">
              <div class="mini-queue-header">
                <span>{{ $t('player.playQueue') }} ({{ playerStore.queueLength }})</span>
              </div>
              <div class="mini-queue-list" ref="miniQueueListRef">
                <template v-if="queuePopoverVisible">
                  <div v-if="playerStore.queue.length === 0" class="mini-queue-empty">
                    {{ $t('player.emptyQueue') }}
                  </div>
                  <div
                    v-else
                    class="virtual-scroll-spacer"
                    :style="{ height: `${miniVirtualQueue.totalHeight.value}px` }"
                  >
                    <div
                      class="virtual-scroll-slice"
                      :style="{ transform: `translateY(${miniVirtualQueue.offsetY.value}px)` }"
                    >
                      <div
                        v-for="entry in miniVirtualQueue.visibleItems.value"
                        :key="entry.item.id"
                        class="mini-queue-item"
                        :class="{ active: entry.index === playerStore.currentIndex }"
                        @click="handlePlayFromQueue(entry.item)"
                      >
                        <span class="queue-song-title truncate" dir="auto">{{ formatTrackTitle(entry.item.title) }}</span>
                        <span class="queue-song-artist truncate" dir="auto">{{ formatArtist(entry.item.artist) }}</span>
                      </div>
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </el-popover>

          <el-tooltip :content="playModeText" placement="top">
            <el-icon class="control-btn small" @click="playerStore.togglePlayMode">
              <component :is="playModeIcon" />
            </el-icon>
          </el-tooltip>
        </div>

        <div class="controls-center">
          <el-icon class="control-btn" :class="{ disabled: !playerStore.hasPrevious }" @click="playerStore.previous">
            <CaretLeft />
          </el-icon>

          <div class="play-btn" :class="{ playing: playerStore.isPlaying }" @click="playerStore.togglePlay">
            <el-icon>
              <VideoPause v-if="playerStore.isPlaying" />
              <VideoPlay v-else />
            </el-icon>
          </div>

          <el-icon class="control-btn" :class="{ disabled: !playerStore.hasNext }" @click="playerStore.next">
            <CaretRight />
          </el-icon>
        </div>

        <div class="controls-right">
          <el-popover
            trigger="hover"
            placement="top"
            :width="36"
            popper-class="mini-player-volume-popover"
            :hide-after="300"
            :offset="5"
          >
            <template #reference>
              <el-icon class="control-btn small" @click="playerStore.toggleMute">
                <component :is="volumeIcon" />
              </el-icon>
            </template>
            <div class="volume-slider" @wheel.prevent="handleVolumeWheel">
              <el-slider v-model="volumePercent" vertical height="80px" :show-tooltip="false" />
              <span class="volume-value">{{ volumePercent }}%</span>
            </div>
          </el-popover>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { VolumeHigh, VolumeLow, VolumeMedium, VolumeMute } from '@/components/Icons/VolumeIcons'
import { useAudio } from '@/hooks/useAudio'
import { useVirtualList } from '@/hooks/useVirtualList'
import { usePlayerStore } from '@/store/player.store'
import type { Music } from '@/types/music'
import { formatArtist, formatTrackTitle } from '@/utils/format'
import { getLocalImageUrl } from '@/utils/media-url'
import {
  CaretLeft,
  CaretRight,
  Close,
  FullScreen,
  Headset,
  List,
  Minus,
  Refresh,
  RefreshRight,
  Sort,
  Switch,
  VideoPause,
  VideoPlay
} from '@element-plus/icons-vue'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const playerStore = usePlayerStore()
const { t } = useI18n()
const { seek, setVolume } = useAudio(false)

const queuePopoverVisible = ref(false)
let queueCloseTimer: ReturnType<typeof setTimeout> | null = null
const miniQueueListRef = ref<HTMLElement | null>(null)

const currentCoverUrl = computed(() => getLocalImageUrl(playerStore.currentSong?.cover_path))
const miniQueueItems = computed(() => playerStore.queue)

const miniVirtualQueue = useVirtualList<Music>({
  items: miniQueueItems,
  containerRef: miniQueueListRef,
  itemHeight: 46,
  overscan: 6,
  enabled: queuePopoverVisible
})

watch(queuePopoverVisible, (visible) => {
  if (visible) {
    nextTick(() => {
      setTimeout(() => {
        miniVirtualQueue.syncViewport()
        if (playerStore.currentIndex >= 0) {
          miniVirtualQueue.scrollToIndex(playerStore.currentIndex, 'center', 'auto')
        }
      }, 60)
    })
  }
})

const handleQueueMouseEnter = () => {
  if (queueCloseTimer) {
    clearTimeout(queueCloseTimer)
    queueCloseTimer = null
  }
}

const handleQueueMouseLeave = () => {
  queueCloseTimer = setTimeout(() => {
    queuePopoverVisible.value = false
    queueCloseTimer = null
  }, 1000)
}

const localProgress = ref(0)
const isDragging = ref(false)

watch(() => playerStore.progress, (newVal) => {
  if (!isDragging.value) {
    localProgress.value = newVal
  }
})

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

const volumeIcon = computed(() => {
  const vol = playerStore.volume * 100
  if (vol === 0 || playerStore.isMuted) return VolumeMute
  if (vol < 30) return VolumeLow
  if (vol < 70) return VolumeMedium
  return VolumeHigh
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

const handleVolumeWheel = (e: WheelEvent) => {
  const step = 0.05
  const delta = e.deltaY < 0 ? step : -step
  const newVolume = Math.min(Math.max(playerStore.volume + delta, 0), 1)
  setVolume(newVolume)
}

const handlePlayFromQueue = (song: Music) => {
  playerStore.play(song, false)
}

const handleSwitchToFull = () => {
  window.electron?.window?.switchToFullPlayer?.()
}

const handleMinimize = () => {
  window.electron?.window?.minimize?.()
}

const handleClose = () => {
  window.electron?.window?.close?.()
}

const refreshKey = ref(0)
const handleRestoreUI = () => {
  console.log('[MiniPlayer] Memory optimization: restoring UI, refreshing cover image')
  refreshKey.value++
}

onMounted(() => {
  window.addEventListener('memory-optimization:restore-ui', handleRestoreUI)
})

onUnmounted(() => {
  if (queueCloseTimer) {
    clearTimeout(queueCloseTimer)
  }
  window.removeEventListener('memory-optimization:restore-ui', handleRestoreUI)
})
</script>

<style lang="scss" scoped>
.mini-player {
  width: 300px;
  height: 360px;
  display: flex;
  flex-direction: column;
  background: var(--bg-primary);
  overflow: hidden;
  user-select: none;
}

.cover-section {
  width: 300px;
  height: 300px;
  position: relative;
  flex-shrink: 0;
  -webkit-app-region: drag;
}

.cover-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;

  .mini-player:hover & {
    transform: scale(1.03);
  }
}

.cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $gradient-card;
  color: $text-muted;
  font-size: 76px;
}

.mini-vinyl-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(25, 25, 36, 0.9) 0%, rgba(10, 10, 18, 0.92) 100%);
  border: 1px solid rgba(255, 255, 255, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: vinyl-spin 6s linear infinite;
  animation-play-state: paused;
  pointer-events: none;

  &.spinning {
    animation-play-state: running;
    box-shadow: 0 0 12px rgba(var(--primary-color-rgb), 0.55);
  }

  .badge-ring {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 1px dashed rgba(var(--primary-color-rgb), 0.7);
  }

  .badge-dot {
    position: absolute;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--primary-color);
  }
}

.cover-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(6, 8, 16, 0.88) 0%,
    rgba(6, 8, 16, 0.28) 44%,
    transparent 100%
  );
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 16px;
}

.window-controls {
  position: absolute;
  top: 10px;
  right: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
  opacity: 0;
  transition: opacity 0.2s ease;
  -webkit-app-region: no-drag;

  .mini-player:hover & {
    opacity: 1;
  }
}

.window-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(12, 14, 24, 0.65);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 9999px;
  color: #ffffff;
  cursor: pointer;
  transition: all 0.2s ease;

  .el-icon {
    font-size: 13px;
  }

  &:hover {
    transform: scale(1.08);
  }

  &.expand-btn:hover {
    background: rgba(var(--primary-color-rgb), 0.88);
    border-color: transparent;
  }

  &.minimize-btn:hover {
    background: rgba(245, 158, 11, 0.88);
    border-color: transparent;
  }

  &.close-btn:hover {
    background: rgba(239, 68, 68, 0.88);
    border-color: transparent;
  }
}

.song-info {
  .song-title {
    font-size: 15px;
    font-weight: 600;
    color: #ffffff;
    margin-bottom: 3px;
    max-width: 268px;
  }

  .song-artist {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.75);
    max-width: 268px;
  }
}

.control-section {
  width: 300px;
  height: 60px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  padding: 6px 12px 8px;
  background: var(--surface-bg-elevated);
  backdrop-filter: blur(18px);
  border-top: 1px solid var(--surface-border);
  -webkit-app-region: no-drag;
}

.progress-bar {
  height: 12px;
  display: flex;
  align-items: center;

  .progress-slider {
    width: 100%;

    :deep(.el-slider__runway) {
      height: 3.5px;
      background: rgba(148, 163, 184, 0.24);
      border-radius: 999px;
    }

    :deep(.el-slider__bar) {
      height: 3.5px;
      background: $gradient-primary;
      border-radius: 999px;
    }

    :deep(.el-slider__button-wrapper) {
      opacity: 0;
      transition: opacity 0.15s ease;
    }

    &:hover {
      :deep(.el-slider__button-wrapper) {
        opacity: 1;
      }

      :deep(.el-slider__button) {
        width: 11px;
        height: 11px;
        border: 2px solid var(--primary-color);
        background: #ffffff;
      }
    }
  }
}

.controls {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 8px;
}

.controls-left {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 14px;
}

.controls-center {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
}

.controls-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.control-btn {
  font-size: 22px;
  color: $text-secondary;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: $text-primary;
    transform: scale(1.1);
  }

  &.small {
    font-size: 18px;
  }

  &.disabled {
    opacity: 0.3;
    pointer-events: none;
  }
}

.play-btn {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $gradient-primary;
  border-radius: 50%;
  color: #ffffff;
  font-size: 17px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(var(--primary-color-rgb), 0.45);

  &:hover {
    transform: scale(1.07);
    box-shadow: 0 6px 16px rgba(var(--primary-color-rgb), 0.6);
  }

  &:active {
    transform: scale(0.95);
  }
}

.volume-slider {
  display: flex;
  flex-direction: column;
  align-items: center;

  .volume-value {
    margin-top: 8px;
    font-size: 11px;
    color: $text-muted;
  }
}

.queue-btn-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  cursor: pointer;
}

.queue-badge {
  position: absolute;
  top: -6px;
  right: -8px;
  min-width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $gradient-primary;
  color: #ffffff;
  font-size: 10px;
  font-weight: 600;
  border-radius: 9999px;
  padding: 0 4px;
}

.mini-queue {
  max-height: 300px;
  display: flex;
  flex-direction: column;
  -webkit-app-region: no-drag;
}

.mini-queue-header {
  padding: 12px 16px;
  font-size: 13px;
  font-weight: 600;
  color: $text-primary;
  border-bottom: 1px solid var(--border-color-light);
  overflow-wrap: break-word;
  line-height: 1.35;
}

.mini-queue-list {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  max-height: 240px;
}

.virtual-scroll-spacer {
  position: relative;
  width: 100%;
}

.virtual-scroll-slice {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  will-change: transform;
}

.mini-queue-item {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  height: 46px;
  box-sizing: border-box;
  padding: 6px 16px;
  cursor: pointer;
  transition: background 0.16s ease;

  &:hover {
    background: var(--bg-hover);
  }

  &.active {
    background: rgba(var(--primary-color-rgb), 0.15);

    .queue-song-title {
      color: $primary-color;
    }
  }
}

.queue-song-title {
  font-size: 13px;
  color: $text-primary;
  max-width: 248px;
}

.queue-song-artist {
  font-size: 11px;
  color: $text-muted;
  max-width: 248px;
}

.mini-queue-empty {
  padding: 24px 16px;
  text-align: center;
  color: $text-muted;
  font-size: 13px;
}

.truncate {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

<style lang="scss">
.mini-player-volume-popover {
  min-width: auto !important;
  padding: 12px 0 !important;
  -webkit-app-region: no-drag;
}
</style>
