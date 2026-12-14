<template>
  <div class="empty-state">
    <div class="empty-halo">
      <div class="empty-ring-outer" aria-hidden="true"></div>
      <div class="empty-icon-wrap">
        <component :is="iconComponent" :size="34" />
      </div>
    </div>
    <h3 class="empty-title">{{ title }}</h3>
    <p v-if="subtitle" class="empty-subtitle">{{ subtitle }}</p>
    <div v-if="$slots.action" class="empty-action">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Clock, FileMusic, FolderOpen, ListMusic, Music2, Star } from 'lucide-vue-next'
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    icon?: 'music' | 'star' | 'clock' | 'playlist' | 'folder'
  }>(),
  {
    icon: 'music',
  },
)

const iconComponent = computed(() => {
  switch (props.icon) {
    case 'star':
      return Star
    case 'clock':
      return Clock
    case 'playlist':
      return ListMusic
    case 'folder':
      return FolderOpen
    default:
      return FileMusic || Music2
  }
})
</script>

<style lang="scss" scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 36px 22px;
  gap: 10px;
}

.empty-halo {
  position: relative;
  width: 96px;
  height: 96px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}

.empty-ring-outer {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(var(--primary-color-rgb), 0.22) 0%,
    rgba(var(--accent-color-rgb), 0.08) 54%,
    transparent 74%
  );
  border: 1px dashed rgba(var(--primary-color-rgb), 0.28);
}

.empty-icon-wrap {
  position: relative;
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: var(--vinyl-disc-bg);
  border: 1.5px solid rgba(var(--primary-color-rgb), 0.4);
  color: $primary-color;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: $shadow-glow;
}

.empty-title {
  font-size: $font-size-md;
  font-weight: $font-weight-semibold;
  color: $text-primary;
}

.empty-subtitle {
  font-size: $font-size-sm;
  color: $text-secondary;
  max-width: 280px;
  line-height: 1.5;
}

.empty-action {
  margin-top: 8px;
}
</style>
