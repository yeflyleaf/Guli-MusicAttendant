<template>
  <Transition name="ethereal-fade">
    <div v-if="visible" ref="splashContainer" class="ethereal-splash">
      <!-- 3D waving wireframe topological grid -->
      <canvas ref="gridCanvas" class="grid-canvas"></canvas>

      <!-- Floating low-poly 3D Platonic polyhedrons -->
      <canvas ref="particleCanvas" class="particle-canvas"></canvas>

      <!-- Left / right recursive Sierpinski fractals (capped depth on mobile) -->
      <div class="fractal-layer">
        <canvas ref="fractalLeftCanvas" class="fractal-canvas fractal-left"></canvas>
        <canvas ref="fractalRightCanvas" class="fractal-canvas fractal-right"></canvas>
      </div>

      <!-- 3D holographic Mobius strip -->
      <canvas ref="mobiusCanvas" class="mobius-canvas"></canvas>

      <!-- Minimal mathematical symbols -->
      <div class="math-symbols">
        <span
          v-for="(sym, idx) in mathSymbols"
          :key="sym"
          class="math-symbol"
          :style="{
            '--i': idx,
            top: `${14 + idx * 12}%`,
            left: `${10 + ((idx * 27) % 80)}%`,
          }"
        >
          {{ sym }}
        </span>
      </div>

      <!-- Frosted acrylic centerpiece with L-crosshair reticles -->
      <div ref="acrylicPanel" class="acrylic-panel" :class="{ folding: isFolding }">
        <div class="crosshair-border">
          <span class="crosshair tl"></span>
          <span class="crosshair tr"></span>
          <span class="crosshair bl"></span>
          <span class="crosshair br"></span>
        </div>

        <div class="panel-content">
          <div class="logo-container">
            <div class="logo-geometry">
              <div class="polygon poly-1"></div>
              <div class="polygon poly-2"></div>
              <div class="polygon poly-3"></div>
              <div class="polygon-core"></div>
            </div>
            <div class="holographic-halo"></div>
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
            <div class="loading-line">
              <div class="loading-progress"></div>
            </div>
            <p class="loading-text">{{ loadingText }}</p>
          </div>
        </div>
      </div>

      <!-- Recursive fractal zoom & white-horizon exit -->
      <div class="fractal-zoom-layer" :class="{ active: isFractalDiving }">
        <div class="fractal-tunnel">
          <span v-for="n in 6" :key="n" class="tunnel-layer" :style="{ '--i': n }"></span>
        </div>
        <div class="void-white"></div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSplashLifecycle } from '@/composables/useSplashLifecycle'

type PolyType = 'tetrahedron' | 'octahedron' | 'cube'

interface Polyhedron {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  rx: number
  ry: number
  rz: number
  vrx: number
  vry: number
  vrz: number
  size: number
  type: PolyType
  opacity: number
  hue: number
}

interface Vec3 {
  x: number
  y: number
  z: number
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
const gridCanvas = ref<HTMLCanvasElement | null>(null)
const particleCanvas = ref<HTMLCanvasElement | null>(null)
const mobiusCanvas = ref<HTMLCanvasElement | null>(null)
const fractalLeftCanvas = ref<HTMLCanvasElement | null>(null)
const fractalRightCanvas = ref<HTMLCanvasElement | null>(null)
const acrylicPanel = ref<HTMLElement | null>(null)

const isFolding = ref(false)
const isFractalDiving = ref(false)

const { t } = useI18n()
const mathSymbols = ['∫', '∞', 'Σ', 'π', 'φ', '∂'] as const
const loadingTexts = computed(() => [
  t('splash.ethereal.step1'),
  t('splash.ethereal.step2'),
  t('splash.ethereal.step3'),
  t('splash.ethereal.ready'),
])
const loadingTextIndex = ref(0)
const loadingText = computed(
  () => loadingTexts.value[loadingTextIndex.value] ?? t('splash.ethereal.ready'),
)

registerCanvas(gridCanvas)
registerCanvas(particleCanvas)
registerCanvas(mobiusCanvas)
registerCanvas(fractalLeftCanvas)
registerCanvas(fractalRightCanvas)

let tunnelMode = false
let tunnelIntensity = 0

function rotatePoint(p: Vec3, rx: number, ry: number, rz: number): Vec3 {
  const y1 = p.y * Math.cos(rx) - p.z * Math.sin(rx)
  const z1 = p.y * Math.sin(rx) + p.z * Math.cos(rx)
  const x2 = p.x * Math.cos(ry) + z1 * Math.sin(ry)
  const z2 = -p.x * Math.sin(ry) + z1 * Math.cos(ry)
  const x3 = x2 * Math.cos(rz) - y1 * Math.sin(rz)
  const y3 = x2 * Math.sin(rz) + y1 * Math.cos(rz)
  return { x: x3, y: y3, z: z2 }
}

function drawEdges(ctx: CanvasRenderingContext2D, vertices: Vec3[], edges: ReadonlyArray<readonly [number, number]>) {
  for (const [a, b] of edges) {
    const va = vertices[a]
    const vb = vertices[b]
    if (!va || !vb) continue
    ctx.beginPath()
    ctx.moveTo(va.x, va.y)
    ctx.lineTo(vb.x, vb.y)
    ctx.stroke()
  }
}

function initGridSystem() {
  const canvas = gridCanvas.value
  if (!canvas) return () => {}
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}

  const resize = () => {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
  resize()
  registerListener('resize', resize)

  let time = 0
  return (deltaScale: number) => {
    time += 0.012 * deltaScale
    const cols = 28
    const rows = 18
    const cw = canvas.width / cols
    const ch = canvas.height / rows

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.strokeStyle = 'rgba(130, 140, 165, 0.16)'
    ctx.lineWidth = 0.6

    for (let i = 0; i <= cols; i++) {
      ctx.beginPath()
      for (let j = 0; j <= rows; j++) {
        const wave = Math.sin(i * 0.18 + time) * Math.cos(j * 0.14 + time * 0.8) * 12
        const x = i * cw
        const y = j * ch + wave
        if (j === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }

    for (let j = 0; j <= rows; j++) {
      ctx.beginPath()
      for (let i = 0; i <= cols; i++) {
        const wave = Math.sin(i * 0.18 + time) * Math.cos(j * 0.14 + time * 0.8) * 12
        const x = i * cw
        const y = j * ch + wave
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  }
}

function initParticleSystem() {
  const canvas = particleCanvas.value
  if (!canvas) return () => {}
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}

  const resize = () => {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
  resize()
  registerListener('resize', resize)

  const polyTypes: readonly PolyType[] = ['tetrahedron', 'octahedron', 'cube']
  const list: Polyhedron[] = Array.from({ length: 24 }, (_, idx) => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    z: 0.65 + Math.random() * 0.65,
    vx: (Math.random() - 0.5) * 0.45,
    vy: (Math.random() - 0.5) * 0.45,
    rx: Math.random() * Math.PI * 2,
    ry: Math.random() * Math.PI * 2,
    rz: Math.random() * Math.PI * 2,
    vrx: 0.004 + Math.random() * 0.008,
    vry: 0.004 + Math.random() * 0.008,
    vrz: 0.004 + Math.random() * 0.008,
    size: 12 + Math.random() * 20,
    type: polyTypes[idx % polyTypes.length] ?? 'cube',
    opacity: 0.22 + Math.random() * 0.28,
    hue: 185 + (idx % 8) * 18,
  }))

  const tetraEdges = [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [3, 1]] as const
  const octaEdges = [
    [0, 1], [0, 2], [0, 3], [0, 4],
    [5, 1], [5, 2], [5, 3], [5, 4],
    [1, 2], [2, 3], [3, 4], [4, 1],
  ] as const
  const cubeEdges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ] as const

  return (deltaScale: number) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const cx = canvas.width / 2
    const cy = canvas.height / 2

    for (const p of list) {
      if (tunnelMode) {
        const pull = Math.min(1, tunnelIntensity * 0.06 * deltaScale)
        p.x += (cx - p.x) * pull
        p.y += (cy - p.y) * pull
      } else {
        p.x += p.vx * deltaScale
        p.y += p.vy * deltaScale
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1
      }

      p.rx += p.vrx * deltaScale
      p.ry += p.vry * deltaScale
      p.rz += p.vrz * deltaScale

      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.scale(p.z, p.z)
      ctx.strokeStyle = `hsla(${p.hue}, 55%, 52%, ${p.opacity})`
      ctx.lineWidth = 1.1

      if (p.type === 'tetrahedron') {
        const h = p.size * Math.sqrt(2 / 3)
        const verts = [
          { x: 0, y: -h * 0.75, z: 0 },
          { x: -p.size / 2, y: h * 0.25, z: -p.size / 3 },
          { x: p.size / 2, y: h * 0.25, z: -p.size / 3 },
          { x: 0, y: h * 0.25, z: p.size * 0.6 },
        ].map((v) => rotatePoint(v, p.rx, p.ry, p.rz))
        drawEdges(ctx, verts, tetraEdges)
      } else if (p.type === 'octahedron') {
        const s = p.size * 0.8
        const verts = [
          { x: 0, y: -s, z: 0 },
          { x: -s, y: 0, z: 0 },
          { x: 0, y: 0, z: -s },
          { x: s, y: 0, z: 0 },
          { x: 0, y: 0, z: s },
          { x: 0, y: s, z: 0 },
        ].map((v) => rotatePoint(v, p.rx, p.ry, p.rz))
        drawEdges(ctx, verts, octaEdges)
      } else {
        const s = p.size * 0.55
        const verts = [
          { x: -s, y: -s, z: -s },
          { x: s, y: -s, z: -s },
          { x: s, y: s, z: -s },
          { x: -s, y: s, z: -s },
          { x: -s, y: -s, z: s },
          { x: s, y: -s, z: s },
          { x: s, y: s, z: s },
          { x: -s, y: s, z: s },
        ].map((v) => rotatePoint(v, p.rx, p.ry, p.rz))
        drawEdges(ctx, verts, cubeEdges)
      }

      ctx.restore()
    }
  }
}

function initMobiusSystem() {
  const canvas = mobiusCanvas.value
  if (!canvas) return () => {}
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}

  const resize = () => {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
  resize()
  registerListener('resize', resize)

  let time = 0
  return (deltaScale: number) => {
    time += 0.008 * deltaScale
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    const cx = canvas.width / 2
    const cy = canvas.height / 2
    const R = Math.min(canvas.width, canvas.height) * 0.28
    const r = R * 0.16
    const segments = 90

    for (let strip = -2; strip <= 2; strip++) {
      ctx.beginPath()
      const offset = (strip / 2) * r
      for (let i = 0; i <= segments; i++) {
        const t = (i / segments) * Math.PI * 2
        const halfT = t / 2 + time
        const x = (R + offset * Math.cos(halfT)) * Math.cos(t)
        const y = (R + offset * Math.cos(halfT)) * Math.sin(t)
        const z = offset * Math.sin(halfT)

        const rotX = 0.35
        const y2 = y * Math.cos(rotX) - z * Math.sin(rotX)
        const z2 = y * Math.sin(rotX) + z * Math.cos(rotX)
        const scale = 500 / (500 + z2)
        const sx = cx + x * scale
        const sy = cy + y2 * scale

        if (i === 0) ctx.moveTo(sx, sy)
        else ctx.lineTo(sx, sy)
      }

      const hue = (195 + strip * 28 + time * 45) % 360
      ctx.strokeStyle = `hsla(${hue}, 65%, 56%, 0.34)`
      ctx.lineWidth = 0.9
      ctx.stroke()
    }
  }
}

function initFractalSystem(canvas: HTMLCanvasElement | null, side: 'left' | 'right') {
  if (!canvas) return () => {}
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}

  const isMobile = window.innerWidth < 768
  const maxDepth = isMobile ? 5 : 7

  const resize = () => {
    const mobileNow = window.innerWidth < 768
    canvas.width = mobileNow ? 150 : 260
    canvas.height = window.innerHeight
  }
  resize()
  registerListener('resize', resize)

  let time = 0
  const drawSierpinski = (x: number, y: number, size: number, curr: number, limit: number) => {
    if (curr > limit || curr > maxDepth) return
    const h = (size * Math.sqrt(3)) / 2
    const opacity = 0.14 + (1 - curr / maxDepth) * 0.2

    ctx.strokeStyle = `rgba(90, 100, 130, ${opacity})`
    ctx.lineWidth = 0.6
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + size, y)
    ctx.lineTo(x + size / 2, y - h)
    ctx.closePath()
    ctx.stroke()

    if (curr < limit) {
      drawSierpinski(x, y, size / 2, curr + 1, limit)
      drawSierpinski(x + size / 2, y, size / 2, curr + 1, limit)
      drawSierpinski(x + size / 4, y - h / 2, size / 2, curr + 1, limit)
    }
  }

  return (deltaScale: number) => {
    time += 0.025 * deltaScale
    const depth = Math.min(maxDepth, Math.floor(time) % (maxDepth + 3))
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const size = Math.min(canvas.width - 20, 210)
    const startX = side === 'left' ? 10 : Math.max(8, canvas.width - size - 10)
    drawSierpinski(startX, canvas.height * 0.72, size, 0, depth)
  }
}

function triggerFractalDive() {
  isFolding.value = true
  trackTimeout(() => {
    isFractalDiving.value = true
    tunnelMode = true
    const start = Date.now()
    const dur = 1350

    const anim = () => {
      const p = Math.min((Date.now() - start) / dur, 1)
      tunnelIntensity = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
      if (p < 1) {
        trackRaf(anim)
      }
    }
    anim()

    if (acrylicPanel.value) {
      acrylicPanel.value.style.transition = 'all 0.8s ease-in 0.35s'
      acrylicPanel.value.style.opacity = '0'
      acrylicPanel.value.style.transform = 'scale(0.84) rotateX(12deg)'
    }
  }, 400)
}

onMounted(() => {
  const gridRender = initGridSystem()
  const particleRender = initParticleSystem()
  const mobiusRender = initMobiusSystem()
  const leftRender = initFractalSystem(fractalLeftCanvas.value, 'left')
  const rightRender = initFractalSystem(fractalRightCanvas.value, 'right')

  startFrameLoop((deltaScale) => {
    gridRender(deltaScale)
    particleRender(deltaScale)
    mobiusRender(deltaScale)
    leftRender(deltaScale)
    rightRender(deltaScale)
  })

  trackInterval(() => {
    loadingTextIndex.value = (loadingTextIndex.value + 1) % loadingTexts.value.length
  }, 650)

  void runSequence({
    minDisplayMs: 1900,
    exitDurationMs: 1850,
    disabled: props.disabled,
    onTriggerExit: triggerFractalDive,
    onFinished: () => emit('finished'),
  })
})
</script>

<style lang="scss" scoped>
.ethereal-splash {
  position: absolute;
  inset: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(155deg, #f5f7fa 0%, #e0e5ec 100%);
  color: #1e293b;
}

.grid-canvas,
.particle-canvas,
.mobius-canvas,
.fractal-layer,
.math-symbols,
.fractal-zoom-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.fractal-canvas {
  position: absolute;
  top: 0;
  bottom: 0;

  &.fractal-left {
    left: 0;
  }

  &.fractal-right {
    right: 0;
  }
}

.math-symbol {
  position: absolute;
  font-size: 24px;
  font-family: serif;
  color: rgba(100, 116, 139, 0.25);
  animation: symbol-drift 9s ease-in-out infinite alternate;
  animation-delay: calc(var(--i) * -1.1s);
}

.acrylic-panel {
  position: relative;
  z-index: 4;
  width: min(88vw, 440px);
  padding: 36px 28px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow:
    0 24px 60px rgba(80, 85, 100, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(22px);
  text-align: center;
}

.crosshair {
  position: absolute;
  width: 12px;
  height: 12px;
  border-color: rgba(51, 65, 85, 0.45);
  border-style: solid;
  border-width: 0;

  &.tl { top: 10px; left: 10px; border-top-width: 2px; border-left-width: 2px; }
  &.tr { top: 10px; right: 10px; border-top-width: 2px; border-right-width: 2px; }
  &.bl { bottom: 10px; left: 10px; border-bottom-width: 2px; border-left-width: 2px; }
  &.br { bottom: 10px; right: 10px; border-bottom-width: 2px; border-right-width: 2px; }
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

.logo-geometry {
  position: relative;
  width: 68px;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.polygon {
  position: absolute;
  inset: 0;
  border: 1.5px solid rgba(51, 65, 85, 0.55);
  border-radius: 14px;
  animation: poly-spin 12s linear infinite;

  &.poly-2 {
    inset: 8px;
    border-color: rgba(6, 182, 212, 0.55);
    animation-direction: reverse;
  }

  &.poly-3 {
    inset: 16px;
    border-color: rgba(168, 85, 247, 0.55);
  }
}

.polygon-core {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: linear-gradient(135deg, #06b6d4, #a855f7);
}

.app-name {
  margin: 0 0 18px;
  font-size: clamp(24px, 6.6vw, 34px);
  font-weight: 700;
  letter-spacing: 0.08em;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  color: #0f172a;

  &.ligature-title {
    letter-spacing: normal;
  }

  .char {
    display: inline-block;
  }
}

.loading-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.loading-line {
  width: 72%;
  height: 3px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.25);
  overflow: hidden;
}

.loading-progress {
  width: 45%;
  height: 100%;
  background: linear-gradient(90deg, #06b6d4, #ec4899, #eab308);
  animation: prism-slide 1.3s ease-in-out infinite;
}

.loading-text {
  margin: 0;
  font-size: 13px;
  color: #475569;
}

.tunnel-layer {
  position: absolute;
  left: 50%;
  top: 50%;
  width: calc(var(--i) * 52px);
  height: calc(var(--i) * 52px);
  border: 1.5px solid rgba(56, 189, 248, 0.4);
  border-radius: 18px;
  transform: translate(-50%, -50%) scale(0.3);
  opacity: 0;
}

.fractal-zoom-layer.active .tunnel-layer {
  animation: tunnel-zoom 1.4s ease-in forwards;
}

.void-white {
  position: absolute;
  inset: 0;
  background: #ffffff;
  opacity: 0;
}

.fractal-zoom-layer.active .void-white {
  animation: white-horizon 0.6s ease-in 0.9s forwards;
}

.ethereal-fade-leave-active {
  transition: opacity 0.45s ease;
}

.ethereal-fade-leave-to {
  opacity: 0;
}

@media (max-width: 600px) {
  .acrylic-panel {
    width: calc(100vw - 32px);
    max-width: 380px;
    padding: 28px 20px;
  }
}

@keyframes symbol-drift {
  0% { transform: translateY(0px); }
  100% { transform: translateY(-16px); }
}

@keyframes poly-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes prism-slide {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(250%); }
}

@keyframes tunnel-zoom {
  0% { opacity: 0.7; transform: translate(-50%, -50%) scale(0.25) rotate(0deg); }
  100% { opacity: 0; transform: translate(-50%, -50%) scale(4.2) rotate(90deg); }
}

@keyframes white-horizon {
  0% { opacity: 0; }
  100% { opacity: 0.95; }
}
</style>
