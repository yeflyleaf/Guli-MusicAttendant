<template>
  <transition name="sheet-up">
    <div v-if="visible" class="sheet-backdrop" @click.self="emit('close')">
      <div class="sheet-panel glass-elevated">
        <div class="sheet-handle"></div>
        <div class="sheet-header">
          <div class="header-title-wrap">
            <h3>{{ $t('playlist.addToPlaylist') }}</h3>
            <span v-if="uniqueSongIds.length > 1" class="selected-badge">
              {{ $t('common.selectedSongs', { count: uniqueSongIds.length }) }}
            </span>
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

        <SearchInput
          v-if="libraryStore.playlists.length > 5"
          v-model="searchKeyword"
          :placeholder="$t('playlist.searchPlaceholder')"
        />

        <button
          type="button"
          class="create-row"
          :disabled="isSubmitting"
          @click="showCreateForm = !showCreateForm"
        >
          <div class="create-icon">
            <Plus :size="20" />
          </div>
          <span>{{ $t('playlist.createNew') }}</span>
        </button>

        <div v-if="showCreateForm" class="quick-create">
          <input
            v-model="newName"
            type="text"
            class="field-input"
            :placeholder="$t('playlist.playlistNamePlaceholder')"
            maxlength="50"
            @keyup.enter="handleCreateAndAdd"
          />
          <button
            type="button"
            class="btn btn-primary"
            :disabled="!newName.trim() || isSubmitting"
            @click="handleCreateAndAdd"
          >
            {{ $t('common.confirm') }}
          </button>
        </div>

        <div v-if="libraryStore.playlists.length === 0 && !showCreateForm" class="empty-cta">
          <p class="empty-tip">{{ $t('playlist.noPlaylists') }}</p>
          <button type="button" class="btn btn-primary" @click="showCreateForm = true">
            <Plus :size="16" />
            {{ $t('playlist.createNew') }}
          </button>
        </div>

        <div v-else class="playlist-items">
          <button
            v-for="pl in filteredPlaylists"
            :key="pl.id"
            type="button"
            class="playlist-row"
            :class="{ 'already-added': isFullyAdded(pl.id) }"
            :disabled="isFullyAdded(pl.id) || isSubmitting"
            @click="handleSelectPlaylist(pl)"
          >
            <div class="pl-cover">
              <img
                v-if="resolveCoverUrl(pl.first_cover)"
                :src="resolveCoverUrl(pl.first_cover) ?? ''"
                :alt="pl.name"
              />
              <ListMusic v-else :size="20" />
            </div>
            <div class="pl-info">
              <div class="pl-name truncate">{{ pl.name }}</div>
              <div class="pl-count">{{ $t('playlist.songCount', { count: pl.song_count }) }}</div>
            </div>
            <span v-if="isFullyAdded(pl.id)" class="added-pill">
              <Check :size="13" />
              {{ uniqueSongIds.length > 1 ? $t('playlist.alreadyAddedAll') : $t('playlist.alreadyAdded') }}
            </span>
            <span v-else-if="getMatchedCount(pl.id) > 0" class="partial-pill">
              {{
                $t('playlist.partialAddedCount', {
                  matched: getMatchedCount(pl.id),
                  total: uniqueSongIds.length,
                })
              }}
            </span>
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { Check, ListMusic, Plus, X } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SearchInput from '@/components/Base/SearchInput.vue'
import { showToast } from '@/composables/useToast'
import { resolveCoverUrl } from '@/services/media-url'
import { useLibraryStore } from '@/stores/library.store'
import type { Playlist } from '@/types/playlist'

const props = defineProps<{
  visible: boolean
  songIds: number[]
  onAdded?: (() => void) | null
}>()

const emit = defineEmits<{
  close: []
}>()

const libraryStore = useLibraryStore()
const { t } = useI18n()

const showCreateForm = ref(false)
const newName = ref('')
const searchKeyword = ref('')
const isSubmitting = ref(false)
const matchCounts = ref<Record<string, number>>({})

const uniqueSongIds = computed(() => Array.from(new Set(props.songIds)))

const filteredPlaylists = computed(() => {
  const kw = searchKeyword.value.trim().toLowerCase()
  if (!kw) return libraryStore.playlists
  return libraryStore.playlists.filter(
    (pl) =>
      pl.name.toLowerCase().includes(kw) ||
      (pl.description?.toLowerCase().includes(kw) ?? false),
  )
})

const getMatchedCount = (playlistId: number): number => matchCounts.value[String(playlistId)] ?? 0

const isFullyAdded = (playlistId: number): boolean =>
  uniqueSongIds.value.length > 0 && getMatchedCount(playlistId) >= uniqueSongIds.value.length

let checkSeq = 0

watch(
  () => [props.visible, props.songIds.join(','), libraryStore.playlistMutationVersion] as const,
  async ([visible]) => {
    checkSeq++
    const seq = checkSeq
    if (!visible) {
      showCreateForm.value = false
      newName.value = ''
      searchKeyword.value = ''
      isSubmitting.value = false
      matchCounts.value = {}
      return
    }
    if (uniqueSongIds.value.length === 0) {
      matchCounts.value = {}
      return
    }
    const counts = await libraryStore.getPlaylistMatchCounts(uniqueSongIds.value)
    if (seq === checkSeq && props.visible) {
      matchCounts.value = counts
    }
  },
  { immediate: true },
)

const handleSelectPlaylist = async (pl: Playlist) => {
  const ids = uniqueSongIds.value
  if (ids.length === 0 || isFullyAdded(pl.id) || isSubmitting.value) return
  isSubmitting.value = true
  try {
    if (ids.length === 1) {
      const id = ids[0]
      if (id !== undefined) {
        const ok = await libraryStore.addToPlaylist(pl.id, id)
        if (ok) {
          showToast(t('playlist.addSuccessNamed', { name: pl.name }), 'success')
          props.onAdded?.()
          emit('close')
        } else {
          showToast(t('playlist.allAlreadyInPlaylist'), 'info')
        }
      }
    } else {
      const added = await libraryStore.addBatchToPlaylist(pl.id, ids)
      if (added === 0) {
        showToast(t('playlist.allAlreadyInPlaylist'), 'info')
      } else if (added < ids.length) {
        showToast(
          t('playlist.batchAddPartialNamed', {
            added,
            skipped: ids.length - added,
            name: pl.name,
          }),
          'success',
        )
        props.onAdded?.()
        emit('close')
      } else {
        showToast(t('playlist.batchAddSuccessNamed', { count: added, name: pl.name }), 'success')
        props.onAdded?.()
        emit('close')
      }
    }
  } finally {
    isSubmitting.value = false
  }
}

const handleCreateAndAdd = async () => {
  const name = newName.value.trim()
  if (!name || isSubmitting.value) return
  isSubmitting.value = true
  try {
    const newId = await libraryStore.createPlaylist(name)
    if (!newId) {
      showToast(t('common.error'), 'error')
      return
    }
    newName.value = ''
    showCreateForm.value = false
    const ids = uniqueSongIds.value
    if (ids.length === 1 && ids[0] !== undefined) {
      await libraryStore.addToPlaylist(newId, ids[0])
      showToast(t('playlist.addSuccessNamed', { name }), 'success')
    } else if (ids.length > 1) {
      const added = await libraryStore.addBatchToPlaylist(newId, ids)
      showToast(t('playlist.batchAddSuccessNamed', { count: added, name }), 'success')
    } else {
      showToast(t('playlist.createSuccess'), 'success')
    }
    props.onAdded?.()
    emit('close')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style lang="scss" scoped>
.sheet-backdrop {
  position: fixed;
  inset: 0;
  z-index: $z-sheet + 10;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: flex-end;
}

.sheet-panel {
  width: 100%;
  max-height: 76vh;
  border-radius: 22px 22px 0 0;
  padding: 10px 16px calc(20px + var(--safe-bottom));
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sheet-handle {
  width: 38px;
  height: 4px;
  border-radius: 2px;
  background: var(--border-color-hover);
  margin: 0 auto 4px;
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.header-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;

  h3 {
    font-size: $font-size-md;
    font-weight: $font-weight-semibold;
  }
}

.selected-badge {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(var(--primary-color-rgb), 0.14);
  color: $primary-color;
  font-weight: $font-weight-medium;
  flex-shrink: 0;
}

.create-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 8px;
  border-radius: $border-radius-md;
  font-size: $font-size-base;
  font-weight: $font-weight-medium;
  color: $primary-color;

  &:active:not(:disabled) {
    background: $bg-hover;
  }
}

.create-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: $gradient-card;
  display: flex;
  align-items: center;
  justify-content: center;
}

.quick-create {
  display: flex;
  gap: 8px;
  padding: 4px 4px 8px;
}

.field-input {
  flex: 1;
  min-width: 0;
  height: 40px;
  padding: 0 12px;
  border-radius: $border-radius-sm;
  border: 1px solid $border-color;
  background: $bg-tertiary;
  font-size: $font-size-sm;
  outline: none;

  &:focus {
    border-color: $primary-color;
  }
}

.empty-cta {
  padding: 24px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
}

.empty-tip {
  font-size: $font-size-sm;
  color: $text-secondary;
}

.playlist-items {
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.playlist-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border-radius: $border-radius-md;
  text-align: start;

  &:active:not(:disabled) {
    background: $bg-hover;
  }

  &.already-added {
    opacity: 0.56;
  }
}

.added-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--surface-subtle);
  color: $text-muted;
  flex-shrink: 0;
}

.partial-pill {
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(var(--primary-color-rgb), 0.14);
  color: $primary-color;
  flex-shrink: 0;
}

.pl-cover {
  width: 46px;
  height: 46px;
  border-radius: 10px;
  overflow: hidden;
  background: $gradient-card;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-muted;
  flex-shrink: 0;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.pl-info {
  flex: 1;
  min-width: 0;
}

.pl-name {
  font-size: $font-size-base;
  font-weight: $font-weight-medium;
}

.pl-count {
  font-size: $font-size-xs;
  color: $text-muted;
}
</style>
