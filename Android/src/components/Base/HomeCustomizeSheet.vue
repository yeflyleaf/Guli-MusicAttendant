<template>
  <transition
    name="home-sheet"
    :duration="{ enter: 260, leave: 200 }"
    @after-enter="handleAfterEnter"
  >
    <div
      v-if="visible"
      class="sheet-backdrop"
      :class="{ 'is-rtl': settingsStore.language === 'ar-SA' }"
    >
      <div class="sheet-scrim" aria-hidden="true" @click="emit('close')"></div>
      <div class="sheet-panel">
        <div class="sheet-handle"></div>
        <div class="sheet-header">
          <div class="header-text">
            <h3>{{ $t('home.customizeTitle') }}</h3>
            <p class="header-desc">{{ $t('home.customizeDesc') }}</p>
          </div>
          <button
            type="button"
            class="icon-btn"
            :aria-label="$t('common.close')"
            @click="emit('close')"
          >
            <X :size="20" />
          </button>
        </div>

        <div class="space-mode-bar" role="group" :aria-label="$t('settings.appearance.homeSpaceStyle')">
          <button
            type="button"
            class="space-mode-btn"
            :class="{ active: settingsStore.homeSpaceStyle === 'orbital' }"
            @click="selectHomeSpace('orbital')"
          >
            <Orbit :size="15" />
            <span>{{ $t('settings.appearance.homeSpaceOrbital') }}</span>
          </button>
          <button
            type="button"
            class="space-mode-btn"
            :class="{ active: settingsStore.homeSpaceStyle === 'classic' }"
            @click="selectHomeSpace('classic')"
          >
            <LayoutGrid :size="15" />
            <span>{{ $t('settings.appearance.homeSpaceClassic') }}</span>
          </button>
        </div>

        <div
          ref="moduleListRef"
          class="module-list"
          @touchstart.passive="ensureSortableReady"
          @pointerdown="ensureSortableReady"
        >
          <div
            v-for="(modId, idx) in localModules"
            :key="modId"
            class="module-row"
            :class="{ hidden: isHidden(modId) }"
          >
            <div class="drag-handle" :aria-label="$t('android.dragHint')">
              <GripVertical :size="18" />
            </div>

            <div class="module-badge">
              <component :is="moduleIcon(modId)" :size="17" />
            </div>

            <div class="module-meta">
              <div class="module-name truncate">{{ $t(moduleLabelKey(modId)) }}</div>
              <div class="module-desc truncate">{{ $t(moduleDescKey(modId)) }}</div>
            </div>

            <div class="order-btns">
              <button
                type="button"
                class="step-btn"
                :disabled="idx === 0"
                :aria-label="$t('home.moveUp')"
                @click="moveModule(idx, -1)"
              >
                <ChevronUp :size="15" />
              </button>
              <button
                type="button"
                class="step-btn"
                :disabled="idx === localModules.length - 1"
                :aria-label="$t('home.moveDown')"
                @click="moveModule(idx, 1)"
              >
                <ChevronDown :size="15" />
              </button>
            </div>

            <input
              type="checkbox"
              class="switch-input"
              :checked="!isHidden(modId)"
              :aria-label="$t(moduleLabelKey(modId))"
              @change="toggleVisibility(modId)"
            />
          </div>
        </div>

        <div class="sheet-footer">
          <button type="button" class="btn btn-ghost reset-btn" @click="handleReset">
            <RotateCcw :size="15" />
            {{ $t('home.resetLayout') }}
          </button>
          <button type="button" class="btn btn-primary" @click="emit('close')">
            {{ $t('common.done') }}
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Disc3,
  GripVertical,
  LayoutGrid,
  ListMusic,
  Orbit,
  RotateCcw,
  Star,
  X,
} from 'lucide-vue-next'
import Sortable from 'sortablejs'
import { onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { triggerLightHaptic } from '@/composables/useHaptics'
import { showToast } from '@/composables/useToast'
import { useSettingsStore } from '@/stores/settings.store'
import { DEFAULT_HOME_MODULES, type HomeModuleId, type HomeSpaceStyle } from '@/types/settings'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const settingsStore = useSettingsStore()
const { t } = useI18n()

const moduleListRef = ref<HTMLElement | null>(null)
const localModules = ref<HomeModuleId[]>([...DEFAULT_HOME_MODULES])
const localHidden = ref<Set<HomeModuleId>>(new Set())
let sortableInstance: Sortable | null = null

const isHidden = (id: HomeModuleId): boolean => localHidden.value.has(id)

const moduleIcon = (id: HomeModuleId) => {
  switch (id) {
    case 'hero':
      return Disc3
    case 'stats':
      return LayoutGrid
    case 'recent':
      return Clock
    case 'favorites':
      return Star
    default:
      return ListMusic
  }
}

const moduleLabelKey = (id: HomeModuleId): string => {
  switch (id) {
    case 'hero':
      return 'home.moduleHero'
    case 'stats':
      return 'home.moduleStats'
    case 'recent':
      return 'home.moduleRecent'
    case 'favorites':
      return 'home.moduleFavorites'
    default:
      return 'home.modulePlaylists'
  }
}

const moduleDescKey = (id: HomeModuleId): string => {
  switch (id) {
    case 'hero':
      return 'home.moduleHeroDesc'
    case 'stats':
      return 'home.moduleStatsDesc'
    case 'recent':
      return 'home.moduleRecentDesc'
    case 'favorites':
      return 'home.moduleFavoritesDesc'
    default:
      return 'home.modulePlaylistsDesc'
  }
}

const persistLayout = () => {
  void settingsStore.setHomeLayout([...localModules.value], Array.from(localHidden.value))
}

const moveModule = (idx: number, delta: -1 | 1) => {
  const target = idx + delta
  if (target < 0 || target >= localModules.value.length) return
  const next = [...localModules.value]
  const [item] = next.splice(idx, 1)
  if (!item) return
  next.splice(target, 0, item)
  localModules.value = next
  void triggerLightHaptic()
  persistLayout()
}

const toggleVisibility = (id: HomeModuleId) => {
  const next = new Set(localHidden.value)
  if (next.has(id)) {
    next.delete(id)
  } else {
    const visibleCount = localModules.value.filter((m) => !next.has(m)).length
    if (visibleCount <= 1) {
      showToast(t('home.keepOneModule'), 'info')
      return
    }
    next.add(id)
  }
  localHidden.value = next
  void triggerLightHaptic()
  persistLayout()
}

const selectHomeSpace = (style: HomeSpaceStyle) => {
  void triggerLightHaptic()
  void settingsStore.setHomeSpaceStyle(style)
}

const handleReset = async () => {
  void triggerLightHaptic()
  await settingsStore.resetHomeLayout()
  await settingsStore.setHomeSpaceStyle('orbital')
  localModules.value = [...settingsStore.homeModules]
  localHidden.value = new Set(settingsStore.hiddenHomeModules)
  showToast(t('home.layoutResetSuccess'), 'success')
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
    handle: '.drag-handle',
    animation: 170,
    onEnd: (evt) => {
      if (
        evt.oldIndex === undefined ||
        evt.newIndex === undefined ||
        evt.oldIndex === evt.newIndex
      ) {
        return
      }
      const next = [...localModules.value]
      const [moved] = next.splice(evt.oldIndex, 1)
      if (!moved) return
      next.splice(evt.newIndex, 0, moved)
      localModules.value = next
      void triggerLightHaptic()
      persistLayout()
    },
  })
}

const ensureSortableReady = () => {
  if (!props.visible || sortableInstance || !moduleListRef.value) return
  initSortable()
}

const handleAfterEnter = () => {
  ensureSortableReady()
}

watch(
  () => props.visible,
  (show) => {
    if (show) {
      localModules.value = [...settingsStore.homeModules]
      localHidden.value = new Set(settingsStore.hiddenHomeModules)
    } else {
      destroySortable()
    }
  },
  { immediate: true },
)

onUnmounted(() => {
  destroySortable()
})
</script>

<style lang="scss" scoped>
.sheet-backdrop {
  position: fixed;
  inset: 0;
  z-index: $z-sheet;
  display: flex;
  align-items: flex-end;
  isolation: isolate;
  contain: layout style paint;
}

.sheet-scrim {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.56);
  transform: translateZ(0);
  will-change: opacity;
}

.sheet-panel {
  position: relative;
  z-index: 1;
  width: 100%;
  max-height: 82vh;
  border-radius: 30px 30px 0 0;
  padding: 10px 18px calc(20px + var(--safe-bottom));
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: var(--glass-sheen), var(--surface-elevated);
  border-top: 1px solid var(--border-color);
  box-shadow:
    inset 0 1px 0 var(--glass-highlight),
    var(--shadow-lg);
  transform: translate3d(0, 0, 0);
  backface-visibility: hidden;
  will-change: transform;
  contain: layout style paint;
}

.home-sheet-enter-active {
  .sheet-scrim {
    transition: opacity 0.24s ease;
  }

  .sheet-panel {
    transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
  }
}

.home-sheet-leave-active {
  .sheet-scrim {
    transition: opacity 0.2s ease;
  }

  .sheet-panel {
    transition: transform 0.2s cubic-bezier(0.4, 0, 1, 1);
  }
}

.home-sheet-enter-from,
.home-sheet-leave-to {
  .sheet-scrim {
    opacity: 0;
  }

  .sheet-panel {
    transform: translate3d(0, 100%, 0);
  }
}

.sheet-handle {
  width: 40px;
  height: 4px;
  border-radius: 999px;
  background: var(--border-color-hover);
  margin: 0 auto 2px;
}

.sheet-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.header-text {
  min-width: 0;

  h3 {
    font-size: $font-size-md;
    font-weight: $font-weight-bold;
  }
}

.header-desc {
  font-size: 12px;
  color: $text-secondary;
  margin-top: 2px;
}

.space-mode-bar {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
  padding: 4px;
  border-radius: 18px;
  background: var(--surface-subtle);
  border: 1px solid $border-color-light;
}

.space-mode-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 10px;
  border-radius: 14px;
  font-size: $font-size-xs;
  font-weight: $font-weight-medium;
  color: $text-secondary;
  transition: all $transition-fast;

  &:active {
    transform: scale(0.96);
  }

  &.active {
    background: var(--gradient-primary);
    color: #fff;
    font-weight: $font-weight-semibold;
    box-shadow: 0 4px 12px rgba(var(--primary-color-rgb), 0.3);
  }
}

.module-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-y: auto;
}

.module-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 20px;
  background: var(--surface-subtle);
  border: 1px solid $border-color-light;
  transition: opacity $transition-fast, border-color $transition-fast;

  &.hidden {
    opacity: 0.52;
  }
}

.drag-handle {
  padding: 4px 2px;
  color: $text-muted;
  touch-action: none;
  flex-shrink: 0;
}

.module-badge {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(var(--primary-color-rgb), 0.16);
  color: $primary-color;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.module-meta {
  flex: 1;
  min-width: 0;
}

.module-name {
  font-size: $font-size-sm;
  font-weight: $font-weight-semibold;
}

.module-desc {
  font-size: 11px;
  color: $text-muted;
  margin-top: 1px;
}

.order-btns {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}

.step-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-secondary;
  background: rgba(var(--primary-color-rgb), 0.08);

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  &:active:not(:disabled) {
    transform: scale(0.9);
  }
}

.switch-input {
  width: 42px;
  height: 24px;
  appearance: none;
  border-radius: 999px;
  background: var(--switch-track-bg);
  position: relative;
  transition: background $transition-fast;
  flex-shrink: 0;

  &::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    transition: transform $transition-fast;
  }

  &:checked {
    background: var(--primary-color);

    &::after {
      transform: translateX(18px);
    }
  }
}

.sheet-backdrop.is-rtl .switch-input {
  &::after {
    left: auto;
    right: 3px;
  }

  &:checked::after {
    transform: translateX(-18px);
  }
}

.sheet-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 4px;
}

.reset-btn {
  color: $text-secondary;
  font-size: $font-size-xs;
}
</style>
