<template>
  <div ref="rootRef" class="playlists-view">
    <!-- 聚光灯页面头部 -->
    <div class="spotlight-header craft-surface">
      <div class="header-ambient"></div>
      <div class="header-left">
        <div class="header-badge">
          <el-icon><Tickets /></el-icon>
        </div>
        <div>
          <h1 class="page-title gradient-text">{{ $t('playlist.title') }}</h1>
          <span class="count-pill">
            {{ $t('common.total') }} {{ displayedPlaylists.length }} / {{ libraryStore.playlists.length }} {{ $t('common.playlists') }}
          </span>
        </div>
      </div>

      <div class="header-right">
        <div class="local-search-box craft-surface">
          <el-icon class="search-icon"><Search /></el-icon>
          <input
            v-model="rawSearchInput"
            type="text"
            class="search-input"
            :placeholder="$t('playlist.searchPlaceholder')"
            @input="handleLocalSearch"
            @compositionstart="isComposing = true"
            @compositionend="handleCompositionEnd"
            @keydown.escape="clearLocalSearch"
          />
          <el-icon v-if="rawSearchInput" class="search-clear" @click="clearLocalSearch">
            <Close />
          </el-icon>
        </div>

        <el-button type="primary" @click="handleCreatePlaylist">
          <el-icon><Plus /></el-icon>
          {{ $t('playlist.createNew') }}
        </el-button>
      </div>
    </div>

    <!-- 虚拟化层叠唱片盒网格（沿用外层 .app-content 滚动，零外观变更） -->
    <div
      v-if="displayedPlaylists.length > 0"
      ref="gridSpacerRef"
      class="virtual-scroll-spacer"
      :style="{ height: `${playlistGrid.totalHeight.value}px` }"
    >
      <div
        class="virtual-scroll-slice playlist-grid"
        :class="{ fullscreen: isFullscreen }"
        :style="{
          transform: `translateY(${playlistGrid.offsetY.value}px)`,
          gridTemplateColumns: `repeat(${playlistGrid.columns.value}, minmax(0, 1fr))`,
          gap: `${gridGap}px`
        }"
      >
        <div
          v-for="entry in playlistGrid.visibleItems.value"
          :key="entry.item.id"
          class="playlist-crate"
          @click="$router.push(`/playlist/${entry.item.id}`)"
        >
          <div class="crate-stack-layer back-layer"></div>
          <div class="crate-stack-layer mid-layer"></div>

          <div class="crate-front craft-surface">
            <div class="playlist-cover">
              <img
                v-if="getLocalImageUrl(entry.item.first_cover)"
                :src="getLocalImageUrl(entry.item.first_cover)!"
                alt=""
                loading="lazy"
                decoding="async"
                class="cover-image"
              />
              <div v-else class="cover-placeholder">
                <el-icon><Tickets /></el-icon>
              </div>

              <div class="cover-overlay">
                <button
                  type="button"
                  class="crate-quick-play"
                  v-tooltip="$t('playlist.playAll')"
                  :aria-label="$t('playlist.playAll')"
                  @click.stop="handleQuickPlay(entry.item)"
                >
                  <el-icon><VideoPlay /></el-icon>
                </button>
              </div>

              <div class="song-count-badge">
                {{ entry.item.song_count }} {{ $t('common.songs') }}
              </div>
            </div>

            <div class="playlist-info">
              <div class="playlist-name truncate" dir="auto" v-tooltip="entry.item.name">{{ entry.item.name }}</div>
              <div v-if="entry.item.description" class="playlist-desc truncate" dir="auto">{{ entry.item.description }}</div>
              <div class="playlist-meta">
                <span class="meta-item">
                  <el-icon><Calendar /></el-icon>
                  {{ formatDate(entry.item.created_at) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else class="empty-state craft-surface">
      <div class="empty-orb">
        <el-icon class="empty-icon"><Tickets /></el-icon>
      </div>
      <h3>{{ localSearchKeyword ? $t('playlist.noSearchResult') : $t('playlist.noPlaylists') }}</h3>
      <el-button v-if="!localSearchKeyword" type="primary" size="large" @click="handleCreatePlaylist">
        <el-icon><Plus /></el-icon>
        {{ $t('playlist.createNew') }}
      </el-button>
    </div>

    <!-- 创建歌单对话框 -->
    <el-dialog v-model="showCreateDialog" :title="$t('playlist.createNew')" width="440px" align-center append-to-body :close-on-click-modal="false">
      <el-form :model="newPlaylist" label-position="top">
        <el-form-item :label="$t('playlist.playlistName')">
          <el-input v-model="newPlaylist.name" :placeholder="$t('playlist.playlistName')" maxlength="50" />
        </el-form-item>
        <el-form-item :label="$t('playlist.playlistDesc')">
          <el-input
            v-model="newPlaylist.description"
            type="textarea"
            :rows="2"
            :placeholder="$t('playlist.playlistDescPlaceholder')"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCreateDialog = false">{{ $t('common.cancel') }}</el-button>
        <el-button type="primary" @click="confirmCreatePlaylist">{{ $t('common.confirm') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { useVirtualGrid } from '@/hooks/useVirtualList'
import { useLibraryStore } from '@/store/library.store'
import { usePlayerStore } from '@/store/player.store'
import type { Playlist } from '@/types/playlist'
import { debounce } from '@/utils/debounce'
import { getLocalImageUrl } from '@/utils/media-url'
import { searchPlaylistList } from '@/utils/music-search'
import { Calendar, Close, Plus, Search, Tickets, VideoPlay } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { computed, nextTick, onActivated, onDeactivated, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave, useRouter } from 'vue-router'

defineOptions({
  name: 'Playlists'
})

const router = useRouter()
const { t } = useI18n()
const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()

const isFullscreen = ref(false)
const checkFullscreen = () => {
  const screenWidth = window.screen.availWidth
  const screenHeight = window.screen.availHeight
  isFullscreen.value = window.outerWidth >= screenWidth - 50 && window.outerHeight >= screenHeight - 50
}

const rootRef = ref<HTMLElement | null>(null)
const gridSpacerRef = ref<HTMLElement | null>(null)
const scrollContainer = ref<HTMLElement | null>(null)
const isViewActive = ref(true)
const savedScrollTop = ref(0)

const bindOuterScroller = () => {
  const scroller = rootRef.value?.closest('.app-content') as HTMLElement | null
  if (scroller && scrollContainer.value !== scroller) {
    scrollContainer.value = scroller
  }
}

onMounted(() => {
  checkFullscreen()
  bindOuterScroller()
  window.addEventListener('resize', checkFullscreen)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkFullscreen)
})

onBeforeRouteLeave((_to, _from, next) => {
  if (scrollContainer.value) {
    savedScrollTop.value = scrollContainer.value.scrollTop
  }
  next()
})

onActivated(() => {
  isViewActive.value = true
  nextTick(() => {
    bindOuterScroller()
    if (scrollContainer.value && savedScrollTop.value > 0) {
      scrollContainer.value.scrollTop = savedScrollTop.value
    }
    playlistGrid.syncViewport()
  })
})

onDeactivated(() => {
  isViewActive.value = false
})

const rawSearchInput = ref('')
const localSearchKeyword = ref('')
const isComposing = ref(false)

const applySearch = debounce((val: string) => {
  localSearchKeyword.value = val
}, 80)

const handleLocalSearch = () => {
  if (isComposing.value) return
  applySearch(rawSearchInput.value)
}

const handleCompositionEnd = () => {
  isComposing.value = false
  localSearchKeyword.value = rawSearchInput.value
}

const clearLocalSearch = () => {
  isComposing.value = false
  rawSearchInput.value = ''
  localSearchKeyword.value = ''
}

const displayedPlaylists = computed(() => {
  return searchPlaylistList(libraryStore.playlists, localSearchKeyword.value)
})

const minColumnWidth = computed(() => (isFullscreen.value ? 210 : 196))
const gridGap = computed(() => (isFullscreen.value ? 22 : 20))

const playlistGrid = useVirtualGrid<Playlist>({
  items: displayedPlaylists,
  containerRef: scrollContainer,
  spacerRef: gridSpacerRef,
  minColumnWidth,
  gap: gridGap,
  extraCardHeight: 96,
  overscanRows: 3,
  active: isViewActive
})

watch(localSearchKeyword, () => {
  playlistGrid.resetScroll()
})

const showCreateDialog = ref(false)
const newPlaylist = ref({ name: '', description: '' })

const handleCreatePlaylist = () => {
  newPlaylist.value = { name: '', description: '' }
  showCreateDialog.value = true
}

const confirmCreatePlaylist = async () => {
  if (!newPlaylist.value.name.trim()) {
    ElMessage.warning(t('playlist.nameRequired'))
    return
  }

  const id = await libraryStore.createPlaylist(
    newPlaylist.value.name.trim(),
    newPlaylist.value.description.trim()
  )

  if (id) {
    ElMessage.success(t('playlist.createSuccess'))
    showCreateDialog.value = false
    router.push(`/playlist/${id}`)
  } else {
    ElMessage.error(t('playlist.createFailed'))
  }
}

const handleQuickPlay = async (playlist: Playlist) => {
  try {
    const songs = await libraryStore.getPlaylistSongs(playlist.id)
    if (songs.length > 0) {
      playerStore.setQueue(songs, 0)
    } else {
      router.push(`/playlist/${playlist.id}`)
    }
  } catch {
    router.push(`/playlist/${playlist.id}`)
  }
}

const formatDate = (dateStr: string): string => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
</script>

<style lang="scss" scoped>
.playlists-view {
  min-height: 100%;
  padding-bottom: $spacing-xl;
}

.spotlight-header {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: $spacing-md;
  margin-bottom: $spacing-xl;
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
    gap: 16px;
    min-width: 0;
  }

  .header-badge {
    width: 48px;
    height: 48px;
    border-radius: 16px;
    background: rgba(var(--primary-color-rgb), 0.16);
    color: $primary-color;
    font-size: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .page-title {
    font-size: $font-size-xl;
    font-weight: $font-weight-bold;
    margin-bottom: 4px;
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

  .header-right {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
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

.playlist-grid {
  display: grid;
}

.playlist-crate {
  position: relative;
  padding-top: 10px;
  cursor: pointer;

  .crate-stack-layer {
    position: absolute;
    left: 10px;
    right: 10px;
    height: 24px;
    border-radius: 14px 14px 0 0;
    border: 1px solid var(--surface-border);
    transition: transform 0.28s ease;

    &.back-layer {
      top: 0;
      left: 18px;
      right: 18px;
      background: rgba(var(--primary-color-rgb), 0.14);
    }

    &.mid-layer {
      top: 5px;
      background: rgba(var(--accent-color-rgb), 0.12);
    }
  }

  .crate-front {
    position: relative;
    z-index: 2;
    border-radius: var(--surface-radius);
    overflow: hidden;
    transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease;
  }

  &:hover {
    .back-layer {
      transform: translateY(-4px);
    }

    .mid-layer {
      transform: translateY(-2px);
    }

    .crate-front {
      transform: translateY(-4px);
      box-shadow: var(--shadow-lg);
    }

    .cover-overlay {
      opacity: 1;
    }
  }
}

.playlist-cover {
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;

  .cover-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .cover-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $gradient-card;
    color: $text-muted;
    font-size: 44px;
  }

  .cover-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.42);
    opacity: 0;
    transition: opacity 0.22s ease;
  }

  .crate-quick-play {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    border: none;
    background: $gradient-primary;
    color: #ffffff;
    font-size: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: var(--shadow-glow);
    transition: transform 0.2s ease;

    &:hover {
      transform: scale(1.1);
    }
  }

  .song-count-badge {
    position: absolute;
    bottom: 8px;
    right: 8px;
    max-width: calc(100% - 16px);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding: 3px 9px;
    font-size: 11px;
    color: #ffffff;
    background: rgba(10, 12, 22, 0.68);
    border-radius: 9999px;
    backdrop-filter: blur(6px);
  }
}

.playlist-info {
  padding: 14px;
  min-height: 78px;
  box-sizing: border-box;

  .playlist-name {
    font-size: $font-size-md;
    font-weight: $font-weight-semibold;
    color: $text-primary;
    margin-bottom: 4px;
  }

  .playlist-desc {
    font-size: $font-size-xs;
    color: $text-secondary;
    margin-bottom: 6px;
  }

  .playlist-meta {
    display: flex;
    align-items: center;

    .meta-item {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      color: $text-muted;
    }
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 64px 32px;
  border-radius: var(--surface-radius-lg);
  text-align: center;
  gap: 14px;

  .empty-orb {
    width: 84px;
    height: 84px;
    border-radius: 50%;
    background: $gradient-card;
    border: 1px solid var(--surface-border);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .empty-icon {
    font-size: 40px;
    color: $primary-color;
  }

  h3 {
    font-size: $font-size-xl;
    font-weight: $font-weight-semibold;
  }
}
</style>
