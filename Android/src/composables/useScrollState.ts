import { ref } from 'vue'

export const isMainScrolling = ref(false)

const SCROLL_IDLE_DELAY_MS = 140

/**
 * Binds a passive scroll listener to the root scroll container so expensive animations and
 * off-critical canvas updates can pause briefly while the user is actively flinging/scrolling.
 */
export function bindMainScrollContainer(el: HTMLElement | null): () => void {
  if (!el) {
    isMainScrolling.value = false
    return () => {}
  }

  let idleTimer: ReturnType<typeof setTimeout> | null = null

  const clearIdleTimer = () => {
    if (idleTimer !== null) {
      clearTimeout(idleTimer)
      idleTimer = null
    }
  }

  const onScroll = () => {
    if (!isMainScrolling.value) {
      isMainScrolling.value = true
    }
    clearIdleTimer()
    idleTimer = setTimeout(() => {
      idleTimer = null
      isMainScrolling.value = false
    }, SCROLL_IDLE_DELAY_MS)
  }

  el.addEventListener('scroll', onScroll, { passive: true })

  return () => {
    el.removeEventListener('scroll', onScroll)
    clearIdleTimer()
    isMainScrolling.value = false
  }
}
