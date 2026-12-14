<template>
  <transition name="fade">
    <div v-if="confirmState.visible" class="modal-backdrop" @click.self="resolveConfirm(false)">
      <div class="confirm-card glass-elevated">
        <div class="confirm-header">
          <AlertTriangle
            v-if="confirmState.type !== 'info'"
            :size="22"
            :class="confirmState.type === 'danger' ? 'icon-danger' : 'icon-warning'"
          />
          <h3 class="confirm-title">
            {{ confirmState.title || $t('common.warning') }}
          </h3>
        </div>
        <p class="confirm-message">{{ confirmState.message }}</p>
        <div class="confirm-actions">
          <button type="button" class="btn" @click="resolveConfirm(false)">
            {{ confirmState.cancelText || $t('common.cancel') }}
          </button>
          <button
            type="button"
            class="btn"
            :class="confirmState.type === 'danger' ? 'btn-danger' : 'btn-primary'"
            @click="resolveConfirm(true)"
          >
            {{ confirmState.confirmText || $t('common.confirm') }}
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { AlertTriangle } from 'lucide-vue-next'
import { useConfirm } from '@/composables/useConfirm'

const { confirmState, resolveConfirm } = useConfirm()
</script>

<style lang="scss" scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: $z-modal;
  background: rgba(0, 0, 0, 0.58);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.confirm-card {
  width: 100%;
  max-width: 360px;
  border-radius: $radius-surface-lg;
  padding: 22px;
  box-shadow: $shadow-lg;
}

.confirm-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.icon-warning {
  color: $warning-color;
}
.icon-danger {
  color: $error-color;
}

.confirm-title {
  font-size: $font-size-md;
  font-weight: $font-weight-semibold;
}

.confirm-message {
  font-size: $font-size-sm;
  color: $text-secondary;
  line-height: 1.6;
  white-space: pre-line;
  margin-bottom: 20px;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
