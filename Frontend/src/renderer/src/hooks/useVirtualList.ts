/**
 * 高性能虚拟滚动列表与虚拟网格 Hook
 * - 滚动过程中不将 scrollTop 暴露为响应式状态，仅在整型可视窗口 [start, end) 真正变化时触发更新
 * - 支持 spacerRef 自动计算相对于滚动容器的头部偏移，兼容容器内 sticky 表头与页面级共享滚动容器
 */
import { useSettingsStore } from '@/store/settings.store'
import {
  computed,
  nextTick,
  onBeforeUnmount,
  ref,
  unref,
  watch,
  type ComputedRef,
  type Ref
} from 'vue'

export interface VirtualItem<T> {
  item: T
  index: number
}

export interface UseVirtualListOptions<T> {
  items: Ref<readonly T[]> | ComputedRef<readonly T[]>
  containerRef: Ref<HTMLElement | null>
  spacerRef?: Ref<HTMLElement | null>
  itemHeight: Ref<number> | ComputedRef<number> | number
  overscan?: number
  enabled?: Ref<boolean> | ComputedRef<boolean>
  active?: Ref<boolean> | ComputedRef<boolean>
  frozen?: Ref<boolean>
}

export interface UseVirtualGridOptions<T> {
  items: Ref<readonly T[]> | ComputedRef<readonly T[]>
  containerRef: Ref<HTMLElement | null>
  spacerRef?: Ref<HTMLElement | null>
  minColumnWidth: Ref<number> | ComputedRef<number> | number
  gap: Ref<number> | ComputedRef<number> | number
  extraCardHeight: number
  overscanRows?: number
  enabled?: Ref<boolean> | ComputedRef<boolean>
  active?: Ref<boolean> | ComputedRef<boolean>
}

/**
 * 与 main.scss 中 --row-height + --row-gap 对应的总行高
 */
export function useDensityRowHeight(): ComputedRef<number> {
  const settingsStore = useSettingsStore()
  return computed(() => {
    switch (settingsStore.listDensity) {
      case 'compact':
        return 52 // 48px + 4px
      case 'spacious':
        return 76 // 68px + 8px
      case 'comfortable':
      default:
        return 64 // 58px + 6px
    }
  })
}

function measureSpacerOffset(spacer: HTMLElement | null | undefined, container: HTMLElement): number {
  if (!spacer) return 0
  return Math.max(0, spacer.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop)
}

export function useVirtualList<T>(options: UseVirtualListOptions<T>) {
  const overscan = options.overscan ?? 10

  // 仅保存整型窗口边界，滚动像素变化不会触发 Vue 重渲染
  const startIndex = ref(0)
  const endIndex = ref(0)

  let rawScrollTop = 0
  let rawContainerHeight = 600
  let rawHeaderOffset = 0
  let attachedEl: HTMLElement | null = null
  let resizeObserver: ResizeObserver | null = null
  let frozenRange: { start: number; end: number } | null = null

  const itemSize = computed(() => Math.max(1, unref(options.itemHeight)))
  const isEnabled = computed(() => (options.enabled ? options.enabled.value : true))
  const isActive = computed(() => (options.active ? options.active.value : true))

  const totalHeight = computed(() => options.items.value.length * itemSize.value)
  const offsetY = computed(() => startIndex.value * itemSize.value)

  const computeWindow = (): { start: number; end: number } => {
    const total = options.items.value.length
    if (!isEnabled.value || total === 0) {
      return { start: 0, end: 0 }
    }
    const size = itemSize.value
    const viewHeight = rawContainerHeight > 0 ? rawContainerHeight : 600
    const relScrollTop = Math.max(0, rawScrollTop - rawHeaderOffset)
    const rawStart = Math.floor(relScrollTop / size)
    const rawEnd = Math.ceil((relScrollTop + viewHeight) / size)
    const start = Math.max(0, rawStart - overscan)
    const end = Math.min(total, rawEnd + overscan)
    return { start, end }
  }

  const applyRange = (next: { start: number; end: number }) => {
    if (startIndex.value !== next.start) {
      startIndex.value = next.start
    }
    if (endIndex.value !== next.end) {
      endIndex.value = next.end
    }
  }

  const updateWindow = () => {
    if (frozenRange) {
      applyRange(frozenRange)
      return
    }
    applyRange(computeWindow())
  }

  if (options.frozen) {
    watch(options.frozen, (isFrozen) => {
      if (isFrozen) {
        frozenRange = { ...computeWindow() }
        applyRange(frozenRange)
      } else {
        frozenRange = null
        updateWindow()
      }
    })
  }

  const visibleItems = computed<VirtualItem<T>[]>(() => {
    if (!isEnabled.value) return []
    const list = options.items.value
    const total = list.length
    const start = Math.min(Math.max(0, startIndex.value), total)
    const end = Math.min(Math.max(start, endIndex.value), total)
    const slice: VirtualItem<T>[] = []
    for (let i = start; i < end; i++) {
      slice.push({ item: list[i], index: i })
    }
    return slice
  })

  const syncViewport = () => {
    const el = options.containerRef.value
    if (!el) return
    const nextHeight = el.clientHeight
    if (nextHeight > 0) {
      rawContainerHeight = nextHeight
    }
    rawScrollTop = el.scrollTop
    if (options.spacerRef?.value) {
      rawHeaderOffset = measureSpacerOffset(options.spacerRef.value, el)
    } else {
      rawHeaderOffset = 0
    }
    updateWindow()
  }

  const onScroll = () => {
    if (!attachedEl) return
    rawScrollTop = attachedEl.scrollTop
    updateWindow()
  }

  const detach = () => {
    if (attachedEl) {
      attachedEl.removeEventListener('scroll', onScroll)
      attachedEl = null
    }
    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    }
  }

  const attach = (el: HTMLElement | null) => {
    detach()
    if (!el || !isActive.value) return
    attachedEl = el
    el.addEventListener('scroll', onScroll, { passive: true })
    syncViewport()
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        syncViewport()
      })
      resizeObserver.observe(el)
    }
  }

  watch(
    [options.containerRef, isActive],
    ([el, active]) => {
      if (!el || !active) {
        detach()
        return
      }
      attach(el)
    },
    { immediate: true, flush: 'post' }
  )

  watch([() => options.items.value.length, itemSize, isEnabled], () => {
    const el = options.containerRef.value
    if (el) {
      const viewHeight = el.clientHeight || rawContainerHeight
      const maxScroll = Math.max(0, rawHeaderOffset + totalHeight.value - viewHeight)
      if (el.scrollTop > maxScroll) {
        el.scrollTop = maxScroll
        rawScrollTop = maxScroll
      }
    }
    updateWindow()
  })

  const scrollToIndex = (
    index: number,
    block: 'start' | 'center' | 'nearest' = 'center',
    behavior: ScrollBehavior = 'auto'
  ) => {
    const el = options.containerRef.value
    if (!el || index < 0 || index >= options.items.value.length) return
    const size = itemSize.value
    const viewHeight = el.clientHeight || rawContainerHeight
    const itemTop = rawHeaderOffset + index * size
    const itemBottom = itemTop + size
    let targetTop = el.scrollTop

    if (block === 'start') {
      targetTop = itemTop
    } else if (block === 'center') {
      targetTop = itemTop - (viewHeight - size) / 2
    } else {
      if (itemTop < el.scrollTop) {
        targetTop = itemTop
      } else if (itemBottom > el.scrollTop + viewHeight) {
        targetTop = itemBottom - viewHeight
      }
    }

    const maxScroll = Math.max(0, rawHeaderOffset + totalHeight.value - viewHeight)
    const clamped = Math.max(0, Math.min(targetTop, maxScroll))
    el.scrollTo({ top: clamped, behavior })
    rawScrollTop = clamped
    updateWindow()
  }

  const resetScroll = () => {
    rawScrollTop = 0
    if (options.containerRef.value) {
      options.containerRef.value.scrollTop = 0
    }
    updateWindow()
    nextTick(syncViewport)
  }

  onBeforeUnmount(() => {
    detach()
  })

  return {
    visibleItems,
    totalHeight,
    offsetY,
    startIndex,
    endIndex,
    scrollToIndex,
    syncViewport,
    resetScroll
  }
}

export function useVirtualGrid<T>(options: UseVirtualGridOptions<T>) {
  const overscanRows = options.overscanRows ?? 3

  const containerWidth = ref(960)
  const startRow = ref(0)
  const endRow = ref(0)

  let rawScrollTop = 0
  let rawContainerHeight = 600
  let rawHeaderOffset = 0
  let attachedEl: HTMLElement | null = null
  let resizeObserver: ResizeObserver | null = null

  const minCol = computed(() => Math.max(100, unref(options.minColumnWidth)))
  const gapSize = computed(() => Math.max(0, unref(options.gap)))
  const isEnabled = computed(() => (options.enabled ? options.enabled.value : true))
  const isActive = computed(() => (options.active ? options.active.value : true))

  const columns = computed(() => {
    const width = containerWidth.value > 0 ? containerWidth.value : 960
    return Math.max(1, Math.floor((width + gapSize.value) / (minCol.value + gapSize.value)))
  })

  const cardWidth = computed(() => {
    const width = containerWidth.value > 0 ? containerWidth.value : 960
    const cols = columns.value
    return Math.max(100, (width - gapSize.value * (cols - 1)) / cols)
  })

  const rowHeight = computed(() =>
    Math.max(180, Math.round(cardWidth.value + options.extraCardHeight + gapSize.value))
  )

  const rowCount = computed(() => Math.ceil(options.items.value.length / columns.value))
  const totalHeight = computed(() => rowCount.value * rowHeight.value)
  const offsetY = computed(() => startRow.value * rowHeight.value)

  const updateWindow = () => {
    const totalRows = rowCount.value
    if (!isEnabled.value || totalRows === 0) {
      if (startRow.value !== 0) startRow.value = 0
      if (endRow.value !== 0) endRow.value = 0
      return
    }
    const rHeight = rowHeight.value
    const viewHeight = rawContainerHeight > 0 ? rawContainerHeight : 600
    const relScrollTop = Math.max(0, rawScrollTop - rawHeaderOffset)
    const nextStart = Math.max(0, Math.floor(relScrollTop / rHeight) - overscanRows)
    const nextEnd = Math.min(totalRows, Math.ceil((relScrollTop + viewHeight) / rHeight) + overscanRows)
    if (startRow.value !== nextStart) startRow.value = nextStart
    if (endRow.value !== nextEnd) endRow.value = nextEnd
  }

  const visibleItems = computed<VirtualItem<T>[]>(() => {
    if (!isEnabled.value) return []
    const list = options.items.value
    const cols = columns.value
    const startIdx = startRow.value * cols
    const endIdx = Math.min(list.length, endRow.value * cols)
    const slice: VirtualItem<T>[] = []
    for (let i = startIdx; i < endIdx; i++) {
      slice.push({ item: list[i], index: i })
    }
    return slice
  })

  const syncViewport = () => {
    const el = options.containerRef.value
    if (!el) return
    const widthSource = options.spacerRef?.value || el
    const nextWidth = widthSource.clientWidth
    const nextHeight = el.clientHeight
    if (nextWidth > 0 && containerWidth.value !== nextWidth) {
      containerWidth.value = nextWidth
    }
    if (nextHeight > 0) {
      rawContainerHeight = nextHeight
    }
    rawScrollTop = el.scrollTop
    if (options.spacerRef?.value) {
      rawHeaderOffset = measureSpacerOffset(options.spacerRef.value, el)
    } else {
      rawHeaderOffset = 0
    }
    updateWindow()
  }

  const onScroll = () => {
    if (!attachedEl) return
    rawScrollTop = attachedEl.scrollTop
    updateWindow()
  }

  const detach = () => {
    if (attachedEl) {
      attachedEl.removeEventListener('scroll', onScroll)
      attachedEl = null
    }
    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    }
  }

  const attach = (el: HTMLElement | null) => {
    detach()
    if (!el || !isActive.value) return
    attachedEl = el
    el.addEventListener('scroll', onScroll, { passive: true })
    syncViewport()
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        syncViewport()
      })
      resizeObserver.observe(el)
      if (options.spacerRef?.value && options.spacerRef.value !== el) {
        resizeObserver.observe(options.spacerRef.value)
      }
    }
  }

  watch(
    [options.containerRef, isActive],
    ([el, active]) => {
      if (!el || !active) {
        detach()
        return
      }
      attach(el)
    },
    { immediate: true, flush: 'post' }
  )

  watch([rowCount, rowHeight, isEnabled], () => {
    const el = options.containerRef.value
    if (el) {
      const viewHeight = el.clientHeight || rawContainerHeight
      const maxScroll = Math.max(0, rawHeaderOffset + totalHeight.value - viewHeight)
      if (el.scrollTop > maxScroll) {
        el.scrollTop = maxScroll
        rawScrollTop = maxScroll
      }
    }
    updateWindow()
  })

  const resetScroll = () => {
    rawScrollTop = 0
    if (options.containerRef.value) {
      options.containerRef.value.scrollTop = 0
    }
    updateWindow()
    nextTick(syncViewport)
  }

  onBeforeUnmount(() => {
    detach()
  })

  return {
    visibleItems,
    columns,
    rowHeight,
    totalHeight,
    offsetY,
    syncViewport,
    resetScroll
  }
}
