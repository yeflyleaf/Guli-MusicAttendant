<template>
  <transition name="sheet-up">
    <div v-if="visible" class="sheet-backdrop" @click.self="emit('close')">
      <div class="sheet-panel glass-elevated">
        <div class="sheet-handle"></div>
        <div class="sheet-header">
          <div class="title-wrap">
            <Timer :size="20" class="timer-icon" />
            <h3>{{ $t('android.sleepTimer') }}</h3>
          </div>
          <button
            type="button"
            class="icon-btn"
            :aria-label="$t('common.close')"
            @click="emit('close')"
          >
            <X :size="20" />
          </button>
        </div>

        <div
          v-if="playerStore.sleepTimerRemaining > 0 || playerStore.sleepTimerFinishTrack"
          class="active-banner"
        >
          <span v-if="playerStore.sleepTimerRemaining > 0">
            {{ $t('android.sleepTimerRemaining', { time: formatDuration(playerStore.sleepTimerRemaining) }) }}
          </span>
          <span v-else>{{ $t('android.sleepTimerEndOfTrack') }}</span>
        </div>

        <label class="finish-toggle">
          <span>{{ $t('android.sleepTimerFinishCurrent') }}</span>
          <input v-model="finishCurrentTrack" type="checkbox" />
        </label>

        <div class="preset-grid">
          <button
            type="button"
            class="preset-chip"
            @click="selectPreset(0, false)"
          >
            {{ $t('android.sleepTimerOff') }}
          </button>
          <button
            v-for="min in [15, 30, 45, 60]"
            :key="min"
            type="button"
            class="preset-chip"
            @click="selectPreset(min, finishCurrentTrack)"
          >
            {{ $t('android.sleepTimerMinutes', { minutes: min }) }}
          </button>
          <button
            type="button"
            class="preset-chip"
            @click="selectPreset(0, true)"
          >
            {{ $t('android.sleepTimerEndOfTrack') }}
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { Timer, X } from 'lucide-vue-next'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { showToast } from '@/composables/useToast'
import { usePlayerStore } from '@/stores/player.store'
import { formatDuration } from '@/utils/format'

defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const playerStore = usePlayerStore()
const { t } = useI18n()
const finishCurrentTrack = ref(false)

const selectPreset = async (minutes: number, finishTrack: boolean) => {
  if (minutes === 0 && !finishTrack) {
    await playerStore.cancelSleepTimer()
    showToast(t('android.sleepTimerStopped'), 'info')
  } else {
    await playerStore.setSleepTimer(minutes, finishTrack)
    if (minutes > 0) {
      showToast(t('android.sleepTimerMinutes', { minutes }), 'success')
    } else {
      showToast(t('android.sleepTimerEndOfTrack'), 'success')
    }
  }
  emit('close')
}
</script>

<style lang="scss" scoped>
.sheet-backdrop {
  position: fixed;
  inset: 0;
  z-index: $z-sheet;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: flex-end;
}

.sheet-panel {
  width: 100%;
  border-radius: 22px 22px 0 0;
  padding: 10px 16px calc(24px + var(--safe-bottom));
}

.sheet-handle {
  width: 38px;
  height: 4px;
  border-radius: 2px;
  background: var(--border-color-hover);
  margin: 0 auto 10px;
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;

  .title-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .timer-icon {
    color: $primary-color;
  }

  h3 {
    font-size: $font-size-md;
    font-weight: $font-weight-semibold;
  }
}

.active-banner {
  padding: 10px 12px;
  border-radius: $border-radius-md;
  background: rgba(var(--primary-color-rgb), 0.14);
  color: $primary-color;
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
  margin-bottom: 12px;
}

.finish-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  border-radius: $border-radius-md;
  background: rgba(255, 255, 255, 0.04);
  margin-bottom: 14px;
  font-size: $font-size-sm;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.preset-chip {
  padding: 12px;
  border-radius: $border-radius-md;
  border: 1px solid $border-color;
  background: rgba(255, 255, 255, 0.04);
  font-size: $font-size-sm;
  text-align: center;

  &:active {
    background: $bg-hover;
    border-color: $primary-color;
  }
}
</style>
