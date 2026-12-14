<template>
  <div
    class="liquid-orb-stage"
    :class="{
      'is-playing': isPlaying,
      'is-paused-anim': !isPlaying || isLowMemoryMode,
      'is-light': isLight,
    }"
  >
    <div class="liquid-aura-outer" aria-hidden="true"></div>

    <div class="liquid-orbit-ring" aria-hidden="true">
      <span class="dew-satellite sat-a"></span>
      <span class="dew-satellite sat-b"></span>
    </div>

    <div class="liquid-blob-shell">
      <img v-if="coverUrl" :src="coverUrl" :alt="title" />
      <div v-else class="cover-placeholder">
        <Disc3 :size="80" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Disc3 } from 'lucide-vue-next'
import { isLowMemoryMode } from '@/composables/useMemoryOptimization'

defineProps<{
  coverUrl: string | null
  title: string
  isPlaying: boolean
  isLight?: boolean
}>()
</script>

<style lang="scss" scoped>
.liquid-orb-stage {
  position: relative;
  width: min(66vw, 260px);
  height: min(66vw, 260px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}

.liquid-aura-outer {
  position: absolute;
  inset: -20px;
  border-radius: 50%;
  background: radial-gradient(
    circle at 42% 40%,
    rgba(var(--primary-color-rgb), 0.34) 0%,
    rgba(var(--accent-color-rgb), 0.2) 48%,
    transparent 74%
  );
  filter: blur(18px);
  transform: scale(calc(1 + var(--audio-energy, 0) * 0.16));
  transition: transform 0.1s linear;
  animation: aura-spin 18s linear infinite;
  pointer-events: none;
}

.liquid-orbit-ring {
  position: absolute;
  inset: -14px;
  border-radius: 50%;
  border: 1px dashed rgba(var(--primary-color-rgb), 0.32);
  transform: rotate(-18deg) scaleY(0.46);
  pointer-events: none;
  animation: orbit-sway 14s linear infinite;
}

.dew-satellite {
  position: absolute;
  border-radius: 50%;
  background: var(--gradient-primary);
  box-shadow: 0 0 12px rgba(var(--primary-color-rgb), 0.72);

  &.sat-a {
    width: 11px;
    height: 11px;
    top: -5px;
    left: 26%;
  }

  &.sat-b {
    width: 8px;
    height: 8px;
    bottom: -4px;
    right: 22%;
    background: var(--accent-color);
    box-shadow: 0 0 10px rgba(var(--accent-color-rgb), 0.72);
  }
}

.liquid-blob-shell {
  position: relative;
  width: 90%;
  height: 90%;
  border-radius: 62% 38% 48% 52% / 44% 58% 42% 56%;
  overflow: hidden;
  background: $gradient-card;
  border: 1.5px solid rgba(var(--primary-color-rgb), 0.38);
  box-shadow:
    0 18px 46px rgba(0, 0, 0, 0.42),
    0 0 32px rgba(var(--primary-color-rgb), 0.28);
  transform: scale(calc(1 + var(--audio-energy, 0) * 0.085));
  transition:
    transform 0.1s linear,
    box-shadow 0.35s ease;
  animation: liquid-blob-morph 9.5s ease-in-out infinite;
  will-change: border-radius, transform;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: linear-gradient(
      140deg,
      rgba(255, 255, 255, 0.24) 0%,
      rgba(255, 255, 255, 0.04) 36%,
      transparent 62%
    );
    box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.34);
    pointer-events: none;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
}

.liquid-orb-stage.is-playing .liquid-blob-shell {
  box-shadow:
    0 20px 50px rgba(0, 0, 0, 0.48),
    $shadow-glow-strong;
}

.liquid-orb-stage.is-paused-anim {
  .liquid-aura-outer,
  .liquid-orbit-ring,
  .liquid-blob-shell {
    animation-play-state: paused;
  }
}

.liquid-orb-stage.is-light {
  .liquid-aura-outer {
    opacity: 0.68;
  }

  .liquid-blob-shell {
    border-color: rgba(var(--primary-color-rgb), 0.42);
    box-shadow:
      0 18px 40px rgba(15, 23, 42, 0.18),
      0 0 28px rgba(var(--primary-color-rgb), 0.24);
  }
}

.cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-muted;
}

@keyframes liquid-blob-morph {
  0%,
  100% {
    border-radius: 62% 38% 48% 52% / 44% 58% 42% 56%;
  }
  25% {
    border-radius: 44% 56% 62% 38% / 58% 42% 56% 44%;
  }
  50% {
    border-radius: 52% 48% 36% 64% / 40% 60% 48% 52%;
  }
  75% {
    border-radius: 38% 62% 54% 46% / 54% 38% 62% 46%;
  }
}

@keyframes orbit-sway {
  0% {
    transform: rotate(-18deg) scaleY(0.46) rotateZ(0deg);
  }
  100% {
    transform: rotate(-18deg) scaleY(0.46) rotateZ(360deg);
  }
}

@keyframes aura-spin {
  from {
    rotate: 0deg;
  }
  to {
    rotate: 360deg;
  }
}

@media (prefers-reduced-motion: reduce) {
  .liquid-aura-outer,
  .liquid-orbit-ring,
  .liquid-blob-shell {
    animation: none !important;
  }
}
</style>
