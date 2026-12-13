import { reactive } from 'vue'

export interface ConfirmOptions {
  title?: string
  message: string
  confirmText?: string
  cancelText?: string
  type?: 'info' | 'warning' | 'danger'
}

interface ConfirmState {
  visible: boolean
  title: string
  message: string
  confirmText: string
  cancelText: string
  type: 'info' | 'warning' | 'danger'
}

const state = reactive<ConfirmState>({
  visible: false,
  title: '',
  message: '',
  confirmText: '',
  cancelText: '',
  type: 'warning',
})

let resolver: ((confirmed: boolean) => void) | null = null

export function showConfirm(options: ConfirmOptions): Promise<boolean> {
  if (resolver) {
    resolver(false)
    resolver = null
  }
  state.title = options.title ?? ''
  state.message = options.message
  state.confirmText = options.confirmText ?? ''
  state.cancelText = options.cancelText ?? ''
  state.type = options.type ?? 'warning'
  state.visible = true

  return new Promise<boolean>((resolve) => {
    resolver = resolve
  })
}

export function resolveConfirm(confirmed: boolean): void {
  state.visible = false
  if (resolver) {
    const done = resolver
    resolver = null
    done(confirmed)
  }
}

export function useConfirm() {
  return {
    confirmState: state,
    showConfirm,
    resolveConfirm,
  }
}
