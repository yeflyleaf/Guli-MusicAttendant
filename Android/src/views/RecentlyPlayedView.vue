<template>
  <div class="recently-view" :class="{ 'is-rtl': locale === 'ar-SA' }">
    <div class="header-row">
      <div class="header-left">
        <button
          type="button"
          class="icon-btn glass back-btn"
          :aria-label="$t('common.back')"
          @click="handleBack"
        >
          <ArrowLeft :size="19" />
        </button>
        <div>
          <h1 class="page-title gradient-text">{{ $t('recentlyPlayed.title') }}</h1>
          <span class="sub-count">
            {{
              keyword.trim()
                ? $t('common.filteredSongs', {
                    shown: sortedList.length,
                    total: libraryStore.recentlyPlayed.length,
                  })
                : $t('common.totalSongs', { count: sortedList.length })
            }}
          </span>
        </div>
      </div>
      <div class="header-btns">
        <button
          v-if="libraryStore.recentlyPlayed.length > 0"
          type="button"
          class="icon-btn glass action-circle"
          :title="$t('recentlyPlayed.clearAll')"
          :aria-label="$t('recentlyPlayed.clearAll')"
          @click="handleClearAll"
        >
          <Trash2 :size="17" />
        </button>
        <button
          type="button"
          class="btn btn-sm"
          :class="{ 'btn-primary': isEditMode }"
          @click="toggleEditMode"
        >
          {{ isEditMode ? $t('common.done') : $t('common.edit') }}
        </button>
        <button
          type="button"
          class="btn btn-primary btn-sm"
          :disabled="sortedList.length === 0"
          @click="handlePlayAll"
        >
          <Play :size="15" />
          {{ $t('localMusic.playAll') }}
        </button>
      </div>
    </div>

    <!-- Listening Footprint Highlight -->
    <div v-if="topPlayedSong" class="footprint-card glass" @click="playSongDirect(topPlayedSong)">
      <div class="fp-glow" aria-hidden="true"></div>
      <div class="fp-cover">
        <img
          v-if="resolveCoverUrl(topPlayedSong.cover_path)"
          :src="resolveCoverUrl(topPlayedSong.cover_path) ?? ''"
          :alt="topPlayedSong.title"
          decoding="async"
        />
        <Flame v-else :size="22" />
      </div>
      <div class="fp-info">
        <div class="fp-badge">
          <Flame :size="12" />
          <span>{{ $t('recentlyPlayed.topTrackBadge') }}</span>
          <span class="fp-plays">
            · {{ $t('android.playCountLabel', { count: formatPlayCount(topPlayedSong.play_count || 0, locale) }) }}
          </span>
        </div>
        <div class="fp-title truncate">{{ topPlayedSong.title }}</div>
      </div>
      <span class="fp-play-circle">
        <Play :size="14" class="play-nudge" />
      </span>
    </div>

    <SearchInput
      v-model="keyword"
      :placeholder="$t('recentlyPlayed.searchPlaceholder')"
    />

    <div v-if="libraryStore.recentlyPlayed.length > 0" class="sort-chips">
      <button
        type="button"
        class="sort-chip"
        :class="{ active: sortMode === 'recent' }"
        @click="sortMode = 'recent'"
      >
        {{ $t('recentlyPlayed.sortRecent') }}
      </button>
      <button
        type="button"
        class="sort-chip"
        :class="{ active: sortMode === 'mostPlayed' }"
        @click="sortMode = 'mostPlayed'"
      >
        {{ $t('recentlyPlayed.sortMostPlayed') }}
      </button>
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
          @click="handleBatchRemove"
        >
          {{ $t('recentlyPlayed.removeSelected') }} ({{ selectedIds.size }})
        </button>
      </div>
    </div>

    <div v-if="sortedList.length > 0" class="song-list">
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
        :subtitle-extra="formatHistorySubtitle(song)"
        @play="playAt(idx)"
        @toggle-select="toggleSelect(song.id)"
        @toggle-favorite="handleToggleFavorite(song.id)"
        @more="
          openSongActions(song, {
            showHideFromLocal: false,
            showDelete: false,
            showRemoveFromHistory: true,
            onRemoveFromHistory: removeOneFromHistory,
          })
        "
      />

      <button
        v-if="visibleLimit < sortedList.length"
        type="button"
        class="btn load-more-btn"
        @click="visibleLimit += 50"
      >
        {{ $t('common.loadMore') }} ({{ visibleList.length }} / {{ sortedList.length }})
      </button>
    </div>

    <EmptyState
      v-else
      icon="clock"
      :title="keyword.trim() ? $t('recentlyPlayed.noSearchResult') : $t('recentlyPlayed.noHistory')"
    >
      <template v-if="!keyword.trim()" #action>
        <button type="button" class="btn btn-primary" @click="router.push('/local-music')">
          {{ $t('favoriteMusic.goToLocalMusic') }}
        </button>
      </template>
    </EmptyState>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft, Flame, Play, Trash2 } from 'lucide-vue-next'
import { computed, onActivated, onDeactivated, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import EmptyState from '@/components/Base/EmptyState.vue'
import SearchInput from '@/components/Base/SearchInput.vue'
import SongListItem from '@/components/Base/SongListItem.vue'
import { showConfirm } from '@/composables/useConfirm'
import { triggerLightHaptic } from '@/composables/useHaptics'
import { useOverlaySheets } from '@/composables/useOverlaySheets'
import { usePlaybackGuard } from '@/composables/usePlaybackGuard'
import { showToast } from '@/composables/useToast'
import { resolveCoverUrl } from '@/services/media-url'
import { useLibraryStore } from '@/stores/library.store'
import { usePlayerStore } from '@/stores/player.store'
import type { Music } from '@/types/music'
import { formatPlayCount, formatRelativeTime } from '@/utils/format'

defineOptions({ name: 'RecentlyPlayedView' })

type RecentSortMode = 'recent' | 'mostPlayed'

const router = useRouter()
const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const { openSongActions, openAddToPlaylist } = useOverlaySheets()
const { confirmPlayIfInvalid } = usePlaybackGuard()
const { t, locale } = useI18n()

const keyword = ref('')
const sortMode = ref<RecentSortMode>('recent')
const visibleLimit = ref(50)
const isEditMode = ref(false)
const selectedIds = ref<Set<number>>(new Set())
const nowTick = ref(Date.now())
let tickTimer: ReturnType<typeof setInterval> | null = null

const startTickTimer = () => {
  nowTick.value = Date.now()
  if (tickTimer) clearInterval(tickTimer)
  tickTimer = setInterval(() => {
    nowTick.value = Date.now()
  }, 30000)
}

const stopTickTimer = () => {
  if (tickTimer) {
    clearInterval(tickTimer)
    tickTimer = null
  }
}

onMounted(startTickTimer)
onActivated(startTickTimer)
onDeactivated(stopTickTimer)
onUnmounted(stopTickTimer)

const topPlayedSong = computed<Music | null>(() => {
  if (libraryStore.recentlyPlayed.length === 0) return null
  let best: Music | null = null
  for (const s of libraryStore.recentlyPlayed) {
    if (!best || (s.play_count || 0) > (best.play_count || 0)) {
      best = s
    }
  }
  return best && (best.play_count || 0) > 0 ? best : null
})

const displayedList = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return libraryStore.recentlyPlayed
  return libraryStore.recentlyPlayed.filter(
    (s) =>
      s.title.toLowerCase().includes(kw) ||
      s.artist.toLowerCase().includes(kw) ||
      s.album.toLowerCase().includes(kw),
  )
})

const sortedList = computed(() => {
  if (sortMode.value === 'recent') {
    return displayedList.value
  }
  return [...displayedList.value].sort((a, b) => {
    const countDiff = (b.play_count || 0) - (a.play_count || 0)
    if (countDiff !== 0) return countDiff
    return String(b.last_played_at ?? '').localeCompare(String(a.last_played_at ?? ''))
  })
})

const visibleList = computed(() => sortedList.value.slice(0, visibleLimit.value))

watch([keyword, sortMode], () => {
  visibleLimit.value = 50
})

watch(
  () => [libraryStore.musicMutationVersion, libraryStore.recentlyPlayed.length] as const,
  () => {
    if (selectedIds.value.size === 0) return
    const valid = new Set(libraryStore.recentlyPlayed.map((s) => s.id))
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

const formatHistorySubtitle = (song: Music): string => {
  void nowTick.value
  const rel = formatRelativeTime(song.last_played_at, t)
  const plays = t('android.playCountLabel', {
    count: formatPlayCount(song.play_count || 0, locale.value),
  })
  return `${rel} · ${plays}`
}

const handleBack = () => {
  if (window.history.length > 1) {
    router.back()
  } else {
    void router.push('/')
  }
}

const exitEditMode = () => {
  selectedIds.value = new Set()
  isEditMode.value = false
}

const toggleEditMode = () => {
  isEditMode.value = !isEditMode.value
  if (!isEditMode.value) selectedIds.value = new Set()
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

const handleBatchRemove = async () => {
  if (selectedIds.value.size === 0) return
  const ok = await showConfirm({
    message: t('recentlyPlayed.confirmRemove', { count: selectedIds.value.size }),
    type: 'warning',
  })
  if (!ok) return
  const ids = Array.from(selectedIds.value)
  await libraryStore.removeRecentlyPlayed(ids)
  showToast(t('recentlyPlayed.removeSuccess', { count: ids.length }), 'success')
  exitEditMode()
}

const removeOneFromHistory = async (song: Music) => {
  const ok = await libraryStore.removeRecentlyPlayed([song.id])
  if (ok) {
    showToast(t('recentlyPlayed.removeOneSuccess'), 'success')
  }
}

const handleClearAll = async () => {
  const ok = await showConfirm({
    message: t('recentlyPlayed.confirmClearAll'),
    type: 'danger',
  })
  if (!ok) return
  await libraryStore.clearRecentlyPlayed()
  showToast(t('recentlyPlayed.clearSuccess'), 'success')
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

const playSongDirect = async (song: Music) => {
  void triggerLightHaptic()
  if (!(await confirmPlayIfInvalid(song))) return
  void playerStore.play(song)
}

const playAt = async (idx: number) => {
  void triggerLightHaptic()
  const song = sortedList.value[idx]
  if (!song || !(await confirmPlayIfInvalid(song))) return
  void playerStore.setQueue(sortedList.value, idx)
}

const handlePlayAll = async () => {
  const first = sortedList.value[0]
  if (!first) return
  void triggerLightHaptic()
  if (!(await confirmPlayIfInvalid(first))) return
  void playerStore.setQueue(sortedList.value, 0)
}
</script>

<style lang="scss" scoped>
.recently-view {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.recently-view.is-rtl .back-btn svg {
  transform: scaleX(-1);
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

.footprint-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 999px;
  overflow: hidden;
  transition: transform var(--transition-spring);

  &:active {
    transform: scale(0.98);
  }
}

.fp-glow {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(var(--primary-color-rgb), 0.16),
    rgba(var(--accent-color-rgb), 0.08),
    transparent
  );
  pointer-events: none;
}

.fp-cover {
  position: relative;
  z-index: 1;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  overflow: hidden;
  background: $gradient-card;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $primary-color;
  flex-shrink: 0;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.fp-info {
  position: relative;
  z-index: 1;
  flex: 1;
  min-width: 0;
}

.fp-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: $primary-color;
  font-weight: $font-weight-semibold;
}

.fp-plays {
  color: $text-secondary;
  font-weight: $font-weight-normal;
}

.fp-title {
  font-size: $font-size-sm;
  font-weight: $font-weight-semibold;
  margin-top: 1px;
}

.fp-play-circle {
  position: relative;
  z-index: 1;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--gradient-primary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.play-nudge {
  transform: translateX(1px);
}

.sort-chips {
  display: flex;
  gap: 6px;
  overflow-x: auto;
}

.sort-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 12px;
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
</style>
