<template>
  <div
    class="song-item"
    :class="{
      active: isCurrent,
      selected: isSelected,
      missing: isMissing,
      invalid: !isMissing && isInvalid,
      swiping: isSwiping,
    }"
  >
    <!-- Swipe Action Underlay -->
    <div v-if="canSwipe" class="swipe-underlay" aria-hidden="true">
      <div
        class="underlay-zone zone-next"
        :class="{ active: swipeIntent === 'next', ready: swipeReady && swipeIntent === 'next' }"
      >
        <ListPlus :size="18" />
        <span>{{ $t('player.playNext') }}</span>
      </div>
      <div
        class="underlay-zone zone-fav"
        :class="{ active: swipeIntent === 'favorite', ready: swipeReady && swipeIntent === 'favorite' }"
      >
        <span>{{ isFavorite ? $t('favoriteMusic.removeFromFavorites') : $t('favoriteMusic.addToFavorites') }}</span>
        <Star :size="18" :fill="isFavorite ? 'none' : 'currentColor'" />
      </div>
    </div>

    <div
      class="song-item-inner"
      :style="swipeStyle"
      @click="onRowClick"
      @touchstart.passive="onTouchStart"
      @touchmove="onTouchMove"
      @touchend="onTouchEnd"
      @touchcancel="resetSwipe"
    >
      <span v-if="isCurrent" class="active-rail" aria-hidden="true"></span>

      <div v-if="editMode" class="item-check" @click.stop="emit('toggleSelect')">
        <CheckSquare v-if="isSelected" :size="20" class="checked-icon" />
        <Square v-else :size="20" class="unchecked-icon" />
      </div>

      <div class="item-cover">
        <img v-if="coverUrl" :src="coverUrl" :alt="song.title" loading="lazy" decoding="async" />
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
  </div>
</template>

<script setup lang="ts">
import {
  AlertCircle,
  CheckSquare,
  GripVertical,
  ListPlus,
  MoreVertical,
  Music2,
  Square,
  Star,
} from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { triggerLightHaptic, triggerMediumHaptic } from '@/composables/useHaptics'
import { showToast } from '@/composables/useToast'
import { resolveCoverUrl } from '@/services/media-url'
import { useLibraryStore } from '@/stores/library.store'
import { usePlayerStore } from '@/stores/player.store'
import type { Music } from '@/types/music'
import { formatArtist, formatDuration } from '@/utils/format'

const SWIPE_THRESHOLD = 56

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

const { t } = useI18n()
const coverUrl = computed(() => resolveCoverUrl(props.song.cover_path))
const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()

const isFavorite = computed(() =>
  libraryStore.isLoaded ? libraryStore.favoriteIds.has(props.song.id) : props.song.is_favorite === 1,
)

const canSwipe = computed(() => !props.editMode && !props.showDragHandle)

const swipeOffset = ref(0)
const isSwiping = ref(false)
const swipeReady = ref(false)
const swipeIntent = ref<'none' | 'next' | 'favorite'>('none')
let touchStartX = 0
let touchStartY = 0
let lockAxis: 'none' | 'x' | 'y' = 'none'
let suppressClickUntil = 0

const swipeStyle = computed(() => {
  if (swipeOffset.value === 0) return {}
  return {
    transform: `translate3d(${swipeOffset.value}px, 0, 0)`,
  }
})

const resetSwipe = () => {
  swipeOffset.value = 0
  isSwiping.value = false
  swipeReady.value = false
  swipeIntent.value = 'none'
  lockAxis = 'none'
}

const onTouchStart = (e: TouchEvent) => {
  if (!canSwipe.value) return
  const touch = e.changedTouches[0]
  if (!touch) return
  touchStartX = touch.clientX
  touchStartY = touch.clientY
  lockAxis = 'none'
  swipeOffset.value = 0
  isSwiping.value = false
  swipeReady.value = false
  swipeIntent.value = 'none'
}

const onTouchMove = (e: TouchEvent) => {
  if (!canSwipe.value || lockAxis === 'y') return
  const touch = e.changedTouches[0]
  if (!touch) return
  const dx = touch.clientX - touchStartX
  const dy = touch.clientY - touchStartY

  if (lockAxis === 'none') {
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return
    if (Math.abs(dx) > Math.abs(dy) * 1.25) {
      lockAxis = 'x'
    } else {
      lockAxis = 'y'
      return
    }
  }

  if (e.cancelable) e.preventDefault()
  isSwiping.value = true
  const damped = Math.max(-92, Math.min(92, dx * 0.65))
  swipeOffset.value = damped

  const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl'
  const isForward = isRtl ? dx < 0 : dx > 0
  swipeIntent.value = isForward ? 'next' : 'favorite'
  swipeReady.value = Math.abs(dx) >= SWIPE_THRESHOLD
}

const onTouchEnd = async (e: TouchEvent) => {
  if (!canSwipe.value || lockAxis !== 'x') {
    resetSwipe()
    return
  }
  const touch = e.changedTouches[0]
  const dx = touch ? touch.clientX - touchStartX : 0
  const intent = swipeIntent.value
  const hadSwipe = isSwiping.value

  resetSwipe()

  if (hadSwipe) {
    suppressClickUntil = Date.now() + 260
  }

  if (Math.abs(dx) >= SWIPE_THRESHOLD) {
    if (intent === 'next') {
      void triggerMediumHaptic()
      await playerStore.insertPlayNext(props.song)
      showToast(t('player.addedToPlayNext'), 'success')
    } else if (intent === 'favorite') {
      void triggerLightHaptic()
      emit('toggleFavorite')
    }
  }
}

const onRowClick = () => {
  if (Date.now() < suppressClickUntil) return
  if (props.editMode) {
    emit('toggleSelect')
  } else {
    emit('play')
  }
}
</script>

<style lang="scss" scoped>
.song-item {
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  content-visibility: auto;
  contain-intrinsic-size: auto 66px;

  &.missing {
    opacity: 0.58;
  }
}

.swipe-underlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  pointer-events: none;
  border-radius: 20px;
  overflow: hidden;
}

.underlay-zone {
  height: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 16px;
  font-size: 12px;
  font-weight: $font-weight-semibold;
  color: #fff;
  opacity: 0;
  transition: opacity 0.14s ease, transform 0.14s ease;

  &.active {
    opacity: 0.72;
  }

  &.ready {
    opacity: 1;
  }
}

.zone-next {
  background: linear-gradient(90deg, rgba(var(--primary-color-rgb), 0.92), transparent);
  flex: 1;
}

.zone-fav {
  background: linear-gradient(270deg, rgba(var(--accent-color-rgb), 0.92), transparent);
  flex: 1;
  justify-content: flex-end;
}

.song-item-inner {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: var(--song-row-pad-y, 9px) 12px;
  border-radius: 20px;
  min-height: var(--song-row-min-height, 66px);
  background: transparent;
  touch-action: pan-y;
  transition:
    transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    background $transition-fast;

  &:active {
    background: var(--bg-hover);
  }
}

.song-item.swiping .song-item-inner {
  background: var(--surface-elevated);
  transition: none;
}

.song-item.active .song-item-inner {
  background: linear-gradient(
    90deg,
    rgba(var(--primary-color-rgb), 0.16) 0%,
    rgba(var(--accent-color-rgb), 0.05) 68%,
    transparent 100%
  );

  .song-title {
    color: $primary-color;
    font-weight: $font-weight-semibold;
  }
}

.song-item.selected .song-item-inner {
  background: rgba(var(--primary-color-rgb), 0.16);
}

.active-rail {
  position: absolute;
  inset-inline-start: 4px;
  top: 12px;
  bottom: 12px;
  width: 3.5px;
  border-radius: 999px;
  background: var(--gradient-primary);
  box-shadow: 0 0 10px rgba(var(--primary-color-rgb), 0.65);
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
  width: var(--song-cover-size, 48px);
  height: var(--song-cover-size, 48px);
  border-radius: $radius-cover;
  overflow: hidden;
  background: $gradient-card;
  border: 1px solid $border-color-light;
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

:global([dir='rtl']) {
  .zone-next {
    background: linear-gradient(270deg, rgba(var(--primary-color-rgb), 0.92), transparent);
  }

  .zone-fav {
    background: linear-gradient(90deg, rgba(var(--accent-color-rgb), 0.92), transparent);
  }

  .song-item.active .song-item-inner {
    background: linear-gradient(
      270deg,
      rgba(var(--primary-color-rgb), 0.16) 0%,
      rgba(var(--accent-color-rgb), 0.05) 68%,
      transparent 100%
    );
  }
}
</style>
