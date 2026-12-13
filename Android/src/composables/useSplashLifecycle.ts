import { computed, onUnmounted, ref, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSettingsStore } from '@/stores/settings.store'
import {
  computeDeltaSeconds,
  getFrameIntervalThresholdMs,
  normalizeFrameRate,
} from '@/utils/frame-rate'

export interface SplashSequenceOptions {
  minDisplayMs: number
  exitDurationMs: number
  fadeOutMs?: number
  disabled?: boolean
  onTriggerExit: () => void
  onFinished: () => void
}

/**
 * Shared lifecycle manager for splash animations.
 * Ensures every timer, interval, RAF loop, DOM listener, and canvas buffer
 * is deterministically released on unmount or early skip.
 */
export function useSplashLifecycle() {
  const { t, locale } = useI18n()
  const settingsStore = useSettingsStore()
  const visible = ref(true)

  const timeouts = new Set<number>()
  const intervals = new Set<number>()
  const rafs = new Set<number>()
  const cleanups: Array<() => void> = []
  const canvasRefs: Array<Ref<HTMLCanvasElement | null>> = []
  let unmounted = false

  const appTitle = computed(() => {
    const translated = t('settings.about.appName')
    return translated || 'Guli Music'
  })

  // Keep Arabic cursive ligatures connected; animate CJK / Latin glyphs character-by-character.
  const isLigatureTitle = computed(
    () => locale.value === 'ar-SA' || /[\u0600-\u06FF\u0750-\u077F]/.test(appTitle.value)
  )

  const titleUnits = computed(() => {
    if (isLigatureTitle.value) {
      return [appTitle.value]
    }
    return Array.from(appTitle.value)
  })

  function trackTimeout(callback: () => void, delayMs: number): number {
    const id = window.setTimeout(() => {
      timeouts.delete(id)
      if (!unmounted) {
        callback()
      }
    }, delayMs)
    timeouts.add(id)
    return id
  }

  function trackInterval(callback: () => void, delayMs: number): number {
    const id = window.setInterval(() => {
      if (!unmounted) {
        callback()
      }
    }, delayMs)
    intervals.add(id)
    return id
  }

  function trackRaf(callback: FrameRequestCallback): number {
    const id = window.requestAnimationFrame((ts) => {
      rafs.delete(id)
      if (!unmounted) {
        callback(ts)
      }
    })
    rafs.add(id)
    return id
  }

  function startFrameLoop(renderFrame: (deltaScale: number, dtSec: number) => void): void {
    let lastDrawMs = 0
    const tick = (ts: number) => {
      if (unmounted) return
      const fps = normalizeFrameRate(settingsStore.visualizationFrameRate)
      const minInterval = getFrameIntervalThresholdMs(fps)
      if (lastDrawMs > 0 && ts - lastDrawMs < minInterval) {
        trackRaf(tick)
        return
      }
      const dtSec = computeDeltaSeconds(ts, lastDrawMs, fps)
      lastDrawMs = ts
      const deltaScale = dtSec * 60
      renderFrame(deltaScale, dtSec)
      if (!unmounted) {
        trackRaf(tick)
      }
    }
    trackRaf(tick)
  }

  function registerListener<K extends keyof WindowEventMap>(
    type: K,
    handler: (ev: WindowEventMap[K]) => void,
    options?: AddEventListenerOptions
  ) {
    window.addEventListener(type, handler, options)
    cleanups.push(() => {
      window.removeEventListener(type, handler, options)
    })
  }

  function registerCanvas(canvasRef: Ref<HTMLCanvasElement | null>) {
    canvasRefs.push(canvasRef)
  }

  function registerCleanup(fn: () => void) {
    cleanups.push(fn)
  }

  function sleepTracked(ms: number): Promise<boolean> {
    if (ms <= 0) return Promise.resolve(!unmounted)
    return new Promise((resolve) => {
      const id = window.setTimeout(() => {
        timeouts.delete(id)
        resolve(!unmounted)
      }, ms)
      timeouts.add(id)
    })
  }

  async function runSequence(options: SplashSequenceOptions) {
    const {
      minDisplayMs,
      exitDurationMs,
      fadeOutMs = 450,
      disabled = false,
      onTriggerExit,
      onFinished,
    } = options

    const startTime = Date.now()
    if (window.__preloadPromise) {
      try {
        await window.__preloadPromise
      } catch (err) {
        console.error('[Splash] Preload error:', err)
      }
    }

    if (unmounted) return

    if (disabled) {
      visible.value = false
      onFinished()
      return
    }

    const elapsed = Date.now() - startTime
    const remaining = Math.max(0, minDisplayMs - elapsed)
    if (remaining > 0) {
      const ok = await sleepTracked(remaining)
      if (!ok) return
    }

    onTriggerExit()

    const exitOk = await sleepTracked(exitDurationMs)
    if (!exitOk) return

    visible.value = false
    trackTimeout(() => {
      onFinished()
    }, fadeOutMs)
  }

  onUnmounted(() => {
    unmounted = true
    timeouts.forEach((id) => window.clearTimeout(id))
    timeouts.clear()
    intervals.forEach((id) => window.clearInterval(id))
    intervals.clear()
    rafs.forEach((id) => window.cancelAnimationFrame(id))
    rafs.clear()
    for (const cleanup of cleanups) {
      try {
        cleanup()
      } catch {
        // Ignore cleanup errors during teardown
      }
    }
    cleanups.length = 0
    for (const cRef of canvasRefs) {
      if (cRef.value) {
        cRef.value.width = 0
        cRef.value.height = 0
      }
    }
  })

  return {
    visible,
    titleUnits,
    isLigatureTitle,
    trackTimeout,
    trackInterval,
    trackRaf,
    startFrameLoop,
    registerListener,
    registerCanvas,
    registerCleanup,
    runSequence,
  }
}
