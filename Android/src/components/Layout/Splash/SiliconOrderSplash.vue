<template>
  <Transition name="silicon-fade">
    <div v-if="visible" ref="splashContainer" class="silicon-splash">
      <!-- Motherboard trace network -->
      <div class="motherboard-bg">
        <div class="chip-base"></div>
        <div class="pulse-line pulse-h h1"></div>
        <div class="pulse-line pulse-h h2"></div>
        <div class="pulse-line pulse-v v1"></div>
        <div class="pulse-line pulse-v v2"></div>
      </div>

      <!-- Binary rain matrix canvas -->
      <canvas ref="binaryCanvas" class="binary-canvas"></canvas>

      <!-- CRT scanline sweep -->
      <div class="scanline-layer">
        <div class="scanline"></div>
      </div>

      <!-- Silicon wafer center terminal panel -->
      <div ref="waferPanel" class="wafer-panel" :class="{ overclocking: isOverclocking }">
        <div class="panel-content">
          <div class="logo-container">
            <div class="cpu-core">
              <div class="core-ring ring-1"></div>
              <div class="core-ring ring-2"></div>
              <div class="core-center"></div>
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
            <div class="terminal-line">
              <span class="line-number">001</span>
              <span class="terminal-text">{{ loadingText }}</span>
              <span class="terminal-cursor"></span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill"></div>
            </div>
            <div class="system-logs">
              <div v-for="(log, idx) in visibleLogs" :key="idx" class="log-line">
                {{ log }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Overclock singularity + CRT shutdown beam -->
      <div class="overclock-layer" :class="{ active: isOverclocking }">
        <div class="crt-effect"></div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSplashLifecycle } from '@/composables/useSplashLifecycle'

interface BinaryDrop {
  x: number
  y: number
  char: string
  size: number
  opacity: number
  speed: number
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
  startFrameLoop,
  registerListener,
  registerCanvas,
  runSequence,
} = useSplashLifecycle()

const splashContainer = ref<HTMLElement | null>(null)
const binaryCanvas = ref<HTMLCanvasElement | null>(null)
const waferPanel = ref<HTMLElement | null>(null)

const { t } = useI18n()
const isOverclocking = ref(false)
const loadingTexts = computed(() => [
  t('splash.silicon.step1'),
  t('splash.silicon.step2'),
  t('splash.silicon.step3'),
  t('splash.silicon.ready'),
])
const loadingTextIndex = ref(0)
const loadingText = computed(
  () => loadingTexts.value[loadingTextIndex.value] ?? t('splash.silicon.ready'),
)

const systemLogs = computed(() => [
  t('splash.silicon.log1'),
  t('splash.silicon.log2'),
  t('splash.silicon.log3'),
  t('splash.silicon.log4'),
])
const currentLogIdx = ref(0)
const visibleLogs = computed(() => systemLogs.value.slice(0, currentLogIdx.value + 1))

registerCanvas(binaryCanvas)
let speedFactor = 1

function initBinarySystem() {
  const canvas = binaryCanvas.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const resizeCanvas = () => {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
  resizeCanvas()
  registerListener('resize', resizeCanvas)

  const createDrop = (randomY: boolean): BinaryDrop => ({
    x: Math.random() * canvas.width,
    y: randomY ? Math.random() * canvas.height : -20,
    char: Math.random() > 0.5 ? '1' : '0',
    size: 11 + Math.random() * 10,
    opacity: 0.25 + Math.random() * 0.5,
    speed: 1.8 + Math.random() * 3.5,
  })

  const drops: BinaryDrop[] = Array.from({ length: 110 }, () => createDrop(true))

  startFrameLoop((deltaScale) => {
    ctx.fillStyle = 'rgba(10, 10, 10, 0.25)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    for (const d of drops) {
      d.y += d.speed * speedFactor * deltaScale
      if (d.y > canvas.height + 20) {
        Object.assign(d, createDrop(false))
      }

      ctx.save()
      ctx.globalAlpha = d.opacity
      ctx.font = `bold ${d.size}px monospace`
      ctx.fillStyle = d.char === '1' ? '#00ff41' : '#00dbff'
      ctx.fillText(d.char, d.x, d.y)
      ctx.restore()
    }
  })
}

function triggerOverclock() {
  isOverclocking.value = true
  speedFactor = 4.2

  if (waferPanel.value) {
    waferPanel.value.style.transition = 'all 0.55s ease-in 0.85s'
    waferPanel.value.style.boxShadow = '0 0 50px rgba(0, 255, 65, 0.7)'
    waferPanel.value.style.opacity = '0'
    waferPanel.value.style.transform = 'scale(0.92)'
  }
}

onMounted(() => {
  initBinarySystem()

  trackInterval(() => {
    loadingTextIndex.value = (loadingTextIndex.value + 1) % loadingTexts.value.length
  }, 600)

  trackInterval(() => {
    if (currentLogIdx.value < systemLogs.value.length - 1) {
      currentLogIdx.value++
    }
  }, 420)

  void runSequence({
    minDisplayMs: 1850,
    exitDurationMs: 1650,
    disabled: props.disabled,
    onTriggerExit: triggerOverclock,
    onFinished: () => emit('finished'),
  })
})
</script>

<style lang="scss" scoped>
.silicon-splash {
  position: absolute;
  inset: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0a0a0a;
  color: #e2e8f0;
}

.motherboard-bg,
.binary-canvas,
.scanline-layer,
.overclock-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.chip-base {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 50% 50%, rgba(0, 255, 65, 0.08) 0%, #001a1a 60%, #0a0a0a 100%);
  background-image:
    linear-gradient(rgba(0, 255, 65, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 219, 255, 0.05) 1px, transparent 1px);
  background-size: 32px 32px;
}

.pulse-line {
  position: absolute;
  background: linear-gradient(90deg, transparent, rgba(0, 255, 65, 0.45), rgba(0, 219, 255, 0.45), transparent);
  opacity: 0.4;
}

.pulse-h {
  left: 0;
  right: 0;
  height: 1px;
  &.h1 { top: 24%; }
  &.h2 { bottom: 24%; }
}

.pulse-v {
  top: 0;
  bottom: 0;
  width: 1px;
  &.v1 { left: 22%; background: linear-gradient(180deg, transparent, rgba(0, 219, 255, 0.4), transparent); }
  &.v2 { right: 22%; background: linear-gradient(180deg, transparent, rgba(0, 255, 65, 0.4), transparent); }
}

.scanline {
  position: absolute;
  left: 0;
  right: 0;
  height: 3px;
  background: rgba(0, 255, 65, 0.25);
  box-shadow: 0 0 16px rgba(0, 255, 65, 0.5);
  animation: scan-sweep 4s linear infinite;
}

.wafer-panel {
  position: relative;
  z-index: 4;
  width: min(88vw, 440px);
  padding: 34px 26px;
  border-radius: 16px;
  background: rgba(6, 16, 16, 0.88);
  border: 1px solid rgba(0, 255, 65, 0.42);
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.85),
    0 0 28px rgba(0, 219, 255, 0.18);
  text-align: center;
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

.cpu-core {
  position: relative;
  width: 68px;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.core-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px dashed #00ff41;
  animation: core-spin 8s linear infinite;

  &.ring-2 {
    inset: 10px;
    border-color: #00dbff;
    animation-direction: reverse;
    animation-duration: 5s;
  }
}

.core-center {
  width: 22px;
  height: 22px;
  border-radius: 4px;
  background: linear-gradient(135deg, #00ff41, #00dbff);
  box-shadow: 0 0 18px rgba(0, 255, 65, 0.65);
}

.app-name {
  margin: 0 0 18px;
  font-size: clamp(23px, 6.4vw, 32px);
  font-weight: 700;
  letter-spacing: 0.08em;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  color: #ffffff;
  font-family: monospace;

  &.ligature-title {
    letter-spacing: normal;
    font-family: inherit;
  }

  .char {
    display: inline-block;
    text-shadow: 0 0 16px rgba(0, 255, 65, 0.6);
  }
}

.loading-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.terminal-line {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: monospace;
  font-size: 13px;
  color: #00ff41;
}

.line-number {
  color: #00dbff;
  opacity: 0.8;
}

.terminal-cursor {
  width: 7px;
  height: 14px;
  background: #00ff41;
  animation: blink-cursor 0.8s steps(2) infinite;
}

.progress-bar {
  width: 74%;
  height: 4px;
  border-radius: 999px;
  background: rgba(0, 255, 65, 0.16);
  overflow: hidden;
}

.progress-fill {
  width: 48%;
  height: 100%;
  background: linear-gradient(90deg, #00ff41, #00dbff);
  animation: matrix-flow 1.2s linear infinite;
}

.system-logs {
  width: 100%;
  margin-top: 6px;
  text-align: start;
  font-family: monospace;
  font-size: 11px;
  color: rgba(0, 219, 255, 0.78);
  line-height: 1.5;
}

.crt-effect {
  position: absolute;
  inset: 0;
  background: #ffffff;
  opacity: 0;
}

.overclock-layer.active .crt-effect {
  animation: crt-shutdown 0.55s ease-out 1.05s forwards;
}

.silicon-fade-leave-active {
  transition: opacity 0.45s ease;
}

.silicon-fade-leave-to {
  opacity: 0;
}

@media (max-width: 600px) {
  .wafer-panel {
    width: calc(100vw - 32px);
    max-width: 380px;
    padding: 26px 18px;
  }
}

@keyframes scan-sweep {
  0% { top: -4%; }
  100% { top: 104%; }
}

@keyframes core-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes blink-cursor {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

@keyframes matrix-flow {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(250%); }
}

@keyframes crt-shutdown {
  0% { opacity: 0; transform: scaleY(1); }
  45% { opacity: 0.9; transform: scaleY(0.02); }
  100% { opacity: 0.95; transform: scaleY(0); }
}
</style>
