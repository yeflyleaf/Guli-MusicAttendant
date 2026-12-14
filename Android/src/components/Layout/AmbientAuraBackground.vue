<template>
  <div
    v-if="settingsStore.ambientBackground && settingsStore.ambientIntensity > 0"
    class="ambient-aura"
    :class="{
      paused: isLowMemoryMode,
      'is-light': settingsStore.theme === 'light',
      'is-classic': settingsStore.accentPalette === 'classic',
    }"
    aria-hidden="true"
  >
    <div class="aura-orb aura-orb-1"></div>
    <div class="aura-orb aura-orb-2"></div>
    <div class="aura-orb aura-orb-3"></div>
    <div class="aura-stardust"></div>
  </div>
</template>

<script setup lang="ts">
import { isLowMemoryMode } from '@/composables/useMemoryOptimization'
import { useSettingsStore } from '@/stores/settings.store'

const settingsStore = useSettingsStore()
</script>

<style lang="scss" scoped>
.ambient-aura {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  opacity: var(--ambient-opacity, 0.65);
  transition: opacity 0.45s ease;

  &.paused .aura-orb {
    animation-play-state: paused;
  }

  &.is-light {
    opacity: calc(var(--ambient-opacity, 0.65) * 0.42);

    .aura-stardust {
      opacity: 0;
    }
  }

  &.is-classic {
    opacity: calc(var(--ambient-opacity, 0.65) * 0.34);

    &.is-light {
      opacity: calc(var(--ambient-opacity, 0.65) * 0.2);
    }
  }
}

.aura-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(54px);
  will-change: transform;
  transform: translate3d(0, 0, 0);
}

.aura-orb-1 {
  width: 78vw;
  height: 78vw;
  max-width: 440px;
  max-height: 440px;
  top: -18vw;
  inset-inline-start: -16vw;
  background: radial-gradient(
    circle at 40% 40%,
    rgba(var(--primary-color-rgb), 0.44) 0%,
    rgba(var(--primary-color-rgb), 0.14) 48%,
    transparent 74%
  );
  animation: aura-drift-1 20s ease-in-out infinite alternate;
}

.aura-orb-2 {
  width: 74vw;
  height: 74vw;
  max-width: 420px;
  max-height: 420px;
  top: 28vh;
  inset-inline-end: -22vw;
  background: radial-gradient(
    circle at 55% 45%,
    rgba(var(--accent-color-rgb), 0.36) 0%,
    rgba(var(--accent-color-rgb), 0.12) 50%,
    transparent 75%
  );
  animation: aura-drift-2 25s ease-in-out infinite alternate;
}

.aura-orb-3 {
  width: 86vw;
  height: 68vw;
  max-width: 460px;
  max-height: 380px;
  bottom: -14vh;
  inset-inline-start: 10vw;
  background: radial-gradient(
    circle at 50% 50%,
    rgba(var(--primary-color-rgb), 0.28) 0%,
    rgba(var(--accent-color-rgb), 0.16) 44%,
    transparent 74%
  );
  animation: aura-drift-3 30s ease-in-out infinite alternate;
}

.aura-stardust {
  position: absolute;
  inset: 0;
  opacity: 0.22;
  background-image:
    radial-gradient(circle at 18% 24%, rgba(255, 255, 255, 0.35) 0.7px, transparent 1.2px),
    radial-gradient(circle at 76% 18%, rgba(255, 255, 255, 0.28) 0.6px, transparent 1.1px),
    radial-gradient(circle at 62% 66%, rgba(255, 255, 255, 0.24) 0.7px, transparent 1.2px),
    radial-gradient(circle at 28% 78%, rgba(255, 255, 255, 0.22) 0.6px, transparent 1px);
  background-size: 100% 100%;
}

@keyframes aura-drift-1 {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  100% {
    transform: translate3d(12vw, 8vh, 0) scale(1.14);
  }
}

@keyframes aura-drift-2 {
  0% {
    transform: translate3d(0, 0, 0) scale(1.06);
  }
  100% {
    transform: translate3d(-14vw, -9vh, 0) scale(0.94);
  }
}

@keyframes aura-drift-3 {
  0% {
    transform: translate3d(-6vw, 0, 0) scale(0.98);
  }
  100% {
    transform: translate3d(10vw, -6vh, 0) scale(1.12);
  }
}

@media (prefers-reduced-motion: reduce) {
  .aura-orb {
    animation: none !important;
  }
}
</style>
