<template>
  <section
    ref="rootRef"
    class="orbital-constellation"
    :class="{
      'is-playing': isPlaying,
      'is-light': isLight,
      'is-rtl': isRtl,
      'paused-anim': isLowMemoryMode,
    }"
  >
    <!-- Living Acoustic Astrolabe & Multi-Strand Harmonic Network -->
    <svg
      class="constellation-svg"
      viewBox="0 0 360 236"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="nebulaCoreWash" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="var(--primary-color)" stop-opacity="0.2" />
          <stop offset="52%" stop-color="var(--accent-color)" stop-opacity="0.09" />
          <stop offset="100%" stop-color="var(--accent-color)" stop-opacity="0" />
        </radialGradient>

        <linearGradient id="ribbonPrimaryGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="var(--primary-color)" stop-opacity="0.68" />
          <stop offset="50%" stop-color="var(--accent-color)" stop-opacity="0.82" />
          <stop offset="100%" stop-color="var(--primary-color)" stop-opacity="0.68" />
        </linearGradient>

        <linearGradient id="ribbonBloomGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="var(--primary-color)" stop-opacity="0.35" />
          <stop offset="50%" stop-color="var(--accent-color)" stop-opacity="0.55" />
          <stop offset="100%" stop-color="var(--primary-color)" stop-opacity="0.35" />
        </linearGradient>

        <linearGradient id="cometTrailGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="var(--primary-light)" stop-opacity="0.95" />
          <stop
            offset="50%"
            :stop-color="isLight ? 'var(--primary-color)' : '#ffffff'"
            stop-opacity="1"
          />
          <stop offset="100%" stop-color="var(--accent-color)" stop-opacity="0.95" />
        </linearGradient>

        <linearGradient id="astrolabeRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="var(--primary-color)" stop-opacity="0.52" />
          <stop offset="50%" stop-color="var(--accent-color)" stop-opacity="0.16" />
          <stop offset="100%" stop-color="var(--primary-color)" stop-opacity="0.48" />
        </linearGradient>

        <linearGradient id="harmonicBarGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" :stop-color="isLight ? 'var(--primary-color)' : 'var(--primary-light)'" />
          <stop offset="100%" stop-color="var(--accent-color)" />
        </linearGradient>
      </defs>

      <!-- Layer 1: Ambient Nebula Soundfield -->
      <circle cx="196" cy="118" r="88" fill="url(#nebulaCoreWash)" />

      <!-- Layer 2: Precision Broken Astrolabe Compass -->
      <g class="astrolabe-layer">
        <!-- Outer segmented orbital arcs -->
        <g class="astrolabe-rot-cw">
          <path
            d="M 114 48 A 108 108 0 0 1 280 50"
            fill="none"
            stroke="url(#astrolabeRingGrad)"
            stroke-width="1"
            stroke-linecap="round"
            stroke-dasharray="4 6"
          />
          <path
            d="M 294 164 A 108 108 0 0 1 118 192"
            fill="none"
            stroke="url(#astrolabeRingGrad)"
            stroke-width="0.9"
            stroke-linecap="round"
          />
          <circle cx="280" cy="50" r="1.8" class="astrolabe-bead" />
          <circle cx="118" cy="192" r="1.8" class="astrolabe-bead" />
        </g>

        <!-- Mid counter-rotating segmented ring -->
        <g class="astrolabe-rot-ccw">
          <path
            d="M 134 62 A 84 84 0 0 1 264 68"
            fill="none"
            stroke="url(#astrolabeRingGrad)"
            stroke-width="0.85"
            stroke-linecap="round"
          />
          <path
            d="M 272 152 A 84 84 0 0 1 130 168"
            fill="none"
            stroke="url(#astrolabeRingGrad)"
            stroke-width="0.85"
            stroke-linecap="round"
            stroke-dasharray="2 5"
          />
          <circle cx="134" cy="62" r="1.5" class="astrolabe-bead accent" />
          <circle cx="272" cy="152" r="1.5" class="astrolabe-bead accent" />
        </g>

        <!-- 36-tick precision vernier strobe ring -->
        <g class="astrolabe-ticks">
          <line
            v-for="(tick, idx) in ASTROLABE_TICKS"
            :key="idx"
            :x1="tick.x1"
            :y1="tick.y1"
            :x2="tick.x2"
            :y2="tick.y2"
            class="vernier-tick"
            :class="{ major: tick.major }"
          />
        </g>

        <!-- Inner filigree rosette -->
        <g class="astrolabe-rosette">
          <path
            d="M 196 87 A 31 31 0 0 1 223 133"
            fill="none"
            stroke="url(#ribbonPrimaryGrad)"
            stroke-width="1"
            stroke-linecap="round"
          />
          <path
            d="M 212 144 A 31 31 0 0 1 167 128"
            fill="none"
            stroke="url(#ribbonPrimaryGrad)"
            stroke-width="1"
            stroke-linecap="round"
          />
          <path
            d="M 169 102 A 31 31 0 0 1 184 89"
            fill="none"
            stroke="url(#ribbonPrimaryGrad)"
            stroke-width="1"
            stroke-linecap="round"
          />
          <circle cx="196" cy="118" r="19" fill="none" class="rosette-inner-ring" />
          <circle cx="223" cy="133" r="1.5" class="astrolabe-bead" />
          <circle cx="167" cy="128" r="1.5" class="astrolabe-bead accent" />
        </g>

        <!-- Playback-reactive outward acoustic ripples -->
        <circle cx="196" cy="118" r="20" class="acoustic-ripple ripple-a" />
        <circle cx="196" cy="118" r="20" class="acoustic-ripple ripple-b" />

        <!-- Central living acoustic resonance chamber (phase crescents, Lissajous ribbon & 5 harmonic bars) -->
        <g class="center-harmonic-emblem">
          <path
            d="M 185.5 107.8 A 14.5 14.5 0 0 0 185.5 128.2"
            fill="none"
            stroke="url(#ribbonPrimaryGrad)"
            class="center-phase-arc"
          />
          <path
            d="M 206.5 107.8 A 14.5 14.5 0 0 1 206.5 128.2"
            fill="none"
            stroke="url(#ribbonPrimaryGrad)"
            class="center-phase-arc"
          />
          <path
            d="M 185 118 C 189 109, 193 109, 196 118 C 199 127, 203 127, 207 118"
            fill="none"
            class="lissajous-strand strand-a"
          />
          <path
            d="M 185 118 C 189 127, 193 127, 196 118 C 199 109, 203 109, 207 118"
            fill="none"
            class="lissajous-strand strand-b"
          />
          <rect
            v-for="(bar, idx) in HARMONIC_BARS"
            :key="`hbar-${idx}`"
            :x="bar.x"
            :y="bar.y"
            width="2"
            :height="bar.h"
            rx="1"
            fill="url(#harmonicBarGrad)"
            :style="{ '--bar-delay': `${bar.delay}s` }"
            class="harmonic-bar"
            :class="{ peak: bar.peak }"
          />
        </g>
      </g>

      <!-- Layer 3: Multi-Strand Intertwined Soundwave Bridges & Comet Pulses -->
      <g class="bridges-layer">
        <!-- Diagonal gossamer constellation axes passing through center -->
        <path
          d="M 116 102 Q 160 112 196 118 T 252 152"
          fill="none"
          class="axis-thread"
        />
        <path
          d="M 258 86 Q 224 102 196 118 T 152 158"
          fill="none"
          class="axis-thread"
        />

        <!-- 1. Upper Soundwave Bridge (Local Music -> Favorites) -->
        <path
          d="M 126 56 C 152 34, 170 74, 194 48 C 214 28, 228 64, 248 50"
          fill="none"
          stroke="url(#ribbonBloomGrad)"
          class="ribbon-bloom"
        />
        <path
          d="M 126 62 C 156 78, 178 32, 206 58 C 222 72, 236 42, 250 54"
          fill="none"
          stroke="url(#ribbonPrimaryGrad)"
          class="ribbon-echo"
        />
        <path
          d="M 126 56 C 152 34, 170 74, 194 48 C 214 28, 228 64, 248 50"
          fill="none"
          stroke="url(#ribbonPrimaryGrad)"
          class="ribbon-primary"
        />
        <path
          d="M 126 56 C 152 34, 170 74, 194 48 C 214 28, 228 64, 248 50"
          fill="none"
          stroke="url(#cometTrailGrad)"
          pathLength="100"
          class="comet-pulse comet-a"
        />

        <!-- 2. Right Melodic Ribbon (Favorites -> Playlists) -->
        <path
          d="M 286 98 C 276 112, 298 122, 286 136"
          fill="none"
          stroke="url(#ribbonBloomGrad)"
          class="ribbon-bloom"
        />
        <path
          d="M 293 100 C 303 114, 279 124, 291 135"
          fill="none"
          stroke="url(#ribbonPrimaryGrad)"
          class="ribbon-echo"
        />
        <path
          d="M 286 98 C 276 112, 298 122, 286 136"
          fill="none"
          stroke="url(#ribbonPrimaryGrad)"
          class="ribbon-primary"
        />
        <path
          d="M 286 98 C 276 112, 298 122, 286 136"
          fill="none"
          stroke="url(#cometTrailGrad)"
          pathLength="100"
          class="comet-pulse comet-b"
        />

        <!-- 3. Lower Harmonic Wave Bridge (Recently Played -> Playlists) -->
        <path
          d="M 164 188 C 188 170, 214 204, 242 180"
          fill="none"
          stroke="url(#ribbonBloomGrad)"
          class="ribbon-bloom"
        />
        <path
          d="M 165 182 C 192 200, 216 168, 241 186"
          fill="none"
          stroke="url(#ribbonPrimaryGrad)"
          class="ribbon-echo"
        />
        <path
          d="M 164 188 C 188 170, 214 204, 242 180"
          fill="none"
          stroke="url(#ribbonPrimaryGrad)"
          class="ribbon-primary"
        />
        <path
          d="M 164 188 C 188 170, 214 204, 242 180"
          fill="none"
          stroke="url(#cometTrailGrad)"
          pathLength="100"
          class="comet-pulse comet-c"
        />

        <!-- 4. Left Orbital Tether (Local Music -> Recently Played) -->
        <path
          d="M 96 126 C 102 138, 108 144, 118 150"
          fill="none"
          stroke="url(#ribbonBloomGrad)"
          class="ribbon-bloom"
        />
        <path
          d="M 91 128 C 96 142, 104 150, 114 154"
          fill="none"
          stroke="url(#ribbonPrimaryGrad)"
          class="ribbon-echo"
        />
        <path
          d="M 96 126 C 102 138, 108 144, 118 150"
          fill="none"
          stroke="url(#ribbonPrimaryGrad)"
          class="ribbon-primary"
        />
        <path
          d="M 96 126 C 102 138, 108 144, 118 150"
          fill="none"
          stroke="url(#cometTrailGrad)"
          pathLength="100"
          class="comet-pulse comet-d"
        />
      </g>

      <!-- Layer 4: Waypoint Docking Nodes & Musical-Acoustic Resonance Markers -->
      <g class="nodes-layer">
        <g v-for="(node, idx) in ORBIT_NODES" :key="`node-${idx}`">
          <circle :cx="node.x" :cy="node.y" r="2.6" class="dock-ring" />
          <circle :cx="node.x" :cy="node.y" r="1.25" class="dock-core" />
        </g>

        <!-- Upper & lower wave crest acoustic antinodes -->
        <g
          v-for="(an, idx) in WAVE_ANTINODES"
          :key="`antinode-${idx}`"
          class="wave-antinode"
          :style="{ '--antinode-delay': `${an.delay}s` }"
        >
          <circle
            :cx="an.x"
            :cy="an.y"
            r="4.8"
            class="antinode-halo"
            :style="{ transformOrigin: `${an.x}px ${an.y}px` }"
          />
          <circle :cx="an.x" :cy="an.y" r="1.9" class="antinode-pearl" />
          <line :x1="an.x - 8" :y1="an.y" :x2="an.x - 5.6" :y2="an.y" class="antinode-tick" />
          <line :x1="an.x + 5.6" :y1="an.y" :x2="an.x + 8" :y2="an.y" class="antinode-tick" />
        </g>

        <!-- Left astrolabe flank: sculpted miniature eighth-note glyph -->
        <g class="musical-glyph glyph-note" style="transform-origin: 152px 115px">
          <ellipse
            cx="150.2"
            cy="119.2"
            rx="2.5"
            ry="1.75"
            transform="rotate(-24 150.2 119.2)"
            class="note-fill"
          />
          <path
            d="M 152.3 118.4 L 152.3 110.4 C 154.7 110.9 156.1 112.4 155.7 114.3"
            fill="none"
            class="note-stroke"
          />
        </g>

        <!-- Right astrolabe flank: miniature 3-bar harmonic frequency triad -->
        <g class="musical-glyph glyph-triad" style="transform-origin: 246px 112px">
          <rect x="242.4" y="110.2" width="1.5" height="3.6" rx="0.75" class="note-fill" />
          <rect x="245.25" y="108.4" width="1.5" height="7.2" rx="0.75" class="note-fill accent" />
          <rect x="248.1" y="110.2" width="1.5" height="3.6" rx="0.75" class="note-fill" />
        </g>
      </g>
    </svg>

    <!-- 1. Local Music Primary Planet (Bass / Kick Radial Bar Chart) -->
    <div class="planet-anchor anchor-local">
      <canvas ref="localCanvasRef" class="planet-eq-canvas eq-local" aria-hidden="true"></canvas>
      <button
        type="button"
        class="orbit-planet planet-local"
        @click="emit('navigate', '/local-music')"
      >
        <span class="planet-rim-sweep" aria-hidden="true"></span>
        <span class="planet-icon-badge">
          <FileMusic :size="17" />
        </span>
        <span class="planet-val-lg">{{ musicCount }}</span>
        <span class="planet-label truncate">{{ $t('nav.localMusic') }}</span>
      </button>

      <div v-if="collageCovers.length > 0" class="orbit-moons" aria-hidden="true">
        <div
          v-for="(url, idx) in collageCovers"
          :key="idx"
          class="moon-disc"
          :style="{ '--moon-idx': idx }"
        >
          <img :src="url" alt="" loading="lazy" />
        </div>
      </div>

      <button
        v-if="musicCount > 0"
        type="button"
        class="planet-quick-play"
        :aria-label="$t('localMusic.playAll')"
        @click="emit('quickPlay')"
      >
        <Play :size="13" class="play-nudge" />
      </button>
    </div>

    <!-- 2. Favorites Accent Planet (Vocal / Mid-High Radial Bar Chart) -->
    <div class="planet-anchor anchor-fav">
      <canvas ref="favCanvasRef" class="planet-eq-canvas eq-fav" aria-hidden="true"></canvas>
      <button
        type="button"
        class="orbit-planet planet-fav"
        @click="emit('navigate', '/favorites')"
      >
        <span class="planet-rim-sweep accent-sweep" aria-hidden="true"></span>
        <Star :size="16" class="planet-accent-icon" />
        <span class="planet-val-md">{{ favoriteCount }}</span>
        <span class="planet-label truncate">{{ $t('nav.favorites') }}</span>
      </button>
    </div>

    <!-- 3. Recently Played Satellite (Snare / Low-Mid Radial Bar Chart) -->
    <div class="planet-anchor anchor-recent">
      <canvas ref="recentCanvasRef" class="planet-eq-canvas eq-recent" aria-hidden="true"></canvas>
      <button
        type="button"
        class="orbit-planet planet-recent"
        @click="emit('navigate', '/recently-played')"
      >
        <span class="satellite-beacon beacon-a" aria-hidden="true"></span>
        <Clock :size="15" class="planet-sub-icon" />
        <span class="planet-val-sm">{{ recentCount }}</span>
        <span class="planet-label-xs truncate">{{ $t('nav.recentlyPlayed') }}</span>
      </button>
    </div>

    <!-- 4. Playlists Satellite (Treble / Sparkle Radial Bar Chart) -->
    <div class="planet-anchor anchor-playlists">
      <canvas
        ref="playlistsCanvasRef"
        class="planet-eq-canvas eq-playlists"
        aria-hidden="true"
      ></canvas>
      <button
        type="button"
        class="orbit-planet planet-playlists"
        @click="emit('navigate', '/playlists')"
      >
        <span class="satellite-beacon beacon-b" aria-hidden="true"></span>
        <ListMusic :size="15" class="planet-sub-icon" />
        <span class="planet-val-sm">{{ playlistCount }}</span>
        <span class="planet-label-xs truncate">{{ $t('nav.playlists') }}</span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { Clock, FileMusic, ListMusic, Play, Star } from 'lucide-vue-next'
import { computed, nextTick, onMounted, onUnmounted, ref, watch, type Ref } from 'vue'
import { latestVisualizerFrame, setVisualizerDemand } from '@/composables/useAudioEngine'
import { paletteVersion } from '@/composables/useDynamicTheme'
import { isLowMemoryMode } from '@/composables/useMemoryOptimization'
import { audioBridge } from '@/services/bridge'
import { useSettingsStore } from '@/stores/settings.store'
import {
  sampleFallbackRadialBars,
  sampleRadialSpectrumBars,
  stepEnvelope,
  type RadialRingSpec,
} from '@/utils/audio-bands'
import {
  computeDeltaSeconds,
  DEFAULT_FRAME_RATE,
  getFrameIntervalThresholdMs,
  normalizeFrameRate,
} from '@/utils/frame-rate'

const props = defineProps<{
  musicCount: number
  favoriteCount: number
  recentCount: number
  playlistCount: number
  collageCovers: string[]
  isPlaying?: boolean
  isActive?: boolean
  isLight: boolean
  isRtl: boolean
}>()

const emit = defineEmits<{
  navigate: [path: string]
  quickPlay: []
}>()

const settingsStore = useSettingsStore()
const rootRef = ref<HTMLElement | null>(null)
const localCanvasRef = ref<HTMLCanvasElement | null>(null)
const favCanvasRef = ref<HTMLCanvasElement | null>(null)
const recentCanvasRef = ref<HTMLCanvasElement | null>(null)
const playlistsCanvasRef = ref<HTMLCanvasElement | null>(null)

const isPageVisible = ref(typeof document === 'undefined' ? true : !document.hidden)
const prefersReducedMotion =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false

const shouldAnimateBeat = computed(
  () =>
    Boolean(props.isPlaying) &&
    (props.isActive ?? true) &&
    !isLowMemoryMode.value &&
    isPageVisible.value &&
    !prefersReducedMotion,
)

interface PlanetEqRingConfig {
  canvasRef: Ref<HTMLCanvasElement | null>
  cssSize: number
  innerR: number
  minBarLen: number
  maxBarLen: number
  lineWidth: number
  accentDominant: boolean
  startAngleRad: number
  spec: RadialRingSpec
  targetBars: Float32Array
  smoothBars: Float32Array
  cosAngles: Float32Array
  sinAngles: Float32Array
  colorMixes: Float32Array
  ctx: CanvasRenderingContext2D | null
  ctxReady: boolean
}

function createEqConfig(
  canvasRef: Ref<HTMLCanvasElement | null>,
  cssSize: number,
  innerR: number,
  minBarLen: number,
  maxBarLen: number,
  lineWidth: number,
  accentDominant: boolean,
  startAngleRad: number,
  spec: RadialRingSpec,
): PlanetEqRingConfig {
  const count = Math.max(1, Math.floor(spec.barCount))
  const cosAngles = new Float32Array(count)
  const sinAngles = new Float32Array(count)
  const colorMixes = new Float32Array(count)

  for (let i = 0; i < count; i++) {
    const ratio = i / count
    const angle = startAngleRad + ratio * Math.PI * 2
    cosAngles[i] = Math.cos(angle)
    sinAngles[i] = Math.sin(angle)
    // Smooth 2-cycle 360-degree gradient blending primary <-> accent around the circumference
    colorMixes[i] = 0.5 - 0.5 * Math.cos(ratio * Math.PI * 4)
  }

  return {
    canvasRef,
    cssSize,
    innerR,
    minBarLen,
    maxBarLen,
    lineWidth,
    accentDominant,
    startAngleRad,
    spec,
    targetBars: new Float32Array(count),
    smoothBars: new Float32Array(count),
    cosAngles,
    sinAngles,
    colorMixes,
    ctx: null,
    ctxReady: false,
  }
}

const eqConfigs: PlanetEqRingConfig[] = [
  createEqConfig(localCanvasRef, 162, 60, 3.0, 15, 2.6, false, -Math.PI / 2, {
    barCount: 56,
    startRatio: 0,
    endRatio: 0.85,
    gain: 1.28,
    phaseOffset: 0,
    fallbackPhase: 0,
  }),
  createEqConfig(favCanvasRef, 132, 47, 2.6, 13, 2.4, true, -Math.PI * 0.68, {
    barCount: 46,
    startRatio: 0.02,
    endRatio: 0.88,
    gain: 1.32,
    phaseOffset: 0,
    fallbackPhase: 1.3,
  }),
  createEqConfig(recentCanvasRef, 112, 40, 2.0, 10, 2.2, false, Math.PI * 0.42, {
    barCount: 40,
    startRatio: 0.01,
    endRatio: 0.8,
    gain: 1.26,
    phaseOffset: 0,
    fallbackPhase: 2.7,
  }),
  createEqConfig(playlistsCanvasRef, 120, 43, 2.4, 11.5, 2.3, true, Math.PI * 0.14, {
    barCount: 42,
    startRatio: 0.04,
    endRatio: 0.9,
    gain: 1.35,
    phaseOffset: 0,
    fallbackPhase: 4.1,
  }),
]

let rafId: number | null = null
let lastFrameTs = 0
let webFreqBuf: Uint8Array<ArrayBuffer> | null = null
let cachedPrimaryTuple: [number, number, number] = [124, 108, 246]
let cachedAccentTuple: [number, number, number] = [167, 139, 250]
let smoothOverall = 0
let ringPresence = 0

function parseRgbTuple(
  raw: string,
  fallback: [number, number, number],
): [number, number, number] {
  const parts = raw
    .split(/[\s,]+/)
    .map((token) => Number(token.trim()))
    .filter((num) => Number.isFinite(num))
  const r = parts[0]
  const g = parts[1]
  const b = parts[2]
  if (r !== undefined && g !== undefined && b !== undefined) {
    return [
      Math.max(0, Math.min(255, Math.round(r))),
      Math.max(0, Math.min(255, Math.round(g))),
      Math.max(0, Math.min(255, Math.round(b))),
    ]
  }
  return fallback
}

function resolvePaletteRgb() {
  if (typeof document === 'undefined') return
  const styles = getComputedStyle(document.documentElement)
  const primaryRaw = styles.getPropertyValue('--primary-color-rgb').trim()
  const accentRaw =
    styles.getPropertyValue('--accent-color-rgb').trim() ||
    styles.getPropertyValue('--secondary-color-rgb').trim()
  cachedPrimaryTuple = parseRgbTuple(primaryRaw, [124, 108, 246])
  cachedAccentTuple = parseRgbTuple(accentRaw, [167, 139, 250])
}

function ensureRingContext(cfg: PlanetEqRingConfig): CanvasRenderingContext2D | null {
  const canvas = cfg.canvasRef.value
  if (!canvas) return null
  if (!cfg.ctxReady) {
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(cfg.cssSize * dpr)
    canvas.height = Math.round(cfg.cssSize * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    cfg.ctx = ctx
    cfg.ctxReady = true
  }
  return cfg.ctx
}

function clearRingCanvas(cfg: PlanetEqRingConfig) {
  if (!cfg.ctxReady || !cfg.ctx) return
  cfg.ctx.clearRect(0, 0, cfg.cssSize, cfg.cssSize)
}

function drawRingEqualizer(
  cfg: PlanetEqRingConfig,
  presence: number,
): { hasEnergy: boolean; avg: number } {
  const bars = cfg.smoothBars
  const count = cfg.spec.barCount
  let sumAmp = 0

  for (let i = 0; i < count; i++) {
    sumAmp += bars[i] ?? 0
  }

  const avg = count > 0 ? sumAmp / count : 0
  if (presence < 0.004) {
    clearRingCanvas(cfg)
    return { hasEnergy: false, avg: 0 }
  }

  const ctx = ensureRingContext(cfg)
  if (!ctx) {
    return { hasEnergy: presence > 0.004, avg }
  }

  ctx.clearRect(0, 0, cfg.cssSize, cfg.cssSize)

  const cx = cfg.cssSize / 2
  const cy = cfg.cssSize / 2
  const isLight = props.isLight
  const mainTuple = cfg.accentDominant ? cachedAccentTuple : cachedPrimaryTuple
  const altTuple = cfg.accentDominant ? cachedPrimaryTuple : cachedAccentTuple
  const lenSpan = cfg.maxBarLen - cfg.minBarLen

  ctx.lineCap = 'round'

  const renderPass = (lineWidth: number, alphaScale: number) => {
    ctx.lineWidth = lineWidth
    for (let i = 0; i < count; i++) {
      const amp = bars[i] ?? 0
      const cosA = cfg.cosAngles[i] ?? 1
      const sinA = cfg.sinAngles[i] ?? 0
      const mix = cfg.colorMixes[i] ?? 0
      const barLen = (cfg.minBarLen + amp * lenSpan) * presence

      const x1 = cx + cosA * cfg.innerR
      const y1 = cy + sinA * cfg.innerR
      const x2 = cx + cosA * (cfg.innerR + barLen)
      const y2 = cy + sinA * (cfg.innerR + barLen)

      const r = Math.round(mainTuple[0] + (altTuple[0] - mainTuple[0]) * mix)
      const g = Math.round(mainTuple[1] + (altTuple[1] - mainTuple[1]) * mix)
      const b = Math.round(mainTuple[2] + (altTuple[2] - mainTuple[2]) * mix)
      const baseAlpha = isLight ? 0.62 + amp * 0.36 : 0.54 + amp * 0.46
      const alpha = Math.min(0.98, baseAlpha * presence * alphaScale)

      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }
  }

  // Pass 1 (dark mode only): soft luminous radial bloom behind each bar
  if (!isLight) {
    renderPass(cfg.lineWidth + 2.4, 0.24)
  }

  // Pass 2: crisp flush-rooted 360-degree sunburst bars
  renderPass(cfg.lineWidth, 1)

  return { hasEnergy: true, avg }
}

function resetAllEqualizers() {
  smoothOverall = 0
  ringPresence = 0
  if (rootRef.value) {
    rootRef.value.style.setProperty('--beat-core', '0')
  }
  for (const cfg of eqConfigs) {
    cfg.targetBars.fill(0)
    cfg.smoothBars.fill(0)
    clearRingCanvas(cfg)
  }
}

function stopBeatLoop(clearCanvases: boolean) {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  lastFrameTs = 0
  if (clearCanvases) {
    resetAllEqualizers()
  }
}

function resolveFrequencySnapshot(): Uint8Array<ArrayBuffer> | number[] | null {
  const analyser = audioBridge.getWebAnalyser()
  if (analyser) {
    if (!webFreqBuf || webFreqBuf.length !== analyser.frequencyBinCount) {
      webFreqBuf = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount))
    }
    analyser.getByteFrequencyData(webFreqBuf)
    return webFreqBuf
  }

  if (
    settingsStore.visualizerEnabled &&
    latestVisualizerFrame.frequency.length > 0 &&
    Date.now() - latestVisualizerFrame.updatedAt < 650
  ) {
    return latestVisualizerFrame.frequency
  }

  return null
}

function runBeatLoop() {
  if (rafId !== null) return
  resolvePaletteRgb()

  const tick = (ts: number) => {
    const fps = normalizeFrameRate(settingsStore.visualizationFrameRate)
    const minInterval = getFrameIntervalThresholdMs(fps)
    if (lastFrameTs > 0 && ts - lastFrameTs < minInterval) {
      rafId = requestAnimationFrame(tick)
      return
    }

    const dtSec = computeDeltaSeconds(ts, lastFrameTs, fps)
    lastFrameTs = ts
    const active = shouldAnimateBeat.value
    const freqSnapshot = active ? resolveFrequencySnapshot() : null
    const timeSec = ts * 0.001

    ringPresence = stepEnvelope(ringPresence, active ? 1 : 0, dtSec)

    let anyEnergy = false
    let avgSum = 0

    for (const cfg of eqConfigs) {
      if (!active) {
        cfg.targetBars.fill(0)
      } else if (freqSnapshot) {
        sampleRadialSpectrumBars(freqSnapshot, cfg.spec, cfg.targetBars)
      } else {
        sampleFallbackRadialBars(timeSec, cfg.spec, cfg.targetBars)
      }

      const count = cfg.spec.barCount
      for (let i = 0; i < count; i++) {
        cfg.smoothBars[i] = stepEnvelope(cfg.smoothBars[i] ?? 0, cfg.targetBars[i] ?? 0, dtSec)
      }

      const ringState = drawRingEqualizer(cfg, ringPresence)
      if (ringState.hasEnergy) anyEnergy = true
      avgSum += ringState.avg
    }

    const targetOverall = Math.min(1, (avgSum / eqConfigs.length) * 1.45)
    smoothOverall = stepEnvelope(smoothOverall, targetOverall, dtSec)
    if (rootRef.value) {
      rootRef.value.style.setProperty('--beat-core', smoothOverall.toFixed(3))
    }

    if (active || anyEnergy || smoothOverall > 0 || ringPresence > 0) {
      rafId = requestAnimationFrame(tick)
    } else {
      rafId = null
      lastFrameTs = 0
    }
  }

  rafId = requestAnimationFrame(tick)
}

const onVisibilityChange = () => {
  isPageVisible.value = !document.hidden
}

watch(
  () => [settingsStore.theme, settingsStore.accentPalette, paletteVersion.value] as const,
  () => {
    void nextTick(() => resolvePaletteRgb())
  },
  { immediate: true },
)

watch(
  () =>
    [
      shouldAnimateBeat.value,
      settingsStore.visualizerEnabled,
      settingsStore.visualizationFrameRate,
    ] as const,
  ([active, visEnabled, fps]) => {
    const normalizedFps = normalizeFrameRate(fps)
    setVisualizerDemand('home-constellation', active && visEnabled, normalizedFps)

    if (active) {
      runBeatLoop()
      return
    }

    const hasRemaining =
      ringPresence > 0.005 ||
      smoothOverall > 0.005 ||
      eqConfigs.some((cfg) => cfg.smoothBars.some((v) => v > 0.005))

    if (
      !props.isPlaying &&
      hasRemaining &&
      isPageVisible.value &&
      !isLowMemoryMode.value &&
      !prefersReducedMotion
    ) {
      runBeatLoop()
    } else {
      stopBeatLoop(true)
    }
  },
  { immediate: true },
)

onMounted(() => {
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange)
  }
})

onUnmounted(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', onVisibilityChange)
  }
  stopBeatLoop(true)
  setVisualizerDemand('home-constellation', false, DEFAULT_FRAME_RATE)
})

const CX = 196
const CY = 118
const TICK_RADIUS = 50

interface AstrolabeTick {
  x1: number
  y1: number
  x2: number
  y2: number
  major: boolean
}

const ASTROLABE_TICKS: ReadonlyArray<AstrolabeTick> = Array.from({ length: 36 }, (_, idx) => {
  const angle = (idx * 10 * Math.PI) / 180
  const major = idx % 3 === 0
  const innerR = major ? TICK_RADIUS - 3.5 : TICK_RADIUS - 1.8
  const outerR = major ? TICK_RADIUS + 1.5 : TICK_RADIUS + 0.8
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return {
    x1: Number((CX + cos * innerR).toFixed(2)),
    y1: Number((CY + sin * innerR).toFixed(2)),
    x2: Number((CX + cos * outerR).toFixed(2)),
    y2: Number((CY + sin * outerR).toFixed(2)),
    major,
  }
})

const ORBIT_NODES: ReadonlyArray<{ x: number; y: number }> = [
  { x: 126, y: 56 },
  { x: 248, y: 50 },
  { x: 286, y: 98 },
  { x: 286, y: 136 },
  { x: 164, y: 188 },
  { x: 242, y: 180 },
  { x: 96, y: 126 },
  { x: 118, y: 150 },
]

const HARMONIC_BARS: ReadonlyArray<{
  x: number
  y: number
  h: number
  delay: number
  peak?: boolean
}> = [
  { x: 187, y: 118 - 7 / 2, h: 7, delay: 0 },
  { x: 191, y: 118 - 13 / 2, h: 13, delay: 0.18 },
  { x: 195, y: 118 - 19 / 2, h: 19, delay: 0.36, peak: true },
  { x: 199, y: 118 - 13 / 2, h: 13, delay: 0.54 },
  { x: 203, y: 118 - 7 / 2, h: 7, delay: 0.72 },
]

const WAVE_ANTINODES: ReadonlyArray<{ x: number; y: number; delay: number }> = [
  { x: 194, y: 48, delay: 0 },
  { x: 204, y: 186, delay: 1.4 },
]
</script>

<style lang="scss" scoped>
.orbital-constellation {
  position: relative;
  width: 100%;
  max-width: 400px;
  height: 236px;
  margin: 10px auto;
}

.constellation-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}

.orbital-constellation.is-rtl .constellation-svg {
  transform: scaleX(-1);
}

/* ==================== Astrolabe Layer ==================== */
.astrolabe-rot-cw {
  transform-origin: 196px 118px;
  animation: astrolabe-spin 68s linear infinite;
}

.astrolabe-rot-ccw {
  transform-origin: 196px 118px;
  animation: astrolabe-spin 54s linear infinite reverse;
}

.astrolabe-ticks {
  transform-origin: 196px 118px;
  animation: astrolabe-spin 48s linear infinite;
}

.astrolabe-rosette {
  transform-origin: 196px 118px;
  animation: astrolabe-spin 38s linear infinite reverse;
}

.vernier-tick {
  stroke: rgba(var(--primary-color-rgb), 0.28);
  stroke-width: 0.85;
  stroke-linecap: round;

  &.major {
    stroke: rgba(var(--accent-color-rgb), 0.52);
    stroke-width: 1.15;
  }
}

.rosette-inner-ring {
  stroke: rgba(var(--primary-color-rgb), 0.24);
  stroke-width: 0.75;
  stroke-dasharray: 2 3;
}

.astrolabe-bead {
  fill: var(--primary-color);
  opacity: 0.75;

  &.accent {
    fill: var(--accent-color);
  }
}

.acoustic-ripple {
  fill: none;
  stroke: var(--primary-color);
  stroke-width: 0.9;
  opacity: 0.16;
  transform-origin: 196px 118px;
}

.orbital-constellation.is-playing .acoustic-ripple {
  &.ripple-a {
    animation: ripple-expand 3.6s ease-out infinite;
  }
  &.ripple-b {
    stroke: var(--accent-color);
    animation: ripple-expand 3.6s ease-out 1.8s infinite;
  }
}

.center-harmonic-emblem {
  transform-origin: 196px 118px;
  transform: scale(calc(1 + var(--beat-core, 0) * 0.08));
}

.center-phase-arc {
  stroke-width: 1.1;
  stroke-linecap: round;
  opacity: 0.74;
}

.lissajous-strand {
  stroke-width: 0.95;
  stroke-linecap: round;

  &.strand-a {
    stroke: var(--primary-color);
    opacity: 0.36;
  }

  &.strand-b {
    stroke: var(--accent-color);
    opacity: 0.3;
  }
}

.harmonic-bar {
  opacity: 0.88;
  transform-box: fill-box;
  transform-origin: center;

  &.peak {
    opacity: 1;
  }
}

.orbital-constellation.is-playing .harmonic-bar {
  animation: harmonic-bar-dance 1.25s ease-in-out var(--bar-delay, 0s) infinite alternate;
}

/* ==================== Harmonic Bridges & Comets ==================== */
.axis-thread {
  stroke: rgba(var(--primary-color-rgb), 0.2);
  stroke-width: 0.75;
  stroke-dasharray: 3 5;
}

.ribbon-bloom {
  stroke-width: 5;
  stroke-linecap: round;
  opacity: 0.18;
}

.ribbon-echo {
  stroke-width: 0.75;
  stroke-linecap: round;
  opacity: 0.45;
  stroke-dasharray: 2 3;
}

.ribbon-primary {
  stroke-width: 1.3;
  stroke-linecap: round;
  opacity: 0.78;
}

.comet-pulse {
  stroke-width: 2;
  stroke-linecap: round;
  stroke-dasharray: 16 84;
  stroke-dashoffset: 100;
  opacity: 0.58;
  animation: comet-glide 7.4s linear infinite;

  &.comet-b {
    animation-delay: -1.8s;
  }
  &.comet-c {
    animation-delay: -3.7s;
  }
  &.comet-d {
    animation-delay: -5.4s;
  }
}

.orbital-constellation.is-playing .comet-pulse {
  opacity: 0.96;
  animation-duration: 4.4s;
}

/* ==================== Waypoint Nodes & Acoustic Markers ==================== */
.dock-ring {
  fill: var(--bg-primary);
  stroke: rgba(var(--primary-color-rgb), 0.55);
  stroke-width: 1.1;
}

.dock-core {
  fill: var(--accent-color);
}

.antinode-halo {
  fill: none;
  stroke: rgba(var(--primary-color-rgb), 0.52);
  stroke-width: 0.95;
  animation: antinode-breathe 3.2s ease-in-out var(--antinode-delay, 0s) infinite;
}

.antinode-pearl {
  fill: var(--primary-light);
}

.antinode-tick {
  stroke: rgba(var(--accent-color-rgb), 0.7);
  stroke-width: 1;
  stroke-linecap: round;
}

.musical-glyph {
  opacity: 0.82;
  animation: glyph-breathe 3.6s ease-in-out infinite;

  &.glyph-triad {
    animation-delay: 1.3s;
  }
}

.note-fill {
  fill: var(--primary-light);

  &.accent {
    fill: var(--accent-color);
  }
}

.note-stroke {
  stroke: var(--primary-light);
  stroke-width: 1.25;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* ==================== Planet Geometry (Preserved) ==================== */
.planet-anchor {
  position: absolute;
}

.anchor-local {
  top: 8px;
  inset-inline-start: 4%;
  width: 122px;
  height: 122px;
  animation: planet-float 7.4s ease-in-out infinite;
}

.anchor-fav {
  top: 4px;
  inset-inline-end: 6%;
  width: 96px;
  height: 96px;
  animation: planet-float 8.2s ease-in-out -1.8s infinite;
}

.anchor-recent {
  bottom: 8px;
  inset-inline-start: 24%;
  width: 82px;
  height: 82px;
  animation: planet-float 7.8s ease-in-out -3.4s infinite;
}

.anchor-playlists {
  bottom: 14px;
  inset-inline-end: 10%;
  width: 88px;
  height: 88px;
  animation: planet-float 8.6s ease-in-out -5.1s infinite;
}

.orbit-planet {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  padding: 10px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  text-align: center;
  backdrop-filter: blur(22px) saturate(1.38);
  -webkit-backdrop-filter: blur(22px) saturate(1.38);
  border: 1px solid var(--border-color);
  box-shadow:
    inset 0 1px 0 var(--glass-highlight),
    0 12px 28px rgba(0, 0, 0, 0.28);
  transition: transform var(--transition-spring);

  &:active {
    transform: scale(0.93);
  }
}

.planet-eq-canvas {
  position: absolute;
  z-index: 0;
  pointer-events: none;

  &.eq-local {
    inset: -20px;
    width: 162px;
    height: 162px;
  }

  &.eq-fav {
    inset: -18px;
    width: 132px;
    height: 132px;
  }

  &.eq-recent {
    inset: -15px;
    width: 112px;
    height: 112px;
  }

  &.eq-playlists {
    inset: -16px;
    width: 120px;
    height: 120px;
  }
}

.planet-rim-sweep {
  position: absolute;
  inset: -1px;
  border-radius: 50%;
  padding: 1.5px;
  background: conic-gradient(
    from 25deg,
    rgba(var(--primary-color-rgb), 0.72) 0deg 64deg,
    transparent 96deg 215deg,
    rgba(var(--accent-color-rgb), 0.54) 248deg 296deg,
    transparent 332deg 360deg
  );
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  animation: astrolabe-spin 16s linear infinite;

  &.accent-sweep {
    background: conic-gradient(
      from 140deg,
      rgba(var(--accent-color-rgb), 0.76) 0deg 72deg,
      transparent 108deg 228deg,
      rgba(var(--primary-color-rgb), 0.5) 264deg 310deg,
      transparent 344deg 360deg
    );
    animation-direction: reverse;
    animation-duration: 20s;
  }
}

.satellite-beacon {
  position: absolute;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--primary-light);
  box-shadow: 0 0 8px rgba(var(--primary-color-rgb), 0.85);
  pointer-events: none;

  &.beacon-a {
    top: 10px;
    inset-inline-end: 14px;
  }

  &.beacon-b {
    top: 11px;
    inset-inline-start: 15px;
    background: var(--accent-color);
    box-shadow: 0 0 8px rgba(var(--accent-color-rgb), 0.85);
  }
}

.planet-local {
  background:
    radial-gradient(circle at 30% 25%, rgba(var(--primary-color-rgb), 0.34), transparent 68%),
    var(--glass-sheen),
    var(--bg-card);
  border-color: rgba(var(--primary-color-rgb), 0.36);
  box-shadow:
    inset 0 1px 0 var(--glass-highlight),
    0 14px 32px rgba(var(--primary-color-rgb), 0.22);

  &::before {
    content: '';
    position: absolute;
    inset: 6px;
    border-radius: 50%;
    background: repeating-radial-gradient(
      circle at 50% 50%,
      rgba(255, 255, 255, 0.035) 0px,
      rgba(255, 255, 255, 0.035) 1px,
      transparent 1px,
      transparent 5px
    );
    pointer-events: none;
  }
}

.planet-fav {
  background:
    radial-gradient(circle at 35% 25%, rgba(var(--accent-color-rgb), 0.32), transparent 70%),
    var(--glass-sheen),
    var(--bg-card);
  border-color: rgba(var(--accent-color-rgb), 0.34);
  box-shadow:
    inset 0 1px 0 var(--glass-highlight),
    0 10px 24px rgba(var(--accent-color-rgb), 0.18);
}

.planet-recent,
.planet-playlists {
  background:
    radial-gradient(circle at 30% 25%, rgba(var(--primary-color-rgb), 0.18), transparent 72%),
    var(--glass-sheen),
    var(--bg-card);
}

.planet-icon-badge {
  position: relative;
  z-index: 1;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(var(--primary-color-rgb), 0.2);
  color: $primary-color;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1px;
}

.planet-accent-icon {
  position: relative;
  z-index: 1;
  color: $accent-color;
  margin-bottom: 1px;
}

.planet-sub-icon {
  position: relative;
  z-index: 1;
  color: $primary-color;
  margin-bottom: 1px;
}

.planet-val-lg {
  position: relative;
  z-index: 1;
  font-size: 1.55rem;
  font-weight: $font-weight-bold;
  line-height: 1.05;
  color: $text-primary;
}

.planet-val-md {
  position: relative;
  z-index: 1;
  font-size: 1.25rem;
  font-weight: $font-weight-bold;
  line-height: 1.08;
  color: $text-primary;
}

.planet-val-sm {
  position: relative;
  z-index: 1;
  font-size: $font-size-md;
  font-weight: $font-weight-bold;
  line-height: 1.1;
  color: $text-primary;
}

.planet-label {
  position: relative;
  z-index: 1;
  font-size: 11px;
  color: $text-secondary;
  max-width: 92%;
}

.planet-label-xs {
  position: relative;
  z-index: 1;
  font-size: 10px;
  color: $text-secondary;
  max-width: 90%;
}

.orbit-moons {
  position: absolute;
  z-index: 3;
  top: -4px;
  inset-inline-end: -10px;
  display: flex;
  align-items: center;
  padding: 2px;
  border-radius: 999px;
  background: rgba(var(--bg-primary-rgb), 0.48);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(var(--primary-color-rgb), 0.24);
  pointer-events: none;
}

.moon-disc {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  overflow: hidden;
  border: 1.5px solid var(--bg-primary);
  margin-inline-start: -7px;
  background: $gradient-card;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.32);

  &:first-child {
    margin-inline-start: 0;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.planet-quick-play {
  position: absolute;
  z-index: 3;
  bottom: 2px;
  inset-inline-end: 0;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--gradient-primary);
  color: #fff;
  border: 2px solid var(--bg-primary);
  box-shadow: 0 4px 12px rgba(var(--primary-color-rgb), 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform var(--transition-spring);

  &::after {
    content: '';
    position: absolute;
    inset: -5px;
    border-radius: 50%;
    border: 1.2px solid rgba(var(--primary-color-rgb), 0.55);
    opacity: 0;
    pointer-events: none;
  }

  &:active {
    transform: scale(0.9);
  }
}

.orbital-constellation.is-playing .planet-quick-play::after {
  animation: quick-play-halo 2.4s ease-out infinite;
}

.play-nudge {
  transform: translateX(1px);
}

/* ==================== Light Theme Overrides ==================== */
.orbital-constellation.is-light {
  .vernier-tick {
    stroke: rgba(var(--primary-color-rgb), 0.36);

    &.major {
      stroke: rgba(var(--accent-color-rgb), 0.62);
    }
  }

  .axis-thread {
    stroke: rgba(var(--primary-color-rgb), 0.28);
  }

  .antinode-pearl,
  .note-fill {
    fill: var(--primary-color);

    &.accent {
      fill: var(--accent-color);
    }
  }

  .note-stroke {
    stroke: var(--primary-color);
  }

  .antinode-halo {
    stroke: rgba(var(--primary-color-rgb), 0.65);
  }

  .orbit-planet {
    background:
      radial-gradient(circle at 32% 24%, rgba(var(--primary-color-rgb), 0.14), transparent 72%),
      rgba(255, 255, 255, 0.84);
    border-color: var(--border-color);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.96),
      0 10px 24px rgba(15, 23, 42, 0.1);
  }

  .planet-local::before {
    background: repeating-radial-gradient(
      circle at 50% 50%,
      rgba(15, 23, 42, 0.04) 0px,
      rgba(15, 23, 42, 0.04) 1px,
      transparent 1px,
      transparent 5px
    );
  }

  .planet-fav {
    background:
      radial-gradient(circle at 32% 24%, rgba(var(--accent-color-rgb), 0.16), transparent 72%),
      rgba(255, 255, 255, 0.86);
  }

  .orbit-moons {
    background: rgba(255, 255, 255, 0.78);
  }
}

/* ==================== Low-Memory & Reduced Motion ==================== */
.orbital-constellation.paused-anim {
  .astrolabe-rot-cw,
  .astrolabe-rot-ccw,
  .astrolabe-ticks,
  .astrolabe-rosette,
  .comet-pulse,
  .acoustic-ripple,
  .harmonic-bar,
  .antinode-halo,
  .musical-glyph,
  .planet-rim-sweep,
  .planet-anchor,
  .planet-quick-play::after {
    animation-play-state: paused !important;
  }
}

@keyframes astrolabe-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes comet-glide {
  from {
    stroke-dashoffset: 100;
  }
  to {
    stroke-dashoffset: -100;
  }
}

@keyframes ripple-expand {
  0% {
    transform: scale(0.8);
    opacity: 0.42;
  }
  100% {
    transform: scale(2.15);
    opacity: 0;
  }
}

@keyframes harmonic-bar-dance {
  0% {
    transform: scaleY(0.56);
    opacity: 0.68;
  }
  100% {
    transform: scaleY(1.16);
    opacity: 1;
  }
}

@keyframes antinode-breathe {
  0%,
  100% {
    transform: scale(0.86);
    opacity: 0.42;
  }
  50% {
    transform: scale(1.18);
    opacity: 0.92;
  }
}

@keyframes glyph-breathe {
  0%,
  100% {
    transform: scale(0.92);
    opacity: 0.68;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.98;
  }
}

@keyframes quick-play-halo {
  0% {
    transform: scale(0.95);
    opacity: 0.72;
  }
  100% {
    transform: scale(1.42);
    opacity: 0;
  }
}

@keyframes planet-float {
  0%,
  100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, -5px, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .astrolabe-rot-cw,
  .astrolabe-rot-ccw,
  .astrolabe-ticks,
  .astrolabe-rosette,
  .comet-pulse,
  .acoustic-ripple,
  .harmonic-bar,
  .antinode-halo,
  .musical-glyph,
  .planet-rim-sweep,
  .planet-anchor,
  .planet-quick-play::after {
    animation: none !important;
  }
}
</style>
