<template>
  <aside
    class="play-queue-sidebar craft-surface"
    :class="[
      { visible: playerStore.showQueue },
      `dock-${settingsStore.dockStyle}`
    ]"
  >
    <!-- 侧边栏头部 -->
    <div class="queue-header">
      <div class="header-left">
        <span class="queue-badge-icon">
          <el-icon><List /></el-icon>
        </span>
        <div>
          <span class="queue-title">{{ $t('player.playQueue') }}</span>
          <span class="queue-count">({{ playerStore.queueLength }})</span>
        </div>
      </div>
      <div class="header-actions">
        <el-tooltip :content="$t('player.clearQueue')" placement="bottom">
          <el-button text circle size="small" @click="handleClearQueue" :disabled="playerStore.queueLength === 0">
            <el-icon><Delete /></el-icon>
          </el-button>
        </el-tooltip>
        <el-button text circle size="small" @click="playerStore.toggleQueue">
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
    </div>

    <!-- 当前播放卡片 -->
    <div v-if="playerStore.currentSong" class="now-playing">
      <div class="now-playing-label">
        <span class="label-dot" :class="{ paused: !playerStore.isPlaying }"></span>
        <span>{{ $t('player.nowPlaying') }}</span>
      </div>
      <div class="now-playing-info">
        <div class="song-cover" :class="{ spinning: playerStore.isPlaying }">
          <img
            v-if="playerStore.currentSong.cover_path && playerStore.currentSong.cover_path.length > 5"
            :src="`local-image://${playerStore.currentSong.cover_path.replace(/\\\\/g, '/')}`"
            alt=""
          />
          <div v-else class="cover-placeholder">
            <el-icon><Headset /></el-icon>
          </div>
        </div>
        <div class="song-detail">
          <div class="song-title truncate" dir="auto" v-tooltip="formatTrackTitle(playerStore.currentSong.title)">
            {{ formatTrackTitle(playerStore.currentSong.title) }}
          </div>
          <div class="song-artist truncate" dir="auto" v-tooltip="formatArtist(playerStore.currentSong.artist)">
            {{ formatArtist(playerStore.currentSong.artist) }}
          </div>
        </div>
      </div>
    </div>

    <!-- 队列列表 -->
    <div class="queue-list" ref="queueListRef">
      <div v-if="playerStore.queueLength === 0" class="queue-empty">
        <el-icon class="empty-icon"><List /></el-icon>
        <span>{{ $t('player.emptyQueue') }}</span>
      </div>

      <div v-else ref="sortableQueueRef" class="queue-items-container">
        <div
          v-for="(song, index) in playerStore.queue"
          :key="song.id"
          class="queue-item"
          :class="{ active: playerStore.currentSong?.id === song.id }"
          @click="handlePlaySong(song)"
        >
          <span class="drag-handle" v-tooltip="$t('player.dragToReorder')" @click.stop>
            <el-icon><Rank /></el-icon>
          </span>

          <div class="item-index">
            <template v-if="playerStore.currentSong?.id === song.id && playerStore.isPlaying">
              <div class="playing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </template>
            <template v-else>
              {{ index + 1 }}
            </template>
          </div>

          <div class="item-info">
            <div class="item-title truncate" dir="auto" v-tooltip="formatTrackTitle(song.title)">
              {{ formatTrackTitle(song.title) }}
            </div>
            <div class="item-artist truncate" dir="auto" v-tooltip="formatArtist(song.artist)">
              {{ formatArtist(song.artist) }}
            </div>
          </div>

          <span class="item-duration" dir="ltr">{{ formatDuration(song.duration) }}</span>

          <button type="button" class="item-remove" @click.stop="handleRemoveSong(song.id)">
            <el-icon><Close /></el-icon>
          </button>
        </div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div v-if="playerStore.queueLength > 0" class="queue-footer">
      <div class="total-info">
        {{ $t('common.total') }} {{ playerStore.queueLength }} {{ $t('common.songs') }} · {{ formatTotalDuration }}
      </div>
      <button type="button" class="play-mode-pill" @click="playerStore.togglePlayMode">
        <el-icon><component :is="playModeIcon" /></el-icon>
        <span>{{ playModeText }}</span>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { showConfirm } from '@/hooks/useConfirm'
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import type { Music } from '@/types/music'
import { formatArtist, formatDuration, formatTrackTitle } from '@/utils/format'
import {
  Close,
  Delete,
  Headset,
  List,
  Rank,
  Refresh,
  RefreshRight,
  Sort,
  Switch
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import Sortable from 'sortablejs'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const playerStore = usePlayerStore()
const settingsStore = useSettingsStore()
const { t } = useI18n()

const queueListRef = ref<HTMLElement | null>(null)
const sortableQueueRef = ref<HTMLElement | null>(null)
let sortableInstance: Sortable | null = null

const initSortable = () => {
  if (!sortableQueueRef.value) return
  if (sortableInstance) {
    sortableInstance.destroy()
    sortableInstance = null
  }
  sortableInstance = Sortable.create(sortableQueueRef.value, {
    animation: 160,
    handle: '.drag-handle',
    ghostClass: 'queue-drag-ghost',
    chosenClass: 'queue-drag-chosen',
    onEnd: (evt) => {
      if (evt.oldIndex !== undefined && evt.newIndex !== undefined && evt.oldIndex !== evt.newIndex) {
        playerStore.reorderQueue(evt.oldIndex, evt.newIndex)
      }
    }
  })
}

const destroySortable = () => {
  if (sortableInstance) {
    sortableInstance.destroy()
    sortableInstance = null
  }
}

watch(
  () => playerStore.queueLength > 0 && playerStore.showQueue,
  (active) => {
    if (active) {
      nextTick(initSortable)
    } else {
      destroySortable()
    }
  }
)

onMounted(() => {
  if (playerStore.queueLength > 0 && playerStore.showQueue) {
    nextTick(initSortable)
  }
})

onUnmounted(() => {
  destroySortable()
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

const formatTotalDuration = computed(() => {
  const totalSeconds = playerStore.queue.reduce((acc, song) => acc + (song.duration || 0), 0)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)

  if (hours > 0) {
    return t('player.hoursMinutes', { hours, minutes })
  }
  return t('player.minutesOnly', { minutes })
})

const handlePlaySong = (song: Music) => {
  playerStore.play(song, false)
}

const handleRemoveSong = (songId: number) => {
  playerStore.removeFromQueue(songId)
}

const handleClearQueue = async () => {
  const confirmed = await showConfirm({ message: t('player.confirmClearQueue'), type: 'warning' })
  if (!confirmed) return

  playerStore.clearQueue()
  ElMessage.success(t('player.queueCleared'))
}

watch(() => playerStore.showQueue, (show) => {
  if (show && playerStore.currentSong) {
    nextTick(() => {
      scrollToCurrentSong()
    })
  }
})

const scrollToCurrentSong = () => {
  if (!queueListRef.value) return
  const activeItem = queueListRef.value.querySelector('.queue-item.active')
  if (activeItem) {
    activeItem.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}
</script>

<style lang="scss" scoped>
$queue-width: 332px;

.play-queue-sidebar {
  position: fixed;
  top: $header-height;
  right: 0;
  width: 320px;
  height: calc(100vh - #{$header-height} - #{$player-height});
  border-radius: 20px 0 0 0;
  display: flex;
  flex-direction: column;
  transform: translateX(calc(100% + 24px));
  transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);
  z-index: $z-fixed;
  overflow: hidden;

  &.dock-floating {
    top: calc(#{$header-height} + 12px);
    right: 14px;
    width: $queue-width;
    height: auto;
    bottom: 110px;
    border-radius: 24px;
  }

  &.dock-orbital {
    top: calc(#{$header-height} + 12px);
    right: 14px;
    width: $queue-width;
    height: auto;
    bottom: 24px;
    border-radius: 24px;
  }

  &.visible {
    transform: translateX(0);
  }
}

.queue-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 12px;
  border-bottom: 1px solid var(--border-color-light);
  flex-shrink: 0;

  .header-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1;

    > div {
      min-width: 0;
    }
  }

  .queue-badge-icon {
    width: 30px;
    height: 30px;
    border-radius: 10px;
    background: rgba(var(--primary-color-rgb), 0.16);
    color: $primary-color;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
  }

  .queue-title {
    font-size: $font-size-md;
    font-weight: $font-weight-semibold;
    color: $text-primary;
  }

  .queue-count {
    margin-inline-start: 6px;
    font-size: $font-size-xs;
    color: $text-muted;
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }
}

.now-playing {
  margin: 12px 14px 6px;
  padding: 12px;
  border-radius: 16px;
  background: $gradient-card;
  border: 1px solid rgba(var(--primary-color-rgb), 0.22);
  flex-shrink: 0;

  .now-playing-label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-weight: $font-weight-semibold;
    color: $primary-color;
    margin-bottom: 8px;
    text-transform: uppercase;
    letter-spacing: 0.04em;

    .label-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: $primary-color;
      animation: pulse-dot 1.5s ease-in-out infinite;

      &.paused {
        animation: none;
        opacity: 0.55;
      }
    }
  }

  .now-playing-info {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .song-cover {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
    border: 1.5px solid rgba(var(--primary-color-rgb), 0.35);
    animation: vinyl-spin 16s linear infinite;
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
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: $gradient-card;
      color: $text-muted;
      font-size: 18px;
    }
  }

  .song-detail {
    flex: 1;
    min-width: 0;

    .song-title {
      font-size: $font-size-sm;
      font-weight: $font-weight-semibold;
      color: $text-primary;
      margin-bottom: 2px;
    }

    .song-artist {
      font-size: $font-size-xs;
      color: $text-muted;
    }
  }
}

@keyframes pulse-dot {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }

  50% {
    opacity: 0.45;
    transform: scale(0.8);
  }
}

.queue-list {
  flex: 1;
  overflow-y: auto;
  padding: 6px 8px;
}

.queue-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: $text-muted;
  gap: $spacing-sm;

  .empty-icon {
    font-size: 44px;
    opacity: 0.35;
  }
}

.queue-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  margin-bottom: 4px;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.18s ease;

  &:hover {
    background: var(--bg-hover);

    .drag-handle,
    .item-remove {
      opacity: 1;
    }
  }

  &.active {
    background: $gradient-card;

    .item-title,
    .item-index {
      color: $primary-color;
      font-weight: $font-weight-semibold;
    }
  }
}

.drag-handle {
  color: $text-muted;
  font-size: 13px;
  opacity: 0;
  cursor: grab;
  display: inline-flex;
  align-items: center;
  transition: opacity 0.16s ease, color 0.16s ease;

  &:hover {
    color: $primary-color;
  }

  &:active {
    cursor: grabbing;
  }
}

.queue-drag-ghost {
  opacity: 0.4;
  background: rgba(var(--primary-color-rgb), 0.16);
}

.queue-drag-chosen {
  background: var(--bg-hover);
}

.item-index {
  width: 24px;
  font-size: $font-size-xs;
  color: $text-muted;
  text-align: center;
  flex-shrink: 0;
}

.playing-indicator {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 2px;
  height: 14px;

  span {
    width: 3px;
    background: $primary-color;
    border-radius: 1.5px;
    animation: equalizer 0.8s ease-in-out infinite;

    &:nth-child(1) {
      animation-delay: 0s;
      height: 60%;
    }

    &:nth-child(2) {
      animation-delay: 0.2s;
      height: 100%;
    }

    &:nth-child(3) {
      animation-delay: 0.4s;
      height: 40%;
    }
  }
}

@keyframes equalizer {
  0%,
  100% {
    height: 40%;
  }
  50% {
    height: 100%;
  }
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-title {
  font-size: $font-size-sm;
  color: $text-primary;
  margin-bottom: 2px;
}

.item-artist {
  font-size: $font-size-xs;
  color: $text-muted;
}

.item-duration {
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: $text-muted;
  flex-shrink: 0;
}

.item-remove {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  color: $text-muted;
  opacity: 0;
  transition: all 0.18s ease;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;

  &:hover {
    color: $error-color;
    background: rgba(239, 68, 68, 0.12);
  }
}

.queue-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 10px;
  padding: 10px 14px;
  border-top: 1px solid var(--border-color-light);
  background: rgba(var(--bg-secondary-rgb), 0.35);
  flex-shrink: 0;

  .total-info {
    font-size: 11px;
    color: $text-muted;
  }

  .play-mode-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: 9999px;
    border: 1px solid var(--surface-border);
    background: transparent;
    font-size: 11px;
    color: $text-secondary;
    white-space: nowrap;
    flex-shrink: 0;
    cursor: pointer;
    transition: all 0.18s ease;

    &:hover {
      color: $primary-color;
      border-color: rgba(var(--primary-color-rgb), 0.4);
      background: rgba(var(--primary-color-rgb), 0.12);
    }
  }
}
</style>
