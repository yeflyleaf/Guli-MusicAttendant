<template>
  <div class="recently-played-view">
    <!-- 叠放时光封面页头 -->
    <div class="collage-header craft-surface">
      <div class="header-ambient"></div>
      <div class="header-left">
        <div class="cover-collage">
          <div
            v-for="(cover, idx) in collageCovers"
            :key="idx"
            class="collage-card"
            :class="`stack-${idx}`"
          >
            <img v-if="cover" :src="`local-image://${cover.replace(/\\\\/g, '/')}`" alt="" />
            <div v-else class="collage-fallback">
              <el-icon><Clock /></el-icon>
            </div>
          </div>
        </div>

        <div>
          <h1 class="page-title">{{ $t('recentlyPlayed.title') }}</h1>
          <span class="count-pill">
            {{ $t('common.total') }} {{ displayedRecentlyPlayed.length }} / {{ libraryStore.recentlyPlayed.length }} {{ $t('common.songs') }}
          </span>
        </div>
      </div>

      <div class="header-right">
        <div class="local-search-box craft-surface">
          <el-icon class="search-icon"><Search /></el-icon>
          <input
            v-model="localSearchKeyword"
            type="text"
            class="search-input"
            :placeholder="$t('recentlyPlayed.searchPlaceholder')"
            @input="handleLocalSearch"
          />
          <el-icon v-if="localSearchKeyword" class="search-clear" @click="clearLocalSearch">
            <Close />
          </el-icon>
        </div>

        <el-button :type="isEditMode ? 'primary' : 'default'" @click="toggleEditMode">
          <el-icon><Edit /></el-icon>
          {{ isEditMode ? $t('common.done') : $t('common.edit') }}
        </el-button>
        <el-button v-if="displayedRecentlyPlayed.length > 0" @click="handleClearAll">
          <el-icon><Delete /></el-icon>
          {{ $t('recentlyPlayed.clearAll') }}
        </el-button>
        <el-button type="primary" @click="handlePlayAll" :disabled="displayedRecentlyPlayed.length === 0">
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
        <el-button v-if="selectedIds.size > 0" text type="danger" @click="handleBatchClear">
          {{ $t('recentlyPlayed.removeSelected') }} ({{ selectedIds.size }})
        </el-button>
      </div>
    </div>

    <!-- 歌曲列表 -->
    <div v-if="displayedRecentlyPlayed.length > 0" ref="scrollContainer" class="music-list">
      <div
        v-for="(song, index) in visibleRecentlyPlayed"
        :key="song.id"
        class="list-item"
        :class="{
          active: playerStore.currentSong?.id === song.id,
          selected: selectedIds.has(song.id),
          invalid: libraryStore.invalidMusicIds.has(song.id),
          missing: libraryStore.missingFileIds.has(song.id)
        }"
        @dblclick="handlePlay(index)"
      >
        <span class="col-index" dir="ltr">
          <el-checkbox
            v-if="isEditMode"
            :model-value="selectedIds.has(song.id)"
            @change="handleSelect(song.id, $event as boolean)"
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
              loading="lazy"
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

        <span class="col-time">{{ formatRelativeTime(song.last_played_at) }}</span>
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
          <el-dropdown trigger="click" @command="(cmd: string) => handleCommand(cmd, song)">
            <button type="button" class="action-pill-btn" @click.stop>
              <el-icon><MoreFilled /></el-icon>
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="play">{{ $t('player.play') }}</el-dropdown-item>
                <el-dropdown-item command="playNext">{{ $t('player.playNext') }}</el-dropdown-item>
                <el-dropdown-item command="addToQueue">{{ $t('player.addToQueue') }}</el-dropdown-item>
                <el-dropdown-item command="addToPlaylist">{{ $t('playlist.addToPlaylist') }}</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else class="empty-state">
      <div class="empty-orb">
        <el-icon class="empty-icon"><Clock /></el-icon>
      </div>
      <p>{{ localSearchKeyword ? $t('recentlyPlayed.noSearchResult') : $t('recentlyPlayed.noHistory') }}</p>
    </div>

    <AddToPlaylistDialog v-model="showAddToPlaylistDialog" :song="selectedSongForPlaylist" />

    <CustomConfirmDialog
      v-model="confirmDialogVisible"
      :title="confirmDialogTitle"
      :message="confirmDialogMessage"
      :type="confirmDialogType"
      @confirm="handleConfirmDialogConfirm"
      @cancel="handleConfirmDialogCancel"
    />
  </div>
</template>

<script setup lang="ts">
import AddToPlaylistDialog from '@/components/Base/AddToPlaylistDialog.vue'
import CustomConfirmDialog from '@/components/Base/CustomConfirmDialog.vue'
import { useLibraryStore } from '@/store/library.store'
import { usePlayerStore } from '@/store/player.store'
import type { Music } from '@/types/music'
import { formatArtist, formatDuration, formatRelativeTime, formatTrackTitle } from '@/utils/format'
import {
  Clock,
  Close,
  Delete,
  Edit,
  Headset,
  MoreFilled,
  Search,
  Star,
  StarFilled,
  VideoPlay,
  WarningFilled
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { computed, nextTick, onActivated, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave } from 'vue-router'

defineOptions({
  name: 'RecentlyPlayed'
})

const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const { t } = useI18n()

const localSearchKeyword = ref('')

const collageCovers = computed(() => {
  const covers = libraryStore.recentlyPlayed
    .map((s) => (s.cover_path && s.cover_path.length > 5 ? s.cover_path : null))
    .slice(0, 3)
  while (covers.length < 3) {
    covers.push(null)
  }
  return covers
})

const displayedRecentlyPlayed = computed(() => {
  const keyword = localSearchKeyword.value.trim().toLowerCase()
  if (!keyword) {
    return libraryStore.recentlyPlayed
  }
  return libraryStore.recentlyPlayed.filter(
    (song) =>
      song.title.toLowerCase().includes(keyword) ||
      song.artist?.toLowerCase().includes(keyword) ||
      song.album?.toLowerCase().includes(keyword)
  )
})

const handleLocalSearch = () => {}
const clearLocalSearch = () => {
  localSearchKeyword.value = ''
}

const isEditMode = ref(false)
const selectedIds = ref<Set<number>>(new Set())
const selectAll = ref(false)

const toggleEditMode = () => {
  isEditMode.value = !isEditMode.value
  if (!isEditMode.value) {
    selectedIds.value = new Set()
    selectAll.value = false
  }
}

const isIndeterminate = computed(() => {
  return selectedIds.value.size > 0 && selectedIds.value.size < displayedRecentlyPlayed.value.length
})

const handleSelectAll = (checked: boolean) => {
  selectedIds.value = checked ? new Set(displayedRecentlyPlayed.value.map((s) => s.id)) : new Set()
}

const handleSelect = (id: number, checked: boolean) => {
  if (checked) {
    selectedIds.value.add(id)
  } else {
    selectedIds.value.delete(id)
  }
  selectedIds.value = new Set(selectedIds.value)
}

const confirmDialogVisible = ref(false)
const confirmDialogTitle = ref('')
const confirmDialogMessage = ref('')
const confirmDialogType = ref<'warning' | 'info'>('warning')
let resolveConfirm: ((value: boolean) => void) | null = null

const showConfirm = (message: string, title: string, type: 'warning' | 'info' = 'warning'): Promise<boolean> => {
  confirmDialogMessage.value = message
  confirmDialogTitle.value = title
  confirmDialogType.value = type
  confirmDialogVisible.value = true
  return new Promise((resolve) => {
    resolveConfirm = resolve
  })
}

const handleConfirmDialogConfirm = () => {
  if (resolveConfirm) {
    resolveConfirm(true)
    resolveConfirm = null
  }
}

const handleConfirmDialogCancel = () => {
  if (resolveConfirm) {
    resolveConfirm(false)
    resolveConfirm = null
  }
}

const handleBatchClear = async () => {
  if (selectedIds.value.size === 0) return

  const count = selectedIds.value.size
  const confirm = await showConfirm(
    t('recentlyPlayed.confirmRemove', { count }),
    t('common.warning'),
    'warning'
  )

  if (confirm) {
    const success = await libraryStore.removeRecentlyPlayed(Array.from(selectedIds.value))
    if (success) {
      ElMessage.success(t('recentlyPlayed.removeSuccess', { count }))
      selectedIds.value = new Set()
      selectAll.value = false
      if (displayedRecentlyPlayed.value.length === 0) {
        isEditMode.value = false
      }
    } else {
      ElMessage.error(t('common.error'))
    }
  }
}

const handleClearAll = async () => {
  const confirm = await showConfirm(t('recentlyPlayed.confirmClearAll'), t('common.warning'), 'warning')

  if (confirm) {
    const success = await libraryStore.clearRecentlyPlayed()
    if (success) {
      ElMessage.success(t('recentlyPlayed.clearSuccess'))
      isEditMode.value = false
    } else {
      ElMessage.error(t('common.error'))
    }
  }
}

const showAddToPlaylistDialog = ref(false)
const selectedSongForPlaylist = ref<Music | null>(null)
const scrollContainer = ref<HTMLElement | null>(null)
const savedScrollTop = ref(0)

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

const renderLimit = ref(10)
const visibleRecentlyPlayed = computed(() => displayedRecentlyPlayed.value.slice(0, renderLimit.value))

onMounted(() => {
  setTimeout(() => {
    const total = displayedRecentlyPlayed.value.length
    const batchSize = 50
    const renderNextBatch = () => {
      if (renderLimit.value < total) {
        renderLimit.value = Math.min(renderLimit.value + batchSize, total)
        requestAnimationFrame(renderNextBatch)
      }
    }
    requestAnimationFrame(renderNextBatch)
  }, 600)
})

const handlePlayAll = () => {
  if (displayedRecentlyPlayed.value.length > 0) {
    playerStore.setQueue(displayedRecentlyPlayed.value, 0)
  }
}

const handlePlay = (index: number) => {
  playerStore.setQueue(displayedRecentlyPlayed.value, index)
}

const handleToggleFavorite = async (id: number) => {
  await libraryStore.toggleFavorite(id)
}

const handleCommand = (command: string, song: Music) => {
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
  }
}
</script>

<style lang="scss" scoped>
.recently-played-view {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.collage-header {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: $spacing-md;
  margin-bottom: $spacing-lg;
  padding: 20px 24px;
  border-radius: var(--surface-radius-lg);
  overflow: hidden;

  .header-ambient {
    position: absolute;
    inset: 0;
    background: linear-gradient(125deg, rgba(var(--primary-color-rgb), 0.16) 0%, transparent 60%);
    pointer-events: none;
  }

  .header-left {
    position: relative;
    display: flex;
    align-items: center;
    gap: 20px;
  }

  .header-right {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  .page-title {
    font-size: $font-size-xl;
    font-weight: $font-weight-bold;
    margin-bottom: 6px;
  }

  .count-pill {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 9999px;
    background: rgba(var(--primary-color-rgb), 0.14);
    color: $primary-color;
    font-size: 12px;
    font-weight: $font-weight-semibold;
  }
}

.cover-collage {
  position: relative;
  width: 76px;
  height: 76px;
  flex-shrink: 0;

  .collage-card {
    position: absolute;
    inset: 8px;
    border-radius: 14px;
    overflow: hidden;
    border: 1.5px solid rgba(255, 255, 255, 0.22);
    box-shadow: 0 8px 18px rgba(0, 0, 0, 0.35);
    background: $gradient-card;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .collage-fallback {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: $primary-color;
      font-size: 20px;
    }

    &.stack-2 {
      transform: translate(-8px, -2px) rotate(-10deg) scale(0.92);
      opacity: 0.72;
      z-index: 1;
    }

    &.stack-1 {
      transform: translate(8px, 2px) rotate(10deg) scale(0.95);
      opacity: 0.86;
      z-index: 2;
    }

    &.stack-0 {
      transform: rotate(0deg);
      z-index: 3;
    }
  }
}

.local-search-box {
  position: relative;
  display: flex;
  align-items: center;
  width: clamp(250px, 27vw, 340px);
  max-width: 100%;
  height: 36px;
  padding: 0 14px;
  border-radius: 9999px;

  .search-icon {
    color: $text-muted;
    margin-inline-end: 8px;
    flex-shrink: 0;
  }

  .search-input {
    flex: 1;
    min-width: 0;
    height: 100%;
    background: transparent;
    border: none;
    outline: none;
    color: $text-primary;
    font-size: $font-size-sm;

    &::placeholder {
      color: $text-muted;
    }
  }

  .search-clear {
    color: $text-muted;
    cursor: pointer;
    padding: 4px;
    border-radius: 50%;

    &:hover {
      color: $text-primary;
      background: var(--bg-hover);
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

  .toolbar-left {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px $spacing-md;
  }
}

.music-list {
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

.col-index {
  width: 52px;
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

.col-time {
  width: 10em;
  flex-shrink: 0;
  white-space: nowrap;
  text-align: end;
  padding-inline-end: 10px;
  color: $text-muted;
  font-size: $font-size-xs;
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
      color: #facc15;
    }

    &:hover {
      color: $text-primary;
      background: var(--bg-hover);
      opacity: 1;
    }
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: $text-muted;
  gap: 14px;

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

  .empty-icon {
    font-size: 36px;
    color: $primary-color;
  }
}
</style>
