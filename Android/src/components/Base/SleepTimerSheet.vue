<template>
  <transition name="sheet-up">
    <div
      v-if="visible"
      class="sheet-backdrop"
      :class="{ 'is-rtl': settingsStore.language === 'ar-SA' }"
      @click.self="emit('close')"
    >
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
          <input v-model="finishCurrentTrack" type="checkbox" class="switch-input" />
        </label>

        <div class="preset-grid">
          <button
            type="button"
            class="preset-chip"
            :class="{ active: !hasTimerActive }"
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
            :class="{ active: playerStore.sleepTimerFinishTrack && playerStore.sleepTimerRemaining === 0 }"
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
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { showToast } from '@/composables/useToast'
import { usePlayerStore } from '@/stores/player.store'
import { useSettingsStore } from '@/stores/settings.store'
import { formatDuration } from '@/utils/format'

defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const playerStore = usePlayerStore()
const settingsStore = useSettingsStore()
const { t } = useI18n()
const finishCurrentTrack = ref(false)
const hasTimerActive = computed(
  () => playerStore.sleepTimerRemaining > 0 || playerStore.sleepTimerFinishTrack,
)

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
  border-radius: 30px 30px 0 0;
  padding: 10px 18px calc(24px + var(--safe-bottom));
}

.sheet-handle {
  width: 40px;
  height: 4px;
  border-radius: 999px;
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
  padding: 10px 14px;
  border-radius: 999px;
  background: rgba(var(--primary-color-rgb), 0.14);
  color: $primary-color;
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
  margin-bottom: 12px;
  text-align: center;
}

.finish-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 20px;
  background: var(--surface-subtle);
  margin-bottom: 14px;
  font-size: $font-size-sm;
}

.switch-input {
  width: 42px;
  height: 24px;
  appearance: none;
  border-radius: 999px;
  background: var(--switch-track-bg);
  position: relative;
  transition: background $transition-fast;
  flex-shrink: 0;

  &::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    transition: transform $transition-fast;
  }

  &:checked {
    background: var(--primary-color);

    &::after {
      transform: translateX(18px);
    }
  }
}

.sheet-backdrop.is-rtl .switch-input {
  &::after {
    left: auto;
    right: 3px;
  }

  &:checked::after {
    transform: translateX(-18px);
  }
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.preset-chip {
  padding: 12px;
  border-radius: 999px;
  border: 1px solid $border-color;
  background: var(--surface-subtle);
  font-size: $font-size-sm;
  text-align: center;
  transition: all $transition-fast;

  &.active {
    background: rgba(var(--primary-color-rgb), 0.16);
    border-color: $primary-color;
    color: $primary-color;
    font-weight: $font-weight-semibold;
  }

  &:active {
    background: $bg-hover;
    border-color: $primary-color;
    transform: scale(0.96);
  }
}
</style>
