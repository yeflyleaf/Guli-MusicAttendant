<template>
  <div class="playlists-view">
    <div class="header-row">
      <div>
        <h1 class="page-title gradient-text">{{ $t('playlist.title') }}</h1>
        <span class="sub-count">
          {{
            keyword.trim()
              ? $t('common.filteredPlaylists', {
                  shown: sortedPlaylists.length,
                  total: libraryStore.playlists.length,
                })
              : $t('common.totalPlaylists', { count: sortedPlaylists.length })
          }}
        </span>
      </div>
      <div class="header-actions">
        <div class="view-mode-switch glass" role="group" :aria-label="$t('playlist.viewMode')">
          <button
            type="button"
            class="mode-btn"
            :class="{ active: viewMode === 'grid' }"
            :aria-label="$t('playlist.viewGrid')"
            @click="viewMode = 'grid'"
          >
            <LayoutGrid :size="15" />
          </button>
          <button
            type="button"
            class="mode-btn"
            :class="{ active: viewMode === 'list' }"
            :aria-label="$t('playlist.viewList')"
            @click="viewMode = 'list'"
          >
            <List :size="15" />
          </button>
        </div>
        <button type="button" class="btn btn-primary btn-sm" @click="handleCreate">
          <Plus :size="16" />
          {{ $t('playlist.createNew') }}
        </button>
      </div>
    </div>

    <SearchInput
      v-model="keyword"
      :placeholder="$t('playlist.searchPlaceholder')"
    />

    <div v-if="libraryStore.playlists.length > 0" class="sort-chips">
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

    <!-- Layered Vinyl Crate Grid View -->
    <div v-if="sortedPlaylists.length > 0 && viewMode === 'grid'" class="playlist-grid">
      <div
        v-for="pl in sortedPlaylists"
        :key="pl.id"
        class="crate-card"
        @click="router.push(`/playlist/${pl.id}`)"
      >
        <div class="crate-stack">
          <div class="crate-back" aria-hidden="true"></div>
          <div class="crate-mid" aria-hidden="true"></div>
          <div class="pl-cover">
            <img
              v-if="resolveCoverUrl(pl.first_cover)"
              :src="resolveCoverUrl(pl.first_cover) ?? ''"
              :alt="pl.name"
              loading="lazy"
            />
            <ListMusic v-else :size="36" class="cover-fallback" />
            <button
              type="button"
              class="pl-play-btn"
              :aria-label="$t('localMusic.playAll')"
              @click.stop="handlePlayPlaylist(pl)"
            >
              <Play :size="14" class="play-nudge" />
            </button>
            <span class="count-badge">{{ pl.song_count }}</span>
          </div>
        </div>
        <div class="pl-info">
          <div class="pl-name truncate">{{ pl.name }}</div>
          <div v-if="pl.description" class="pl-desc truncate">{{ pl.description }}</div>
          <div class="pl-footer">
            <span class="pl-date">{{ formatDate(pl.updated_at || pl.created_at) }}</span>
            <div class="pl-actions" @click.stop>
              <button
                type="button"
                class="pl-mini-btn"
                :aria-label="$t('playlist.editInfo')"
                @click="handleEdit(pl)"
              >
                <Edit3 :size="14" />
              </button>
              <button
                type="button"
                class="pl-mini-btn danger"
                :aria-label="$t('common.delete')"
                @click="handleDelete(pl)"
              >
                <Trash2 :size="14" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Flowing List View -->
    <div v-else-if="sortedPlaylists.length > 0 && viewMode === 'list'" class="playlist-list">
      <div
        v-for="pl in sortedPlaylists"
        :key="pl.id"
        class="playlist-row-card glass"
        @click="router.push(`/playlist/${pl.id}`)"
      >
        <div class="row-cover">
          <img
            v-if="resolveCoverUrl(pl.first_cover)"
            :src="resolveCoverUrl(pl.first_cover) ?? ''"
            :alt="pl.name"
            loading="lazy"
          />
          <ListMusic v-else :size="22" class="cover-fallback" />
        </div>
        <div class="row-meta">
          <div class="pl-name truncate">{{ pl.name }}</div>
          <div class="row-sub truncate">
            {{ $t('playlist.songCount', { count: pl.song_count }) }}
            <template v-if="pl.description"> · {{ pl.description }}</template>
          </div>
        </div>
        <div class="row-actions" @click.stop>
          <button
            type="button"
            class="icon-btn row-play-btn"
            :aria-label="$t('localMusic.playAll')"
            @click="handlePlayPlaylist(pl)"
          >
            <Play :size="15" class="play-nudge" />
          </button>
          <button
            type="button"
            class="pl-mini-btn"
            :aria-label="$t('playlist.editInfo')"
            @click="handleEdit(pl)"
          >
            <Edit3 :size="15" />
          </button>
          <button
            type="button"
            class="pl-mini-btn danger"
            :aria-label="$t('common.delete')"
            @click="handleDelete(pl)"
          >
            <Trash2 :size="15" />
          </button>
        </div>
      </div>
    </div>

    <EmptyState
      v-else
      icon="playlist"
      :title="keyword.trim() ? $t('playlist.noSearchResult') : $t('playlist.noPlaylists')"
    >
      <template v-if="!keyword.trim()" #action>
        <button type="button" class="btn btn-primary" @click="handleCreate">
          <Plus :size="16" />
          {{ $t('playlist.createNew') }}
        </button>
      </template>
    </EmptyState>
  </div>
</template>

<script setup lang="ts">
import { ArrowUpDown, Edit3, LayoutGrid, List, ListMusic, Play, Plus, Trash2 } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import EmptyState from '@/components/Base/EmptyState.vue'
import SearchInput from '@/components/Base/SearchInput.vue'
import { showConfirm } from '@/composables/useConfirm'
import { triggerLightHaptic } from '@/composables/useHaptics'
import { useOverlaySheets } from '@/composables/useOverlaySheets'
import { showToast } from '@/composables/useToast'
import { musicBridge } from '@/services/bridge'
import { resolveCoverUrl } from '@/services/media-url'
import { useLibraryStore } from '@/stores/library.store'
import { usePlayerStore } from '@/stores/player.store'
import type { Playlist } from '@/types/playlist'
import { formatDate, parseTimestampMs } from '@/utils/format'
import { compareWithEnglishFirst } from '@/utils/sort'

defineOptions({ name: 'PlaylistsView' })

type PlaylistSortField = 'updated_at' | 'created_at' | 'name' | 'song_count'

const router = useRouter()
const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const { openPlaylistModal } = useOverlaySheets()
const { t, locale } = useI18n()

const keyword = ref('')
const sortBy = ref<PlaylistSortField>('updated_at')
const sortOrder = ref<'ASC' | 'DESC'>('DESC')
const viewMode = ref<'grid' | 'list'>('grid')

const sortOptions: Array<{ key: PlaylistSortField; labelKey: string }> = [
  { key: 'updated_at', labelKey: 'playlist.sortUpdated' },
  { key: 'created_at', labelKey: 'playlist.sortCreated' },
  { key: 'name', labelKey: 'playlist.sortName' },
  { key: 'song_count', labelKey: 'playlist.sortSongCount' },
]

const displayedPlaylists = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return libraryStore.playlists
  return libraryStore.playlists.filter(
    (p) =>
      p.name.toLowerCase().includes(kw) ||
      (p.description?.toLowerCase().includes(kw) ?? false),
  )
})

const sortedPlaylists = computed(() => {
  const list = [...displayedPlaylists.value]
  if (sortBy.value === 'updated_at' && sortOrder.value === 'DESC') {
    return list
  }
  const dir = sortOrder.value === 'ASC' ? 1 : -1
  list.sort((a, b) => {
    if (sortBy.value === 'song_count') {
      return (a.song_count - b.song_count) * dir
    }
    if (sortBy.value === 'name') {
      return compareWithEnglishFirst(a.name, b.name, locale.value) * dir
    }
    const ta = parseTimestampMs(sortBy.value === 'updated_at' ? a.updated_at : a.created_at)
    const tb = parseTimestampMs(sortBy.value === 'updated_at' ? b.updated_at : b.created_at)
    return (ta - tb) * dir
  })
  return list
})

const toggleSort = (key: PlaylistSortField) => {
  if (sortBy.value === key) {
    sortOrder.value = sortOrder.value === 'ASC' ? 'DESC' : 'ASC'
  } else {
    sortBy.value = key
    sortOrder.value = key === 'name' ? 'ASC' : 'DESC'
  }
}

const handleCreate = () => {
  openPlaylistModal({
    mode: 'create',
    onSubmit: async ({ name, description }) => {
      const id = await libraryStore.createPlaylist(name, description)
      if (id) {
        showToast(t('playlist.createSuccess'), 'success')
        void router.push(`/playlist/${id}`)
      }
    },
  })
}

const handleEdit = (pl: Playlist) => {
  openPlaylistModal({
    mode: 'edit',
    initialName: pl.name,
    initialDescription: pl.description,
    onSubmit: async ({ name, description }) => {
      await libraryStore.updatePlaylist(pl.id, { name, description })
      showToast(t('playlist.updateSuccess'), 'success')
    },
  })
}

const handleDelete = async (pl: Playlist) => {
  const ok = await showConfirm({
    message: t('playlist.confirmDelete', { name: pl.name }),
    type: 'danger',
  })
  if (!ok) return
  await libraryStore.deletePlaylist(pl.id)
  showToast(t('playlist.deleteSuccess'), 'success')
}

const handlePlayPlaylist = async (pl: Playlist) => {
  void triggerLightHaptic()
  const { tracks } = await musicBridge.plugin.getPlaylistMusic({ playlistId: pl.id })
  if (tracks.length === 0) {
    showToast(t('playlist.emptyPlaylistPlayback'), 'info')
    return
  }
  await playerStore.setQueue(tracks, 0)
}
</script>

<style lang="scss" scoped>
.playlists-view {
  display: flex;
  flex-direction: column;
  gap: 14px;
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

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.view-mode-switch {
  display: inline-flex;
  padding: 3px;
  border-radius: 999px;
  gap: 2px;
}

.mode-btn {
  width: 30px;
  height: 28px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-secondary;
  transition: all $transition-fast;

  &.active {
    background: var(--gradient-primary);
    color: #fff;
  }
}

.btn-sm {
  min-height: 36px;
  padding: 6px 12px;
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

.playlist-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px 14px;
}

.crate-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: transform var(--transition-spring);

  &:active {
    transform: scale(0.96);
  }
}

.crate-stack {
  position: relative;
  width: 100%;
  padding-top: 12px;
}

.crate-back,
.crate-mid {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  border-radius: $radius-cover;
  pointer-events: none;
}

.crate-back {
  top: 0;
  width: 78%;
  aspect-ratio: 1;
  background: rgba(var(--primary-color-rgb), 0.16);
  border: 1px solid rgba(var(--primary-color-rgb), 0.22);
}

.crate-mid {
  top: 6px;
  width: 89%;
  aspect-ratio: 1;
  background: rgba(var(--accent-color-rgb), 0.16);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.pl-cover {
  position: relative;
  z-index: 1;
  width: 100%;
  aspect-ratio: 1;
  border-radius: $radius-cover;
  overflow: hidden;
  background: $gradient-card;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: $shadow-md;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .cover-fallback {
    color: $text-muted;
  }
}

.pl-play-btn {
  position: absolute;
  inset-inline-start: 8px;
  bottom: 8px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--gradient-primary);
  color: #fff;
  box-shadow: 0 4px 12px rgba(var(--primary-color-rgb), 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.play-nudge {
  transform: translateX(1px);
}

.count-badge {
  position: absolute;
  inset-inline-end: 8px;
  bottom: 8px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(8px);
  color: #fff;
  font-size: 11px;
  font-weight: $font-weight-semibold;
}

.pl-info {
  min-width: 0;
  padding: 0 2px;
}

.pl-name {
  font-size: $font-size-sm;
  font-weight: $font-weight-semibold;
}

.pl-desc {
  font-size: 11px;
  color: $text-secondary;
  margin-top: 2px;
}

.pl-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-top: 4px;
}

.pl-date {
  font-size: 11px;
  color: $text-muted;
}

.pl-actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

.pl-mini-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-muted;

  &:active {
    background: $bg-hover;
  }

  &.danger {
    color: $error-color;
  }
}

.playlist-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.playlist-row-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 22px;
  transition: transform var(--transition-spring);

  &:active {
    transform: scale(0.98);
  }
}

.row-cover {
  width: 52px;
  height: 52px;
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

.row-meta {
  flex: 1;
  min-width: 0;
}

.row-sub {
  font-size: 11.5px;
  color: $text-secondary;
  margin-top: 2px;
}

.row-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.row-play-btn {
  width: 34px;
  height: 34px;
  background: var(--gradient-primary);
  color: #fff;
}
</style>
