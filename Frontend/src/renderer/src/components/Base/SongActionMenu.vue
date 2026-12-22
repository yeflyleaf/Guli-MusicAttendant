<template>
  <Teleport to="body">
    <transition name="song-menu-fade">
      <div
        v-if="modelValue"
        ref="menuRef"
        class="song-action-menu craft-surface"
        :style="menuStyle"
        role="menu"
        @click.stop
      >
        <template v-for="item in items" :key="item.command">
          <div v-if="item.divided" class="menu-divider" role="separator"></div>
          <button
            type="button"
            class="menu-item"
            :class="{ danger: item.danger }"
            role="menuitem"
            @click="handleSelect(item.command)"
          >
            {{ item.label }}
          </button>
        </template>
      </div>
    </transition>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch, type CSSProperties } from 'vue'

export interface SongActionMenuItem {
  command: string
  label: string
  divided?: boolean
  danger?: boolean
}

const props = defineProps<{
  modelValue: boolean
  anchorRect: DOMRect | null
  anchorEl?: HTMLElement | null
  items: SongActionMenuItem[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'select', command: string): void
}>()

const menuRef = ref<HTMLElement | null>(null)
const menuStyle = ref<CSSProperties>({
  left: '-9999px',
  top: '-9999px'
})

const close = () => {
  emit('update:modelValue', false)
}

const handleSelect = (command: string) => {
  emit('select', command)
  close()
}

const updatePosition = () => {
  const rect = props.anchorRect
  const el = menuRef.value
  if (!rect || !el) return

  const margin = 8
  const gap = 6
  const vw = window.innerWidth
  const vh = window.innerHeight
  const menuRect = el.getBoundingClientRect()

  let left = rect.right - menuRect.width
  if (left < margin) {
    left = rect.left
  }
  left = Math.max(margin, Math.min(left, vw - menuRect.width - margin))

  let top = rect.bottom + gap
  if (top + menuRect.height > vh - margin) {
    const aboveTop = rect.top - menuRect.height - gap
    top = aboveTop >= margin ? aboveTop : Math.max(margin, vh - menuRect.height - margin)
  }

  menuStyle.value = {
    left: `${Math.round(left)}px`,
    top: `${Math.round(top)}px`
  }
}

const onPointerDown = (event: PointerEvent) => {
  if (!props.modelValue || !menuRef.value) return
  const target = event.target as Node
  if (menuRef.value.contains(target)) return
  // 若点击的是当前触发按钮自身，交由按钮 click 事件做开关切换，避免先关后开闪烁
  if (props.anchorEl && props.anchorEl.contains(target)) return
  close()
}

const onKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.modelValue) {
    close()
  }
}

const onViewportChange = () => {
  if (props.modelValue) {
    close()
  }
}

const bindListeners = () => {
  document.addEventListener('pointerdown', onPointerDown, true)
  document.addEventListener('keydown', onKeyDown, true)
  window.addEventListener('resize', onViewportChange)
  window.addEventListener('scroll', onViewportChange, true)
}

const unbindListeners = () => {
  document.removeEventListener('pointerdown', onPointerDown, true)
  document.removeEventListener('keydown', onKeyDown, true)
  window.removeEventListener('resize', onViewportChange)
  window.removeEventListener('scroll', onViewportChange, true)
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      menuStyle.value = { left: '-9999px', top: '-9999px' }
      nextTick(() => {
        updatePosition()
      })
      bindListeners()
    } else {
      unbindListeners()
    }
  }
)

watch(
  () => props.anchorRect,
  () => {
    if (props.modelValue) {
      nextTick(updatePosition)
    }
  }
)

onBeforeUnmount(() => {
  unbindListeners()
})
</script>

<style lang="scss" scoped>
.song-action-menu {
  position: fixed;
  z-index: 3200;
  min-width: 156px;
  max-width: 240px;
  padding: 6px;
  border-radius: 14px;
  background: var(--surface-bg-elevated);
  border: 1px solid var(--surface-border);
  box-shadow: var(--shadow-lg);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
}

.menu-divider {
  height: 1px;
  margin: 5px 8px;
  background: var(--border-color-light);
}

.menu-item {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 8px 12px;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: $text-primary;
  font-size: $font-size-sm;
  text-align: start;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.14s ease, color 0.14s ease;

  &:hover {
    background: var(--bg-hover);
    color: $primary-color;
  }

  &.danger {
    color: var(--el-color-danger);

    &:hover {
      background: rgba(239, 68, 68, 0.12);
      color: var(--el-color-danger);
    }
  }
}

.song-menu-fade-enter-active,
.song-menu-fade-leave-active {
  transition: opacity 0.14s ease, transform 0.14s ease;
}

.song-menu-fade-enter-from,
.song-menu-fade-leave-to {
  opacity: 0;
  transform: scale(0.96);
}
</style>
