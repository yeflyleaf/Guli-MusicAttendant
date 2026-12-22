<template>
  <div class="home-stage-root">
    <transition name="home-layout-morph" mode="out-in">
      <OrbitalHome
        v-if="settingsStore.isCreativeSpatialLayout"
        key="orbital-home"
        @open-customize="showCustomizeDialog = true"
      />

      <div v-else key="classic-home" class="home-view">
    <!-- 顶部诗意问候与快捷操作栏 -->
    <header class="home-editorial-header">
      <div class="greeting-block">
        <div class="greeting-eyebrow-row">
          <span class="greeting-status-badge" :class="{ live: isActivelyPlaying }" aria-hidden="true">
            <span class="badge-status-core"></span>
          </span>
          <span class="greeting-eyebrow">{{ $t('home.greetingSubtitle') }}</span>
          <span class="greeting-state-pill" :class="{ live: isActivelyPlaying }">
            {{ isActivelyPlaying ? $t('home.classicPlaying') : $t('home.classicStandby') }}
          </span>
        </div>
        <h1 class="greeting-title gradient-text">{{ greetingText }}</h1>
      </div>

      <div class="editorial-actions">
        <button
          v-if="libraryStore.allMusic.length > 0"
          type="button"
          class="action-pill spin-pill"
          @click="handleSpinRandom"
        >
          <el-icon><Refresh /></el-icon>
          <span>{{ $t('home.spinRandom') }}</span>
        </button>

        <button type="button" class="action-pill craft-surface" @click="showCustomizeDialog = true">
          <el-icon><Operation /></el-icon>
          <span>{{ $t('home.customize') }}</span>
        </button>
      </div>
    </header>

    <!-- 空音乐库引导 -->
    <section v-if="libraryStore.musicCount === 0" class="quick-start">
      <div class="empty-hero craft-surface">
        <div class="hero-emblem-idle" aria-hidden="true">
          <span class="idle-ring"></span>
          <el-icon><FolderAdd /></el-icon>
        </div>
        <h3>{{ $t('home.quickStartTitle') }}</h3>
        <p>{{ $t('home.quickStartDesc') }}</p>
        <el-button type="primary" size="large" @click="handleAddFolder">
          <el-icon><Plus /></el-icon>
          {{ $t('home.addMusicFolder') }}
        </el-button>
      </div>
    </section>

    <!-- 模块化自由编排区 -->
    <template v-for="modId in visibleModules" :key="modId">
      <!-- 1. 正在播放 / 黑胶点唱机 Hero 舞台 -->
      <section v-if="modId === 'hero' && libraryStore.musicCount > 0" class="section hero-section">
        <div class="hero-turntable-card craft-surface" :class="{ 'has-aside': !!playerStore.currentSong }">
          <div class="hero-glow-orb" aria-hidden="true"></div>

          <div class="hero-vinyl-stage" dir="ltr" @click="handleHeroDiscClick">
            <div class="hero-tonearm" :class="{ active: playerStore.isPlaying && !!playerStore.currentSong }"></div>
            <div class="hero-disc" :class="{ spinning: playerStore.isPlaying && !!playerStore.currentSong }">
              <div class="disc-grooves"></div>
              <div class="disc-center">
                <img
                  v-if="getLocalImageUrl(playerStore.currentSong?.cover_path)"
                  :src="getLocalImageUrl(playerStore.currentSong?.cover_path)!"
                  alt=""
                  decoding="async"
                />
                <div v-else class="disc-placeholder">
                  <el-icon><Headset /></el-icon>
                </div>
              </div>
            </div>
          </div>

          <div class="hero-copy">
            <span class="hero-badge">
              <span class="badge-pulse" :class="{ live: playerStore.isPlaying }"></span>
              {{ playerStore.currentSong ? $t('home.nowPlayingHero') : $t('home.idleHeroTitle') }}
            </span>

            <template v-if="playerStore.currentSong">
              <h2 class="hero-song-title truncate" dir="auto" v-tooltip="formatTrackTitle(playerStore.currentSong.title)">
                {{ formatTrackTitle(playerStore.currentSong.title) }}
              </h2>
              <p class="hero-song-sub truncate" dir="auto">
                {{ formatArtist(playerStore.currentSong.artist) }}
                <template v-if="playerStore.currentSong.album"> · {{ formatAlbum(playerStore.currentSong.album) }}</template>
              </p>

              <div class="hero-mini-progress">
                <div
                  :ref="setTrackRef"
                  class="mini-bar-hit"
                  :class="{ dragging: isScrubbing }"
                  dir="ltr"
                  role="slider"
                  tabindex="0"
                  :aria-label="$t('home.orbital.clickToSeek')"
                  :aria-valuemin="0"
                  :aria-valuemax="Math.round(playerStore.duration || 0)"
                  :aria-valuenow="Math.round(displayCurrentTime || 0)"
                  v-tooltip="$t('home.orbital.clickToSeek')"
                  @pointerdown="handlePointerDown"
                  @keydown="handleKeydown"
                >
                  <div class="mini-bar-track">
                    <div class="mini-bar-fill" :style="{ width: `${displayProgress}%` }">
                      <span class="mini-bar-thumb"></span>
                    </div>
                  </div>
                </div>
                <span class="mini-time" dir="ltr">
                  {{ formatDuration(displayCurrentTime) }} / {{ formatDuration(playerStore.duration) }}
                </span>
              </div>

              <div class="hero-controls">
                <button type="button" class="hero-play-cta" @click="playerStore.togglePlay">
                  <el-icon>
                    <VideoPause v-if="playerStore.isPlaying" />
                    <VideoPlay v-else />
                  </el-icon>
                  <span>{{ playerStore.isPlaying ? $t('player.pause') : $t('player.play') }}</span>
                </button>
                <button type="button" class="hero-ghost-btn" @click="playerStore.toggleLyrics">
                  <el-icon><LyricsStageIcon /></el-icon>
                  <span>{{ $t('nav.lyrics') }}</span>
                </button>
              </div>
            </template>

            <template v-else>
              <h2 class="hero-song-title">{{ $t('home.idleHeroTitle') }}</h2>
              <p class="hero-song-sub">{{ $t('home.idleHeroDesc') }}</p>
              <div class="hero-controls">
                <button type="button" class="hero-play-cta" @click="handleSpinRandom">
                  <el-icon><VideoPlay /></el-icon>
                  <span>{{ $t('home.spinRandom') }}</span>
                </button>
                <button type="button" class="hero-ghost-btn" @click="router.push('/local-music')">
                  <el-icon><Headset /></el-icon>
                  <span>{{ $t('nav.localMusic') }}</span>
                </button>
              </div>
            </template>
          </div>

          <ClassicHeroAside v-if="playerStore.currentSong" />
        </div>
      </section>

      <!-- 2. 错落非对称 Bento 数据看板 -->
      <section v-else-if="modId === 'stats'" class="section stats-section">
        <div class="bento-stats-grid">
          <div class="bento-stat-card primary-bento craft-surface" @click="router.push('/local-music')">
            <div class="bento-orb"></div>
            <div class="bento-icon-wrap">
              <el-icon><Headset /></el-icon>
            </div>
            <div class="bento-body">
              <span class="bento-value">{{ libraryStore.musicCount }}</span>
              <span class="bento-label">{{ $t('nav.localMusic') }} · {{ $t('common.songs') }}</span>
            </div>
            <el-icon class="bento-arrow"><ArrowRight /></el-icon>
          </div>

          <div class="bento-stat-card craft-surface" @click="router.push('/favorites')">
            <div class="bento-orb accent"></div>
            <div class="bento-icon-wrap accent">
              <el-icon><StarFilled /></el-icon>
            </div>
            <div class="bento-body">
              <span class="bento-value">{{ libraryStore.favoriteCount }}</span>
              <span class="bento-label">{{ $t('common.favorites') }}</span>
            </div>
            <el-icon class="bento-arrow"><ArrowRight /></el-icon>
          </div>

          <div class="bento-stat-card craft-surface" @click="router.push('/playlists')">
            <div class="bento-orb secondary"></div>
            <div class="bento-icon-wrap">
              <el-icon><Tickets /></el-icon>
            </div>
            <div class="bento-body">
              <span class="bento-value">{{ libraryStore.playlistCount }}</span>
              <span class="bento-label">{{ $t('common.playlists') }}</span>
            </div>
            <el-icon class="bento-arrow"><ArrowRight /></el-icon>
          </div>
        </div>
      </section>

      <!-- 3. 最近播放（黑胶唱片架） -->
      <section v-else-if="modId === 'recent' && libraryStore.recentlyPlayed.length > 0" class="section">
        <div class="section-header">
          <h2 class="section-title">{{ $t('home.recentlyPlayed') }}</h2>
          <router-link to="/recently-played" class="section-more">
            {{ $t('home.viewAll') }}
            <el-icon><ArrowRight /></el-icon>
          </router-link>
        </div>
        <div class="song-grid">
          <SongCard
            v-for="song in libraryStore.recentlyPlayed.slice(0, songDisplayCount)"
            :key="song.id"
            :song="song"
            @play="handlePlay"
            @play-next="handlePlayNext"
            @toggle-favorite="handleToggleFavorite"
          />
        </div>
      </section>

      <!-- 4. 我喜欢（紧凑胶囊轨道行） -->
      <section v-else-if="modId === 'favorites' && libraryStore.favorites.length > 0" class="section">
        <div class="section-header">
          <h2 class="section-title">{{ $t('home.myFavorites') }}</h2>
          <router-link to="/favorites" class="section-more">
            {{ $t('home.viewAll') }}
            <el-icon><ArrowRight /></el-icon>
          </router-link>
        </div>

        <div class="favorite-capsules-grid">
          <div
            v-for="song in libraryStore.favorites.slice(0, favoriteCapsuleCount)"
            :key="song.id"
            class="favorite-capsule craft-surface"
            :class="{ playing: playerStore.currentSong?.id === song.id }"
            @click="handlePlay(song)"
          >
            <div class="capsule-cover">
              <img
                v-if="getLocalImageUrl(song.cover_path)"
                :src="getLocalImageUrl(song.cover_path)!"
                alt=""
                loading="lazy"
                decoding="async"
              />
              <div v-else class="capsule-placeholder">
                <el-icon><Headset /></el-icon>
              </div>
              <span class="capsule-play-dot">
                <el-icon><VideoPlay /></el-icon>
              </span>
            </div>

            <div class="capsule-info">
              <div class="capsule-title truncate" dir="auto" v-tooltip="formatTrackTitle(song.title)">
                {{ formatTrackTitle(song.title) }}
              </div>
              <div class="capsule-artist truncate" dir="auto" v-tooltip="formatArtist(song.artist)">
                {{ formatArtist(song.artist) }} · {{ formatDuration(song.duration) }}
              </div>
            </div>

            <div class="capsule-actions">
              <button
                type="button"
                class="capsule-action-btn"
                v-tooltip="$t('player.playNext')"
                :aria-label="$t('player.playNext')"
                @click.stop="handlePlayNext(song)"
              >
                <el-icon><Plus /></el-icon>
              </button>
              <button
                type="button"
                class="capsule-action-btn fav-active"
                @click.stop="handleToggleFavorite(song)"
              >
                <el-icon><StarFilled /></el-icon>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 5. 我的歌单（层叠唱片盒） -->
      <section v-else-if="modId === 'playlists' && libraryStore.playlists.length > 0" class="section">
        <div class="section-header">
          <h2 class="section-title">{{ $t('home.myPlaylists') }}</h2>
          <router-link to="/playlists" class="section-more">
            {{ $t('home.viewAll') }}
            <el-icon><ArrowRight /></el-icon>
          </router-link>
        </div>

        <div class="playlist-grid">
          <div
            v-for="playlist in libraryStore.playlists.slice(0, playlistDisplayCount)"
            :key="playlist.id"
            class="playlist-crate"
            @click="router.push(`/playlist/${playlist.id}`)"
          >
            <div class="crate-stack-layer back-layer"></div>
            <div class="crate-stack-layer mid-layer"></div>

            <div class="crate-front craft-surface">
              <div class="playlist-cover">
                <img
                  v-if="getLocalImageUrl(playlist.first_cover)"
                  :src="getLocalImageUrl(playlist.first_cover)!"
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
                    v-tooltip="$t('localMusic.playAll')"
                    :aria-label="$t('localMusic.playAll')"
                    @click.stop="handleQuickPlayPlaylist(playlist)"
                  >
                    <el-icon><VideoPlay /></el-icon>
                  </button>
                </div>

                <span class="playlist-count-pill">
                  {{ playlist.song_count }} {{ $t('common.songs') }}
                </span>
              </div>

              <div class="playlist-info">
                <div class="playlist-name truncate" v-tooltip="playlist.name">{{ playlist.name }}</div>
                <div class="playlist-meta truncate">
                  {{ playlist.description || formatDate(playlist.created_at) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </template>
      </div>
    </transition>

    <!-- 首页自定义弹窗 -->
    <HomeCustomizeDialog v-model="showCustomizeDialog" />
  </div>
</template>

<script setup lang="ts">
import HomeCustomizeDialog from '@/components/Base/HomeCustomizeDialog.vue'
import SongCard from '@/components/Base/SongCard.vue'
import ClassicHeroAside from '@/components/Home/ClassicHeroAside.vue'
import OrbitalHome from '@/components/Home/OrbitalHome.vue'
import { LyricsStageIcon } from '@/components/Icons/LyricsStageIcon'
import { useIpc } from '@/hooks/useIpc'
import { useProgressScrub } from '@/hooks/useProgressScrub'
import { useLibraryStore } from '@/store/library.store'
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import type { Music } from '@/types/music'
import type { Playlist } from '@/types/playlist'
import { formatAlbum, formatArtist, formatDate, formatDuration, formatTrackTitle } from '@/utils/format'
import { getLocalImageUrl } from '@/utils/media-url'
import {
  ArrowRight,
  FolderAdd,
  Headset,
  Operation,
  Plus,
  Refresh,
  StarFilled,
  Tickets,
  VideoPause,
  VideoPlay
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const router = useRouter()
const { t } = useI18n()
const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const settingsStore = useSettingsStore()
const { selectFolder, scanFolder } = useIpc()
const {
  setTrackRef,
  isScrubbing,
  displayProgress,
  displayCurrentTime,
  handlePointerDown,
  handleKeydown
} = useProgressScrub()

const showCustomizeDialog = ref(false)
const isFullscreen = ref(false)

const isActivelyPlaying = computed(() => {
  return playerStore.isPlaying && !!playerStore.currentSong
})

const greetingText = computed(() => {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return t('home.greetingMorning')
  if (hour >= 12 && hour < 18) return t('home.greetingAfternoon')
  if (hour >= 18 && hour < 22) return t('home.greetingEvening')
  return t('home.greetingNight')
})

const visibleModules = computed(() => {
  const hidden = new Set(settingsStore.hiddenHomeModules)
  return settingsStore.homeModules.filter((id) => !hidden.has(id))
})

const songDisplayCount = computed(() => (isFullscreen.value ? 8 : 5))
const favoriteCapsuleCount = computed(() => (isFullscreen.value ? 8 : 6))
const playlistDisplayCount = computed(() => (isFullscreen.value ? 6 : 5))

const checkFullscreen = () => {
  const screenWidth = window.screen.availWidth
  const screenHeight = window.screen.availHeight
  isFullscreen.value = window.outerWidth >= screenWidth - 50 && window.outerHeight >= screenHeight - 50
}

onMounted(() => {
  checkFullscreen()
  window.addEventListener('resize', checkFullscreen)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkFullscreen)
})

const handleAddFolder = async () => {
  const folder = await selectFolder()
  if (!folder) return

  const success = await settingsStore.addMusicFolder(folder)
  if (!success) {
    ElMessage.error(t('common.error'))
    return
  }

  ElMessage.info(t('settings.library.scanning'))
  const result = await scanFolder(folder)

  if (result) {
    ElMessage.success(t('settings.library.scanComplete', { count: result.added }))
    await libraryStore.refreshMusic()
  }
}

const handlePlay = (song: Music) => {
  playerStore.play(song)
}

const handlePlayNext = (song: Music) => {
  playerStore.insertPlayNext(song)
  ElMessage.success(t('player.playNextSuccess'))
}

const handleToggleFavorite = async (song: Music) => {
  await libraryStore.toggleFavorite(song.id)
}

const handleSpinRandom = () => {
  const pool = libraryStore.allMusic
  if (pool.length === 0) return
  const candidate = pool[Math.floor(Math.random() * pool.length)]
  if (candidate) {
    playerStore.setQueue(pool, pool.findIndex((s) => s.id === candidate.id))
  }
}

const handleHeroDiscClick = () => {
  if (playerStore.currentSong) {
    playerStore.toggleLyrics()
  } else {
    handleSpinRandom()
  }
}

const handleQuickPlayPlaylist = async (playlist: Playlist) => {
  try {
    const songs = await window.electron.playlist.getMusic(playlist.id)
    if (songs.length > 0) {
      playerStore.setQueue(songs, 0)
    } else {
      router.push(`/playlist/${playlist.id}`)
    }
  } catch {
    router.push(`/playlist/${playlist.id}`)
  }
}
</script>

<style lang="scss" scoped>
.home-stage-root {
  min-height: 100%;
}

.home-layout-morph-enter-active,
.home-layout-morph-leave-active {
  transition: opacity 0.24s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.home-layout-morph-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.home-layout-morph-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.home-view {
  min-height: 100%;
  padding-bottom: $spacing-xl;
}

.home-editorial-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.greeting-block {
  min-width: 0;

  .greeting-eyebrow-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    margin-bottom: 6px;
  }

  .greeting-status-badge {
    position: relative;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 1.5px solid rgba(var(--primary-color-rgb), 0.55);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;

    .badge-status-core {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--primary-color);
    }

    &.live {
      border-color: var(--primary-color);
      box-shadow: 0 0 10px rgba(var(--primary-color-rgb), 0.55);

      .badge-status-core {
        animation: badge-ping 1.8s ease-in-out infinite;
      }
    }
  }

  .greeting-eyebrow {
    font-size: 11px;
    font-weight: $font-weight-semibold;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: $text-muted;
  }

  .greeting-state-pill {
    display: inline-flex;
    align-items: center;
    padding: 2px 9px;
    border-radius: 9999px;
    font-size: 11px;
    font-weight: $font-weight-medium;
    color: $text-secondary;
    background: rgba(var(--bg-secondary-rgb), 0.42);
    border: 1px solid var(--surface-border);

    &.live {
      color: var(--primary-color);
      background: rgba(var(--primary-color-rgb), 0.14);
      border-color: rgba(var(--primary-color-rgb), 0.34);
    }
  }

  .greeting-title {
    font-size: clamp(1.6rem, 2.5vw, 2.15rem);
    font-weight: $font-weight-bold;
    line-height: 1.16;
  }
}

.editorial-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.action-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 16px;
  border-radius: 9999px;
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
  color: $text-primary;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-1px);
    border-color: var(--border-color-active);
  }

  &.spin-pill {
    border: none;
    background: $gradient-primary;
    color: #ffffff;
    box-shadow: 0 8px 20px -8px rgba(var(--primary-color-rgb), 0.65);

    &:hover {
      box-shadow: var(--shadow-glow);
    }
  }
}

// ==================== 空状态 ====================
.quick-start {
  .empty-hero {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 56px 32px;
    border-radius: var(--surface-radius-lg);

    .hero-emblem-idle {
      position: relative;
      width: 84px;
      height: 84px;
      border-radius: 50%;
      background: $gradient-card;
      display: flex;
      align-items: center;
      justify-content: center;
      color: $primary-color;
      font-size: 36px;
      margin-bottom: 20px;

      .idle-ring {
        position: absolute;
        inset: -8px;
        border-radius: 50%;
        border: 1px dashed rgba(var(--primary-color-rgb), 0.45);
      }
    }

    h3 {
      font-size: $font-size-xl;
      font-weight: $font-weight-semibold;
      margin-bottom: 8px;
    }

    p {
      color: $text-secondary;
      margin-bottom: 22px;
    }
  }
}

// ==================== 1. Hero 黑胶点唱机 ====================
.hero-section {
  container-type: inline-size;
  container-name: classic-hero;
  margin-bottom: 28px;
}

.hero-turntable-card {
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: clamp(24px, 4vw, 48px);
  padding: 26px 32px;
  border-radius: var(--surface-radius-lg);
  overflow: hidden;

  &.has-aside {
    grid-template-columns: auto minmax(260px, 1.08fr) minmax(240px, 0.92fr);
    gap: clamp(20px, 3vw, 36px);
  }

  .hero-glow-orb {
    position: absolute;
    left: -40px;
    top: -40px;
    width: 280px;
    height: 280px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(var(--primary-color-rgb), 0.28) 0%, transparent 72%);
    filter: blur(28px);
    pointer-events: none;
  }
}

@container classic-hero (max-width: 860px) {
  .hero-turntable-card.has-aside {
    grid-template-columns: auto 1fr;

    :deep(.classic-hero-aside) {
      grid-column: 1 / -1;
      border-left: none;
      border-top: 1px solid var(--border-color-light);
      padding-left: 0;
      padding-top: 16px;
    }
  }
}

@container classic-hero (max-width: 620px) {
  .hero-turntable-card,
  .hero-turntable-card.has-aside {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
    padding: 22px 20px;

    .hero-copy {
      width: 100%;
    }

    .hero-mini-progress {
      margin-inline: auto;
    }

    .hero-controls {
      justify-content: center;
    }

    :deep(.classic-hero-aside) {
      width: 100%;
    }
  }
}

.hero-vinyl-stage {
  position: relative;
  width: 158px;
  height: 158px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  .hero-tonearm {
    position: absolute;
    top: -4px;
    right: -4px;
    width: 52px;
    height: 6px;
    border-radius: 999px;
    background: linear-gradient(90deg, #94a3b8, #e2e8f0);
    transform-origin: right center;
    transform: rotate(-86deg);
    z-index: 3;
    transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);

    &.active {
      transform: rotate(-38deg);
    }
  }

  .hero-disc {
    position: relative;
    width: 148px;
    height: 148px;
    border-radius: 50%;
    background: radial-gradient(circle, #22232c 0%, #0d0e14 66%, #050608 100%);
    box-shadow:
      0 18px 36px rgba(0, 0, 0, 0.52),
      0 0 26px rgba(var(--primary-color-rgb), 0.22),
      0 0 0 2px rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    animation: vinyl-spin 16s linear infinite;
    animation-play-state: paused;
    transition: transform 0.25s ease, box-shadow 0.4s ease;

    &.spinning {
      animation-play-state: running;
    }

    &:hover {
      transform: scale(1.04);
    }

    .disc-grooves {
      position: absolute;
      inset: 8px;
      border-radius: 50%;
      background: repeating-radial-gradient(
        circle,
        rgba(255, 255, 255, 0.03) 0px,
        rgba(255, 255, 255, 0.03) 1px,
        transparent 2px,
        transparent 4px
      );
      pointer-events: none;
    }

    .disc-center {
      position: relative;
      z-index: 1;
      width: 78px;
      height: 78px;
      border-radius: 50%;
      overflow: hidden;
      border: 3px solid rgba(255, 255, 255, 0.14);
      background: $gradient-card;
      display: flex;
      align-items: center;
      justify-content: center;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .disc-placeholder {
        font-size: 28px;
        color: $text-muted;
      }
    }
  }
}

.hero-copy {
  position: relative;
  z-index: 1;
  min-width: 0;

  .hero-badge {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 4px 12px;
    border-radius: 9999px;
    background: rgba(var(--primary-color-rgb), 0.14);
    border: 1px solid rgba(var(--primary-color-rgb), 0.28);
    color: $primary-color;
    font-size: 11px;
    font-weight: $font-weight-semibold;
    margin-bottom: 10px;

    .badge-pulse {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--primary-color);

      &.live {
        animation: badge-ping 1.5s ease-in-out infinite;
      }
    }
  }

  .hero-song-title {
    font-size: clamp(1.3rem, 2.2vw, 1.75rem);
    font-weight: $font-weight-bold;
    color: $text-primary;
    margin-bottom: 6px;
  }

  .hero-song-sub {
    font-size: $font-size-sm;
    color: $text-secondary;
    margin-bottom: 14px;
  }

  .hero-mini-progress {
    display: flex;
    align-items: center;
    gap: 12px;
    max-width: 420px;
    margin-bottom: 16px;

    .mini-bar-hit {
      flex: 1;
      min-width: 0;
      height: 20px;
      display: flex;
      align-items: center;
      padding: 0;
      cursor: pointer;
      touch-action: none;
      user-select: none;

      &:hover,
      &:focus-visible,
      &.dragging {
        outline: none;

        .mini-bar-track {
          height: 6px;
        }

        .mini-bar-thumb {
          opacity: 1;
          transform: translateY(-50%) scale(1.15);
        }
      }

      &.dragging {
        cursor: grabbing;

        .mini-bar-fill {
          transition: none;
        }
      }
    }

    .mini-bar-track {
      position: relative;
      width: 100%;
      height: 4px;
      border-radius: 9999px;
      background: rgba(148, 163, 184, 0.22);
      transition: height 0.16s ease;

      .mini-bar-fill {
        position: relative;
        height: 100%;
        border-radius: 9999px;
        background: $gradient-primary;
        transition: width 0.25s linear;

        .mini-bar-thumb {
          position: absolute;
          right: -5px;
          top: 50%;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          transform: translateY(-50%) scale(0.85);
          opacity: 0.88;
          background: #ffffff;
          border: 2px solid var(--primary-color);
          box-shadow: 0 0 8px rgba(var(--primary-color-rgb), 0.85);
          pointer-events: none;
          transition: opacity 0.16s ease, transform 0.16s ease;
        }
      }
    }

    .mini-time {
      font-size: 11px;
      font-variant-numeric: tabular-nums;
      color: $text-muted;
    }
  }

  .hero-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  .hero-play-cta {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    height: 38px;
    padding: 0 20px;
    border: none;
    border-radius: 9999px;
    background: $gradient-primary;
    color: #ffffff;
    font-size: $font-size-sm;
    font-weight: $font-weight-semibold;
    cursor: pointer;
    box-shadow: 0 8px 20px -6px rgba(var(--primary-color-rgb), 0.65);
    transition: transform 0.2s ease;

    &:hover {
      transform: scale(1.04);
    }
  }

  .hero-ghost-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 14px;
    border-radius: 9999px;
    border: 1px solid var(--surface-border);
    background: rgba(var(--bg-secondary-rgb), 0.35);
    color: $text-primary;
    font-size: $font-size-xs;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      border-color: rgba(var(--primary-color-rgb), 0.45);
      background: var(--bg-hover);
    }
  }
}

@keyframes badge-ping {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.45;
    transform: scale(0.75);
  }
}

// ==================== 2. Bento 统计看板 ====================
.bento-stats-grid {
  display: grid;
  grid-template-columns: 1.45fr 1fr 1fr;
  gap: 14px;
}

@media (max-width: 820px) {
  .bento-stats-grid {
    grid-template-columns: 1fr;
  }
}

.bento-stat-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 22px;
  border-radius: var(--surface-radius-lg);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.24s ease, border-color 0.24s ease, box-shadow 0.24s ease;

  &:hover {
    transform: translateY(-3px);
    border-color: rgba(var(--primary-color-rgb), 0.45);
    box-shadow: var(--shadow-glow);

    .bento-arrow {
      transform: translateX(4px);
      color: $primary-color;
    }

    .bento-icon-wrap {
      transform: scale(1.08);
    }
  }

  &.primary-bento {
    background: $gradient-card;
    border-color: rgba(var(--primary-color-rgb), 0.26);
  }

  .bento-orb {
    position: absolute;
    right: -24px;
    bottom: -24px;
    width: 110px;
    height: 110px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(var(--primary-color-rgb), 0.25) 0%, transparent 72%);
    pointer-events: none;

    &.accent {
      background: radial-gradient(circle, rgba(var(--accent-color-rgb), 0.25) 0%, transparent 72%);
    }

    &.secondary {
      background: radial-gradient(circle, rgba(var(--primary-color-rgb), 0.18) 0%, transparent 72%);
    }
  }

  .bento-icon-wrap {
    width: 48px;
    height: 48px;
    border-radius: 16px;
    background: rgba(var(--primary-color-rgb), 0.16);
    color: $primary-color;
    font-size: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: transform 0.22s ease;

    &.accent {
      background: rgba(var(--accent-color-rgb), 0.16);
      color: $accent-color;
    }
  }

  .bento-body {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .bento-value {
    font-size: clamp(1.45rem, 2.2vw, 1.9rem);
    font-weight: $font-weight-bold;
    font-variant-numeric: tabular-nums;
    color: $text-primary;
    line-height: 1.1;
  }

  .bento-label {
    margin-top: 4px;
    font-size: $font-size-xs;
    color: $text-muted;
  }

  .bento-arrow {
    color: $text-muted;
    font-size: 16px;
    transition: transform 0.2s ease, color 0.2s ease;
  }
}

// ==================== 3. 通用模块标题与黑胶架 ====================
.section {
  margin-bottom: 30px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;

  .section-title {
    font-size: $font-size-lg;
    font-weight: $font-weight-bold;
    letter-spacing: -0.01em;
  }

  .section-more {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 12px;
    border-radius: 9999px;
    font-size: $font-size-xs;
    color: $text-secondary;
    background: rgba(var(--bg-secondary-rgb), 0.35);
    border: 1px solid var(--surface-border);
    transition: all 0.2s ease;

    &:hover {
      color: $primary-color;
      border-color: rgba(var(--primary-color-rgb), 0.4);
    }
  }
}

.song-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(176px, 1fr));
  gap: 14px;
}

// ==================== 4. 我喜欢的胶囊轨道 ====================
.favorite-capsules-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 10px;
}

.favorite-capsule {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 12px;
  border-radius: 9999px;
  cursor: pointer;
  transition: all 0.22s ease;

  &:hover {
    transform: translateY(-2px);
    border-color: rgba(var(--primary-color-rgb), 0.42);
    background: var(--bg-hover);

    .capsule-play-dot {
      opacity: 1;
    }

    .capsule-actions {
      opacity: 1;
    }
  }

  &.playing {
    background: $gradient-card;
    border-color: rgba(var(--primary-color-rgb), 0.45);

    .capsule-title {
      color: $primary-color;
    }
  }

  .capsule-cover {
    position: relative;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
    background: $gradient-card;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .capsule-placeholder {
      color: $text-muted;
      font-size: 18px;
    }

    .capsule-play-dot {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(0, 0, 0, 0.52);
      color: #ffffff;
      font-size: 18px;
      opacity: 0;
      transition: opacity 0.18s ease;
    }
  }

  .capsule-info {
    flex: 1;
    min-width: 0;

    .capsule-title {
      font-size: $font-size-sm;
      font-weight: $font-weight-semibold;
      color: $text-primary;
      margin-bottom: 2px;
    }

    .capsule-artist {
      font-size: 11px;
      color: $text-muted;
    }
  }

  .capsule-actions {
    display: flex;
    align-items: center;
    gap: 4px;
    opacity: 0.72;
    transition: opacity 0.18s ease;
  }

  .capsule-action-btn {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: none;
    background: transparent;
    color: $text-secondary;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.18s ease;

    &:hover {
      background: rgba(var(--primary-color-rgb), 0.18);
      color: $primary-color;
    }

    &.fav-active {
      color: #facc15;
    }
  }
}

// ==================== 5. 层叠唱片盒歌单 ====================
.playlist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
  gap: 18px;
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
      font-size: 40px;
    }

    .cover-overlay {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.42);
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.22s ease;
    }

    .crate-quick-play {
      width: 46px;
      height: 46px;
      border-radius: 50%;
      border: none;
      background: $gradient-primary;
      color: #ffffff;
      font-size: 22px;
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

    .playlist-count-pill {
      position: absolute;
      bottom: 8px;
      right: 8px;
      padding: 3px 9px;
      border-radius: 9999px;
      background: rgba(10, 12, 22, 0.68);
      backdrop-filter: blur(8px);
      color: #ffffff;
      font-size: 11px;
    }
  }

  .playlist-info {
    padding: 12px 14px;

    .playlist-name {
      font-size: $font-size-base;
      font-weight: $font-weight-semibold;
      color: $text-primary;
      margin-bottom: 3px;
    }

    .playlist-meta {
      font-size: $font-size-xs;
      color: $text-muted;
    }
  }
}
</style>
