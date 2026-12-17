<template>
  <div
    v-if="playlist"
    class="playlist-detail-view"
    :class="{
      'is-rtl': settingsStore.language === 'ar-SA',
      'is-light': settingsStore.theme === 'light',
    }"
  >
    <!-- Full-Bleed Blurred Spotlight Hero -->
    <section class="hero-spotlight glass">
      <div
        v-if="heroCoverUrl"
        class="hero-blur-bg"
        :style="{ backgroundImage: `url('${heroCoverUrl}')` }"
        aria-hidden="true"
      ></div>
      <div class="hero-scrim" aria-hidden="true"></div>

      <div class="detail-topbar">
        <button
          type="button"
          class="icon-btn hero-icon-btn back-btn"
          :aria-label="$t('common.back')"
          @click="router.back()"
        >
          <ArrowLeft :size="20" />
        </button>
        <div class="topbar-actions">
          <button
            type="button"
            class="icon-btn hero-icon-btn"
            :aria-label="$t('playlist.editInfo')"
            @click="handleEditInfo"
          >
            <Edit3 :size="18" />
          </button>
          <button
            type="button"
            class="icon-btn hero-icon-btn danger-icon"
            :aria-label="$t('common.delete')"
            @click="handleDeletePlaylist"
          >
            <Trash2 :size="18" />
          </button>
        </div>
      </div>

      <div class="hero-body">
        <div class="hero-cover-cluster">
          <div class="hero-peek-vinyl" aria-hidden="true"></div>
          <div class="hero-cover">
            <img
              v-if="heroCoverUrl"
              :src="heroCoverUrl"
              :alt="playlist.name"
              decoding="async"
            />
            <ListMusic v-else :size="40" />
          </div>
        </div>
        <div class="hero-meta">
          <h1 class="hero-name">{{ playlist.name }}</h1>
          <p v-if="playlist.description" class="hero-desc">{{ playlist.description }}</p>
          <div class="hero-sub">
            <span class="hero-pill">{{ $t('playlist.songCount', { count: songs.length }) }}</span>
            <span class="hero-pill">{{ formatDate(playlist.created_at) }}</span>
          </div>
        </div>
      </div>

      <div class="action-bar">
        <button
          type="button"
          class="btn btn-primary btn-sm"
          :disabled="filteredSongs.length === 0"
          @click="handlePlayAll"
        >
          <Play :size="15" />
          {{ $t('localMusic.playAll') }}
        </button>
        <button type="button" class="btn btn-sm" @click="openImport">
          <Plus :size="15" />
          {{ $t('playlist.importSongs') }}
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
          v-if="songs.length > 0"
          type="button"
          class="btn btn-sm btn-danger-outline"
          @click="handleClearPlaylist"
        >
          {{ $t('playlist.clearPlaylist') }}
        </button>
      </div>
    </section>

    <SearchInput
      v-if="songs.length > 0"
      v-model="searchQuery"
      :placeholder="$t('localMusic.searchPlaceholder')"
    />

    <div v-if="isEditMode && filteredSongs.length > 0" class="edit-bar glass">
      <button type="button" class="btn btn-sm" @click="toggleSelectAll">
        {{ allSelected ? $t('common.deselectAll') : $t('common.selectAll') }}
      </button>
      <span v-if="!searchQuery.trim()" class="drag-note">{{ $t('android.dragHint') }}</span>
      <div class="edit-actions">
        <button
          type="button"
          class="btn btn-sm"
          :disabled="selectedIds.size === 0"
          @click="handleBatchAddToPlaylist"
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
          {{ $t('common.remove') }} ({{ selectedIds.size }})
        </button>
      </div>
    </div>

    <div v-if="filteredSongs.length > 0" ref="sortableRef" class="song-list">
      <SongListItem
        v-for="(song, idx) in filteredSongs"
        :key="song.id"
        :song="song"
        :is-current="playerStore.currentSong?.id === song.id"
        :is-playing="playerStore.isPlaying"
        :edit-mode="isEditMode"
        :is-selected="selectedIds.has(song.id)"
        :is-missing="libraryStore.missingFileIds.has(song.id)"
        :is-invalid="libraryStore.invalidMusicIds.has(song.id)"
        :show-drag-handle="isEditMode && !searchQuery.trim()"
        @play="playAt(idx)"
        @toggle-select="toggleSelect(song.id)"
        @toggle-favorite="handleToggleFavorite(song.id)"
        @more="
          openSongActions(song, {
            showRemoveFromPlaylist: true,
            showHideFromLocal: false,
            showDelete: false,
            onRemoveFromPlaylist: removeOne,
          })
        "
      />
    </div>

    <EmptyState
      v-else
      icon="playlist"
      :title="searchQuery.trim() ? $t('localMusic.noSearchResult') : $t('playlist.emptyPlaylist')"
      :subtitle="searchQuery.trim() ? undefined : $t('playlist.emptyHint')"
    >
      <template v-if="!searchQuery.trim()" #action>
        <button type="button" class="btn btn-primary" @click="openImport">
          <Plus :size="16" />
          {{ $t('playlist.importSongs') }}
        </button>
      </template>
    </EmptyState>

    <!-- Import Songs Sheet -->
    <transition name="sheet-up">
      <div v-if="showImportSheet" class="sheet-backdrop" @click.self="closeImportSheet">
        <div class="sheet-panel glass-elevated">
          <div class="sheet-handle"></div>
          <div class="sheet-header">
            <h3>{{ $t('playlist.importSongs') }}</h3>
            <button
              type="button"
              class="icon-btn"
              :aria-label="$t('common.close')"
              @click="closeImportSheet"
            >
              <X :size="20" />
            </button>
          </div>

          <div class="source-tabs">
            <button
              type="button"
              class="source-tab"
              :class="{ active: importSource === 'all' }"
              @click="importSource = 'all'"
            >
              {{ $t('playlist.sourceAll') }} ({{ libraryStore.allMusic.length }})
            </button>
            <button
              type="button"
              class="source-tab"
              :class="{ active: importSource === 'favorites' }"
              @click="importSource = 'favorites'"
            >
              {{ $t('playlist.sourceFavorites') }} ({{ libraryStore.favorites.length }})
            </button>
          </div>

          <SearchInput
            v-model="importSearch"
            :placeholder="$t('localMusic.searchPlaceholder')"
          />

          <div class="import-toolbar">
            <span>{{ $t('common.selectedSongs', { count: importSelected.size }) }}</span>
            <button
              type="button"
              class="btn btn-sm"
              :disabled="importCandidates.length === 0"
              @click="toggleImportAll"
            >
              {{ allImportSelected ? $t('common.deselectAll') : $t('common.selectAll') }}
            </button>
          </div>

          <div v-if="filteredImportSongs.length > 0" class="import-scroll">
            <button
              v-for="item in filteredImportSongs"
              :key="item.id"
              type="button"
              class="import-row"
              :class="{
                selected: importSelected.has(item.id),
                disabled: existingSongIds.has(item.id),
              }"
              :disabled="existingSongIds.has(item.id)"
              @click="toggleImportItem(item.id)"
            >
              <CheckSquare v-if="importSelected.has(item.id) || existingSongIds.has(item.id)" :size="18" class="chk-on" />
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
              <span v-if="existingSongIds.has(item.id)" class="imp-badge">
                {{ $t('playlist.alreadyAdded') }}
              </span>
              <span v-else-if="item.duration > 0" class="imp-dur">
                {{ formatDuration(item.duration) }}
              </span>
            </button>
          </div>

          <div v-else class="import-empty">
            <EmptyState
              icon="music"
              :title="importSearch.trim() ? $t('localMusic.noSearchResult') : $t('localMusic.noMusic')"
            />
          </div>

          <button
            type="button"
            class="btn btn-primary w-full"
            :disabled="importSelected.size === 0"
            @click="confirmImport"
          >
            {{ $t('common.add') }} ({{ importSelected.size }})
          </button>
        </div>
      </div>
    </transition>
  </div>

  <div
    v-else-if="!isLoadingPlaylist"
    class="not-found-view"
    :class="{ 'is-rtl': settingsStore.language === 'ar-SA' }"
  >
    <div class="detail-topbar">
      <button
        type="button"
        class="icon-btn glass back-btn"
        :aria-label="$t('common.back')"
        @click="router.back()"
      >
        <ArrowLeft :size="20" />
      </button>
    </div>
    <EmptyState icon="playlist" :title="$t('playlist.notFound')" />
  </div>
</template>

<script setup lang="ts">
import {
  ArrowLeft,
  CheckSquare,
  Edit3,
  ListMusic,
  Music2,
  Play,
  Plus,
  Square,
  Trash2,
  X,
} from 'lucide-vue-next'
import Sortable from 'sortablejs'
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import EmptyState from '@/components/Base/EmptyState.vue'
import SearchInput from '@/components/Base/SearchInput.vue'
import SongListItem from '@/components/Base/SongListItem.vue'
import { showConfirm } from '@/composables/useConfirm'
import { triggerLightHaptic } from '@/composables/useHaptics'
import { useOverlaySheets } from '@/composables/useOverlaySheets'
import { usePlaybackGuard } from '@/composables/usePlaybackGuard'
import { showToast } from '@/composables/useToast'
import { musicBridge } from '@/services/bridge'
import { resolveCoverUrl } from '@/services/media-url'
import { useLibraryStore } from '@/stores/library.store'
import { usePlayerStore } from '@/stores/player.store'
import { useSettingsStore } from '@/stores/settings.store'
import type { Music } from '@/types/music'
import type { Playlist } from '@/types/playlist'
import { formatAlbum, formatArtist, formatDate, formatDuration } from '@/utils/format'

defineOptions({ name: 'PlaylistDetailView' })

const route = useRoute()
const router = useRouter()
const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const settingsStore = useSettingsStore()
const { openSongActions, openAddToPlaylist, openPlaylistModal, registerTransientCloser } =
  useOverlaySheets()
const { confirmPlayIfInvalid } = usePlaybackGuard()
const { t } = useI18n()

const playlistId = computed(() => Number(route.params.id))
const playlist = ref<Playlist | null>(null)
const songs = ref<Music[]>([])
const isLoadingPlaylist = ref(true)
const searchQuery = ref('')

const isEditMode = ref(false)
const selectedIds = ref<Set<number>>(new Set())
const sortableRef = ref<HTMLElement | null>(null)
let sortableInstance: Sortable | null = null

const showImportSheet = ref(false)
const importSource = ref<'all' | 'favorites'>('all')
const importSearch = ref('')
const importSelected = ref<Set<number>>(new Set())

const songsWithLiveFavorite = computed(() => {
  const favSet = libraryStore.favoriteIds
  return songs.value.map((s) => ({
    ...s,
    is_favorite: favSet.has(s.id) ? 1 : 0,
  }))
})

const filteredSongs = computed(() => {
  const kw = searchQuery.value.trim().toLowerCase()
  if (!kw) return songsWithLiveFavorite.value
  return songsWithLiveFavorite.value.filter(
    (s) =>
      s.title.toLowerCase().includes(kw) ||
      s.artist.toLowerCase().includes(kw) ||
      s.album.toLowerCase().includes(kw),
  )
})

const heroCoverUrl = computed(() => {
  const firstWithCover = songs.value.find((s) => Boolean(s.cover_path))
  return resolveCoverUrl(firstWithCover?.cover_path ?? playlist.value?.first_cover)
})

const existingSongIds = computed(() => new Set(songs.value.map((s) => s.id)))

const importBaseList = computed(() =>
  importSource.value === 'favorites' ? libraryStore.favorites : libraryStore.allMusic,
)

const filteredImportSongs = computed(() => {
  const kw = importSearch.value.trim().toLowerCase()
  if (!kw) return importBaseList.value
  return importBaseList.value.filter(
    (m) =>
      m.title.toLowerCase().includes(kw) ||
      m.artist.toLowerCase().includes(kw) ||
      m.album.toLowerCase().includes(kw),
  )
})

const allSelected = computed(
  () =>
    filteredSongs.value.length > 0 &&
    filteredSongs.value.every((s) => selectedIds.value.has(s.id)),
)

const allSelectedFavorited = computed(
  () =>
    selectedIds.value.size > 0 &&
    Array.from(selectedIds.value).every((id) => libraryStore.favoriteIds.has(id)),
)

const importCandidates = computed(() =>
  filteredImportSongs.value.filter((m) => !existingSongIds.value.has(m.id)),
)

const allImportSelected = computed(
  () =>
    importCandidates.value.length > 0 &&
    importCandidates.value.every((m) => importSelected.value.has(m.id)),
)

let loadSeq = 0

const loadPlaylist = async () => {
  const pid = playlistId.value
  if (!pid || Number.isNaN(pid)) {
    isLoadingPlaylist.value = false
    playlist.value = null
    songs.value = []
    return
  }
  loadSeq++
  const seq = loadSeq
  isLoadingPlaylist.value = true
  try {
    const [plRes, tracksRes] = await Promise.all([
      musicBridge.plugin.getPlaylistById({ id: pid }),
      musicBridge.plugin.getPlaylistMusic({ playlistId: pid }),
    ])
    if (seq !== loadSeq) return
    playlist.value = plRes.playlist
    songs.value = tracksRes.tracks
    if (selectedIds.value.size > 0) {
      const valid = new Set(tracksRes.tracks.map((s) => s.id))
      const next = new Set<number>()
      for (const id of selectedIds.value) {
        if (valid.has(id)) next.add(id)
      }
      selectedIds.value = next
    }
  } finally {
    if (seq === loadSeq) {
      isLoadingPlaylist.value = false
    }
  }
}

watch(
  playlistId,
  () => {
    isEditMode.value = false
    searchQuery.value = ''
    selectedIds.value = new Set()
    void loadPlaylist()
  },
  { immediate: true },
)

watch(
  () => [libraryStore.playlistMutationVersion, libraryStore.musicMutationVersion] as const,
  () => {
    void loadPlaylist()
  },
)

const initSortable = () => {
  if (sortableInstance) {
    sortableInstance.destroy()
    sortableInstance = null
  }
  if (!sortableRef.value || !isEditMode.value || searchQuery.value.trim()) return
  sortableInstance = Sortable.create(sortableRef.value, {
    handle: '.drag-handle',
    animation: 150,
    onEnd: async (evt) => {
      if (
        evt.oldIndex === undefined ||
        evt.newIndex === undefined ||
        evt.oldIndex === evt.newIndex
      ) {
        return
      }
      const nextSongs = [...songs.value]
      const [moved] = nextSongs.splice(evt.oldIndex, 1)
      if (!moved) return
      nextSongs.splice(evt.newIndex, 0, moved)
      songs.value = nextSongs
      await libraryStore.reorderPlaylist(
        playlistId.value,
        nextSongs.map((s) => s.id),
      )
    },
  })
}

watch(
  () => [isEditMode.value, filteredSongs.value.length, searchQuery.value] as const,
  async ([editing, _len, kw]) => {
    if (editing && !kw.trim()) {
      await nextTick()
      initSortable()
    } else if (sortableInstance) {
      sortableInstance.destroy()
      sortableInstance = null
    }
  },
)

let unregisterImportCloser: (() => void) | null = null

const closeImportSheet = () => {
  showImportSheet.value = false
  if (unregisterImportCloser) {
    unregisterImportCloser()
    unregisterImportCloser = null
  }
}

onUnmounted(() => {
  if (unregisterImportCloser) {
    unregisterImportCloser()
    unregisterImportCloser = null
  }
  if (sortableInstance) {
    sortableInstance.destroy()
    sortableInstance = null
  }
})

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
    selectedIds.value = new Set(filteredSongs.value.map((s) => s.id))
  }
}

const handleBatchAddToPlaylist = () => {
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

const removeOne = async (song: Music) => {
  await libraryStore.removeFromPlaylist(playlistId.value, song.id)
  showToast(t('playlist.removeSuccess'), 'success')
}

const handleBatchRemove = async () => {
  if (selectedIds.value.size === 0) return
  const ok = await showConfirm({
    message: t('playlist.confirmRemoveSongs', { count: selectedIds.value.size }),
    type: 'warning',
  })
  if (!ok) return
  const ids = Array.from(selectedIds.value)
  await libraryStore.removeBatchFromPlaylist(playlistId.value, ids)
  exitEditMode()
  showToast(t('playlist.removeSuccess'), 'success')
}

const handleClearPlaylist = async () => {
  if (!playlist.value || songs.value.length === 0) return
  const ok = await showConfirm({
    message: t('playlist.confirmClearPlaylist'),
    type: 'danger',
  })
  if (!ok) return
  await libraryStore.clearPlaylist(playlistId.value)
  showToast(t('playlist.clearPlaylistSuccess'), 'success')
  exitEditMode()
}

const handleEditInfo = () => {
  if (!playlist.value) return
  openPlaylistModal({
    mode: 'edit',
    initialName: playlist.value.name,
    initialDescription: playlist.value.description,
    onSubmit: async ({ name, description }) => {
      await libraryStore.updatePlaylist(playlistId.value, { name, description })
      showToast(t('playlist.updateSuccess'), 'success')
    },
  })
}

const handleDeletePlaylist = async () => {
  if (!playlist.value) return
  const ok = await showConfirm({
    message: t('playlist.confirmDelete', { name: playlist.value.name }),
    type: 'danger',
  })
  if (!ok) return
  await libraryStore.deletePlaylist(playlistId.value)
  showToast(t('playlist.deleteSuccess'), 'success')
  router.back()
}

const openImport = () => {
  importSource.value = 'all'
  importSearch.value = ''
  importSelected.value = new Set()
  showImportSheet.value = true
  if (unregisterImportCloser) unregisterImportCloser()
  unregisterImportCloser = registerTransientCloser(() => {
    closeImportSheet()
    return true
  })
}

const toggleImportItem = (id: number) => {
  if (existingSongIds.value.has(id)) return
  const next = new Set(importSelected.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  importSelected.value = next
}

const toggleImportAll = () => {
  if (allImportSelected.value) {
    importSelected.value = new Set()
  } else {
    importSelected.value = new Set(importCandidates.value.map((m) => m.id))
  }
}

const confirmImport = async () => {
  if (importSelected.value.size === 0) return
  const added = await libraryStore.addBatchToPlaylist(
    playlistId.value,
    Array.from(importSelected.value),
  )
  closeImportSheet()
  showToast(t('playlist.importSongsCount', { count: added }), 'success')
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

const playAt = async (idx: number) => {
  void triggerLightHaptic()
  const song = filteredSongs.value[idx]
  if (!song || !(await confirmPlayIfInvalid(song))) return
  void playerStore.setQueue(filteredSongs.value, idx)
}

const handlePlayAll = async () => {
  const first = filteredSongs.value[0]
  if (!first) return
  void triggerLightHaptic()
  if (!(await confirmPlayIfInvalid(first))) return
  void playerStore.setQueue(filteredSongs.value, 0)
}
</script>

<style lang="scss" scoped>
.playlist-detail-view,
.not-found-view {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.hero-spotlight {
  position: relative;
  border-radius: $radius-cover-hero;
  padding: 14px 16px 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.hero-blur-bg {
  position: absolute;
  inset: -24px;
  background-size: cover;
  background-position: center;
  filter: blur(36px) saturate(1.35);
  opacity: 0.38;
  pointer-events: none;
}

.hero-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    145deg,
    rgba(var(--primary-color-rgb), 0.16) 0%,
    rgba(var(--accent-color-rgb), 0.08) 55%,
    transparent 100%
  );
  pointer-events: none;
}

.playlist-detail-view.is-light {
  .hero-blur-bg {
    opacity: 0.18;
  }

  .hero-scrim {
    background: linear-gradient(
      145deg,
      rgba(255, 255, 255, 0.45) 0%,
      rgba(var(--primary-color-rgb), 0.1) 55%,
      rgba(255, 255, 255, 0.25) 100%
    );
  }
}

.detail-topbar,
.hero-body,
.action-bar {
  position: relative;
  z-index: 1;
}

.detail-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.hero-icon-btn {
  width: 36px;
  height: 36px;
  background: var(--surface-subtle);
  border: 1px solid $border-color-light;
}

.playlist-detail-view.is-rtl .back-btn svg,
.not-found-view.is-rtl .back-btn svg {
  transform: scaleX(-1);
}

.topbar-actions {
  display: flex;
  gap: 8px;
}

.danger-icon {
  color: $error-color;
}

.hero-body {
  display: flex;
  align-items: center;
  gap: 16px;
}

.hero-cover-cluster {
  position: relative;
  width: 102px;
  height: 88px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.hero-peek-vinyl {
  position: absolute;
  inset-inline-start: 22px;
  width: 78px;
  height: 78px;
  border-radius: 50%;
  background: var(--vinyl-disc-bg);
  border: 1.5px solid var(--vinyl-ring-border);
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.36);

  &::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 14px;
    height: 14px;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background: var(--gradient-primary);
  }
}

.hero-cover {
  position: relative;
  z-index: 1;
  width: 86px;
  height: 86px;
  border-radius: $radius-cover;
  overflow: hidden;
  background: $gradient-card;
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: $shadow-md;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-muted;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.hero-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.hero-name {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
}

.hero-desc {
  font-size: $font-size-xs;
  color: $text-secondary;
  line-height: 1.4;
}

.hero-sub {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.hero-pill {
  font-size: 11px;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--surface-subtle);
  color: $text-secondary;
}

.action-bar {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.btn-danger-outline {
  color: $error-color;
  border-color: rgba(239, 68, 68, 0.35);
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

.drag-note {
  font-size: 11px;
  color: $text-muted;
}

.btn-sm {
  min-height: 34px;
  padding: 5px 12px;
  font-size: $font-size-xs;
}

.song-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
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

.source-tabs {
  display: flex;
  gap: 6px;
}

.source-tab {
  padding: 6px 12px;
  border-radius: 999px;
  font-size: $font-size-xs;
  background: var(--surface-subtle);
  color: $text-secondary;

  &.active {
    background: var(--gradient-primary);
    color: #fff;
    font-weight: $font-weight-semibold;
  }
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
    opacity: 0.45;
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

.w-full {
  width: 100%;
}
</style>
