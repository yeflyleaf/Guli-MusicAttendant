<template>
  <Transition name="cosmic-fade">
    <div v-if="visible" ref="splashContainer" class="splash-screen">
      <!-- Deep space nebula base -->
      <div class="cosmic-bg">
        <div class="cosmic-gradient"></div>
        <div class="nebula nebula-1"></div>
        <div class="nebula nebula-2"></div>
        <div class="nebula nebula-3"></div>
      </div>

      <!-- 3D warp-capable starfield -->
      <canvas ref="starCanvas" class="star-canvas"></canvas>

      <!-- Floating ambient cosmic planets -->
      <div ref="planetsContainer" class="planets-layer">
        <div class="planet planet-1">
          <div class="planet-ring"></div>
        </div>
        <div class="planet planet-2"></div>
        <div class="planet planet-3"></div>
        <div v-for="n in 8" :key="n" class="asteroid" :style="{ '--i': n }"></div>
      </div>

      <!-- Digital dust streaks -->
      <div class="cosmic-dust">
        <span
          v-for="n in 24"
          :key="n"
          class="dust-particle"
          :style="{
            '--i': n,
            top: `${n * 4 + 2}%`,
            left: `${(n * 19) % 100}%`,
          }"
        ></span>
      </div>

      <!-- Center frosted glass panel -->
      <div ref="glassPanel" class="glass-panel" :class="{ warping: isWarping }">
        <div class="panel-glow"></div>
        <div class="panel-content">
          <div class="logo-container">
            <div class="logo-ring"></div>
            <div class="logo-icon">
              <svg viewBox="0 0 100 100" class="music-svg" aria-hidden="true">
                <defs>
                  <linearGradient id="nebulaLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#38bdf8" />
                    <stop offset="50%" stop-color="#818cf8" />
                    <stop offset="100%" stop-color="#c084fc" />
                  </linearGradient>
                </defs>
                <circle cx="30" cy="70" r="10" fill="url(#nebulaLogoGrad)" />
                <circle cx="66" cy="62" r="10" fill="url(#nebulaLogoGrad)" />
                <rect x="37" y="24" width="4" height="46" rx="2" fill="url(#nebulaLogoGrad)" />
                <rect x="73" y="18" width="4" height="44" rx="2" fill="url(#nebulaLogoGrad)" />
                <path
                  d="M39 24 L75 18 L75 26 L39 32 Z"
                  fill="url(#nebulaLogoGrad)"
                />
              </svg>
            </div>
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
            <div class="progress-track">
              <div class="progress-fill"></div>
            </div>
            <p class="loading-text">{{ loadingText }}</p>
          </div>
        </div>
      </div>

      <!-- Warp drive tunnel overlay -->
      <div class="warp-flash" :class="{ active: isWarping }"></div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSplashLifecycle } from '@/composables/useSplashLifecycle'

interface Star {
  x: number
  y: number
  z: number
  prevZ: number
  size: number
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
  trackInterval,
  trackRaf,
  startFrameLoop,
  registerListener,
  registerCanvas,
  runSequence,
} = useSplashLifecycle()

const splashContainer = ref<HTMLElement | null>(null)
const starCanvas = ref<HTMLCanvasElement | null>(null)
const planetsContainer = ref<HTMLElement | null>(null)
const glassPanel = ref<HTMLElement | null>(null)

const { t } = useI18n()
const isWarping = ref(false)
const loadingTexts = computed(() => [
  t('splash.cosmic.step1'),
  t('splash.cosmic.step2'),
  t('splash.cosmic.step3'),
  t('splash.cosmic.ready'),
])
const loadingTextIndex = ref(0)
const loadingText = computed(
  () => loadingTexts.value[loadingTextIndex.value] ?? t('splash.cosmic.ready'),
)

registerCanvas(starCanvas)

let starSpeed = 1.6
const STAR_COLORS = ['#ffffff', '#bae6fd', '#c4b5fd', '#a5f3fc', '#e9d5ff'] as const

function initStarField() {
  const canvas = starCanvas.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const resizeCanvas = () => {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
  resizeCanvas()
  registerListener('resize', resizeCanvas)

  const count = 240
  const stars: Star[] = Array.from({ length: count }, (_, idx) => {
    const z = Math.random() * 1000 + 20
    return {
      x: (Math.random() - 0.5) * 1800,
      y: (Math.random() - 0.5) * 1800,
      z,
      prevZ: z,
      size: 1 + Math.random() * 2,
      color: STAR_COLORS[idx % STAR_COLORS.length] ?? '#ffffff',
    }
  })

  startFrameLoop((deltaScale) => {
    const w = canvas.width
    const h = canvas.height
    const centerX = w / 2
    const centerY = h / 2

    ctx.fillStyle = starSpeed > 5 ? 'rgba(6, 10, 24, 0.25)' : 'rgba(6, 10, 24, 0.72)'
    ctx.fillRect(0, 0, w, h)

    for (const star of stars) {
      star.prevZ = star.z
      star.z -= starSpeed * deltaScale
      if (star.z <= 1) {
        star.x = (Math.random() - 0.5) * 1800
        star.y = (Math.random() - 0.5) * 1800
        star.z = 1000
        star.prevZ = 1000
      }

      const scale = 500 / star.z
      const prevScale = 500 / star.prevZ
      const x = star.x * scale + centerX
      const y = star.y * scale + centerY
      const prevX = star.x * prevScale + centerX
      const prevY = star.y * prevScale + centerY

      if (starSpeed > 5) {
        ctx.beginPath()
        ctx.moveTo(prevX, prevY)
        ctx.lineTo(x, y)
        ctx.strokeStyle = star.color
        ctx.lineWidth = Math.max(0.6, star.size * scale * 0.45)
        ctx.stroke()
      } else {
        const r = Math.max(0.5, star.size * scale * 0.28)
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fillStyle = star.color
        ctx.fill()
      }
    }
  })
}

function triggerWarpDrive() {
  isWarping.value = true
  const warpDuration = 1900
  const startWarpTime = Date.now()
  const startSpeed = starSpeed
  const targetSpeed = 110

  const accelerateStars = () => {
    const progress = Math.min((Date.now() - startWarpTime) / warpDuration, 1)
    const easeProgress = progress === 0 ? 0 : Math.pow(2, 10 * progress - 10)
    starSpeed = startSpeed + (targetSpeed - startSpeed) * easeProgress
    if (progress < 1) {
      trackRaf(accelerateStars)
    }
  }
  accelerateStars()

  const nebulas = splashContainer.value?.querySelectorAll('.nebula')
  nebulas?.forEach((nebula) => {
    const el = nebula as HTMLElement
    el.style.transition = `all ${warpDuration / 1000}s cubic-bezier(0.4, 0, 0.2, 1)`
    el.style.transform = 'scale(3.6)'
    el.style.opacity = '0'
  })

  const planets = planetsContainer.value?.querySelectorAll('.planet, .asteroid')
  planets?.forEach((planet, index) => {
    const el = planet as HTMLElement
    el.style.transition = `all ${warpDuration / 1000}s cubic-bezier(0.55, 0.055, 0.675, 0.19)`
    const angle = (index * 45) % 360
    const distance = 680 + (index % 3) * 140
    const dx = Math.cos((angle * Math.PI) / 180) * distance
    const dy = Math.sin((angle * Math.PI) / 180) * distance
    el.style.transform = `translate(${dx}px, ${dy}px) scale(${index % 2 === 0 ? 2.4 : 0.2})`
    el.style.opacity = '0'
  })

  if (glassPanel.value) {
    glassPanel.value.style.transition = `opacity 0.55s ease-out ${warpDuration - 600}ms, transform ${warpDuration / 1000}s ease-in`
    glassPanel.value.style.opacity = '0'
    glassPanel.value.style.transform = 'scale(0.82)'
  }
}

onMounted(() => {
  initStarField()

  trackInterval(() => {
    loadingTextIndex.value = (loadingTextIndex.value + 1) % loadingTexts.value.length
  }, 750)

  void runSequence({
    minDisplayMs: 1800,
    exitDurationMs: 1950,
    disabled: props.disabled,
    onTriggerExit: triggerWarpDrive,
    onFinished: () => emit('finished'),
  })
})
</script>

<style lang="scss" scoped>
.splash-screen {
  position: absolute;
  inset: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #060a18;
  color: #f8fafc;
}

.cosmic-bg,
.star-canvas,
.planets-layer,
.cosmic-dust {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.cosmic-gradient {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 25% 25%, rgba(56, 189, 248, 0.22) 0%, transparent 55%),
    radial-gradient(ellipse at 75% 75%, rgba(139, 92, 246, 0.24) 0%, transparent 58%),
    radial-gradient(circle at 50% 50%, #0b122c 0%, #050814 100%);
}

.nebula {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.35;
  animation: nebula-drift 18s ease-in-out infinite alternate;
}

.nebula-1 {
  width: 420px;
  height: 420px;
  top: -80px;
  left: -90px;
  background: radial-gradient(circle, rgba(56, 189, 248, 0.5), transparent 70%);
}

.nebula-2 {
  width: 460px;
  height: 460px;
  right: -110px;
  bottom: -90px;
  background: radial-gradient(circle, rgba(168, 85, 247, 0.45), transparent 70%);
  animation-delay: -6s;
}

.nebula-3 {
  width: 300px;
  height: 300px;
  top: 40%;
  left: 55%;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.36), transparent 70%);
  animation-delay: -11s;
}

.planet {
  position: absolute;
  border-radius: 50%;
  opacity: 0.72;
}

.planet-1 {
  top: 14%;
  right: 10%;
  width: 78px;
  height: 78px;
  background: radial-gradient(circle at 32% 30%, #bae6fd, #3b82f6 58%, #1e1b4b 100%);
  box-shadow: 0 0 28px rgba(56, 189, 248, 0.38);

  .planet-ring {
    position: absolute;
    inset: -16px -28px;
    border-radius: 50%;
    border: 3px solid rgba(186, 230, 253, 0.36);
    transform: rotateX(72deg) rotateZ(-18deg);
  }
}

.planet-2 {
  bottom: 18%;
  left: 8%;
  width: 54px;
  height: 54px;
  background: radial-gradient(circle at 35% 30%, #f5d0fe, #9333ea 65%, #2e1065 100%);
  box-shadow: 0 0 24px rgba(168, 85, 247, 0.35);
}

.planet-3 {
  top: 22%;
  left: 12%;
  width: 28px;
  height: 28px;
  background: radial-gradient(circle at 35% 30%, #a5f3fc, #0891b2 75%, #083344 100%);
}

.asteroid {
  position: absolute;
  top: calc(var(--i) * 11% + 5%);
  left: calc(var(--i) * 12% + 4%);
  width: 6px;
  height: 6px;
  border-radius: 40% 60% 55% 45%;
  background: rgba(148, 163, 184, 0.5);
  animation: asteroid-float 10s ease-in-out infinite alternate;
  animation-delay: calc(var(--i) * -0.9s);
}

.dust-particle {
  position: absolute;
  width: 2px;
  height: 16px;
  border-radius: 999px;
  background: linear-gradient(to bottom, transparent, rgba(125, 211, 252, 0.55), transparent);
  animation: dust-fall 4s linear infinite;
  animation-delay: calc(var(--i) * -0.25s);
}

.glass-panel {
  position: relative;
  z-index: 4;
  width: min(88vw, 440px);
  padding: 36px 28px;
  border-radius: 28px;
  background: rgba(15, 23, 42, 0.58);
  border: 1px solid rgba(148, 163, 184, 0.25);
  box-shadow:
    0 24px 64px rgba(2, 6, 23, 0.65),
    inset 0 1px 0 rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(22px);
  text-align: center;
}

.panel-glow {
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.25), rgba(168, 85, 247, 0.22));
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
  -webkit-mask-composite: xor;
  padding: 1px;
  pointer-events: none;
}

.logo-container {
  position: relative;
  width: 84px;
  height: 84px;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid rgba(56, 189, 248, 0.45);
  box-shadow: 0 0 24px rgba(56, 189, 248, 0.35);
  animation: spin-slow 12s linear infinite;
}

.logo-icon {
  width: 58px;
  height: 58px;
}

.music-svg {
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 0 10px rgba(96, 165, 250, 0.5));
}

.app-name {
  margin: 0 0 18px;
  font-size: clamp(24px, 6.6vw, 34px);
  font-weight: 700;
  letter-spacing: 0.08em;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  color: #f8fafc;

  &.ligature-title {
    letter-spacing: normal;
  }

  .char {
    display: inline-block;
    animation: char-float 0.8s ease-out both;
    text-shadow: 0 0 22px rgba(56, 189, 248, 0.55);
  }
}

.loading-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.progress-track {
  width: 72%;
  height: 4px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.22);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  width: 45%;
  border-radius: inherit;
  background: linear-gradient(90deg, #38bdf8, #818cf8, #c084fc);
  animation: shimmer-bar 1.4s ease-in-out infinite;
}

.loading-text {
  margin: 0;
  font-size: 13px;
  color: rgba(226, 232, 240, 0.78);
  letter-spacing: 0.04em;
}

.warp-flash {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(224, 242, 254, 0.9) 0%, rgba(56, 189, 248, 0) 68%);
  opacity: 0;
  pointer-events: none;
  z-index: 6;

  &.active {
    animation: warp-flash-in 0.75s ease-in 1.2s forwards;
  }
}

.cosmic-fade-leave-active {
  transition: opacity 0.45s ease;
}

.cosmic-fade-leave-to {
  opacity: 0;
}

@media (max-width: 600px) {
  .glass-panel {
    width: calc(100vw - 32px);
    max-width: 380px;
    padding: 28px 20px;
  }

  .planet-1 {
    width: 56px;
    height: 56px;
  }
}

@keyframes nebula-drift {
  0% { transform: translate(0, 0) scale(1); }
  100% { transform: translate(24px, -18px) scale(1.1); }
}

@keyframes asteroid-float {
  0% { transform: translate(0, 0) rotate(0deg); }
  100% { transform: translate(12px, -16px) rotate(120deg); }
}

@keyframes dust-fall {
  0% { transform: translateY(-20vh); opacity: 0; }
  30% { opacity: 0.7; }
  100% { transform: translateY(115vh); opacity: 0; }
}

@keyframes spin-slow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes char-float {
  0% { opacity: 0; transform: translateY(10px) scale(0.9); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes shimmer-bar {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(260%); }
}

@keyframes warp-flash-in {
  0% { opacity: 0; }
  100% { opacity: 0.9; }
}
</style>
