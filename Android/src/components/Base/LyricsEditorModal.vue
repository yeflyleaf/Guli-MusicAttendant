<template>
  <transition name="fade">
    <div v-if="visible && song" class="modal-backdrop" @click.self="emit('close')">
      <div class="modal-card glass-elevated">
        <div class="modal-header">
          <div class="header-meta">
            <h3>{{ $t('lyrics.editorTitle') }}</h3>
            <p class="song-caption truncate">
              {{ song.title }} · {{ formatArtist(song.artist, $t) }}
            </p>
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

        <div class="editor-toolbar">
          <span class="source-badge">{{ sourceLabel }}</span>
          <div class="toolbar-actions">
            <button type="button" class="btn btn-xs" :disabled="isBusy" @click="handleImportFile">
              <FileUp :size="14" />
              {{ $t('lyrics.importLyrics') }}
            </button>
            <button
              v-if="lyricSource === 'imported'"
              type="button"
              class="btn btn-xs btn-danger-outline"
              :disabled="isBusy"
              @click="handleClear"
            >
              <Trash2 :size="14" />
              {{ $t('common.clear') }}
            </button>
          </div>
        </div>

        <textarea
          v-model="lyricsText"
          class="lyrics-textarea"
          rows="11"
          :disabled="isLoading || isBusy"
          :placeholder="isLoading ? $t('common.loading') : $t('lyrics.editorPlaceholder')"
        ></textarea>

        <div class="modal-actions">
          <button type="button" class="btn" :disabled="isBusy" @click="emit('close')">
            {{ $t('common.cancel') }}
          </button>
          <button
            type="button"
            class="btn btn-primary"
            :disabled="isLoading || isBusy || !lyricsText.trim()"
            @click="handleSave"
          >
            {{ $t('lyrics.saveLyrics') }}
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { FileUp, Trash2, X } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { showConfirm } from '@/composables/useConfirm'
import { showToast } from '@/composables/useToast'
import { musicBridge } from '@/services/bridge'
import { useLibraryStore } from '@/stores/library.store'
import type { LyricSource, Music } from '@/types/music'
import { formatArtist } from '@/utils/format'

const props = defineProps<{
  visible: boolean
  song: Music | null
}>()

const emit = defineEmits<{
  close: []
}>()

const libraryStore = useLibraryStore()
const { t } = useI18n()

const lyricsText = ref('')
const lyricSource = ref<LyricSource>('none')
const isLoading = ref(false)
const isBusy = ref(false)
let loadSeq = 0

const sourceLabel = computed(() => {
  switch (lyricSource.value) {
    case 'imported':
      return t('lyrics.sourceImported')
    case 'file':
      return t('lyrics.sourceFile')
    case 'embedded':
      return t('lyrics.sourceEmbedded')
    default:
      return t('lyrics.noLyrics')
  }
})

watch(
  () => [props.visible, props.song?.id] as const,
  async ([show, songId]) => {
    loadSeq++
    const seq = loadSeq
    if (!show || !songId) {
      lyricsText.value = ''
      lyricSource.value = 'none'
      isLoading.value = false
      return
    }
    isLoading.value = true
    try {
      const res = await musicBridge.plugin.getLyricsForTrack({ id: songId })
      if (seq !== loadSeq || !props.visible) return
      lyricsText.value = res.lyrics ?? ''
      lyricSource.value = res.source ?? (res.lyrics ? 'file' : 'none')
    } catch {
      if (seq === loadSeq) {
        lyricsText.value = ''
        lyricSource.value = 'none'
      }
    } finally {
      if (seq === loadSeq) {
        isLoading.value = false
      }
    }
  },
  { immediate: true },
)

const handleImportFile = async () => {
  if (!props.song || isBusy.value) return
  isBusy.value = true
  try {
    const res = await libraryStore.importLyricsForTrack(props.song.id)
    if (res.lyrics) {
      lyricsText.value = res.lyrics
      lyricSource.value = 'imported'
      showToast(t('lyrics.importSuccess'), 'success')
    }
  } catch {
    showToast(t('lyrics.importFailed'), 'error')
  } finally {
    isBusy.value = false
  }
}

const handleClear = async () => {
  if (!props.song || isBusy.value) return
  const ok = await showConfirm({
    message: t('lyrics.confirmClearLyrics'),
    type: 'warning',
  })
  if (!ok) return
  isBusy.value = true
  try {
    const okClear = await libraryStore.clearLyricsForTrack(props.song.id)
    if (okClear) {
      showToast(t('lyrics.clearSuccess'), 'success')
      const reloaded = await musicBridge.plugin.getLyricsForTrack({ id: props.song.id })
      lyricsText.value = reloaded.lyrics ?? ''
      lyricSource.value = reloaded.source ?? 'none'
    }
  } finally {
    isBusy.value = false
  }
}

const handleSave = async () => {
  if (!props.song || !lyricsText.value.trim() || isBusy.value) return
  isBusy.value = true
  try {
    const res = await libraryStore.saveLyricsForTrack(props.song.id, lyricsText.value.trim())
    if (res.lyrics) {
      showToast(t('lyrics.saveSuccess'), 'success')
      emit('close')
    }
  } catch {
    showToast(t('common.error'), 'error')
  } finally {
    isBusy.value = false
  }
}
</script>

<style lang="scss" scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: $z-modal;
  background: rgba(0, 0, 0, 0.62);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.modal-card {
  width: 100%;
  max-width: 440px;
  border-radius: $border-radius-xl;
  padding: 18px 18px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.header-meta {
  flex: 1;
  min-width: 0;

  h3 {
    font-size: $font-size-md;
    font-weight: $font-weight-semibold;
  }
}

.song-caption {
  font-size: $font-size-xs;
  color: $text-secondary;
  margin-top: 2px;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.source-badge {
  font-size: 11px;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(var(--primary-color-rgb), 0.14);
  color: $primary-color;
  font-weight: $font-weight-medium;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.btn-xs {
  min-height: 30px;
  padding: 4px 10px;
  font-size: 12px;
}

.btn-danger-outline {
  color: $error-color;
  border-color: rgba(239, 68, 68, 0.35);
}

.lyrics-textarea {
  width: 100%;
  min-height: 220px;
  max-height: 46vh;
  padding: 12px;
  border-radius: $border-radius-md;
  border: 1px solid $border-color;
  background: $bg-tertiary;
  color: $text-primary;
  font-size: $font-size-xs;
  line-height: 1.55;
  resize: vertical;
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
