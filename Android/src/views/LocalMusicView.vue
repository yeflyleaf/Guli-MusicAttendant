<template>
  <div class="local-music-view">
    <div class="sticky-top">
      <div class="header-row">
        <div>
          <h1 class="page-title gradient-text">{{ $t('localMusic.title') }}</h1>
          <span class="sub-count">
            {{
              searchQuery.trim()
                ? $t('common.filteredSongs', {
                    shown: sortedList.length,
                    total: libraryStore.allMusic.length,
                  })
                : $t('common.totalSongs', { count: sortedList.length })
            }}
          </span>
        </div>

        <div class="header-btns">
          <button
            type="button"
            class="icon-btn glass action-circle"
            :title="$t('android.folderFilter')"
            :aria-label="$t('android.folderFilter')"
            @click="openFolderFilter()"
          >
            <FolderFilter :size="17" />
          </button>
          <button
            type="button"
            class="icon-btn glass action-circle"
            :title="$t('settings.library.scanAll')"
            :aria-label="$t('settings.library.scanAll')"
            :disabled="libraryStore.isScanning"
            @click="handleScan"
          >
            <RefreshCw :size="17" :class="{ spinning: libraryStore.isScanning }" />
          </button>
          <button
            type="button"
            class="btn btn-sm"
            :class="{ 'btn-primary': isEditMode }"
            @click="toggleEditMode"
          >
            {{ isEditMode ? $t('common.done') : $t('common.edit') }}
          </button>
        </div>
      </div>

      <SearchInput
        v-model="searchQuery"
        :placeholder="$t('localMusic.searchPlaceholder')"
      />

      <div class="toolbar-row">
        <div class="sort-chips">
          <button
            v-for="opt in sortOptions"
            :key="opt.key"
            type="button"
            class="sort-chip"
            :class="{ active: sortBy === opt.key }"
            @click="toggleSort(opt.key)"
          >
            <span>{{ $t(opt.labelKey) }}</span>
            <ArrowUpDown v-if="sortBy === opt.key" :size="12" />
          </button>
        </div>

        <div class="play-split-group">
          <button
            type="button"
            class="btn btn-primary btn-sm"
            :disabled="sortedList.length === 0"
            @click="handlePlayAll"
          >
            <Play :size="14" />
            {{ $t('localMusic.playAll') }}
          </button>
          <button
            type="button"
            class="icon-btn glass shuffle-mini-btn"
            :disabled="sortedList.length === 0"
            :title="$t('favoriteMusic.shufflePlay')"
            :aria-label="$t('favoriteMusic.shufflePlay')"
            @click="handleShuffleAll"
          >
            <Shuffle :size="15" />
          </button>
        </div>
      </div>

      <div v-if="isEditMode" class="edit-bar glass">
        <button type="button" class="btn btn-sm" @click="toggleSelectAll">
          {{ allSelected ? $t('common.deselectAll') : $t('common.selectAll') }}
        </button>
        <div class="edit-actions">
          <button
            type="button"
            class="btn btn-sm"
            :disabled="selectedIds.size === 0"
            @click="handleBatchAddPlaylist"
          >
            {{ $t('playlist.addToPlaylist') }}
          </button>
          <button
            type="button"
            class="btn btn-sm"
            :disabled="selectedIds.size === 0"
            @click="handleBatchFavorite"
          >
            {{
              allSelectedFavorited
                ? $t('favoriteMusic.unfavoriteSelected')
                : $t('favoriteMusic.favoriteSelected')
            }}
          </button>
          <button
            type="button"
            class="btn btn-sm btn-danger"
            :disabled="selectedIds.size === 0"
            @click="handleBatchHide"
          >
            {{ $t('localMusic.removeSelected') }} ({{ selectedIds.size }})
          </button>
        </div>
      </div>
    </div>

    <div v-if="sortedList.length > 0" class="song-list" @scroll.passive="onListScroll">
      <SongListItem
        v-for="(song, idx) in visibleList"
        :key="song.id"
        :song="song"
        :is-current="playerStore.currentSong?.id === song.id"
        :is-playing="playerStore.isPlaying"
        :edit-mode="isEditMode"
        :is-selected="selectedIds.has(song.id)"
        :is-missing="libraryStore.missingFileIds.has(song.id)"
        :is-invalid="libraryStore.invalidMusicIds.has(song.id)"
        :subtitle-extra="
          sortBy === 'play_count'
            ? $t('android.playCountLabel', { count: formatPlayCount(song.play_count, locale) })
            : undefined
        "
        @play="playAt(idx)"
        @toggle-select="toggleSelect(song.id)"
        @toggle-favorite="handleToggleFavorite(song.id)"
        @more="openSongActions(song)"
      />

      <button
        v-if="visibleLimit < sortedList.length"
        type="button"
        class="btn load-more-btn"
        @click="visibleLimit += 40"
      >
        {{ $t('common.loadMore') }} ({{ visibleList.length }} / {{ sortedList.length }})
      </button>
    </div>

    <EmptyState
      v-else
      icon="folder"
      :title="searchQuery.trim() ? $t('localMusic.noSearchResult') : $t('localMusic.noMusic')"
      :subtitle="$t('android.scanDeviceDesc')"
    >
      <template v-if="!searchQuery.trim()" #action>
        <button type="button" class="btn btn-primary" @click="handleScan">
          {{ $t('android.scanDevice') }}
        </button>
      </template>
    </EmptyState>

    <input
      ref="webFileInputRef"
      type="file"
      accept="audio/*,.lrc,.txt"
      multiple
      class="hidden-file-input"
      @change="onWebFilesSelected"
    />
  </div>
</template>

<script setup lang="ts">
import { ArrowUpDown, FolderCog as FolderFilter, Play, RefreshCw, Shuffle } from 'lucide-vue-next'
import { computed, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import EmptyState from '@/components/Base/EmptyState.vue'
import SearchInput from '@/components/Base/SearchInput.vue'
import SongListItem from '@/components/Base/SongListItem.vue'
import { showConfirm } from '@/composables/useConfirm'
import { triggerLightHaptic } from '@/composables/useHaptics'
import { useOverlaySheets } from '@/composables/useOverlaySheets'
import { usePlaybackGuard } from '@/composables/usePlaybackGuard'
import { showToast } from '@/composables/useToast'
import { isNativeAndroid } from '@/services/bridge'
import { useLibraryStore } from '@/stores/library.store'
import { shuffleArray, usePlayerStore } from '@/stores/player.store'
import { formatPlayCount, parseTimestampMs } from '@/utils/format'
import { compareWithEnglishFirst } from '@/utils/sort'

defineOptions({ name: 'LocalMusicView' })

type SortField = 'title' | 'artist' | 'duration' | 'created_at' | 'play_count'

const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const { openSongActions, openAddToPlaylist, openFolderFilter } = useOverlaySheets()
const { confirmPlayIfInvalid } = usePlaybackGuard()
const { t, locale } = useI18n()

const searchQuery = ref('')
const sortBy = ref<SortField>('created_at')
const sortOrder = ref<'ASC' | 'DESC'>('DESC')
const visibleLimit = ref(40)
const isEditMode = ref(false)
const selectedIds = ref<Set<number>>(new Set())
const webFileInputRef = ref<HTMLInputElement | null>(null)
let progressiveRafId: number | null = null

const sortOptions: Array<{ key: SortField; labelKey: string }> = [
  { key: 'created_at', labelKey: 'android.sortAdded' },
  { key: 'title', labelKey: 'android.sortTitle' },
  { key: 'artist', labelKey: 'android.sortArtist' },
  { key: 'duration', labelKey: 'android.sortDuration' },
  { key: 'play_count', labelKey: 'android.sortPlayCount' },
]

const filteredList = computed(() => {
  const kw = searchQuery.value.trim().toLowerCase()
  if (!kw) return libraryStore.allMusic
  return libraryStore.allMusic.filter(
    (s) =>
      s.title.toLowerCase().includes(kw) ||
      s.artist.toLowerCase().includes(kw) ||
      s.album.toLowerCase().includes(kw),
  )
})

const sortedList = computed(() => {
  const list = [...filteredList.value]
  const dir = sortOrder.value === 'ASC' ? 1 : -1
  list.sort((a, b) => {
    if (sortBy.value === 'duration') {
      return ((a.duration || 0) - (b.duration || 0)) * dir
    }
    if (sortBy.value === 'play_count') {
      return ((a.play_count || 0) - (b.play_count || 0)) * dir
    }
    if (sortBy.value === 'created_at') {
      const ta = parseTimestampMs(a.created_at)
      const tb = parseTimestampMs(b.created_at)
      return (ta - tb) * dir
    }
    if (sortBy.value === 'title') {
      return compareWithEnglishFirst(a.title, b.title, locale.value) * dir
    }
    return compareWithEnglishFirst(a.artist, b.artist, locale.value) * dir
  })
  return list
})

const visibleList = computed(() => sortedList.value.slice(0, visibleLimit.value))

const scheduleProgressiveExpand = () => {
  if (progressiveRafId !== null) {
    cancelAnimationFrame(progressiveRafId)
    progressiveRafId = null
  }
  const target = sortedList.value.length
  if (visibleLimit.value >= target) return

  const step = () => {
    progressiveRafId = null
    if (visibleLimit.value < sortedList.value.length) {
      visibleLimit.value = Math.min(sortedList.value.length, visibleLimit.value + 40)
      if (visibleLimit.value < sortedList.value.length && visibleLimit.value < 200) {
        progressiveRafId = requestAnimationFrame(step)
      }
    }
  }
  progressiveRafId = requestAnimationFrame(step)
}

watch(searchQuery, () => {
  visibleLimit.value = 40
  scheduleProgressiveExpand()
})

watch(
  () => libraryStore.allMusic.length,
  () => {
    scheduleProgressiveExpand()
  },
  { immediate: true },
)

onUnmounted(() => {
  if (progressiveRafId !== null) {
    cancelAnimationFrame(progressiveRafId)
    progressiveRafId = null
  }
})

watch(
  () => libraryStore.allMusic.map((s) => s.id).join(','),
  () => {
    if (selectedIds.value.size === 0) return
    const valid = new Set(libraryStore.allMusic.map((s) => s.id))
    const next = new Set<number>()
    for (const id of selectedIds.value) {
      if (valid.has(id)) next.add(id)
    }
    selectedIds.value = next
  },
)

const allSelected = computed(
  () => sortedList.value.length > 0 && sortedList.value.every((s) => selectedIds.value.has(s.id)),
)

const allSelectedFavorited = computed(
  () =>
    selectedIds.value.size > 0 &&
    Array.from(selectedIds.value).every((id) => libraryStore.favoriteIds.has(id)),
)

const toggleSort = (key: SortField) => {
  if (sortBy.value === key) {
    sortOrder.value = sortOrder.value === 'ASC' ? 'DESC' : 'ASC'
  } else {
    sortBy.value = key
    sortOrder.value = key === 'created_at' || key === 'play_count' ? 'DESC' : 'ASC'
  }
}

const exitEditMode = () => {
  selectedIds.value = new Set()
  isEditMode.value = false
}

const toggleEditMode = () => {
  isEditMode.value = !isEditMode.value
  if (!isEditMode.value) selectedIds.value.clear()
}

const toggleSelect = (id: number) => {
  const next = new Set(selectedIds.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  selectedIds.value = next
}

const toggleSelectAll = () => {
  if (allSelected.value) {
    selectedIds.value = new Set()
  } else {
    selectedIds.value = new Set(sortedList.value.map((s) => s.id))
  }
}

const handleBatchAddPlaylist = () => {
  if (selectedIds.value.size === 0) return
  openAddToPlaylist(Array.from(selectedIds.value), { onAdded: exitEditMode })
}

const handleBatchFavorite = async () => {
  if (selectedIds.value.size === 0) return
  const ids = Array.from(selectedIds.value)
  if (allSelectedFavorited.value) {
    const removed = await libraryStore.setFavoriteBatch(ids, false)
    if (removed === null) {
      showToast(t('favoriteMusic.favoriteFailed'), 'error')
      return
    }
    showToast(t('favoriteMusic.unfavoriteSuccess', { count: removed }), 'success')
    exitEditMode()
    return
  }
  const added = await libraryStore.setFavoriteBatch(ids, true)
  if (added === null) {
    showToast(t('favoriteMusic.favoriteFailed'), 'error')
    return
  }
  if (added === 0) {
    showToast(t('favoriteMusic.alreadyAllFavorited'), 'info')
  } else {
    showToast(t('favoriteMusic.favoriteSuccess', { count: added }), 'success')
  }
  exitEditMode()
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

const handleBatchHide = async () => {
  if (selectedIds.value.size === 0) return
  const ok = await showConfirm({
    message: t('localMusic.confirmDelete', { count: selectedIds.value.size }),
    type: 'warning',
  })
  if (!ok) return
  await libraryStore.hideFromLocalBatch(Array.from(selectedIds.value))
  showToast(t('localMusic.removeSuccess'), 'success')
  selectedIds.value = new Set()
  isEditMode.value = false
}

const playAt = async (idx: number) => {
  void triggerLightHaptic()
  const target = sortedList.value[idx]
  if (!target || !(await confirmPlayIfInvalid(target))) return
  void playerStore.setQueue(sortedList.value, idx)
}

const handlePlayAll = () => {
  if (sortedList.value.length === 0) return
  void triggerLightHaptic()
  void playerStore.setQueue(sortedList.value, 0)
}

const handleShuffleAll = async () => {
  if (sortedList.value.length === 0) return
  const shuffled = shuffleArray(sortedList.value)
  const first = shuffled[0]
  if (!first || !(await confirmPlayIfInvalid(first))) return
  void triggerLightHaptic()
  void playerStore.setQueue(shuffled, 0)
}

const handleScan = async () => {
  if (!isNativeAndroid()) {
    webFileInputRef.value?.click()
    return
  }
  const res = await libraryStore.scanDevice()
  if (!res) {
    showToast(t('android.permissionDeniedTip'), 'warning')
  } else if (res.added > 0) {
    showToast(t('settings.library.scanComplete', { count: res.added }), 'success')
  } else {
    showToast(t('android.scanEmpty'), 'info')
  }
}

const onWebFilesSelected = async (e: Event) => {
  const input = e.target as HTMLInputElement
  if (!input.files || input.files.length === 0) return
  const res = await libraryStore.importBrowserFiles(input.files)
  showToast(t('settings.library.scanComplete', { count: res.added }), 'success')
  input.value = ''
}

const onListScroll = (e: Event) => {
  const el = e.target as HTMLElement
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 220) {
    if (visibleLimit.value < sortedList.value.length) {
      visibleLimit.value += 40
    }
  }
}
</script>

<style lang="scss" scoped>
.local-music-view {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sticky-top {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.page-title {
  font-size: $font-size-xl;
  font-weight: $font-weight-bold;
}

.sub-count {
  font-size: $font-size-xs;
  color: $text-secondary;
}

.header-btns {
  display: flex;
  align-items: center;
  gap: 6px;
}

.action-circle {
  width: 36px;
  height: 36px;
}

.btn-sm {
  min-height: 34px;
  padding: 5px 12px;
  font-size: $font-size-xs;
}

.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.toolbar-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.sort-chips {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  flex: 1;
}

.sort-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 12px;
  white-space: nowrap;
  color: $text-secondary;
  background: var(--surface-subtle);
  transition: all $transition-fast;

  &.active {
    color: #fff;
    background: var(--gradient-primary);
    box-shadow: 0 3px 10px rgba(var(--primary-color-rgb), 0.3);
    font-weight: $font-weight-semibold;
  }
}

.play-split-group {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.shuffle-mini-btn {
  width: 34px;
  height: 34px;
}

.edit-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 22px;
}

.edit-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.song-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.load-more-btn {
  margin: 8px auto;
}

.hidden-file-input {
  display: none;
}
</style>
