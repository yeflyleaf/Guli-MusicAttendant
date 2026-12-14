import { useSettingsStore } from '@/store/settings.store'
import { computed, onUnmounted, ref, type CSSProperties } from 'vue'

/**
 * Interactive pointer-tracked 3D card tilt and soft glare reflection.
 * Automatically disabled when the user turns off cardHoverTilt in Settings.
 */
export function useCardTilt(maxDeg = 6) {
  const settingsStore = useSettingsStore()
  const rx = ref(0)
  const ry = ref(0)
  const glareX = ref(50)
  const glareY = ref(50)
  const isHovering = ref(false)
  let rafId: number | null = null

  const tiltStyle = computed<CSSProperties>(() => {
    if (!settingsStore.cardHoverTilt) {
      return {}
    }

    return {
      transform: isHovering.value
        ? `perspective(900px) rotateX(${rx.value.toFixed(2)}deg) rotateY(${ry.value.toFixed(2)}deg) translateY(-4px) scale(1.015)`
        : 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)',
      '--glare-x': `${glareX.value.toFixed(1)}%`,
      '--glare-y': `${glareY.value.toFixed(1)}%`,
      '--tilt-hover': isHovering.value ? '1' : '0'
    } as CSSProperties
  })

  const onMouseMove = (event: MouseEvent) => {
    if (!settingsStore.cardHoverTilt) return
    const target = event.currentTarget as HTMLElement | null
    if (!target) return

    const rect = target.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return

    const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
    const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))

    if (rafId !== null) {
      cancelAnimationFrame(rafId)
    }

    rafId = requestAnimationFrame(() => {
      isHovering.value = true
      rx.value = (0.5 - py) * maxDeg * 2
      ry.value = (px - 0.5) * maxDeg * 2
      glareX.value = px * 100
      glareY.value = py * 100
      rafId = null
    })
  }

  const onMouseLeave = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    isHovering.value = false
    rx.value = 0
    ry.value = 0
    glareX.value = 50
    glareY.value = 50
  }

  onUnmounted(() => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  })

  return {
    tiltStyle,
    onMouseMove,
    onMouseLeave
  }
}
