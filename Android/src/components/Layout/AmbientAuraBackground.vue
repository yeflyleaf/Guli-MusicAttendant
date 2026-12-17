<template>
  <div
    v-if="settingsStore.ambientBackground && settingsStore.ambientIntensity > 0"
    class="ambient-aura"
    :class="{
      paused:
        isLowMemoryMode ||
        isMainScrolling ||
        playerStore.showFullPlayer ||
        sheets.homeCustomizeVisible,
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
import { useOverlaySheets } from '@/composables/useOverlaySheets'
import { isMainScrolling } from '@/composables/useScrollState'
import { usePlayerStore } from '@/stores/player.store'
import { useSettingsStore } from '@/stores/settings.store'

const playerStore = usePlayerStore()
const settingsStore = useSettingsStore()
const { sheets } = useOverlaySheets()
</script>

<style lang="scss" scoped>
.ambient-aura {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  contain: strict;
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
  will-change: transform;
  transform: translate3d(0, 0, 0);
}

.aura-orb-1 {
  width: 94vw;
  height: 94vw;
  max-width: 520px;
  max-height: 520px;
  top: -22vw;
  inset-inline-start: -20vw;
  background: radial-gradient(
    circle at 42% 42%,
    rgba(var(--primary-color-rgb), 0.34) 0%,
    rgba(var(--primary-color-rgb), 0.14) 38%,
    rgba(var(--primary-color-rgb), 0.04) 56%,
    transparent 70%
  );
  animation: aura-drift-1 20s ease-in-out infinite alternate;
}

.aura-orb-2 {
  width: 90vw;
  height: 90vw;
  max-width: 500px;
  max-height: 500px;
  top: 24vh;
  inset-inline-end: -26vw;
  background: radial-gradient(
    circle at 54% 46%,
    rgba(var(--accent-color-rgb), 0.28) 0%,
    rgba(var(--accent-color-rgb), 0.11) 40%,
    rgba(var(--accent-color-rgb), 0.03) 58%,
    transparent 70%
  );
  animation: aura-drift-2 25s ease-in-out infinite alternate;
}

.aura-orb-3 {
  width: 98vw;
  height: 82vw;
  max-width: 540px;
  max-height: 460px;
  bottom: -18vh;
  inset-inline-start: 4vw;
  background: radial-gradient(
    circle at 50% 50%,
    rgba(var(--primary-color-rgb), 0.22) 0%,
    rgba(var(--accent-color-rgb), 0.13) 38%,
    rgba(var(--accent-color-rgb), 0.03) 56%,
    transparent 70%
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
