<template>
  <div
    class="cassette-stage"
    :class="{
      'is-playing': isPlaying,
      'is-light': isLight,
    }"
  >
    <div class="cassette-glow" aria-hidden="true"></div>

    <div class="cassette-shell">
      <span class="screw screw-tl" aria-hidden="true"></span>
      <span class="screw screw-tr" aria-hidden="true"></span>
      <span class="screw screw-bl" aria-hidden="true"></span>
      <span class="screw screw-br" aria-hidden="true"></span>

      <!-- Upper Matte Frosted Label -->
      <div class="cassette-label">
        <div class="label-accent-stripe" aria-hidden="true"></div>
        <div class="label-body">
          <div class="label-cover">
            <img v-if="coverUrl" :src="coverUrl" :alt="title" />
            <Disc3 v-else :size="18" class="cover-fallback" />
          </div>
          <div class="label-text">
            <div class="label-title truncate">{{ title }}</div>
            <div class="label-artist truncate">{{ artist }}</div>
          </div>
          <div class="label-badges">
            <span class="side-badge">{{ $t('player.cassetteSideA') }}</span>
            <span v-if="format" class="fmt-badge">{{ format }}</span>
          </div>
        </div>
      </div>

      <!-- Central Smoked Transparent Tape Window -->
      <div class="cassette-window">
        <div class="tape-ribbon" aria-hidden="true"></div>

        <!-- Supply Spool (Left) -->
        <div class="spool-slot">
          <div
            class="tape-spool"
            :style="{ transform: `scale(${leftSpoolScale})` }"
            aria-hidden="true"
          ></div>
          <svg
            class="reel-hub"
            :class="{ spinning: isPlaying && !isLowMemoryMode }"
            viewBox="0 0 40 40"
            aria-hidden="true"
          >
            <circle cx="20" cy="20" r="17" class="hub-ring" />
            <circle cx="20" cy="20" r="7" class="hub-core" />
            <g class="hub-teeth">
              <rect x="18.5" y="4" width="3" height="6" rx="1" />
              <rect x="18.5" y="4" width="3" height="6" rx="1" transform="rotate(60 20 20)" />
              <rect x="18.5" y="4" width="3" height="6" rx="1" transform="rotate(120 20 20)" />
              <rect x="18.5" y="4" width="3" height="6" rx="1" transform="rotate(180 20 20)" />
              <rect x="18.5" y="4" width="3" height="6" rx="1" transform="rotate(240 20 20)" />
              <rect x="18.5" y="4" width="3" height="6" rx="1" transform="rotate(300 20 20)" />
            </g>
          </svg>
        </div>

        <div class="window-center-scale" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span>
        </div>

        <!-- Take-up Spool (Right) -->
        <div class="spool-slot">
          <div
            class="tape-spool"
            :style="{ transform: `scale(${rightSpoolScale})` }"
            aria-hidden="true"
          ></div>
          <svg
            class="reel-hub"
            :class="{ spinning: isPlaying && !isLowMemoryMode }"
            viewBox="0 0 40 40"
            aria-hidden="true"
          >
            <circle cx="20" cy="20" r="17" class="hub-ring" />
            <circle cx="20" cy="20" r="7" class="hub-core" />
            <g class="hub-teeth">
              <rect x="18.5" y="4" width="3" height="6" rx="1" />
              <rect x="18.5" y="4" width="3" height="6" rx="1" transform="rotate(60 20 20)" />
              <rect x="18.5" y="4" width="3" height="6" rx="1" transform="rotate(120 20 20)" />
              <rect x="18.5" y="4" width="3" height="6" rx="1" transform="rotate(180 20 20)" />
              <rect x="18.5" y="4" width="3" height="6" rx="1" transform="rotate(240 20 20)" />
              <rect x="18.5" y="4" width="3" height="6" rx="1" transform="rotate(300 20 20)" />
            </g>
          </svg>
        </div>

        <div class="window-glass-sheen" aria-hidden="true"></div>
      </div>

      <!-- Bottom Trapezoidal Tape-Head Bridge -->
      <div class="cassette-bridge" aria-hidden="true">
        <span class="bridge-pin"></span>
        <span class="bridge-capstan"></span>
        <span class="bridge-head-slot"></span>
        <span class="bridge-capstan"></span>
        <span class="bridge-pin"></span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Disc3 } from 'lucide-vue-next'
import { computed } from 'vue'
import { isLowMemoryMode } from '@/composables/useMemoryOptimization'

const props = defineProps<{
  coverUrl: string | null
  title: string
  artist: string
  format?: string | null
  duration: number
  progress: number
  isPlaying: boolean
  isLight?: boolean
}>()

const clampedProgressRatio = computed(() => {
  const val = Number.isFinite(props.progress) ? props.progress : 0
  return Math.max(0, Math.min(100, val)) / 100
})

const leftSpoolScale = computed(() => (1 - clampedProgressRatio.value * 0.36).toFixed(3))
const rightSpoolScale = computed(() => (0.64 + clampedProgressRatio.value * 0.36).toFixed(3))
</script>

<style lang="scss" scoped>
.cassette-stage {
  position: relative;
  width: min(82vw, 312px);
  aspect-ratio: 1.56 / 1;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}

.cassette-glow {
  position: absolute;
  inset: -14px;
  border-radius: 32px;
  background: radial-gradient(
    ellipse at 50% 54%,
    rgba(var(--primary-color-rgb), 0.32) 0%,
    rgba(var(--accent-color-rgb), 0.16) 52%,
    transparent 76%
  );
  filter: blur(18px);
  transform: scale(calc(1 + var(--audio-energy, 0) * 0.08));
  transition: transform 0.1s linear;
  pointer-events: none;
}

.cassette-shell {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 13px 14px 10px;
  border-radius: 18px 18px 14px 14px;
  background:
    var(--glass-sheen),
    linear-gradient(155deg, rgba(28, 32, 46, 0.86), rgba(14, 17, 26, 0.94));
  backdrop-filter: blur(20px) saturate(1.3);
  -webkit-backdrop-filter: blur(20px) saturate(1.3);
  border: 1.5px solid rgba(255, 255, 255, 0.18);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.22),
    inset 0 -3px 10px rgba(0, 0, 0, 0.38),
    0 20px 44px rgba(0, 0, 0, 0.48);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
}

.screw {
  position: absolute;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #e2e8f0, #475569);
  box-shadow: inset 0 1px 1px rgba(0, 0, 0, 0.5);

  &.screw-tl {
    top: 6px;
    left: 6px;
  }
  &.screw-tr {
    top: 6px;
    right: 6px;
  }
  &.screw-bl {
    bottom: 6px;
    left: 6px;
  }
  &.screw-br {
    bottom: 6px;
    right: 6px;
  }
}

.cassette-label {
  position: relative;
  border-radius: 10px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.label-accent-stripe {
  height: 4px;
  width: 100%;
  background: var(--gradient-primary);
}

.label-body {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 7px 10px;
}

.label-cover {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  overflow: hidden;
  background: $gradient-card;
  border: 1px solid rgba(255, 255, 255, 0.18);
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

.label-text {
  flex: 1;
  min-width: 0;
  text-align: start;
}

.label-title {
  font-size: 12.5px;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

.label-artist {
  font-size: 10.5px;
  color: $text-secondary;
  margin-top: 1px;
}

.label-badges {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 3px;
  flex-shrink: 0;
}

.side-badge {
  font-size: 9px;
  font-weight: $font-weight-bold;
  letter-spacing: 0.06em;
  padding: 2px 6px;
  border-radius: 999px;
  background: var(--gradient-primary);
  color: #fff;
}

.fmt-badge {
  font-size: 8.5px;
  font-weight: $font-weight-semibold;
  color: $text-secondary;
}

.cassette-window {
  position: relative;
  flex: 1;
  min-height: 62px;
  border-radius: 14px;
  background: rgba(8, 10, 16, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: inset 0 4px 14px rgba(0, 0, 0, 0.65);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 22px;
}

.tape-ribbon {
  position: absolute;
  left: 36px;
  right: 36px;
  top: 50%;
  height: 2px;
  transform: translateY(-50%);
  background: linear-gradient(
    90deg,
    rgba(var(--primary-color-rgb), 0.36),
    rgba(255, 255, 255, 0.12),
    rgba(var(--accent-color-rgb), 0.36)
  );
  pointer-events: none;
}

.spool-slot {
  position: relative;
  width: 52px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tape-spool {
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    transparent 34%,
    rgba(18, 16, 24, 0.94) 36%,
    rgba(38, 32, 44, 0.92) 72%,
    rgba(var(--primary-color-rgb), 0.38) 95%,
    transparent 100%
  );
  border: 1px solid rgba(255, 255, 255, 0.12);
  transition: transform 0.28s linear;
}

.reel-hub {
  position: relative;
  z-index: 1;
  width: 34px;
  height: 34px;
  animation: reel-spin 4.2s linear infinite;
  animation-play-state: paused;

  &.spinning {
    animation-play-state: running;
  }

  .hub-ring {
    fill: rgba(248, 250, 252, 0.92);
    stroke: rgba(var(--primary-color-rgb), 0.45);
    stroke-width: 1.5;
  }

  .hub-core {
    fill: #0f172a;
  }

  .hub-teeth rect {
    fill: #1e293b;
  }
}

.window-center-scale {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 5px;

  span {
    width: 1.5px;
    height: 8px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.25);

    &:nth-child(3) {
      height: 13px;
      background: rgba(var(--primary-color-rgb), 0.72);
    }
  }
}

.window-glass-sheen {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    118deg,
    rgba(255, 255, 255, 0.14) 0%,
    transparent 42%,
    rgba(255, 255, 255, 0.05) 100%
  );
  pointer-events: none;
}

.cassette-bridge {
  position: relative;
  width: 66%;
  height: 20px;
  margin: 0 auto;
  border-radius: 8px 8px 3px 3px;
  background: rgba(0, 0, 0, 0.34);
  border: 1px solid rgba(255, 255, 255, 0.12);
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  padding: 0 10px;
}

.bridge-pin {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.32);
}

.bridge-capstan {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #090b10;
  border: 1px solid rgba(255, 255, 255, 0.22);
}

.bridge-head-slot {
  width: 18px;
  height: 6px;
  border-radius: 2px;
  background: rgba(var(--primary-color-rgb), 0.35);
}

.cassette-stage.is-light {
  .cassette-shell {
    background:
      var(--glass-sheen),
      linear-gradient(155deg, rgba(255, 255, 255, 0.88), rgba(232, 238, 248, 0.92));
    border-color: rgba(15, 23, 42, 0.16);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.95),
      inset 0 -3px 8px rgba(15, 23, 42, 0.08),
      0 18px 38px rgba(15, 23, 42, 0.16);
  }

  .cassette-label {
    background: rgba(255, 255, 255, 0.72);
    border-color: rgba(15, 23, 42, 0.1);
  }

  .cassette-window {
    background: rgba(18, 24, 38, 0.84);
    border-color: rgba(15, 23, 42, 0.22);
  }

  .cassette-bridge {
    background: rgba(15, 23, 42, 0.1);
    border-color: rgba(15, 23, 42, 0.14);
  }

  .bridge-pin {
    background: rgba(15, 23, 42, 0.32);
  }
}

@keyframes reel-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .reel-hub {
    animation: none !important;
  }
}
</style>
