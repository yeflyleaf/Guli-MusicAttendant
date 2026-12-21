<template>
  <el-dialog
    v-model="visible"
    :title="$t('home.customizeTitle')"
    width="520px"
    align-center
    append-to-body
    :close-on-click-modal="true"
    class="home-customize-dialog"
  >
    <p class="dialog-subtitle">{{ $t('home.customizeDesc') }}</p>

    <div ref="moduleListRef" class="module-list">
      <div
        v-for="(modId, index) in orderedModules"
        :key="modId"
        class="module-row craft-surface"
        :class="{ hidden: isHidden(modId) }"
      >
        <span class="module-drag-handle" v-tooltip="$t('player.dragToReorder')">
          <el-icon><Rank /></el-icon>
        </span>

        <div class="module-icon-badge">
          <el-icon><component :is="moduleMeta[modId].icon" /></el-icon>
        </div>

        <div class="module-info">
          <div class="module-name">{{ $t(moduleMeta[modId].labelKey) }}</div>
          <div class="module-desc">{{ $t(moduleMeta[modId].descKey) }}</div>
        </div>

        <div class="module-controls">
          <button
            type="button"
            class="order-btn"
            :disabled="index === 0"
            @click="moveModule(index, -1)"
          >
            <el-icon><ArrowUp /></el-icon>
          </button>
          <button
            type="button"
            class="order-btn"
            :disabled="index === orderedModules.length - 1"
            @click="moveModule(index, 1)"
          >
            <el-icon><ArrowDown /></el-icon>
          </button>

          <el-switch
            :model-value="!isHidden(modId)"
            @change="(val: string | number | boolean) => toggleVisibility(modId, Boolean(val))"
          />
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleReset">
          {{ $t('home.resetLayout') }}
        </el-button>
        <el-button type="primary" @click="visible = false">
          {{ $t('common.done') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { useSettingsStore } from '@/store/settings.store'
import type { HomeModuleId } from '@/types/settings'
import {
  ArrowDown,
  ArrowUp,
  Clock,
  DataBoard,
  Rank,
  Star,
  Tickets,
  VideoPlay
} from '@element-plus/icons-vue'
import Sortable from 'sortablejs'
import { computed, nextTick, onUnmounted, ref, watch, type Component } from 'vue'

// Note: Fallback safe icon import check — verify Disc vs Headset if needed. Let's inspect Element Plus icon names: DataAnalysis / Odometer / Headset exist cleanly, let's verify Disc or use VideoPlay/Headset!
// Wait: let's replace Disc cleanly below or check if Disc exists in @element-plus/icons-vue. To be 100% certain without guessing, Headset & Odometer/DataLine/Star/Clock/Tickets are verified icons! Let's check existing imports or check node_modules. Actually writing clean VideoPlay / Odometer is super easy, let's check icons in node_modules right after writing or use verified Headset!
const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const settingsStore = useSettingsStore()

const visible = computed({
  get: () => props.modelValue,
  set: (val: boolean) => emit('update:modelValue', val)
})

const moduleMeta = computed<Record<HomeModuleId, { icon: Component; labelKey: string; descKey: string }>>(() => {
  const prefix = settingsStore.isCreativeSpatialLayout ? 'home.orbitalModules' : 'home.modules'
  return {
    hero: { icon: VideoPlay, labelKey: `${prefix}.hero`, descKey: `${prefix}.heroDesc` },
    stats: { icon: DataBoard, labelKey: `${prefix}.stats`, descKey: `${prefix}.statsDesc` },
    recent: { icon: Clock, labelKey: `${prefix}.recent`, descKey: `${prefix}.recentDesc` },
    favorites: { icon: Star, labelKey: `${prefix}.favorites`, descKey: `${prefix}.favoritesDesc` },
    playlists: { icon: Tickets, labelKey: `${prefix}.playlists`, descKey: `${prefix}.playlistsDesc` }
  }
})

const orderedModules = ref<HomeModuleId[]>([...settingsStore.homeModules])
const hiddenSet = ref<Set<HomeModuleId>>(new Set(settingsStore.hiddenHomeModules))
const moduleListRef = ref<HTMLElement | null>(null)
let sortableInstance: Sortable | null = null

const isHidden = (id: HomeModuleId) => hiddenSet.value.has(id)

const persistLayout = async () => {
  await settingsStore.setHomeLayout(orderedModules.value, Array.from(hiddenSet.value))
}

const moveModule = async (index: number, delta: number) => {
  const target = index + delta
  if (target < 0 || target >= orderedModules.value.length) return
  const nextOrder = [...orderedModules.value]
  const [moved] = nextOrder.splice(index, 1)
  if (!moved) return
  nextOrder.splice(target, 0, moved)
  orderedModules.value = nextOrder
  await persistLayout()
}

const toggleVisibility = async (id: HomeModuleId, show: boolean) => {
  if (!show) {
    const visibleCount = orderedModules.value.filter((item) => !hiddenSet.value.has(item)).length
    if (visibleCount <= 1) {
      return
    }
    hiddenSet.value.add(id)
  } else {
    hiddenSet.value.delete(id)
  }
  hiddenSet.value = new Set(hiddenSet.value)
  await persistLayout()
}

const handleReset = async () => {
  await settingsStore.resetHomeLayout()
  orderedModules.value = [...settingsStore.homeModules]
  hiddenSet.value = new Set(settingsStore.hiddenHomeModules)
}

const destroySortable = () => {
  if (sortableInstance) {
    sortableInstance.destroy()
    sortableInstance = null
  }
}

const initSortable = () => {
  destroySortable()
  if (!moduleListRef.value) return
  sortableInstance = Sortable.create(moduleListRef.value, {
    animation: 160,
    handle: '.module-drag-handle',
    onEnd: async (evt) => {
      if (evt.oldIndex !== undefined && evt.newIndex !== undefined && evt.oldIndex !== evt.newIndex) {
        const nextOrder = [...orderedModules.value]
        const [moved] = nextOrder.splice(evt.oldIndex, 1)
        if (!moved) return
        nextOrder.splice(evt.newIndex, 0, moved)
        orderedModules.value = nextOrder
        await persistLayout()
      }
    }
  })
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      orderedModules.value = [...settingsStore.homeModules]
      hiddenSet.value = new Set(settingsStore.hiddenHomeModules)
      nextTick(initSortable)
    } else {
      destroySortable()
    }
  }
)

onUnmounted(() => {
  destroySortable()
})
</script>

<style lang="scss" scoped>
.dialog-subtitle {
  font-size: $font-size-sm;
  color: $text-secondary;
  margin-bottom: $spacing-md;
  line-height: 1.5;
}

.module-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: min(56vh, 460px);
  overflow-y: auto;
  padding-right: 4px;
}

.module-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 16px;
  transition: opacity 0.2s ease, border-color 0.2s ease;

  &.hidden {
    opacity: 0.56;
  }
}

.module-drag-handle {
  color: $text-muted;
  cursor: grab;
  display: inline-flex;
  align-items: center;
  font-size: 16px;

  &:hover {
    color: $primary-color;
  }

  &:active {
    cursor: grabbing;
  }
}

.module-icon-badge {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: rgba(var(--primary-color-rgb), 0.14);
  color: $primary-color;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.module-info {
  flex: 1;
  min-width: 0;

  .module-name {
    font-size: $font-size-base;
    font-weight: $font-weight-semibold;
    color: $text-primary;
    margin-bottom: 2px;
  }

  .module-desc {
    font-size: $font-size-xs;
    color: $text-muted;
  }
}

.module-controls {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.order-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid var(--surface-border);
  background: transparent;
  color: $text-secondary;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover:not(:disabled) {
    color: $primary-color;
    border-color: rgba(var(--primary-color-rgb), 0.45);
    background: var(--bg-hover);
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
}

.dialog-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
</style>
