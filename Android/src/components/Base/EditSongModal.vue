<template>
  <transition name="fade">
    <div v-if="visible && song" class="modal-backdrop" @click.self="emit('close')">
      <div class="modal-card glass-elevated">
        <div class="modal-header">
          <h3>{{ $t('android.editSong') }}</h3>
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
            <span>{{ $t('android.songTitle') }}</span>
            <input
              v-model="title"
              type="text"
              class="text-input"
              maxlength="120"
              :placeholder="$t('android.songTitlePlaceholder')"
            />
          </label>
          <label class="field-label">
            <span>{{ $t('android.songArtist') }}</span>
            <input
              v-model="artist"
              type="text"
              class="text-input"
              maxlength="120"
              :placeholder="$t('android.songArtistPlaceholder')"
            />
          </label>
          <label class="field-label">
            <span>{{ $t('android.songAlbum') }}</span>
            <input
              v-model="album"
              type="text"
              class="text-input"
              maxlength="120"
              :placeholder="$t('android.songAlbumPlaceholder')"
            />
          </label>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn" @click="emit('close')">
            {{ $t('common.cancel') }}
          </button>
          <button type="button" class="btn btn-primary" :disabled="!title.trim()" @click="save">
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
import { useI18n } from 'vue-i18n'
import type { Music } from '@/types/music'
import { formatAlbum, formatArtist } from '@/utils/format'

const props = defineProps<{
  visible: boolean
  song: Music | null
}>()

const emit = defineEmits<{
  close: []
  save: [payload: { title: string; artist: string; album: string }]
}>()

const { t } = useI18n()

const title = ref('')
const artist = ref('')
const album = ref('')

watch(
  () => [props.visible, props.song] as const,
  ([show, song]) => {
    if (show && song) {
      title.value = song.title
      artist.value = formatArtist(song.artist, t)
      album.value = formatAlbum(song.album, t)
    }
  },
)

const save = () => {
  if (!title.value.trim()) return
  emit('save', {
    title: title.value.trim(),
    artist: artist.value.trim() || t('android.unknownArtist'),
    album: album.value.trim() || t('android.unknownAlbum'),
  })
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
  gap: 12px;
  margin-bottom: 18px;
}

.field-label {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: $font-size-xs;
  color: $text-secondary;
}

.text-input {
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
