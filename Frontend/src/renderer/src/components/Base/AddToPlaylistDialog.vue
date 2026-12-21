<template>
  <el-dialog
    v-model="visible"
    :title="$t('playlist.addToPlaylistTitle')"
    width="470px"
    align-center
    append-to-body
    :close-on-click-modal="true"
    class="add-to-playlist-dialog"
  >
    <!-- 新建歌单入口 -->
    <div class="create-new" @click="showCreateForm = !showCreateForm">
      <el-icon class="create-icon"><Plus /></el-icon>
      <span>{{ $t('playlist.createNewInline') }}</span>
      <el-icon class="arrow-icon" :class="{ expanded: showCreateForm }">
        <ArrowDown />
      </el-icon>
    </div>

    <!-- 新建歌单表单 -->
    <transition name="slide">
      <div v-if="showCreateForm" class="create-form">
        <el-input
          v-model="newPlaylistName"
          :placeholder="$t('playlist.playlistName')"
          maxlength="50"
          @keyup.enter="handleCreateAndAdd"
        />
        <el-button type="primary" size="small" :disabled="!newPlaylistName.trim()" @click="handleCreateAndAdd">
          {{ $t('playlist.createAndAdd') }}
        </el-button>
      </div>
    </transition>

    <div v-if="playlists.length > 0" class="section-divider">
      <span>{{ $t('playlist.orSelectExisting') }}</span>
    </div>

    <!-- 歌单列表 -->
    <div v-if="playlists.length > 0" class="playlist-list">
      <div
        v-for="playlist in playlists"
        :key="playlist.id"
        class="playlist-item"
        :class="{ disabled: isInPlaylist(playlist.id) }"
        @click="handleAddToPlaylist(playlist)"
      >
        <div class="playlist-cover">
          <img
            v-if="playlist.first_cover && playlist.first_cover.length > 5"
            :src="`local-image://${playlist.first_cover.replace(/\\\\/g, '/')}`"
            alt=""
            loading="lazy"
          />
          <el-icon v-else><Tickets /></el-icon>
        </div>
        <div class="playlist-info">
          <div class="playlist-name truncate" v-tooltip="playlist.name">{{ playlist.name }}</div>
          <div class="playlist-count">{{ playlist.song_count }} {{ $t('common.songs') }}</div>
        </div>
        <div class="playlist-status">
          <el-icon v-if="isInPlaylist(playlist.id)" class="added-icon"><Check /></el-icon>
          <el-icon v-else class="add-icon"><Plus /></el-icon>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else-if="!showCreateForm" class="empty-state">
      <el-icon class="empty-icon"><Tickets /></el-icon>
      <p>{{ $t('playlist.noPlaylists') }}</p>
      <p class="hint">{{ $t('playlist.noPlaylistsHint') }}</p>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { useLibraryStore } from '@/store/library.store'
import type { Music } from '@/types/music'
import type { Playlist } from '@/types/playlist'
import { ArrowDown, Check, Plus, Tickets } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  modelValue: boolean
  song: Music | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const { t } = useI18n()
const libraryStore = useLibraryStore()

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
})

const playlists = computed(() => libraryStore.playlists)
const showCreateForm = ref(false)
const newPlaylistName = ref('')
const existingPlaylistIds = ref<Set<number>>(new Set())

const isInPlaylist = (playlistId: number) => existingPlaylistIds.value.has(playlistId)

const checkExistingPlaylists = async () => {
  if (!props.song) return
  existingPlaylistIds.value = new Set()

  for (const playlist of playlists.value) {
    const exists = await window.electron.playlist.hasMusic(playlist.id, props.song.id)
    if (exists) {
      existingPlaylistIds.value.add(playlist.id)
    }
  }
}

watch(
  () => props.modelValue,
  async (newVal) => {
    if (newVal) {
      showCreateForm.value = false
      newPlaylistName.value = ''
      await checkExistingPlaylists()
    }
  }
)

const handleCreateAndAdd = async () => {
  if (!newPlaylistName.value.trim() || !props.song) return
  const id = await libraryStore.createPlaylist(newPlaylistName.value.trim())

  if (id) {
    const success = await libraryStore.addToPlaylist(id, props.song.id)
    if (success) {
      ElMessage.success(t('playlist.addSuccess'))
      visible.value = false
    } else {
      ElMessage.error(t('common.error'))
    }
  } else {
    ElMessage.error(t('common.error'))
  }
}

const handleAddToPlaylist = async (playlist: Playlist) => {
  if (!props.song || isInPlaylist(playlist.id)) return
  const success = await libraryStore.addToPlaylist(playlist.id, props.song.id)

  if (success) {
    existingPlaylistIds.value.add(playlist.id)
    ElMessage.success(t('playlist.addSuccess'))
    visible.value = false
  } else {
    ElMessage.error(t('common.error'))
  }
}
</script>

<style lang="scss" scoped>
.create-new {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  padding: 12px 16px;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: rgba(var(--primary-color-rgb), 0.1);
  border: 1px dashed rgba(var(--primary-color-rgb), 0.36);

  &:hover {
    background: rgba(var(--primary-color-rgb), 0.16);
    border-color: var(--primary-color);
  }

  .create-icon {
    font-size: 18px;
    color: $primary-color;
  }

  span {
    flex: 1;
    font-size: $font-size-base;
    color: $text-primary;
  }

  .arrow-icon {
    font-size: 14px;
    color: $text-muted;
    transition: transform 0.2s ease;

    &.expanded {
      transform: rotate(180deg);
    }
  }
}

.create-form {
  display: flex;
  flex-wrap: wrap;
  gap: $spacing-sm;
  margin-top: 12px;
  padding: 12px;
  background: var(--surface-bg);
  border: 1px solid var(--surface-border);
  border-radius: 16px;

  :deep(.el-input) {
    flex: 1 1 200px;
  }
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.28s ease;
  overflow: hidden;
}

.slide-enter-from,
.slide-leave-to {
  max-height: 0;
  opacity: 0;
  margin-top: 0;
  padding: 0;
}

.slide-enter-to,
.slide-leave-from {
  max-height: 80px;
  opacity: 1;
}

.section-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 18px 0 12px;
  color: $text-muted;
  font-size: $font-size-xs;
  text-align: center;

  &::before,
  &::after {
    content: '';
    flex: 1;
    min-width: 20px;
    height: 1px;
    background: var(--border-color-light);
  }

  span {
    max-width: 78%;
    line-height: 1.35;
    overflow-wrap: break-word;
  }
}

.playlist-list {
  max-height: min(300px, 42vh);
  overflow-y: auto;
  padding-right: 4px;
}

.playlist-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  margin: 4px 0;
  border-radius: 14px;
  cursor: pointer;
  transition: background 0.18s ease;

  &:hover:not(.disabled) {
    background: var(--bg-hover);

    .add-icon {
      color: $primary-color;
    }
  }

  &.disabled {
    cursor: default;
    opacity: 0.56;
  }

  .playlist-cover {
    width: 42px;
    height: 42px;
    border-radius: 11px;
    background: $gradient-card;
    display: flex;
    align-items: center;
    justify-content: center;
    color: $text-muted;
    font-size: 18px;
    flex-shrink: 0;
    overflow: hidden;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .playlist-info {
    flex: 1;
    min-width: 0;

    .playlist-name {
      font-size: $font-size-base;
      color: $text-primary;
      margin-bottom: 2px;
    }

    .playlist-count {
      font-size: $font-size-xs;
      color: $text-muted;
    }
  }

  .playlist-status {
    .add-icon {
      font-size: 18px;
      color: $text-muted;
    }

    .added-icon {
      font-size: 18px;
      color: $success-color;
    }
  }
}

.empty-state {
  text-align: center;
  padding: $spacing-xl;
  color: $text-muted;

  .empty-icon {
    font-size: 46px;
    margin-bottom: $spacing-md;
  }

  .hint {
    font-size: $font-size-xs;
    margin-top: 4px;
  }
}
</style>
