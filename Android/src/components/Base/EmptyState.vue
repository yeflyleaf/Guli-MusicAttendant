<template>
  <div class="empty-state glass">
    <div class="empty-icon-wrap">
      <component :is="iconComponent" :size="40" />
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
  padding: 40px 24px;
  border-radius: $border-radius-lg;
  gap: 10px;
}

.empty-icon-wrap {
  width: 72px;
  height: 72px;
  border-radius: 22px;
  background: $gradient-card;
  color: $primary-color;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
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
