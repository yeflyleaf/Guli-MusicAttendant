import { useAudio } from '@/hooks/useAudio'
import { usePlayerStore } from '@/store/player.store'
import { computed, onUnmounted, ref, type ComponentPublicInstance } from 'vue'

/**
 * 线性进度条交互式拖拽与点击寻址 Hook
 * 使用函数 ref 绑定器以兼容 Vue 3 v-for 内渲染的进度条元素
 */
export function useProgressScrub() {
  const playerStore = usePlayerStore()
  const { seek } = useAudio(false)

  const trackEl = ref<HTMLElement | null>(null)
  const isScrubbing = ref(false)
  const isHoldingSeek = ref(false)
  const scrubPercent = ref(0)

  let activePointerId: number | null = null
  let activeDragEl: HTMLElement | null = null
  let settleTimer: number | null = null

  const setTrackRef = (el: Element | ComponentPublicInstance | null) => {
    trackEl.value = el instanceof HTMLElement ? el : null
  }

  const effectiveDuration = computed(() => {
    const d = playerStore.duration
    if (d > 0 && isFinite(d)) return d
    const fallback = playerStore.currentSong?.duration
    return fallback && fallback > 0 && isFinite(fallback) ? fallback : 0
  })

  const displayProgress = computed(() => {
    if (isScrubbing.value || isHoldingSeek.value) {
      return Math.min(100, Math.max(0, scrubPercent.value))
    }
    const dur = effectiveDuration.value
    if (dur <= 0) return 0
    const pct = (playerStore.currentTime / dur) * 100
    if (!Number.isFinite(pct)) return 0
    return Math.min(100, Math.max(0, pct))
  })

  const displayCurrentTime = computed(() => {
    const dur = effectiveDuration.value
    if ((isScrubbing.value || isHoldingSeek.value) && dur > 0) {
      return (scrubPercent.value / 100) * dur
    }
    return playerStore.currentTime
  })

  const calcPercent = (clientX: number, targetEl?: HTMLElement | null): number => {
    const el = targetEl ?? activeDragEl ?? trackEl.value
    if (!el || typeof el.getBoundingClientRect !== 'function') return 0
    const rect = el.getBoundingClientRect()
    if (rect.width <= 0) return 0
    const ratio = (clientX - rect.left) / rect.width
    return Math.min(100, Math.max(0, ratio * 100))
  }

  const cleanupListeners = () => {
    window.removeEventListener('pointermove', handlePointerMove)
    window.removeEventListener('pointerup', handlePointerUp)
    window.removeEventListener('pointercancel', handlePointerUp)
  }

  const releaseCaptureSafely = (el: HTMLElement | null, pointerId: number | null) => {
    if (!el || pointerId === null) return
    try {
      if (el.hasPointerCapture?.(pointerId)) {
        el.releasePointerCapture(pointerId)
      }
    } catch {
      // 忽略已卸载元素的指针释放异常
    }
  }

  const handlePointerMove = (event: PointerEvent) => {
    if (activePointerId !== event.pointerId || !isScrubbing.value) return
    scrubPercent.value = calcPercent(event.clientX)
  }

  const handlePointerUp = (event: PointerEvent) => {
    if (activePointerId !== event.pointerId) return
    const dragEl = activeDragEl
    const pointerId = activePointerId
    activePointerId = null
    activeDragEl = null
    cleanupListeners()
    releaseCaptureSafely(dragEl, pointerId)

    const dur = effectiveDuration.value
    if (isScrubbing.value && dur > 0) {
      const finalPct = calcPercent(event.clientX, dragEl)
      scrubPercent.value = finalPct
      const targetTime = (finalPct / 100) * dur
      playerStore.setCurrentTime(targetTime)
      seek(targetTime)
    }

    isScrubbing.value = false
    if (settleTimer !== null) {
      clearTimeout(settleTimer)
    }
    settleTimer = window.setTimeout(() => {
      isHoldingSeek.value = false
      settleTimer = null
    }, 160)
  }

  const handlePointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || effectiveDuration.value <= 0) return
    event.preventDefault()

    if (settleTimer !== null) {
      clearTimeout(settleTimer)
      settleTimer = null
    }

    const dragEl = event.currentTarget instanceof HTMLElement ? event.currentTarget : trackEl.value
    activePointerId = event.pointerId
    activeDragEl = dragEl
    try {
      dragEl?.setPointerCapture?.(event.pointerId)
    } catch {
      // 忽略指针捕获失败，仍由 window 监听兜底
    }

    isScrubbing.value = true
    isHoldingSeek.value = true
    scrubPercent.value = calcPercent(event.clientX, dragEl)

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)
  }

  const handleKeydown = (event: KeyboardEvent) => {
    const dur = effectiveDuration.value
    if (dur <= 0) return
    let nextTime: number | null = null
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      nextTime = Math.max(0, playerStore.currentTime - 5)
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      nextTime = Math.min(dur, playerStore.currentTime + 5)
    } else if (event.key === 'Home') {
      nextTime = 0
    } else if (event.key === 'End') {
      nextTime = dur
    }
    if (nextTime === null) return
    event.preventDefault()
    playerStore.setCurrentTime(nextTime)
    seek(nextTime)
  }

  onUnmounted(() => {
    if (settleTimer !== null) {
      clearTimeout(settleTimer)
      settleTimer = null
    }
    releaseCaptureSafely(activeDragEl, activePointerId)
    activePointerId = null
    activeDragEl = null
    isScrubbing.value = false
    isHoldingSeek.value = false
    cleanupListeners()
  })

  return {
    setTrackRef,
    isScrubbing,
    displayProgress,
    displayCurrentTime,
    handlePointerDown,
    handleKeydown
  }
}
