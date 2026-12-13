<template>
  <transition name="fade">
    <div
      v-if="playerStore.currentSong && !playerStore.showFullPlayer"
      class="mini-player glass-elevated"
      @click="playerStore.openFullPlayer('artwork')"
      @touchstart.passive="onTouchStart"
      @touchend.passive="onTouchEnd"
    >
      <div class="mini-progress-track">
        <div class="mini-progress-fill" :style="{ width: `${playerStore.progress}%` }"></div>
      </div>

      <div class="mini-content">
        <div class="mini-cover" :class="{ spinning: playerStore.isPlaying }">
          <img
            v-if="coverUrl"
            :src="coverUrl"
            :alt="playerStore.currentSong.title"
          />
          <Music2 v-else :size="20" />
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
            <Star :size="18" :fill="isCurrentFavorite ? 'currentColor' : 'none'" />
          </button>
          <button
            type="button"
            class="icon-btn play-toggle"
            :aria-label="playerStore.isPlaying ? $t('player.pause') : $t('player.play')"
            @click="handleTogglePlay"
          >
            <Pause v-if="playerStore.isPlaying" :size="20" />
            <Play v-else :size="20" />
          </button>
          <button
            type="button"
            class="icon-btn"
            :disabled="!playerStore.hasNext"
            :aria-label="$t('player.next')"
            @click="playerStore.next()"
          >
            <SkipForward :size="19" />
          </button>
          <button
            type="button"
            class="icon-btn"
            :aria-label="$t('player.playQueue')"
            @click="playerStore.toggleQueue()"
          >
            <ListMusic :size="19" />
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
import { formatArtist } from '@/utils/format'

const playerStore = usePlayerStore()
const libraryStore = useLibraryStore()
const { t } = useI18n()
const coverUrl = computed(() => resolveCoverUrl(playerStore.currentSong?.cover_path))
const isCurrentFavorite = computed(() => {
  const song = playerStore.currentSong
  if (!song) return false
  return libraryStore.isLoaded ? libraryStore.favoriteIds.has(song.id) : playerStore.isFavorite
})

const touchStartX = ref(0)
const touchStartY = ref(0)

const onTouchStart = (e: TouchEvent) => {
  const touch = e.changedTouches[0]
  if (!touch) return
  touchStartX.value = touch.clientX
  touchStartY.value = touch.clientY
}

const onTouchEnd = (e: TouchEvent) => {
  const touch = e.changedTouches[0]
  if (!touch) return
  const dx = touch.clientX - touchStartX.value
  const dy = touch.clientY - touchStartY.value
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    if (dx < 0 && playerStore.hasNext) {
      void triggerLightHaptic()
      void playerStore.next()
    } else if (dx > 0 && playerStore.hasPrevious) {
      void triggerLightHaptic()
      void playerStore.previous()
    }
  }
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
  left: 10px;
  right: 10px;
  bottom: calc(var(--bottom-nav-height) + var(--safe-bottom) + 8px);
  z-index: $z-mini-player;
  height: var(--mini-player-height);
  border-radius: 18px;
  overflow: hidden;
  box-shadow: $shadow-md;
}

.mini-progress-track {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2.5px;
  background: var(--surface-subtle);
}

.mini-progress-fill {
  height: 100%;
  background: $gradient-primary;
  transition: width 0.2s linear;
}

.mini-content {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 100%;
  padding-block: 6px;
  padding-inline: 10px 8px;
}

.mini-cover {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  overflow: hidden;
  background: $gradient-card;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-muted;
  flex-shrink: 0;
  animation: disc-spin 16s linear infinite;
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
  background: rgba(var(--primary-color-rgb), 0.16);
  color: $primary-color;
}
</style>
