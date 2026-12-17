<template>
  <section
    ref="rootRef"
    class="orbital-constellation"
    :class="{
      'is-playing': isPlaying,
      'is-light': isLight,
      'is-rtl': isRtl,
      'paused-anim':
        isLowMemoryMode ||
        !isInViewport ||
        isMainScrolling ||
        Boolean(softPause) ||
        !(isActive ?? true),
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
        <g ref="centerEmblemRef" class="center-harmonic-emblem">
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

    <!-- 1. Local Music Primary Planet (Radial Bar Equalizer) -->
    <div class="planet-anchor anchor-local">
      <canvas
        ref="localCanvasRef"
        class="planet-eq-canvas eq-local"
        data-eq-style="bars"
        aria-hidden="true"
      ></canvas>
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
          <img :src="url" alt="" loading="lazy" decoding="async" width="22" height="22" />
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

    <!-- 2. Favorites Accent Planet (Rainbow Spectrum Gradient) -->
    <div class="planet-anchor anchor-fav">
      <canvas
        ref="favCanvasRef"
        class="planet-eq-canvas eq-fav"
        data-eq-style="spectrum"
        aria-hidden="true"
      ></canvas>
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

    <!-- 3. Recently Played Satellite (Dual Harmonic Orbit Tracks) -->
    <div class="planet-anchor anchor-recent">
      <canvas
        ref="recentCanvasRef"
        class="planet-eq-canvas eq-recent"
        data-eq-style="orbit"
        aria-hidden="true"
      ></canvas>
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

    <!-- 4. Playlists Satellite (Circular Oscilloscope Waveform) -->
    <div class="planet-anchor anchor-playlists">
      <canvas
        ref="playlistsCanvasRef"
        class="planet-eq-canvas eq-playlists"
        data-eq-style="wave"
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
import { isMainScrolling } from '@/composables/useScrollState'
import { audioBridge } from '@/services/bridge'
import { useSettingsStore } from '@/stores/settings.store'
import {
  sampleCircularWaveform,
  sampleFallbackCircularWaveform,
  sampleFallbackRadialBars,
  sampleFallbackReactiveBars,
  sampleRadialSpectrumBars,
  sampleReactiveRadialBars,
  stepEnvelope,
  stepReactiveBarEnvelope,
  stepSignedEnvelope,
  type PlanetEqStyle,
  type RadialRingSpec,
} from '@/utils/audio-bands'
import {
  computeDeltaSeconds,
  DEFAULT_FRAME_RATE,
  getFrameIntervalThresholdMs,
  normalizeFrameRate,
  scaleSmoothingFactor,
} from '@/utils/frame-rate'

const props = defineProps<{
  musicCount: number
  favoriteCount: number
  recentCount: number
  playlistCount: number
  collageCovers: string[]
  isPlaying?: boolean
  isActive?: boolean
  softPause?: boolean
  isLight: boolean
  isRtl: boolean
}>()

const emit = defineEmits<{
  navigate: [path: string]
  quickPlay: []
}>()

const settingsStore = useSettingsStore()
const rootRef = ref<HTMLElement | null>(null)
const centerEmblemRef = ref<SVGGElement | null>(null)
const localCanvasRef = ref<HTMLCanvasElement | null>(null)
const favCanvasRef = ref<HTMLCanvasElement | null>(null)
const recentCanvasRef = ref<HTMLCanvasElement | null>(null)
const playlistsCanvasRef = ref<HTMLCanvasElement | null>(null)

const isPageVisible = ref(typeof document === 'undefined' ? true : !document.hidden)
const isInViewport = ref(true)
const prefersReducedMotion =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false

const shouldDemandBeat = computed(
  () =>
    Boolean(props.isPlaying) &&
    (props.isActive ?? true) &&
    isInViewport.value &&
    !isLowMemoryMode.value &&
    isPageVisible.value &&
    !prefersReducedMotion,
)

const shouldAnimateBeat = computed(
  () => shouldDemandBeat.value && !isMainScrolling.value && !props.softPause,
)

interface PlanetEqRingConfig {
  style: PlanetEqStyle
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
  targetWave: Float32Array
  smoothWave: Float32Array
  cosAngles: Float32Array
  sinAngles: Float32Array
  subCosAngles: Float32Array
  subSinAngles: Float32Array
  colorMixes: Float32Array
  pointsX: Float32Array
  pointsY: Float32Array
  echoX: Float32Array
  echoY: Float32Array
  peakHold: Float32Array
  ctx: CanvasRenderingContext2D | null
  ctxReady: boolean
}

function createEqConfig(
  style: PlanetEqStyle,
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
  const subCosAngles = new Float32Array(count)
  const subSinAngles = new Float32Array(count)
  const colorMixes = new Float32Array(count)

  for (let i = 0; i < count; i++) {
    const ratio = i / count
    const angle = startAngleRad + ratio * Math.PI * 2
    cosAngles[i] = Math.cos(angle)
    sinAngles[i] = Math.sin(angle)
    const subAngle = startAngleRad + ((i + 0.5) / count) * Math.PI * 2
    subCosAngles[i] = Math.cos(subAngle)
    subSinAngles[i] = Math.sin(subAngle)
    // Smooth 2-cycle 360-degree gradient blending primary <-> accent around the circumference
    colorMixes[i] = 0.5 - 0.5 * Math.cos(ratio * Math.PI * 4)
  }

  return {
    style,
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
    targetWave: new Float32Array(count),
    smoothWave: new Float32Array(count),
    cosAngles,
    sinAngles,
    subCosAngles,
    subSinAngles,
    colorMixes,
    pointsX: new Float32Array(count),
    pointsY: new Float32Array(count),
    echoX: new Float32Array(count),
    echoY: new Float32Array(count),
    peakHold: new Float32Array(count),
    ctx: null,
    ctxReady: false,
  }
}

const eqConfigs: PlanetEqRingConfig[] = [
  createEqConfig('bars', localCanvasRef, 162, 60, 9.0, 18.0, 2.6, false, -Math.PI / 2, {
    barCount: 48,
    startRatio: 0.02,
    endRatio: 0.86,
    gain: 1.15,
    phaseOffset: 0,
    fallbackPhase: 0,
    mirror: true,
  }),
  createEqConfig('spectrum', favCanvasRef, 136, 47, 3.2, 15.0, 2.3, true, -Math.PI / 2, {
    barCount: 48,
    startRatio: 0.01,
    endRatio: 0.88,
    gain: 1.32,
    phaseOffset: 0,
    fallbackPhase: 1.3,
    mirror: true,
  }),
  createEqConfig('orbit', recentCanvasRef, 122, 41, 3.0, 17.0, 2.0, false, -Math.PI / 2, {
    barCount: 64,
    startRatio: 0.01,
    endRatio: 0.8,
    gain: 1.32,
    phaseOffset: 0,
    fallbackPhase: 2.7,
    mirror: true,
  }),
  createEqConfig('wave', playlistsCanvasRef, 128, 44, 2.4, 17.6, 2.0, true, -Math.PI / 2, {
    barCount: 64,
    startRatio: 0,
    endRatio: 1,
    gain: 1.0,
    phaseOffset: 0,
    fallbackPhase: 4.1,
    mirror: true,
  }),
]

let rafId: number | null = null
let lastFrameTs = 0
let webFreqBuf: Uint8Array<ArrayBuffer> | null = null
let webWaveBuf: Uint8Array<ArrayBuffer> | null = null
let cachedPrimaryTuple: [number, number, number] = [124, 108, 246]
let cachedAccentTuple: [number, number, number] = [167, 139, 250]
let smoothOverall = 0
let ringPresence = 0
let localSlowEnergy = 0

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
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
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

function blendRgba(
  mainTuple: [number, number, number],
  altTuple: [number, number, number],
  mix: number,
  alpha: number,
): string {
  const r = Math.round(mainTuple[0] + (altTuple[0] - mainTuple[0]) * mix)
  const g = Math.round(mainTuple[1] + (altTuple[1] - mainTuple[1]) * mix)
  const b = Math.round(mainTuple[2] + (altTuple[2] - mainTuple[2]) * mix)
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`
}

function drawBarsRing(
  ctx: CanvasRenderingContext2D,
  cfg: PlanetEqRingConfig,
  presence: number,
  cx: number,
  cy: number,
  isLight: boolean,
  mainTuple: [number, number, number],
  altTuple: [number, number, number],
) {
  const bars = cfg.smoothBars
  const count = cfg.spec.barCount
  const maxPeakR = cfg.cssSize * 0.5 - 1.6
  const minLen = cfg.minBarLen
  const maxLen = cfg.maxBarLen
  const dynamicSpan = Math.max(0, maxLen - minLen)
  ctx.lineCap = 'round'

  for (let i = 0; i < count; i++) {
    const dynamicAmp = Math.max(0, Math.min(1, bars[i] ?? 0))
    const barLen = Math.min(maxLen, (minLen + dynamicAmp * dynamicSpan) * presence)
    const barWidth = 2.15 + dynamicAmp * 0.9

    cfg.pointsX[i] = barLen
    cfg.pointsY[i] = dynamicAmp
    cfg.echoY[i] = barWidth
  }

  const strokeSegment = (cosA: number, sinA: number, len: number, width: number, color: string) => {
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ctx.beginPath()
    ctx.moveTo(cx + cosA * cfg.innerR, cy + sinA * cfg.innerR)
    ctx.lineTo(cx + cosA * (cfg.innerR + len), cy + sinA * (cfg.innerR + len))
    ctx.stroke()
  }

  // Pass 1: Recessed background depth sub-bars staggered halfway between main bars
  for (let i = 0; i < count; i++) {
    const colorMix = cfg.colorMixes[i] ?? 0
    const dynamicAmp = cfg.pointsY[i] ?? 0
    const barLen = cfg.pointsX[i] ?? 0
    const nextBarLen = cfg.pointsX[(i + 1) % count] ?? barLen
    const cosSub = cfg.subCosAngles[i] ?? 1
    const sinSub = cfg.subSinAngles[i] ?? 0
    const subLen = Math.max(2.0, (barLen + nextBarLen) * 0.5 * 0.56)

    strokeSegment(
      cosSub,
      sinSub,
      subLen,
      1.2 + dynamicAmp * 0.45,
      blendRgba(mainTuple, altTuple, colorMix, (isLight ? 0.26 : 0.22) * presence),
    )
  }

  const strokeMainPass = (isBloom: boolean) => {
    for (let i = 0; i < count; i++) {
      const colorMix = cfg.colorMixes[i] ?? 0
      const cosA = cfg.cosAngles[i] ?? 1
      const sinA = cfg.sinAngles[i] ?? 0
      const barLen = cfg.pointsX[i] ?? 0
      const dynamicAmp = cfg.pointsY[i] ?? 0
      const barWidth = cfg.echoY[i] ?? cfg.lineWidth
      const baseAlpha = isLight ? 0.56 + dynamicAmp * 0.36 : 0.5 + dynamicAmp * 0.44
      const alpha = isBloom
        ? Math.min(0.98, (0.14 + dynamicAmp * 0.22) * presence)
        : Math.min(0.98, baseAlpha * presence)

      strokeSegment(
        cosA,
        sinA,
        barLen,
        isBloom ? barWidth + 2.2 : barWidth,
        blendRgba(mainTuple, altTuple, colorMix, alpha),
      )
    }
  }

  // Pass 2 (dark mode only): Reactive luminous bloom scaling with each bar's energy
  if (!isLight) {
    strokeMainPass(true)
  }

  // Pass 3: Foreground crisp reactive bars with seamless 360-degree wrap-around
  strokeMainPass(false)

  // Pass 4: Floating peak-cap highlights around the full circumference
  for (let i = 0; i < count; i++) {
    const dynamicAmp = cfg.pointsY[i] ?? 0
    const peak = cfg.peakHold[i] ?? 0
    if (peak <= dynamicAmp + 0.04) continue

    const colorMix = cfg.colorMixes[i] ?? 0
    const cosA = cfg.cosAngles[i] ?? 1
    const sinA = cfg.sinAngles[i] ?? 0
    const peakBarLen = Math.min(maxLen, (minLen + peak * dynamicSpan) * presence)
    const peakR = Math.min(maxPeakR, cfg.innerR + peakBarLen + 1.6 * presence)
    const px = cx + cosA * peakR
    const py = cy + sinA * peakR
    const dotAlpha = Math.min(0.98, (0.56 + peak * 0.38) * presence)

    ctx.beginPath()
    ctx.arc(px, py, (0.95 + peak * 0.35) * presence, 0, Math.PI * 2)
    ctx.fillStyle = blendRgba(mainTuple, altTuple, colorMix, dotAlpha)
    ctx.fill()
  }
}

function traceClosedSmoothCurve(
  ctx: CanvasRenderingContext2D,
  xs: Float32Array,
  ys: Float32Array,
  count: number,
) {
  if (count < 2) return
  const lastX = xs[count - 1] ?? 0
  const lastY = ys[count - 1] ?? 0
  const firstX = xs[0] ?? 0
  const firstY = ys[0] ?? 0

  ctx.beginPath()
  ctx.moveTo((lastX + firstX) * 0.5, (lastY + firstY) * 0.5)
  for (let i = 0; i < count; i++) {
    const nextIdx = (i + 1) % count
    const px = xs[i] ?? 0
    const py = ys[i] ?? 0
    const nx = xs[nextIdx] ?? 0
    const ny = ys[nextIdx] ?? 0
    ctx.quadraticCurveTo(px, py, (px + nx) * 0.5, (py + ny) * 0.5)
  }
  ctx.closePath()
}

function drawSpectrumRing(
  ctx: CanvasRenderingContext2D,
  cfg: PlanetEqRingConfig,
  presence: number,
  timeSec: number,
  cx: number,
  cy: number,
  isLight: boolean,
) {
  const bars = cfg.smoothBars
  const count = cfg.spec.barCount
  const lenSpan = cfg.maxBarLen - cfg.minBarLen
  const rot = timeSec * 0.22
  const maxPeakR = cfg.cssSize * 0.5 - 2.2

  // Subtle iridescent inner hairline anchoring the spectrum ring
  ctx.beginPath()
  ctx.arc(cx, cy, cfg.innerR + 1.5 * presence, 0, Math.PI * 2)
  ctx.lineWidth = 0.85
  ctx.strokeStyle = isLight
    ? `hsla(215, 78%, 48%, ${(0.22 * presence).toFixed(3)})`
    : `hsla(215, 86%, 68%, ${(0.24 * presence).toFixed(3)})`
  ctx.stroke()

  ctx.lineCap = 'round'

  const renderPass = (lineWidth: number, alphaScale: number, lightBase: number, lightSpan: number, sat: number) => {
    ctx.lineWidth = lineWidth
    for (let i = 0; i < count; i++) {
      const amp = bars[i] ?? 0
      const angle = cfg.startAngleRad + (i / count) * Math.PI * 2 + rot
      const cosA = Math.cos(angle)
      const sinA = Math.sin(angle)
      const barLen = (cfg.minBarLen + amp * lenSpan) * presence
      const x1 = cx + cosA * cfg.innerR
      const y1 = cy + sinA * cfg.innerR
      const x2 = cx + cosA * (cfg.innerR + barLen)
      const y2 = cy + sinA * (cfg.innerR + barLen)
      const hue = Math.round(((i / count) * 360 + 185 + timeSec * 16) % 360)
      const light = Math.round(lightBase + amp * lightSpan)
      const baseAlpha = isLight ? 0.64 + amp * 0.34 : 0.56 + amp * 0.42
      const alpha = Math.min(0.98, baseAlpha * presence * alphaScale)

      ctx.strokeStyle = `hsla(${hue}, ${sat}%, ${light}%, ${alpha.toFixed(3)})`
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }
  }

  if (!isLight) {
    renderPass(cfg.lineWidth + 2.3, 0.24, 58, 14, 86)
    renderPass(cfg.lineWidth, 1, 54, 18, 88)
  } else {
    renderPass(cfg.lineWidth, 1, 42, 14, 82)
  }

  // Luminous tip orbs + gravity-decayed peak-cap jewel dots
  for (let i = 0; i < count; i++) {
    const amp = bars[i] ?? 0
    const angle = cfg.startAngleRad + (i / count) * Math.PI * 2 + rot
    const cosA = Math.cos(angle)
    const sinA = Math.sin(angle)
    const hue = Math.round(((i / count) * 360 + 185 + timeSec * 16) % 360)

    if (amp > 0.32) {
      const tipR = Math.min(maxPeakR, cfg.innerR + (cfg.minBarLen + amp * lenSpan) * presence)
      const tx = cx + cosA * tipR
      const ty = cy + sinA * tipR
      const tipLight = isLight ? 50 : 78
      const tipAlpha = Math.min(0.96, (0.58 + amp * 0.38) * presence)

      ctx.beginPath()
      ctx.arc(tx, ty, 1.65 * presence, 0, Math.PI * 2)
      ctx.fillStyle = `hsla(${hue}, 94%, ${tipLight}%, ${tipAlpha.toFixed(3)})`
      ctx.fill()
    }

    const peak = cfg.peakHold[i] ?? 0
    if (peak > amp + 0.05) {
      const peakR = Math.min(
        maxPeakR,
        cfg.innerR + (cfg.minBarLen + peak * lenSpan + 2.6) * presence,
      )
      const px = cx + cosA * peakR
      const py = cy + sinA * peakR
      const peakLight = isLight ? 46 : 82
      const peakAlpha = Math.min(0.94, (0.48 + peak * 0.44) * presence)

      ctx.beginPath()
      ctx.arc(px, py, 1.35 * presence, 0, Math.PI * 2)
      ctx.fillStyle = `hsla(${hue}, 95%, ${peakLight}%, ${peakAlpha.toFixed(3)})`
      ctx.fill()
    }
  }
}

function drawHarmonicOrbitRing(
  ctx: CanvasRenderingContext2D,
  cfg: PlanetEqRingConfig,
  presence: number,
  timeSec: number,
  cx: number,
  cy: number,
  isLight: boolean,
  mainTuple: [number, number, number],
  altTuple: [number, number, number],
) {
  const bars = cfg.smoothBars
  const count = cfg.spec.barCount
  const phase = timeSec * 1.5
  const minR0 = cfg.innerR + 1.6
  const maxR0 = cfg.cssSize * 0.5 - 3.0
  const minR1 = cfg.innerR + 2.2
  const maxR1 = cfg.cssSize * 0.5 - 2.6

  for (let i = 0; i < count; i++) {
    const prev = bars[(i - 1 + count) % count] ?? 0
    const curr = bars[i] ?? 0
    const next = bars[(i + 1) % count] ?? 0
    const energy = prev * 0.22 + curr * 0.56 + next * 0.22
    const angle = cfg.startAngleRad + (i / count) * Math.PI * 2
    const cosA = cfg.cosAngles[i] ?? Math.cos(angle)
    const sinA = cfg.sinAngles[i] ?? Math.sin(angle)

    const ripple0 = Math.sin(angle * 4 + phase * 1.8) * (2.4 + energy * 5.6)
    const r0 = Math.max(minR0, Math.min(maxR0, cfg.innerR + (8.5 + ripple0) * presence))
    cfg.pointsX[i] = cx + cosA * r0
    cfg.pointsY[i] = cy + sinA * r0

    const ripple1 = Math.sin(angle * 4 - phase * 1.4) * (2.2 + energy * 5.2)
    const r1 = Math.max(minR1, Math.min(maxR1, cfg.innerR + (11.0 + ripple1) * presence))
    cfg.echoX[i] = cx + cosA * r1
    cfg.echoY[i] = cy + sinA * r1
  }

  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  const strokeOrbitTrack = (
    xs: Float32Array,
    ys: Float32Array,
    tuple: [number, number, number],
    width: number,
    alpha: number,
  ) => {
    if (!isLight) {
      traceClosedSmoothCurve(ctx, xs, ys, count)
      ctx.lineWidth = width + 2.4
      ctx.strokeStyle = blendRgba(tuple, tuple, 0, alpha * 0.25)
      ctx.stroke()
    }
    traceClosedSmoothCurve(ctx, xs, ys, count)
    ctx.lineWidth = width
    ctx.strokeStyle = blendRgba(tuple, tuple, 0, alpha)
    ctx.stroke()
  }

  strokeOrbitTrack(
    cfg.pointsX,
    cfg.pointsY,
    mainTuple,
    2.0,
    Math.min(0.95, (isLight ? 0.8 : 0.74) * presence),
  )
  strokeOrbitTrack(
    cfg.echoX,
    cfg.echoY,
    altTuple,
    isLight ? 1.5 : 1.45,
    Math.min(0.9, (isLight ? 0.62 : 0.54) * presence),
  )

  // 10 glowing orbital energy nodes drifting around the braided harmonic tracks
  const nodes = 10
  const maxNodeR = cfg.cssSize * 0.5 - 3.2
  for (let n = 0; n < nodes; n++) {
    const nodeAngle = (n / nodes) * Math.PI * 2 + phase * 0.8
    const bin = Math.min(count - 1, Math.floor((n / nodes) * count))
    const energy = bars[bin] ?? 0
    if (energy < 0.12) continue

    const rNode = Math.min(
      maxNodeR,
      cfg.innerR + (9.6 + energy * 6.8 + Math.sin(nodeAngle * 4 + phase * 1.8) * 1.8) * presence,
    )
    const nx = cx + Math.cos(nodeAngle) * rNode
    const ny = cy + Math.sin(nodeAngle) * rNode
    const nodeR = (1.4 + energy * 1.45) * presence
    const nodeTuple = n % 2 === 0 ? altTuple : mainTuple
    const nodeAlpha = Math.min(
      0.98,
      (isLight ? 0.72 + energy * 0.24 : 0.64 + energy * 0.34) * presence,
    )

    if (!isLight) {
      ctx.beginPath()
      ctx.arc(nx, ny, nodeR * 1.9, 0, Math.PI * 2)
      ctx.fillStyle = blendRgba(nodeTuple, nodeTuple, 0, nodeAlpha * 0.24)
      ctx.fill()
    }

    ctx.beginPath()
    ctx.arc(nx, ny, nodeR, 0, Math.PI * 2)
    ctx.fillStyle = blendRgba(nodeTuple, nodeTuple, 0, nodeAlpha)
    ctx.fill()

    if (energy > 0.45) {
      ctx.beginPath()
      ctx.arc(nx, ny, nodeR * 0.46, 0, Math.PI * 2)
      ctx.fillStyle = isLight
        ? blendRgba(altTuple, mainTuple, n % 2, Math.min(0.95, nodeAlpha))
        : `rgba(255, 255, 255, ${(0.72 * presence).toFixed(3)})`
      ctx.fill()
    }
  }
}

function drawWaveformRing(
  ctx: CanvasRenderingContext2D,
  cfg: PlanetEqRingConfig,
  presence: number,
  timeSec: number,
  cx: number,
  cy: number,
  isLight: boolean,
  mainTuple: [number, number, number],
  altTuple: [number, number, number],
) {
  const waves = cfg.smoothWave
  const count = cfg.spec.barCount
  const rMid = cfg.innerR + 10.0 * presence
  const maxSwing = 7.6
  const minR = cfg.innerR + 1.5
  const maxR = cfg.cssSize * 0.5 - 2.2

  // Circular oscilloscope dashed zero-axis reference ring
  ctx.beginPath()
  if (typeof ctx.setLineDash === 'function') {
    ctx.setLineDash([3, 4])
  }
  ctx.arc(cx, cy, rMid, 0, Math.PI * 2)
  ctx.lineWidth = 0.9
  ctx.strokeStyle = blendRgba(mainTuple, altTuple, 0, (isLight ? 0.24 : 0.28) * presence)
  ctx.stroke()
  if (typeof ctx.setLineDash === 'function') {
    ctx.setLineDash([])
  }

  for (let i = 0; i < count; i++) {
    const prev = waves[(i - 1 + count) % count] ?? 0
    const curr = waves[i] ?? 0
    const next = waves[(i + 1) % count] ?? 0
    const signedAmp = prev * 0.2 + curr * 0.6 + next * 0.2
    const cosA = cfg.cosAngles[i] ?? 1
    const sinA = cfg.sinAngles[i] ?? 0

    const rMain = Math.max(minR, Math.min(maxR, rMid + signedAmp * maxSwing * presence))
    cfg.pointsX[i] = cx + cosA * rMain
    cfg.pointsY[i] = cy + sinA * rMain

    const rEcho = Math.max(minR, Math.min(maxR, rMid - signedAmp * maxSwing * 0.42 * presence))
    cfg.echoX[i] = cx + cosA * rEcho
    cfg.echoY[i] = cy + sinA * rEcho
  }

  // Translucent radial aura fill inside the live waveform contour
  const fillGrad = ctx.createRadialGradient(cx, cy, cfg.innerR, cx, cy, rMid + maxSwing)
  fillGrad.addColorStop(0, blendRgba(mainTuple, altTuple, 0, 0.03 * presence))
  fillGrad.addColorStop(
    0.55,
    blendRgba(mainTuple, altTuple, 0, (isLight ? 0.16 : 0.22) * presence),
  )
  fillGrad.addColorStop(
    1,
    blendRgba(mainTuple, altTuple, 1, (isLight ? 0.12 : 0.16) * presence),
  )

  traceClosedSmoothCurve(ctx, cfg.pointsX, cfg.pointsY, count)
  ctx.fillStyle = fillGrad
  ctx.fill()

  // Slowly rotating primary-accent gradient stroke
  const gradAngle = timeSec * 0.4
  const gradSpan = rMid + maxSwing
  const gx = Math.cos(gradAngle) * gradSpan
  const gy = Math.sin(gradAngle) * gradSpan
  const strokeGrad = ctx.createLinearGradient(cx - gx, cy - gy, cx + gx, cy + gy)
  const mainAlpha = Math.min(0.98, (isLight ? 0.86 : 0.94) * presence)
  const altAlpha = Math.min(0.98, (isLight ? 0.8 : 0.9) * presence)
  strokeGrad.addColorStop(0, blendRgba(mainTuple, altTuple, 0, mainAlpha))
  strokeGrad.addColorStop(0.5, blendRgba(mainTuple, altTuple, 1, altAlpha))
  strokeGrad.addColorStop(1, blendRgba(mainTuple, altTuple, 0, mainAlpha))

  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  if (!isLight) {
    ctx.globalAlpha = 0.26
    ctx.lineWidth = cfg.lineWidth + 2.4
    ctx.strokeStyle = strokeGrad
    traceClosedSmoothCurve(ctx, cfg.pointsX, cfg.pointsY, count)
    ctx.stroke()
    ctx.globalAlpha = 1
  }

  ctx.lineWidth = cfg.lineWidth
  ctx.strokeStyle = strokeGrad
  traceClosedSmoothCurve(ctx, cfg.pointsX, cfg.pointsY, count)
  ctx.stroke()

  // Subtle inverse phosphor echo trace
  traceClosedSmoothCurve(ctx, cfg.echoX, cfg.echoY, count)
  ctx.lineWidth = 1.0
  ctx.strokeStyle = blendRgba(mainTuple, altTuple, 1, 0.34 * presence)
  ctx.stroke()
}

function drawRingEqualizer(
  cfg: PlanetEqRingConfig,
  presence: number,
  timeSec: number,
): { hasEnergy: boolean; avg: number } {
  const count = cfg.spec.barCount
  let sumAmp = 0

  if (cfg.style === 'wave') {
    const waves = cfg.smoothWave
    for (let i = 0; i < count; i++) {
      sumAmp += Math.abs(waves[i] ?? 0)
    }
  } else {
    const bars = cfg.smoothBars
    for (let i = 0; i < count; i++) {
      sumAmp += bars[i] ?? 0
    }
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

  switch (cfg.style) {
    case 'spectrum':
      drawSpectrumRing(ctx, cfg, presence, timeSec, cx, cy, isLight)
      break
    case 'orbit':
      drawHarmonicOrbitRing(ctx, cfg, presence, timeSec, cx, cy, isLight, mainTuple, altTuple)
      break
    case 'wave':
      drawWaveformRing(ctx, cfg, presence, timeSec, cx, cy, isLight, mainTuple, altTuple)
      break
    default:
      drawBarsRing(ctx, cfg, presence, cx, cy, isLight, mainTuple, altTuple)
      break
  }

  return { hasEnergy: true, avg }
}

let lastEmblemTransform = ''

function applyCenterEmblemScale(value: number) {
  const nextTransform = value > 0.001 ? `scale(${(1 + value * 0.08).toFixed(4)})` : ''
  if (nextTransform === lastEmblemTransform) return
  lastEmblemTransform = nextTransform
  if (centerEmblemRef.value) {
    centerEmblemRef.value.style.transform = nextTransform
  }
}

function resetAllEqualizers() {
  smoothOverall = 0
  ringPresence = 0
  localSlowEnergy = 0
  applyCenterEmblemScale(0)
  for (const cfg of eqConfigs) {
    cfg.targetBars.fill(0)
    cfg.smoothBars.fill(0)
    cfg.targetWave.fill(0)
    cfg.smoothWave.fill(0)
    cfg.peakHold.fill(0)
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

function resolveWaveformSnapshot(): Uint8Array<ArrayBuffer> | number[] | null {
  const analyser = audioBridge.getWebAnalyser()
  if (analyser) {
    if (!webWaveBuf || webWaveBuf.length !== analyser.frequencyBinCount) {
      webWaveBuf = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount))
    }
    analyser.getByteTimeDomainData(webWaveBuf)
    return webWaveBuf
  }

  if (
    settingsStore.visualizerEnabled &&
    latestVisualizerFrame.waveform.length > 0 &&
    Date.now() - latestVisualizerFrame.updatedAt < 650
  ) {
    return latestVisualizerFrame.waveform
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
    const waveSnapshot = active ? resolveWaveformSnapshot() : null
    const timeSec = ts * 0.001

    ringPresence = stepEnvelope(ringPresence, active ? 1 : 0, dtSec)

    let anyEnergy = false
    let avgSum = 0

    for (const cfg of eqConfigs) {
      const count = cfg.spec.barCount
      if (cfg.style === 'wave') {
        if (!active) {
          cfg.targetWave.fill(0)
        } else if (waveSnapshot) {
          sampleCircularWaveform(waveSnapshot, cfg.targetWave)
        } else {
          sampleFallbackCircularWaveform(timeSec, cfg.spec.fallbackPhase ?? 0, cfg.targetWave)
        }

        for (let i = 0; i < count; i++) {
          cfg.smoothWave[i] = stepSignedEnvelope(
            cfg.smoothWave[i] ?? 0,
            cfg.targetWave[i] ?? 0,
            dtSec,
          )
        }
      } else if (cfg.style === 'bars') {
        let beatFlux = 0
        if (!active) {
          cfg.targetBars.fill(0)
          localSlowEnergy = 0
        } else if (freqSnapshot) {
          const frameEnergy = sampleReactiveRadialBars(freqSnapshot, cfg.spec, cfg.targetBars)
          localSlowEnergy =
            localSlowEnergy === 0
              ? frameEnergy * 0.85
              : localSlowEnergy +
                (frameEnergy - localSlowEnergy) * scaleSmoothingFactor(0.1, dtSec, 30)
          beatFlux = Math.max(0, Math.min(1, (frameEnergy - localSlowEnergy) * 4.2))
        } else {
          sampleFallbackReactiveBars(timeSec, count, cfg.targetBars, cfg.spec.fallbackPhase ?? 0)
        }

        const hasLiveFreq = active && Boolean(freqSnapshot)
        for (let i = 0; i < count; i++) {
          const baseTarget = cfg.targetBars[i] ?? 0
          const prevSmooth = cfg.smoothBars[i] ?? 0
          const targetAmp = hasLiveFreq
            ? Math.max(
                0,
                Math.min(
                  1,
                  baseTarget * (0.76 + beatFlux * 0.42) + Math.max(0, baseTarget - prevSmooth) * 0.28,
                ),
              )
            : baseTarget
          const smoothVal = stepReactiveBarEnvelope(prevSmooth, targetAmp, dtSec)
          cfg.smoothBars[i] = smoothVal
          cfg.peakHold[i] = Math.max(smoothVal, Math.max(0, (cfg.peakHold[i] ?? 0) - dtSec * 0.72))
        }
      } else {
        if (!active) {
          cfg.targetBars.fill(0)
        } else if (freqSnapshot) {
          sampleRadialSpectrumBars(freqSnapshot, cfg.spec, cfg.targetBars)
        } else {
          sampleFallbackRadialBars(timeSec, cfg.spec, cfg.targetBars)
        }

        for (let i = 0; i < count; i++) {
          const smoothVal = stepEnvelope(cfg.smoothBars[i] ?? 0, cfg.targetBars[i] ?? 0, dtSec)
          cfg.smoothBars[i] = smoothVal
          if (cfg.style === 'spectrum') {
            cfg.peakHold[i] = Math.max(
              smoothVal,
              Math.max(0, (cfg.peakHold[i] ?? 0) - dtSec * 0.55),
            )
          }
        }
      }

      const ringState = drawRingEqualizer(cfg, ringPresence, timeSec)
      if (ringState.hasEnergy) anyEnergy = true
      avgSum += ringState.avg
    }

    const targetOverall = Math.min(1, (avgSum / eqConfigs.length) * 1.45)
    smoothOverall = stepEnvelope(smoothOverall, targetOverall, dtSec)
    applyCenterEmblemScale(smoothOverall)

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

let viewportObserver: IntersectionObserver | null = null

watch(
  () =>
    [
      shouldDemandBeat.value,
      shouldAnimateBeat.value,
      settingsStore.visualizerEnabled,
      settingsStore.visualizationFrameRate,
    ] as const,
  ([demand, animate, visEnabled, fps]) => {
    const normalizedFps = normalizeFrameRate(fps)
    setVisualizerDemand('home-constellation', demand && visEnabled, normalizedFps)

    if (animate) {
      runBeatLoop()
      return
    }

    if (demand && (isMainScrolling.value || Boolean(props.softPause))) {
      stopBeatLoop(false)
      return
    }

    const hasRemaining =
      ringPresence > 0.005 ||
      smoothOverall > 0.005 ||
      eqConfigs.some(
        (cfg) =>
          cfg.smoothBars.some((v) => v > 0.005) ||
          cfg.smoothWave.some((v) => Math.abs(v) > 0.005),
      )

    if (
      !props.isPlaying &&
      isInViewport.value &&
      hasRemaining &&
      isPageVisible.value &&
      !isLowMemoryMode.value &&
      !prefersReducedMotion &&
      !isMainScrolling.value &&
      !props.softPause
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
  if (typeof IntersectionObserver !== 'undefined' && rootRef.value) {
    viewportObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) {
          isInViewport.value = entry.isIntersecting
        }
      },
      { threshold: 0.01 },
    )
    viewportObserver.observe(rootRef.value)
  }
})

onUnmounted(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', onVisibilityChange)
  }
  if (viewportObserver) {
    viewportObserver.disconnect()
    viewportObserver = null
  }
  stopBeatLoop(true)
  lastEmblemTransform = ''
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
  contain: layout style;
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
    inset: -20px;
    width: 136px;
    height: 136px;
  }

  &.eq-recent {
    inset: -20px;
    width: 122px;
    height: 122px;
  }

  &.eq-playlists {
    inset: -20px;
    width: 128px;
    height: 128px;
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
    var(--surface-elevated);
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
    var(--surface-elevated);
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
    var(--surface-elevated);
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
  background: rgba(var(--bg-primary-rgb), 0.82);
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
