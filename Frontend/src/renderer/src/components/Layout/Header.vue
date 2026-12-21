<template>
  <header
    ref="headerRef"
    class="app-header app-drag-region"
    :class="{ 'arc-frameless': settingsStore.navLayout === 'arc' }"
  >
    <!-- Logo 与品牌徽章 -->
    <div class="header-left app-no-drag" :class="{ 'wide-brand': settingsStore.navLayout !== 'top' || effectiveNavDensity === 'icons' }">
      <div class="logo" @click="navigateTo('/')">
        <span class="logo-emblem" :class="{ playing: playerStore.isPlaying }" aria-hidden="true">
          <img
            :src="appLogoUrl"
            :alt="$t('settings.about.appName')"
            class="logo-img"
            draggable="false"
          />
        </span>
        <span class="logo-text gradient-text">{{ $t('settings.about.appName') }}</span>
      </div>
    </div>

    <!-- 中间区域：Top 模式渲染悬浮胶囊导航岛；Arc / Rail 模式将当前位置徽章居中于整个主界面顶部且保持空白可拖拽 -->
    <div ref="headerCenterRef" class="header-center">
      <nav
        v-if="settingsStore.navLayout === 'top'"
        ref="navCapsuleRef"
        class="nav-capsule app-no-drag craft-surface"
        :class="`density-${effectiveNavDensity}`"
        :aria-label="$t('nav.primaryNavigation')"
      >
        <div
          v-show="indicatorReady && activeNavIndex >= 0"
          class="nav-active-pill"
          :style="{
            width: `${indicatorWidth}px`,
            transform: `translateX(${indicatorLeft}px)`
          }"
        ></div>

        <el-tooltip
          v-for="item in navItems"
          :key="item.key"
          :content="$t(item.labelKey)"
          placement="bottom"
          :show-after="200"
          :disabled="effectiveNavDensity !== 'icons'"
        >
          <button
            :ref="(el) => setNavItemRef(item.key, el as HTMLElement | null)"
            type="button"
            class="nav-pill-btn"
            :class="{ active: isNavActive(item) }"
            :aria-label="$t(item.labelKey)"
            @click="navigateTo(item.path)"
          >
            <el-icon class="nav-icon"><component :is="item.icon" /></el-icon>
            <span v-if="!isIconOnlyTopNav" class="nav-label">{{ $t(item.labelKey) }}</span>
          </button>
        </el-tooltip>
      </nav>

      <button
        v-else
        v-show="currentRouteLabel"
        type="button"
        class="rail-breadcrumb app-no-drag craft-surface"
        :class="{ clickable: settingsStore.navLayout === 'arc' }"
        @click="handleBreadcrumbClick"
      >
        <span class="crumb-dot"></span>
        <span>{{ currentRouteLabel }}</span>
      </button>
    </div>

    <!-- 右侧工具与窗口控制 -->
    <div class="header-right app-no-drag">
      <el-tooltip
        :content="settingsStore.isCreativeSpatialLayout ? $t('header.switchToClassicLayout') : $t('header.switchToCreativeLayout')"
        placement="bottom"
        :show-after="300"
      >
        <button
          type="button"
          class="tool-pill-btn spatial-toggle-btn"
          :class="{
            active: settingsStore.isCreativeSpatialLayout,
            'is-orbital': settingsStore.isCreativeSpatialLayout,
            'is-playing': settingsStore.isCreativeSpatialLayout && playerStore.isPlaying
          }"
          :aria-label="settingsStore.isCreativeSpatialLayout ? $t('header.switchToClassicLayout') : $t('header.switchToCreativeLayout')"
          @click="handleToggleSpatialLayout"
        >
          <transition name="layout-icon-swap" mode="out-in">
            <svg
              v-if="settingsStore.isCreativeSpatialLayout"
              key="orbital"
              class="spatial-layout-icon orbital-emblem-icon"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <g class="orbit-ring-group">
                <path
                  d="M 17.45 7.86 A 7.75 7.75 0 1 1 12.14 2.55"
                  stroke="currentColor"
                  stroke-width="1.45"
                  stroke-linecap="round"
                />
                <circle cx="15.48" cy="4.52" r="1.65" fill="currentColor" />
              </g>
              <circle cx="10" cy="10" r="4.25" stroke="currentColor" stroke-width="1.45" />
              <circle cx="10" cy="10" r="1.35" fill="currentColor" />
            </svg>
            <svg
              v-else
              key="classic"
              class="spatial-layout-icon classic-emblem-icon"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <rect x="2.75" y="3.25" width="5.5" height="13.5" rx="1.5" stroke="currentColor" stroke-width="1.5" />
              <rect x="10.75" y="3.25" width="6.5" height="5.5" rx="1.5" stroke="currentColor" stroke-width="1.5" />
              <rect x="10.75" y="11.25" width="6.5" height="5.5" rx="1.5" stroke="currentColor" stroke-width="1.5" />
            </svg>
          </transition>
        </button>
      </el-tooltip>

      <el-tooltip :content="$t('header.switchToMiniPlayer')" placement="bottom" :show-after="300">
        <button type="button" class="tool-pill-btn" @click="handleSwitchToMiniPlayer">
          <el-icon><Aim /></el-icon>
        </button>
      </el-tooltip>

      <el-tooltip :content="$t('settings.appearance.quickSwitchThemes')" placement="bottom" :show-after="300">
        <button type="button" class="tool-pill-btn" @click="handleQuickSwitchTheme">
          <el-icon><MagicStick /></el-icon>
          <span class="theme-accent-dot"></span>
        </button>
      </el-tooltip>

      <el-tooltip :content="$t('nav.settings')" placement="bottom" :show-after="300">
        <button
          type="button"
          class="tool-pill-btn"
          :class="{ active: route.path === '/settings' }"
          @click="navigateTo('/settings')"
        >
          <el-icon><Setting /></el-icon>
        </button>
      </el-tooltip>

      <div class="header-divider"></div>

      <button type="button" class="window-btn" @click="handleMinimize" v-tooltip.bottom="$t('header.minimize')" :aria-label="$t('header.minimize')">
        <el-icon><Minus /></el-icon>
      </button>

      <button
        type="button"
        class="window-btn"
        @click="handleMaximize"
        v-tooltip.bottom="isMaximized ? $t('header.restore') : $t('header.maximize')"
        :aria-label="isMaximized ? $t('header.restore') : $t('header.maximize')"
      >
        <el-icon>
          <FullScreen v-if="!isMaximized" />
          <CopyDocument v-else />
        </el-icon>
      </button>

      <button type="button" class="window-btn window-btn-close" @click="handleClose" v-tooltip.bottom="$t('header.close')" :aria-label="$t('header.close')">
        <el-icon><Close /></el-icon>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import appLogoUrl from '@/assets/images/app-icon.png'
import { useIpc } from '@/hooks/useIpc'
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import {
  Aim,
  Clock,
  Close,
  CopyDocument,
  FullScreen,
  Headset,
  HomeFilled,
  MagicStick,
  Minus,
  Setting,
  Star,
  Tickets
} from '@element-plus/icons-vue'
import { computed, nextTick, onMounted, onUnmounted, ref, watch, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

interface NavItem {
  key: string
  path: string
  labelKey: string
  icon: Component
  matchPrefix?: string
}

const navItems: NavItem[] = [
  { key: 'home', path: '/', labelKey: 'nav.home', icon: HomeFilled },
  { key: 'local', path: '/local-music', labelKey: 'nav.localMusic', icon: Headset },
  { key: 'favorites', path: '/favorites', labelKey: 'nav.favorites', icon: Star },
  { key: 'recent', path: '/recently-played', labelKey: 'nav.recentlyPlayed', icon: Clock },
  { key: 'playlists', path: '/playlists', labelKey: 'nav.playlists', icon: Tickets, matchPrefix: '/playlist/' }
]

const { minimizeWindow, maximizeWindow, closeWindow, isMaximized: checkMaximized, switchToMiniPlayer } = useIpc()
const route = useRoute()
const router = useRouter()
const playerStore = usePlayerStore()
const settingsStore = useSettingsStore()
const { t, locale } = useI18n()

const isMaximized = ref(false)
const headerRef = ref<HTMLElement | null>(null)
const headerCenterRef = ref<HTMLElement | null>(null)
const navCapsuleRef = ref<HTMLElement | null>(null)
const navItemRefs = ref<Record<string, HTMLElement | null>>({})
const indicatorLeft = ref(0)
const indicatorWidth = ref(0)
const indicatorReady = ref(false)
const navDensity = ref<'normal' | 'tight' | 'icons'>('normal')
const isIconOnlyTopNav = computed(() => locale.value !== 'zh-CN')
const effectiveNavDensity = computed<'normal' | 'tight' | 'icons'>(() =>
  isIconOnlyTopNav.value ? 'icons' : navDensity.value
)
const cachedNavWidths = { normal: 0, tight: 0 }
let layoutSeq = 0

const setNavItemRef = (key: string, el: HTMLElement | null) => {
  navItemRefs.value[key] = el
}

const isNavActive = (item: NavItem): boolean => {
  if (item.matchPrefix && route.path.startsWith(item.matchPrefix)) {
    return true
  }
  return route.path === item.path
}

const activeNavIndex = computed(() => navItems.findIndex((item) => isNavActive(item)))

const currentRouteLabel = computed(() => {
  const found = navItems.find((item) => isNavActive(item))
  if (found) return t(found.labelKey)
  if (route.path === '/settings') return t('nav.settings')
  return ''
})

const updateNavIndicator = async () => {
  if (settingsStore.navLayout !== 'top') return
  await nextTick()
  const idx = activeNavIndex.value
  if (idx < 0) {
    indicatorReady.value = false
    return
  }
  const activeKey = navItems[idx]?.key
  const activeEl = activeKey ? navItemRefs.value[activeKey] : null
  if (activeEl) {
    if (navCapsuleRef.value) {
      indicatorLeft.value = Math.round(
        activeEl.getBoundingClientRect().left - navCapsuleRef.value.getBoundingClientRect().left
      )
    } else {
      indicatorLeft.value = activeEl.offsetLeft
    }
    indicatorWidth.value = activeEl.offsetWidth
    indicatorReady.value = true
  }
}

const syncNavDensity = async () => {
  if (settingsStore.navLayout !== 'top') return
  if (isIconOnlyTopNav.value) {
    navDensity.value = 'icons'
    await updateNavIndicator()
    return
  }
  const seq = ++layoutSeq
  await nextTick()
  if (seq !== layoutSeq || !headerCenterRef.value || !navCapsuleRef.value) return
  const avail = headerCenterRef.value.clientWidth - 2
  if (avail <= 0) return

  if (!cachedNavWidths.normal) {
    navDensity.value = 'normal'
    await nextTick()
    if (seq !== layoutSeq || !navCapsuleRef.value) return
    cachedNavWidths.normal = navCapsuleRef.value.scrollWidth
  }

  if (cachedNavWidths.normal <= avail) {
    navDensity.value = 'normal'
  } else {
    if (!cachedNavWidths.tight) {
      navDensity.value = 'tight'
      await nextTick()
      if (seq !== layoutSeq || !navCapsuleRef.value) return
      cachedNavWidths.tight = navCapsuleRef.value.scrollWidth
    }
    navDensity.value = cachedNavWidths.tight <= avail ? 'tight' : 'icons'
  }

  await updateNavIndicator()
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

const updateMaximizedState = async () => {
  isMaximized.value = await checkMaximized()
}

const handleMinimize = () => {
  minimizeWindow()
}

const handleMaximize = async () => {
  maximizeWindow()
  setTimeout(updateMaximizedState, 100)
}

const handleClose = () => {
  closeWindow()
}

const handleSwitchToMiniPlayer = () => {
  switchToMiniPlayer()
}

const handleQuickSwitchTheme = async () => {
  await settingsStore.toggleQuickSwitchTheme()
}

const handleToggleSpatialLayout = async () => {
  await settingsStore.toggleCreativeSpatialLayout()
}

const handleBreadcrumbClick = () => {
  if (settingsStore.navLayout === 'arc') {
    window.dispatchEvent(new CustomEvent('radial-nav:toggle'))
  }
}

watch(
  [() => settingsStore.language, () => locale.value, () => settingsStore.fontSize, () => settingsStore.navLayout],
  () => {
    cachedNavWidths.normal = 0
    cachedNavWidths.tight = 0
    syncNavDensity()
  },
  { immediate: true }
)

watch(
  () => route.path,
  () => {
    updateNavIndicator()
  },
  { immediate: true }
)

let capsuleResizeObserver: ResizeObserver | null = null
let headerResizeObserver: ResizeObserver | null = null

onMounted(() => {
  updateMaximizedState()
  syncNavDensity()
  window.addEventListener('resize', updateMaximizedState)

  if (typeof ResizeObserver !== 'undefined') {
    capsuleResizeObserver = new ResizeObserver(() => {
      updateNavIndicator()
    })
    if (navCapsuleRef.value) {
      capsuleResizeObserver.observe(navCapsuleRef.value)
    }

    headerResizeObserver = new ResizeObserver(() => {
      syncNavDensity()
    })
    if (headerRef.value) {
      headerResizeObserver.observe(headerRef.value)
    }
  }
})

watch(navCapsuleRef, (el) => {
  if (el && capsuleResizeObserver) {
    capsuleResizeObserver.observe(el)
    syncNavDensity()
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', updateMaximizedState)
  capsuleResizeObserver?.disconnect()
  capsuleResizeObserver = null
  headerResizeObserver?.disconnect()
  headerResizeObserver = null
})
</script>

<style lang="scss" scoped>
.app-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $spacing-md;
  height: $header-height;
  padding: 0 $spacing-md;
  background: rgba(var(--bg-secondary-rgb), 0.74);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-bottom: 1px solid var(--border-color-light);
  z-index: $z-sticky;
  flex-shrink: 0;
  transition: background 0.25s ease, border-color 0.25s ease;

  &.arc-frameless {
    background: linear-gradient(180deg, rgba(var(--bg-secondary-rgb), 0.36) 0%, transparent 100%);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    border-bottom-color: transparent;
  }
}

.header-left {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  min-width: 0;
  max-width: 32%;
  flex-shrink: 0;

  &.wide-brand {
    max-width: 48%;
  }
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding-block: 6px;
  padding-inline: 4px 10px;
  border-radius: 999px;
  min-width: 0;
  max-width: 100%;
  transition: transform 0.2s ease, opacity 0.2s ease;

  &:hover {
    transform: translateY(-1px);
    opacity: 0.9;
  }

  .logo-emblem {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    border: 1px solid rgba(var(--primary-color-rgb), 0.35);
    box-shadow: 0 2px 10px -2px rgba(var(--primary-color-rgb), 0.35);
    transition: box-shadow 0.25s ease, border-color 0.25s ease, transform 0.25s ease;

    .logo-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    &.playing {
      border-color: rgba(var(--primary-color-rgb), 0.65);
      animation: logo-pulse-glow 2.4s ease-in-out infinite;
    }
  }

  @keyframes logo-pulse-glow {
    0%,
    100% {
      box-shadow: 0 0 0 0 rgba(var(--primary-color-rgb), 0.28), 0 2px 12px rgba(var(--primary-color-rgb), 0.45);
    }
    50% {
      box-shadow: 0 0 0 3px rgba(var(--primary-color-rgb), 0.16), 0 4px 16px rgba(var(--primary-color-rgb), 0.65);
    }
  }

  .logo-text {
    font-size: $font-size-md;
    font-weight: $font-weight-bold;
    letter-spacing: 0.01em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }
}

.header-center {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
}

.nav-capsule {
  position: relative;
  display: inline-flex;
  align-items: center;
  padding: 4px;
  border-radius: 9999px;
  gap: 2px;
  max-width: 100%;
  overflow: hidden;

  &.density-tight {
    gap: 1px;

    .nav-pill-btn {
      padding: 0 10px;
      gap: 5px;
      font-size: $font-size-xs;
    }
  }

  &.density-icons {
    gap: 3px;

    .nav-pill-btn {
      padding: 0 12px;

      .nav-label {
        display: none;
      }
    }
  }
}

.nav-active-pill {
  position: absolute;
  top: 4px;
  left: 0;
  right: auto;
  height: calc(100% - 8px);
  border-radius: 9999px;
  background: rgba(var(--primary-color-rgb), 0.18);
  border: 1px solid rgba(var(--primary-color-rgb), 0.34);
  box-shadow: 0 4px 14px -4px rgba(var(--primary-color-rgb), 0.45);
  pointer-events: none;
  transition:
    transform 0.34s cubic-bezier(0.22, 1, 0.36, 1),
    width 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}

.nav-pill-btn {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 32px;
  padding: 0 14px;
  border: none;
  border-radius: 9999px;
  background: transparent;
  color: $text-secondary;
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.2s ease;

  .nav-icon {
    font-size: 16px;
  }

  &:hover {
    color: $text-primary;
  }

  &.active {
    color: $primary-color;
    font-weight: $font-weight-semibold;
  }
}

@media (max-width: 1040px) {
  .nav-pill-btn {
    padding: 0 11px;

    .nav-label {
      display: none;
    }
  }
}

.rail-breadcrumb {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 9999px;
  font-size: $font-size-xs;
  color: $text-secondary;
  font-weight: $font-weight-medium;
  white-space: nowrap;
  max-width: min(460px, max(160px, calc(100% - 600px)));
  overflow: hidden;
  text-overflow: ellipsis;
  border: 1px solid var(--surface-border);
  transition: border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;

  &.clickable {
    cursor: pointer;

    &:hover {
      border-color: rgba(var(--primary-color-rgb), 0.45);
      color: $text-primary;
      transform: translate(-50%, calc(-50% - 1px));
    }
  }

  .crumb-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--primary-color);
    box-shadow: 0 0 8px rgba(var(--primary-color-rgb), 0.7);
  }
}

.header-right {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  min-width: 0;
  flex-shrink: 0;
}

.tool-pill-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 9999px;
  border: 1px solid transparent;
  background: rgba(var(--bg-secondary-rgb), 0.32);
  color: $text-secondary;
  cursor: pointer;
  transition: all 0.2s ease;

  .el-icon {
    font-size: 17px;
  }

  .spatial-layout-icon {
    width: 17px;
    height: 17px;
  }

  .orbital-emblem-icon .orbit-ring-group {
    transform-origin: 10px 10px;
    transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
  }

  &.is-orbital:hover .orbital-emblem-icon .orbit-ring-group {
    transform: rotate(32deg);
  }

  &.is-playing .orbital-emblem-icon .orbit-ring-group {
    animation: vinyl-spin 16s linear infinite;
  }

  .theme-accent-dot {
    position: absolute;
    bottom: 5px;
    right: 5px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--gradient-primary);
  }

  &:hover {
    color: $text-primary;
    background: var(--bg-hover);
    border-color: var(--surface-border);
    transform: translateY(-1px);
  }

  &.active {
    color: $primary-color;
    background: rgba(var(--primary-color-rgb), 0.16);
    border-color: rgba(var(--primary-color-rgb), 0.32);
  }
}

.layout-icon-swap-enter-active,
.layout-icon-swap-leave-active {
  transition: opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1), transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.layout-icon-swap-enter-from {
  opacity: 0;
  transform: scale(0.75) rotate(-18deg);
}

.layout-icon-swap-leave-to {
  opacity: 0;
  transform: scale(0.75) rotate(18deg);
}

.header-divider {
  width: 1px;
  height: 18px;
  background: var(--border-color-light);
  margin: 0 4px;
}

.window-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 30px;
  background: transparent;
  border: none;
  color: $text-secondary;
  cursor: pointer;
  transition: all 0.18s ease;
  border-radius: 9999px;

  &:hover {
    background: var(--bg-hover);
    color: $text-primary;
  }

  &.window-btn-close:hover {
    background: $error-color;
    color: white;
  }
}
</style>
