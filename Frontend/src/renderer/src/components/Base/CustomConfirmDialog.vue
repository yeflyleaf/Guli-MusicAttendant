<template>
  <Teleport to="body">
    <Transition name="dialog-fade">
      <div v-if="visible" class="custom-confirm-overlay" @click.self="handleCancel">
        <Transition name="dialog-scale" appear>
          <div class="custom-confirm-dialog craft-surface">
            <!-- 头部 -->
            <div class="dialog-header">
              <span class="dialog-badge" :class="`type-${type || 'info'}`"></span>
              <h3 class="dialog-title">{{ title || defaultTitle }}</h3>
            </div>

            <!-- 内容 -->
            <div class="dialog-content">
              <p class="dialog-message" v-html="formattedMessage"></p>
            </div>

            <!-- 底部按钮 -->
            <div class="dialog-footer">
              <button type="button" class="dialog-btn dialog-btn-cancel" @click="handleCancel">
                {{ cancelText }}
              </button>
              <button type="button" class="dialog-btn dialog-btn-confirm" :class="confirmButtonClass" @click="handleConfirm">
                {{ confirmText }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'

export interface ConfirmDialogOptions {
  title?: string
  message: string
  type?: 'info' | 'warning' | 'error' | 'success'
  confirmText?: string
  cancelText?: string
}

const props = defineProps<{
  modelValue: boolean
  title?: string
  message?: string
  type?: 'info' | 'warning' | 'error' | 'success'
  confirmText?: string
  cancelText?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()

const { t } = useI18n()

const formattedMessage = computed(() => {
  return (props.message || '').replace(/\n/g, '<br>')
})

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
})

const defaultTitle = computed(() => {
  switch (props.type) {
    case 'warning':
      return t('common.warning') || 'Warning'
    case 'error':
      return t('common.error') || 'Error'
    case 'success':
      return t('common.success') || 'Success'
    default:
      return t('common.confirm') || 'Confirm'
  }
})

const confirmText = computed(() => props.confirmText || t('common.confirm') || 'Confirm')
const cancelText = computed(() => props.cancelText || t('common.cancel') || 'Cancel')

const confirmButtonClass = computed(() => {
  return props.type === 'error' || props.type === 'warning' ? 'btn-danger' : 'btn-primary'
})

const handleConfirm = () => {
  visible.value = false
  emit('confirm')
}

const handleCancel = () => {
  visible.value = false
  emit('cancel')
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && visible.value) {
    handleCancel()
  }
}

watch(visible, (val) => {
  if (val) {
    document.addEventListener('keydown', handleKeydown)
    document.body.style.overflow = 'hidden'
  } else {
    document.removeEventListener('keydown', handleKeydown)
    document.body.style.overflow = ''
  }
})
</script>

<style lang="scss" scoped>
.custom-confirm-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(6, 8, 16, 0.58);
  backdrop-filter: blur(8px);
}

.custom-confirm-dialog {
  position: relative;
  width: 420px;
  max-width: 90vw;
  background: var(--surface-bg-elevated);
  border-radius: var(--surface-radius-lg);
  overflow: hidden;
  box-shadow: 0 28px 60px -16px rgba(0, 0, 0, 0.6);
}

.dialog-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 20px 24px 14px;
  background: linear-gradient(90deg, rgba(var(--primary-color-rgb), 0.12) 0%, rgba(var(--accent-color-rgb), 0.08) 100%);
  border-bottom: 1px solid var(--border-color-light);
}

.dialog-badge {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--primary-color);

  &.type-warning {
    background: var(--warning-color);
  }

  &.type-error {
    background: var(--error-color);
  }

  &.type-success {
    background: var(--success-color);
  }
}

.dialog-title {
  flex: 1;
  font-size: $font-size-md;
  font-weight: $font-weight-semibold;
  color: var(--text-primary);
  margin: 0;
}

.dialog-content {
  padding: 18px 24px 22px;
}

.dialog-message {
  font-size: $font-size-base;
  line-height: 1.6;
  color: var(--text-secondary);
  margin: 0;
  word-break: break-word;
}

.dialog-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 24px 18px;
  background: rgba(var(--bg-secondary-rgb), 0.35);
  border-top: 1px solid var(--border-color-light);
}

.dialog-btn {
  max-width: 100%;
  padding: 9px 22px;
  border-radius: 9999px;
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
  cursor: pointer;
  transition: all 0.2s ease;
  outline: none;

  &:active {
    transform: scale(0.97);
  }
}

.dialog-btn-cancel {
  background: rgba(var(--bg-secondary-rgb), 0.48);
  border: 1px solid var(--surface-border);
  color: var(--text-secondary);

  &:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
    border-color: var(--border-color-active);
  }
}

.dialog-btn-confirm {
  border: none;
  color: #ffffff;

  &.btn-primary {
    background: var(--gradient-primary);
    box-shadow: 0 6px 18px -4px rgba(var(--primary-color-rgb), 0.55);

    &:hover {
      filter: brightness(1.08);
      transform: translateY(-1px);
    }
  }

  &.btn-danger {
    background: linear-gradient(135deg, #ef4444 0%, #f97316 100%);
    box-shadow: 0 6px 18px -4px rgba(239, 68, 68, 0.5);

    &:hover {
      filter: brightness(1.08);
      transform: translateY(-1px);
    }
  }
}

.dialog-fade-enter-active,
.dialog-fade-leave-active {
  transition: opacity 0.22s ease;
}

.dialog-fade-enter-from,
.dialog-fade-leave-to {
  opacity: 0;
}

.dialog-scale-enter-active {
  transition: all 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.dialog-scale-leave-active {
  transition: all 0.18s ease;
}

.dialog-scale-enter-from {
  opacity: 0;
  transform: scale(0.92) translateY(-8px);
}

.dialog-scale-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
