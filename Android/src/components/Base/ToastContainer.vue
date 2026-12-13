<template>
  <div class="toast-container" aria-live="polite">
    <transition-group name="toast-pop">
      <div
        v-for="item in toasts"
        :key="item.id"
        class="toast-pill glass-elevated"
        :class="`toast-${item.type}`"
        @click="dismissToast(item.id)"
      >
        <CheckCircle2 v-if="item.type === 'success'" :size="16" class="toast-icon" />
        <AlertTriangle v-else-if="item.type === 'warning'" :size="16" class="toast-icon" />
        <XCircle v-else-if="item.type === 'error'" :size="16" class="toast-icon" />
        <Info v-else :size="16" class="toast-icon" />
        <span class="toast-msg">{{ item.message }}</span>
        <button
          v-if="item.action"
          type="button"
          class="toast-action-btn"
          @click.stop="handleActionClick(item)"
        >
          {{ item.action.label }}
        </button>
      </div>
    </transition-group>
  </div>
</template>

<script setup lang="ts">
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-vue-next'
import { useToast, type ToastItem } from '@/composables/useToast'

const { toasts, dismissToast } = useToast()

const handleActionClick = (item: ToastItem) => {
  dismissToast(item.id)
  void item.action?.onClick()
}
</script>

<style lang="scss" scoped>
.toast-container {
  position: fixed;
  top: calc(var(--safe-top) + 12px);
  left: 16px;
  right: 16px;
  z-index: $z-toast;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  pointer-events: none;
}

.toast-pill {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 92vw;
  padding: 10px 16px;
  border-radius: 999px;
  box-shadow: $shadow-md;
  font-size: $font-size-sm;
  color: $text-primary;
}

.toast-msg {
  min-width: 0;
}

.toast-action-btn {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(var(--primary-color-rgb), 0.18);
  color: $primary-color;
  font-size: $font-size-xs;
  font-weight: $font-weight-semibold;
  white-space: nowrap;
  flex-shrink: 0;

  &:active {
    opacity: 0.75;
  }
}

.toast-success .toast-icon {
  color: $success-color;
}
.toast-warning .toast-icon {
  color: $warning-color;
}
.toast-error .toast-icon {
  color: $error-color;
}
.toast-info .toast-icon {
  color: $primary-color;
}

.toast-pop-enter-active,
.toast-pop-leave-active {
  transition: all 0.22s ease;
}

.toast-pop-enter-from,
.toast-pop-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.95);
}
</style>
