<template>
  <div
    class="ambient-aura-bg"
    :class="[
      `style-${settingsStore.ambientStyle}`,
      {
        embedded,
        'is-light': settingsStore.theme === 'light',
        'is-playing': playerStore.isPlaying,
        'is-paused-memory': isLowMemoryMode
      }
    ]"
    aria-hidden="true"
  >
    <div class="aura-layer">
      <div class="aura-orb orb-primary"></div>
      <div class="aura-orb orb-secondary"></div>
      <div class="aura-orb orb-highlight"></div>
      <div class="aura-orb aura-ribbon"></div>
    </div>
    <div class="aura-vignette"></div>
  </div>
</template>

<script setup lang="ts">
import { isLowMemoryMode } from '@/hooks/useMemoryOptimization'
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'

withDefaults(
  defineProps<{
    embedded?: boolean
  }>(),
  {
    embedded: false
  }
)

const playerStore = usePlayerStore()
const settingsStore = useSettingsStore()
</script>

<style lang="scss" scoped>
.ambient-aura-bg {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 0;

  &.embedded {
    position: absolute;
  }

  &.is-paused-memory {
    .aura-orb {
      animation-play-state: paused !important;
    }
  }
}

.aura-layer {
  position: absolute;
  inset: -12%;
  opacity: clamp(0.14, calc(0.1 + var(--ambient-intensity, 0.75) * 0.9), 1);
  filter: saturate(calc(0.75 + var(--ambient-intensity, 0.75) * 0.55));
  transition: opacity 0.35s ease, filter 0.35s ease;
}

.aura-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(88px);
  will-change: transform, opacity;
  transition:
    background 0.8s ease,
    opacity 0.55s ease,
    border-radius 0.55s ease,
    width 0.55s ease,
    height 0.55s ease;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  animation-direction: alternate;
}

.orb-primary {
  width: 54vw;
  height: 54vw;
  max-width: 700px;
  max-height: 700px;
  top: -14%;
  left: -8%;
  background: radial-gradient(
    circle at 35% 35%,
    rgba(var(--primary-color-rgb), 0.46) 0%,
    rgba(var(--primary-color-rgb), 0.16) 54%,
    transparent 76%
  );
  animation: aura-drift-primary 22s ease-in-out infinite alternate;
}

.orb-secondary {
  width: 50vw;
  height: 50vw;
  max-width: 640px;
  max-height: 640px;
  right: -10%;
  bottom: -14%;
  background: radial-gradient(
    circle at 65% 65%,
    rgba(var(--accent-color-rgb), 0.4) 0%,
    rgba(var(--accent-color-rgb), 0.14) 54%,
    transparent 76%
  );
  animation: aura-drift-secondary 26s ease-in-out infinite alternate;
}

.orb-highlight {
  width: 40vw;
  height: 40vw;
  max-width: 500px;
  max-height: 500px;
  left: 34%;
  top: 26%;
  background: radial-gradient(
    circle,
    rgba(var(--primary-color-rgb), 0.24) 0%,
    rgba(var(--accent-color-rgb), 0.16) 46%,
    transparent 74%
  );
  animation: aura-drift-highlight 19s ease-in-out infinite alternate;
}

.aura-ribbon {
  width: 78vw;
  height: 28vw;
  max-width: 960px;
  max-height: 360px;
  left: 12%;
  top: 32%;
  border-radius: 44% 56% 52% 48%;
  filter: blur(94px);
  background: linear-gradient(
    115deg,
    rgba(var(--primary-color-rgb), 0.28) 0%,
    rgba(var(--accent-color-rgb), 0.24) 55%,
    rgba(var(--primary-color-rgb), 0.12) 100%
  );
  animation: aura-ribbon-sweep 24s ease-in-out infinite alternate;
}

// ==================== 1. Aurora (极光漫流) ====================
.ambient-aura-bg.style-aurora {
  .aura-ribbon {
    opacity: 0.9;
  }
}

// ==================== 2. Mesh (流体弥散) ====================
.ambient-aura-bg.style-mesh {
  .orb-primary {
    width: 62vw;
    height: 62vw;
    top: -18%;
    left: -14%;
    filter: blur(112px);
  }

  .orb-secondary {
    width: 60vw;
    height: 60vw;
    right: -14%;
    bottom: -18%;
    filter: blur(112px);
  }

  .orb-highlight {
    width: 52vw;
    height: 52vw;
    left: 44%;
    top: -10%;
    filter: blur(118px);
    background: radial-gradient(
      circle,
      rgba(var(--accent-color-rgb), 0.28) 0%,
      rgba(var(--primary-color-rgb), 0.14) 52%,
      transparent 76%
    );
  }

  .aura-ribbon {
    width: 48vw;
    height: 48vw;
    left: -6%;
    top: 48%;
    border-radius: 50%;
    filter: blur(116px);
    background: radial-gradient(
      circle,
      rgba(var(--primary-color-rgb), 0.26) 0%,
      rgba(var(--accent-color-rgb), 0.16) 54%,
      transparent 76%
    );
  }
}

// ==================== 3. Pulse (律动光环) ====================
.ambient-aura-bg.style-pulse {
  .orb-primary {
    width: 46vw;
    height: 46vw;
    left: 50%;
    top: 50%;
    max-width: 620px;
    max-height: 620px;
    transform: translate(-50%, -50%);
    animation: aura-pulse-core 8.5s ease-in-out infinite alternate;
    background: radial-gradient(
      circle,
      rgba(var(--primary-color-rgb), 0.36) 0%,
      rgba(var(--accent-color-rgb), 0.2) 48%,
      transparent 74%
    );
  }

  .orb-secondary {
    width: 66vw;
    height: 66vw;
    left: 50%;
    top: 50%;
    right: auto;
    bottom: auto;
    max-width: 860px;
    max-height: 860px;
    border-radius: 50%;
    filter: blur(76px);
    background: radial-gradient(
      circle,
      transparent 42%,
      rgba(var(--primary-color-rgb), 0.24) 58%,
      rgba(var(--accent-color-rgb), 0.2) 68%,
      transparent 78%
    );
    animation: aura-pulse-ring 11s ease-in-out infinite alternate;
  }

  .orb-highlight {
    width: 28vw;
    height: 28vw;
    left: 50%;
    top: 46%;
    animation: aura-pulse-core 6.2s ease-in-out infinite alternate-reverse;
  }

  .aura-ribbon {
    opacity: 0;
  }
}

// ==================== 4. Spotlight (舞台聚光) ====================
.ambient-aura-bg.style-spotlight {
  .orb-primary {
    width: 68vw;
    height: 42vw;
    max-width: 860px;
    max-height: 520px;
    top: -18%;
    left: -12%;
    border-radius: 50%;
    filter: blur(80px);
    background: radial-gradient(
      ellipse at 30% 25%,
      rgba(var(--primary-color-rgb), 0.54) 0%,
      rgba(var(--primary-color-rgb), 0.2) 48%,
      transparent 74%
    );
    animation: aura-spotlight-left 18s ease-in-out infinite alternate;
  }

  .orb-secondary {
    width: 62vw;
    height: 40vw;
    max-width: 780px;
    max-height: 500px;
    right: -12%;
    bottom: -14%;
    border-radius: 50%;
    filter: blur(84px);
    background: radial-gradient(
      ellipse at 70% 75%,
      rgba(var(--accent-color-rgb), 0.46) 0%,
      rgba(var(--accent-color-rgb), 0.16) 48%,
      transparent 74%
    );
    animation: aura-spotlight-right 21s ease-in-out infinite alternate;
  }

  .orb-highlight {
    width: 44vw;
    height: 44vw;
    left: 28%;
    top: -22%;
    filter: blur(92px);
    background: radial-gradient(
      circle,
      rgba(var(--primary-color-rgb), 0.34) 0%,
      transparent 72%
    );
  }

  .aura-ribbon {
    opacity: 0.35;
    transform: rotate(-18deg);
  }
}

.ambient-aura-bg.is-playing {
  .orb-primary {
    animation-duration: 14s;
  }

  .orb-secondary {
    animation-duration: 16s;
  }

  .orb-highlight {
    animation-duration: 12s;
  }

  &.style-pulse {
    .orb-primary {
      animation-duration: 5.2s;
    }
    .orb-secondary {
      animation-duration: 6.8s;
    }
  }
}

.aura-vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse at 50% 45%,
    transparent 35%,
    rgba(var(--bg-primary-rgb), 0.52) 100%
  );
}

.ambient-aura-bg.is-light {
  .orb-primary {
    background: radial-gradient(
      circle at 35% 35%,
      rgba(var(--primary-color-rgb), 0.34) 0%,
      rgba(var(--primary-color-rgb), 0.12) 56%,
      transparent 78%
    );
  }

  .orb-secondary {
    background: radial-gradient(
      circle at 65% 65%,
      rgba(var(--accent-color-rgb), 0.3) 0%,
      rgba(var(--accent-color-rgb), 0.1) 56%,
      transparent 78%
    );
  }

  .orb-highlight {
    background: radial-gradient(
      circle,
      rgba(var(--primary-color-rgb), 0.24) 0%,
      rgba(var(--accent-color-rgb), 0.16) 50%,
      transparent 76%
    );
  }

  .aura-ribbon {
    background: linear-gradient(
      115deg,
      rgba(var(--primary-color-rgb), 0.24) 0%,
      rgba(var(--accent-color-rgb), 0.2) 55%,
      rgba(var(--primary-color-rgb), 0.1) 100%
    );
  }

  &.style-pulse .orb-secondary {
    background: radial-gradient(
      circle,
      transparent 42%,
      rgba(var(--primary-color-rgb), 0.28) 58%,
      rgba(var(--accent-color-rgb), 0.24) 68%,
      transparent 78%
    );
  }

  .aura-vignette {
    background: radial-gradient(
      ellipse at 50% 45%,
      transparent 42%,
      rgba(var(--bg-primary-rgb), 0.36) 100%
    );
  }
}

@keyframes aura-drift-primary {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(6%, 8%, 0) scale(1.08);
  }
  100% {
    transform: translate3d(12%, 4%, 0) scale(0.96);
  }
}

@keyframes aura-drift-secondary {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(-8%, -6%, 0) scale(1.1);
  }
  100% {
    transform: translate3d(-4%, -12%, 0) scale(0.98);
  }
}

@keyframes aura-drift-highlight {
  0% {
    transform: translate3d(-6%, 4%, 0) scale(0.95);
  }
  100% {
    transform: translate3d(8%, -8%, 0) scale(1.12);
  }
}

@keyframes aura-ribbon-sweep {
  0% {
    transform: translate3d(-6%, 4%, 0) rotate(-14deg) scale(0.96);
  }
  100% {
    transform: translate3d(6%, -6%, 0) rotate(10deg) scale(1.08);
  }
}

@keyframes aura-pulse-core {
  0% {
    transform: translate(-50%, -50%) scale(0.88);
  }
  100% {
    transform: translate(-50%, -50%) scale(1.14);
  }
}

@keyframes aura-pulse-ring {
  0% {
    transform: translate(-50%, -50%) scale(0.92) rotate(0deg);
  }
  100% {
    transform: translate(-50%, -50%) scale(1.08) rotate(24deg);
  }
}

@keyframes aura-spotlight-left {
  0% {
    transform: translate3d(0, 0, 0) rotate(-10deg) scale(0.96);
  }
  100% {
    transform: translate3d(8%, 6%, 0) rotate(4deg) scale(1.08);
  }
}

@keyframes aura-spotlight-right {
  0% {
    transform: translate3d(0, 0, 0) rotate(6deg) scale(1.04);
  }
  100% {
    transform: translate3d(-7%, -5%, 0) rotate(-8deg) scale(0.95);
  }
}
</style>
