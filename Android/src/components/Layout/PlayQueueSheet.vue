<template>
  <transition name="sheet-up">
    <div v-if="playerStore.showQueue" class="sheet-backdrop" @click.self="playerStore.showQueue = false">
      <div class="sheet-panel glass-elevated">
        <div class="sheet-handle"></div>

        <div class="queue-header">
          <div class="header-left">
            <h3>{{ $t('player.playQueue') }}</h3>
            <span class="queue-count">({{ playerStore.queueLength }})</span>
          </div>
          <div class="header-actions">
            <button
              type="button"
              class="mode-pill"
              @click="playerStore.togglePlayMode()"
            >
              <component :is="playModeIcon" :size="15" />
              <span>{{ playModeLabel }}</span>
            </button>
            <button
              type="button"
              class="icon-btn"
              :disabled="playerStore.queueLength === 0"
              :title="$t('playlist.saveQueueToPlaylist')"
              :aria-label="$t('playlist.saveQueueToPlaylist')"
              @click="handleSaveQueueToPlaylist"
            >
              <FolderPlus :size="18" />
            </button>
            <button
              type="button"
              class="icon-btn"
              :disabled="playerStore.queueLength === 0"
              :aria-label="$t('player.clearQueue')"
              @click="handleClearQueue"
            >
              <Trash2 :size="18" />
            </button>
            <button
              type="button"
              class="icon-btn"
              :aria-label="$t('common.close')"
              @click="playerStore.showQueue = false"
            >
              <X :size="20" />
            </button>
          </div>
        </div>

        <div class="queue-sub" v-if="playerStore.queueLength > 0">
          <span>{{ $t('common.totalSongs', { count: playerStore.queueLength }) }} · {{ $t('android.totalDuration') }} {{ totalDurationText }}</span>
          <span class="drag-hint">{{ $t('android.dragHint') }}</span>
        </div>

        <div v-if="playerStore.currentSong" class="now-playing-strip">
          <span class="np-label">{{ $t('player.nowPlaying') }}</span>
          <span class="np-song truncate">{{ playerStore.currentSong.title }} - {{ formatArtist(playerStore.currentSong.artist, $t) }}</span>
        </div>

        <div v-if="playerStore.queueLength === 0" class="queue-empty">
          <ListMusic :size="40" />
          <p>{{ $t('player.emptyQueue') }}</p>
        </div>

        <div v-else ref="queueListRef" class="queue-list">
          <div
            v-for="(song, idx) in playerStore.queue"
            :key="song.id"
            class="queue-item"
            :class="{ active: playerStore.currentSong?.id === song.id }"
            @click="playerStore.play(song, false)"
          >
            <div class="drag-handle" @click.stop>
              <GripVertical :size="18" />
            </div>

            <span class="item-index">{{ idx + 1 }}</span>

            <div class="item-info">
              <div class="item-title truncate">{{ song.title }}</div>
              <div class="item-artist truncate">{{ formatArtist(song.artist, $t) }}</div>
            </div>

            <span class="item-dur">{{ formatDuration(song.duration) }}</span>

            <button
              type="button"
              class="icon-btn fav-btn"
              :class="{ active: libraryStore.favoriteIds.has(song.id) }"
              :aria-label="
                libraryStore.favoriteIds.has(song.id)
                  ? $t('favoriteMusic.removeFromFavorites')
                  : $t('favoriteMusic.addToFavorites')
              "
              @click.stop="handleToggleFavorite(song.id)"
            >
              <Star
                :size="16"
                :fill="libraryStore.favoriteIds.has(song.id) ? 'currentColor' : 'none'"
              />
            </button>

            <button
              type="button"
              class="icon-btn remove-btn"
              :aria-label="$t('common.remove')"
              @click.stop="playerStore.removeFromQueue(song.id)"
            >
              <X :size="16" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import {
  ArrowRightLeft,
  FolderPlus,
  GripVertical,
  ListMusic,
  Repeat,
  Repeat1,
  Shuffle,
  Star,
  Trash2,
  X,
} from 'lucide-vue-next'
import Sortable from 'sortablejs'
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { showConfirm } from '@/composables/useConfirm'
import { triggerLightHaptic } from '@/composables/useHaptics'
import { useOverlaySheets } from '@/composables/useOverlaySheets'
import { showToast } from '@/composables/useToast'
import { useLibraryStore } from '@/stores/library.store'
import { usePlayerStore } from '@/stores/player.store'
import { formatArtist, formatDuration, formatTotalDuration } from '@/utils/format'

const playerStore = usePlayerStore()
const libraryStore = useLibraryStore()
const { openAddToPlaylist } = useOverlaySheets()
const { t } = useI18n()

const queueListRef = ref<HTMLElement | null>(null)
let sortableInstance: Sortable | null = null

const playModeIcon = computed(() => {
  switch (playerStore.playMode) {
    case 'loop':
      return Repeat
    case 'single':
      return Repeat1
    case 'random':
      return Shuffle
    default:
      return ArrowRightLeft
  }
})

const playModeLabel = computed(() => {
  switch (playerStore.playMode) {
    case 'loop':
      return t('player.playModeLoop')
    case 'single':
      return t('player.playModeSingle')
    case 'random':
      return t('player.playModeRandom')
    default:
      return t('player.playModeSequence')
  }
})

const totalDurationText = computed(() => {
  const totalSec = playerStore.queue.reduce((acc, s) => acc + (s.duration || 0), 0)
  return formatTotalDuration(totalSec, t)
})

const initSortable = () => {
  if (sortableInstance) {
    sortableInstance.destroy()
    sortableInstance = null
  }
  if (!queueListRef.value) return

  sortableInstance = Sortable.create(queueListRef.value, {
    handle: '.drag-handle',
    animation: 150,
    onEnd: (evt) => {
      if (evt.oldIndex !== undefined && evt.newIndex !== undefined && evt.oldIndex !== evt.newIndex) {
        void playerStore.reorderQueue(evt.oldIndex, evt.newIndex)
      }
    },
  })
}

watch(
  () => [playerStore.showQueue, playerStore.queue.length] as const,
  async ([visible, len]) => {
    if (visible && len > 0) {
      await nextTick()
      initSortable()
      const activeEl = queueListRef.value?.querySelector('.queue-item.active')
      activeEl?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    } else if (!visible && sortableInstance) {
      sortableInstance.destroy()
      sortableInstance = null
    }
  },
)

onUnmounted(() => {
  if (sortableInstance) {
    sortableInstance.destroy()
    sortableInstance = null
  }
})

const handleClearQueue = async () => {
  const confirmed = await showConfirm({
    message: t('player.confirmClearQueue'),
    type: 'warning',
  })
  if (confirmed) {
    await playerStore.clearQueue()
  }
}

const handleSaveQueueToPlaylist = () => {
  if (playerStore.queue.length === 0) return
  openAddToPlaylist(playerStore.queue.map((s) => s.id))
}

const handleToggleFavorite = async (musicId: number) => {
  void triggerLightHaptic()
  const nextFav = await libraryStore.toggleFavorite(musicId)
  if (nextFav !== null) {
    showToast(
      nextFav ? t('favoriteMusic.addedToFavorites') : t('favoriteMusic.removedFromFavorites'),
      'success',
    )
  } else {
    showToast(t('favoriteMusic.favoriteFailed'), 'error')
  }
}
</script>

<style lang="scss" scoped>
.sheet-backdrop {
  position: fixed;
  inset: 0;
  z-index: $z-sheet;
  background: rgba(0, 0, 0, 0.56);
  display: flex;
  align-items: flex-end;
}

.sheet-panel {
  width: 100%;
  height: 72vh;
  border-radius: 30px 30px 0 0;
  padding: 10px 14px calc(16px + var(--safe-bottom));
  display: flex;
  flex-direction: column;
}

.sheet-handle {
  width: 40px;
  height: 4px;
  border-radius: 999px;
  background: var(--border-color-hover);
  margin: 0 auto 10px;
}

.queue-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.header-left {
  display: flex;
  align-items: baseline;
  gap: 6px;

  h3 {
    font-size: $font-size-md;
    font-weight: $font-weight-semibold;
  }

  .queue-count {
    font-size: $font-size-xs;
    color: $text-muted;
  }
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

.mode-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: $font-size-xs;
  background: var(--surface-subtle);
  color: $text-secondary;
}

.queue-sub {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: $text-muted;
  padding: 6px 2px 10px;
  border-bottom: 1px solid $border-color;
}

.now-playing-strip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  margin-top: 6px;
  border-radius: 999px;
  background: rgba(var(--primary-color-rgb), 0.08);
  font-size: 12px;
}

.np-label {
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(var(--primary-color-rgb), 0.16);
  color: $primary-color;
  font-size: 11px;
  font-weight: $font-weight-semibold;
  flex-shrink: 0;
}

.np-song {
  color: $text-secondary;
  min-width: 0;
}

.queue-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: $text-muted;
}

.queue-list {
  flex: 1;
  overflow-y: auto;
  padding-top: 6px;
}

.queue-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 8px;
  border-radius: 18px;

  &.active {
    background: linear-gradient(
      90deg,
      rgba(var(--primary-color-rgb), 0.16) 0%,
      transparent 100%
    );

    .item-title,
    .item-index {
      color: $primary-color;
      font-weight: $font-weight-semibold;
    }
  }
}

.drag-handle {
  padding: 4px;
  color: $text-muted;
  touch-action: none;
}

.item-index {
  width: 24px;
  text-align: center;
  font-size: $font-size-xs;
  color: $text-muted;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-title {
  font-size: $font-size-sm;
}

.item-artist {
  font-size: 11px;
  color: $text-secondary;
}

.item-dur {
  font-size: 11px;
  color: $text-muted;
  font-variant-numeric: tabular-nums;
}

.fav-btn {
  width: 32px;
  height: 32px;
  color: $text-muted;

  &.active {
    color: $accent-color;
  }
}

.remove-btn {
  width: 34px;
  height: 34px;
  color: $text-muted;
}
</style>
