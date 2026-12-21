<template>
  <aside
    ref="navRootRef"
    dir="ltr"
    class="radial-arc-nav"
    :class="{
      open: isOpen,
      'is-light': isLightTheme,
      'is-pinned': isPinned
    }"
    :aria-label="$t('nav.primaryNavigation')"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <!-- 展开的右侧半弧毛玻璃扇面轨道 + 悬停桥接区 + 选中扇区弧 -->
    <svg
      class="arc-fan-svg"
      viewBox="-36 -158 194 316"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="arcFanRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="var(--primary-color)" stop-opacity="0.72" />
          <stop offset="50%" stop-color="var(--accent-color)" stop-opacity="0.45" />
          <stop offset="100%" stop-color="var(--primary-color)" stop-opacity="0.72" />
        </linearGradient>
      </defs>

      <!-- 透明扇形鼠标热区桥接层（仅展开后接管鼠标防闪烁，收起时不拦截点击） -->
      <path
        class="arc-hover-bridge"
        :d="arcHoverBridgePath"
        fill="transparent"
      />

      <!-- 弧形磨砂玻璃带 -->
      <path
        class="arc-ribbon-bg"
        :d="arcRibbonPath"
        fill="none"
        stroke-width="56"
        stroke-linecap="round"
      />
      <path
        class="arc-ribbon-rim"
        :d="arcOuterRimPath"
        fill="none"
        stroke="url(#arcFanRimGrad)"
        stroke-width="1.3"
        stroke-linecap="round"
      />
      <path
        class="arc-inner-hairline"
        :d="innerHairlinePath"
        fill="none"
        stroke-width="1"
        stroke-dasharray="3 6"
        stroke-linecap="round"
      />

      <!-- 当前激活扇区发光弧段 -->
      <path
        v-if="activeSectorPath"
        class="arc-active-sector"
        :d="activeSectorPath"
        fill="none"
        stroke-width="4.5"
        stroke-linecap="round"
      />
    </svg>

    <!-- 上缘活路由名称胶囊 -->
    <transition name="crescent-fade">
      <div
        v-if="isOpen && displayLabel"
        class="arc-crescent-label craft-surface"
      >
        <span class="crescent-dot"></span>
        <span class="crescent-text" dir="auto">{{ displayLabel }}</span>
      </div>
    </transition>

    <!-- 沿 R=114px 右开口半弧排布的 6 个导航星位按钮 -->
    <nav class="arc-items-layer" :class="{ interactive: isOpen }">
      <button
        v-for="(item, index) in navItems"
        :key="item.key"
        type="button"
        class="arc-nav-item"
        :class="{ active: isRouteActive(item) }"
        :style="{
          '--arc-x': `${item.x}px`,
          '--arc-y': `${item.y}px`,
          '--arc-delay': `${index * 24}ms`
        }"
        :aria-label="$t(item.labelKey)"
        @mouseenter="hoveredKey = item.key"
        @mouseleave="hoveredKey = null"
        @click.stop="navigateTo(item.path)"
      >
        <el-icon><component :is="item.icon" /></el-icon>
      </button>
    </nav>

    <!-- 左侧中线主罗盘光球开关 -->
    <button
      type="button"
      class="arc-compass-orb craft-surface"
      :class="{ open: isOpen }"
      :aria-expanded="isOpen"
      :aria-label="currentRouteLabel || $t('nav.home')"
      @click.stop="handleOrbClick"
    >
      <span class="orb-halo-ring" aria-hidden="true"></span>

      <!-- 外围 6 点星轨微型指示器 -->
      <span class="orb-constellation" aria-hidden="true">
        <span
          v-for="(item, idx) in navItems"
          :key="`dot-${item.key}`"
          class="constellation-dot"
          :class="{ active: idx === activeIndex }"
          :style="{
            transform: `translate(${dotPositions[idx].x}px, ${dotPositions[idx].y}px)`
          }"
        ></span>
      </span>

      <span class="orb-center-icon">
        <el-icon><component :is="activeItemIcon" /></el-icon>
      </span>
    </button>
  </aside>
</template>

<script setup lang="ts">
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import { Clock, Headset, HomeFilled, Setting, Star, Tickets } from '@element-plus/icons-vue'
import { computed, onMounted, onUnmounted, ref, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

interface ArcNavItem {
  key: string
  path: string
  labelKey: string
  icon: Component
  angleDeg: number
  x: number
  y: number
  matchPrefix?: string
}

const ARC_RADIUS = 114
const ANGLES_DEG = [-75, -45, -15, 15, 45, 75] as const

const toPolarXY = (radius: number, deg: number) => {
  const rad = (deg * Math.PI) / 180
  return {
    x: Number((radius * Math.cos(rad)).toFixed(2)),
    y: Number((radius * Math.sin(rad)).toFixed(2))
  }
}

const describeArc = (radius: number, startDeg: number, endDeg: number): string => {
  const start = toPolarXY(radius, startDeg)
  const end = toPolarXY(radius, endDeg)
  const largeArcFlag = Math.abs(endDeg - startDeg) > 180 ? 1 : 0
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`
}

const describeWedge = (radius: number, startDeg: number, endDeg: number): string => {
  const start = toPolarXY(radius, startDeg)
  const end = toPolarXY(radius, endDeg)
  const largeArcFlag = Math.abs(endDeg - startDeg) > 180 ? 1 : 0
  return `M 0 0 L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y} Z`
}

const rawDefs: Array<{
  key: string
  path: string
  labelKey: string
  icon: Component
  matchPrefix?: string
}> = [
  { key: 'home', path: '/', labelKey: 'nav.home', icon: HomeFilled },
  { key: 'local', path: '/local-music', labelKey: 'nav.localMusic', icon: Headset },
  { key: 'favorites', path: '/favorites', labelKey: 'nav.favorites', icon: Star },
  { key: 'recent', path: '/recently-played', labelKey: 'nav.recentlyPlayed', icon: Clock },
  { key: 'playlists', path: '/playlists', labelKey: 'nav.playlists', icon: Tickets, matchPrefix: '/playlist/' },
  { key: 'settings', path: '/settings', labelKey: 'nav.settings', icon: Setting }
]

const navItems: ArcNavItem[] = rawDefs.map((def, idx) => {
  const angleDeg = ANGLES_DEG[idx]
  const pos = toPolarXY(ARC_RADIUS, angleDeg)
  return {
    ...def,
    angleDeg,
    x: pos.x,
    y: pos.y
  }
})

const dotPositions = ANGLES_DEG.map((deg) => toPolarXY(21, deg))
const arcHoverBridgePath = describeWedge(146, -84, 84)
const arcRibbonPath = describeArc(ARC_RADIUS, -81, 81)
const arcOuterRimPath = describeArc(ARC_RADIUS + 28, -80, 80)
const innerHairlinePath = describeArc(76, -75, 75)

const route = useRoute()
const router = useRouter()
const playerStore = usePlayerStore()
const settingsStore = useSettingsStore()
const { t } = useI18n()

const navRootRef = ref<HTMLElement | null>(null)
const isHovered = ref(false)
const isPinned = ref(false)
const hoveredKey = ref<string | null>(null)
let leaveTimer: number | null = null

const isLightTheme = computed(() => {
  return settingsStore.theme === 'light' || settingsStore.theme === 'sugarland'
})

const isOpen = computed(() => isHovered.value || isPinned.value)

const isRouteActive = (item: ArcNavItem): boolean => {
  if (item.matchPrefix && route.path.startsWith(item.matchPrefix)) {
    return true
  }
  return route.path === item.path
}

const activeIndex = computed(() => {
  const idx = navItems.findIndex((item) => isRouteActive(item))
  return idx >= 0 ? idx : 0
})

const activeItemIcon = computed(() => {
  return navItems[activeIndex.value]?.icon ?? HomeFilled
})

const currentRouteLabel = computed(() => {
  const active = navItems.find((item) => isRouteActive(item))
  return active ? t(active.labelKey) : ''
})

const displayLabel = computed(() => {
  if (hoveredKey.value) {
    const hovered = navItems.find((item) => item.key === hoveredKey.value)
    if (hovered) return t(hovered.labelKey)
  }
  return currentRouteLabel.value
})

const activeSectorPath = computed(() => {
  const active = navItems[activeIndex.value]
  if (!active) return ''
  return describeArc(ARC_RADIUS + 28, active.angleDeg - 10, active.angleDeg + 10)
})

const handleMouseEnter = () => {
  if (leaveTimer !== null) {
    clearTimeout(leaveTimer)
    leaveTimer = null
  }
  isHovered.value = true
}

const handleMouseLeave = () => {
  if (leaveTimer !== null) {
    clearTimeout(leaveTimer)
  }
  leaveTimer = window.setTimeout(() => {
    isHovered.value = false
    hoveredKey.value = null
    leaveTimer = null
  }, 240)
}

const handleOrbClick = () => {
  isPinned.value = !isPinned.value
}

const navigateTo = (path: string) => {
  if (playerStore.showLyrics) {
    playerStore.showLyrics = false
  }
  if (playerStore.showQueue) {
    playerStore.showQueue = false
  }
  isPinned.value = false
  isHovered.value = false
  hoveredKey.value = null
  router.push(path)
}

const handleGlobalToggle = () => {
  isPinned.value = !isPinned.value
}

const handleDocumentPointerDown = (event: PointerEvent) => {
  if (!isPinned.value || !navRootRef.value) return
  const target = event.target as Node | null
  if (target && !navRootRef.value.contains(target)) {
    isPinned.value = false
  }
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isPinned.value) {
    isPinned.value = false
  }
}

onMounted(() => {
  window.addEventListener('radial-nav:toggle', handleGlobalToggle)
  window.addEventListener('pointerdown', handleDocumentPointerDown)
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  if (leaveTimer !== null) {
    clearTimeout(leaveTimer)
    leaveTimer = null
  }
  window.removeEventListener('radial-nav:toggle', handleGlobalToggle)
  window.removeEventListener('pointerdown', handleDocumentPointerDown)
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style lang="scss" scoped>
.radial-arc-nav {
  position: fixed;
  left: 42px;
  top: calc(50% - 14px);
  width: 0;
  height: 0;
  z-index: 1005;
  pointer-events: none;
  user-select: none;
}

.arc-fan-svg {
  position: absolute;
  left: -36px;
  top: -158px;
  width: 194px;
  height: 316px;
  overflow: visible;
  pointer-events: none;
  opacity: 0;
  transform-origin: 36px 158px;
  transform: scale(0.54) translateX(-16px);
  transition:
    opacity 0.28s ease,
    transform 0.4s cubic-bezier(0.22, 1.24, 0.36, 1);

  .arc-hover-bridge {
    pointer-events: none;
  }

  .arc-ribbon-bg {
    stroke: var(--surface-bg-elevated);
    opacity: 0.92;
    filter: drop-shadow(0 16px 32px rgba(0, 0, 0, 0.44));
    transition: stroke 0.45s ease;
  }

  .arc-inner-hairline {
    stroke: var(--primary-color);
    opacity: 0.28;
  }

  .arc-active-sector {
    stroke: var(--primary-color);
    filter: drop-shadow(0 0 8px rgba(var(--primary-color-rgb), 0.78));
    transition: d 0.28s ease;
  }

  .radial-arc-nav.open & {
    opacity: 1;
    transform: scale(1) translateX(0);

    .arc-hover-bridge {
      pointer-events: auto;
    }
  }
}

.arc-crescent-label {
  position: absolute;
  left: -14px;
  top: -168px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px;
  border-radius: 9999px;
  background: var(--surface-bg-elevated);
  box-shadow: var(--surface-shadow);
  white-space: nowrap;
  pointer-events: none;

  .crescent-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--primary-color);
    box-shadow: 0 0 8px rgba(var(--primary-color-rgb), 0.75);
  }

  .crescent-text {
    font-size: 12px;
    font-weight: $font-weight-semibold;
    color: $text-primary;
  }
}

.arc-items-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.arc-nav-item {
  position: absolute;
  left: 0;
  top: 0;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: 1px solid transparent;
  background: rgba(var(--bg-secondary-rgb), 0.48);
  color: $text-secondary;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  pointer-events: none;
  opacity: 0;
  transform: translate(calc(-50% + var(--arc-x) * 0.32), calc(-50% + var(--arc-y) * 0.32)) scale(0.45);
  transition:
    transform 0.38s cubic-bezier(0.22, 1.26, 0.36, 1) var(--arc-delay, 0ms),
    opacity 0.24s ease var(--arc-delay, 0ms),
    color 0.18s ease,
    background 0.18s ease,
    border-color 0.18s ease,
    box-shadow 0.18s ease;

  .radial-arc-nav.open & {
    opacity: 1;
    pointer-events: auto;
    transform: translate(calc(-50% + var(--arc-x)), calc(-50% + var(--arc-y))) scale(1);

    &:hover {
      color: $text-primary;
      background: rgba(var(--primary-color-rgb), 0.18);
      border-color: rgba(var(--primary-color-rgb), 0.45);
      transform: translate(calc(-50% + var(--arc-x)), calc(-50% + var(--arc-y))) scale(1.13);
    }
  }

  &.active {
    color: #ffffff;
    background: $gradient-primary;
    border-color: rgba(255, 255, 255, 0.24);
    box-shadow:
      0 6px 18px -4px rgba(var(--primary-color-rgb), 0.72),
      0 0 0 2px rgba(var(--primary-color-rgb), 0.24);
  }
}

.arc-compass-orb {
  position: absolute;
  left: 0;
  top: 0;
  width: 54px;
  height: 54px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: var(--surface-bg-elevated);
  border: 1px solid var(--surface-border);
  box-shadow:
    var(--surface-shadow),
    0 0 22px -6px rgba(var(--primary-color-rgb), 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  pointer-events: auto;
  color: $primary-color;
  transition:
    transform 0.26s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.2s ease,
    box-shadow 0.2s ease;

  .orb-halo-ring {
    position: absolute;
    inset: -5px;
    border-radius: 50%;
    border: 1px dashed rgba(var(--primary-color-rgb), 0.36);
    pointer-events: none;
    transition: transform 0.35s ease, border-color 0.2s ease;
  }

  .orb-constellation {
    position: absolute;
    inset: 0;
    pointer-events: none;

    .constellation-dot {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 3.5px;
      height: 3.5px;
      margin-left: -1.75px;
      margin-top: -1.75px;
      border-radius: 50%;
      background: $text-muted;
      opacity: 0.45;
      transition: background 0.2s ease, opacity 0.2s ease, box-shadow 0.2s ease;

      &.active {
        background: var(--primary-color);
        opacity: 1;
        box-shadow: 0 0 6px rgba(var(--primary-color-rgb), 0.9);
      }
    }
  }

  .orb-center-icon {
    position: relative;
    z-index: 1;
    font-size: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &:hover,
  &.open {
    transform: translate(-50%, -50%) scale(1.07);
    border-color: rgba(var(--primary-color-rgb), 0.55);
    box-shadow:
      var(--shadow-glow),
      var(--surface-shadow);

    .orb-halo-ring {
      transform: rotate(35deg) scale(1.06);
      border-color: rgba(var(--primary-color-rgb), 0.65);
    }
  }
}

.radial-arc-nav.is-light {
  .arc-fan-svg .arc-ribbon-bg {
    stroke: rgba(var(--bg-secondary-rgb), 0.92);
    filter: drop-shadow(0 14px 28px rgba(15, 23, 42, 0.16));
  }

  .arc-nav-item {
    background: rgba(var(--bg-secondary-rgb), 0.86);
    border-color: var(--surface-border);
  }

  .arc-compass-orb {
    background: rgba(var(--bg-secondary-rgb), 0.94);
    border-color: var(--surface-border);
    box-shadow:
      0 12px 28px -10px rgba(15, 23, 42, 0.22),
      0 0 0 1px rgba(var(--primary-color-rgb), 0.18);
  }
}

.crescent-fade-enter-active,
.crescent-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.24s ease;
}

.crescent-fade-enter-from,
.crescent-fade-leave-to {
  opacity: 0;
  transform: translate(-6px, 6px) scale(0.92);
}
</style>
