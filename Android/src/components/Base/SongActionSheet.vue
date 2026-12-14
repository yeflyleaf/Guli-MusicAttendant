<template>
  <transition name="sheet-up">
    <div v-if="visible && song" class="sheet-backdrop" @click.self="emit('close')">
      <div class="sheet-panel glass-elevated">
        <div class="sheet-handle"></div>

        <div class="song-header">
          <div class="cover-box">
            <img v-if="coverUrl" :src="coverUrl" :alt="song.title" />
            <Music2 v-else :size="24" />
          </div>
          <div class="song-meta">
            <div class="song-title truncate">{{ song.title }}</div>
            <div class="song-sub truncate">
              {{ formatArtist(song.artist, $t) }} · {{ formatAlbum(song.album, $t) }}
            </div>
            <div v-if="song.format || song.bitrate" class="song-tech">
              <span v-if="song.format">{{ song.format }}</span>
              <span v-if="song.bitrate"> · {{ formatBitrate(song.bitrate) }}</span>
              <span v-if="song.sample_rate"> · {{ formatSampleRate(song.sample_rate) }}</span>
            </div>
          </div>
        </div>

        <!-- Quick Action Pills Grid -->
        <div class="quick-pill-grid">
          <button type="button" class="quick-pill" @click="emit('action', 'play')">
            <Play :size="18" />
            <span class="truncate">{{ $t('player.play') }}</span>
          </button>
          <button type="button" class="quick-pill" @click="emit('action', 'playNext')">
            <ListPlus :size="18" />
            <span class="truncate">{{ $t('player.playNext') }}</span>
          </button>
          <button type="button" class="quick-pill" @click="emit('action', 'addToQueue')">
            <ListMusic :size="18" />
            <span class="truncate">{{ $t('player.addToQueue') }}</span>
          </button>
          <button
            type="button"
            class="quick-pill"
            :class="{ active: isFavorite }"
            @click="emit('action', 'toggleFavorite')"
          >
            <Star :size="18" :fill="isFavorite ? 'currentColor' : 'none'" />
            <span class="truncate">{{
              isFavorite
                ? $t('favoriteMusic.removeFromFavorites')
                : $t('favoriteMusic.addToFavorites')
            }}</span>
          </button>
        </div>

        <div class="action-list">
          <button type="button" class="action-row" @click="emit('action', 'addToPlaylist')">
            <FolderPlus :size="19" />
            <span>{{ $t('playlist.addToPlaylist') }}</span>
          </button>
          <button type="button" class="action-row" @click="emit('action', 'editInfo')">
            <Edit3 :size="19" />
            <span>{{ $t('android.editSong') }}</span>
          </button>
          <button type="button" class="action-row" @click="emit('action', 'importLyrics')">
            <FileText :size="19" />
            <span>{{ $t('lyrics.importLyrics') }}</span>
          </button>
          <button type="button" class="action-row" @click="emit('action', 'editLyrics')">
            <FilePenLine :size="19" />
            <span>{{ $t('lyrics.editLyrics') }}</span>
          </button>
          <button
            v-if="showRemoveFromPlaylist"
            type="button"
            class="action-row danger"
            @click="emit('action', 'removeFromPlaylist')"
          >
            <MinusCircle :size="19" />
            <span>{{ $t('playlist.removeFromPlaylist') }}</span>
          </button>
          <button
            v-if="showRemoveFromHistory"
            type="button"
            class="action-row danger"
            @click="emit('action', 'removeFromHistory')"
          >
            <History :size="19" />
            <span>{{ $t('recentlyPlayed.removeOne') }}</span>
          </button>
          <button
            v-if="showHideFromLocal"
            type="button"
            class="action-row"
            @click="emit('action', 'hideFromLocal')"
          >
            <EyeOff :size="19" />
            <span>{{ $t('android.hideFromLocal') }}</span>
          </button>
          <button
            v-if="showDelete"
            type="button"
            class="action-row danger"
            @click="emit('action', 'delete')"
          >
            <Trash2 :size="19" />
            <span>{{ $t('common.delete') }}</span>
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import {
  Edit3,
  EyeOff,
  FilePenLine,
  FileText,
  FolderPlus,
  History,
  ListMusic,
  ListPlus,
  MinusCircle,
  Music2,
  Play,
  Star,
  Trash2,
} from 'lucide-vue-next'
import { computed } from 'vue'
import { resolveCoverUrl } from '@/services/media-url'
import { useLibraryStore } from '@/stores/library.store'
import type { Music } from '@/types/music'
import { formatAlbum, formatArtist, formatBitrate, formatSampleRate } from '@/utils/format'

export type SongActionType =
  | 'play'
  | 'playNext'
  | 'addToQueue'
  | 'toggleFavorite'
  | 'addToPlaylist'
  | 'editInfo'
  | 'importLyrics'
  | 'editLyrics'
  | 'removeFromPlaylist'
  | 'removeFromHistory'
  | 'hideFromLocal'
  | 'delete'

const props = withDefaults(
  defineProps<{
    visible: boolean
    song: Music | null
    showRemoveFromPlaylist?: boolean
    showRemoveFromHistory?: boolean
    showHideFromLocal?: boolean
    showDelete?: boolean
  }>(),
  {
    showRemoveFromPlaylist: false,
    showRemoveFromHistory: false,
    showHideFromLocal: true,
    showDelete: true,
  },
)

const emit = defineEmits<{
  close: []
  action: [type: SongActionType]
}>()

const libraryStore = useLibraryStore()
const coverUrl = computed(() => resolveCoverUrl(props.song?.cover_path))
const isFavorite = computed(() => {
  if (!props.song) return false
  if (libraryStore.isLoaded) {
    return libraryStore.favoriteIds.has(props.song.id)
  }
  return libraryStore.favoriteIds.has(props.song.id) || props.song.is_favorite === 1
})
</script>

<style lang="scss" scoped>
.sheet-backdrop {
  position: fixed;
  inset: 0;
  z-index: $z-sheet;
  background: rgba(0, 0, 0, 0.52);
  display: flex;
  align-items: flex-end;
}

.sheet-panel {
  width: 100%;
  max-height: 82vh;
  border-radius: 30px 30px 0 0;
  padding: 10px 16px calc(18px + var(--safe-bottom));
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.sheet-handle {
  width: 40px;
  height: 4px;
  border-radius: 999px;
  background: var(--border-color-hover);
  margin: 0 auto 14px;
}

.song-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid $border-color-light;
  margin-bottom: 12px;
}

.cover-box {
  width: 54px;
  height: 54px;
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

.song-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.song-title {
  font-size: $font-size-md;
  font-weight: $font-weight-semibold;
}

.song-sub {
  font-size: $font-size-xs;
  color: $text-secondary;
}

.song-tech {
  font-size: 11px;
  color: $text-muted;
}

.quick-pill-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 10px;
}

.quick-pill {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 10px 4px;
  border-radius: 20px;
  background: var(--surface-subtle);
  color: $text-primary;
  font-size: 11px;
  transition: transform var(--transition-spring), background $transition-fast;

  span {
    max-width: 100%;
  }

  &.active {
    color: $accent-color;
    background: rgba(var(--accent-color-rgb), 0.14);
  }

  &:active {
    transform: scale(0.94);
    background: $bg-hover;
  }
}

.action-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.action-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 10px;
  font-size: $font-size-base;
  color: $text-primary;
  border-radius: 18px;
  text-align: start;

  &:active {
    background: $bg-hover;
  }

  &.danger {
    color: $error-color;
  }
}
</style>
