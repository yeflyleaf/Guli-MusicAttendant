<template>
  <div
    class="home-view"
    :class="{
      'is-rtl': settingsStore.language === 'ar-SA',
      'is-light': settingsStore.theme === 'light',
    }"
  >
    <header class="top-bar">
      <div class="brand-group">
        <div class="brand-badge">
          <img
            :src="brandIconUrl"
            :alt="$t('settings.about.appName')"
            class="brand-logo-img"
            decoding="async"
            width="44"
            height="44"
          />
        </div>
        <div class="brand-copy">
          <h1 class="welcome-title gradient-text">{{ $t(greetingKey) }}</h1>
          <p class="brand-sub">{{ $t('settings.about.appName') }}</p>
        </div>
      </div>

      <div class="top-actions">
        <button
          type="button"
          class="icon-btn glass action-pill-btn"
          :title="$t('home.customizeTitle')"
          :aria-label="$t('home.customizeTitle')"
          @click="handleOpenCustomize"
        >
          <SlidersHorizontal :size="17" />
        </button>
        <button
          type="button"
          class="icon-btn glass action-pill-btn"
          :title="$t('settings.appearance.quickSwitchThemes')"
          :aria-label="$t('settings.appearance.quickSwitchThemes')"
          @click="handleQuickTheme"
        >
          <Sun v-if="settingsStore.theme === 'dark'" :size="17" />
          <Moon v-else :size="17" />
        </button>
        <button
          type="button"
          class="icon-btn glass action-pill-btn"
          :title="$t('settings.library.scanAll')"
          :aria-label="$t('settings.library.scanAll')"
          :disabled="libraryStore.isScanning"
          @click="handleScan"
        >
          <RefreshCw :size="17" :class="{ spinning: libraryStore.isScanning }" />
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

    <!-- Dynamic Ordered Home Modules -->
    <template v-for="modId in visibleModules" :key="modId">
      <!-- 1. Vinyl Turntable Hero / Random Jukebox -->
      <section
        v-if="modId === 'hero' && (playerStore.currentSong || libraryStore.musicCount > 0)"
        class="home-module"
      >
        <OrbitalHeroStage
          v-if="isOrbitalSpace"
          :current-song="playerStore.currentSong"
          :cover-url="heroCoverUrl"
          :is-playing="playerStore.isPlaying"
          :is-active="isHomeSurfaceActive && !sheets.homeCustomizeVisible"
          :has-previous="playerStore.hasPrevious"
          :has-next="playerStore.hasNext"
          :is-favorite="isCurrentFavorite"
          :music-count="libraryStore.musicCount"
          :is-light="settingsStore.theme === 'light'"
          :is-rtl="settingsStore.language === 'ar-SA'"
          @open-player="playerStore.openFullPlayer('artwork')"
          @toggle-play="handleHeroTogglePlay"
          @previous="handleHeroPrevious"
          @next="handleHeroNext"
          @toggle-favorite="handleHeroToggleFavorite"
          @shuffle-all="handleRandomJukebox"
        />

        <div
          v-else-if="playerStore.currentSong"
          class="hero-stage-card glass"
          @click="playerStore.openFullPlayer('artwork')"
        >
          <div
            v-if="heroCoverUrl"
            class="hero-ambient-blur"
            :style="{ backgroundImage: `url('${heroCoverUrl}')` }"
            aria-hidden="true"
          ></div>
          <div class="hero-stage-scrim" aria-hidden="true"></div>

          <div class="hero-vinyl-cluster">
            <div
              class="hero-peek-disc"
              :class="{
                spinning: playerStore.isPlaying && isHomeSurfaceActive && !isHomeMotionPaused,
                extended: playerStore.isPlaying,
              }"
              aria-hidden="true"
            >
              <div class="peek-disc-label">
                <img
                  v-if="heroCoverUrl"
                  :src="heroCoverUrl"
                  alt=""
                  decoding="async"
                  width="24"
                  height="24"
                />
              </div>
              <span class="peek-disc-hole"></span>
            </div>
            <div class="hero-sleeve">
              <img
                v-if="heroCoverUrl"
                :src="heroCoverUrl"
                :alt="playerStore.currentSong.title"
                decoding="async"
                width="62"
                height="62"
              />
              <Disc3 v-else :size="30" class="cover-fallback" />
            </div>
          </div>

          <div class="hero-info">
            <div class="hero-eyebrow">
              <span class="eyebrow-dot" :class="{ pulsing: playerStore.isPlaying }"></span>
              <span>{{ $t('player.nowPlaying') }}</span>
              <span v-if="playerStore.currentSong.format" class="hero-fmt">
                {{ playerStore.currentSong.format }}
              </span>
            </div>
            <div class="hero-song-title truncate">{{ playerStore.currentSong.title }}</div>
            <div class="hero-song-artist truncate">
              {{ formatArtist(playerStore.currentSong.artist, $t) }}
            </div>
          </div>

          <div class="hero-controls" @click.stop>
            <button
              type="button"
              class="hero-play-btn"
              :aria-label="playerStore.isPlaying ? $t('player.pause') : $t('player.play')"
              @click="handleHeroTogglePlay"
            >
              <Pause v-if="playerStore.isPlaying" :size="18" />
              <Play v-else :size="18" class="play-nudge" />
            </button>
            <button
              type="button"
              class="hero-next-btn"
              :disabled="!playerStore.hasNext"
              :aria-label="$t('player.next')"
              @click="handleHeroNext"
            >
              <SkipForward :size="16" />
            </button>
          </div>
        </div>

        <div v-else class="hero-jukebox glass" @click="handleRandomJukebox">
          <div class="jukebox-aura" aria-hidden="true"></div>
          <div class="jukebox-disc" :class="{ paused: !isHomeSurfaceActive || isHomeMotionPaused }">
            <Disc3 :size="34" />
          </div>
          <div class="jukebox-copy">
            <div class="jukebox-title">{{ $t('home.jukeboxTitle') }}</div>
            <div class="jukebox-sub">
              {{ $t('home.jukeboxSub', { count: libraryStore.musicCount }) }}
            </div>
          </div>
          <button
            type="button"
            class="btn btn-primary jukebox-cta"
            @click.stop="handleRandomJukebox"
          >
            <Shuffle :size="15" />
            {{ $t('home.jukeboxCta') }}
          </button>
        </div>
      </section>

      <!-- 2. Orbital Acoustic Constellation / Classic Bento Stats -->
      <OrbitalStatsConstellation
        v-else-if="modId === 'stats' && isOrbitalSpace"
        :music-count="libraryStore.musicCount"
        :favorite-count="libraryStore.favoriteCount"
        :recent-count="libraryStore.recentlyPlayed.length"
        :playlist-count="libraryStore.playlistCount"
        :collage-covers="libraryCollageCovers"
        :is-playing="playerStore.isPlaying"
        :is-active="isHomeSurfaceActive"
        :soft-pause="sheets.homeCustomizeVisible"
        :is-light="settingsStore.theme === 'light'"
        :is-rtl="settingsStore.language === 'ar-SA'"
        @navigate="router.push($event)"
        @quick-play="handleRandomJukebox"
      />

      <section v-else-if="modId === 'stats'" class="bento-stats">
        <button
          type="button"
          class="bento-primary glass"
          @click="router.push('/local-music')"
        >
          <div class="bento-primary-top">
            <span class="bento-icon-pill">
              <FileMusic :size="19" />
            </span>
            <div v-if="libraryCollageCovers.length > 0" class="mini-collage">
              <div
                v-for="(url, idx) in libraryCollageCovers"
                :key="idx"
                class="collage-disc"
                :style="{ '--idx': idx }"
              >
                <img :src="url" alt="" loading="lazy" decoding="async" width="26" height="26" />
              </div>
            </div>
          </div>

          <div class="bento-primary-bottom">
            <div>
              <div class="bento-val-lg">{{ libraryStore.musicCount }}</div>
              <div class="bento-label truncate">{{ $t('nav.localMusic') }}</div>
            </div>
            <span
              v-if="libraryStore.musicCount > 0"
              class="bento-quick-play"
              role="button"
              tabindex="0"
              :aria-label="$t('localMusic.playAll')"
              @click.stop="handleRandomJukebox"
              @keydown.enter.stop="handleRandomJukebox"
            >
              <Play :size="15" class="play-nudge" />
            </span>
          </div>
        </button>

        <div class="bento-stack">
          <button
            type="button"
            class="bento-chip fav-bento glass"
            @click="router.push('/favorites')"
          >
            <div class="chip-top">
              <Star :size="18" class="chip-icon accent" />
              <span class="chip-val">{{ libraryStore.favoriteCount }}</span>
            </div>
            <div class="chip-label truncate">{{ $t('nav.favorites') }}</div>
          </button>

          <div class="bento-twin">
            <button
              type="button"
              class="bento-mini recent-bento glass"
              @click="router.push('/recently-played')"
            >
              <Clock :size="17" class="chip-icon" />
              <div class="mini-val">{{ libraryStore.recentlyPlayed.length }}</div>
              <div class="mini-label truncate">{{ $t('nav.recentlyPlayed') }}</div>
            </button>

            <button
              type="button"
              class="bento-mini playlist-bento glass"
              @click="router.push('/playlists')"
            >
              <ListMusic :size="17" class="chip-icon" />
              <div class="mini-val">{{ libraryStore.playlistCount }}</div>
              <div class="mini-label truncate">{{ $t('nav.playlists') }}</div>
            </button>
          </div>
        </div>
      </section>

      <!-- 3. Recently Played: 3D Vinyl Cover-Flow / Classic Vinyl Rack -->
      <section
        v-else-if="modId === 'recent' && libraryStore.recentlyPlayed.length > 0"
        class="home-section"
      >
        <div class="section-header">
          <h2>{{ $t('home.recentlyPlayed') }}</h2>
          <router-link to="/recently-played" class="view-all">
            {{ $t('home.viewAll') }}
            <ChevronRight :size="15" />
          </router-link>
        </div>

        <VinylCoverFlow
          v-if="isOrbitalSpace"
          :songs="recentPreviewSongs"
          :current-song-id="playerStore.currentSong?.id ?? null"
          :is-playing="playerStore.isPlaying"
          :is-active="isHomeSurfaceActive && !sheets.homeCustomizeVisible"
          :favorite-ids="libraryStore.favoriteIds"
          :is-light="settingsStore.theme === 'light'"
          :is-rtl="settingsStore.language === 'ar-SA'"
          @play="playSong"
          @toggle-favorite="handleToggleFavorite"
          @more="handleRecentMore"
        />

        <div v-else class="vinyl-rack-scroll">
          <div
            v-for="{ song, coverUrl } in recentPreviewItems"
            :key="song.id"
            class="vinyl-rack-item"
            @click="playSong(song)"
          >
            <div class="rack-sleeve-wrap">
              <div
                class="rack-vinyl-peek"
                :class="{
                  spinning:
                    playerStore.currentSong?.id === song.id &&
                    playerStore.isPlaying &&
                    isHomeSurfaceActive &&
                    !isHomeMotionPaused,
                }"
                aria-hidden="true"
              ></div>
              <div class="rack-cover">
                <img
                  v-if="coverUrl"
                  :src="coverUrl"
                  :alt="song.title"
                  loading="lazy"
                  decoding="async"
                  width="112"
                  height="112"
                />
                <Music2 v-else :size="28" class="cover-fallback" />

                <button
                  type="button"
                  class="rack-fav-chip"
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
                  class="rack-more-btn"
                  :aria-label="$t('common.moreActions')"
                  @click.stop="openSongActions(song, { showHideFromLocal: false })"
                >
                  <MoreVertical :size="13" />
                </button>
                <span class="rack-play-dot">
                  <Play :size="12" class="play-nudge" />
                </span>
              </div>
            </div>
            <div class="rack-title truncate">{{ song.title }}</div>
            <div class="rack-sub truncate">{{ formatArtist(song.artist, $t) }}</div>
          </div>
        </div>
      </section>

      <!-- 4. Favorites: Two-Row Staggered Flowing Capsules -->
      <section
        v-else-if="modId === 'favorites' && libraryStore.favorites.length > 0"
        class="home-section"
      >
        <div class="section-header">
          <h2>{{ $t('home.myFavorites') }}</h2>
          <router-link to="/favorites" class="view-all">
            {{ $t('home.viewAll') }}
            <ChevronRight :size="15" />
          </router-link>
        </div>
        <div class="fav-capsule-rail" :class="{ 'is-orbital-wave': isOrbitalSpace }">
          <div
            v-for="{ song, coverUrl } in favoritePreviewItems"
            :key="song.id"
            class="fav-capsule glass"
            :class="{ active: playerStore.currentSong?.id === song.id }"
            @click="playSong(song)"
          >
            <div class="capsule-cover">
              <img
                v-if="coverUrl"
                :src="coverUrl"
                :alt="song.title"
                loading="lazy"
                decoding="async"
                width="44"
                height="44"
              />
              <Music2 v-else :size="18" class="cover-fallback" />
            </div>
            <div class="capsule-meta">
              <div class="capsule-title truncate">{{ song.title }}</div>
              <div class="capsule-artist truncate">{{ formatArtist(song.artist, $t) }}</div>
            </div>
            <button
              type="button"
              class="capsule-fav-btn"
              :aria-label="$t('favoriteMusic.removeFromFavorites')"
              @click.stop="handleToggleFavorite(song.id)"
            >
              <Star :size="14" fill="currentColor" />
            </button>
          </div>
        </div>
      </section>

      <!-- 5. Playlists: Layered Vinyl Crate -->
      <section
        v-else-if="modId === 'playlists' && libraryStore.playlists.length > 0"
        class="home-section"
      >
        <div class="section-header">
          <h2>{{ $t('home.myPlaylists') }}</h2>
          <router-link to="/playlists" class="view-all">
            {{ $t('home.viewAll') }}
            <ChevronRight :size="15" />
          </router-link>
        </div>
        <div class="vinyl-rack-scroll" :class="{ 'is-orbital-fan': isOrbitalSpace }">
          <div
            v-for="{ playlist: pl, coverUrl } in playlistPreviewItems"
            :key="pl.id"
            class="crate-item"
            @click="router.push(`/playlist/${pl.id}`)"
          >
            <div class="crate-stack">
              <div class="crate-back" aria-hidden="true"></div>
              <div class="crate-mid" aria-hidden="true"></div>
              <div class="crate-cover">
                <img
                  v-if="coverUrl"
                  :src="coverUrl"
                  :alt="pl.name"
                  loading="lazy"
                  decoding="async"
                  width="126"
                  height="126"
                />
                <ListMusic v-else :size="30" class="cover-fallback" />
                <button
                  type="button"
                  class="crate-play-btn"
                  :aria-label="$t('localMusic.playAll')"
                  @click.stop="handlePlayPlaylist(pl)"
                >
                  <Play :size="13" class="play-nudge" />
                </button>
                <span class="crate-count-pill">{{ pl.song_count }}</span>
              </div>
            </div>
            <div class="rack-title truncate">{{ pl.name }}</div>
            <div class="rack-sub truncate">
              {{ $t('playlist.songCount', { count: pl.song_count }) }}
            </div>
          </div>
        </div>
      </section>
    </template>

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
  Disc3,
  FileMusic,
  FolderSearch,
  ListMusic,
  Moon,
  MoreVertical,
  Music2,
  Pause,
  Play,
  RefreshCw,
  Shuffle,
  SkipForward,
  SlidersHorizontal,
  Star,
  Sun,
  Upload,
} from 'lucide-vue-next'
import { computed, onActivated, onDeactivated, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import EmptyState from '@/components/Base/EmptyState.vue'
import OrbitalHeroStage from '@/components/Home/OrbitalHeroStage.vue'
import OrbitalStatsConstellation from '@/components/Home/OrbitalStatsConstellation.vue'
import VinylCoverFlow from '@/components/Home/VinylCoverFlow.vue'
import { triggerLightHaptic, triggerMediumHaptic } from '@/composables/useHaptics'
import { useOverlaySheets } from '@/composables/useOverlaySheets'
import { usePlaybackGuard } from '@/composables/usePlaybackGuard'
import { isMainScrolling } from '@/composables/useScrollState'
import { showToast } from '@/composables/useToast'
import { isNativeAndroid, musicBridge } from '@/services/bridge'
import { resolveCoverUrl } from '@/services/media-url'
import { useLibraryStore } from '@/stores/library.store'
import { shuffleArray, usePlayerStore } from '@/stores/player.store'
import { useSettingsStore } from '@/stores/settings.store'
import type { Music } from '@/types/music'
import type { Playlist } from '@/types/playlist'
import { formatArtist } from '@/utils/format'

defineOptions({ name: 'HomeView' })

const router = useRouter()
const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const settingsStore = useSettingsStore()
const { sheets, openSongActions, openHomeCustomize } = useOverlaySheets()
const { confirmPlayIfInvalid } = usePlaybackGuard()
const { t } = useI18n()

const isNative = computed(() => isNativeAndroid())
const isOrbitalSpace = computed(() => settingsStore.homeSpaceStyle === 'orbital')
const isHomeActive = ref(true)
const isHomeSurfaceActive = computed(() => isHomeActive.value && !playerStore.showFullPlayer)
const isHomeMotionPaused = computed(() => isMainScrolling.value || sheets.homeCustomizeVisible)
onActivated(() => {
  isHomeActive.value = true
})
onDeactivated(() => {
  isHomeActive.value = false
})
const webFileInputRef = ref<HTMLInputElement | null>(null)
const brandIconUrl = `${import.meta.env.BASE_URL}app-icon.png`

const isCurrentFavorite = computed(() => {
  const song = playerStore.currentSong
  if (!song) return false
  return libraryStore.isLoaded ? libraryStore.favoriteIds.has(song.id) : playerStore.isFavorite
})

const greetingKey = computed(() => {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return 'home.greetingMorning'
  if (hour >= 12 && hour < 18) return 'home.greetingAfternoon'
  if (hour >= 18 && hour < 23) return 'home.greetingEvening'
  return 'home.greetingNight'
})

const visibleModules = computed(() => {
  const hidden = new Set(settingsStore.hiddenHomeModules)
  return settingsStore.homeModules.filter((id) => !hidden.has(id))
})

const heroCoverUrl = computed(() => resolveCoverUrl(playerStore.currentSong?.cover_path))

const recentPreviewSongs = computed(() => libraryStore.recentlyPlayed.slice(0, 12))
const recentPreviewItems = computed(() =>
  recentPreviewSongs.value.map((song) => ({
    song,
    coverUrl: resolveCoverUrl(song.cover_path),
  })),
)
const favoritePreviewItems = computed(() =>
  libraryStore.favorites.slice(0, 12).map((song) => ({
    song,
    coverUrl: resolveCoverUrl(song.cover_path),
  })),
)
const playlistPreviewItems = computed(() =>
  libraryStore.playlists.slice(0, 10).map((playlist) => ({
    playlist,
    coverUrl: resolveCoverUrl(playlist.first_cover),
  })),
)

const handleRecentMore = (song: Music) => {
  openSongActions(song, { showHideFromLocal: false })
}

const libraryCollageCovers = computed(() => {
  const urls: string[] = []
  for (const song of libraryStore.allMusic) {
    const url = resolveCoverUrl(song.cover_path)
    if (url && !urls.includes(url)) {
      urls.push(url)
      if (urls.length >= 3) break
    }
  }
  return urls
})

const scanPercent = computed(() => {
  const p = libraryStore.scanProgress
  if (!p || p.total <= 0) return 0
  return Math.min(100, Math.round((p.current / p.total) * 100))
})

const handleOpenCustomize = () => {
  void triggerLightHaptic()
  openHomeCustomize()
}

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

const handleHeroTogglePlay = () => {
  void triggerLightHaptic()
  void playerStore.togglePlay()
}

const handleHeroPrevious = () => {
  void triggerLightHaptic()
  void playerStore.previous()
}

const handleHeroNext = () => {
  void triggerLightHaptic()
  void playerStore.next()
}

const handleHeroToggleFavorite = () => {
  const song = playerStore.currentSong
  if (!song) return
  void handleToggleFavorite(song.id)
}

const handleRandomJukebox = async () => {
  if (libraryStore.allMusic.length === 0) return
  void triggerMediumHaptic()
  const shuffled = shuffleArray(libraryStore.allMusic)
  const first = shuffled[0]
  if (!first || !(await confirmPlayIfInvalid(first))) return
  await playerStore.setQueue(shuffled, 0)
}

const playSong = async (song: Music) => {
  void triggerLightHaptic()
  if (!(await confirmPlayIfInvalid(song))) return
  void playerStore.play(song)
}

const handlePlayPlaylist = async (pl: Playlist) => {
  void triggerLightHaptic()
  const { tracks } = await musicBridge.plugin.getPlaylistMusic({ playlistId: pl.id })
  if (tracks.length === 0) {
    showToast(t('playlist.emptyPlaylistPlayback'), 'info')
    return
  }
  await playerStore.setQueue(tracks, 0)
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

.home-view :where(.glass) {
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  background: var(--glass-sheen), var(--surface-elevated);
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.brand-group {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.brand-badge {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  overflow: hidden;
  background: #000;
  border: 1.5px solid rgba(var(--primary-color-rgb), 0.45);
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

.brand-copy {
  min-width: 0;
}

.welcome-title {
  font-size: $font-size-xl;
  font-weight: $font-weight-bold;
  line-height: 1.18;
}

.brand-sub {
  font-size: 11px;
  color: $text-secondary;
  margin-top: 1px;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.action-pill-btn {
  width: 36px;
  height: 36px;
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
  padding: 12px 16px;
  border-radius: 22px;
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

.onboarding-btns {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
}

/* ==================== Module 1: Vinyl Hero & Jukebox ==================== */
.home-module {
  contain: layout style;
}

.hero-stage-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 14px 14px 14px;
  border-radius: $radius-cover-hero;
  overflow: hidden;
  transition: transform var(--transition-spring);

  &:active {
    transform: scale(0.98);
  }
}

.hero-ambient-blur {
  position: absolute;
  inset: -16px;
  background-size: cover;
  background-position: center;
  filter: blur(18px) saturate(1.35);
  transform: translateZ(0);
  opacity: 0.36;
  pointer-events: none;
}

.hero-stage-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    115deg,
    rgba(var(--primary-color-rgb), 0.16) 0%,
    rgba(var(--accent-color-rgb), 0.1) 55%,
    transparent 100%
  );
  pointer-events: none;
}

.home-view.is-light {
  .hero-ambient-blur {
    opacity: 0.18;
  }

  .hero-stage-scrim {
    background: linear-gradient(
      115deg,
      rgba(255, 255, 255, 0.45) 0%,
      rgba(var(--primary-color-rgb), 0.1) 58%,
      rgba(255, 255, 255, 0.25) 100%
    );
  }
}

.hero-vinyl-cluster {
  position: relative;
  z-index: 1;
  width: 82px;
  height: 64px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.hero-sleeve {
  position: relative;
  z-index: 2;
  width: 62px;
  height: 62px;
  border-radius: $radius-cover;
  overflow: hidden;
  background: $gradient-card;
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.36);
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-muted;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.hero-peek-disc {
  position: absolute;
  inset-inline-start: 22px;
  z-index: 1;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--vinyl-disc-bg);
  border: 1.5px solid var(--vinyl-ring-border);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);

  &.extended {
    inset-inline-start: 26px;
  }

  &.spinning .peek-disc-label {
    animation: spin 10s linear infinite;
  }
}

.peek-disc-label {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--gradient-primary);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.peek-disc-hole {
  position: absolute;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--bg-primary);
  border: 1px solid rgba(255, 255, 255, 0.4);
}

.hero-info {
  position: relative;
  z-index: 1;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.hero-eyebrow {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 10.5px;
  color: $primary-color;
  font-weight: $font-weight-semibold;
}

.eyebrow-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: $primary-color;

  &.pulsing {
    box-shadow: 0 0 8px rgba(var(--primary-color-rgb), 0.85);
  }
}

.hero-fmt {
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--surface-subtle);
  color: $text-secondary;
  font-size: 9.5px;
}

.hero-song-title {
  font-size: $font-size-md;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

.hero-song-artist {
  font-size: $font-size-xs;
  color: $text-secondary;
}

.hero-controls {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.hero-play-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--gradient-primary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(var(--primary-color-rgb), 0.42);
  transition: transform var(--transition-spring);

  &:active {
    transform: scale(0.9);
  }
}

.hero-next-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--surface-subtle);
  color: $text-primary;
  display: flex;
  align-items: center;
  justify-content: center;

  &:disabled {
    opacity: 0.35;
  }
}

.play-nudge {
  transform: translateX(1px);
}

.hero-jukebox {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: $radius-cover-hero;
  overflow: hidden;
  transition: transform var(--transition-spring);

  &:active {
    transform: scale(0.98);
  }
}

.jukebox-aura {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at 16% 50%,
    rgba(var(--primary-color-rgb), 0.24),
    rgba(var(--accent-color-rgb), 0.1) 52%,
    transparent 82%
  );
  pointer-events: none;
}

.jukebox-disc {
  position: relative;
  z-index: 1;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--vinyl-disc-bg);
  border: 1.5px solid rgba(var(--primary-color-rgb), 0.45);
  color: $primary-color;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  animation: spin 16s linear infinite;

  &.paused {
    animation-play-state: paused;
  }
}

.jukebox-copy {
  position: relative;
  z-index: 1;
  flex: 1;
  min-width: 0;
}

.jukebox-title {
  font-size: $font-size-md;
  font-weight: $font-weight-bold;
}

.jukebox-sub {
  font-size: 11.5px;
  color: $text-secondary;
  margin-top: 2px;
}

.jukebox-cta {
  position: relative;
  z-index: 1;
  min-height: 36px;
  padding: 6px 14px;
  font-size: $font-size-xs;
  flex-shrink: 0;
}

/* ==================== Module 2: Asymmetric Bento Stats ==================== */
.bento-stats {
  display: grid;
  grid-template-columns: 1.12fr 1fr;
  gap: 10px;
  contain: layout style;
}

.bento-primary {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  padding: 14px;
  border-radius: $radius-bento-a;
  text-align: start;
  background:
    radial-gradient(circle at 85% 15%, rgba(var(--primary-color-rgb), 0.2), transparent 62%),
    var(--glass-sheen),
    var(--bg-card);
  transition: transform var(--transition-spring);

  &:active {
    transform: scale(0.97);
  }
}

.bento-primary-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.bento-icon-pill {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(var(--primary-color-rgb), 0.18);
  color: $primary-color;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mini-collage {
  display: flex;
  align-items: center;
}

.collage-disc {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  overflow: hidden;
  border: 1.5px solid var(--bg-primary);
  margin-inline-start: -9px;
  background: $gradient-card;

  &:first-child {
    margin-inline-start: 0;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.bento-primary-bottom {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
}

.bento-val-lg {
  font-size: 1.9rem;
  font-weight: $font-weight-bold;
  line-height: 1.05;
  color: $text-primary;
}

.bento-label {
  font-size: $font-size-xs;
  color: $text-secondary;
  margin-top: 3px;
}

.bento-quick-play {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--gradient-primary);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 14px rgba(var(--primary-color-rgb), 0.36);
  flex-shrink: 0;
}

.bento-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.bento-chip {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 6px;
  padding: 12px 14px;
  border-radius: $radius-bento-b;
  text-align: start;
  background:
    radial-gradient(circle at 90% 20%, rgba(var(--accent-color-rgb), 0.2), transparent 65%),
    var(--glass-sheen),
    var(--bg-card);
  transition: transform var(--transition-spring);

  &:active {
    transform: scale(0.96);
  }
}

.chip-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.chip-icon {
  color: $primary-color;

  &.accent {
    color: $accent-color;
  }
}

.chip-val {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

.chip-label {
  font-size: $font-size-xs;
  color: $text-secondary;
  width: 100%;
}

.bento-twin {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  flex: 1;
}

.bento-mini {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: 4px;
  padding: 10px 11px;
  text-align: start;
  transition: transform var(--transition-spring);

  &:active {
    transform: scale(0.95);
  }
}

.recent-bento {
  border-radius: 22px 14px 22px 14px;
}

.playlist-bento {
  border-radius: 14px 22px 14px 22px;
}

.mini-val {
  font-size: $font-size-md;
  font-weight: $font-weight-bold;
  color: $text-primary;
}

.mini-label {
  font-size: 11px;
  color: $text-secondary;
  width: 100%;
}

/* ==================== Shared Section Headers ==================== */
.home-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  contain: layout style;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;

  h2 {
    font-size: $font-size-md;
    font-weight: $font-weight-bold;
    letter-spacing: 0.01em;
  }
}

.view-all {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--surface-subtle);
  font-size: 11.5px;
  color: $primary-color;
  text-decoration: none;
  font-weight: $font-weight-medium;
}

.home-view.is-rtl .view-all svg {
  transform: scaleX(-1);
}

/* ==================== Module 3: Frameless Vinyl Rack ==================== */
.vinyl-rack-scroll {
  display: flex;
  gap: 14px;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  padding: 4px 2px 6px;
}

.vinyl-rack-item {
  width: 126px;
  flex-shrink: 0;
  scroll-snap-align: start;
  transition: transform var(--transition-spring);

  &:active {
    transform: scale(0.95);
  }
}

.rack-sleeve-wrap {
  position: relative;
  width: 126px;
  height: 114px;
  margin-bottom: 8px;
}

.rack-vinyl-peek {
  position: absolute;
  top: 7px;
  inset-inline-end: 0;
  width: 98px;
  height: 98px;
  border-radius: 50%;
  background: var(--vinyl-disc-bg);
  border: 1.5px solid var(--vinyl-ring-border);
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.38);

  &::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 18px;
    height: 18px;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background: var(--gradient-primary);
    opacity: 0.85;
  }

  &.spinning {
    animation: spin 10s linear infinite;
  }
}

.rack-cover {
  position: relative;
  z-index: 1;
  width: 112px;
  height: 112px;
  border-radius: $radius-cover;
  overflow: hidden;
  background: $gradient-card;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: $shadow-md;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .cover-fallback {
    color: $text-muted;
  }
}

.rack-fav-chip {
  position: absolute;
  top: 6px;
  inset-inline-start: 6px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(12, 14, 22, 0.72);
  color: rgba(255, 255, 255, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;

  &.active {
    color: $accent-color;
  }
}

.rack-more-btn {
  position: absolute;
  top: 6px;
  inset-inline-end: 6px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(12, 14, 22, 0.72);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rack-play-dot {
  position: absolute;
  inset-inline-end: 6px;
  bottom: 6px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--gradient-primary);
  color: #fff;
  box-shadow: 0 3px 10px rgba(var(--primary-color-rgb), 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.rack-title {
  font-size: $font-size-sm;
  font-weight: $font-weight-semibold;
}

.rack-sub {
  font-size: 11px;
  color: $text-secondary;
  margin-top: 2px;
}

/* ==================== Module 4: Staggered Two-Row Favorites Capsules ==================== */
.fav-capsule-rail {
  display: grid;
  grid-auto-flow: column;
  grid-template-rows: repeat(2, auto);
  grid-auto-columns: 236px;
  gap: 10px;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  padding: 2px 2px 6px;

  &.is-orbital-wave {
    padding-inline-start: 14px;
    row-gap: 12px;
    column-gap: 14px;

    .fav-capsule {
      overflow: visible;
      padding-inline-start: 0;
      border-radius: 26px 999px 999px 26px;

      &:nth-child(2n) {
        margin-inline-start: 26px;
      }

      .capsule-cover {
        width: 48px;
        height: 48px;
        margin-inline-start: -10px;
        border: 1.5px solid rgba(var(--primary-color-rgb), 0.34);
        box-shadow:
          0 6px 14px rgba(0, 0, 0, 0.28),
          0 0 12px rgba(var(--primary-color-rgb), 0.16);
      }
    }
  }
}

.fav-capsule {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 10px 6px 6px;
  border-radius: 999px;
  scroll-snap-align: start;
  transition:
    transform var(--transition-spring),
    border-color $transition-fast;

  &:active {
    transform: scale(0.96);
  }

  &.active {
    border-color: rgba(var(--primary-color-rgb), 0.5);

    .capsule-title {
      color: $primary-color;
    }
  }
}

.capsule-cover {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  overflow: hidden;
  background: $gradient-card;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: $text-muted;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.capsule-meta {
  flex: 1;
  min-width: 0;
}

.capsule-title {
  font-size: $font-size-sm;
  font-weight: $font-weight-semibold;
}

.capsule-artist {
  font-size: 11px;
  color: $text-secondary;
}

.capsule-fav-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $accent-color;
  flex-shrink: 0;
}

/* ==================== Module 5: Layered Vinyl Crate Playlists ==================== */
.crate-item {
  width: 132px;
  flex-shrink: 0;
  scroll-snap-align: start;
  transition: transform var(--transition-spring);

  &:active {
    transform: scale(0.95);
  }
}

.crate-stack {
  position: relative;
  width: 132px;
  height: 136px;
  padding-top: 10px;
  margin-bottom: 8px;
}

.crate-back,
.crate-mid {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  border-radius: $radius-cover;
  pointer-events: none;
}

.crate-back {
  top: 0;
  width: 102px;
  height: 102px;
  background: rgba(var(--primary-color-rgb), 0.16);
  border: 1px solid rgba(var(--primary-color-rgb), 0.2);
  transition: transform var(--transition-spring);
}

.crate-mid {
  top: 5px;
  width: 116px;
  height: 116px;
  background: rgba(var(--accent-color-rgb), 0.16);
  border: 1px solid rgba(255, 255, 255, 0.12);
  transition: transform var(--transition-spring);
}

.vinyl-rack-scroll.is-orbital-fan {
  padding-top: 8px;

  .crate-back {
    transform: translateX(-50%) rotate(-8deg) translateY(-2px);
  }

  .crate-mid {
    transform: translateX(-50%) rotate(6deg) translateY(-1px);
  }
}

.vinyl-rack-scroll.is-orbital-fan .crate-cover {
  border-radius: 46% 46% 20px 20px / 22% 22% 20px 20px;
}

.crate-cover {
  position: relative;
  z-index: 1;
  width: 126px;
  height: 126px;
  margin: 0 auto;
  border-radius: $radius-cover;
  overflow: hidden;
  background: $gradient-card;
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: $shadow-md;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .cover-fallback {
    color: $text-muted;
  }
}

.crate-play-btn {
  position: absolute;
  inset-inline-start: 8px;
  bottom: 8px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--gradient-primary);
  color: #fff;
  box-shadow: 0 3px 10px rgba(var(--primary-color-rgb), 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.crate-count-pill {
  position: absolute;
  inset-inline-end: 8px;
  bottom: 8px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(12, 14, 22, 0.76);
  color: #fff;
  font-size: 10.5px;
  font-weight: $font-weight-semibold;
}

.hidden-file-input {
  display: none;
}
</style>
