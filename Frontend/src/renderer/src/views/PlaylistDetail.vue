<template>
  <div v-if="playlist" class="playlist-detail-view">
    <!-- 沉浸式歌单封面英雄横幅 -->
    <div class="playlist-hero craft-surface">
      <div
        v-if="firstSongCover"
        class="hero-backdrop"
        :style="{ backgroundImage: `url('${firstSongCover}')` }"
      ></div>
      <div class="hero-scrim"></div>

      <div class="hero-content">
        <div class="cover-vinyl-bundle">
          <div class="vinyl-disc-peek" :class="{ spinning: playerStore.isPlaying }">
            <span class="disc-ring"></span>
            <span class="disc-center"></span>
          </div>
          <div class="playlist-cover">
            <img v-if="firstSongCover" :src="firstSongCover" alt="" decoding="async" />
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
      <div
        class="virtual-scroll-spacer"
        :style="{ height: `${virtualList.totalHeight.value}px` }"
      >
        <div
          ref="sortableList"
          class="virtual-scroll-slice sortable-container"
          :style="{ transform: `translateY(${virtualList.offsetY.value}px)` }"
        >
          <div
            v-for="entry in virtualList.visibleItems.value"
            :key="entry.item.id"
            :data-id="entry.item.id"
            class="list-item"
            :class="{
              active: playerStore.currentSong?.id === entry.item.id,
              selected: selectedIds.has(entry.item.id),
              'is-draggable': isEditMode,
              invalid: libraryStore.invalidMusicIds.has(entry.item.id),
              missing: libraryStore.missingFileIds.has(entry.item.id)
            }"
            @dblclick="handlePlay(entry.index)"
          >
            <span v-if="isEditMode" class="col-drag">
              <el-icon class="drag-handle"><Menu /></el-icon>
            </span>

            <span class="col-index" dir="ltr">
              <el-checkbox
                v-if="isEditMode"
                :model-value="selectedIds.has(entry.item.id)"
                @change="(checked: boolean) => handleSelect(entry.item.id, checked)"
                @click.stop
              />
              <span class="index-num" v-show="!isEditMode || !selectedIds.has(entry.item.id)">
                {{ entry.index + 1 }}
              </span>
            </span>

            <div class="col-title">
              <div class="song-cover-small" @click.stop="handlePlay(entry.index)">
                <img
                  v-if="getLocalImageUrl(entry.item.cover_path)"
                  :src="getLocalImageUrl(entry.item.cover_path)!"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <el-icon v-else><Headset /></el-icon>
                <span class="cover-play-hover">
                  <el-icon><VideoPlay /></el-icon>
                </span>
              </div>
              <div class="song-info">
                <div class="song-name-wrapper">
                  <span class="song-name truncate" dir="auto" v-tooltip="formatTrackTitle(entry.item.title)">
                    {{ formatTrackTitle(entry.item.title) }}
                  </span>
                  <el-icon
                    v-if="libraryStore.missingFileIds.has(entry.item.id)"
                    class="missing-icon"
                    v-tooltip="$t('localMusic.missingFileTooltip')"
                  >
                    <WarningFilled />
                  </el-icon>
                  <el-icon
                    v-else-if="libraryStore.invalidMusicIds.has(entry.item.id)"
                    class="invalid-icon"
                    v-tooltip="$t('localMusic.invalidPathTooltip')"
                  >
                    <WarningFilled />
                  </el-icon>
                </div>
                <div class="song-artist truncate" dir="auto" v-tooltip="formatArtist(entry.item.artist)">
                  {{ formatArtist(entry.item.artist) }}
                </div>
              </div>
            </div>

            <span class="col-duration" dir="ltr">{{ formatDuration(entry.item.duration) }}</span>

            <div class="col-actions">
              <button
                type="button"
                class="action-pill-btn"
                :class="{ active: entry.item.is_favorite }"
                @click.stop="handleToggleFavorite(entry.item.id)"
              >
                <el-icon>
                  <StarFilled v-if="entry.item.is_favorite" />
                  <Star v-else />
                </el-icon>
              </button>
              <button
                type="button"
                class="action-pill-btn"
                @click.stop="openActionMenu($event, entry.item, entry.index)"
              >
                <el-icon><MoreFilled /></el-icon>
              </button>
            </div>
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

    <!-- 单例共享行操作菜单 -->
    <SongActionMenu
      v-model="actionMenuVisible"
      :anchor-rect="actionMenuAnchor"
      :anchor-el="actionMenuAnchorEl"
      :items="actionMenuItems"
      @select="handleActionMenuSelect"
    />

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
      @opened="importVirtual.syncViewport"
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

      <div ref="importListContainer" class="import-list">
        <div
          v-if="filteredImportMusic.length > 0"
          class="virtual-scroll-spacer"
          :style="{ height: `${importVirtual.totalHeight.value}px` }"
        >
          <div
            class="virtual-scroll-slice"
            :style="{ transform: `translateY(${importVirtual.offsetY.value}px)` }"
          >
            <div
              v-for="entry in importVirtual.visibleItems.value"
              :key="entry.item.id"
              class="import-item"
              :class="{
                selected: importSelectedIds.has(entry.item.id),
                disabled: existingSongIds.has(entry.item.id)
              }"
              @click="handleToggleImportSelect(entry.item)"
            >
              <el-checkbox
                :model-value="importSelectedIds.has(entry.item.id)"
                :disabled="existingSongIds.has(entry.item.id)"
                @click.stop
                @change="handleToggleImportSelect(entry.item)"
              />
              <div class="import-song-cover">
                <img
                  v-if="getLocalImageUrl(entry.item.cover_path)"
                  :src="getLocalImageUrl(entry.item.cover_path)!"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <el-icon v-else><Headset /></el-icon>
              </div>
              <div class="import-song-info">
                <div class="import-song-title truncate" dir="auto" v-tooltip="formatTrackTitle(entry.item.title)">
                  {{ formatTrackTitle(entry.item.title) }}
                </div>
                <div class="import-song-artist truncate" dir="auto" v-tooltip="formatArtist(entry.item.artist)">
                  {{ formatArtist(entry.item.artist) }}
                </div>
              </div>
              <span class="import-song-duration" dir="ltr">{{ formatDuration(entry.item.duration) }}</span>
              <span v-if="existingSongIds.has(entry.item.id)" class="import-existing-tag">
                {{ $t('playlist.alreadyAdded') }}
              </span>
            </div>
          </div>
        </div>

        <div v-else class="import-empty">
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
import SongActionMenu, { type SongActionMenuItem } from '@/components/Base/SongActionMenu.vue'
import { showConfirm } from '@/hooks/useConfirm'
import { useDensityRowHeight, useVirtualList } from '@/hooks/useVirtualList'
import { useLibraryStore } from '@/store/library.store'
import { usePlayerStore } from '@/store/player.store'
import type { Music } from '@/types/music'
import type { Playlist } from '@/types/playlist'
import { formatArtist, formatDate, formatDuration, formatTrackTitle } from '@/utils/format'
import { getLocalImageUrl } from '@/utils/media-url'
import { searchMusicList } from '@/utils/music-search'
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
import { computed, nextTick, onActivated, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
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
const songs = shallowRef<Music[]>([])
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

watch([selectedIds, () => songs.value.length], ([sel, len]) => {
  selectAll.value = len > 0 && sel.size >= len
})

const isEditMode = ref(false)
const toggleEditMode = () => {
  isEditMode.value = !isEditMode.value
  if (!isEditMode.value) {
    selectedIds.value = new Set()
    selectAll.value = false
  }
}

const canDragReorder = computed(() => isEditMode.value && songs.value.length > 1)

const scrollContainer = ref<HTMLElement | null>(null)
const savedScrollTop = ref(0)
const sortableList = ref<HTMLElement | null>(null)
const isDragging = ref(false)
let sortableInstance: Sortable | null = null
let dragSliceStart = 0

const rowHeight = useDensityRowHeight()
const virtualList = useVirtualList<Music>({
  items: songs,
  containerRef: scrollContainer,
  itemHeight: rowHeight,
  overscan: 12,
  frozen: isDragging
})

onBeforeRouteLeave((_to, _from, next) => {
  if (scrollContainer.value) {
    savedScrollTop.value = scrollContainer.value.scrollTop
  }
  next()
})

const syncPlaylistFromStore = async () => {
  const id = Number(route.params.id)
  if (!id || !playlist.value) return
  const latestMeta = libraryStore.playlists.find((p) => p.id === id)
  if (latestMeta) {
    playlist.value = { ...latestMeta }
  }
  const latestSongs = await libraryStore.getPlaylistSongs(id)
  if (latestSongs !== songs.value) {
    songs.value = latestSongs
    if (playlist.value) {
      playlist.value.song_count = latestSongs.length
    }
  }
}

onActivated(async () => {
  await syncPlaylistFromStore()
  nextTick(() => {
    if (scrollContainer.value && savedScrollTop.value > 0) {
      scrollContainer.value.scrollTop = savedScrollTop.value
    }
    virtualList.syncViewport()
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
    disabled: !canDragReorder.value,
    onStart: () => {
      isDragging.value = true
      dragSliceStart = virtualList.startIndex.value
    },
    onEnd: (evt) => {
      void handleDragEnd(evt)
    }
  })
}

const destroySortable = () => {
  if (sortableInstance) {
    sortableInstance.destroy()
    sortableInstance = null
  }
}

watch([sortableList, canDragReorder], ([el, enabled]) => {
  if (!el) {
    destroySortable()
    return
  }
  if (!sortableInstance) {
    initSortable()
  } else {
    sortableInstance.option('disabled', !enabled)
  }
})

onBeforeUnmount(() => {
  destroySortable()
})

const firstSongCover = computed(() => {
  const firstSong = songs.value[0]
  return firstSong ? getLocalImageUrl(firstSong.cover_path) : null
})

const loadPlaylist = async () => {
  const id = Number(route.params.id)
  if (!id) return

  const cachedMeta = libraryStore.playlists.find((p) => p.id === id)
  if (cachedMeta) {
    playlist.value = { ...cachedMeta }
    editForm.value = {
      name: cachedMeta.name,
      description: cachedMeta.description || ''
    }
  } else {
    playlist.value = (await window.electron.playlist.getById(id)) || null
    if (playlist.value) {
      editForm.value = {
        name: playlist.value.name,
        description: playlist.value.description || ''
      }
    }
  }

  if (playlist.value) {
    const loadedSongs = await libraryStore.getPlaylistSongs(id)
    songs.value = loadedSongs
    playlist.value.song_count = loadedSongs.length
  }
}

// 单例操作菜单
const actionMenuVisible = ref(false)
const actionMenuAnchor = ref<DOMRect | null>(null)
const actionMenuAnchorEl = ref<HTMLElement | null>(null)
const actionMenuSong = ref<Music | null>(null)
const actionMenuIndex = ref(-1)

const actionMenuItems = computed<SongActionMenuItem[]>(() => [
  { command: 'play', label: t('player.play') },
  { command: 'playNext', label: t('player.playNext') },
  { command: 'addToQueue', label: t('player.addToQueue') },
  { command: 'addToPlaylist', label: t('playlist.addToPlaylist') },
  {
    command: 'removeFromPlaylist',
    label: t('playlist.removeFromPlaylist'),
    divided: true,
    danger: true
  }
])

const openActionMenu = (event: MouseEvent, song: Music, index: number) => {
  const target = event.currentTarget as HTMLElement | null
  if (actionMenuVisible.value && actionMenuSong.value?.id === song.id && actionMenuAnchorEl.value === target) {
    actionMenuVisible.value = false
    return
  }
  actionMenuAnchorEl.value = target
  actionMenuAnchor.value = target ? target.getBoundingClientRect() : null
  actionMenuSong.value = song
  actionMenuIndex.value = index
  actionMenuVisible.value = true
}

const handleActionMenuSelect = (command: string) => {
  if (actionMenuSong.value) {
    void handleCommand(command, actionMenuSong.value, actionMenuIndex.value)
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
  const { oldIndex, newIndex, from, item } = evt
  const sliceStart = dragSliceStart

  // 先还原 SortableJS 对 DOM 的直接改动，再由 Vue 驱动虚拟切片更新，避免 keyed 节点错位
  if (from && item && oldIndex !== undefined && newIndex !== undefined && oldIndex !== newIndex) {
    if (item.parentNode === from) {
      from.removeChild(item)
    }
    const refNode = from.children[oldIndex] || null
    from.insertBefore(item, refNode)
  }

  try {
    if (!playlist.value || oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) {
      return
    }

    const realOld = sliceStart + oldIndex
    const realNew = sliceStart + newIndex
    if (
      realOld < 0 ||
      realNew < 0 ||
      realOld >= songs.value.length ||
      realNew >= songs.value.length
    ) {
      return
    }

    const nextSongs = songs.value.slice()
    const [movedItem] = nextSongs.splice(realOld, 1)
    if (!movedItem) return
    nextSongs.splice(realNew, 0, movedItem)
    songs.value = nextSongs
    libraryStore.setPlaylistSongsCache(playlist.value.id, nextSongs)

    const musicIds = nextSongs.map((song) => song.id)
    await window.electron.playlist.updateOrder(playlist.value.id, musicIds)
    await libraryStore.refreshPlaylists()

    ElMessage.success(t('playlist.orderUpdated'))
  } finally {
    isDragging.value = false
  }
}

const handleDelete = async () => {
  if (!playlist.value) return
  const confirmed = await showConfirm({
    message: t('playlist.confirmDelete', { name: playlist.value.name }),
    type: 'warning'
  })
  if (!confirmed) return

  await libraryStore.deletePlaylist(playlist.value.id)
  ElMessage.success(t('playlist.deleteSuccess'))
  router.push('/')
}

const handleRemoveSong = async (musicId: number) => {
  if (!playlist.value) return
  await window.electron.playlist.removeMusic(playlist.value.id, musicId)
  const nextSongs = songs.value.filter((s) => s.id !== musicId)
  songs.value = nextSongs
  playlist.value.song_count = nextSongs.length
  libraryStore.setPlaylistSongsCache(playlist.value.id, nextSongs)
  const nextSel = new Set(selectedIds.value)
  nextSel.delete(musicId)
  selectedIds.value = nextSel
  await libraryStore.refreshPlaylists()
  ElMessage.success(t('playlist.removeSuccess'))
}

const handleToggleFavorite = async (id: number) => {
  await libraryStore.toggleFavorite(id)
  // 若该歌曲未在 store cache 命中（极端情况下），确保当前列表同步更新
  const cached = playlist.value ? libraryStore.playlistSongsCache.get(playlist.value.id) : undefined
  if (cached && cached !== songs.value) {
    songs.value = cached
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
  const next = new Set(selectedIds.value)
  if (checked) {
    next.add(id)
  } else {
    next.delete(id)
  }
  selectedIds.value = next
}

const handleBatchRemove = async () => {
  if (selectedIds.value.size === 0 || !playlist.value) return

  const ids = Array.from(selectedIds.value)
  const confirmed = await showConfirm({
    message: t('playlist.confirmRemoveSongs', { count: ids.length }),
    type: 'warning'
  })
  if (!confirmed) return

  await window.electron.playlist.removeMusicBatch(playlist.value.id, ids)

  const idSet = new Set(ids)
  const nextSongs = songs.value.filter((s) => !idSet.has(s.id))
  songs.value = nextSongs
  playlist.value.song_count = nextSongs.length
  libraryStore.setPlaylistSongsCache(playlist.value.id, nextSongs)
  selectedIds.value = new Set()
  selectAll.value = false

  await libraryStore.refreshPlaylists()
  ElMessage.success(t('playlist.removedSelected'))
}

const handleSaveEdit = async () => {
  if (!playlist.value) return
  if (!editForm.value.name.trim()) {
    ElMessage.warning(t('playlist.nameRequired'))
    return
  }

  await window.electron.playlist.update(playlist.value.id, {
    name: editForm.value.name.trim(),
    description: editForm.value.description.trim()
  })

  playlist.value.name = editForm.value.name.trim()
  playlist.value.description = editForm.value.description.trim()

  await libraryStore.refreshPlaylists()
  showEditDialog.value = false
  ElMessage.success(t('playlist.saveSuccess'))
}

onMounted(async () => {
  await loadPlaylist()
  nextTick(virtualList.syncViewport)
})

watch(
  () => route.params.id,
  async () => {
    selectedIds.value = new Set()
    selectAll.value = false
    await loadPlaylist()
    nextTick(virtualList.resetScroll)
  }
)

// ==================== 虚拟化导入歌曲弹窗 ====================
const importListContainer = ref<HTMLElement | null>(null)
const existingSongIds = computed(() => new Set(songs.value.map((s) => s.id)))

const filteredImportMusic = computed(() => {
  return searchMusicList(libraryStore.allMusic, importSearchKeyword.value)
})

const importVirtual = useVirtualList<Music>({
  items: filteredImportMusic,
  containerRef: importListContainer,
  itemHeight: 58,
  overscan: 8,
  enabled: showImportDialog
})

watch(importSearchKeyword, () => {
  importVirtual.resetScroll()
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
  nextTick(() => {
    importVirtual.resetScroll()
  })
}

const handleToggleImportSelect = (song: Music) => {
  if (existingSongIds.value.has(song.id)) return
  const next = new Set(importSelectedIds.value)
  if (next.has(song.id)) {
    next.delete(song.id)
  } else {
    next.add(song.id)
  }
  importSelectedIds.value = next
}

const handleImportSelectAll = () => {
  const selectable = filteredImportMusic.value.filter((s) => !existingSongIds.value.has(s.id))
  const next = new Set(importSelectedIds.value)
  if (isAllImportSelected.value) {
    for (const song of selectable) {
      next.delete(song.id)
    }
  } else {
    for (const song of selectable) {
      next.add(song.id)
    }
  }
  importSelectedIds.value = next
}

const handleImportSongs = async () => {
  if (importSelectedIds.value.size === 0 || !playlist.value) return
  const musicIds = Array.from(importSelectedIds.value)

  try {
    const addedCount = await window.electron.playlist.addMusicBatch(playlist.value.id, musicIds)
    const updatedSongs = await libraryStore.getPlaylistSongs(playlist.value.id, true)
    songs.value = updatedSongs
    playlist.value.song_count = updatedSongs.length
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
  min-height: 0;
}

.playlist-hero {
  position: relative;
  border-radius: var(--surface-radius-lg);
  margin-bottom: $spacing-xl;
  overflow: hidden;
  flex-shrink: 0;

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
  flex-shrink: 0;

  .toolbar-left {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px $spacing-md;
  }
}

.songs-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding-inline-end: 4px;
}

.virtual-scroll-spacer {
  position: relative;
  width: 100%;
}

.virtual-scroll-slice {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  will-change: transform;
}

.list-item {
  display: flex;
  align-items: center;
  padding: 6px 16px;
  margin-bottom: var(--row-gap, 6px);
  border-radius: 14px;
  height: var(--row-height, 58px);
  box-sizing: border-box;
  border: 1px solid transparent;
  transition: background 0.18s ease, border-color 0.18s ease;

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
    width: var(--row-cover-size, 42px);
    height: var(--row-cover-size, 42px);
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
  overflow-x: hidden;
  border: 1px solid var(--surface-border);
  border-radius: 16px;
  background: var(--surface-bg);
  padding: 6px;
}

.import-item {
  display: flex;
  align-items: center;
  gap: $spacing-md;
  height: 54px;
  margin-bottom: 4px;
  padding: 6px 12px;
  box-sizing: border-box;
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
      line-height: 1.25;
      margin-bottom: 2px;
    }

    .import-song-artist {
      font-size: $font-size-xs;
      color: $text-muted;
      line-height: 1.2;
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
