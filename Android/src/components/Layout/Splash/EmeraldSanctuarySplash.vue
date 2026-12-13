<template>
  <Transition name="emerald-fade">
    <div v-if="visible" ref="splashContainer" class="emerald-splash">
      <!-- Forest twilight sky & canopy -->
      <div class="forest-bg">
        <div class="forest-gradient"></div>
        <div class="canopy canopy-1"></div>
        <div class="canopy canopy-2"></div>
        <div class="sunbeam beam-1"></div>
        <div class="sunbeam beam-2"></div>
      </div>

      <!-- Perlin-driven fireflies canvas -->
      <canvas ref="fireflyCanvas" class="firefly-canvas"></canvas>

      <!-- Floating forest leaves -->
      <div ref="leavesContainer" class="leaves-layer">
        <div
          v-for="n in 14"
          :key="n"
          class="leaf"
          :style="{
            '--i': n,
            top: `${(n * 7) % 85}%`,
            left: `${(n * 13) % 95}%`,
          }"
        ></div>
      </div>

      <!-- Center botanical crystal panel -->
      <div ref="sanctuaryPanel" class="sanctuary-panel" :class="{ launching: isLaunching }">
        <div class="panel-dew" v-if="showDew"></div>
        <div class="panel-content">
          <div class="logo-container">
            <div class="leaf-halo"></div>
            <svg viewBox="0 0 100 100" class="emerald-icon" aria-hidden="true">
              <defs>
                <linearGradient id="emeraldGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#4ade80" />
                  <stop offset="50%" stop-color="#88cc00" />
                  <stop offset="100%" stop-color="#ffd700" />
                </linearGradient>
              </defs>
              <circle cx="28" cy="70" r="10" fill="url(#emeraldGrad)" />
              <circle cx="64" cy="64" r="10" fill="url(#emeraldGrad)" />
              <rect x="35" y="22" width="3.5" height="48" fill="url(#emeraldGrad)" />
              <rect x="71" y="18" width="3.5" height="46" fill="url(#emeraldGrad)" />
              <path d="M36 22 Q54 12 74 18" stroke="url(#emeraldGrad)" stroke-width="4" fill="none" />
            </svg>
          </div>

          <h1 class="app-name" :class="{ 'ligature-title': isLigatureTitle }">
            <span
              v-for="(unit, idx) in titleUnits"
              :key="idx"
              class="char"
              :style="{ animationDelay: `${idx * 0.08}s` }"
            >
              {{ unit === ' ' ? '\u00A0' : unit }}
            </span>
          </h1>

          <div class="loading-indicator">
            <div class="vine-bar">
              <div class="vine-fill"></div>
            </div>
            <p class="loading-text">{{ loadingText }}</p>
          </div>
        </div>
      </div>

      <div class="wind-flash" :class="{ active: isLaunching }"></div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSplashLifecycle } from '@/composables/useSplashLifecycle'

interface Firefly {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  brightness: number
  brightnessSpeed: number
  phase: number
  noiseOffsetX: number
  noiseOffsetY: number
  color: string
}

const props = defineProps<{
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'finished'): void
}>()

const {
  visible,
  titleUnits,
  isLigatureTitle,
  trackTimeout,
  trackInterval,
  trackRaf,
  startFrameLoop,
  registerListener,
  registerCanvas,
  runSequence,
} = useSplashLifecycle()

const splashContainer = ref<HTMLElement | null>(null)
const fireflyCanvas = ref<HTMLCanvasElement | null>(null)
const leavesContainer = ref<HTMLElement | null>(null)
const sanctuaryPanel = ref<HTMLElement | null>(null)

const { t } = useI18n()
const isLaunching = ref(false)
const showDew = ref(false)
const loadingTexts = computed(() => [
  t('splash.emerald.step1'),
  t('splash.emerald.step2'),
  t('splash.emerald.step3'),
  t('splash.emerald.ready'),
])
const loadingTextIndex = ref(0)
const loadingText = computed(
  () => loadingTexts.value[loadingTextIndex.value] ?? t('splash.emerald.ready'),
)

registerCanvas(fireflyCanvas)

let speedMultiplier = 1
const FIREFLY_COLORS = ['#a3e635', '#fde047', '#38bdf8', '#4ade80'] as const

function noise2D(x: number, y: number): number {
  return Math.sin(x * 1.3 + Math.cos(y * 1.1)) * Math.cos(y * 0.9 - Math.sin(x * 0.8))
}

function initFireflySystem() {
  const canvas = fireflyCanvas.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const resizeCanvas = () => {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
  resizeCanvas()
  registerListener('resize', resizeCanvas)

  const fireflies: Firefly[] = Array.from({ length: 75 }, (_, i) => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: 0,
    vy: 0,
    size: 1.2 + Math.random() * 2.8,
    brightness: Math.random(),
    brightnessSpeed: 0.012 + Math.random() * 0.02,
    phase: Math.random() * Math.PI * 2,
    noiseOffsetX: Math.random() * 1000,
    noiseOffsetY: Math.random() * 1000,
    color: FIREFLY_COLORS[i % FIREFLY_COLORS.length] ?? '#a3e635',
  }))

  let time = 0
  startFrameLoop((deltaScale) => {
    time += 0.005 * deltaScale
    ctx.fillStyle = 'rgba(15, 32, 21, 0.16)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    for (const fly of fireflies) {
      const nx = noise2D(fly.noiseOffsetX + time, fly.noiseOffsetY)
      const ny = noise2D(fly.noiseOffsetX, fly.noiseOffsetY + time)
      fly.vx = nx * 2 * speedMultiplier
      fly.vy = ny * 2 * speedMultiplier - (speedMultiplier > 2 ? speedMultiplier * 0.6 : 0)
      fly.x += fly.vx * deltaScale
      fly.y += fly.vy * deltaScale

      if (fly.x < 0) fly.x = canvas.width
      if (fly.x > canvas.width) fly.x = 0
      if (fly.y < 0) fly.y = canvas.height
      if (fly.y > canvas.height) fly.y = 0

      fly.phase += fly.brightnessSpeed * deltaScale
      fly.brightness = 0.45 + Math.sin(fly.phase) * 0.4

      if (speedMultiplier > 4) {
        const len = speedMultiplier * 2.5
        ctx.beginPath()
        ctx.moveTo(fly.x - fly.vx * len, fly.y - fly.vy * len)
        ctx.lineTo(fly.x, fly.y)
        ctx.strokeStyle = fly.color
        ctx.lineWidth = Math.max(0.8, fly.size * 0.55)
        ctx.globalAlpha = fly.brightness * 0.85
        ctx.stroke()
      } else {
        const r = fly.size * 3.2
        const grad = ctx.createRadialGradient(fly.x, fly.y, 0, fly.x, fly.y, r)
        grad.addColorStop(0, fly.color)
        grad.addColorStop(1, 'transparent')
        ctx.beginPath()
        ctx.arc(fly.x, fly.y, r, 0, Math.PI * 2)
        ctx.fillStyle = grad
        ctx.globalAlpha = fly.brightness
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }
  })
}

function triggerWindRider() {
  isLaunching.value = true
  const startSpeed = speedMultiplier
  const targetSpeed = 14
  const start = Date.now()
  const dur = 1900

  const step = () => {
    const p = Math.min((Date.now() - start) / dur, 1)
    speedMultiplier = startSpeed + (targetSpeed - startSpeed) * p * p
    if (p < 1) {
      trackRaf(step)
    }
  }
  step()

  const leaves = leavesContainer.value?.querySelectorAll('.leaf')
  leaves?.forEach((leaf, idx) => {
    const el = leaf as HTMLElement
    el.style.transition = 'all 1.6s ease-in'
    el.style.opacity = '0'
    el.style.transform = `translateY(${-80 - idx * 24}px) translateX(60px) scale(1.15)`
  })

  if (sanctuaryPanel.value) {
    sanctuaryPanel.value.style.transition = 'all 0.9s ease-in 0.8s'
    sanctuaryPanel.value.style.opacity = '0'
    sanctuaryPanel.value.style.transform = 'translateY(-24px) scale(0.92)'
  }
}

onMounted(() => {
  initFireflySystem()

  trackInterval(() => {
    loadingTextIndex.value = (loadingTextIndex.value + 1) % loadingTexts.value.length
  }, 850)

  trackTimeout(() => {
    showDew.value = true
  }, 600)
  trackInterval(() => {
    showDew.value = !showDew.value
  }, 2400)

  void runSequence({
    minDisplayMs: 1850,
    exitDurationMs: 1950,
    disabled: props.disabled,
    onTriggerExit: triggerWindRider,
    onFinished: () => emit('finished'),
  })
})
</script>

<style lang="scss" scoped>
.emerald-splash {
  position: absolute;
  inset: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0f2015;
  color: #f8fafc;
}

.forest-bg,
.firefly-canvas,
.leaves-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.forest-gradient {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 50% 10%, rgba(125, 211, 252, 0.14) 0%, transparent 50%),
    radial-gradient(ellipse at 25% 75%, rgba(74, 222, 128, 0.16) 0%, transparent 55%),
    linear-gradient(175deg, #0b1b11 0%, #12291a 55%, #1e1b15 100%);
}

.canopy {
  position: absolute;
  border-radius: 50%;
  filter: blur(55px);
  opacity: 0.42;
}

.canopy-1 {
  top: -12%;
  left: -8%;
  width: 360px;
  height: 260px;
  background: radial-gradient(circle, rgba(34, 197, 94, 0.35), transparent 70%);
}

.canopy-2 {
  top: -10%;
  right: -8%;
  width: 380px;
  height: 280px;
  background: radial-gradient(circle, rgba(136, 204, 0, 0.28), transparent 70%);
}

.sunbeam {
  position: absolute;
  top: -10%;
  width: 120px;
  height: 110%;
  background: linear-gradient(to bottom, rgba(255, 215, 0, 0.12), transparent 80%);
  transform: rotate(22deg);
  filter: blur(12px);
}

.beam-1 { left: 18%; }
.beam-2 { right: 24%; transform: rotate(16deg); opacity: 0.7; }

.leaf {
  position: absolute;
  width: 12px;
  height: 7px;
  border-radius: 0 10px 0 10px;
  background: rgba(134, 239, 172, 0.48);
  animation: leaf-sway 7s ease-in-out infinite alternate;
  animation-delay: calc(var(--i) * -0.4s);
}

.sanctuary-panel {
  position: relative;
  z-index: 4;
  width: min(88vw, 440px);
  padding: 36px 28px;
  border-radius: 26px;
  background: rgba(16, 40, 24, 0.62);
  border: 1px solid rgba(134, 239, 172, 0.28);
  box-shadow:
    0 24px 60px rgba(4, 15, 8, 0.62),
    0 0 32px rgba(74, 222, 128, 0.14);
  backdrop-filter: blur(18px);
  text-align: center;
}

.panel-dew {
  position: absolute;
  top: 14px;
  right: 18px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #ffffff, #7dd3fc);
  box-shadow: 0 0 12px rgba(125, 211, 252, 0.7);
  animation: dew-drop 2.2s ease-in-out infinite;
}

.logo-container {
  position: relative;
  width: 82px;
  height: 82px;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.leaf-halo {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid rgba(163, 230, 53, 0.45);
  box-shadow: 0 0 22px rgba(136, 204, 0, 0.35);
}

.emerald-icon {
  width: 56px;
  height: 56px;
}

.app-name {
  margin: 0 0 18px;
  font-size: clamp(24px, 6.6vw, 34px);
  font-weight: 700;
  letter-spacing: 0.08em;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  color: #ecfdf5;

  &.ligature-title {
    letter-spacing: normal;
  }

  .char {
    display: inline-block;
    animation: gentle-rise 0.8s ease-out both;
    text-shadow: 0 0 18px rgba(163, 230, 53, 0.45);
  }
}

.loading-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.vine-bar {
  width: 72%;
  height: 4px;
  border-radius: 999px;
  background: rgba(163, 230, 53, 0.2);
  overflow: hidden;
}

.vine-fill {
  height: 100%;
  width: 48%;
  border-radius: inherit;
  background: linear-gradient(90deg, #4ade80, #a3e635, #ffd700);
  animation: vine-flow 1.4s ease-in-out infinite;
}

.loading-text {
  margin: 0;
  font-size: 13px;
  color: rgba(236, 253, 245, 0.8);
}

.wind-flash {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(220, 252, 231, 0.85) 0%, transparent 70%);
  opacity: 0;
  pointer-events: none;
  z-index: 6;

  &.active {
    animation: wind-flash-in 0.7s ease-in 1.2s forwards;
  }
}

.emerald-fade-leave-active {
  transition: opacity 0.45s ease;
}

.emerald-fade-leave-to {
  opacity: 0;
}

@media (max-width: 600px) {
  .sanctuary-panel {
    width: calc(100vw - 32px);
    max-width: 380px;
    padding: 28px 20px;
  }
}

@keyframes leaf-sway {
  0% { transform: translate(0, 0) rotate(0deg); }
  100% { transform: translate(16px, 24px) rotate(42deg); }
}

@keyframes dew-drop {
  0%, 100% { transform: scale(0.9); opacity: 0.6; }
  50% { transform: scale(1.2); opacity: 1; }
}

@keyframes gentle-rise {
  0% { opacity: 0; transform: translateY(10px); }
  100% { opacity: 1; transform: translateY(0); }
}

@keyframes vine-flow {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(260%); }
}

@keyframes wind-flash-in {
  0% { opacity: 0; }
  100% { opacity: 0.88; }
}
</style>
