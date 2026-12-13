<template>
  <div
    class="song-item"
    :class="{
      active: isCurrent,
      selected: isSelected,
      missing: isMissing,
      invalid: !isMissing && isInvalid,
    }"
    @click="onRowClick"
  >
    <div v-if="editMode" class="item-check" @click.stop="emit('toggleSelect')">
      <CheckSquare v-if="isSelected" :size="20" class="checked-icon" />
      <Square v-else :size="20" class="unchecked-icon" />
    </div>

    <div class="item-cover">
      <img v-if="coverUrl" :src="coverUrl" :alt="song.title" loading="lazy" />
      <Music2 v-else :size="20" class="cover-fallback" />
      <div v-if="isCurrent && isPlaying" class="playing-bars">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>

    <div class="item-info">
      <div class="title-row">
        <span class="song-title truncate">{{ song.title }}</span>
        <AlertCircle
          v-if="isMissing"
          :size="14"
          class="warn-missing"
          :title="$t('localMusic.missingFileTooltip')"
        />
        <AlertCircle
          v-else-if="isInvalid"
          :size="14"
          class="warn-invalid"
          :title="$t('localMusic.invalidPathTooltip')"
        />
      </div>
      <div class="meta-row truncate">
        <span>{{ formatArtist(song.artist, $t) }}</span>
        <span v-if="song.duration > 0"> · {{ formatDuration(song.duration) }}</span>
        <span v-if="subtitleExtra"> · {{ subtitleExtra }}</span>
      </div>
    </div>

    <div v-if="!editMode" class="item-actions" @click.stop>
      <button
        type="button"
        class="icon-btn fav-btn"
        :class="{ active: isFavorite }"
        :aria-label="isFavorite ? $t('favoriteMusic.removeFromFavorites') : $t('favoriteMusic.addToFavorites')"
        @click="emit('toggleFavorite')"
      >
        <Star :size="18" :fill="isFavorite ? 'currentColor' : 'none'" />
      </button>
      <button
        type="button"
        class="icon-btn more-btn"
        :aria-label="$t('common.moreActions')"
        @click="emit('more')"
      >
        <MoreVertical :size="18" />
      </button>
    </div>

    <div v-else-if="showDragHandle" class="drag-handle" @click.stop>
      <GripVertical :size="20" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { AlertCircle, CheckSquare, GripVertical, MoreVertical, Music2, Square, Star } from 'lucide-vue-next'
import { computed } from 'vue'
import { resolveCoverUrl } from '@/services/media-url'
import { useLibraryStore } from '@/stores/library.store'
import type { Music } from '@/types/music'
import { formatArtist, formatDuration } from '@/utils/format'

const props = defineProps<{
  song: Music
  isCurrent?: boolean
  isPlaying?: boolean
  editMode?: boolean
  isSelected?: boolean
  isMissing?: boolean
  isInvalid?: boolean
  showDragHandle?: boolean
  subtitleExtra?: string
}>()

const emit = defineEmits<{
  play: []
  toggleFavorite: []
  more: []
  toggleSelect: []
}>()

const coverUrl = computed(() => resolveCoverUrl(props.song.cover_path))
const libraryStore = useLibraryStore()
const isFavorite = computed(() =>
  libraryStore.isLoaded ? libraryStore.favoriteIds.has(props.song.id) : props.song.is_favorite === 1,
)

const onRowClick = () => {
  if (props.editMode) {
    emit('toggleSelect')
  } else {
    emit('play')
  }
}
</script>

<style lang="scss" scoped>
.song-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: $border-radius-md;
  transition: background $transition-fast;
  min-height: 64px;

  &:active {
    background: $bg-hover;
  }

  &.active {
    background: $bg-hover;

    .song-title {
      color: $primary-color;
      font-weight: $font-weight-semibold;
    }
  }

  &.selected {
    background: rgba(var(--primary-color-rgb), 0.14);
  }

  &.missing {
    opacity: 0.6;
  }
}

.item-check {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
}

.checked-icon {
  color: $primary-color;
}
.unchecked-icon {
  color: $text-muted;
}

.item-cover {
  position: relative;
  width: 46px;
  height: 46px;
  border-radius: 10px;
  overflow: hidden;
  background: $gradient-card;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .cover-fallback {
    color: $text-muted;
  }
}

.playing-bars {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.48);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;

  span {
    width: 3px;
    height: 14px;
    border-radius: 2px;
    background: $primary-color;
    animation: eq-bounce 0.8s ease-in-out infinite alternate;

    &:nth-child(2) {
      animation-delay: 0.2s;
      height: 18px;
    }
    &:nth-child(3) {
      animation-delay: 0.4s;
      height: 10px;
    }
  }
}

@keyframes eq-bounce {
  from {
    transform: scaleY(0.35);
  }
  to {
    transform: scaleY(1);
  }
}

.item-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.song-title {
  font-size: $font-size-base;
  font-weight: $font-weight-medium;
  color: $text-primary;
}

.warn-missing {
  color: $error-color;
  flex-shrink: 0;
}

.warn-invalid {
  color: $warning-color;
  flex-shrink: 0;
}

.meta-row {
  font-size: $font-size-xs;
  color: $text-secondary;
}

.item-actions {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.fav-btn {
  color: $text-muted;

  &.active {
    color: $accent-color;
  }
}

.more-btn {
  color: $text-secondary;
}

.drag-handle {
  padding: 8px 4px;
  color: $text-muted;
  touch-action: none;
}
</style>
