<template>
  <transition name="fade">
    <div
      v-if="playerStore.currentSong && !playerStore.showFullPlayer"
      class="mini-player glass-elevated"
      :class="{ dragging: isDragging, 'is-light': settingsStore.theme === 'light' }"
      :style="capsuleStyle"
      @click="onCapsuleClick"
      @touchstart.passive="onTouchStart"
      @touchmove="onTouchMove"
      @touchend="onTouchEnd"
      @touchcancel="resetDrag"
    >
      <div class="mini-aura-wash" aria-hidden="true"></div>

      <div class="mini-content" :style="contentDragStyle">
        <div class="mini-disc-wrap">
          <svg class="mini-progress-ring" viewBox="0 0 52 52" aria-hidden="true">
            <defs>
              <linearGradient id="miniRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="var(--primary-color)" />
                <stop offset="100%" stop-color="var(--accent-color)" />
              </linearGradient>
            </defs>
            <circle class="ring-track" cx="26" cy="26" r="23.5" />
            <circle
              class="ring-fill"
              cx="26"
              cy="26"
              r="23.5"
              stroke="url(#miniRingGrad)"
              :stroke-dasharray="RING_CIRCUMFERENCE"
              :stroke-dashoffset="ringDashOffset"
            />
          </svg>

          <div class="mini-cover" :class="{ spinning: playerStore.isPlaying }">
            <img
              v-if="coverUrl"
              :src="coverUrl"
              :alt="playerStore.currentSong.title"
              decoding="async"
              width="40"
              height="40"
            />
            <Music2 v-else :size="18" />
            <span class="mini-spindle" aria-hidden="true"></span>
          </div>
        </div>

        <div class="mini-info">
          <div class="mini-title truncate">{{ playerStore.currentSong.title }}</div>
          <div class="mini-artist truncate">{{ formatArtist(playerStore.currentSong.artist, $t) }}</div>
        </div>

        <div class="mini-controls" @click.stop>
          <button
            type="button"
            class="icon-btn fav-toggle"
            :class="{ active: isCurrentFavorite }"
            :aria-label="
              isCurrentFavorite
                ? $t('favoriteMusic.removeFromFavorites')
                : $t('favoriteMusic.addToFavorites')
            "
            @click="handleToggleFavorite"
          >
            <Star :size="17" :fill="isCurrentFavorite ? 'currentColor' : 'none'" />
          </button>
          <button
            type="button"
            class="icon-btn play-toggle"
            :aria-label="playerStore.isPlaying ? $t('player.pause') : $t('player.play')"
            @click="handleTogglePlay"
          >
            <Pause v-if="playerStore.isPlaying" :size="19" />
            <Play v-else :size="19" class="play-nudge" />
          </button>
          <button
            type="button"
            class="icon-btn"
            :disabled="!playerStore.hasNext"
            :aria-label="$t('player.next')"
            @click="playerStore.next()"
          >
            <SkipForward :size="18" />
          </button>
          <button
            type="button"
            class="icon-btn"
            :aria-label="$t('player.playQueue')"
            @click="playerStore.toggleQueue()"
          >
            <ListMusic :size="18" />
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ListMusic, Music2, Pause, Play, SkipForward, Star } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { triggerLightHaptic } from '@/composables/useHaptics'
import { showToast } from '@/composables/useToast'
import { resolveCoverUrl } from '@/services/media-url'
import { useLibraryStore } from '@/stores/library.store'
import { usePlayerStore } from '@/stores/player.store'
import { useSettingsStore } from '@/stores/settings.store'
import { formatArtist } from '@/utils/format'

const RING_RADIUS = 23.5
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

const playerStore = usePlayerStore()
const libraryStore = useLibraryStore()
const settingsStore = useSettingsStore()
const { t } = useI18n()

const coverUrl = computed(() => resolveCoverUrl(playerStore.currentSong?.cover_path))
const isCurrentFavorite = computed(() => {
  const song = playerStore.currentSong
  if (!song) return false
  return libraryStore.isLoaded ? libraryStore.favoriteIds.has(song.id) : playerStore.isFavorite
})

const ringDashOffset = computed(() => {
  const ratio = Math.max(0, Math.min(1, playerStore.progress / 100))
  return RING_CIRCUMFERENCE * (1 - ratio)
})

const touchStartX = ref(0)
const touchStartY = ref(0)
const lockAxis = ref<'none' | 'x' | 'y'>('none')
const dragX = ref(0)
const dragY = ref(0)
const isDragging = ref(false)
let suppressClickUntil = 0

const capsuleStyle = computed(() => {
  if (dragY.value >= 0) return {}
  const lift = Math.max(-54, dragY.value * 0.65)
  const scale = 1 + Math.min(0.035, Math.abs(lift) / 1400)
  return {
    transform: `translate3d(0, ${lift}px, 0) scale(${scale})`,
  }
})

const contentDragStyle = computed(() => {
  if (dragX.value === 0) return {}
  return {
    transform: `translate3d(${dragX.value}px, 0, 0)`,
  }
})

const resetDrag = () => {
  lockAxis.value = 'none'
  dragX.value = 0
  dragY.value = 0
  isDragging.value = false
}

const onTouchStart = (e: TouchEvent) => {
  const touch = e.changedTouches[0]
  if (!touch) return
  touchStartX.value = touch.clientX
  touchStartY.value = touch.clientY
  lockAxis.value = 'none'
  dragX.value = 0
  dragY.value = 0
  isDragging.value = false
}

const onTouchMove = (e: TouchEvent) => {
  const touch = e.changedTouches[0]
  if (!touch) return
  const dx = touch.clientX - touchStartX.value
  const dy = touch.clientY - touchStartY.value

  if (lockAxis.value === 'none') {
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return
    if (dy < 0 && Math.abs(dy) > Math.abs(dx) * 1.15) {
      lockAxis.value = 'y'
    } else if (Math.abs(dx) > Math.abs(dy) * 1.2) {
      lockAxis.value = 'x'
    } else {
      return
    }
  }

  isDragging.value = true
  if (lockAxis.value === 'y') {
    e.preventDefault()
    dragY.value = Math.min(0, dy)
  } else if (lockAxis.value === 'x') {
    e.preventDefault()
    dragX.value = Math.max(-68, Math.min(68, dx * 0.45))
  }
}

const onTouchEnd = (e: TouchEvent) => {
  const touch = e.changedTouches[0]
  if (!touch) {
    resetDrag()
    return
  }
  const dx = touch.clientX - touchStartX.value
  const dy = touch.clientY - touchStartY.value
  const axis = lockAxis.value
  const hadDrag = isDragging.value

  resetDrag()

  if (hadDrag) {
    suppressClickUntil = Date.now() + 260
  }

  if (axis === 'y' && dy < -36) {
    void triggerLightHaptic()
    playerStore.openFullPlayer('artwork')
    return
  }

  if (axis === 'x' && Math.abs(dx) > 50) {
    const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl'
    const forward = isRtl ? dx > 0 : dx < 0
    if (forward && playerStore.hasNext) {
      void triggerLightHaptic()
      void playerStore.next()
    } else if (!forward && playerStore.hasPrevious) {
      void triggerLightHaptic()
      void playerStore.previous()
    }
  }
}

const onCapsuleClick = () => {
  if (Date.now() < suppressClickUntil) return
  playerStore.openFullPlayer('artwork')
}

const handleTogglePlay = () => {
  void triggerLightHaptic()
  void playerStore.togglePlay()
}

const handleToggleFavorite = async () => {
  if (!playerStore.currentSong) return
  void triggerLightHaptic()
  const nextFav = await libraryStore.toggleFavorite(playerStore.currentSong.id)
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
.mini-player {
  position: fixed;
  left: 14px;
  right: 14px;
  bottom: var(--mini-player-bottom);
  z-index: $z-mini-player;
  height: var(--mini-player-height);
  border-radius: 999px;
  overflow: hidden;
  box-shadow:
    inset 0 1px 0 var(--glass-highlight),
    0 12px 32px rgba(0, 0, 0, 0.34),
    0 0 24px rgba(var(--primary-color-rgb), 0.16);
  transition:
    transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    bottom 0.28s ease;
  touch-action: pan-y;

  &.dragging {
    transition: none;
  }
}

.mini-player.is-light {
  border-color: var(--border-color);
  box-shadow:
    inset 0 1px 0 var(--glass-highlight),
    var(--shadow-md),
    0 0 18px rgba(var(--primary-color-rgb), 0.14);

  .mini-spindle {
    border-color: var(--border-color-hover);
  }
}

.mini-aura-wash {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    115deg,
    rgba(var(--primary-color-rgb), 0.18) 0%,
    rgba(var(--accent-color-rgb), 0.08) 52%,
    transparent 100%
  );
  pointer-events: none;
}

.mini-content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 100%;
  padding-block: 5px;
  padding-inline: 8px 10px;
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.mini-player.dragging .mini-content {
  transition: none;
}

.mini-disc-wrap {
  position: relative;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.mini-progress-ring {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
  pointer-events: none;
}

.ring-track {
  fill: none;
  stroke: var(--surface-subtle);
  stroke-width: 2.5;
}

.ring-fill {
  fill: none;
  stroke-width: 2.5;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.22s linear;
}

.mini-cover {
  position: relative;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--vinyl-disc-bg);
  border: 1.5px solid var(--vinyl-ring-border);
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-muted;
  animation: disc-spin 14s linear infinite;
  animation-play-state: paused;

  &.spinning {
    animation-play-state: running;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.mini-spindle {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--bg-primary);
  border: 1.5px solid rgba(255, 255, 255, 0.48);
  box-shadow: 0 0 4px rgba(0, 0, 0, 0.45);
}

@keyframes disc-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.mini-info {
  flex: 1;
  min-width: 0;
}

.mini-title {
  font-size: $font-size-sm;
  font-weight: $font-weight-semibold;
  color: $text-primary;
}

.mini-artist {
  font-size: 11px;
  color: $text-secondary;
}

.mini-controls {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;

  .icon-btn {
    width: 34px;
    height: 34px;
  }
}

.fav-toggle {
  color: $text-muted;

  &.active {
    color: $accent-color;
  }
}

.play-toggle {
  background: var(--gradient-primary);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(var(--primary-color-rgb), 0.34);
}

.play-nudge {
  transform: translateX(1px);
}
</style>
