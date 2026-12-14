<template>
  <div class="search-input-wrap glass">
    <Search :size="17" class="search-icon" />
    <input
      :value="modelValue"
      type="text"
      class="search-field"
      :placeholder="placeholder"
      @input="onInput"
    />
    <button
      v-if="modelValue"
      type="button"
      class="clear-btn"
      :aria-label="$t('common.clear')"
      @click="emit('update:modelValue', '')"
    >
      <X :size="16" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { Search, X } from 'lucide-vue-next'

defineProps<{
  modelValue: string
  placeholder?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const onInput = (e: Event) => {
  const target = e.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<style lang="scss" scoped>
.search-input-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 42px;
  padding: 0 14px;
  border-radius: 999px;
  transition: border-color $transition-fast, box-shadow $transition-fast;

  &:focus-within {
    border-color: rgba(var(--primary-color-rgb), 0.55);
    box-shadow: 0 0 18px rgba(var(--primary-color-rgb), 0.16);
  }
}

.search-icon {
  color: $text-muted;
  flex-shrink: 0;
}

.search-field {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  font-size: $font-size-sm;
  color: $text-primary;

  &::placeholder {
    color: $text-muted;
  }
}

.clear-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  color: $text-muted;
}
</style>
