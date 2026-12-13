<template>
  <nav class="bottom-nav glass-elevated" :aria-label="$t('nav.navigation')">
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
  </nav>
</template>

<script setup lang="ts">
import { FileMusic, Home, ListMusic, Settings, Star } from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'
import { triggerLightHaptic } from '@/composables/useHaptics'

const route = useRoute()
const router = useRouter()

const navItems = [
  { path: '/', labelKey: 'nav.home', icon: Home },
  { path: '/local-music', labelKey: 'nav.localMusic', icon: FileMusic },
  { path: '/favorites', labelKey: 'nav.favorites', icon: Star },
  { path: '/playlists', labelKey: 'nav.playlists', icon: ListMusic },
  { path: '/settings', labelKey: 'nav.settings', icon: Settings },
]

const isActive = (path: string): boolean => {
  if (path === '/playlists' && route.path.startsWith('/playlist/')) {
    return true
  }
  return route.path === path
}

const navigate = (path: string) => {
  if (route.path === path) return
  void triggerLightHaptic()
  void router.push(path)
}
</script>

<style lang="scss" scoped>
.bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: $z-bottom-nav;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  height: calc(var(--bottom-nav-height) + var(--safe-bottom));
  padding-bottom: var(--safe-bottom);
  border-top: 1px solid $border-color;
  border-left: none;
  border-right: none;
  border-bottom: none;
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-width: 0;
  padding: 4px 2px;
  color: $text-muted;
  transition: color $transition-fast, transform $transition-fast;

  &.active {
    color: $primary-color;

    .nav-icon {
      transform: translateY(-1px);
    }
  }

  &:active {
    transform: scale(0.94);
  }
}

.nav-label {
  font-size: 11px;
  font-weight: $font-weight-medium;
  max-width: 100%;
}
</style>
