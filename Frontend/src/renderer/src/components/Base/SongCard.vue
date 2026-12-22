<template>
  <div
    class="song-card"
    :class="{
      playing: isCurrentSong,
      selected
    }"
    :style="tiltStyle"
    @click="handlePlay"
    @mousemove="onMouseMove"
    @mouseleave="onMouseLeave"
    @contextmenu.prevent="showContextMenu"
  >
    <!-- 封面与黑胶侧露工艺区 -->
    <div class="card-stage" dir="ltr">
      <div class="vinyl-peek" :class="{ spinning: isCurrentSong && playerStore.isPlaying }" aria-hidden="true">
        <span class="vinyl-peek-ring"></span>
        <span class="vinyl-peek-center"></span>
      </div>

      <div class="card-cover">
        <img
          v-if="coverUrl"
          :src="coverUrl"
          alt=""
          loading="lazy"
          decoding="async"
        />
        <div v-else class="cover-placeholder">
          <el-icon><Headset /></el-icon>
        </div>

        <div class="card-glare"></div>

        <!-- 正在播放脉冲指示器 -->
        <div v-if="isCurrentSong" class="now-playing-badge">
          <div class="eq-bars" :class="{ active: playerStore.isPlaying }">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>

        <!-- 收藏徽标 -->
        <div v-if="song.is_favorite" class="favorite-badge">
          <el-icon><StarFilled /></el-icon>
        </div>

        <!-- 悬停快捷操作浮层 -->
        <div class="cover-overlay">
          <div v-if="showQuickActions" class="quick-top-actions">
            <button
              type="button"
              class="quick-pill-btn"
              v-tooltip="$t('player.playNext')"
              :aria-label="$t('player.playNext')"
              @click.stop="emit('playNext', song)"
            >
              <el-icon><Plus /></el-icon>
            </button>
            <button
              type="button"
              class="quick-pill-btn"
              :class="{ active: song.is_favorite }"
              @click.stop="emit('toggleFavorite', song)"
            >
              <el-icon>
                <StarFilled v-if="song.is_favorite" />
                <Star v-else />
              </el-icon>
            </button>
          </div>

          <div class="play-btn">
            <el-icon><VideoPlay /></el-icon>
          </div>
        </div>
      </div>
    </div>

    <!-- 曲目信息 -->
    <div class="card-info">
      <div class="card-title truncate" dir="auto" v-tooltip="formatTrackTitle(song.title)">
        {{ formatTrackTitle(song.title) }}
      </div>
      <div class="card-artist truncate" dir="auto" v-tooltip="formatArtist(song.artist)">
        {{ formatArtist(song.artist) }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useCardTilt } from '@/hooks/useCardTilt'
import { usePlayerStore } from '@/store/player.store'
import type { Music } from '@/types/music'
import { formatArtist, formatTrackTitle } from '@/utils/format'
import { getLocalImageUrl } from '@/utils/media-url'
import { Headset, Plus, Star, StarFilled, VideoPlay } from '@element-plus/icons-vue'
import { computed } from 'vue'

interface Props {
  song: Music
  showQuickActions?: boolean
  selected?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showQuickActions: true,
  selected: false
})

const emit = defineEmits<{
  play: [song: Music]
  playNext: [song: Music]
  toggleFavorite: [song: Music]
  contextmenu: [event: MouseEvent, song: Music]
}>()

const playerStore = usePlayerStore()
const { tiltStyle, onMouseMove, onMouseLeave } = useCardTilt(6)

const isCurrentSong = computed(() => playerStore.currentSong?.id === props.song.id)
const coverUrl = computed(() => getLocalImageUrl(props.song.cover_path))

const handlePlay = () => {
  emit('play', props.song)
}

const showContextMenu = (event: MouseEvent) => {
  emit('contextmenu', event, props.song)
}
</script>

<style lang="scss" scoped>
.song-card {
  display: flex;
  flex-direction: column;
  padding: 10px;
  border-radius: var(--surface-radius);
  background: rgba(var(--bg-secondary-rgb), 0.24);
  border: 1px solid transparent;
  cursor: pointer;
  transition:
    transform 0.22s ease,
    background 0.22s ease,
    border-color 0.22s ease,
    box-shadow 0.22s ease;

  &:hover {
    background: var(--surface-bg);
    border-color: var(--surface-border);
    box-shadow: var(--surface-shadow);

    .vinyl-peek {
      transform: translateX(16%) rotate(28deg);
      opacity: 0.96;
    }

    .cover-overlay {
      opacity: 1;
    }
  }

  &.playing {
    background: $gradient-card;
    border-color: rgba(var(--primary-color-rgb), 0.35);

    .card-title {
      color: $primary-color;
    }
  }

  &.selected {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px rgba(var(--primary-color-rgb), 0.3);
  }
}

.card-stage {
  position: relative;
  margin-bottom: 10px;
  padding-right: 10px;
}

.vinyl-peek {
  position: absolute;
  top: 6%;
  right: 4px;
  width: 88%;
  height: 88%;
  border-radius: 50%;
  background: radial-gradient(circle, #2a2b35 0%, #101118 65%, #07070c 100%);
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.72;
  transform: translateX(0) rotate(0deg);
  transition:
    transform 0.38s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.28s ease;
  pointer-events: none;

  &.spinning {
    opacity: 0.95;
    transform: translateX(14%);
    animation: vinyl-spin 12s linear infinite;
  }

  .vinyl-peek-ring {
    width: 68%;
    height: 68%;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .vinyl-peek-center {
    position: absolute;
    width: 24%;
    height: 24%;
    border-radius: 50%;
    background: $gradient-primary;
  }
}

.card-cover {
  position: relative;
  z-index: 1;
  aspect-ratio: 1;
  border-radius: calc(var(--surface-radius) - 4px);
  overflow: hidden;
  box-shadow: 0 10px 24px -10px rgba(0, 0, 0, 0.55);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .cover-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $gradient-card;
    color: $text-muted;
    font-size: 38px;
  }

  .card-glare {
    position: absolute;
    inset: 0;
    background: radial-gradient(
      circle at var(--glare-x, 50%) var(--glare-y, 50%),
      rgba(255, 255, 255, 0.2) 0%,
      transparent 55%
    );
    opacity: var(--tilt-hover, 0);
    transition: opacity 0.2s ease;
    pointer-events: none;
  }
}

.now-playing-badge {
  position: absolute;
  bottom: 8px;
  left: 8px;
  padding: 5px 7px;
  border-radius: 9999px;
  background: rgba(10, 12, 22, 0.72);
  backdrop-filter: blur(8px);

  .eq-bars {
    display: flex;
    align-items: flex-end;
    gap: 2px;
    height: 11px;

    span {
      width: 2.5px;
      height: 5px;
      border-radius: 2px;
      background: var(--primary-color);
    }

    &.active span {
      animation: eq-bounce 0.75s ease-in-out infinite;

      &:nth-child(2) {
        animation-delay: 0.2s;
      }

      &:nth-child(3) {
        animation-delay: 0.4s;
      }
    }
  }
}

@keyframes eq-bounce {
  0%,
  100% {
    height: 4px;
  }
  50% {
    height: 11px;
  }
}

.favorite-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(10, 12, 22, 0.6);
  backdrop-filter: blur(8px);
  border-radius: 50%;
  color: #facc15;
  font-size: 13px;
  transition: opacity 0.18s ease;

  .song-card:hover & {
    opacity: 0;
  }
}

.cover-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.36) 0%, rgba(0, 0, 0, 0.56) 100%);
  opacity: 0;
  transition: opacity 0.2s ease;

  .quick-top-actions {
    position: absolute;
    top: 8px;
    left: 8px;
    right: 8px;
    display: flex;
    justify-content: space-between;
  }

  .quick-pill-btn {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.22);
    background: rgba(12, 14, 24, 0.65);
    backdrop-filter: blur(8px);
    color: #ffffff;
    font-size: 13px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.18s ease;

    &:hover {
      background: rgba(var(--primary-color-rgb), 0.85);
      border-color: transparent;
      transform: scale(1.1);
    }

    &.active {
      color: #facc15;
    }
  }

  .play-btn {
    width: 46px;
    height: 46px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $gradient-primary;
    border-radius: 50%;
    color: #ffffff;
    font-size: 22px;
    box-shadow: var(--shadow-glow);
    transition: transform 0.2s ease;

    &:hover {
      transform: scale(1.1);
    }
  }
}

.card-info {
  padding: 0 4px;
}

.card-title {
  font-size: $font-size-base;
  font-weight: $font-weight-semibold;
  color: $text-primary;
  margin-bottom: 3px;
}

.card-artist {
  font-size: $font-size-xs;
  color: $text-muted;
}
</style>
