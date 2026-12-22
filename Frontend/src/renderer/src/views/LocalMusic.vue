<template>
  <div class="local-music-view">
    <!-- 顶部聚光灯页头 -->
    <div class="spotlight-header craft-surface">
      <div class="header-glow" aria-hidden="true"></div>
      <div class="header-left">
        <div class="header-badge">
          <el-icon><Headset /></el-icon>
        </div>
        <div>
          <div class="title-row">
            <h1 class="page-title">{{ $t('localMusic.title') }}</h1>
            <span class="count-pill">
              {{ libraryStore.musicCount }} {{ $t('common.songs') }}
            </span>
          </div>
        </div>
      </div>

      <div class="header-right">
        <SearchBar class="local-search" />

        <!-- 列表 / 黑胶网格切换器 -->
        <div class="view-mode-switch">
          <el-tooltip :content="$t('localMusic.viewList')" placement="bottom">
            <button
              type="button"
              class="mode-btn"
              :class="{ active: viewMode === 'list' }"
              @click="viewMode = 'list'"
            >
              <el-icon><List /></el-icon>
            </button>
          </el-tooltip>
          <el-tooltip :content="$t('localMusic.viewGrid')" placement="bottom">
            <button
              type="button"
              class="mode-btn"
              :class="{ active: viewMode === 'grid' }"
              @click="viewMode = 'grid'"
            >
              <el-icon><Grid /></el-icon>
            </button>
          </el-tooltip>
        </div>

        <el-button @click="handleRefresh" :loading="isRefreshing">
          <el-icon><Refresh /></el-icon>
          {{ $t('common.refresh') }}
        </el-button>
        <el-button @click="handleScanFolder">
          <el-icon><FolderAdd /></el-icon>
          {{ $t('settings.library.addFolder') }}
        </el-button>
        <el-button :type="isEditMode ? 'primary' : 'default'" @click="toggleEditMode">
          <el-icon><Edit /></el-icon>
          {{ isEditMode ? $t('common.done') : $t('common.edit') }}
        </el-button>
        <el-button type="primary" @click="handlePlayAll" :disabled="musicList.length === 0">
          <el-icon><VideoPlay /></el-icon>
          {{ $t('localMusic.playAll') }}
        </el-button>
      </div>
    </div>

    <!-- 编辑模式工具栏 -->
    <div v-if="isEditMode" class="toolbar craft-surface">
      <div class="toolbar-left">
        <el-checkbox v-model="selectAll" :indeterminate="isIndeterminate" @change="handleSelectAll">
          {{ $t('common.selectAll') }}
        </el-checkbox>
        <el-button v-if="selectedIds.size > 0" text type="danger" @click="handleDeleteSelected">
          {{ $t('localMusic.removeSelected') }} ({{ selectedIds.size }})
        </el-button>
      </div>
    </div>

    <!-- 歌曲列表 / 网格容器 -->
    <div class="music-list">
      <div class="list-content" ref="scrollContainer">
        <!-- 列表视图 -->
        <template v-if="viewMode === 'list'">
          <div class="list-header craft-surface">
            <span class="col-index">#</span>
            <span
              v-if="settingsStore.localMusicHeaders.includes('title')"
              class="col-title sortable"
              :class="{ active: sortBy === 'title' }"
              @click="handleSort('title')"
            >
              {{ $t('settings.appearance.headerTitle') }}
              <el-icon v-if="sortBy === 'title'" class="sort-icon">
                <ArrowUp v-if="sortOrder === 'ASC'" />
                <ArrowDown v-else />
              </el-icon>
            </span>
            <span
              v-if="settingsStore.localMusicHeaders.includes('artist')"
              class="col-artist sortable"
              :class="{ active: sortBy === 'artist' }"
              @click="handleSort('artist')"
            >
              {{ $t('settings.appearance.headerArtist') }}
              <el-icon v-if="sortBy === 'artist'" class="sort-icon">
                <ArrowUp v-if="sortOrder === 'ASC'" />
                <ArrowDown v-else />
              </el-icon>
            </span>
            <span v-if="settingsStore.localMusicHeaders.includes('album')" class="col-album">
              {{ $t('settings.appearance.headerAlbum') }}
            </span>
            <span
              v-if="settingsStore.localMusicHeaders.includes('duration')"
              class="col-duration sortable"
              :class="{ active: sortBy === 'duration' }"
              @click="handleSort('duration')"
            >
              {{ $t('settings.appearance.headerDuration') }}
              <el-icon v-if="sortBy === 'duration'" class="sort-icon">
                <ArrowUp v-if="sortOrder === 'ASC'" />
                <ArrowDown v-else />
              </el-icon>
            </span>
            <span
              v-if="settingsStore.localMusicHeaders.includes('created_at')"
              class="col-created sortable"
              :class="{ active: sortBy === 'created_at' }"
              @click="handleSort('created_at')"
            >
              {{ $t('settings.appearance.headerCreatedAt') }}
              <el-icon v-if="sortBy === 'created_at'" class="sort-icon">
                <ArrowUp v-if="sortOrder === 'ASC'" />
                <ArrowDown v-else />
              </el-icon>
            </span>
            <span class="col-actions"></span>
          </div>

          <div
            v-if="musicList.length > 0"
            ref="listSpacerRef"
            class="virtual-scroll-spacer"
            :style="{ height: `${listVirtual.totalHeight.value}px` }"
          >
            <div
              class="virtual-scroll-slice"
              :style="{ transform: `translateY(${listVirtual.offsetY.value}px)` }"
            >
              <div
                v-for="entry in listVirtual.visibleItems.value"
                :key="entry.item.id"
                class="list-item"
                :class="{
                  active: playerStore.currentSong?.id === entry.item.id,
                  selected: selectedIds.has(entry.item.id),
                  invalid: libraryStore.invalidMusicIds.has(entry.item.id),
                  missing: libraryStore.missingFileIds.has(entry.item.id)
                }"
                @dblclick="handlePlay(entry.item, entry.index)"
              >
                <span class="col-index" dir="ltr">
                  <el-checkbox
                    v-if="isEditMode"
                    :model-value="selectedIds.has(entry.item.id)"
                    @change="handleSelect(entry.item.id, $event as boolean)"
                    @click.stop
                  />
                  <span class="index-num" v-show="!isEditMode || !selectedIds.has(entry.item.id)">
                    <el-icon v-if="playerStore.currentSong?.id === entry.item.id && playerStore.isPlaying">
                      <MusicPlay />
                    </el-icon>
                    <span v-else>{{ entry.index + 1 }}</span>
                  </span>
                </span>

                <div class="col-title" v-if="settingsStore.localMusicHeaders.includes('title')">
                  <div class="song-cover-small" @click.stop="handlePlay(entry.item, entry.index)">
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
                  </div>
                </div>

                <span
                  v-if="settingsStore.localMusicHeaders.includes('artist')"
                  class="col-artist truncate"
                  dir="auto"
                  v-tooltip="formatArtist(entry.item.artist)"
                >
                  {{ formatArtist(entry.item.artist) }}
                </span>
                <span
                  v-if="settingsStore.localMusicHeaders.includes('album')"
                  class="col-album truncate"
                  dir="auto"
                  v-tooltip="formatAlbum(entry.item.album)"
                >
                  {{ formatAlbum(entry.item.album) }}
                </span>
                <span v-if="settingsStore.localMusicHeaders.includes('duration')" class="col-duration" dir="ltr">
                  {{ formatDuration(entry.item.duration) }}
                </span>
                <span v-if="settingsStore.localMusicHeaders.includes('created_at')" class="col-created">
                  {{ formatRelativeTime(entry.item.created_at) }}
                </span>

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
                    @click.stop="openActionMenu($event, entry.item)"
                  >
                    <el-icon><MoreFilled /></el-icon>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- 黑胶网格视图 -->
        <div
          v-else-if="musicList.length > 0"
          ref="gridSpacerRef"
          class="virtual-scroll-spacer"
          :style="{ height: `${gridVirtual.totalHeight.value}px` }"
        >
          <div
            class="virtual-scroll-slice vinyl-songs-grid"
            :style="{
              transform: `translateY(${gridVirtual.offsetY.value}px)`,
              gridTemplateColumns: `repeat(${gridVirtual.columns.value}, minmax(0, 1fr))`,
              gap: '16px'
            }"
          >
            <SongCard
              v-for="entry in gridVirtual.visibleItems.value"
              :key="entry.item.id"
              :song="entry.item"
              :selected="isEditMode && selectedIds.has(entry.item.id)"
              @play="handleCardClick(entry.item, entry.index)"
              @play-next="handleQuickPlayNext"
              @toggle-favorite="(s) => handleToggleFavorite(s.id)"
              @contextmenu="(e, s) => openActionMenu(e, s)"
            />
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="musicList.length === 0" class="empty-state">
          <el-icon class="empty-icon"><FolderOpened /></el-icon>
          <p>{{ libraryStore.searchKeyword ? $t('localMusic.noSearchResult') : $t('localMusic.noMusic') }}</p>
        </div>
      </div>
    </div>

    <!-- 单例共享行操作菜单 -->
    <SongActionMenu
      v-model="actionMenuVisible"
      :anchor-rect="actionMenuAnchor"
      :anchor-el="actionMenuAnchorEl"
      :items="actionMenuItems"
      @select="handleActionMenuSelect"
    />

    <!-- 添加到歌单对话框 -->
    <AddToPlaylistDialog v-model="showAddToPlaylistDialog" :song="selectedSongForPlaylist" />
  </div>
</template>

<script setup lang="ts">
import AddToPlaylistDialog from '@/components/Base/AddToPlaylistDialog.vue'
import SearchBar from '@/components/Base/SearchBar.vue'
import SongActionMenu, { type SongActionMenuItem } from '@/components/Base/SongActionMenu.vue'
import SongCard from '@/components/Base/SongCard.vue'
import { showConfirm } from '@/hooks/useConfirm'
import { useIpc } from '@/hooks/useIpc'
import { loadListPreferences, saveListPreferenceSection } from '@/hooks/useListPreferences'
import { useDensityRowHeight, useVirtualGrid, useVirtualList } from '@/hooks/useVirtualList'
import { useLibraryStore } from '@/store/library.store'
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import type { Music } from '@/types/music'
import { throttle } from '@/utils/debounce'
import { formatAlbum, formatArtist, formatDuration, formatRelativeTime, formatTrackTitle } from '@/utils/format'
import { getLocalImageUrl } from '@/utils/media-url'
import { sortMusicList, type MusicSortField, type SortOrder } from '@/utils/music-search'
import {
  ArrowDown,
  ArrowUp,
  Edit,
  FolderAdd,
  FolderOpened,
  Grid,
  Headset,
  List,
  MoreFilled,
  Refresh,
  Star,
  StarFilled,
  VideoPlay,
  WarningFilled
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { computed, h, nextTick, onActivated, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave } from 'vue-router'

defineOptions({
  name: 'LocalMusic'
})

const MusicPlay = {
  render() {
    return h('svg', {
      viewBox: '0 0 24 24',
      fill: 'currentColor',
      innerHTML:
        '<rect x="6" y="4" width="4" height="16"><animate attributeName="height" values="16;8;16" dur="0.6s" repeatCount="indefinite"/></rect><rect x="14" y="4" width="4" height="16"><animate attributeName="height" values="8;16;8" dur="0.6s" repeatCount="indefinite"/></rect>'
    })
  }
}

const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const settingsStore = useSettingsStore()
const { t, locale } = useI18n()
const { selectFolder, scanFolder, scanAllFolders, showInFolder } = useIpc()

const initialPrefs = loadListPreferences().localMusic
const viewMode = ref<'list' | 'grid'>(initialPrefs.viewMode)
const sortBy = ref<MusicSortField>(initialPrefs.sortBy)
const sortOrder = ref<SortOrder>(initialPrefs.sortOrder)

const scrollContainer = ref<HTMLElement | null>(null)
const listSpacerRef = ref<HTMLElement | null>(null)
const gridSpacerRef = ref<HTMLElement | null>(null)
const savedScrollTop = ref(0)
const rowHeight = useDensityRowHeight()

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
    listVirtual.syncViewport()
    gridVirtual.syncViewport()
  })
})

watch(viewMode, (nextMode) => {
  saveListPreferenceSection('localMusic', { viewMode: nextMode })
  nextTick(() => {
    listVirtual.resetScroll()
    gridVirtual.resetScroll()
  })
})

const handleSort = (field: MusicSortField) => {
  if (sortBy.value === field) {
    sortOrder.value = sortOrder.value === 'ASC' ? 'DESC' : 'ASC'
  } else {
    sortBy.value = field
    sortOrder.value = field === 'created_at' ? 'DESC' : 'ASC'
  }
  saveListPreferenceSection('localMusic', {
    sortBy: sortBy.value,
    sortOrder: sortOrder.value
  })
  listVirtual.resetScroll()
  gridVirtual.resetScroll()
}

const selectedIds = ref<Set<number>>(new Set())
const selectAll = ref(false)
const isEditMode = ref(false)

const toggleEditMode = () => {
  isEditMode.value = !isEditMode.value
  if (!isEditMode.value) {
    selectedIds.value = new Set()
    selectAll.value = false
  }
}

const showAddToPlaylistDialog = ref(false)
const selectedSongForPlaylist = ref<Music | null>(null)

const musicList = computed(() => {
  if (libraryStore.searchKeyword.trim() && sortBy.value === 'created_at' && sortOrder.value === 'DESC') {
    return libraryStore.displayMusic
  }
  return sortMusicList(libraryStore.displayMusic, sortBy.value, sortOrder.value, locale.value || 'zh-CN')
})

const isIndeterminate = computed(() => {
  return selectedIds.value.size > 0 && selectedIds.value.size < musicList.value.length
})

watch([selectedIds, () => musicList.value.length], ([sel, len]) => {
  selectAll.value = len > 0 && sel.size >= len
})

const isListEnabled = computed(() => viewMode.value === 'list')
const isGridEnabled = computed(() => viewMode.value === 'grid')

const listVirtual = useVirtualList<Music>({
  items: musicList,
  containerRef: scrollContainer,
  spacerRef: listSpacerRef,
  itemHeight: rowHeight,
  overscan: 10,
  enabled: isListEnabled
})

const gridVirtual = useVirtualGrid<Music>({
  items: musicList,
  containerRef: scrollContainer,
  spacerRef: gridSpacerRef,
  minColumnWidth: 176,
  gap: 16,
  extraCardHeight: 74,
  overscanRows: 3,
  enabled: isGridEnabled
})

watch(
  () => libraryStore.searchKeyword,
  () => {
    listVirtual.resetScroll()
    gridVirtual.resetScroll()
  }
)

// 单例操作菜单
const actionMenuVisible = ref(false)
const actionMenuAnchor = ref<DOMRect | null>(null)
const actionMenuAnchorEl = ref<HTMLElement | null>(null)
const actionMenuSong = ref<Music | null>(null)

const actionMenuItems = computed<SongActionMenuItem[]>(() => [
  { command: 'play', label: t('player.play') },
  { command: 'playNext', label: t('player.playNext') },
  { command: 'addToQueue', label: t('player.addToQueue') },
  { command: 'addToPlaylist', label: t('playlist.addToPlaylist') },
  { command: 'showInFolder', label: t('localMusic.showInFolder') },
  { command: 'delete', label: t('common.delete'), divided: true, danger: true }
])

const openActionMenu = (event: MouseEvent, song: Music) => {
  if (event.type === 'contextmenu') {
    actionMenuAnchorEl.value = null
    actionMenuAnchor.value = new DOMRect(event.clientX, event.clientY, 0, 0)
    actionMenuSong.value = song
    actionMenuVisible.value = true
    return
  }

  const target = event.currentTarget as HTMLElement | null
  if (actionMenuVisible.value && actionMenuSong.value?.id === song.id && actionMenuAnchorEl.value === target) {
    actionMenuVisible.value = false
    return
  }

  actionMenuAnchorEl.value = target
  actionMenuAnchor.value = target ? target.getBoundingClientRect() : null
  actionMenuSong.value = song
  actionMenuVisible.value = true
}

const handleActionMenuSelect = (command: string) => {
  if (actionMenuSong.value) {
    void handleCommand(command, actionMenuSong.value)
  }
}

const handleSelectAll = (checked: boolean) => {
  selectedIds.value = checked ? new Set(musicList.value.map((s) => s.id)) : new Set()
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

const isRefreshing = ref(false)
const handleRefresh = async () => {
  if (isRefreshing.value) return
  isRefreshing.value = true

  try {
    ElMessage.info(t('localMusic.refreshing'))
    await libraryStore.unhideAllFromLocal()
    await scanAllFolders()
    await libraryStore.refreshMusic()
    ElMessage.success(t('localMusic.refreshDone'))
  } catch (error) {
    console.error(error)
    ElMessage.error(t('localMusic.refreshFailed'))
  } finally {
    isRefreshing.value = false
  }
}

const handleScanFolder = async () => {
  const folder = await selectFolder()
  if (!folder) return

  await settingsStore.addMusicFolder(folder)
  ElMessage.info(t('settings.library.scanning'))
  const result = await scanFolder(folder)

  if (result) {
    ElMessage.success(t('settings.library.scanComplete', { count: result.added }))
    await libraryStore.refreshMusic()
  }
}

const handlePlayAll = () => {
  if (musicList.value.length > 0) {
    playerStore.setQueue(musicList.value, 0)
  }
}

const handlePlay = throttle((_song: Music, index: number) => {
  playerStore.setQueue(musicList.value, index)
}, 300)

const handleCardClick = (song: Music, index: number) => {
  if (isEditMode.value) {
    handleSelect(song.id, !selectedIds.value.has(song.id))
    return
  }
  handlePlay(song, index)
}

const handleQuickPlayNext = (song: Music) => {
  playerStore.insertPlayNext(song)
  ElMessage.success(t('player.playNextSuccess'))
}

const handleToggleFavorite = async (id: number) => {
  await libraryStore.toggleFavorite(id)
}

const handleDeleteSelected = async () => {
  const confirmed = await showConfirm({
    message: t('localMusic.confirmDelete', { count: selectedIds.value.size }),
    type: 'warning'
  })
  if (!confirmed) return

  await libraryStore.hideFromLocalBatch(Array.from(selectedIds.value))
  selectedIds.value = new Set()
  selectAll.value = false
  ElMessage.success(t('localMusic.removeSuccess'))
}

const handleCommand = async (command: string, song: Music) => {
  switch (command) {
    case 'play':
      playerStore.play(song)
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
    case 'showInFolder':
      showInFolder(song.file_path)
      break
    case 'delete': {
      const confirmed = await showConfirm({ message: t('localMusic.confirmDeleteSingle'), type: 'warning' })
      if (confirmed) {
        await libraryStore.hideFromLocal(song.id)
        ElMessage.success(t('localMusic.removeSuccess'))
      }
      break
    }
  }
}
</script>

<style lang="scss" scoped>
.local-music-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.spotlight-header {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: $spacing-md;
  margin-bottom: $spacing-lg;
  padding: 18px 22px;
  border-radius: var(--surface-radius-lg);
  overflow: hidden;
  flex-shrink: 0;

  .header-glow {
    position: absolute;
    left: -30px;
    top: -40px;
    width: 220px;
    height: 160px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(var(--primary-color-rgb), 0.25) 0%, transparent 72%);
    pointer-events: none;
  }

  .header-left {
    position: relative;
    display: flex;
    align-items: center;
    gap: 14px;
    min-width: 0;
  }

  .header-badge {
    width: 46px;
    height: 46px;
    border-radius: 16px;
    background: rgba(var(--primary-color-rgb), 0.16);
    color: $primary-color;
    font-size: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .title-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
  }

  .page-title {
    font-size: $font-size-xl;
    font-weight: $font-weight-bold;
  }

  .count-pill {
    padding: 3px 10px;
    border-radius: 9999px;
    background: rgba(var(--primary-color-rgb), 0.14);
    color: $primary-color;
    font-size: 12px;
    font-weight: $font-weight-semibold;
  }

  .header-right {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;

    .local-search {
      width: clamp(250px, 27vw, 340px);
      max-width: 100%;
    }
  }
}

.view-mode-switch {
  display: inline-flex;
  align-items: center;
  padding: 3px;
  border-radius: 9999px;
  background: rgba(var(--bg-secondary-rgb), 0.48);
  border: 1px solid var(--surface-border);
  gap: 2px;

  .mode-btn {
    width: 30px;
    height: 28px;
    border-radius: 9999px;
    border: none;
    background: transparent;
    color: $text-muted;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.18s ease;

    &:hover {
      color: $text-primary;
    }

    &.active {
      background: rgba(var(--primary-color-rgb), 0.2);
      color: $primary-color;
    }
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
}

.music-list {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.list-content {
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

.list-header {
  position: sticky;
  top: 0;
  will-change: transform;
  display: flex;
  align-items: center;
  padding: 10px 16px;
  margin-bottom: 6px;
  border-radius: 14px;
  font-size: $font-size-xs;
  font-weight: $font-weight-semibold;
  color: $text-muted;
  z-index: 10;
  flex-shrink: 0;

  > span {
    min-width: 0;
    white-space: nowrap;
  }

  .col-artist,
  .col-album {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .sortable {
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
    transition: color $transition-fast;
    user-select: none;

    &:hover {
      color: $text-primary;
    }

    &.active {
      color: $primary-color;
    }

    .sort-icon {
      font-size: $font-size-xs;
    }
  }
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
  transition:
    background 0.18s ease,
    border-color 0.18s ease,
    transform 0.18s ease;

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

  &.invalid {
    opacity: 0.7;
    border-inline-start: 3px solid #e6a23c;

    .song-name {
      color: $text-muted;
    }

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
      color: $text-muted;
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

.col-index {
  width: 52px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  color: $text-muted;
  font-size: $font-size-xs;
  font-variant-numeric: tabular-nums;
}

.col-title {
  flex: 3;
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
  }
}

.col-artist {
  flex: 2;
  min-width: 0;
  color: $text-secondary;
  font-size: $font-size-sm;
  padding-inline-end: 10px;
}

.col-album {
  flex: 2;
  min-width: 0;
  color: $text-muted;
  font-size: $font-size-sm;
  padding-inline-end: 10px;
}

.col-duration {
  width: 9.2em;
  flex-shrink: 0;
  padding: 0 6px;
  text-align: center;
  justify-content: center;
  color: $text-muted;
  font-size: $font-size-xs;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.col-created {
  width: 10.8em;
  flex-shrink: 0;
  padding: 0 6px;
  text-align: center;
  justify-content: center;
  color: $text-muted;
  font-size: $font-size-xs;
  white-space: nowrap;
}

.col-actions {
  width: 84px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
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

    &:hover {
      color: $text-primary;
      background: var(--bg-hover);
      opacity: 1;
    }

    &.active {
      opacity: 1;
      color: #facc15;
    }
  }
}

.vinyl-songs-grid {
  display: grid;
  padding: 4px 2px 16px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $spacing-xxl * 2;
  color: $text-muted;

  .empty-icon {
    font-size: 64px;
    margin-bottom: $spacing-md;
  }
}
</style>
