<template>
  <div class="home-view">
    <header class="top-bar">
      <div class="brand-group">
        <div class="brand-badge">
          <img
            :src="brandIconUrl"
            :alt="$t('settings.about.appName')"
            class="brand-logo-img"
          />
        </div>
        <div>
          <h1 class="welcome-title gradient-text">{{ $t('home.welcome') }}</h1>
          <p class="brand-sub">{{ $t('settings.about.appName') }}</p>
        </div>
      </div>

      <div class="top-actions">
        <button
          type="button"
          class="icon-btn glass"
          :title="$t('settings.appearance.quickSwitchThemes')"
          :aria-label="$t('settings.appearance.quickSwitchThemes')"
          @click="handleQuickTheme"
        >
          <Sun v-if="settingsStore.theme === 'dark'" :size="18" />
          <Moon v-else :size="18" />
        </button>
        <button
          type="button"
          class="icon-btn glass"
          :title="$t('settings.library.scanAll')"
          :aria-label="$t('settings.library.scanAll')"
          :disabled="libraryStore.isScanning"
          @click="handleScan"
        >
          <RefreshCw :size="18" :class="{ spinning: libraryStore.isScanning }" />
        </button>
      </div>
    </header>

    <div v-if="libraryStore.isScanning && libraryStore.scanProgress" class="scan-banner glass">
      <div class="scan-text truncate">
        {{
          $t('android.scanningProgress', {
            current: libraryStore.scanProgress.current,
            total: libraryStore.scanProgress.total,
            file: libraryStore.scanProgress.currentFile || '...',
          })
        }}
      </div>
      <div class="scan-bar">
        <div class="scan-bar-fill" :style="{ width: `${scanPercent}%` }"></div>
      </div>
    </div>

    <!-- 4-Card Stats Grid -->
    <section class="stats-grid">
      <button type="button" class="stat-card glass" @click="router.push('/local-music')">
        <FileMusic :size="22" class="stat-icon" />
        <div class="stat-val">{{ libraryStore.musicCount }}</div>
        <div class="stat-label truncate">{{ $t('nav.localMusic') }}</div>
      </button>

      <button type="button" class="stat-card glass" @click="router.push('/favorites')">
        <Star :size="22" class="stat-icon accent" />
        <div class="stat-val">{{ libraryStore.favoriteCount }}</div>
        <div class="stat-label truncate">{{ $t('nav.favorites') }}</div>
      </button>

      <button type="button" class="stat-card glass" @click="router.push('/recently-played')">
        <Clock :size="22" class="stat-icon" />
        <div class="stat-val">{{ libraryStore.recentlyPlayed.length }}</div>
        <div class="stat-label truncate">{{ $t('nav.recentlyPlayed') }}</div>
      </button>

      <button type="button" class="stat-card glass" @click="router.push('/playlists')">
        <ListMusic :size="22" class="stat-icon" />
        <div class="stat-val">{{ libraryStore.playlistCount }}</div>
        <div class="stat-label truncate">{{ $t('nav.playlists') }}</div>
      </button>
    </section>

    <!-- Empty Library Onboarding -->
    <section v-if="libraryStore.musicCount === 0" class="onboarding-wrap">
      <EmptyState
        icon="music"
        :title="$t('localMusic.noMusic')"
        :subtitle="$t('android.scanDeviceDesc')"
      >
        <template #action>
          <div class="onboarding-btns">
            <button
              type="button"
              class="btn btn-primary"
              :disabled="libraryStore.isScanning"
              @click="handleScan"
            >
              <FolderSearch :size="18" />
              {{ $t('android.scanDevice') }}
            </button>
            <button
              v-if="!isNative"
              type="button"
              class="btn"
              @click="triggerBrowserImport"
            >
              <Upload :size="17" />
              {{ $t('android.importWebFiles') }}
            </button>
          </div>
        </template>
      </EmptyState>
    </section>

    <!-- Recently Played Carousel -->
    <section v-if="libraryStore.recentlyPlayed.length > 0" class="home-section">
      <div class="section-header">
        <h2>{{ $t('home.recentlyPlayed') }}</h2>
        <router-link to="/recently-played" class="view-all">
          {{ $t('home.viewAll') }}
          <ChevronRight :size="16" />
        </router-link>
      </div>
      <div class="horizontal-scroll">
        <div
          v-for="song in libraryStore.recentlyPlayed.slice(0, 10)"
          :key="song.id"
          class="media-card glass"
          @click="playSong(song)"
        >
            <div class="card-cover">
              <img
                v-if="resolveCoverUrl(song.cover_path)"
                :src="resolveCoverUrl(song.cover_path) ?? ''"
                :alt="song.title"
                loading="lazy"
              />
              <Music2 v-else :size="30" class="cover-fallback" />
              <button
                type="button"
                class="fav-chip"
                :class="{ active: libraryStore.favoriteIds.has(song.id) }"
                :aria-label="
                  libraryStore.favoriteIds.has(song.id)
                    ? $t('favoriteMusic.removeFromFavorites')
                    : $t('favoriteMusic.addToFavorites')
                "
                @click.stop="handleToggleFavorite(song.id)"
              >
                <Star
                  :size="11"
                  :fill="libraryStore.favoriteIds.has(song.id) ? 'currentColor' : 'none'"
                />
              </button>
              <button
                type="button"
                class="card-more-btn"
                :aria-label="$t('common.moreActions')"
                @click.stop="openSongActions(song, { showHideFromLocal: false })"
              >
                <MoreVertical :size="14" />
              </button>
              <div class="play-badge">
                <Play :size="14" />
              </div>
            </div>
          <div class="card-title truncate">{{ song.title }}</div>
          <div class="card-sub truncate">{{ formatArtist(song.artist, $t) }}</div>
        </div>
      </div>
    </section>

    <!-- Favorites Carousel -->
    <section v-if="libraryStore.favorites.length > 0" class="home-section">
      <div class="section-header">
        <h2>{{ $t('home.myFavorites') }}</h2>
        <router-link to="/favorites" class="view-all">
          {{ $t('home.viewAll') }}
          <ChevronRight :size="16" />
        </router-link>
      </div>
      <div class="horizontal-scroll">
        <div
          v-for="song in libraryStore.favorites.slice(0, 10)"
          :key="song.id"
          class="media-card glass"
          @click="playSong(song)"
        >
            <div class="card-cover">
              <img
                v-if="resolveCoverUrl(song.cover_path)"
                :src="resolveCoverUrl(song.cover_path) ?? ''"
                :alt="song.title"
                loading="lazy"
              />
              <Music2 v-else :size="30" class="cover-fallback" />
              <button
                type="button"
                class="fav-chip"
                :class="{ active: libraryStore.favoriteIds.has(song.id) }"
                :aria-label="
                  libraryStore.favoriteIds.has(song.id)
                    ? $t('favoriteMusic.removeFromFavorites')
                    : $t('favoriteMusic.addToFavorites')
                "
                @click.stop="handleToggleFavorite(song.id)"
              >
                <Star
                  :size="11"
                  :fill="libraryStore.favoriteIds.has(song.id) ? 'currentColor' : 'none'"
                />
              </button>
              <button
                type="button"
                class="card-more-btn"
                :aria-label="$t('common.moreActions')"
                @click.stop="openSongActions(song, { showHideFromLocal: false })"
              >
                <MoreVertical :size="14" />
              </button>
              <div class="play-badge">
                <Play :size="14" />
              </div>
            </div>
          <div class="card-title truncate">{{ song.title }}</div>
          <div class="card-sub truncate">{{ formatArtist(song.artist, $t) }}</div>
        </div>
      </div>
    </section>

    <!-- Playlists Carousel -->
    <section v-if="libraryStore.playlists.length > 0" class="home-section">
      <div class="section-header">
        <h2>{{ $t('home.myPlaylists') }}</h2>
        <router-link to="/playlists" class="view-all">
          {{ $t('home.viewAll') }}
          <ChevronRight :size="16" />
        </router-link>
      </div>
      <div class="horizontal-scroll">
        <div
          v-for="pl in libraryStore.playlists.slice(0, 10)"
          :key="pl.id"
          class="media-card glass"
          @click="router.push(`/playlist/${pl.id}`)"
        >
          <div class="card-cover">
            <img
              v-if="resolveCoverUrl(pl.first_cover)"
              :src="resolveCoverUrl(pl.first_cover) ?? ''"
              :alt="pl.name"
              loading="lazy"
            />
            <ListMusic v-else :size="30" class="cover-fallback" />
          </div>
          <div class="card-title truncate">{{ pl.name }}</div>
          <div class="card-sub truncate">{{ $t('playlist.songCount', { count: pl.song_count }) }}</div>
        </div>
      </div>
    </section>

    <input
      ref="webFileInputRef"
      type="file"
      accept="audio/*,.lrc,.txt"
      multiple
      class="hidden-file-input"
      @change="onWebFilesSelected"
    />
  </div>
</template>

<script setup lang="ts">
import {
  ChevronRight,
  Clock,
  FileMusic,
  FolderSearch,
  ListMusic,
  Moon,
  MoreVertical,
  Music2,
  Play,
  RefreshCw,
  Star,
  Sun,
  Upload,
} from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import EmptyState from '@/components/Base/EmptyState.vue'
import { triggerLightHaptic } from '@/composables/useHaptics'
import { useOverlaySheets } from '@/composables/useOverlaySheets'
import { usePlaybackGuard } from '@/composables/usePlaybackGuard'
import { showToast } from '@/composables/useToast'
import { isNativeAndroid } from '@/services/bridge'
import { resolveCoverUrl } from '@/services/media-url'
import { useLibraryStore } from '@/stores/library.store'
import { usePlayerStore } from '@/stores/player.store'
import { useSettingsStore } from '@/stores/settings.store'
import type { Music } from '@/types/music'
import { formatArtist } from '@/utils/format'

defineOptions({ name: 'HomeView' })

const router = useRouter()
const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const settingsStore = useSettingsStore()
const { openSongActions } = useOverlaySheets()
const { confirmPlayIfInvalid } = usePlaybackGuard()
const { t } = useI18n()

const isNative = computed(() => isNativeAndroid())
const webFileInputRef = ref<HTMLInputElement | null>(null)
const brandIconUrl = `${import.meta.env.BASE_URL}app-icon.png`

const scanPercent = computed(() => {
  const p = libraryStore.scanProgress
  if (!p || p.total <= 0) return 0
  return Math.min(100, Math.round((p.current / p.total) * 100))
})

const handleQuickTheme = async () => {
  void triggerLightHaptic()
  await settingsStore.toggleTheme()
}

const handleScan = async () => {
  void triggerLightHaptic()
  if (!isNative.value) {
    triggerBrowserImport()
    return
  }
  const res = await libraryStore.scanDevice()
  if (!res) {
    showToast(t('android.permissionDeniedTip'), 'warning')
    return
  }
  if (res.added > 0) {
    showToast(t('settings.library.scanComplete', { count: res.added }), 'success')
  } else {
    showToast(t('android.scanEmpty'), 'info')
  }
}

const triggerBrowserImport = () => {
  webFileInputRef.value?.click()
}

const onWebFilesSelected = async (e: Event) => {
  const input = e.target as HTMLInputElement
  if (!input.files || input.files.length === 0) return
  const res = await libraryStore.importBrowserFiles(input.files)
  showToast(t('settings.library.scanComplete', { count: res.added }), 'success')
  input.value = ''
}

const playSong = async (song: Music) => {
  void triggerLightHaptic()
  if (!(await confirmPlayIfInvalid(song))) return
  void playerStore.play(song)
}

const handleToggleFavorite = async (musicId: number) => {
  void triggerLightHaptic()
  const nextFav = await libraryStore.toggleFavorite(musicId)
  if (nextFav !== null) {
    showToast(
      nextFav ? t('favoriteMusic.addedToFavorites') : t('favoriteMusic.removedFromFavorites'),
      'success',
    )
  } else {
    showToast(t('favoriteMusic.favoriteFailed'), 'error')
  }
}
</script>

<style lang="scss" scoped>
.home-view {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.brand-group {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.brand-badge {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  overflow: hidden;
  background: #000;
  border: 1px solid rgba(var(--primary-color-rgb), 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: $shadow-glow;
  flex-shrink: 0;
}

.brand-logo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.welcome-title {
  font-size: $font-size-xl;
  font-weight: $font-weight-bold;
  line-height: 1.2;
}

.brand-sub {
  font-size: $font-size-xs;
  color: $text-secondary;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.scan-banner {
  padding: 12px 14px;
  border-radius: $border-radius-md;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.scan-text {
  font-size: $font-size-xs;
  color: $text-secondary;
}

.scan-bar {
  height: 4px;
  border-radius: 999px;
  background: var(--surface-subtle);
  overflow: hidden;
}

.scan-bar-fill {
  height: 100%;
  background: $gradient-primary;
  transition: width 0.15s ease;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 14px;
  border-radius: $border-radius-lg;
  text-align: start;
  transition: transform $transition-fast;

  &:active {
    transform: scale(0.97);
  }
}

.stat-icon {
  color: $primary-color;
  margin-bottom: 2px;

  &.accent {
    color: $accent-color;
  }
}

.stat-val {
  font-size: $font-size-xl;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

.stat-label {
  font-size: $font-size-xs;
  color: $text-secondary;
  width: 100%;
}

.onboarding-btns {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
}

.home-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;

  h2 {
    font-size: $font-size-md;
    font-weight: $font-weight-semibold;
  }
}

.view-all {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: $font-size-xs;
  color: $primary-color;
  text-decoration: none;
}

:global(html[dir='rtl']) .view-all svg {
  transform: scaleX(-1);
}

.horizontal-scroll {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding-bottom: 4px;
}

.media-card {
  width: 132px;
  flex-shrink: 0;
  padding: 8px;
  border-radius: $border-radius-md;
  transition: transform $transition-fast;

  &:active {
    transform: scale(0.96);
  }
}

.card-cover {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 10px;
  overflow: hidden;
  background: $gradient-card;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .cover-fallback {
    color: $text-muted;
  }
}

.fav-chip {
  position: absolute;
  top: 6px;
  inset-inline-start: 6px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.56);
  color: rgba(255, 255, 255, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;

  &.active {
    color: $accent-color;
  }
}

.card-more-btn {
  position: absolute;
  top: 6px;
  inset-inline-end: 6px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.56);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.play-badge {
  position: absolute;
  inset-inline-end: 6px;
  bottom: 6px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.58);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-title {
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
}

.card-sub {
  font-size: 11px;
  color: $text-secondary;
  margin-top: 2px;
}

.hidden-file-input {
  display: none;
}
</style>
