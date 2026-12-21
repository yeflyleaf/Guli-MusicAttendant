<template>
  <div v-if="playlist" class="playlist-detail-view">
    <!-- 沉浸式歌单封面英雄横幅 -->
    <div class="playlist-hero craft-surface">
      <div
        v-if="firstSongCover"
        class="hero-backdrop"
        :style="{ backgroundImage: `url('local-image://${firstSongCover.replace(/\\\\/g, '/')}')` }"
      ></div>
      <div class="hero-scrim"></div>

      <div class="hero-content">
        <div class="cover-vinyl-bundle">
          <div class="vinyl-disc-peek" :class="{ spinning: playerStore.isPlaying }">
            <span class="disc-ring"></span>
            <span class="disc-center"></span>
          </div>
          <div class="playlist-cover">
            <img
              v-if="firstSongCover"
              :src="`local-image://${firstSongCover.replace(/\\\\/g, '/')}`"
              alt=""
            />
            <el-icon v-else><Tickets /></el-icon>
          </div>
        </div>

        <div class="playlist-info">
          <h1 class="playlist-name">{{ playlist.name }}</h1>
          <p v-if="playlist.description" class="playlist-desc">{{ playlist.description }}</p>
          <div class="playlist-meta">
            <span class="meta-pill">{{ playlist.song_count }} {{ $t('common.songs') }}</span>
            <span class="meta-pill">{{ $t('playlist.createdAt', { date: formatDate(playlist.created_at) }) }}</span>
          </div>

          <div class="playlist-actions">
            <el-button type="primary" @click="handlePlayAll" :disabled="songs.length === 0">
              <el-icon><VideoPlay /></el-icon>
              {{ $t('playlist.playAll') }}
            </el-button>
            <el-button @click="handleOpenImport">
              <el-icon><Plus /></el-icon>
              {{ $t('playlist.importSongs') }}
            </el-button>
            <el-button :type="isEditMode ? 'primary' : 'default'" @click="toggleEditMode">
              <el-icon><Edit /></el-icon>
              {{ isEditMode ? $t('common.done') : $t('common.edit') }}
            </el-button>
            <el-button type="danger" plain @click="handleDelete">
              <el-icon><Delete /></el-icon>
              {{ $t('common.delete') }}
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 编辑模式工具栏 -->
    <div v-if="songs.length > 0 && isEditMode" class="toolbar craft-surface">
      <div class="toolbar-left">
        <el-checkbox v-model="selectAll" :indeterminate="isIndeterminate" @change="handleSelectAll">
          {{ $t('common.selectAll') }}
        </el-checkbox>
        <el-button v-if="selectedIds.size > 0" text type="danger" @click="handleBatchRemove">
          {{ $t('recentlyPlayed.removeSelected') }} ({{ selectedIds.size }})
        </el-button>
      </div>
      <el-button text @click="showEditDialog = true">
        <el-icon><Setting /></el-icon>
        {{ $t('playlist.editPlaylistInfo') }}
      </el-button>
    </div>

    <!-- 歌曲列表 -->
    <div v-if="songs.length > 0" ref="scrollContainer" class="songs-list">
      <div ref="sortableList" class="sortable-container">
        <div
          v-for="(song, index) in visibleSongs"
          :key="song.id"
          :data-id="song.id"
          class="list-item"
          :class="{
            active: playerStore.currentSong?.id === song.id,
            selected: selectedIds.has(song.id),
            'is-draggable': isEditMode,
            invalid: libraryStore.invalidMusicIds.has(song.id),
            missing: libraryStore.missingFileIds.has(song.id)
          }"
          @dblclick="handlePlay(index)"
        >
          <span v-if="isEditMode" class="col-drag">
            <el-icon class="drag-handle"><Menu /></el-icon>
          </span>

          <span class="col-index" dir="ltr">
            <el-checkbox
              v-if="isEditMode"
              :model-value="selectedIds.has(song.id)"
              @change="(checked: boolean) => handleSelect(song.id, checked)"
              @click.stop
            />
            <span class="index-num" v-show="!isEditMode || !selectedIds.has(song.id)">
              {{ index + 1 }}
            </span>
          </span>

          <div class="col-title">
            <div class="song-cover-small" @click.stop="handlePlay(index)">
              <img
                v-if="song.cover_path && song.cover_path.length > 5"
                :src="`local-image://${song.cover_path.replace(/\\\\/g, '/')}`"
                alt=""
              />
              <el-icon v-else><Headset /></el-icon>
              <span class="cover-play-hover">
                <el-icon><VideoPlay /></el-icon>
              </span>
            </div>
            <div class="song-info">
              <div class="song-name-wrapper">
                <span class="song-name truncate" dir="auto" v-tooltip="formatTrackTitle(song.title)">
                  {{ formatTrackTitle(song.title) }}
                </span>
                <el-tooltip
                  v-if="libraryStore.missingFileIds.has(song.id)"
                  :content="$t('localMusic.missingFileTooltip')"
                  placement="top"
                >
                  <el-icon class="missing-icon"><WarningFilled /></el-icon>
                </el-tooltip>
                <el-tooltip
                  v-else-if="libraryStore.invalidMusicIds.has(song.id)"
                  :content="$t('localMusic.invalidPathTooltip')"
                  placement="top"
                >
                  <el-icon class="invalid-icon"><WarningFilled /></el-icon>
                </el-tooltip>
              </div>
              <div class="song-artist truncate" dir="auto" v-tooltip="formatArtist(song.artist)">
                {{ formatArtist(song.artist) }}
              </div>
            </div>
          </div>

          <span class="col-duration" dir="ltr">{{ formatDuration(song.duration) }}</span>

          <div class="col-actions">
            <button
              type="button"
              class="action-pill-btn"
              :class="{ active: song.is_favorite }"
              @click.stop="handleToggleFavorite(song.id)"
            >
              <el-icon>
                <StarFilled v-if="song.is_favorite" />
                <Star v-else />
              </el-icon>
            </button>
            <el-dropdown trigger="click" @command="handleCommand($event, song, index)">
              <button type="button" class="action-pill-btn" @click.stop>
                <el-icon><MoreFilled /></el-icon>
              </button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="play">{{ $t('player.play') }}</el-dropdown-item>
                  <el-dropdown-item command="playNext">{{ $t('player.playNext') }}</el-dropdown-item>
                  <el-dropdown-item command="addToQueue">{{ $t('player.addToQueue') }}</el-dropdown-item>
                  <el-dropdown-item command="addToPlaylist">{{ $t('playlist.addToPlaylist') }}</el-dropdown-item>
                  <el-dropdown-item command="removeFromPlaylist" divided class="danger-item">
                    {{ $t('playlist.removeFromPlaylist') }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else class="empty-state">
      <div class="empty-orb">
        <el-icon class="empty-icon"><Tickets /></el-icon>
      </div>
      <p>{{ $t('playlist.emptySongs') }}</p>
      <p class="empty-hint">{{ $t('playlist.emptySongsHint') }}</p>
    </div>

    <!-- 编辑对话框 -->
    <el-dialog v-model="showEditDialog" :title="$t('playlist.editPlaylist')" width="440px" align-center append-to-body>
      <el-form :model="editForm" label-position="top">
        <el-form-item :label="$t('playlist.playlistName')">
          <el-input v-model="editForm.name" :placeholder="$t('playlist.playlistName')" />
        </el-form-item>
        <el-form-item :label="$t('playlist.playlistDesc')">
          <el-input
            v-model="editForm.description"
            type="textarea"
            :rows="3"
            :placeholder="$t('playlist.playlistDescPlaceholder')"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditDialog = false">{{ $t('common.cancel') }}</el-button>
        <el-button type="primary" @click="handleSaveEdit">{{ $t('common.save') }}</el-button>
      </template>
    </el-dialog>

    <!-- 导入歌曲对话框 -->
    <el-dialog
      v-model="showImportDialog"
      :title="$t('playlist.importSongs')"
      width="700px"
      align-center
      append-to-body
      :close-on-click-modal="false"
      class="import-dialog"
    >
      <div class="import-search">
        <el-input
          v-model="importSearchKeyword"
          :placeholder="$t('localMusic.searchPlaceholder')"
          :prefix-icon="Search"
          clearable
        />
        <div class="import-stats">
          <span>{{ $t('playlist.selectedCount', { count: importSelectedIds.size }) }}</span>
          <el-button
            v-if="filteredImportMusic.length > 0"
            text
            size="small"
            @click="handleImportSelectAll"
          >
            {{ isAllImportSelected ? $t('playlist.unselectAll') : $t('common.selectAll') }}
          </el-button>
        </div>
      </div>

      <div class="import-list">
        <div
          v-for="song in filteredImportMusic"
          :key="song.id"
          class="import-item"
          :class="{
            selected: importSelectedIds.has(song.id),
            disabled: existingSongIds.has(song.id)
          }"
          @click="handleToggleImportSelect(song)"
        >
          <el-checkbox
            :model-value="importSelectedIds.has(song.id)"
            :disabled="existingSongIds.has(song.id)"
            @click.stop
            @change="handleToggleImportSelect(song)"
          />
          <div class="import-song-cover">
            <img
              v-if="song.cover_path && song.cover_path.length > 5"
              :src="`local-image://${song.cover_path.replace(/\\\\/g, '/')}`"
              alt=""
              loading="lazy"
            />
            <el-icon v-else><Headset /></el-icon>
          </div>
          <div class="import-song-info">
            <div class="import-song-title truncate" dir="auto" v-tooltip="formatTrackTitle(song.title)">
              {{ formatTrackTitle(song.title) }}
            </div>
            <div class="import-song-artist truncate" dir="auto" v-tooltip="formatArtist(song.artist)">
              {{ formatArtist(song.artist) }}
            </div>
          </div>
          <span class="import-song-duration" dir="ltr">{{ formatDuration(song.duration) }}</span>
          <span v-if="existingSongIds.has(song.id)" class="import-existing-tag">
            {{ $t('playlist.alreadyAdded') }}
          </span>
        </div>

        <div v-if="filteredImportMusic.length === 0" class="import-empty">
          <el-icon><Tickets /></el-icon>
          <p>{{ importSearchKeyword ? $t('localMusic.noSearchResult') : $t('playlist.emptyLibrary') }}</p>
        </div>
      </div>

      <template #footer>
        <el-button @click="showImportDialog = false">{{ $t('common.cancel') }}</el-button>
        <el-button type="primary" :disabled="importSelectedIds.size === 0" @click="handleImportSongs">
          {{ $t('playlist.importBtn', { count: importSelectedIds.size }) }}
        </el-button>
      </template>
    </el-dialog>

    <AddToPlaylistDialog v-model="showAddToPlaylistDialog" :song="selectedSongForPlaylist" />
  </div>

  <!-- 加载中 -->
  <div v-else class="loading-state">
    <el-icon class="loading-icon"><Loading /></el-icon>
    <p>{{ $t('common.loading') }}</p>
  </div>
</template>

<script setup lang="ts">
import AddToPlaylistDialog from '@/components/Base/AddToPlaylistDialog.vue'
import { showConfirm } from '@/hooks/useConfirm'
import { useLibraryStore } from '@/store/library.store'
import { usePlayerStore } from '@/store/player.store'
import type { Music } from '@/types/music'
import type { Playlist } from '@/types/playlist'
import { formatArtist, formatDate, formatDuration, formatTrackTitle } from '@/utils/format'
import {
  Delete,
  Edit,
  Headset,
  Loading,
  Menu,
  MoreFilled,
  Plus,
  Search,
  Setting,
  Star,
  StarFilled,
  Tickets,
  VideoPlay,
  WarningFilled
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import Sortable from 'sortablejs'
import { computed, nextTick, onActivated, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'

defineOptions({
  name: 'PlaylistDetail'
})

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const playerStore = usePlayerStore()
const libraryStore = useLibraryStore()

const playlist = ref<Playlist | null>(null)
const songs = ref<Music[]>([])
const showEditDialog = ref(false)
const editForm = ref({ name: '', description: '' })

const showAddToPlaylistDialog = ref(false)
const selectedSongForPlaylist = ref<Music | null>(null)
const showImportDialog = ref(false)
const importSearchKeyword = ref('')
const importSelectedIds = ref<Set<number>>(new Set())

const selectedIds = ref<Set<number>>(new Set())
const selectAll = ref(false)
const isIndeterminate = computed(() => {
  return selectedIds.value.size > 0 && selectedIds.value.size < songs.value.length
})

const isEditMode = ref(false)
const toggleEditMode = () => {
  isEditMode.value = !isEditMode.value
  if (!isEditMode.value) {
    selectedIds.value = new Set()
    selectAll.value = false
  }
}

const scrollContainer = ref<HTMLElement | null>(null)
const savedScrollTop = ref(0)
const sortableList = ref<HTMLElement | null>(null)
let sortableInstance: Sortable | null = null

onBeforeRouteLeave((_to, _from, next) => {
  if (scrollContainer.value) {
    savedScrollTop.value = scrollContainer.value.scrollTop
  }
  next()
})

onActivated(() => {
  nextTick(() => {
    if (scrollContainer.value && savedScrollTop.value > 0) {
      scrollContainer.value.scrollTop = savedScrollTop.value
    }
  })
})

const initSortable = () => {
  if (!sortableList.value) return
  if (sortableInstance) {
    sortableInstance.destroy()
  }
  sortableInstance = Sortable.create(sortableList.value, {
    animation: 150,
    handle: '.drag-handle',
    ghostClass: 'drag-ghost',
    chosenClass: 'drag-chosen',
    dragClass: 'drag-item',
    disabled: !isEditMode.value,
    onEnd: handleDragEnd
  })
}

const destroySortable = () => {
  if (sortableInstance) {
    sortableInstance.destroy()
    sortableInstance = null
  }
}

watch(isEditMode, (newValue) => {
  if (sortableInstance) {
    sortableInstance.option('disabled', !newValue)
  }
})

watch(
  () => songs.value.length,
  () => {
    nextTick(() => {
      if (songs.value.length > 0 && sortableList.value) {
        initSortable()
      }
    })
  }
)

onBeforeUnmount(() => {
  destroySortable()
})

const firstSongCover = computed(() => {
  const firstSong = songs.value[0]
  if (firstSong && firstSong.cover_path && firstSong.cover_path.length > 5) {
    return firstSong.cover_path
  }
  return null
})

const loadPlaylist = async () => {
  const id = Number(route.params.id)
  if (!id) return

  playlist.value = (await window.electron.playlist.getById(id)) || null

  if (playlist.value) {
    songs.value = await window.electron.playlist.getMusic(id)
    editForm.value = {
      name: playlist.value.name,
      description: playlist.value.description || ''
    }
  }
}

const handlePlayAll = () => {
  if (songs.value.length > 0) {
    playerStore.setQueue(songs.value, 0)
  }
}

const handlePlay = (index: number) => {
  playerStore.setQueue(songs.value, index)
}

const handleDragEnd = async (evt: Sortable.SortableEvent) => {
  if (!playlist.value) return
  const { oldIndex, newIndex } = evt
  if (oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) return

  const movedItem = songs.value.splice(oldIndex, 1)[0]
  songs.value.splice(newIndex, 0, movedItem)

  const musicIds = songs.value.map((song) => song.id)
  await window.electron.playlist.updateOrder(playlist.value.id, musicIds)
  await libraryStore.refreshPlaylists()

  ElMessage.success(t('playlist.orderUpdated'))
}

const handleDelete = async () => {
  const confirmed = await showConfirm({
    message: t('playlist.confirmDelete', { name: playlist.value!.name }),
    type: 'warning'
  })
  if (!confirmed) return

  await libraryStore.deletePlaylist(playlist.value!.id)
  ElMessage.success(t('playlist.deleteSuccess'))
  router.push('/')
}

const handleRemoveSong = async (musicId: number) => {
  await window.electron.playlist.removeMusic(playlist.value!.id, musicId)
  songs.value = songs.value.filter((s) => s.id !== musicId)
  selectedIds.value.delete(musicId)
  await libraryStore.refreshPlaylists()
  ElMessage.success(t('playlist.removeSuccess'))
}

const handleToggleFavorite = async (id: number) => {
  await libraryStore.toggleFavorite(id)
  const index = songs.value.findIndex((s) => s.id === id)
  if (index !== -1) {
    songs.value[index] = {
      ...songs.value[index],
      is_favorite: songs.value[index].is_favorite === 1 ? 0 : 1
    }
  }
}

const handleCommand = async (command: string, song: Music, index: number) => {
  switch (command) {
    case 'play':
      handlePlay(index)
      break
    case 'playNext':
      playerStore.insertPlayNext(song)
      ElMessage.success(t('player.playNextSuccess'))
      break
    case 'addToQueue':
      playerStore.addToQueue(song)
      ElMessage.success(t('player.addedToQueue'))
      break
    case 'addToPlaylist':
      selectedSongForPlaylist.value = song
      showAddToPlaylistDialog.value = true
      break
    case 'removeFromPlaylist':
      await handleRemoveSong(song.id)
      break
  }
}

const handleSelectAll = (checked: boolean) => {
  selectedIds.value = checked ? new Set(songs.value.map((s) => s.id)) : new Set()
}

const handleSelect = (id: number, checked: boolean) => {
  if (checked) {
    selectedIds.value.add(id)
  } else {
    selectedIds.value.delete(id)
  }
  selectedIds.value = new Set(selectedIds.value)
}

const handleBatchRemove = async () => {
  if (selectedIds.value.size === 0 || !playlist.value) return

  const confirmed = await showConfirm({
    message: t('playlist.confirmRemoveSongs', { count: selectedIds.value.size }),
    type: 'warning'
  })
  if (!confirmed) return

  for (const musicId of selectedIds.value) {
    await window.electron.playlist.removeMusic(playlist.value.id, musicId)
  }

  songs.value = songs.value.filter((s) => !selectedIds.value.has(s.id))
  selectedIds.value = new Set()
  selectAll.value = false

  await libraryStore.refreshPlaylists()
  ElMessage.success(t('playlist.removedSelected'))
}

const handleSaveEdit = async () => {
  if (!editForm.value.name.trim()) {
    ElMessage.warning(t('playlist.nameRequired'))
    return
  }

  await window.electron.playlist.update(playlist.value!.id, {
    name: editForm.value.name.trim(),
    description: editForm.value.description.trim()
  })

  playlist.value!.name = editForm.value.name.trim()
  playlist.value!.description = editForm.value.description.trim()

  await libraryStore.refreshPlaylists()
  showEditDialog.value = false
  ElMessage.success(t('playlist.saveSuccess'))
}

const renderLimit = ref(10)
const visibleSongs = computed(() => songs.value.slice(0, renderLimit.value))

const startProgressiveRender = () => {
  setTimeout(() => {
    const total = songs.value.length
    const batchSize = 50
    const renderNextBatch = () => {
      if (renderLimit.value < total) {
        renderLimit.value = Math.min(renderLimit.value + batchSize, total)
        requestAnimationFrame(renderNextBatch)
      }
    }
    requestAnimationFrame(renderNextBatch)
  }, 600)
}

onMounted(async () => {
  await loadPlaylist()
  startProgressiveRender()
})

watch(
  () => route.params.id,
  async () => {
    renderLimit.value = 10
    await loadPlaylist()
    startProgressiveRender()
  }
)

const existingSongIds = computed(() => new Set(songs.value.map((s) => s.id)))

const filteredImportMusic = computed(() => {
  const keyword = importSearchKeyword.value.trim().toLowerCase()
  const allMusic = libraryStore.allMusic
  if (!keyword) return allMusic
  return allMusic.filter(
    (song) =>
      song.title.toLowerCase().includes(keyword) ||
      song.artist?.toLowerCase().includes(keyword) ||
      song.album?.toLowerCase().includes(keyword)
  )
})

const isAllImportSelected = computed(() => {
  const selectable = filteredImportMusic.value.filter((s) => !existingSongIds.value.has(s.id))
  if (selectable.length === 0) return false
  return selectable.every((s) => importSelectedIds.value.has(s.id))
})

const handleOpenImport = () => {
  importSearchKeyword.value = ''
  importSelectedIds.value = new Set()
  showImportDialog.value = true
}

const handleToggleImportSelect = (song: Music) => {
  if (existingSongIds.value.has(song.id)) return
  if (importSelectedIds.value.has(song.id)) {
    importSelectedIds.value.delete(song.id)
  } else {
    importSelectedIds.value.add(song.id)
  }
  importSelectedIds.value = new Set(importSelectedIds.value)
}

const handleImportSelectAll = () => {
  const selectable = filteredImportMusic.value.filter((s) => !existingSongIds.value.has(s.id))
  if (isAllImportSelected.value) {
    for (const song of selectable) {
      importSelectedIds.value.delete(song.id)
    }
  } else {
    for (const song of selectable) {
      importSelectedIds.value.add(song.id)
    }
  }
  importSelectedIds.value = new Set(importSelectedIds.value)
}

const handleImportSongs = async () => {
  if (importSelectedIds.value.size === 0 || !playlist.value) return
  const musicIds = Array.from(importSelectedIds.value)

  try {
    const addedCount = await window.electron.playlist.addMusicBatch(playlist.value.id, musicIds)
    songs.value = await window.electron.playlist.getMusic(playlist.value.id)
    await libraryStore.refreshPlaylists()

    showImportDialog.value = false
    ElMessage.success(t('playlist.importSuccess', { count: addedCount }))
  } catch (error) {
    console.error('导入失败:', error)
    ElMessage.error(t('playlist.importFailed'))
  }
}
</script>

<style lang="scss" scoped>
.playlist-detail-view {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.playlist-hero {
  position: relative;
  border-radius: var(--surface-radius-lg);
  margin-bottom: $spacing-xl;
  overflow: hidden;

  .hero-backdrop {
    position: absolute;
    inset: -30px;
    background-size: cover;
    background-position: center;
    filter: blur(36px) saturate(1.25) opacity(0.32);
    z-index: 0;
  }

  .hero-scrim {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      120deg,
      rgba(var(--primary-color-rgb), 0.14) 0%,
      rgba(var(--bg-secondary-rgb), 0.55) 100%
    );
    z-index: 0;
  }

  .hero-content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 28px;
    padding: 26px 30px;
  }
}

.cover-vinyl-bundle {
  position: relative;
  width: 204px;
  height: 168px;
  flex-shrink: 0;

  .vinyl-disc-peek {
    position: absolute;
    right: 0;
    top: 8px;
    width: 152px;
    height: 152px;
    border-radius: 50%;
    background: radial-gradient(circle, #24252f 0%, #0d0e14 68%, #040507 100%);
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.52);
    display: flex;
    align-items: center;
    justify-content: center;
    animation: vinyl-spin 16s linear infinite;
    animation-play-state: paused;

    &.spinning {
      animation-play-state: running;
    }

    .disc-ring {
      width: 68%;
      height: 68%;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.12);
    }

    .disc-center {
      position: absolute;
      width: 26%;
      height: 26%;
      border-radius: 50%;
      background: $gradient-primary;
    }
  }

  .playlist-cover {
    position: relative;
    z-index: 2;
    width: 168px;
    height: 168px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $gradient-primary;
    border-radius: 22px;
    color: #ffffff;
    font-size: 56px;
    overflow: hidden;
    box-shadow: 0 18px 40px -14px rgba(0, 0, 0, 0.6);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
}

.playlist-info {
  flex: 1;
  min-width: 240px;
  display: flex;
  flex-direction: column;
  justify-content: center;

  .playlist-name {
    font-size: clamp(1.5rem, 2.5vw, 2.1rem);
    font-weight: $font-weight-bold;
    margin-bottom: 8px;
  }

  .playlist-desc {
    color: $text-secondary;
    margin-bottom: 10px;
    font-size: $font-size-sm;
  }

  .playlist-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 18px;

    .meta-pill {
      padding: 3px 11px;
      border-radius: 9999px;
      background: rgba(var(--bg-secondary-rgb), 0.55);
      border: 1px solid var(--surface-border);
      font-size: 12px;
      color: $text-secondary;
    }
  }

  .playlist-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  margin-bottom: $spacing-md;
  padding: 10px 16px;
  border-radius: var(--surface-radius);

  .toolbar-left {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px $spacing-md;
  }
}

.songs-list {
  flex: 1;
  overflow-y: auto;
  padding-inline-end: 4px;
}

.list-item {
  display: flex;
  align-items: center;
  padding: 6px 16px;
  margin-bottom: var(--row-gap, 6px);
  border-radius: 14px;
  min-height: var(--row-height, 58px);
  border: 1px solid transparent;
  transition: background 0.18s ease, border-color 0.18s ease;
  content-visibility: auto;
  contain-intrinsic-size: 0 64px;

  &:hover {
    background: var(--surface-bg);
    border-color: var(--surface-border);

    .cover-play-hover {
      opacity: 1;
    }

    .col-actions .action-pill-btn {
      opacity: 1;
    }
  }

  &.active {
    background: $gradient-card;
    border-color: rgba(var(--primary-color-rgb), 0.35);

    .song-name {
      color: $primary-color;
      font-weight: $font-weight-semibold;
    }
  }

  &.selected {
    background: rgba(var(--primary-color-rgb), 0.12);
    border-color: rgba(var(--primary-color-rgb), 0.4);
  }

  &.is-draggable {
    cursor: move;
  }

  &.invalid {
    opacity: 0.7;
    border-inline-start: 3px solid #e6a23c;

    .invalid-icon {
      color: #e6a23c;
      font-size: 14px;
      margin-inline-start: 6px;
      flex-shrink: 0;
      animation: pulse-warning 2s infinite;
    }
  }

  &.missing {
    opacity: 0.5;
    border-inline-start: 3px solid #f56c6c;

    .song-name {
      text-decoration: line-through;
    }

    .missing-icon {
      color: #f56c6c;
      font-size: 14px;
      margin-inline-start: 6px;
      flex-shrink: 0;
      animation: pulse-warning 2s infinite;
    }
  }
}

@keyframes pulse-warning {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.col-drag {
  width: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .drag-handle {
    font-size: 18px;
    color: $text-muted;
    cursor: grab;

    &:hover {
      color: $primary-color;
    }
  }
}

.drag-ghost {
  opacity: 0.45;
  background: rgba(var(--primary-color-rgb), 0.14) !important;
}

.drag-chosen {
  background: var(--surface-bg) !important;
}

.col-index {
  width: 48px;
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  color: $text-muted;
  font-size: $font-size-xs;
  font-variant-numeric: tabular-nums;
}

.col-title {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding-inline-end: 12px;

  .song-cover-small {
    position: relative;
    width: var(--row-cover-size, 44px);
    height: var(--row-cover-size, 44px);
    border-radius: 12px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $gradient-card;
    color: $text-muted;
    flex-shrink: 0;
    cursor: pointer;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .cover-play-hover {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.52);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      opacity: 0;
      transition: opacity 0.16s ease;
    }
  }

  .song-info {
    min-width: 0;
    flex: 1;
  }

  .song-name-wrapper {
    display: flex;
    align-items: center;
    min-width: 0;
  }

  .song-name {
    font-size: $font-size-base;
    color: $text-primary;
    margin-bottom: 2px;
  }

  .song-artist {
    font-size: $font-size-xs;
    color: $text-muted;
  }
}

.col-duration {
  width: 5.5em;
  flex-shrink: 0;
  text-align: end;
  color: $text-muted;
  font-size: $font-size-xs;
  font-variant-numeric: tabular-nums;
}

.col-actions {
  width: 84px;
  flex-shrink: 0;
  display: flex;
  justify-content: flex-end;
  gap: 6px;

  .action-pill-btn {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    border: none;
    background: transparent;
    color: $text-muted;
    font-size: 16px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    opacity: 0;
    transition: all 0.18s ease;

    &.active {
      opacity: 1;
      color: #facc15;
    }

    &:hover {
      color: $text-primary;
      background: var(--bg-hover);
      opacity: 1;
    }
  }
}

:deep(.danger-item) {
  color: var(--el-color-danger) !important;
}

.empty-state,
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: $text-muted;
  gap: 12px;

  .empty-orb {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: $gradient-card;
    border: 1px solid var(--surface-border);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .empty-icon,
  .loading-icon {
    font-size: 38px;
    color: $primary-color;
  }

  .loading-icon {
    animation: vinyl-spin 1s linear infinite;
  }

  .empty-hint {
    font-size: $font-size-xs;
  }
}

// ==================== 导入歌曲对话框 ====================
.import-search {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $spacing-md;
  margin-bottom: $spacing-md;

  :deep(.el-input) {
    flex: 1 1 220px;
  }

  .import-stats {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    color: $text-muted;
    font-size: $font-size-sm;
    white-space: nowrap;
  }
}

.import-list {
  height: min(380px, 46vh);
  overflow-y: auto;
  border: 1px solid var(--surface-border);
  border-radius: 16px;
  background: var(--surface-bg);
  padding: 6px;
}

.import-item {
  display: flex;
  align-items: center;
  gap: $spacing-md;
  padding: 8px 12px;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.16s ease;

  &:hover:not(.disabled) {
    background: var(--bg-hover);
  }

  &.selected {
    background: rgba(var(--primary-color-rgb), 0.14);
  }

  &.disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .import-song-cover {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $gradient-card;
    color: $text-muted;
    flex-shrink: 0;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .import-song-info {
    flex: 1;
    min-width: 0;

    .import-song-title {
      font-size: $font-size-base;
      color: $text-primary;
      margin-bottom: 2px;
    }

    .import-song-artist {
      font-size: $font-size-xs;
      color: $text-muted;
    }
  }

  .import-song-duration {
    font-size: $font-size-xs;
    color: $text-muted;
    width: 4.5em;
    flex-shrink: 0;
    text-align: end;
    font-variant-numeric: tabular-nums;
  }

  .import-existing-tag {
    font-size: 11px;
    color: $text-muted;
    background: rgba(var(--bg-secondary-rgb), 0.6);
    padding: 2px 8px;
    border-radius: 9999px;
    flex-shrink: 0;
    white-space: nowrap;
  }
}

.import-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: $text-muted;
  gap: 10px;

  .el-icon {
    font-size: 42px;
  }
}
</style>
