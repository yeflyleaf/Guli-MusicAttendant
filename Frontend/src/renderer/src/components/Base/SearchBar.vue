<template>
  <div class="search-box craft-surface">
    <el-icon class="search-icon">
      <Search />
    </el-icon>
    <input
      v-model="localValue"
      type="text"
      class="search-input"
      :placeholder="placeholderText"
      @input="handleInput"
      @compositionstart="isComposing = true"
      @compositionend="handleCompositionEnd"
      @keyup.enter="commitSearchNow"
      @keydown.escape="clearSearch"
    />
    <el-icon v-if="localValue" class="search-clear" @click="clearSearch">
      <Close />
    </el-icon>
  </div>
</template>

<script setup lang="ts">
import { useLibraryStore } from '@/store/library.store'
import { debounce } from '@/utils/debounce'
import { Close, Search } from '@element-plus/icons-vue'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  modelValue?: string
  placeholder?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const { t } = useI18n()
const libraryStore = useLibraryStore()

const isControlled = computed(() => props.modelValue !== undefined)
const placeholderText = computed(() => props.placeholder || t('localMusic.searchPlaceholder'))

const localValue = ref(isControlled.value ? props.modelValue ?? '' : libraryStore.searchKeyword)
const isComposing = ref(false)

watch(
  () => (isControlled.value ? props.modelValue : libraryStore.searchKeyword),
  (val) => {
    const normalized = val ?? ''
    if (normalized !== localValue.value) {
      localValue.value = normalized
    }
  }
)

const applySearch = (value: string) => {
  if (isControlled.value) {
    emit('update:modelValue', value)
  } else {
    libraryStore.search(value)
  }
}

const debouncedApply = debounce((value: string) => {
  applySearch(value)
}, 80)

const handleInput = () => {
  if (isComposing.value) return
  debouncedApply(localValue.value)
}

const handleCompositionEnd = () => {
  isComposing.value = false
  applySearch(localValue.value)
}

const commitSearchNow = () => {
  isComposing.value = false
  applySearch(localValue.value)
}

const clearSearch = () => {
  isComposing.value = false
  localValue.value = ''
  if (isControlled.value) {
    emit('update:modelValue', '')
  } else {
    libraryStore.clearSearch()
  }
}
</script>

<style lang="scss" scoped>
.search-box {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  height: 36px;
  padding: 0 14px;
  border-radius: 9999px;
  transition: all 0.2s ease;

  &:focus-within {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(var(--primary-color-rgb), 0.16);
  }

  .search-icon {
    color: $text-muted;
    font-size: 16px;
    margin-inline-end: 8px;
    flex-shrink: 0;
  }

  .search-input {
    flex: 1;
    min-width: 0;
    height: 100%;
    background: transparent;
    border: none;
    outline: none;
    color: $text-primary;
    font-size: $font-size-sm;
    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;

    &::placeholder {
      color: $text-muted;
    }
  }

  .search-clear {
    color: $text-muted;
    font-size: 14px;
    cursor: pointer;
    padding: 4px;
    border-radius: 50%;
    transition: all 0.18s ease;

    &:hover {
      color: $text-primary;
      background: var(--bg-hover);
    }
  }
}
</style>
