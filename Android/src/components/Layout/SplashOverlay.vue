<template>
  <div
    class="splash-overlay"
    :class="{ 'light-surface': theme === 'ethereal' }"
    :style="{ backgroundColor: splashSurfaceColor }"
  >
    <component
      :is="activeSplashComponent"
      :key="theme"
      :disabled="disabled"
      @finished="handleSplashFinished"
    />

    <button
      v-if="!disabled"
      type="button"
      class="skip-splash-btn"
      @click="handleSkip"
    >
      {{ t('android.skipSplash') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import type { SplashTheme } from '@/types/settings'
import { syncSystemBarsForSurface, useSettingsStore } from '@/stores/settings.store'
import DefaultNebulaSplash from './Splash/DefaultNebulaSplash.vue'
import EmeraldSanctuarySplash from './Splash/EmeraldSanctuarySplash.vue'
import SiliconOrderSplash from './Splash/SiliconOrderSplash.vue'
import EtherealGeometrySplash from './Splash/EtherealGeometrySplash.vue'

const SPLASH_COMPONENTS: Record<SplashTheme, Component> = {
  cosmic: DefaultNebulaSplash,
  emerald: EmeraldSanctuarySplash,
  silicon: SiliconOrderSplash,
  ethereal: EtherealGeometrySplash,
}

const SPLASH_SURFACE_COLORS: Record<SplashTheme, string> = {
  cosmic: '#060a18',
  emerald: '#0f2015',
  silicon: '#0a0a0a',
  ethereal: '#f5f7fa',
}

const props = defineProps<{
  theme: SplashTheme
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'finished'): void
}>()

const { t } = useI18n()
const settingsStore = useSettingsStore()

const activeSplashComponent = computed(
  () => SPLASH_COMPONENTS[props.theme] ?? DefaultNebulaSplash
)

function resolveSplashSurfaceColor(theme: SplashTheme): string {
  return SPLASH_SURFACE_COLORS[theme] ?? SPLASH_SURFACE_COLORS.cosmic
}

const splashSurfaceColor = computed(() => resolveSplashSurfaceColor(props.theme))

let safetyTimer: number | null = null
let finished = false

function finishOnce() {
  if (finished) return
  finished = true
  if (safetyTimer !== null) {
    window.clearTimeout(safetyTimer)
    safetyTimer = null
  }
  settingsStore.applyTheme()
  emit('finished')
}

function handleSplashFinished() {
  finishOnce()
}

function handleSkip() {
  finishOnce()
}

watch(
  () => props.theme,
  (nextTheme) => {
    if (!props.disabled && !finished) {
      void syncSystemBarsForSurface(nextTheme === 'ethereal', resolveSplashSurfaceColor(nextTheme))
    }
  }
)

onMounted(() => {
  if (props.disabled) {
    finishOnce()
    return
  }

  void syncSystemBarsForSurface(props.theme === 'ethereal', resolveSplashSurfaceColor(props.theme))

  safetyTimer = window.setTimeout(() => {
    finishOnce()
  }, 7000)
})

onUnmounted(() => {
  if (safetyTimer !== null) {
    window.clearTimeout(safetyTimer)
    safetyTimer = null
  }
  if (!finished) {
    settingsStore.applyTheme()
  }
})
</script>

<style lang="scss" scoped>
.splash-overlay {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: $z-splash;
  overflow: hidden;
  user-select: none;
}

.skip-splash-btn {
  position: fixed;
  bottom: calc(28px + var(--safe-bottom));
  inset-inline-end: 20px;
  z-index: 20;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  background: rgba(15, 23, 42, 0.56);
  color: rgba(255, 255, 255, 0.92);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
  transition: transform 0.15s ease, opacity 0.15s ease;

  &:active {
    transform: scale(0.94);
    opacity: 0.85;
  }
}

.splash-overlay.light-surface .skip-splash-btn {
  border-color: rgba(15, 23, 42, 0.2);
  background: rgba(255, 255, 255, 0.78);
  color: #0f172a;
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.14);
}
</style>
