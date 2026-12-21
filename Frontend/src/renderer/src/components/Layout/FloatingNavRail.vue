<template>
  <aside
    class="floating-nav-rail craft-surface"
    :class="{ 'dock-floating': settingsStore.dockStyle === 'floating' }"
    :aria-label="$t('nav.primaryNavigation')"
  >
    <nav class="rail-nav" ref="railNavRef">
      <div
        v-show="activeIndex >= 0"
        class="rail-active-pill"
        :style="{ transform: `translateY(${indicatorTop}px)` }"
      ></div>

      <el-tooltip
        v-for="item in primaryItems"
        :key="item.path"
        :content="$t(item.labelKey)"
        :placement="settingsStore.language === 'ar-SA' ? 'left' : 'right'"
        :show-after="250"
      >
        <button
          :ref="(el) => setItemRef(item.key, el as HTMLElement | null)"
          type="button"
          class="rail-item"
          :class="{ active: isRouteActive(item) }"
          @click="navigateTo(item.path)"
        >
          <el-icon><component :is="item.icon" /></el-icon>
        </button>
      </el-tooltip>
    </nav>

    <div class="rail-footer">
      <div class="rail-divider"></div>
      <el-tooltip :content="$t('nav.settings')" :placement="settingsStore.language === 'ar-SA' ? 'left' : 'right'" :show-after="250">
        <button
          type="button"
          class="rail-item"
          :class="{ active: route.path === '/settings' }"
          @click="navigateTo('/settings')"
        >
          <el-icon><Setting /></el-icon>
        </button>
      </el-tooltip>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import { Clock, Headset, HomeFilled, Setting, Star, Tickets } from '@element-plus/icons-vue'
import { computed, nextTick, onMounted, onUnmounted, ref, watch, type Component } from 'vue'
import { useRoute, useRouter } from 'vue-router'

interface NavItem {
  key: string
  path: string
  labelKey: string
  icon: Component
  matchPrefix?: string
}

const primaryItems: NavItem[] = [
  { key: 'home', path: '/', labelKey: 'nav.home', icon: HomeFilled },
  { key: 'local', path: '/local-music', labelKey: 'nav.localMusic', icon: Headset },
  { key: 'favorites', path: '/favorites', labelKey: 'nav.favorites', icon: Star },
  { key: 'recent', path: '/recently-played', labelKey: 'nav.recentlyPlayed', icon: Clock },
  { key: 'playlists', path: '/playlists', labelKey: 'nav.playlists', icon: Tickets, matchPrefix: '/playlist/' }
]

const route = useRoute()
const router = useRouter()
const playerStore = usePlayerStore()
const settingsStore = useSettingsStore()

const railNavRef = ref<HTMLElement | null>(null)
const itemRefs = ref<Record<string, HTMLElement | null>>({})
const indicatorTop = ref(0)

const setItemRef = (key: string, el: HTMLElement | null) => {
  itemRefs.value[key] = el
}

const isRouteActive = (item: NavItem): boolean => {
  if (item.matchPrefix && route.path.startsWith(item.matchPrefix)) {
    return true
  }
  return route.path === item.path
}

const activeIndex = computed(() => primaryItems.findIndex((item) => isRouteActive(item)))

const updateIndicator = async () => {
  await nextTick()
  const idx = activeIndex.value
  if (idx < 0) return
  const activeKey = primaryItems[idx]?.key
  const el = activeKey ? itemRefs.value[activeKey] : null
  if (el) {
    indicatorTop.value = el.offsetTop
  }
}

const navigateTo = (path: string) => {
  if (playerStore.showLyrics) {
    playerStore.showLyrics = false
  }
  if (playerStore.showQueue) {
    playerStore.showQueue = false
  }
  router.push(path)
}

watch(() => route.path, updateIndicator, { immediate: true })

let resizeObserver: ResizeObserver | null = null
onMounted(() => {
  updateIndicator()
  if (railNavRef.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(updateIndicator)
    resizeObserver.observe(railNavRef.value)
  }
})

onUnmounted(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})
</script>

<style lang="scss" scoped>
.floating-nav-rail {
  width: 66px;
  flex-shrink: 0;
  margin: 12px 0;
  margin-inline-start: 14px;
  padding: 12px 8px;
  border-radius: 26px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  z-index: 2;
  transition: margin-bottom 0.25s ease;

  &.dock-floating {
    margin-bottom: 108px;
  }
}

.rail-nav {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.rail-active-pill {
  position: absolute;
  top: 0;
  left: 50%;
  margin-left: -23px;
  width: 46px;
  height: 46px;
  border-radius: 16px;
  background: rgba(var(--primary-color-rgb), 0.18);
  border: 1px solid rgba(var(--primary-color-rgb), 0.35);
  box-shadow: 0 6px 18px -6px rgba(var(--primary-color-rgb), 0.5);
  pointer-events: none;
  transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.rail-item {
  position: relative;
  z-index: 1;
  width: 46px;
  height: 46px;
  border: none;
  border-radius: 16px;
  background: transparent;
  color: $text-secondary;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    color 0.2s ease,
    transform 0.2s ease;

  .el-icon {
    font-size: 20px;
  }

  &:hover {
    color: $text-primary;
    transform: scale(1.06);
  }

  &.active {
    color: $primary-color;
  }
}

.rail-footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 100%;

  .rail-item.active {
    background: rgba(var(--primary-color-rgb), 0.18);
    border: 1px solid rgba(var(--primary-color-rgb), 0.35);
  }
}

.rail-divider {
  width: 28px;
  height: 1px;
  background: var(--border-color-light);
}
</style>
