<template>
  <transition name="sheet-up">
    <div v-if="visible" class="sheet-backdrop" @click.self="emit('close')">
      <div class="sheet-panel glass-elevated">
        <div class="sheet-handle"></div>
        <div class="sheet-header">
          <h3>{{ $t('android.folderFilter') }}</h3>
          <button
            type="button"
            class="icon-btn"
            :aria-label="$t('common.close')"
            @click="emit('close')"
          >
            <X :size="20" />
          </button>
        </div>

        <div class="folder-scroll">
          <button
            type="button"
            class="folder-row"
            :class="{ active: selected.size === 0 }"
            @click="selected.clear()"
          >
            <Folder :size="18" />
            <span class="folder-name">{{ $t('android.allFolders') }}</span>
            <Check v-if="selected.size === 0" :size="18" class="check-icon" />
          </button>

          <button
            v-for="folder in libraryStore.deviceFolders"
            :key="folder.folderPath"
            type="button"
            class="folder-row"
            :class="{ active: selected.has(folder.folderPath) }"
            @click="toggleFolder(folder.folderPath)"
          >
            <Folder :size="18" />
            <div class="folder-meta">
              <div class="folder-name truncate">{{ formatFolderDisplayName(folder.displayName, $t) }}</div>
              <div class="folder-path truncate">{{ folder.folderPath }}</div>
            </div>
            <span class="folder-count">{{ folder.trackCount }}</span>
            <Check v-if="selected.has(folder.folderPath)" :size="18" class="check-icon" />
          </button>

          <div v-if="isNativeAndroid()" class="saf-section">
            <div class="saf-header">
              <span>{{ $t('android.customSafFolders') }}</span>
              <button type="button" class="btn btn-sm" @click="handlePickFolder">
                <FolderPlus :size="15" />
                {{ $t('android.pickSafFolder') }}
              </button>
            </div>
            <p v-if="settingsStore.musicFolders.length === 0" class="saf-empty">
              {{ $t('android.noSafFolders') }}
            </p>
            <div
              v-for="uri in settingsStore.musicFolders"
              :key="uri"
              class="saf-row"
            >
              <span class="saf-uri truncate">{{ decodeURIComponent(uri) }}</span>
              <button
                type="button"
                class="icon-btn"
                :aria-label="$t('common.remove')"
                @click="settingsStore.removeMusicFolder(uri)"
              >
                <Trash2 :size="16" />
              </button>
            </div>
          </div>
        </div>

        <div class="sheet-footer">
          <button type="button" class="btn" @click="emit('close')">
            {{ $t('common.cancel') }}
          </button>
          <button type="button" class="btn btn-primary" @click="applyAndScan">
            {{ $t('android.applyAndScan') }}
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { Check, Folder, FolderPlus, Trash2, X } from 'lucide-vue-next'
import { reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { showToast } from '@/composables/useToast'
import { isNativeAndroid } from '@/services/bridge'
import { useLibraryStore } from '@/stores/library.store'
import { useSettingsStore } from '@/stores/settings.store'
import { formatFolderDisplayName } from '@/utils/format'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const libraryStore = useLibraryStore()
const settingsStore = useSettingsStore()
const { t } = useI18n()

const selected = reactive(new Set<string>())

watch(
  () => props.visible,
  (show) => {
    if (show) {
      selected.clear()
      for (const f of settingsStore.includedFolders) {
        selected.add(f)
      }
      void libraryStore.refreshFolders()
    }
  },
)

const toggleFolder = (path: string) => {
  if (selected.has(path)) {
    selected.delete(path)
  } else {
    selected.add(path)
  }
}

const handlePickFolder = async () => {
  const result = await libraryStore.pickAndScanFolder()
  if (result) {
    if (result.added > 0) {
      showToast(t('settings.library.scanComplete', { count: result.added }), 'success')
    } else {
      showToast(t('android.scanEmpty'), 'info')
    }
  }
}

const applyAndScan = async () => {
  await settingsStore.setIncludedFolders(Array.from(selected))
  emit('close')
  const res = await libraryStore.scanDevice()
  if (!res) {
    showToast(t('android.permissionDeniedTip'), 'warning')
  } else if (res.added > 0) {
    showToast(t('settings.library.scanComplete', { count: res.added }), 'success')
  } else {
    showToast(t('android.scanEmpty'), 'info')
  }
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
  max-height: 78vh;
  border-radius: 22px 22px 0 0;
  padding: 10px 16px calc(18px + var(--safe-bottom));
  display: flex;
  flex-direction: column;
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
  margin-bottom: 10px;

  h3 {
    font-size: $font-size-md;
    font-weight: $font-weight-semibold;
  }
}

.folder-scroll {
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}

.folder-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: $border-radius-md;
  background: var(--surface-subtle);
  border: 1px solid transparent;
  text-align: start;

  &.active {
    border-color: $border-color-active;
    background: $bg-hover;
  }
}

.folder-meta {
  flex: 1;
  min-width: 0;
}

.folder-name {
  flex: 1;
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
}

.folder-path {
  font-size: 11px;
  color: $text-muted;
}

.folder-count {
  font-size: $font-size-xs;
  color: $text-secondary;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--surface-subtle);
}

.check-icon {
  color: $primary-color;
  flex-shrink: 0;
}

.saf-section {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid $border-color;
}

.saf-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: $font-size-xs;
  color: $text-secondary;
  margin-bottom: 8px;
}

.btn-sm {
  min-height: 32px;
  padding: 4px 10px;
  font-size: $font-size-xs;
}

.saf-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 8px;
  border-radius: $border-radius-sm;
  background: var(--surface-subtle);
}

.saf-uri {
  flex: 1;
  font-size: 11px;
  color: $text-muted;
}

.saf-empty {
  font-size: $font-size-xs;
  color: $text-muted;
  padding: 6px 2px;
}

.sheet-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
