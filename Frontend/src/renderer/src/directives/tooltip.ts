/**
 * 全局主题自适应自定义悬浮提示指令（v-tooltip）
 * 使用单一挂载于 body 的浮层节点与 WeakMap，兼顾大列表性能与全主题实时配色同步。
 */
import type { Directive, DirectiveBinding } from 'vue'

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right'

export interface TooltipOptions {
  content?: string | null
  placement?: TooltipPlacement
  delay?: number
  disabled?: boolean
}

export type TooltipBindingValue = string | null | undefined | TooltipOptions
export type TooltipDirective = Directive<HTMLElement, TooltipBindingValue>

interface NormalizedTooltip {
  content: string
  placement: TooltipPlacement
  delay: number
  disabled: boolean
}

const DEFAULT_DELAY = 220
const SWITCH_DELAY = 60
const GAP = 9
const VIEWPORT_MARGIN = 8

const registry = new WeakMap<HTMLElement, NormalizedTooltip>()

let tipEl: HTMLDivElement | null = null
let tipTextEl: HTMLSpanElement | null = null
let listenersAttached = false
let activeTarget: HTMLElement | null = null
let showTimer: ReturnType<typeof setTimeout> | null = null
let lastHideAt = 0

function ensurePortal(): { el: HTMLDivElement; textEl: HTMLSpanElement } {
  if (tipEl && tipTextEl && tipEl.isConnected) {
    return { el: tipEl, textEl: tipTextEl }
  }
  const el = document.createElement('div')
  el.className = 'guli-theme-tooltip'
  el.setAttribute('role', 'tooltip')
  el.setAttribute('aria-hidden', 'true')
  el.dataset.placement = 'top'
  el.style.left = '-9999px'
  el.style.top = '-9999px'

  const textEl = document.createElement('span')
  textEl.className = 'guli-theme-tooltip__text'
  textEl.setAttribute('dir', 'auto')

  const arrowEl = document.createElement('span')
  arrowEl.className = 'guli-theme-tooltip__arrow'

  el.appendChild(textEl)
  el.appendChild(arrowEl)
  document.body.appendChild(el)

  tipEl = el
  tipTextEl = textEl
  return { el, textEl }
}

function clearShowTimer(): void {
  if (showTimer !== null) {
    clearTimeout(showTimer)
    showTimer = null
  }
}

function hideTooltip(): void {
  clearShowTimer()
  const hadActive = activeTarget !== null
  activeTarget = null
  if (tipEl) {
    if (tipEl.classList.contains('is-visible')) {
      lastHideAt = Date.now()
    }
    tipEl.classList.remove('is-visible')
    tipEl.setAttribute('aria-hidden', 'true')
  }
  if (hadActive && tipEl) {
    tipEl.style.left = '-9999px'
    tipEl.style.top = '-9999px'
  }
}

function resolvePlacement(
  targetRect: DOMRect,
  tipRect: DOMRect,
  preferred: TooltipPlacement,
  vw: number,
  vh: number
): TooltipPlacement {
  const canTop = targetRect.top - GAP - tipRect.height >= VIEWPORT_MARGIN
  const canBottom = targetRect.bottom + GAP + tipRect.height <= vh - VIEWPORT_MARGIN
  const canLeft = targetRect.left - GAP - tipRect.width >= VIEWPORT_MARGIN
  const canRight = targetRect.right + GAP + tipRect.width <= vw - VIEWPORT_MARGIN

  if (preferred === 'top' && !canTop && canBottom) return 'bottom'
  if (preferred === 'bottom' && !canBottom && canTop) return 'top'
  if (preferred === 'left' && !canLeft && canRight) return 'right'
  if (preferred === 'right' && !canRight && canLeft) return 'left'
  return preferred
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

function positionTooltip(target: HTMLElement, cfg: NormalizedTooltip): void {
  const { el, textEl } = ensurePortal()
  textEl.textContent = cfg.content
  el.dataset.placement = cfg.placement
  el.style.left = '-9999px'
  el.style.top = '-9999px'

  const vw = window.innerWidth
  const vh = window.innerHeight
  const targetRect = target.getBoundingClientRect()
  const tipRect = el.getBoundingClientRect()

  const placement = resolvePlacement(targetRect, tipRect, cfg.placement, vw, vh)
  el.dataset.placement = placement

  const tcx = targetRect.left + targetRect.width / 2
  const tcy = targetRect.top + targetRect.height / 2

  let left = 0
  let top = 0

  if (placement === 'top') {
    left = tcx - tipRect.width / 2
    top = targetRect.top - tipRect.height - GAP
  } else if (placement === 'bottom') {
    left = tcx - tipRect.width / 2
    top = targetRect.bottom + GAP
  } else if (placement === 'left') {
    left = targetRect.left - tipRect.width - GAP
    top = tcy - tipRect.height / 2
  } else {
    left = targetRect.right + GAP
    top = tcy - tipRect.height / 2
  }

  left = clamp(left, VIEWPORT_MARGIN, Math.max(VIEWPORT_MARGIN, vw - tipRect.width - VIEWPORT_MARGIN))
  top = clamp(top, VIEWPORT_MARGIN, Math.max(VIEWPORT_MARGIN, vh - tipRect.height - VIEWPORT_MARGIN))

  el.style.left = `${Math.round(left)}px`
  el.style.top = `${Math.round(top)}px`

  if (placement === 'top' || placement === 'bottom') {
    const arrowMin = Math.min(12, tipRect.width / 2)
    const arrowMax = Math.max(arrowMin, tipRect.width - 12)
    const arrowX = clamp(tcx - left, arrowMin, arrowMax)
    el.style.setProperty('--arrow-x', `${Math.round(arrowX)}px`)
  } else {
    const arrowMin = Math.min(12, tipRect.height / 2)
    const arrowMax = Math.max(arrowMin, tipRect.height - 12)
    const arrowY = clamp(tcy - top, arrowMin, arrowMax)
    el.style.setProperty('--arrow-y', `${Math.round(arrowY)}px`)
  }

  el.setAttribute('aria-hidden', 'false')
  // 强制触发重绘以保证首次弹出有平滑过渡
  void el.offsetWidth
  el.classList.add('is-visible')
}

function findTooltipTarget(node: EventTarget | null): HTMLElement | null {
  let cur: Element | null =
    node instanceof Element ? node : node instanceof Node ? node.parentElement : null
  while (cur && cur !== document.body && cur !== document.documentElement) {
    if (cur instanceof HTMLElement) {
      const cfg = registry.get(cur)
      if (cfg && !cfg.disabled && cfg.content) {
        return cur
      }
      if (cur.classList.contains('el-tooltip__trigger')) {
        return null
      }
    }
    cur = cur.parentElement
  }
  return null
}

function attachGlobalListeners(): void {
  if (listenersAttached || typeof document === 'undefined') return
  listenersAttached = true

  document.addEventListener(
    'pointerover',
    (e: PointerEvent) => {
      const target = findTooltipTarget(e.target)
      if (!target) {
        if (activeTarget !== null) {
          hideTooltip()
        }
        return
      }
      if (target === activeTarget && tipEl?.classList.contains('is-visible')) return

      const cfg = registry.get(target)
      if (!cfg || cfg.disabled || !cfg.content) return

      clearShowTimer()
      const recentlyVisible = activeTarget !== null || Date.now() - lastHideAt < 240
      const waitMs = recentlyVisible ? Math.min(cfg.delay, SWITCH_DELAY) : cfg.delay
      activeTarget = target
      showTimer = setTimeout(() => {
        showTimer = null
        if (activeTarget !== target || !target.isConnected) {
          hideTooltip()
          return
        }
        const latest = registry.get(target)
        if (!latest || latest.disabled || !latest.content) {
          hideTooltip()
          return
        }
        positionTooltip(target, latest)
      }, waitMs)
    },
    true
  )

  document.addEventListener(
    'pointerout',
    (e: PointerEvent) => {
      if (!activeTarget) return
      const nextTarget = findTooltipTarget(e.relatedTarget)
      if (nextTarget === activeTarget) return
      hideTooltip()
    },
    true
  )

  document.addEventListener('pointerdown', hideTooltip, true)
  document.addEventListener('scroll', hideTooltip, true)
  document.addEventListener('wheel', hideTooltip, { passive: true, capture: true })
  document.addEventListener('keydown', hideTooltip, true)
  window.addEventListener('blur', hideTooltip)
  window.addEventListener('resize', hideTooltip)
}

function normalizeBinding(binding: DirectiveBinding<TooltipBindingValue>): NormalizedTooltip {
  const mods = binding.modifiers
  const modPlacement: TooltipPlacement = mods.bottom
    ? 'bottom'
    : mods.left
      ? 'left'
      : mods.right
        ? 'right'
        : 'top'

  const raw = binding.value
  if (raw && typeof raw === 'object') {
    return {
      content: (raw.content ?? '').toString().trim(),
      placement: raw.placement ?? modPlacement,
      delay: typeof raw.delay === 'number' ? raw.delay : DEFAULT_DELAY,
      disabled: Boolean(raw.disabled)
    }
  }

  return {
    content: raw == null ? '' : String(raw).trim(),
    placement: modPlacement,
    delay: DEFAULT_DELAY,
    disabled: false
  }
}

function applyTooltip(el: HTMLElement, binding: DirectiveBinding<TooltipBindingValue>): void {
  if (el.hasAttribute('title')) {
    el.removeAttribute('title')
  }
  const cfg = normalizeBinding(binding)
  registry.set(el, cfg)

  if (el === activeTarget) {
    if (!cfg.content || cfg.disabled) {
      hideTooltip()
    } else if (tipEl?.classList.contains('is-visible')) {
      positionTooltip(el, cfg)
    }
  }
}

export const tooltipDirective: TooltipDirective = {
  mounted(el, binding) {
    attachGlobalListeners()
    applyTooltip(el, binding)
  },
  updated(el, binding) {
    applyTooltip(el, binding)
  },
  beforeUnmount(el) {
    registry.delete(el)
    if (el === activeTarget) {
      hideTooltip()
    }
  }
}
