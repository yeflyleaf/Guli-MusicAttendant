import { App } from '@capacitor/app'
import { Capacitor, type PluginListenerHandle } from '@capacitor/core'
import { onMounted, onUnmounted, ref } from 'vue'

export const isLowMemoryMode = ref(false)

let initialized = false
let refCount = 0
let appStateHandle: PluginListenerHandle | null = null

function pauseAllAnimations(): void {
  if (document.getElementById('memory-optimization-pause-animations')) return
  const style = document.createElement('style')
  style.id = 'memory-optimization-pause-animations'
  style.textContent = `
    *, *::before, *::after {
      animation-play-state: paused !important;
      transition: none !important;
    }
  `
  document.head.appendChild(style)
}

function resumeAllAnimations(): void {
  const style = document.getElementById('memory-optimization-pause-animations')
  if (style) {
    style.remove()
  }
}

function enterLowMemory(): void {
  if (isLowMemoryMode.value) return
  isLowMemoryMode.value = true
  pauseAllAnimations()
}

function exitLowMemory(): void {
  if (!isLowMemoryMode.value) return
  isLowMemoryMode.value = false
  resumeAllAnimations()
}

function handleVisibilityChange(): void {
  if (document.hidden) {
    enterLowMemory()
  } else {
    exitLowMemory()
  }
}

export function useMemoryOptimization() {
  onMounted(async () => {
    refCount++
    if (initialized) return
    initialized = true
    document.addEventListener('visibilitychange', handleVisibilityChange)
    if (Capacitor.isNativePlatform()) {
      appStateHandle = await App.addListener('appStateChange', ({ isActive }) => {
        if (isActive) {
          exitLowMemory()
        } else {
          enterLowMemory()
        }
      })
    }
  })

  onUnmounted(() => {
    refCount = Math.max(0, refCount - 1)
    if (refCount === 0 && initialized) {
      initialized = false
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      if (appStateHandle) {
        void appStateHandle.remove()
        appStateHandle = null
      }
      exitLowMemory()
    }
  })

  return {
    isLowMemoryMode,
  }
}
