<template>
  <nav
    class="bottom-nav glass-elevated"
    :class="[
      settingsStore.navStyle === 'docked' ? 'nav-docked' : 'nav-floating',
      {
        'is-light': settingsStore.theme === 'light',
        'is-rtl': settingsStore.language === 'ar-SA',
      },
    ]"
    :aria-label="$t('nav.navigation')"
  >
    <div class="nav-track" :style="{ '--active-idx': String(activeIndex) }">
      <div class="nav-active-pill" aria-hidden="true"></div>
      <button
        v-for="item in navItems"
        :key="item.path"
        type="button"
        class="nav-item"
        :class="{ active: isActive(item.path) }"
        @click="navigate(item.path)"
      >
        <component :is="item.icon" :size="20" class="nav-icon" />
        <span class="nav-label truncate">{{ $t(item.labelKey) }}</span>
      </button>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { Disc3, Heart, Home, ListMusic, SlidersHorizontal } from 'lucide-vue-next'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { triggerSelectionHaptic } from '@/composables/useHaptics'
import { useSettingsStore } from '@/stores/settings.store'

const route = useRoute()
const router = useRouter()
const settingsStore = useSettingsStore()

const navItems = [
  { path: '/', labelKey: 'nav.home', icon: Home },
  { path: '/local-music', labelKey: 'nav.localMusic', icon: Disc3 },
  { path: '/favorites', labelKey: 'nav.favorites', icon: Heart },
  { path: '/playlists', labelKey: 'nav.playlists', icon: ListMusic },
  { path: '/settings', labelKey: 'nav.settings', icon: SlidersHorizontal },
]

const isActive = (path: string): boolean => {
  if (path === '/playlists' && route.path.startsWith('/playlist/')) {
    return true
  }
  return route.path === path
}

const activeIndex = computed(() => {
  const idx = navItems.findIndex((item) => isActive(item.path))
  return idx >= 0 ? idx : 0
})

const navigate = (path: string) => {
  if (route.path === path) return
  void triggerSelectionHaptic()
  void router.push(path)
}
</script>

<style lang="scss" scoped>
.bottom-nav {
  position: fixed;
  z-index: $z-bottom-nav;
  transition:
    left 0.28s ease,
    right 0.28s ease,
    bottom 0.28s ease,
    border-radius 0.28s ease;
}

.nav-floating {
  left: 14px;
  right: 14px;
  bottom: calc(var(--safe-bottom) + var(--bottom-nav-offset));
  height: var(--bottom-nav-height);
  border-radius: 999px;
  padding: 0 4px;
  box-shadow:
    inset 0 1px 0 var(--glass-highlight),
    0 14px 34px rgba(0, 0, 0, 0.34),
    0 0 22px rgba(var(--primary-color-rgb), 0.14);
}

.nav-floating.is-light {
  border-color: var(--border-color);
  box-shadow:
    inset 0 1px 0 var(--glass-highlight),
    var(--shadow-md),
    0 0 18px rgba(var(--primary-color-rgb), 0.14);
}

.nav-docked {
  left: 0;
  right: 0;
  bottom: 0;
  height: calc(var(--bottom-nav-height) + var(--safe-bottom));
  padding-bottom: var(--safe-bottom);
  border-radius: 26px 26px 0 0;
  border-bottom: none;
  border-left: none;
  border-right: none;
}

.nav-track {
  position: relative;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  width: 100%;
  height: 100%;
  --nav-dir: 1;
}

.bottom-nav.is-rtl .nav-track {
  --nav-dir: -1;
}

.nav-active-pill {
  position: absolute;
  top: 6px;
  bottom: 6px;
  inset-inline-start: 4px;
  width: calc((100% - 8px) / 5);
  border-radius: 999px;
  background: linear-gradient(
    135deg,
    rgba(var(--primary-color-rgb), 0.22) 0%,
    rgba(var(--accent-color-rgb), 0.15) 100%
  );
  border: 1px solid rgba(var(--primary-color-rgb), 0.28);
  box-shadow: 0 2px 12px rgba(var(--primary-color-rgb), 0.18);
  transform: translateX(calc(var(--active-idx, 0) * 100% * var(--nav-dir)));
  transition: transform 0.36s cubic-bezier(0.34, 1.32, 0.64, 1);
  pointer-events: none;
}

.nav-docked .nav-active-pill {
  top: 0;
  bottom: auto;
  height: 3.5px;
  border: none;
  background: var(--gradient-primary);
  box-shadow: 0 2px 10px rgba(var(--primary-color-rgb), 0.45);
  width: calc(100% / 5);
  inset-inline-start: 0;
  border-radius: 0 0 999px 999px;
  transform: translateX(calc(var(--active-idx, 0) * 100% * var(--nav-dir)));
}

.nav-item {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2.5px;
  min-width: 0;
  padding: 4px 2px;
  color: $text-muted;
  transition:
    color $transition-fast,
    transform var(--transition-spring);

  &.active {
    color: $primary-color;

    .nav-icon {
      transform: translateY(-1.5px) scale(1.06);
      filter: drop-shadow(0 0 6px rgba(var(--primary-color-rgb), 0.4));
    }

    .nav-label {
      font-weight: $font-weight-semibold;
    }
  }

  &:active {
    transform: scale(0.92);
  }
}

.nav-icon {
  transition:
    transform var(--transition-spring),
    filter $transition-fast;
}

.nav-label {
  font-size: 10.5px;
  font-weight: $font-weight-medium;
  max-width: 100%;
}
</style>
