<template>
  <div
    ref="trackRef"
    class="waveform-scrubber"
    :class="{
      'is-scrubbing': isScrubbing,
      'is-playing': isPlaying && !isLowMemoryMode,
      'is-light': isLight,
    }"
    role="slider"
    tabindex="0"
    :aria-label="$t('player.scrubProgress')"
    :aria-valuemin="0"
    :aria-valuemax="100"
    :aria-valuenow="Math.round(displayPercent)"
    dir="ltr"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerCancel"
    @keydown="onKeyDown"
  >
    <transition name="fade">
      <div
        v-if="isScrubbing"
        class="scrub-tooltip"
        :style="{ left: `${displayPercent}%` }"
      >
        {{ previewFormattedTime }}
      </div>
    </transition>

    <div class="waveform-bars" aria-hidden="true">
      <span
        v-for="(amp, idx) in bars"
        :key="idx"
        class="wf-bar"
        :class="{
          played: idx < activeBarIdx,
          head: idx === activeBarIdx,
          breathing: isPlaying && !isLowMemoryMode && Math.abs(idx - activeBarIdx) <= 1,
        }"
        :style="{ height: `${Math.round(amp * 100)}%` }"
      ></span>
    </div>

    <div
      class="playhead-needle"
      :style="{ left: `${displayPercent}%` }"
      aria-hidden="true"
    >
      <span class="playhead-dot"></span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { triggerLightHaptic } from '@/composables/useHaptics'
import { isLowMemoryMode } from '@/composables/useMemoryOptimization'
import { formatDuration } from '@/utils/format'
import { DEFAULT_WAVEFORM_BARS, generateTrackWaveform } from '@/utils/waveform'

const props = defineProps<{
  modelValue: number
  duration: number
  currentTime: number
  songSeed: string
  isPlaying: boolean
  isLight?: boolean
}>()

const emit = defineEmits<{
  scrubStart: []
  scrubMove: [percent: number]
  scrubEnd: [percent: number]
}>()

const trackRef = ref<HTMLElement | null>(null)
const isScrubbing = ref(false)
const previewPercent = ref(0)
let activePointerId: number | null = null

const clampPercent = (val: number): number => {
  if (!Number.isFinite(val)) return 0
  return Math.max(0, Math.min(100, val))
}

const bars = computed(() => generateTrackWaveform(props.songSeed, DEFAULT_WAVEFORM_BARS))

const displayPercent = computed(() =>
  isScrubbing.value ? previewPercent.value : clampPercent(props.modelValue),
)

const activeBarIdx = computed(() => {
  const count = bars.value.length
  if (count === 0) return 0
  return Math.min(count - 1, Math.floor((displayPercent.value / 100) * count))
})

const previewFormattedTime = computed(() => {
  const targetSec = props.duration > 0 ? (displayPercent.value / 100) * props.duration : props.currentTime
  return formatDuration(targetSec)
})

const computePercentFromClientX = (clientX: number): number => {
  const el = trackRef.value
  if (!el) return displayPercent.value
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0) return displayPercent.value
  return clampPercent(((clientX - rect.left) / rect.width) * 100)
}

const onPointerDown = (e: PointerEvent) => {
  e.stopPropagation()
  if (e.button !== 0 && e.pointerType === 'mouse') return
  activePointerId = e.pointerId
  try {
    trackRef.value?.setPointerCapture?.(e.pointerId)
  } catch {
    // Ignore pointer capture errors in headless or simulated environments
  }
  const pct = computePercentFromClientX(e.clientX)
  isScrubbing.value = true
  previewPercent.value = pct
  void triggerLightHaptic()
  emit('scrubStart')
  emit('scrubMove', pct)
}

const onPointerMove = (e: PointerEvent) => {
  if (!isScrubbing.value || (activePointerId !== null && e.pointerId !== activePointerId)) return
  e.stopPropagation()
  const pct = computePercentFromClientX(e.clientX)
  previewPercent.value = pct
  emit('scrubMove', pct)
}

const finishScrub = (e: PointerEvent, commit: boolean) => {
  if (!isScrubbing.value || (activePointerId !== null && e.pointerId !== activePointerId)) return
  e.stopPropagation()
  const pct = commit ? computePercentFromClientX(e.clientX) : previewPercent.value
  isScrubbing.value = false
  activePointerId = null
  try {
    if (trackRef.value?.hasPointerCapture?.(e.pointerId)) {
      trackRef.value.releasePointerCapture(e.pointerId)
    }
  } catch {
    // Ignore release errors
  }
  if (commit) {
    void triggerLightHaptic()
    emit('scrubEnd', pct)
  } else {
    emit('scrubEnd', clampPercent(props.modelValue))
  }
}

const onPointerUp = (e: PointerEvent) => {
  finishScrub(e, true)
}

const onPointerCancel = (e: PointerEvent) => {
  finishScrub(e, false)
}

const onKeyDown = (e: KeyboardEvent) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
  e.preventDefault()
  const delta = e.key === 'ArrowRight' ? 2 : -2
  const next = clampPercent(displayPercent.value + delta)
  emit('scrubStart')
  emit('scrubMove', next)
  emit('scrubEnd', next)
}
</script>

<style lang="scss" scoped>
.waveform-scrubber {
  position: relative;
  flex: 1;
  height: 36px;
  display: flex;
  align-items: center;
  touch-action: none;
  user-select: none;
  cursor: pointer;
  outline: none;
  padding: 2px 0;
}

.scrub-tooltip {
  position: absolute;
  bottom: calc(100% + 6px);
  transform: translateX(-50%);
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--gradient-primary);
  color: #fff;
  font-size: 11px;
  font-weight: $font-weight-semibold;
  font-variant-numeric: tabular-nums;
  box-shadow: $shadow-glow;
  pointer-events: none;
  white-space: nowrap;
  z-index: 4;
}

.waveform-bars {
  width: 100%;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2px;
  pointer-events: none;
}

.wf-bar {
  flex: 1;
  min-width: 2px;
  max-width: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
  transform-origin: center;
  transition:
    background-color 0.14s ease,
    transform 0.18s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.18s ease;

  &.played {
    background: linear-gradient(180deg, var(--accent-color) 0%, var(--primary-color) 100%);
  }

  &.head {
    background: var(--primary-light);
    transform: scaleY(1.16);
    box-shadow: 0 0 8px rgba(var(--primary-color-rgb), 0.72);
  }

  &.breathing {
    animation: wf-pulse 0.9s ease-in-out infinite alternate;
  }
}

.waveform-scrubber.is-light .wf-bar {
  background: rgba(var(--primary-color-rgb), 0.18);

  &.played {
    background: linear-gradient(180deg, var(--primary-color) 0%, var(--accent-color) 100%);
  }

  &.head {
    background: var(--primary-dark);
  }
}

.waveform-scrubber.is-scrubbing .wf-bar.head {
  transform: scaleY(1.26);
}

.playhead-needle {
  position: absolute;
  top: 2px;
  bottom: 2px;
  width: 2px;
  transform: translateX(-50%);
  border-radius: 999px;
  background: linear-gradient(180deg, #fff 0%, var(--primary-color) 100%);
  box-shadow: 0 0 8px rgba(var(--primary-color-rgb), 0.78);
  pointer-events: none;
  z-index: 2;
}

.playhead-dot {
  position: absolute;
  top: -2px;
  left: 50%;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  transform: translateX(-50%);
  background: #fff;
  border: 1.5px solid var(--primary-color);
  box-shadow: 0 0 6px rgba(var(--primary-color-rgb), 0.75);
}

.waveform-scrubber.is-light .playhead-needle {
  background: linear-gradient(180deg, var(--primary-color) 0%, var(--accent-color) 100%);
}

@keyframes wf-pulse {
  from {
    transform: scaleY(0.92);
  }
  to {
    transform: scaleY(1.15);
  }
}

@media (prefers-reduced-motion: reduce) {
  .wf-bar.breathing {
    animation: none !important;
  }
}
</style>
