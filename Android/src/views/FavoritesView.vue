<template>
  <div class="favorites-view">
    <!-- Spotlight Hero -->
    <section class="favorites-spotlight glass">
      <div class="spotlight-glow" aria-hidden="true"></div>
      <div class="spotlight-top">
        <div class="spotlight-collage">
          <template v-if="spotlightCovers.length > 0">
            <div
              v-for="(url, idx) in spotlightCovers"
              :key="idx"
              class="fan-cover"
              :class="`fan-${idx}`"
            >
              <img :src="url" alt="" loading="lazy" decoding="async" />
            </div>
          </template>
          <div v-else class="spotlight-fallback">
            <Star :size="28" fill="currentColor" />
          </div>
        </div>

        <div class="spotlight-meta">
          <div class="spotlight-head">
            <h1 class="page-title gradient-text">{{ $t('favoriteMusic.title') }}</h1>
            <button
              type="button"
              class="btn btn-sm"
              :class="{ 'btn-primary': isEditMode }"
              :disabled="libraryStore.favorites.length === 0 && !isEditMode"
              @click="toggleEditMode"
            >
              {{ isEditMode ? $t('common.done') : $t('common.edit') }}
            </button>
          </div>
          <span class="sub-count">
            {{
              keyword.trim()
                ? $t('common.filteredSongs', {
                    shown: sortedFavorites.length,
                    total: libraryStore.favorites.length,
                  })
                : $t('common.totalSongs', { count: sortedFavorites.length })
            }}
            <template v-if="totalDurationSec > 0">
              · {{ formatTotalDuration(totalDurationSec, t) }}
            </template>
          </span>
        </div>
      </div>

      <div class="action-bar">
        <button
          type="button"
          class="btn btn-primary btn-sm"
          :disabled="sortedFavorites.length === 0"
          @click="handlePlayAll"
        >
          <Play :size="15" />
          {{ $t('localMusic.playAll') }}
        </button>
        <button
          type="button"
          class="btn btn-sm"
          :disabled="sortedFavorites.length === 0"
          @click="handleShufflePlay"
        >
          <Shuffle :size="15" />
          {{ $t('favoriteMusic.shufflePlay') }}
        </button>
        <button
          type="button"
          class="btn btn-sm"
          @click="openAddSongsSheet"
        >
          <Plus :size="15" />
          {{ $t('favoriteMusic.addSongs') }}
        </button>
      </div>
    </section>

    <SearchInput
      v-model="keyword"
      :placeholder="$t('favoriteMusic.searchPlaceholder')"
    />

    <div v-if="libraryStore.favorites.length > 0" class="sort-chips">
      <button
        v-for="opt in sortOptions"
        :key="opt.key"
        type="button"
        class="sort-chip"
        :class="{ active: sortBy === opt.key }"
        @click="toggleSort(opt.key)"
      >
        <span>{{ $t(opt.labelKey) }}</span>
        <component
          :is="sortOrder === 'ASC' ? ArrowUp : ArrowDown"
          v-if="sortBy === opt.key"
          :size="12"
        />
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
          @click="handleBatchAddQueue"
        >
          {{ $t('player.addToQueue') }}
        </button>
        <button
          type="button"
          class="btn btn-sm btn-danger"
          :disabled="selectedIds.size === 0"
          @click="handleBatchUnfavorite"
        >
          {{ $t('favoriteMusic.unfavoriteSelected') }} ({{ selectedIds.size }})
        </button>
      </div>
    </div>

    <div v-if="sortedFavorites.length > 0" class="song-list">
      <SongListItem
        v-for="(song, idx) in visibleFavorites"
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
        @more="openSongActions(song, { showHideFromLocal: false, showDelete: false })"
      />

      <button
        v-if="visibleLimit < sortedFavorites.length"
        type="button"
        class="btn load-more-btn"
        @click="visibleLimit += 50"
      >
        {{ $t('common.loadMore') }} ({{ visibleFavorites.length }} / {{ sortedFavorites.length }})
      </button>
    </div>

    <EmptyState
      v-else
      icon="star"
      :title="keyword.trim() ? $t('favoriteMusic.noSearchResult') : $t('favoriteMusic.noFavorites')"
    >
      <template v-if="!keyword.trim()" #action>
        <div class="empty-actions">
          <button type="button" class="btn btn-primary" @click="openAddSongsSheet">
            <Plus :size="16" />
            {{ $t('favoriteMusic.addSongs') }}
          </button>
          <button type="button" class="btn" @click="router.push('/local-music')">
            {{ $t('favoriteMusic.goToLocalMusic') }}
          </button>
        </div>
      </template>
    </EmptyState>

    <!-- Add Songs to Favorites Sheet -->
    <transition name="sheet-up">
      <div v-if="showAddSheet" class="sheet-backdrop" @click.self="closeAddSongsSheet">
        <div class="sheet-panel glass-elevated">
          <div class="sheet-handle"></div>
          <div class="sheet-header">
            <h3>{{ $t('favoriteMusic.addSongsTitle') }}</h3>
            <button
              type="button"
              class="icon-btn"
              :aria-label="$t('common.close')"
              @click="closeAddSongsSheet"
            >
              <X :size="20" />
            </button>
          </div>

          <SearchInput
            v-model="addSearch"
            :placeholder="$t('localMusic.searchPlaceholder')"
          />

          <div v-if="addCandidates.length > 0 || addSearch.trim()" class="import-toolbar">
            <span>{{ $t('common.selectedSongs', { count: addSelected.size }) }}</span>
            <button
              type="button"
              class="btn btn-sm"
              :disabled="addCandidates.length === 0"
              @click="toggleAddAll"
            >
              {{ allAddSelected ? $t('common.deselectAll') : $t('common.selectAll') }}
            </button>
          </div>

          <div
            v-if="filteredAddSongs.length > 0 && (addCandidates.length > 0 || addSearch.trim())"
            class="import-scroll"
          >
            <button
              v-for="item in filteredAddSongs"
              :key="item.id"
              type="button"
              class="import-row"
              :class="{
                selected: addSelected.has(item.id),
                disabled: libraryStore.favoriteIds.has(item.id),
              }"
              :disabled="libraryStore.favoriteIds.has(item.id)"
              @click="toggleAddItem(item.id)"
            >
              <CheckSquare
                v-if="addSelected.has(item.id) || libraryStore.favoriteIds.has(item.id)"
                :size="18"
                class="chk-on"
              />
              <Square v-else :size="18" class="chk-off" />
              <div class="imp-cover">
                <img
                  v-if="resolveCoverUrl(item.cover_path)"
                  :src="resolveCoverUrl(item.cover_path) ?? ''"
                  :alt="item.title"
                  loading="lazy"
                  decoding="async"
                />
                <Music2 v-else :size="16" class="cover-fallback" />
              </div>
              <div class="imp-info">
                <div class="imp-title truncate">{{ item.title }}</div>
                <div class="imp-sub truncate">
                  {{ formatArtist(item.artist, $t) }}
                  <span v-if="item.album"> · {{ formatAlbum(item.album, $t) }}</span>
                </div>
              </div>
              <span v-if="libraryStore.favoriteIds.has(item.id)" class="imp-badge">
                {{ $t('favoriteMusic.alreadyFavorited') }}
              </span>
              <span v-else-if="item.duration > 0" class="imp-dur">
                {{ formatDuration(item.duration) }}
              </span>
            </button>
          </div>

          <div v-else class="import-empty">
            <EmptyState
              :icon="libraryStore.allMusic.length > 0 && !addSearch.trim() ? 'star' : 'music'"
              :title="
                addSearch.trim()
                  ? $t('localMusic.noSearchResult')
                  : libraryStore.allMusic.length === 0
                    ? $t('localMusic.noMusic')
                    : $t('favoriteMusic.allSongsFavorited')
              "
            />
          </div>

          <button
            type="button"
            class="btn btn-primary w-full"
            :disabled="addSelected.size === 0"
            @click="confirmAddSongs"
          >
            {{ $t('common.add') }} ({{ addSelected.size }})
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowDown,
  ArrowUp,
  CheckSquare,
  Music2,
  Play,
  Plus,
  Shuffle,
  Square,
  Star,
  X,
} from 'lucide-vue-next'
import { computed, onUnmounted, ref, watch } from 'vue'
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
import { shuffleArray, usePlayerStore } from '@/stores/player.store'
import {
  formatAlbum,
  formatArtist,
  formatDuration,
  formatPlayCount,
  formatTotalDuration,
  parseTimestampMs,
} from '@/utils/format'
import { compareWithEnglishFirst } from '@/utils/sort'

defineOptions({ name: 'FavoritesView' })

type FavSortField = 'favorited_at' | 'title' | 'artist' | 'duration' | 'play_count'

const router = useRouter()
const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const { openSongActions, openAddToPlaylist, registerTransientCloser } = useOverlaySheets()
const { confirmPlayIfInvalid } = usePlaybackGuard()
const { t, locale } = useI18n()

const keyword = ref('')
const sortBy = ref<FavSortField>('favorited_at')
const sortOrder = ref<'ASC' | 'DESC'>('DESC')
const visibleLimit = ref(50)
const isEditMode = ref(false)
const selectedIds = ref<Set<number>>(new Set())

const showAddSheet = ref(false)
const addSearch = ref('')
const addSelected = ref<Set<number>>(new Set())
let unregisterAddCloser: (() => void) | null = null

const sortOptions: Array<{ key: FavSortField; labelKey: string }> = [
  { key: 'favorited_at', labelKey: 'favoriteMusic.sortFavoritedAt' },
  { key: 'title', labelKey: 'android.sortTitle' },
  { key: 'artist', labelKey: 'android.sortArtist' },
  { key: 'duration', labelKey: 'android.sortDuration' },
  { key: 'play_count', labelKey: 'android.sortPlayCount' },
]

const spotlightCovers = computed(() => {
  const urls: string[] = []
  for (const s of libraryStore.favorites) {
    const url = resolveCoverUrl(s.cover_path)
    if (url && !urls.includes(url)) {
      urls.push(url)
      if (urls.length >= 3) break
    }
  }
  return urls
})

const displayedFavorites = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return libraryStore.favorites
  return libraryStore.favorites.filter(
    (s) =>
      s.title.toLowerCase().includes(kw) ||
      s.artist.toLowerCase().includes(kw) ||
      s.album.toLowerCase().includes(kw),
  )
})

const sortedFavorites = computed(() => {
  const list = [...displayedFavorites.value]
  if (sortBy.value === 'favorited_at' && sortOrder.value === 'DESC') {
    return list
  }
  const dir = sortOrder.value === 'ASC' ? 1 : -1
  list.sort((a, b) => {
    let cmp: number
    if (sortBy.value === 'favorited_at') {
      const ta = parseTimestampMs(a.favorited_at ?? a.updated_at)
      const tb = parseTimestampMs(b.favorited_at ?? b.updated_at)
      cmp = ta - tb
    } else if (sortBy.value === 'duration') {
      cmp = (a.duration || 0) - (b.duration || 0)
    } else if (sortBy.value === 'play_count') {
      cmp = (a.play_count || 0) - (b.play_count || 0)
    } else if (sortBy.value === 'title') {
      cmp = compareWithEnglishFirst(a.title, b.title, locale.value)
    } else {
      cmp = compareWithEnglishFirst(a.artist, b.artist, locale.value)
    }
    return (cmp !== 0 ? cmp : a.id - b.id) * dir
  })
  return list
})

const totalDurationSec = computed(() =>
  sortedFavorites.value.reduce((acc, s) => acc + (s.duration || 0), 0),
)

const visibleFavorites = computed(() => sortedFavorites.value.slice(0, visibleLimit.value))

watch(keyword, () => {
  visibleLimit.value = 50
})

watch(
  () => [libraryStore.musicMutationVersion, libraryStore.favorites.length] as const,
  () => {
    if (libraryStore.favorites.length === 0 && isEditMode.value) {
      isEditMode.value = false
      selectedIds.value = new Set()
      return
    }
    if (selectedIds.value.size === 0) return
    const valid = new Set(libraryStore.favorites.map((s) => s.id))
    const next = new Set<number>()
    for (const id of selectedIds.value) {
      if (valid.has(id)) next.add(id)
    }
    selectedIds.value = next
  },
)

const allSelected = computed(
  () =>
    sortedFavorites.value.length > 0 &&
    sortedFavorites.value.every((s) => selectedIds.value.has(s.id)),
)

const filteredAddSongs = computed(() => {
  const kw = addSearch.value.trim().toLowerCase()
  if (!kw) return libraryStore.allMusic
  return libraryStore.allMusic.filter(
    (m) =>
      m.title.toLowerCase().includes(kw) ||
      m.artist.toLowerCase().includes(kw) ||
      m.album.toLowerCase().includes(kw),
  )
})

const addCandidates = computed(() =>
  filteredAddSongs.value.filter((m) => !libraryStore.favoriteIds.has(m.id)),
)

const allAddSelected = computed(
  () =>
    addCandidates.value.length > 0 &&
    addCandidates.value.every((m) => addSelected.value.has(m.id)),
)

const closeAddSongsSheet = () => {
  showAddSheet.value = false
  if (unregisterAddCloser) {
    unregisterAddCloser()
    unregisterAddCloser = null
  }
}

onUnmounted(() => {
  if (unregisterAddCloser) {
    unregisterAddCloser()
    unregisterAddCloser = null
  }
})

const openAddSongsSheet = () => {
  addSearch.value = ''
  addSelected.value = new Set()
  showAddSheet.value = true
  if (unregisterAddCloser) unregisterAddCloser()
  unregisterAddCloser = registerTransientCloser(() => {
    closeAddSongsSheet()
    return true
  })
}

const toggleAddItem = (id: number) => {
  if (libraryStore.favoriteIds.has(id)) return
  const next = new Set(addSelected.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  addSelected.value = next
}

const toggleAddAll = () => {
  if (allAddSelected.value) {
    addSelected.value = new Set()
  } else {
    addSelected.value = new Set(addCandidates.value.map((m) => m.id))
  }
}

const confirmAddSongs = async () => {
  const ids = Array.from(addSelected.value)
  if (ids.length === 0) return
  const added = await libraryStore.setFavoriteBatch(ids, true)
  closeAddSongsSheet()
  if (added === null) {
    showToast(t('favoriteMusic.favoriteFailed'), 'error')
  } else if (added === 0) {
    showToast(t('favoriteMusic.alreadyAllFavorited'), 'info')
  } else {
    showToast(t('favoriteMusic.favoriteSuccess', { count: added }), 'success')
  }
}

const toggleSort = (key: FavSortField) => {
  if (sortBy.value === key) {
    sortOrder.value = sortOrder.value === 'ASC' ? 'DESC' : 'ASC'
  } else {
    sortBy.value = key
    sortOrder.value = key === 'favorited_at' || key === 'play_count' ? 'DESC' : 'ASC'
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
    selectedIds.value = new Set(sortedFavorites.value.map((s) => s.id))
  }
}

const handleBatchAddPlaylist = () => {
  if (selectedIds.value.size === 0) return
  openAddToPlaylist(Array.from(selectedIds.value), { onAdded: exitEditMode })
}

const handleBatchAddQueue = async () => {
  if (selectedIds.value.size === 0) return
  const selectedSongs = sortedFavorites.value.filter((s) => selectedIds.value.has(s.id))
  if (selectedSongs.length === 0) return
  await playerStore.addToQueueBatch(selectedSongs)
  showToast(t('player.addedToQueue'), 'success')
  exitEditMode()
}

const handleBatchUnfavorite = async () => {
  if (selectedIds.value.size === 0) return
  const ok = await showConfirm({
    message: t('favoriteMusic.confirmUnfavorite', { count: selectedIds.value.size }),
    type: 'warning',
  })
  if (!ok) return
  const ids = Array.from(selectedIds.value)
  const removed = await libraryStore.setFavoriteBatch(ids, false)
  if (removed === null) {
    showToast(t('favoriteMusic.favoriteFailed'), 'error')
    return
  }
  showToast(t('favoriteMusic.unfavoriteSuccess', { count: removed }), 'success')
  exitEditMode()
}

const restoreFavorite = async (musicId: number) => {
  const restored = await libraryStore.setFavorite(musicId, true)
  if (restored === true) {
    showToast(t('favoriteMusic.addedToFavorites'), 'success')
  } else if (restored === null) {
    showToast(t('favoriteMusic.favoriteFailed'), 'error')
  }
}

const handleToggleFavorite = async (musicId: number) => {
  void triggerLightHaptic()
  const nextFav = await libraryStore.toggleFavorite(musicId)
  if (nextFav === true) {
    showToast(t('favoriteMusic.addedToFavorites'), 'success')
  } else if (nextFav === false) {
    showToast(t('favoriteMusic.removedFromFavorites'), 'success', 3800, {
      label: t('common.undo'),
      onClick: () => restoreFavorite(musicId),
    })
  } else {
    showToast(t('favoriteMusic.favoriteFailed'), 'error')
  }
}

const playAt = async (idx: number) => {
  void triggerLightHaptic()
  const song = sortedFavorites.value[idx]
  if (!song || !(await confirmPlayIfInvalid(song))) return
  void playerStore.setQueue(sortedFavorites.value, idx)
}

const handlePlayAll = async () => {
  const first = sortedFavorites.value[0]
  if (!first) return
  void triggerLightHaptic()
  if (!(await confirmPlayIfInvalid(first))) return
  void playerStore.setQueue(sortedFavorites.value, 0)
}

const handleShufflePlay = async () => {
  if (sortedFavorites.value.length === 0) return
  const shuffled = shuffleArray(sortedFavorites.value)
  const first = shuffled[0]
  if (!first) return
  void triggerLightHaptic()
  if (!(await confirmPlayIfInvalid(first))) return
  void playerStore.setQueue(shuffled, 0)
}
</script>

<style lang="scss" scoped>
.favorites-view {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.favorites-spotlight {
  position: relative;
  border-radius: $radius-cover-hero;
  padding: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.spotlight-glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at 14% 24%,
    rgba(var(--accent-color-rgb), 0.24) 0%,
    rgba(var(--primary-color-rgb), 0.1) 48%,
    transparent 80%
  );
  pointer-events: none;
}

.spotlight-top {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 14px;
}

.spotlight-collage {
  position: relative;
  width: 72px;
  height: 64px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fan-cover {
  position: absolute;
  width: 52px;
  height: 52px;
  border-radius: $radius-cover;
  overflow: hidden;
  border: 1.5px solid rgba(255, 255, 255, 0.25);
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.35);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &.fan-0 {
    z-index: 3;
    inset-inline-start: 0;
    transform: rotate(-5deg);
  }
  &.fan-1 {
    z-index: 2;
    inset-inline-start: 12px;
    transform: rotate(3deg) scale(0.95);
    opacity: 0.9;
  }
  &.fan-2 {
    z-index: 1;
    inset-inline-start: 22px;
    transform: rotate(10deg) scale(0.9);
    opacity: 0.78;
  }
}

.spotlight-fallback {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: $gradient-card;
  border: 1px solid rgba(var(--accent-color-rgb), 0.38);
  color: $accent-color;
  display: flex;
  align-items: center;
  justify-content: center;
}

.spotlight-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.spotlight-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.page-title {
  font-size: $font-size-xl;
  font-weight: $font-weight-bold;
}

.sub-count {
  font-size: $font-size-xs;
  color: $text-secondary;
}

.action-bar {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.btn-sm {
  min-height: 34px;
  padding: 5px 12px;
  font-size: $font-size-xs;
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

.empty-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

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
  height: 80vh;
  border-radius: 30px 30px 0 0;
  padding: 10px 16px calc(18px + var(--safe-bottom));
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.sheet-handle {
  width: 40px;
  height: 4px;
  border-radius: 999px;
  background: var(--border-color-hover);
  margin: 0 auto 4px;
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;

  h3 {
    font-size: $font-size-md;
    font-weight: $font-weight-semibold;
  }
}

.import-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: $font-size-xs;
  color: $text-secondary;
}

.import-scroll,
.import-empty {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.import-empty {
  justify-content: center;
}

.import-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 8px;
  border-radius: 16px;
  text-align: start;

  &.selected {
    background: $bg-hover;
  }

  &.disabled {
    opacity: 0.48;
  }
}

.chk-on {
  color: $primary-color;
  flex-shrink: 0;
}

.chk-off {
  color: $text-muted;
  flex-shrink: 0;
}

.imp-cover {
  width: 38px;
  height: 38px;
  border-radius: $radius-cover;
  overflow: hidden;
  background: $gradient-card;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-muted;
  flex-shrink: 0;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.imp-info {
  flex: 1;
  min-width: 0;
}

.imp-title {
  font-size: $font-size-sm;
}

.imp-sub {
  font-size: 11px;
  color: $text-muted;
}

.imp-badge {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--surface-subtle);
  color: $text-muted;
  flex-shrink: 0;
}

.imp-dur {
  font-size: 11px;
  color: $text-muted;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.w-full {
  width: 100%;
}
</style>
