import { ref } from 'vue'

export type ToastType = 'info' | 'success' | 'warning' | 'error'

export interface ToastAction {
  label: string
  onClick: () => void | Promise<void>
}

export interface ToastItem {
  id: number
  message: string
  type: ToastType
  action?: ToastAction
}

const toasts = ref<ToastItem[]>([])
let nextId = 1

export function showToast(
  message: string,
  type: ToastType = 'info',
  durationMs = 2400,
  action?: ToastAction,
): void {
  const id = nextId++
  toasts.value.push({ id, message, type, action })
  if (durationMs > 0) {
    setTimeout(() => {
      dismissToast(id)
    }, durationMs)
  }
}

export function dismissToast(id: number): void {
  toasts.value = toasts.value.filter((item) => item.id !== id)
}

export function useToast() {
  return {
    toasts,
    showToast,
    dismissToast,
  }
}
