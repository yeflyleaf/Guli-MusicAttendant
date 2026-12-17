import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import OrbitalStatsConstellation from '@/components/Home/OrbitalStatsConstellation.vue'
import { latestVisualizerFrame, resetVisualizerDemandsForTest } from '@/composables/useAudioEngine'
import i18n, { setLocale } from '@/locales'
import { audioBridge } from '@/services/bridge'
import { useSettingsStore } from '@/stores/settings.store'

interface DrawnSegment {
  len: number
  lineWidth: number
}

interface SpyCanvasContext {
  calls: Record<string, number>
  strokeStyles: string[]
  segments: DrawnSegment[]
  globalAlpha: number
  lineWidth: number
  lineCap: string
  lineJoin: string
  strokeStyle: unknown
  fillStyle: unknown
  setTransform: ReturnType<typeof vi.fn>
  setLineDash: ReturnType<typeof vi.fn>
  clearRect: ReturnType<typeof vi.fn>
  beginPath: ReturnType<typeof vi.fn>
  closePath: ReturnType<typeof vi.fn>
  moveTo: ReturnType<typeof vi.fn>
  lineTo: ReturnType<typeof vi.fn>
  quadraticCurveTo: ReturnType<typeof vi.fn>
  arc: ReturnType<typeof vi.fn>
  stroke: ReturnType<typeof vi.fn>
  fill: ReturnType<typeof vi.fn>
  save: ReturnType<typeof vi.fn>
  restore: ReturnType<typeof vi.fn>
  createRadialGradient: ReturnType<typeof vi.fn>
  createLinearGradient: ReturnType<typeof vi.fn>
}

function createSpyContext(): SpyCanvasContext {
  const calls: Record<string, number> = {
    moveTo: 0,
    lineTo: 0,
    quadraticCurveTo: 0,
    arc: 0,
    stroke: 0,
    fill: 0,
    clearRect: 0,
    setLineDash: 0,
  }
  const strokeStyles: string[] = []
  const segments: DrawnSegment[] = []
  let lastMove: { x: number; y: number } | null = null
  let lastLine: { x: number; y: number } | null = null
  const bump = (name: string) => () => {
    calls[name] = (calls[name] ?? 0) + 1
  }
  const makeGrad = () => ({ addColorStop: vi.fn() })

  const ctx: SpyCanvasContext = {
    calls,
    strokeStyles,
    segments,
    globalAlpha: 1,
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    strokeStyle: '',
    fillStyle: '',
    setTransform: vi.fn(),
    setLineDash: vi.fn(bump('setLineDash')),
    clearRect: vi.fn(() => {
      calls.clearRect = (calls.clearRect ?? 0) + 1
      segments.length = 0
      lastMove = null
      lastLine = null
    }),
    beginPath: vi.fn(() => {
      lastMove = null
      lastLine = null
    }),
    closePath: vi.fn(),
    moveTo: vi.fn((x: number, y: number) => {
      calls.moveTo = (calls.moveTo ?? 0) + 1
      lastMove = { x, y }
    }),
    lineTo: vi.fn((x: number, y: number) => {
      calls.lineTo = (calls.lineTo ?? 0) + 1
      lastLine = { x, y }
    }),
    quadraticCurveTo: vi.fn(bump('quadraticCurveTo')),
    arc: vi.fn(bump('arc')),
    stroke: vi.fn(() => {
      calls.stroke = (calls.stroke ?? 0) + 1
      if (typeof ctx.strokeStyle === 'string') {
        strokeStyles.push(ctx.strokeStyle)
      }
      if (lastMove && lastLine) {
        segments.push({
          len: Math.hypot(lastLine.x - lastMove.x, lastLine.y - lastMove.y),
          lineWidth: ctx.lineWidth,
        })
      }
      lastMove = null
      lastLine = null
    }),
    fill: vi.fn(bump('fill')),
    save: vi.fn(),
    restore: vi.fn(),
    createRadialGradient: vi.fn(makeGrad),
    createLinearGradient: vi.fn(makeGrad),
  }

  return ctx
}

describe('OrbitalStatsConstellation distinct planet visualizer styles', () => {
  const ctxMap = new WeakMap<HTMLCanvasElement, SpyCanvasContext>()
  let rafQueue = new Map<number, FrameRequestCallback>()
  let nextRafId = 1

  beforeEach(() => {
    setActivePinia(createPinia())
    resetVisualizerDemandsForTest()
    latestVisualizerFrame.frequency = []
    latestVisualizerFrame.waveform = []
    latestVisualizerFrame.updatedAt = 0
    vi.restoreAllMocks()
    setLocale('zh-CN')

    rafQueue = new Map()
    nextRafId = 1

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
      this: HTMLCanvasElement,
      type: string,
    ) {
      if (type !== '2d') return null
      let ctx = ctxMap.get(this)
      if (!ctx) {
        ctx = createSpyContext()
        ctxMap.set(this, ctx)
      }
      return ctx as unknown as CanvasRenderingContext2D
    } as typeof HTMLCanvasElement.prototype.getContext)

    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn((cb: FrameRequestCallback) => {
        const id = nextRafId++
        rafQueue.set(id, cb)
        return id
      }),
    )
    vi.stubGlobal(
      'cancelAnimationFrame',
      vi.fn((id: number) => {
        rafQueue.delete(id)
      }),
    )
  })

  afterEach(() => {
    latestVisualizerFrame.frequency = []
    latestVisualizerFrame.waveform = []
    latestVisualizerFrame.updatedAt = 0
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  function flushFrame(ts: number) {
    const pending = Array.from(rafQueue.entries())
    rafQueue.clear()
    for (const [, cb] of pending) {
      cb(ts)
    }
  }

  it('keeps local planet as bars and renders spectrum, harmonic orbit, and waveform on the other three planets', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const settingsStore = useSettingsStore()
    settingsStore.visualizerEnabled = true
    settingsStore.visualizationFrameRate = 60

    const visualizerSpy = vi
      .spyOn(audioBridge.plugin, 'setVisualizerEnabled')
      .mockResolvedValue(undefined)

    // Seed lively PCM waveform & frequency snapshot for live oscilloscope and FFT paths
    latestVisualizerFrame.frequency = Array.from({ length: 64 }, (_, i) =>
      Math.max(40, Math.round(220 - i * 2.2)),
    )
    latestVisualizerFrame.waveform = Array.from({ length: 64 }, (_, i) =>
      Math.round(128 + 96 * Math.sin((i / 64) * Math.PI * 6)),
    )
    latestVisualizerFrame.updatedAt = Date.now()

    const wrapper = mount(OrbitalStatsConstellation, {
      props: {
        musicCount: 6,
        favoriteCount: 3,
        recentCount: 6,
        playlistCount: 1,
        collageCovers: [],
        isPlaying: true,
        isActive: true,
        isLight: false,
        isRtl: false,
      },
      global: {
        plugins: [pinia, i18n],
      },
    })

    await nextTick()

    const localCanvas = wrapper.find('.eq-local')
    const favCanvas = wrapper.find('.eq-fav')
    const recentCanvas = wrapper.find('.eq-recent')
    const playlistsCanvas = wrapper.find('.eq-playlists')

    expect(localCanvas.attributes('data-eq-style')).toBe('bars')
    expect(favCanvas.attributes('data-eq-style')).toBe('spectrum')
    expect(recentCanvas.attributes('data-eq-style')).toBe('orbit')
    expect(playlistsCanvas.attributes('data-eq-style')).toBe('wave')

    const stylesSet = new Set([
      favCanvas.attributes('data-eq-style'),
      recentCanvas.attributes('data-eq-style'),
      playlistsCanvas.attributes('data-eq-style'),
    ])
    expect(stylesSet.size).toBe(3)
    expect(stylesSet.has('bars')).toBe(false)

    expect(visualizerSpy).toHaveBeenLastCalledWith({ enabled: true, fps: 60 })

    // Drive two animation frames in dark mode
    flushFrame(100)
    flushFrame(130)

    const localCtx = ctxMap.get(localCanvas.element as HTMLCanvasElement)!
    const favCtx = ctxMap.get(favCanvas.element as HTMLCanvasElement)!
    const recentCtx = ctxMap.get(recentCanvas.element as HTMLCanvasElement)!
    const playlistsCtx = ctxMap.get(playlistsCanvas.element as HTMLCanvasElement)!

    // 1. Local Music: layered ascending radial bars from low start clockwise to climax
    expect(localCtx.calls.moveTo).toBeGreaterThan(0)
    expect(localCtx.calls.lineTo).toBeGreaterThan(0)
    expect(localCtx.calls.stroke).toBeGreaterThan(0)
    expect(localCtx.segments).toHaveLength(48 * 3)
    const distinctWidths = new Set(localCtx.segments.map((s) => Number(s.lineWidth.toFixed(2))))
    expect(distinctWidths.size).toBeGreaterThan(3)
    const foregroundBars = localCtx.segments.slice(-48)
    const firstQuarterAvg =
      foregroundBars.slice(0, 12).reduce((sum, seg) => sum + seg.len, 0) / 12
    const lastQuarterAvg =
      foregroundBars.slice(36, 48).reduce((sum, seg) => sum + seg.len, 0) / 12
    expect(lastQuarterAvg).toBeGreaterThan(firstQuarterAvg * 1.6)

    // 2. Favorites: rainbow spectrum gradient (moveTo + lineTo + hsla stroke + tip/peak arc + fill)
    expect(favCtx.calls.moveTo).toBeGreaterThan(0)
    expect(favCtx.calls.lineTo).toBeGreaterThan(0)
    expect(favCtx.calls.stroke).toBeGreaterThan(0)
    expect(favCtx.strokeStyles.some((s) => s.startsWith('hsla('))).toBe(true)
    expect(favCtx.calls.arc).toBeGreaterThan(0)
    expect(favCtx.calls.fill).toBeGreaterThan(0)

    // 3. Recently Played: harmonic orbit (quadraticCurveTo + stroke for tracks + arc + fill for nodes)
    expect(recentCtx.calls.quadraticCurveTo).toBeGreaterThan(0)
    expect(recentCtx.calls.stroke).toBeGreaterThan(0)
    expect(recentCtx.calls.arc).toBeGreaterThan(0)
    expect(recentCtx.calls.fill).toBeGreaterThan(0)
    expect(recentCtx.calls.lineTo).toBe(0)

    // 4. Playlists: circular oscilloscope waveform (setLineDash + quadraticCurveTo + fill + stroke)
    expect(playlistsCtx.calls.setLineDash).toBeGreaterThan(0)
    expect(playlistsCtx.calls.quadraticCurveTo).toBeGreaterThan(0)
    expect(playlistsCtx.calls.fill).toBeGreaterThan(0)
    expect(playlistsCtx.calls.stroke).toBeGreaterThan(0)
    expect(playlistsCtx.globalAlpha).toBe(1)

    // Also render cleanly in light mode
    await wrapper.setProps({ isLight: true })
    flushFrame(160)
    expect(playlistsCtx.globalAlpha).toBe(1)

    wrapper.unmount()
    expect(cancelAnimationFrame).toHaveBeenCalled()
    expect(visualizerSpy).toHaveBeenLastCalledWith({ enabled: false, fps: 60 })
  })
})
