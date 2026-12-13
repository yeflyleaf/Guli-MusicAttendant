<template>
  <transition name="fade">
    <div v-if="visible" class="modal-backdrop" @click.self="emit('close')">
      <div class="modal-card glass-elevated">
        <div class="modal-header">
          <h3>{{ mode === 'edit' ? $t('playlist.editInfo') : $t('playlist.createNew') }}</h3>
          <button
            type="button"
            class="icon-btn"
            :aria-label="$t('common.close')"
            @click="emit('close')"
          >
            <X :size="20" />
          </button>
        </div>

        <div class="form-body">
          <label class="field-label">
            <span>{{ $t('playlist.playlistName') }}</span>
            <input
              v-model="nameInput"
              type="text"
              class="text-input"
              maxlength="50"
              :placeholder="$t('playlist.playlistNamePlaceholder')"
            />
          </label>
          <label class="field-label">
            <span>{{ $t('playlist.playlistDesc') }}</span>
            <textarea
              v-model="descInput"
              rows="3"
              class="text-area"
              maxlength="200"
              :placeholder="$t('playlist.playlistDescPlaceholder')"
            ></textarea>
          </label>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn" @click="emit('close')">
            {{ $t('common.cancel') }}
          </button>
          <button type="button" class="btn btn-primary" :disabled="!nameInput.trim()" @click="submit">
            {{ $t('common.save') }}
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { X } from 'lucide-vue-next'
import { ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    visible: boolean
    mode?: 'create' | 'edit'
    initialName?: string
    initialDescription?: string | null
  }>(),
  {
    mode: 'create',
    initialName: '',
    initialDescription: '',
  },
)

const emit = defineEmits<{
  close: []
  submit: [payload: { name: string; description: string }]
}>()

const nameInput = ref('')
const descInput = ref('')

watch(
  () => props.visible,
  (show) => {
    if (show) {
      nameInput.value = props.initialName ?? ''
      descInput.value = props.initialDescription ?? ''
    }
  },
)

const submit = () => {
  const name = nameInput.value.trim()
  if (!name) return
  emit('submit', { name, description: descInput.value.trim() })
}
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
  padding: 20px;
}

.modal-card {
  width: 100%;
  max-width: 380px;
  border-radius: $border-radius-xl;
  padding: 18px 20px 20px;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;

  h3 {
    font-size: $font-size-md;
    font-weight: $font-weight-semibold;
  }
}

.form-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 18px;
}

.field-label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: $font-size-xs;
  color: $text-secondary;
}

.text-input,
.text-area {
  width: 100%;
  padding: 10px 12px;
  border-radius: $border-radius-sm;
  border: 1px solid $border-color;
  background: $bg-tertiary;
  color: $text-primary;
  font-size: $font-size-sm;
  outline: none;

  &:focus {
    border-color: $primary-color;
  }
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
