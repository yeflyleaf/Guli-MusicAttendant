<template>
  <div class="playlists-view">
    <div class="header-row">
      <div>
        <h1 class="page-title">{{ $t('playlist.title') }}</h1>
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
      <button type="button" class="btn btn-primary btn-sm" @click="handleCreate">
        <Plus :size="16" />
        {{ $t('playlist.createNew') }}
      </button>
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

    <div v-if="sortedPlaylists.length > 0" class="playlist-grid">
      <div
        v-for="pl in sortedPlaylists"
        :key="pl.id"
        class="playlist-card glass"
        @click="router.push(`/playlist/${pl.id}`)"
      >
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
            <Play :size="14" />
          </button>
          <span class="count-badge">{{ pl.song_count }}</span>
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
import { ArrowUpDown, Edit3, ListMusic, Play, Plus, Trash2 } from 'lucide-vue-next'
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
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 12px;
  white-space: nowrap;
  color: $text-secondary;
  background: var(--surface-subtle);

  &.active {
    color: $primary-color;
    background: rgba(var(--primary-color-rgb), 0.16);
    font-weight: $font-weight-medium;
  }
}

.playlist-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.playlist-card {
  padding: 10px;
  border-radius: $border-radius-lg;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: transform $transition-fast;

  &:active {
    transform: scale(0.97);
  }
}

.pl-cover {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  border-radius: $border-radius-md;
  overflow: hidden;
  background: $gradient-card;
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
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.65);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.count-badge {
  position: absolute;
  inset-inline-end: 8px;
  bottom: 8px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.65);
  color: #fff;
  font-size: 11px;
  font-weight: $font-weight-semibold;
}

.pl-info {
  min-width: 0;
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
  width: 26px;
  height: 26px;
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
</style>
