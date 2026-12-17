<template>
  <section
    class="orbital-hero"
    :class="{
      'is-playing': isPlaying,
      'is-light': isLight,
      'is-rtl': isRtl,
    }"
  >
    <!-- Active Song: Frameless Open Vinyl Sculpture + Floating Editorial Typography -->
    <div v-if="currentSong" class="orbital-stage">
      <div
        v-if="coverUrl"
        class="orbital-wash"
        :style="{ backgroundImage: `url('${coverUrl}')` }"
        aria-hidden="true"
      ></div>
      <div class="orbital-aura-halo" aria-hidden="true"></div>

      <div class="orbital-main-row">
        <button
          type="button"
          class="turntable-sculpture"
          :aria-label="currentSong.title"
          @click="emit('openPlayer')"
        >
          <svg class="arc-progress-ring" viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <linearGradient id="orbitalHeroRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="var(--primary-color)" />
                <stop offset="100%" stop-color="var(--accent-color)" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="55" class="ring-track" />
            <circle
              cx="60"
              cy="60"
              r="55"
              class="ring-progress"
              stroke="url(#orbitalHeroRingGrad)"
              :stroke-dasharray="ARC_CIRCUMFERENCE"
              :stroke-dashoffset="arcDashOffset"
            />
          </svg>

          <div
            class="turntable-disc"
            :class="{
              spinning: isPlaying && effectiveActive && !isLowMemoryMode && !isMainScrolling,
            }"
          >
            <div class="disc-grooves" aria-hidden="true"></div>
            <div class="disc-cover">
              <img
                v-if="coverUrl"
                :src="coverUrl"
                :alt="currentSong.title"
                decoding="async"
                width="64"
                height="64"
              />
              <Disc3 v-else :size="34" class="cover-fallback" />
            </div>
            <span class="disc-spindle" aria-hidden="true"></span>
          </div>

          <svg
            class="mini-tonearm"
            :class="{ playing: isPlaying }"
            viewBox="0 0 46 78"
            aria-hidden="true"
          >
            <circle cx="32" cy="12" r="7" class="arm-pivot" />
            <circle cx="32" cy="12" r="3" class="arm-pivot-core" />
            <path
              d="M32 12 L26 44 C25 50 22 55 15 62"
              fill="none"
              stroke="currentColor"
              stroke-width="2.4"
              stroke-linecap="round"
            />
            <rect
              x="9"
              y="58"
              width="7"
              height="11"
              rx="2"
              transform="rotate(34 12 63)"
              class="arm-headshell"
            />
          </svg>
        </button>

        <div class="orbital-editorial" @click="emit('openPlayer')">
          <div class="orbital-eyebrow">
            <span class="eyebrow-dot" :class="{ pulsing: isPlaying }"></span>
            <span>{{ $t('player.nowPlaying') }}</span>
            <span v-if="currentSong.format" class="eyebrow-fmt">
              {{ currentSong.format }}
            </span>
          </div>

          <h2 class="orbital-title">{{ currentSong.title }}</h2>
          <p class="orbital-artist truncate">{{ formatArtist(currentSong.artist, $t) }}</p>

          <div class="orbital-controls" @click.stop>
            <button
              type="button"
              class="ctrl-orb play-orb"
              :aria-label="isPlaying ? $t('player.pause') : $t('player.play')"
              @click="emit('togglePlay')"
            >
              <Pause v-if="isPlaying" :size="18" />
              <Play v-else :size="18" class="play-nudge" />
            </button>
            <div class="skip-pair" dir="ltr">
              <button
                type="button"
                class="ctrl-orb glass-orb"
                :disabled="!hasPrevious"
                :aria-label="$t('player.previous')"
                @click="emit('previous')"
              >
                <SkipBack :size="15" />
              </button>
              <button
                type="button"
                class="ctrl-orb glass-orb"
                :disabled="!hasNext"
                :aria-label="$t('player.next')"
                @click="emit('next')"
              >
                <SkipForward :size="15" />
              </button>
            </div>
            <button
              type="button"
              class="ctrl-orb glass-orb fav-orb"
              :class="{ active: isFavorite }"
              :aria-label="
                isFavorite
                  ? $t('favoriteMusic.removeFromFavorites')
                  : $t('favoriteMusic.addToFavorites')
              "
              @click="emit('toggleFavorite')"
            >
              <Star :size="15" :fill="isFavorite ? 'currentColor' : 'none'" />
            </button>
          </div>
        </div>
      </div>

      <!-- Curved Soundwave Filament -->
      <svg class="wave-filament" viewBox="0 0 360 18" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="waveFilamentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="var(--primary-color)" stop-opacity="0" />
            <stop offset="28%" stop-color="var(--primary-color)" stop-opacity="0.55" />
            <stop offset="72%" stop-color="var(--accent-color)" stop-opacity="0.55" />
            <stop offset="100%" stop-color="var(--accent-color)" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 10 Q 45 2, 90 10 T 180 10 T 270 10 T 360 10"
          fill="none"
          stroke="url(#waveFilamentGrad)"
          stroke-width="1.6"
        />
      </svg>
    </div>

    <!-- Idle State: Open Spinning Jukebox Wheel -->
    <div v-else-if="musicCount > 0" class="orbital-jukebox" @click="onJukeboxTap">
      <div class="orbital-aura-halo" aria-hidden="true"></div>

      <div class="jukebox-wheel-wrap">
        <div
          class="jukebox-orbit-ring"
          :class="{
            'burst-spin': isJukeboxBursting,
            'paused-anim': isLowMemoryMode || isMainScrolling || !effectiveActive,
          }"
          aria-hidden="true"
        >
          <span class="spark-dot dot-a"></span>
          <span class="spark-dot dot-b"></span>
        </div>
        <div
          class="jukebox-wheel"
          :class="{
            'burst-spin': isJukeboxBursting,
            'paused-anim': isLowMemoryMode || isMainScrolling || !effectiveActive,
          }"
        >
          <Disc3 :size="40" class="wheel-icon" />
        </div>
      </div>

      <div class="jukebox-editorial">
        <h2 class="jukebox-title">{{ $t('home.jukeboxTitle') }}</h2>
        <p class="jukebox-sub">
          {{ $t('home.jukeboxSub', { count: musicCount }) }}
        </p>
        <button type="button" class="btn btn-primary jukebox-cta" @click.stop="onJukeboxTap">
          <Shuffle :size="15" />
          {{ $t('home.jukeboxCta') }}
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { Disc3, Pause, Play, Shuffle, SkipBack, SkipForward, Star } from 'lucide-vue-next'
import { computed, onUnmounted, ref } from 'vue'
import { isLowMemoryMode } from '@/composables/useMemoryOptimization'
import { isMainScrolling } from '@/composables/useScrollState'
import { usePlayerStore } from '@/stores/player.store'
import type { Music } from '@/types/music'
import { formatArtist } from '@/utils/format'

const ARC_RADIUS = 55
const ARC_CIRCUMFERENCE = 2 * Math.PI * ARC_RADIUS

const playerStore = usePlayerStore()

const props = defineProps<{
  currentSong: Music | null
  coverUrl: string | null
  isPlaying: boolean
  isActive?: boolean
  progress?: number
  hasPrevious: boolean
  hasNext: boolean
  isFavorite: boolean
  musicCount: number
  isLight: boolean
  isRtl: boolean
}>()

const emit = defineEmits<{
  openPlayer: []
  togglePlay: []
  previous: []
  next: []
  toggleFavorite: []
  shuffleAll: []
}>()

const isJukeboxBursting = ref(false)
let burstTimer: ReturnType<typeof setTimeout> | null = null
const effectiveActive = computed(() => props.isActive ?? true)
let frozenProgress = props.progress !== undefined ? props.progress : playerStore.progress

const effectiveProgress = computed(() => {
  if (!effectiveActive.value) return frozenProgress
  const next = props.progress !== undefined ? props.progress : playerStore.progress
  frozenProgress = next
  return next
})

const arcDashOffset = computed(() => {
  const val = effectiveProgress.value
  const pct = Number.isFinite(val) ? Math.max(0, Math.min(100, val)) : 0
  return ARC_CIRCUMFERENCE * (1 - pct / 100)
})

const onJukeboxTap = () => {
  isJukeboxBursting.value = true
  if (burstTimer) clearTimeout(burstTimer)
  burstTimer = setTimeout(() => {
    isJukeboxBursting.value = false
    burstTimer = null
  }, 600)
  emit('shuffleAll')
}

onUnmounted(() => {
  if (burstTimer) clearTimeout(burstTimer)
})
</script>

<style lang="scss" scoped>
.orbital-hero {
  position: relative;
  padding: 6px 2px 2px;
  contain: layout style;
}

.orbital-stage,
.orbital-jukebox {
  position: relative;
}

.orbital-wash {
  position: absolute;
  inset: -24px -18px -12px;
  background-size: cover;
  background-position: center;
  filter: blur(20px) saturate(1.35);
  transform: translateZ(0);
  opacity: 0.28;
  mask-image: radial-gradient(ellipse at 32% 48%, black 12%, transparent 74%);
  -webkit-mask-image: radial-gradient(ellipse at 32% 48%, black 12%, transparent 74%);
  pointer-events: none;
}

.orbital-aura-halo {
  position: absolute;
  top: -16px;
  inset-inline-start: -14px;
  width: 164px;
  height: 164px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(var(--primary-color-rgb), 0.3) 0%,
    rgba(var(--accent-color-rgb), 0.12) 48%,
    transparent 72%
  );
  pointer-events: none;
}

.orbital-main-row {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 16px;
}

.turntable-sculpture {
  position: relative;
  width: 120px;
  height: 120px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform var(--transition-spring);

  &:active {
    transform: scale(0.95);
  }
}

.arc-progress-ring {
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

.ring-progress {
  fill: none;
  stroke-width: 2.8;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.25s linear;
}

.turntable-disc {
  position: relative;
  width: 102px;
  height: 102px;
  border-radius: 50%;
  background: var(--vinyl-disc-bg);
  border: 1.5px solid var(--vinyl-ring-border);
  box-shadow:
    0 12px 26px rgba(0, 0, 0, 0.42),
    0 0 22px rgba(var(--primary-color-rgb), 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  animation: orbital-spin 14s linear infinite;
  animation-play-state: paused;

  &.spinning {
    animation-play-state: running;
  }
}

.disc-grooves {
  position: absolute;
  inset: 4px;
  border-radius: 50%;
  background: repeating-radial-gradient(
    circle at 50% 50%,
    rgba(255, 255, 255, 0.05) 0px,
    rgba(255, 255, 255, 0.05) 1px,
    transparent 1px,
    transparent 3.5px
  );
  pointer-events: none;
}

.disc-cover {
  position: relative;
  z-index: 1;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  overflow: hidden;
  background: $gradient-card;
  border: 2px solid rgba(10, 12, 20, 0.78);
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

.disc-spindle {
  position: absolute;
  z-index: 2;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--bg-primary);
  border: 1.5px solid rgba(255, 255, 255, 0.52);
}

.mini-tonearm {
  position: absolute;
  top: -8px;
  inset-inline-end: -6px;
  width: 44px;
  height: 74px;
  color: #cbd5e1;
  transform-origin: 32px 12px;
  transform: rotate(-22deg);
  transition: transform 0.5s cubic-bezier(0.34, 1.25, 0.64, 1);
  filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.45));
  pointer-events: none;
  z-index: 3;

  &.playing {
    transform: rotate(4deg);
  }

  .arm-pivot {
    fill: rgba(15, 23, 42, 0.78);
    stroke: rgba(255, 255, 255, 0.28);
    stroke-width: 1.2;
  }

  .arm-pivot-core {
    fill: var(--primary-color);
  }

  .arm-headshell {
    fill: #e2e8f0;
    stroke: #334155;
    stroke-width: 0.8;
  }
}

.orbital-hero.is-rtl .mini-tonearm {
  transform: scaleX(-1) rotate(-22deg);

  &.playing {
    transform: scaleX(-1) rotate(4deg);
  }
}

.orbital-editorial {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.orbital-eyebrow {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: $font-weight-semibold;
  color: $primary-color;
}

.eyebrow-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--primary-color);

  &.pulsing {
    box-shadow: 0 0 10px rgba(var(--primary-color-rgb), 0.9);
  }
}

.eyebrow-fmt {
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid $border-color-light;
  color: $text-secondary;
  font-size: 9.5px;
}

.orbital-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  line-height: 1.24;
  color: $text-primary;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.orbital-artist {
  font-size: $font-size-xs;
  color: $text-secondary;
}

.orbital-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
}

.skip-pair {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.ctrl-orb {
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    transform var(--transition-spring),
    background $transition-fast,
    color $transition-fast;

  &:active:not(:disabled) {
    transform: scale(0.9);
  }

  &:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
}

.play-orb {
  width: 42px;
  height: 42px;
  background: var(--gradient-primary);
  color: #fff;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    0 6px 18px rgba(var(--primary-color-rgb), 0.42);
}

.glass-orb {
  width: 33px;
  height: 33px;
  background: var(--surface-subtle);
  border: 1px solid $border-color-light;
  color: $text-primary;
}

.fav-orb {
  color: $text-muted;

  &.active {
    color: $accent-color;
    border-color: rgba(var(--accent-color-rgb), 0.42);
    background: rgba(var(--accent-color-rgb), 0.14);
  }
}

.play-nudge {
  transform: translateX(1px);
}

.wave-filament {
  display: block;
  width: 100%;
  height: 14px;
  margin-top: 10px;
}

/* ==================== Jukebox Idle State ==================== */
.orbital-jukebox {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 6px 2px;
}

.jukebox-wheel-wrap {
  position: relative;
  width: 112px;
  height: 112px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.jukebox-orbit-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1.5px dashed rgba(var(--primary-color-rgb), 0.42);
  animation: orbital-spin 18s linear infinite;

  &.burst-spin {
    animation-duration: 1.4s;
  }

  &.paused-anim {
    animation-play-state: paused;
  }
}

.spark-dot {
  position: absolute;
  border-radius: 50%;
  background: var(--gradient-primary);

  &.dot-a {
    width: 9px;
    height: 9px;
    top: -4px;
    left: 50%;
    transform: translateX(-50%);
    box-shadow: 0 0 10px rgba(var(--primary-color-rgb), 0.8);
  }

  &.dot-b {
    width: 7px;
    height: 7px;
    bottom: 6px;
    right: 8px;
    background: var(--accent-color);
    box-shadow: 0 0 8px rgba(var(--accent-color-rgb), 0.8);
  }
}

.jukebox-wheel {
  width: 86px;
  height: 86px;
  border-radius: 50%;
  background: var(--vinyl-disc-bg);
  border: 1.5px solid rgba(var(--primary-color-rgb), 0.48);
  box-shadow:
    0 12px 28px rgba(0, 0, 0, 0.36),
    0 0 24px rgba(var(--primary-color-rgb), 0.24);
  display: flex;
  align-items: center;
  justify-content: center;
  color: $primary-color;
  animation: orbital-spin 14s linear infinite;

  &.burst-spin {
    animation-duration: 0.9s;
  }

  &.paused-anim {
    animation-play-state: paused;
  }
}

.jukebox-editorial {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
}

.jukebox-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

.jukebox-sub {
  font-size: 12px;
  color: $text-secondary;
  line-height: 1.4;
}

.jukebox-cta {
  margin-top: 4px;
  min-height: 36px;
  padding: 6px 15px;
  font-size: $font-size-xs;
}

.orbital-hero.is-light {
  .orbital-wash {
    opacity: 0.16;
  }

  .turntable-disc {
    box-shadow:
      0 10px 24px rgba(15, 23, 42, 0.18),
      0 0 18px rgba(var(--primary-color-rgb), 0.16);
  }

  .glass-orb {
    background: var(--surface-elevated);
    border-color: var(--border-color);
    box-shadow: var(--shadow-sm);
  }

  .mini-tonearm {
    color: #475569;
  }
}

@keyframes orbital-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .turntable-disc,
  .jukebox-orbit-ring,
  .jukebox-wheel {
    animation: none !important;
  }
}
</style>
