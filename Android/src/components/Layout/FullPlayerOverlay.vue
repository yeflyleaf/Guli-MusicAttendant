<template>
  <transition name="player-slide">
    <div
      v-if="playerStore.showFullPlayer && playerStore.currentSong"
      class="full-player"
      :class="{
        'is-dismissing': isDismissDragging,
        'is-light': settingsStore.theme === 'light',
        'is-rtl': settingsStore.language === 'ar-SA',
      }"
      :style="overlayDragStyle"
      @touchstart.passive="onOverlayTouchStart"
      @touchmove="onOverlayTouchMove"
      @touchend="onOverlayTouchEnd"
      @touchcancel="resetOverlayDrag"
    >
      <div
        v-if="coverUrl"
        class="blurred-cover-bg"
        :style="{ backgroundImage: `url('${coverUrl}')` }"
      ></div>
      <div class="bg-scrim"></div>

      <div class="dismiss-pill" aria-hidden="true"></div>

      <!-- Top Header -->
      <header class="player-header">
        <button
          type="button"
          class="icon-btn header-glass-btn"
          :aria-label="$t('common.close')"
          @click="playerStore.closeFullPlayer()"
        >
          <ChevronDown :size="22" />
        </button>

        <!-- Stage Switch Tabs -->
        <div
          class="stage-tabs"
          :style="{ '--tab-idx': playerStore.playerTab === 'lyrics' ? '1' : '0' }"
        >
          <div class="tabs-slider" aria-hidden="true"></div>
          <button
            type="button"
            class="tab-pill"
            :class="{ active: playerStore.playerTab === 'artwork' }"
            @click="playerStore.playerTab = 'artwork'"
          >
            {{ $t('android.artworkTab') }}
          </button>
          <button
            type="button"
            class="tab-pill"
            :class="{ active: playerStore.playerTab === 'lyrics' }"
            @click="playerStore.playerTab = 'lyrics'"
          >
            {{ $t('android.lyricsTab') }}
          </button>
        </div>

        <div class="header-actions">
          <button
            type="button"
            class="icon-btn header-glass-btn"
            :title="$t('settings.appearance.playerStage')"
            :aria-label="$t('settings.appearance.playerStage')"
            @click="handleCycleStageStyle"
          >
            <component :is="stageStyleIcon" :size="18" />
          </button>
          <button
            type="button"
            class="icon-btn header-glass-btn timer-btn"
            :class="{ active: hasActiveTimer }"
            :aria-label="$t('android.sleepTimer')"
            @click="emit('openSleepTimer')"
          >
            <Timer :size="18" />
            <span v-if="playerStore.sleepTimerRemaining > 0" class="timer-badge">
              {{ Math.ceil(playerStore.sleepTimerRemaining / 60) }}
            </span>
          </button>
          <button
            type="button"
            class="icon-btn header-glass-btn"
            :aria-label="$t('common.moreActions')"
            @click="emit('openSongActions')"
          >
            <MoreVertical :size="18" />
          </button>
        </div>
      </header>

      <!-- Center Stage -->
      <div class="player-stage">
        <!-- Artwork & Visualizer -->
        <div
          v-show="playerStore.playerTab === 'artwork'"
          class="artwork-stage"
        >
          <div
            ref="stageRef"
            class="stage-visual-wrap"
            :class="[`stage-${settingsStore.playerStageStyle}`, { 'is-swiping': isSwipeDragging }]"
            :style="artworkSwipeStyle"
            @click="onArtworkTap"
          >
            <!-- Orbit Visualizer Ring behind Vinyl/Halo -->
            <canvas
              v-if="showOrbitOnCenter"
              ref="visualizerCanvas"
              class="visualizer-canvas is-orbit-center"
              @click.stop="handleCycleVisualizer"
            ></canvas>

            <!-- Morphology 1: Vinyl Turntable -->
            <div v-if="settingsStore.playerStageStyle === 'vinyl'" class="vinyl-turntable">
              <div class="vinyl-aura-glow" aria-hidden="true"></div>
              <div class="vinyl-platter" :class="{ spinning: playerStore.isPlaying }">
                <div class="vinyl-grooves" aria-hidden="true"></div>
                <div class="vinyl-sheen" aria-hidden="true"></div>
                <div class="vinyl-label">
                  <img
                    v-if="coverUrl"
                    :src="coverUrl"
                    :alt="playerStore.currentSong.title"
                  />
                  <div v-else class="cover-placeholder">
                    <Disc3 :size="68" />
                  </div>
                </div>
                <div class="vinyl-center-pin" aria-hidden="true"></div>
              </div>

              <!-- Tonearm SVG -->
              <svg
                class="tonearm-svg"
                :class="{ playing: playerStore.isPlaying }"
                viewBox="0 0 88 156"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="tonearmMetal" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#f8fafc" />
                    <stop offset="50%" stop-color="#94a3b8" />
                    <stop offset="100%" stop-color="#475569" />
                  </linearGradient>
                </defs>
                <circle cx="62" cy="24" r="16" fill="rgba(15, 23, 42, 0.72)" stroke="rgba(255,255,255,0.28)" stroke-width="2" />
                <circle cx="62" cy="24" r="7" fill="url(#tonearmMetal)" />
                <path
                  d="M62 24 L52 84 C50 96 44 106 32 118 L24 126"
                  fill="none"
                  stroke="url(#tonearmMetal)"
                  stroke-width="4.5"
                  stroke-linecap="round"
                />
                <rect x="16" y="122" width="13" height="20" rx="3.5" transform="rotate(38 22 132)" fill="#e2e8f0" stroke="#334155" stroke-width="1.2" />
                <circle cx="17" cy="138" r="2.2" fill="var(--primary-color)" />
              </svg>
            </div>

            <!-- Morphology 2: Liquid Sound-Orb -->
            <LiquidOrbStage
              v-else-if="settingsStore.playerStageStyle === 'liquid'"
              :cover-url="coverUrl"
              :title="playerStore.currentSong.title"
              :is-playing="playerStore.isPlaying"
              :is-light="settingsStore.theme === 'light'"
            />

            <!-- Morphology 3: Analog Cassette Deck -->
            <CassetteStage
              v-else-if="settingsStore.playerStageStyle === 'cassette'"
              :cover-url="coverUrl"
              :title="playerStore.currentSong.title"
              :artist="formatArtist(playerStore.currentSong.artist, $t)"
              :format="playerStore.currentSong.format"
              :duration="playerStore.duration"
              :progress="sliderValue"
              :is-playing="playerStore.isPlaying"
              :is-light="settingsStore.theme === 'light'"
            />

            <!-- Morphology 4: Sculpted Poster -->
            <div v-else class="poster-stage">
              <div
                v-if="coverUrl"
                class="poster-reflection"
                :style="{ backgroundImage: `url('${coverUrl}')` }"
                aria-hidden="true"
              ></div>
              <div class="poster-frame" :class="{ playing: playerStore.isPlaying }">
                <img
                  v-if="coverUrl"
                  :src="coverUrl"
                  :alt="playerStore.currentSong.title"
                />
                <div v-else class="cover-placeholder">
                  <Disc3 :size="88" />
                </div>
              </div>
            </div>

            <!-- Double-tap Starburst Effect -->
            <transition name="burst-pop">
              <div v-if="showStarBurst" class="star-burst" aria-hidden="true">
                <span v-for="n in 8" :key="n" class="burst-ray" :style="{ '--ray-idx': n }"></span>
                <div class="burst-star">
                  <Star :size="48" fill="currentColor" />
                </div>
              </div>
            </transition>
          </div>

          <div class="track-caption">
            <h2 class="caption-title truncate">{{ playerStore.currentSong.title }}</h2>
            <p class="caption-artist truncate">
              {{ formatArtist(playerStore.currentSong.artist, $t) }} · {{ formatAlbum(playerStore.currentSong.album, $t) }}
            </p>
            <div v-if="playerStore.currentSong.format" class="caption-tags">
              <span class="meta-badge">{{ playerStore.currentSong.format }}</span>
              <span v-if="playerStore.currentSong.bitrate" class="meta-badge">
                {{ formatBitrate(playerStore.currentSong.bitrate) }}
              </span>
            </div>
          </div>

          <!-- Live Single-line Synced Lyric Preview -->
          <button
            v-if="activeLyricText"
            type="button"
            class="live-lyric-pill"
            @click="playerStore.playerTab = 'lyrics'"
          >
            <span class="live-dot" aria-hidden="true"></span>
            <span class="live-text truncate">{{ activeLyricText }}</span>
          </button>

          <!-- Linear / Poster-slot Visualizer -->
          <div
            v-if="settingsStore.visualizerEnabled && !showOrbitOnCenter"
            class="visualizer-tap-wrap"
            @click.stop="handleCycleVisualizer"
          >
            <canvas
              ref="visualizerCanvas"
              class="visualizer-canvas"
              :class="{ 'is-orbit-slot': settingsStore.visualizationStyle === 'orbit' }"
            ></canvas>
          </div>
        </div>

        <!-- Synced / Local Lyrics -->
        <div v-show="playerStore.playerTab === 'lyrics'" class="lyrics-stage">
          <div v-if="!isLoadingLyrics && hasAnyLyrics" class="lyrics-toolbar">
            <div class="toolbar-left">
              <span class="lyric-source-chip">{{ lyricSourceLabel }}</span>
              <button
                v-if="hasTranslation"
                type="button"
                class="tool-chip-btn"
                :class="{ active: showTranslation }"
                :aria-label="showTranslation ? $t('lyrics.hideTranslation') : $t('lyrics.showTranslation')"
                @click="showTranslation = !showTranslation"
              >
                <Languages :size="13" />
                <span>{{ showTranslation ? $t('lyrics.hideTranslation') : $t('lyrics.showTranslation') }}</span>
              </button>
            </div>
            <div class="toolbar-right">
              <div v-if="lyrics.length > 0" class="offset-group" dir="ltr">
                <button
                  type="button"
                  class="offset-btn"
                  :aria-label="$t('lyrics.offsetLabel')"
                  @click="adjustLyricsOffset(-500)"
                >
                  -0.5s
                </button>
                <button
                  type="button"
                  class="offset-val"
                  :class="{ modified: lyricsOffsetMs !== 0 }"
                  :title="$t('lyrics.offsetReset')"
                  @click="resetLyricsOffset"
                >
                  {{ formattedOffset }}
                </button>
                <button
                  type="button"
                  class="offset-btn"
                  :aria-label="$t('lyrics.offsetLabel')"
                  @click="adjustLyricsOffset(500)"
                >
                  +0.5s
                </button>
              </div>
              <button
                type="button"
                class="tool-icon-btn"
                :title="$t('lyrics.importLyrics')"
                :aria-label="$t('lyrics.importLyrics')"
                @click="handleImportLyrics"
              >
                <FileUp :size="15" />
              </button>
              <button
                type="button"
                class="tool-icon-btn"
                :title="$t('lyrics.editLyrics')"
                :aria-label="$t('lyrics.editLyrics')"
                @click="handleOpenLyricsEditor"
              >
                <FilePenLine :size="15" />
              </button>
              <button
                v-if="lyricSource === 'imported'"
                type="button"
                class="tool-icon-btn danger"
                :title="$t('lyrics.clearLyrics')"
                :aria-label="$t('lyrics.clearLyrics')"
                @click="handleClearLyrics"
              >
                <Trash2 :size="15" />
              </button>
            </div>
          </div>

          <div v-if="isLoadingLyrics" class="lyrics-empty">
            <FileText :size="36" class="empty-icon" />
            <p class="empty-text">{{ $t('common.loading') }}</p>
          </div>

          <div
            v-else-if="lyrics.length > 0"
            ref="lyricsContainerRef"
            class="lyrics-scroll-area"
            @scroll.passive="handleLyricsScroll"
          >
            <div class="lyrics-list">
              <div
                v-for="(line, idx) in lyrics"
                :key="`${idx}-${line.time}`"
                :ref="(el) => setLyricRef(el, idx)"
                class="lyric-line"
                :class="{ active: idx === currentLineIndex }"
                @click="handleSeekToLyric(line.time)"
              >
                <div class="lyric-main">{{ line.text }}</div>
                <div v-if="showTranslation && line.translation" class="lyric-trans">{{ line.translation }}</div>
              </div>
            </div>
          </div>

          <div v-else-if="plainLines.length > 0" class="lyrics-scroll-area plain-scroll">
            <p class="plain-hint">{{ $t('lyrics.plainTextHint') }}</p>
            <div class="plain-lyrics-list">
              <p v-for="(line, idx) in plainLines" :key="idx" class="plain-lyric-line">
                {{ line }}
              </p>
            </div>
          </div>

          <div v-else class="lyrics-empty">
            <FileText :size="44" class="empty-icon" />
            <p class="empty-text">{{ $t('lyrics.noLyrics') }}</p>
            <div class="empty-lyrics-actions">
              <button type="button" class="btn btn-primary" @click="handleImportLyrics">
                <FileUp :size="16" />
                {{ $t('lyrics.importLyrics') }}
              </button>
              <button type="button" class="btn" @click="handleOpenLyricsEditor">
                <FilePenLine :size="16" />
                {{ $t('lyrics.editLyrics') }}
              </button>
              <button
                v-if="isNative"
                type="button"
                class="btn"
                @click="handlePickLyricsFolder"
              >
                <FolderSearch :size="16" />
                {{ $t('lyrics.pickLyricsFolder') }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Controls -->
      <footer class="player-footer">
        <div class="progress-section" dir="ltr">
          <span class="time-label">{{ formatDuration(displayTime) }}</span>
          <WaveformScrubber
            v-if="settingsStore.playerScrubberStyle === 'waveform'"
            :model-value="sliderValue"
            :duration="playerStore.duration"
            :current-time="displayTime"
            :song-seed="waveformSeed"
            :is-playing="playerStore.isPlaying"
            :is-light="settingsStore.theme === 'light'"
            @scrub-start="onWaveformScrubStart"
            @scrub-move="onWaveformScrubMove"
            @scrub-end="onWaveformScrubEnd"
          />
          <div v-else class="seek-slider-wrap">
            <transition name="fade">
              <div
                v-if="isDragging"
                class="scrub-tooltip"
                :style="{ left: `${sliderValue}%` }"
              >
                {{ formatDuration(displayTime) }}
              </div>
            </transition>
            <input
              type="range"
              dir="ltr"
              min="0"
              max="100"
              step="0.2"
              :value="sliderValue"
              class="seek-slider"
              :class="{ active: isDragging }"
              :style="{ '--progress': `${sliderValue}%` }"
              @input="onSeekInput"
              @change="onSeekCommit"
            />
          </div>
          <span class="time-label">{{ formatDuration(playerStore.duration) }}</span>
        </div>

        <div class="primary-controls">
          <button
            type="button"
            class="icon-btn"
            :title="playModeLabel"
            :aria-label="playModeLabel"
            @click="playerStore.togglePlayMode()"
          >
            <component :is="playModeIcon" :size="21" />
          </button>

          <button
            type="button"
            class="icon-btn ctrl-skip"
            :disabled="!playerStore.hasPrevious"
            :aria-label="$t('player.previous')"
            @click="playerStore.previous()"
          >
            <SkipBack :size="25" />
          </button>

          <button
            type="button"
            class="play-fab"
            :aria-label="playerStore.isPlaying ? $t('player.pause') : $t('player.play')"
            @click="handleTogglePlay"
          >
            <Pause v-if="playerStore.isPlaying" :size="28" />
            <Play v-else :size="28" class="play-icon-nudge" />
          </button>

          <button
            type="button"
            class="icon-btn ctrl-skip"
            :disabled="!playerStore.hasNext"
            :aria-label="$t('player.next')"
            @click="playerStore.next()"
          >
            <SkipForward :size="25" />
          </button>

          <button
            type="button"
            class="icon-btn queue-btn"
            :aria-label="$t('player.playQueue')"
            @click="playerStore.toggleQueue()"
          >
            <ListMusic :size="21" />
            <span v-if="playerStore.queueLength > 0" class="queue-badge">
              {{ playerStore.queueLength > 99 ? '99+' : playerStore.queueLength }}
            </span>
          </button>
        </div>

        <div class="secondary-controls">
          <button
            type="button"
            class="icon-btn"
            :class="{ 'fav-active': isCurrentFavorite }"
            :aria-label="
              isCurrentFavorite
                ? $t('favoriteMusic.removeFromFavorites')
                : $t('favoriteMusic.addToFavorites')
            "
            @click="handleToggleFavorite"
          >
            <Star :size="20" :fill="isCurrentFavorite ? 'currentColor' : 'none'" />
          </button>

          <button
            type="button"
            class="icon-btn"
            :aria-label="$t('playlist.addToPlaylist')"
            @click="emit('openAddToPlaylist')"
          >
            <FolderPlus :size="20" />
          </button>

          <button
            type="button"
            class="icon-btn"
            :class="{ 'tab-active': playerStore.playerTab === 'lyrics' }"
            :aria-label="$t('android.lyricsTab')"
            @click="toggleLyricsTab"
          >
            <FileText :size="20" />
          </button>

          <div class="volume-control-wrap">
            <button
              type="button"
              class="icon-btn"
              :class="{ 'vol-active': showVolumePopover }"
              :aria-label="$t('player.volume')"
              @click="toggleVolumePopover"
            >
              <VolumeX v-if="playerStore.isMuted || playerStore.volume <= 0" :size="20" />
              <Volume2 v-else :size="20" />
            </button>

            <transition name="fade">
              <div v-if="showVolumePopover" class="volume-popover glass-elevated" dir="ltr">
                <button
                  type="button"
                  class="icon-btn vol-mute-btn"
                  :aria-label="playerStore.isMuted ? $t('player.unmute') : $t('player.mute')"
                  @click="playerStore.toggleMute()"
                >
                  <VolumeX v-if="playerStore.isMuted || playerStore.volume <= 0" :size="18" />
                  <Volume2 v-else :size="18" />
                </button>
                <input
                  type="range"
                  dir="ltr"
                  min="0"
                  max="1"
                  step="0.01"
                  class="volume-slider"
                  :value="playerStore.isMuted ? 0 : playerStore.volume"
                  :style="{
                    '--vol-progress': `${Math.round((playerStore.isMuted ? 0 : playerStore.volume) * 100)}%`,
                  }"
                  @input="onVolumeInput"
                />
                <span class="vol-percent">
                  {{ Math.round((playerStore.isMuted ? 0 : playerStore.volume) * 100) }}%
                </span>
              </div>
            </transition>
          </div>
        </div>
      </footer>
    </div>
  </transition>
</template>

<script setup lang="ts">
import {
  ArrowRightLeft,
  CassetteTape,
  ChevronDown,
  Disc3,
  Droplets,
  FilePenLine,
  FileText,
  FileUp,
  FolderPlus,
  FolderSearch,
  Frame,
  Languages,
  ListMusic,
  MoreVertical,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Star,
  Timer,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-vue-next'
import {
  computed,
  nextTick,
  onUnmounted,
  ref,
  watch,
  type ComponentPublicInstance,
} from 'vue'
import { useI18n } from 'vue-i18n'
import CassetteStage from '@/components/Player/CassetteStage.vue'
import LiquidOrbStage from '@/components/Player/LiquidOrbStage.vue'
import WaveformScrubber from '@/components/Player/WaveformScrubber.vue'
import { latestVisualizerFrame, setVisualizerDemand } from '@/composables/useAudioEngine'
import { showConfirm } from '@/composables/useConfirm'
import { paletteVersion } from '@/composables/useDynamicTheme'
import { triggerLightHaptic, triggerMediumHaptic } from '@/composables/useHaptics'
import { isLowMemoryMode } from '@/composables/useMemoryOptimization'
import { useOverlaySheets } from '@/composables/useOverlaySheets'
import { showToast } from '@/composables/useToast'
import { audioBridge, isNativeAndroid, musicBridge } from '@/services/bridge'
import { resolveCoverUrl } from '@/services/media-url'
import { useLibraryStore } from '@/stores/library.store'
import { usePlayerStore } from '@/stores/player.store'
import { useSettingsStore } from '@/stores/settings.store'
import type { LyricSource } from '@/types/music'
import type { PlayerStageStyle, VisualizerStyle } from '@/types/settings'
import { formatAlbum, formatArtist, formatBitrate, formatDuration } from '@/utils/format'
import {
  computeDeltaSeconds,
  DEFAULT_FRAME_RATE,
  getFrameIntervalThresholdMs,
  normalizeFrameRate,
  scaleSmoothingFactor,
} from '@/utils/frame-rate'
import { getCurrentLineIndex, parseLyricsWithMeta, type LyricLine } from '@/utils/lrc-parser'

const emit = defineEmits<{
  openSleepTimer: []
  openSongActions: []
  openAddToPlaylist: []
}>()

const playerStore = usePlayerStore()
const libraryStore = useLibraryStore()
const settingsStore = useSettingsStore()
const { registerTransientCloser, openLyricsEditor } = useOverlaySheets()
const { t } = useI18n()
const isNative = computed(() => isNativeAndroid())

const stageRef = ref<HTMLElement | null>(null)
const showStarBurst = ref(false)
let starBurstTimer: ReturnType<typeof setTimeout> | null = null
let singleTapTimer: ReturnType<typeof setTimeout> | null = null
let lastTapTime = 0

const showVolumePopover = ref(false)
let unregisterVolumeCloser: (() => void) | null = null

const closeVolumePopover = () => {
  showVolumePopover.value = false
  if (unregisterVolumeCloser) {
    unregisterVolumeCloser()
    unregisterVolumeCloser = null
  }
}

const toggleVolumePopover = () => {
  if (showVolumePopover.value) {
    closeVolumePopover()
  } else {
    showVolumePopover.value = true
    unregisterVolumeCloser = registerTransientCloser(() => {
      closeVolumePopover()
      return true
    })
  }
}

const onVolumeInput = (e: Event) => {
  const val = Number((e.target as HTMLInputElement).value)
  if (Number.isFinite(val)) {
    void playerStore.setVolume(val)
  }
}

const coverUrl = computed(() => resolveCoverUrl(playerStore.currentSong?.cover_path))
const isCurrentFavorite = computed(() => {
  const song = playerStore.currentSong
  if (!song) return false
  return libraryStore.isLoaded ? libraryStore.favoriteIds.has(song.id) : playerStore.isFavorite
})
const hasActiveTimer = computed(
  () => playerStore.sleepTimerRemaining > 0 || playerStore.sleepTimerFinishTrack,
)

const stageStyleIcon = computed(() => {
  switch (settingsStore.playerStageStyle) {
    case 'liquid':
      return Droplets
    case 'cassette':
      return CassetteTape
    case 'poster':
      return Frame
    default:
      return Disc3
  }
})

const stageLabelKey = (style: PlayerStageStyle): string => {
  switch (style) {
    case 'liquid':
      return 'settings.appearance.stageLiquid'
    case 'cassette':
      return 'settings.appearance.stageCassette'
    case 'poster':
      return 'settings.appearance.stagePoster'
    default:
      return 'settings.appearance.stageVinyl'
  }
}

const handleCycleStageStyle = async () => {
  void triggerLightHaptic()
  const next = await settingsStore.cyclePlayerStageStyle()
  showToast(t('player.stageSwitched', { style: t(stageLabelKey(next)) }), 'info', 1800)
}

const showOrbitOnCenter = computed(
  () =>
    settingsStore.visualizerEnabled &&
    settingsStore.visualizationStyle === 'orbit' &&
    settingsStore.playerStageStyle !== 'poster' &&
    settingsStore.playerStageStyle !== 'cassette',
)

const VIS_STYLE_ORDER: readonly VisualizerStyle[] = [
  'bars',
  'wave',
  'spectrum',
  'mirror',
  'mountain',
  'orbit',
]

const VIS_STYLE_KEYS: Record<VisualizerStyle, string> = {
  bars: 'settings.appearance.styleBars',
  wave: 'settings.appearance.styleWave',
  spectrum: 'settings.appearance.styleSpectrum',
  mirror: 'settings.appearance.styleMirror',
  mountain: 'settings.appearance.styleMountain',
  orbit: 'settings.appearance.styleOrbit',
}

const handleCycleVisualizer = async () => {
  void triggerLightHaptic()
  const idx = VIS_STYLE_ORDER.indexOf(settingsStore.visualizationStyle)
  const next = VIS_STYLE_ORDER[(idx + 1) % VIS_STYLE_ORDER.length] ?? 'bars'
  await settingsStore.saveSettings({ visualizationStyle: next })
  showToast(t('player.visualizerSwitched', { style: t(VIS_STYLE_KEYS[next]) }), 'info', 1600)
}

const playModeIcon = computed(() => {
  switch (playerStore.playMode) {
    case 'loop':
      return Repeat
    case 'single':
      return Repeat1
    case 'random':
      return Shuffle
    default:
      return ArrowRightLeft
  }
})

const playModeLabel = computed(() => {
  switch (playerStore.playMode) {
    case 'loop':
      return t('player.playModeLoop')
    case 'single':
      return t('player.playModeSingle')
    case 'random':
      return t('player.playModeRandom')
    default:
      return t('player.playModeSequence')
  }
})

// ==================== Overlay Dismiss & Artwork Swipe Gestures ====================
const dismissY = ref(0)
const isDismissDragging = ref(false)
const swipeX = ref(0)
const isSwipeDragging = ref(false)
let gestureStartX = 0
let gestureStartY = 0
let gestureStartTime = 0
let gestureMode: 'none' | 'dismiss' | 'swipe' | 'ignored' = 'none'
let gestureSuppressTapUntil = 0

const overlayDragStyle = computed(() => {
  if (dismissY.value <= 0) return {}
  const scale = 1 - Math.min(0.08, dismissY.value / 2600)
  const radius = Math.min(34, dismissY.value * 0.22)
  return {
    transform: `translate3d(0, ${dismissY.value}px, 0) scale(${scale})`,
    borderRadius: `${radius}px`,
  }
})

const artworkSwipeStyle = computed(() => {
  if (swipeX.value === 0) return {}
  const opacity = Math.max(0.55, 1 - Math.abs(swipeX.value) / 360)
  return {
    transform: `translate3d(${swipeX.value}px, 0, 0) rotate(${swipeX.value * 0.035}deg)`,
    opacity: String(opacity),
  }
})

const resetOverlayDrag = () => {
  dismissY.value = 0
  isDismissDragging.value = false
  swipeX.value = 0
  isSwipeDragging.value = false
  gestureMode = 'none'
}

const isInteractiveInputTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof Element)) return false
  return Boolean(
    target.closest('input, button, .lyrics-toolbar, .volume-popover, .waveform-scrubber'),
  )
}

const onOverlayTouchStart = (e: TouchEvent) => {
  const touch = e.changedTouches[0]
  if (!touch) return
  if (isInteractiveInputTarget(e.target)) {
    gestureMode = 'ignored'
    return
  }
  gestureStartX = touch.clientX
  gestureStartY = touch.clientY
  gestureStartTime = Date.now()
  gestureMode = 'none'
  dismissY.value = 0
  swipeX.value = 0
  isDismissDragging.value = false
  isSwipeDragging.value = false
}

const onOverlayTouchMove = (e: TouchEvent) => {
  if (gestureMode === 'ignored') return
  const touch = e.changedTouches[0]
  if (!touch) return
  const dx = touch.clientX - gestureStartX
  const dy = touch.clientY - gestureStartY

  if (gestureMode === 'none') {
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return

    if (
      playerStore.playerTab === 'artwork' &&
      Math.abs(dx) > Math.abs(dy) * 1.15 &&
      e.target instanceof Element &&
      e.target.closest('.artwork-stage')
    ) {
      gestureMode = 'swipe'
    } else if (dy > 0 && dy > Math.abs(dx) * 1.15) {
      if (playerStore.playerTab === 'lyrics' && lyricsContainerRef.value) {
        if (
          e.target instanceof Element &&
          e.target.closest('.lyrics-scroll-area') &&
          lyricsContainerRef.value.scrollTop > 2
        ) {
          gestureMode = 'ignored'
          return
        }
      }
      gestureMode = 'dismiss'
    } else {
      gestureMode = 'ignored'
      return
    }
  }

  if (gestureMode === 'dismiss') {
    if (e.cancelable) e.preventDefault()
    isDismissDragging.value = true
    dismissY.value = Math.max(0, dy)
  } else if (gestureMode === 'swipe') {
    if (e.cancelable) e.preventDefault()
    isSwipeDragging.value = true
    swipeX.value = Math.max(-150, Math.min(150, dx * 0.65))
  }
}

const onOverlayTouchEnd = (e: TouchEvent) => {
  if (gestureMode === 'ignored') {
    gestureMode = 'none'
    return
  }
  const touch = e.changedTouches[0]
  const dx = touch ? touch.clientX - gestureStartX : 0
  const dy = touch ? touch.clientY - gestureStartY : 0
  const elapsed = Date.now() - gestureStartTime
  const mode = gestureMode
  const hadDrag = isDismissDragging.value || isSwipeDragging.value

  resetOverlayDrag()

  if (hadDrag) {
    gestureSuppressTapUntil = Date.now() + 260
  }

  if (mode === 'dismiss' && (dy > 105 || (dy > 52 && elapsed < 220))) {
    void triggerLightHaptic()
    playerStore.closeFullPlayer()
    return
  }

  if (mode === 'swipe' && Math.abs(dx) > 64) {
    const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl'
    const forward = isRtl ? dx > 0 : dx < 0
    if (forward && playerStore.hasNext) {
      void triggerMediumHaptic()
      void playerStore.next()
    } else if (!forward && playerStore.hasPrevious) {
      void triggerMediumHaptic()
      void playerStore.previous()
    }
  }
}

const triggerStarBurst = () => {
  showStarBurst.value = false
  if (starBurstTimer) clearTimeout(starBurstTimer)
  void nextTick(() => {
    showStarBurst.value = true
    starBurstTimer = setTimeout(() => {
      showStarBurst.value = false
      starBurstTimer = null
    }, 760)
  })
}

const onArtworkTap = () => {
  if (Date.now() < gestureSuppressTapUntil) return
  const now = Date.now()
  if (now - lastTapTime < 280) {
    lastTapTime = 0
    if (singleTapTimer) {
      clearTimeout(singleTapTimer)
      singleTapTimer = null
    }
    triggerStarBurst()
    void triggerMediumHaptic()
    void handleToggleFavorite()
    return
  }
  lastTapTime = now
  if (singleTapTimer) clearTimeout(singleTapTimer)
  singleTapTimer = setTimeout(() => {
    singleTapTimer = null
    playerStore.playerTab = 'lyrics'
  }, 260)
}

// ==================== Seek Slider ====================
const isDragging = ref(false)
const dragProgress = ref(0)

const waveformSeed = computed(() => {
  const song = playerStore.currentSong
  if (!song) return 'guli-empty'
  const dur = Math.round(playerStore.duration || song.duration || 0)
  return `${song.id}-${song.title}-${dur}`
})

const sliderValue = computed(() =>
  isDragging.value ? dragProgress.value : playerStore.progress,
)

const displayTime = computed(() => {
  if (isDragging.value && playerStore.duration > 0) {
    return (dragProgress.value / 100) * playerStore.duration
  }
  return playerStore.currentTime
})

const onSeekInput = (e: Event) => {
  isDragging.value = true
  dragProgress.value = Number((e.target as HTMLInputElement).value)
}

const onSeekCommit = async (e: Event) => {
  const val = Number((e.target as HTMLInputElement).value)
  if (playerStore.duration > 0) {
    await playerStore.seek((val / 100) * playerStore.duration)
  }
  setTimeout(() => {
    isDragging.value = false
  }, 180)
}

const onWaveformScrubStart = () => {
  isDragging.value = true
  dragProgress.value = playerStore.progress
}

const onWaveformScrubMove = (percent: number) => {
  isDragging.value = true
  dragProgress.value = percent
}

const onWaveformScrubEnd = async (percent: number) => {
  dragProgress.value = percent
  if (playerStore.duration > 0) {
    await playerStore.seek((percent / 100) * playerStore.duration)
  }
  setTimeout(() => {
    isDragging.value = false
  }, 180)
}

const handleTogglePlay = () => {
  void triggerLightHaptic()
  void playerStore.togglePlay()
}

const handleToggleFavorite = async () => {
  if (!playerStore.currentSong) return
  void triggerLightHaptic()
  const nextFav = await libraryStore.toggleFavorite(playerStore.currentSong.id)
  if (nextFav !== null) {
    showToast(
      nextFav ? t('favoriteMusic.addedToFavorites') : t('favoriteMusic.removedFromFavorites'),
      'success',
    )
  } else {
    showToast(t('favoriteMusic.favoriteFailed'), 'error')
  }
}

const toggleLyricsTab = () => {
  void triggerLightHaptic()
  playerStore.playerTab = playerStore.playerTab === 'lyrics' ? 'artwork' : 'lyrics'
}

// ==================== Lyrics Sync ====================
const lyrics = ref<LyricLine[]>([])
const plainLines = ref<string[]>([])
const lyricSource = ref<LyricSource>('none')
const lyricsOffsetMs = ref(0)
const isLoadingLyrics = ref(false)
const showTranslation = ref(true)
const currentLineIndex = ref(-1)
const lyricsContainerRef = ref<HTMLElement | null>(null)
const lyricLineRefs = ref<HTMLElement[]>([])
const isUserScrolling = ref(false)
let isAutoScrolling = false
let userScrollTimer: ReturnType<typeof setTimeout> | null = null
let lyricsLoadSeq = 0

const hasAnyLyrics = computed(() => lyrics.value.length > 0 || plainLines.value.length > 0)
const hasTranslation = computed(() => lyrics.value.some((l) => Boolean(l.translation)))
const activeLyricText = computed(() => {
  if (lyrics.value.length === 0 || currentLineIndex.value < 0) return ''
  return lyrics.value[currentLineIndex.value]?.text ?? ''
})

const lyricSourceLabel = computed(() => {
  if (lyrics.value.length === 0 && plainLines.value.length > 0) {
    return t('lyrics.sourcePlain')
  }
  switch (lyricSource.value) {
    case 'imported':
      return t('lyrics.sourceImported')
    case 'file':
      return t('lyrics.sourceFile')
    case 'embedded':
      return t('lyrics.sourceEmbedded')
    default:
      return t('lyrics.noLyrics')
  }
})

const formattedOffset = computed(() => {
  const sec = lyricsOffsetMs.value / 1000
  if (sec === 0) return '0.0s'
  return `${sec > 0 ? '+' : ''}${sec.toFixed(1)}s`
})

const setLyricRef = (el: Element | ComponentPublicInstance | null, idx: number) => {
  if (el instanceof HTMLElement) {
    lyricLineRefs.value[idx] = el
  }
}

let lyricCalibrateTimer: ReturnType<typeof setTimeout> | null = null

const loadLyrics = async () => {
  lyricsLoadSeq++
  const seq = lyricsLoadSeq
  const song = playerStore.currentSong
  lyrics.value = []
  plainLines.value = []
  lyricSource.value = 'none'
  lyricsOffsetMs.value = song?.lyrics_offset_ms ?? 0
  lyricLineRefs.value = []
  currentLineIndex.value = -1
  isUserScrolling.value = false
  if (userScrollTimer) {
    clearTimeout(userScrollTimer)
    userScrollTimer = null
  }
  if (lyricCalibrateTimer) {
    clearTimeout(lyricCalibrateTimer)
    lyricCalibrateTimer = null
  }
  if (!song) {
    isLoadingLyrics.value = false
    return
  }

  isLoadingLyrics.value = true
  try {
    const res = await musicBridge.plugin.getLyricsForTrack({ id: song.id })
    if (seq !== lyricsLoadSeq || playerStore.currentSong?.id !== song.id) return
    lyricsOffsetMs.value = res.offsetMs ?? song.lyrics_offset_ms ?? 0
    if (res.lyrics) {
      const parsed = parseLyricsWithMeta(res.lyrics)
      lyrics.value = parsed.lines
      plainLines.value = parsed.plainLines
      lyricSource.value = res.source ?? (parsed.lines.length > 0 ? 'file' : 'none')
      await nextTick()
      updateActiveLyric(playerStore.currentTime, true)
      lyricCalibrateTimer = setTimeout(() => {
        lyricCalibrateTimer = null
        scrollToActiveLine(true)
      }, 100)
    }
  } catch {
    if (seq === lyricsLoadSeq) {
      lyrics.value = []
      plainLines.value = []
    }
  } finally {
    if (seq === lyricsLoadSeq) {
      isLoadingLyrics.value = false
    }
  }
}

const scrollToActiveLine = (immediate = false) => {
  if (isUserScrolling.value || !lyricsContainerRef.value || currentLineIndex.value < 0) return
  const target = lyricLineRefs.value[currentLineIndex.value]
  if (!target) return

  const container = lyricsContainerRef.value
  const top = target.offsetTop - container.clientHeight / 2 + target.clientHeight / 2
  isAutoScrolling = true
  container.scrollTo({
    top: Math.max(0, top),
    behavior: immediate ? 'auto' : 'smooth',
  })
  setTimeout(() => {
    isAutoScrolling = false
  }, immediate ? 50 : 420)
}

const updateActiveLyric = (time: number, immediate = false) => {
  if (lyrics.value.length === 0) return
  const effectiveTime = Math.max(0, time + lyricsOffsetMs.value / 1000)
  const idx = getCurrentLineIndex(lyrics.value, effectiveTime)
  const resolved = idx < 0 ? 0 : idx
  if (resolved !== currentLineIndex.value) {
    currentLineIndex.value = resolved
    scrollToActiveLine(immediate)
  }
}

const handleLyricsScroll = () => {
  if (isAutoScrolling) return
  isUserScrolling.value = true
  if (userScrollTimer) clearTimeout(userScrollTimer)
  userScrollTimer = setTimeout(() => {
    isUserScrolling.value = false
  }, 2000)
}

const handleSeekToLyric = (time: number) => {
  void triggerLightHaptic()
  isUserScrolling.value = false
  if (userScrollTimer) {
    clearTimeout(userScrollTimer)
    userScrollTimer = null
  }
  const targetTime = Math.max(0, time - lyricsOffsetMs.value / 1000)
  void playerStore.seek(targetTime)
  updateActiveLyric(targetTime)
}

const adjustLyricsOffset = async (deltaMs: number) => {
  const song = playerStore.currentSong
  if (!song) return
  void triggerLightHaptic()
  const next = Math.max(-30000, Math.min(30000, lyricsOffsetMs.value + deltaMs))
  lyricsOffsetMs.value = next
  updateActiveLyric(playerStore.currentTime, true)
  const saved = await libraryStore.setLyricsOffset(song.id, next)
  lyricsOffsetMs.value = saved
}

const resetLyricsOffset = async () => {
  const song = playerStore.currentSong
  if (!song || lyricsOffsetMs.value === 0) return
  void triggerLightHaptic()
  lyricsOffsetMs.value = 0
  updateActiveLyric(playerStore.currentTime, true)
  await libraryStore.setLyricsOffset(song.id, 0)
  showToast(t('lyrics.offsetReset'), 'info')
}

const handleImportLyrics = async () => {
  const song = playerStore.currentSong
  if (!song) return
  try {
    const res = await libraryStore.importLyricsForTrack(song.id)
    if (res.lyrics) {
      const parsed = parseLyricsWithMeta(res.lyrics)
      lyrics.value = parsed.lines
      plainLines.value = parsed.plainLines
      lyricSource.value = 'imported'
      playerStore.playerTab = 'lyrics'
      await nextTick()
      updateActiveLyric(playerStore.currentTime, true)
      showToast(t('lyrics.importSuccess'), 'success')
    }
  } catch {
    showToast(t('lyrics.importFailed'), 'error')
  }
}

const handleOpenLyricsEditor = () => {
  if (!playerStore.currentSong) return
  openLyricsEditor(playerStore.currentSong)
}

const handleClearLyrics = async () => {
  const song = playerStore.currentSong
  if (!song) return
  const ok = await showConfirm({
    message: t('lyrics.confirmClearLyrics'),
    type: 'warning',
  })
  if (!ok) return
  const cleared = await libraryStore.clearLyricsForTrack(song.id)
  if (cleared) {
    showToast(t('lyrics.clearSuccess'), 'success')
    await loadLyrics()
  }
}

const handlePickLyricsFolder = async () => {
  const res = await libraryStore.pickLyricsFolder()
  if (res.folderUri) {
    showToast(t('lyrics.lyricsFolderAdded', { count: res.matched ?? 0 }), 'success')
    await loadLyrics()
  }
}

watch(
  () => [
    playerStore.currentSong?.id,
    playerStore.currentSong?.lyrics_path,
    libraryStore.lyricsMutationVersion,
  ] as const,
  () => {
    void loadLyrics()
  },
  { immediate: true },
)

watch(
  () => playerStore.currentSong?.lyrics_offset_ms,
  (offset) => {
    if (typeof offset === 'number' && offset !== lyricsOffsetMs.value) {
      lyricsOffsetMs.value = offset
      updateActiveLyric(playerStore.currentTime, true)
    }
  },
)

watch(
  () => playerStore.currentTime,
  (time) => {
    if (lyrics.value.length > 0) {
      updateActiveLyric(time)
    }
  },
)

watch(
  () => [playerStore.showFullPlayer, playerStore.playerTab] as const,
  async ([visible, tab]) => {
    if (!visible) {
      closeVolumePopover()
    }
    if (visible && tab === 'lyrics') {
      await nextTick()
      updateActiveLyric(playerStore.currentTime, true)
      scrollToActiveLine(true)
      if (lyricCalibrateTimer) clearTimeout(lyricCalibrateTimer)
      lyricCalibrateTimer = setTimeout(() => {
        lyricCalibrateTimer = null
        scrollToActiveLine(true)
      }, 100)
    }
  },
)

// ==================== Canvas Audio Visualizer ====================
const visualizerCanvas = ref<HTMLCanvasElement | null>(null)
let visRafId: number | null = null

const VIS_BIN_COUNT = 64
const VIS_BAR_COUNT = 48
const ORBIT_BAR_COUNT = 60
const freqValues = new Float32Array(VIS_BIN_COUNT)
const waveValues = new Float32Array(VIS_BIN_COUNT).fill(128)
const peakCaps = new Float32Array(VIS_BAR_COUNT)
let webFreqBuf: Uint8Array<ArrayBuffer> | null = null
let webWaveBuf: Uint8Array<ArrayBuffer> | null = null
let cachedPrimaryRgb = '139, 92, 246'
let cachedSecondaryRgb = '236, 72, 153'
let smoothEnergy = 0

function resolveVisualizerPalette() {
  if (typeof document === 'undefined') return
  const rootStyles = getComputedStyle(document.documentElement)
  cachedPrimaryRgb = rootStyles.getPropertyValue('--primary-color-rgb').trim() || '139, 92, 246'
  cachedSecondaryRgb =
    rootStyles.getPropertyValue('--accent-color-rgb').trim() ||
    rootStyles.getPropertyValue('--secondary-color-rgb').trim() ||
    '236, 72, 153'
}

function stopVisualizer() {
  if (visRafId !== null) {
    cancelAnimationFrame(visRafId)
    visRafId = null
  }
  if (stageRef.value) {
    stageRef.value.style.setProperty('--audio-energy', '0')
  }
}

function drawRoundedTopBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x, y + h)
  ctx.lineTo(x, y + rad)
  ctx.quadraticCurveTo(x, y, x + rad, y)
  ctx.lineTo(x + w - rad, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad)
  ctx.lineTo(x + w, y + h)
  ctx.closePath()
  ctx.fill()
}

function sampleVisualizerFrame(dtSec: number): boolean {
  const analyser = audioBridge.getWebAnalyser()
  if (playerStore.isPlaying && analyser) {
    if (!webFreqBuf || webFreqBuf.length !== analyser.frequencyBinCount) {
      webFreqBuf = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount))
      webWaveBuf = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount))
    }
    analyser.getByteFrequencyData(webFreqBuf)
    if (webWaveBuf) {
      analyser.getByteTimeDomainData(webWaveBuf)
    }

    const srcLen = webFreqBuf.length
    for (let i = 0; i < VIS_BIN_COUNT; i++) {
      const idx = Math.min(srcLen - 1, Math.floor((i / VIS_BIN_COUNT) * srcLen))
      freqValues[i] = webFreqBuf[idx] ?? 0
      waveValues[i] = webWaveBuf ? (webWaveBuf[idx] ?? 128) : 128
    }
    return true
  }

  if (
    playerStore.isPlaying &&
    latestVisualizerFrame.frequency.length > 0 &&
    Date.now() - latestVisualizerFrame.updatedAt < 600
  ) {
    const fArr = latestVisualizerFrame.frequency
    const wArr = latestVisualizerFrame.waveform
    const interpAlpha = scaleSmoothingFactor(0.65, dtSec, 30)
    for (let i = 0; i < VIS_BIN_COUNT; i++) {
      const targetFreq = fArr[i] ?? 0
      const prevFreq = freqValues[i] ?? 0
      freqValues[i] = prevFreq + (targetFreq - prevFreq) * interpAlpha
      const targetWave = wArr[i] ?? 128
      const prevWave = waveValues[i] ?? 128
      waveValues[i] = prevWave + (targetWave - prevWave) * interpAlpha
    }
    return true
  }

  let hasRemainingEnergy = false
  const freqDecay = Math.pow(0.86, dtSec * 30)
  const waveReturnAlpha = scaleSmoothingFactor(0.22, dtSec, 30)
  for (let i = 0; i < VIS_BIN_COUNT; i++) {
    const f = (freqValues[i] ?? 0) * freqDecay
    freqValues[i] = f < 0.5 ? 0 : f
    const w = waveValues[i] ?? 128
    waveValues[i] = w + (128 - w) * waveReturnAlpha
    if (f >= 0.5 || Math.abs((waveValues[i] ?? 128) - 128) > 0.6) {
      hasRemainingEnergy = true
    }
  }
  return hasRemainingEnergy || playerStore.isPlaying
}

function drawVisualizer() {
  stopVisualizer()
  const canvas = visualizerCanvas.value
  if (
    !canvas ||
    !playerStore.showFullPlayer ||
    playerStore.playerTab !== 'artwork' ||
    !settingsStore.visualizerEnabled ||
    isLowMemoryMode.value
  ) {
    return
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  resolveVisualizerPalette()

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const rect = canvas.getBoundingClientRect()
  const isOrbit = settingsStore.visualizationStyle === 'orbit'
  const fallbackW = isOrbit ? (showOrbitOnCenter.value ? 310 : 88) : 320
  const fallbackH = isOrbit ? (showOrbitOnCenter.value ? 310 : 88) : 54
  const cssW = Math.max(76, Math.floor(rect.width || fallbackW))
  const cssH = Math.max(48, Math.floor(rect.height || fallbackH))
  canvas.width = Math.floor(cssW * dpr)
  canvas.height = Math.floor(cssH * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  let lastDraw = 0

  const render = (ts: number) => {
    if (
      !playerStore.showFullPlayer ||
      playerStore.playerTab !== 'artwork' ||
      !settingsStore.visualizerEnabled ||
      isLowMemoryMode.value
    ) {
      stopVisualizer()
      return
    }

    const fps = normalizeFrameRate(settingsStore.visualizationFrameRate)
    const minInterval = getFrameIntervalThresholdMs(fps)
    if (lastDraw > 0 && ts - lastDraw < minInterval) {
      visRafId = requestAnimationFrame(render)
      return
    }
    const dtSec = computeDeltaSeconds(ts, lastDraw, fps)
    lastDraw = ts

    const keepRunning = sampleVisualizerFrame(dtSec)
    const w = cssW
    const h = cssH
    ctx.clearRect(0, 0, w, h)

    // Update low-frequency energy CSS var for Halo/Vinyl pulse without Vue reactivity churn
    let bassSum = 0
    for (let b = 0; b < 8; b++) {
      bassSum += freqValues[b] ?? 0
    }
    const rawEnergy = Math.min(1, bassSum / (8 * 210))
    const energyAlpha = scaleSmoothingFactor(0.42, dtSec, 30)
    smoothEnergy += (rawEnergy - smoothEnergy) * energyAlpha
    if (stageRef.value) {
      stageRef.value.style.setProperty('--audio-energy', smoothEnergy.toFixed(3))
    }

    const primaryRgb = cachedPrimaryRgb
    const secondaryRgb = cachedSecondaryRgb
    const style = settingsStore.visualizationStyle

    if (style === 'orbit') {
      const cx = w / 2
      const cy = h / 2
      const maxR = Math.min(w, h) * 0.48
      const innerR = showOrbitOnCenter.value ? maxR * 0.72 : maxR * 0.44
      const ringThickness = Math.max(8, maxR - innerR)

      ctx.beginPath()
      ctx.arc(cx, cy, innerR - 2, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(${primaryRgb}, ${(0.22 + smoothEnergy * 0.35).toFixed(2)})`
      ctx.lineWidth = 1.5
      ctx.stroke()

      ctx.lineCap = 'round'
      ctx.lineWidth = showOrbitOnCenter.value ? 3 : 2
      for (let i = 0; i < ORBIT_BAR_COUNT; i++) {
        const binIdx = Math.min(
          VIS_BIN_COUNT - 1,
          Math.floor((i / ORBIT_BAR_COUNT) * VIS_BIN_COUNT),
        )
        const amp = (freqValues[binIdx] ?? 0) / 255
        const len = Math.max(2.5, amp * ringThickness)
        const angle = (i / ORBIT_BAR_COUNT) * Math.PI * 2 - Math.PI / 2
        const cosA = Math.cos(angle)
        const sinA = Math.sin(angle)
        const x1 = cx + cosA * innerR
        const y1 = cy + sinA * innerR
        const x2 = cx + cosA * (innerR + len)
        const y2 = cy + sinA * (innerR + len)

        const mixT = Math.abs(Math.sin((i / ORBIT_BAR_COUNT) * Math.PI))
        ctx.strokeStyle =
          mixT > 0.5
            ? `rgba(${secondaryRgb}, ${(0.55 + amp * 0.45).toFixed(2)})`
            : `rgba(${primaryRgb}, ${(0.55 + amp * 0.45).toFixed(2)})`
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
      }
    } else if (style === 'wave') {
      const grad = ctx.createLinearGradient(0, 0, w, 0)
      grad.addColorStop(0, `rgba(${primaryRgb}, 0.9)`)
      grad.addColorStop(0.5, `rgba(${secondaryRgb}, 0.95)`)
      grad.addColorStop(1, `rgba(${primaryRgb}, 0.9)`)
      ctx.strokeStyle = grad
      ctx.lineWidth = 2.2
      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'

      ctx.beginPath()
      const pts = VIS_BAR_COUNT
      for (let i = 0; i < pts; i++) {
        const binIdx = Math.min(VIS_BIN_COUNT - 1, Math.floor((i / (pts - 1)) * (VIS_BIN_COUNT - 1)))
        const norm = ((waveValues[binIdx] ?? 128) - 128) / 128
        const x = (i / (pts - 1)) * w
        const y = h / 2 + norm * (h * 0.44)
        if (i === 0) {
          ctx.moveTo(x, y)
        } else {
          const prevBin = Math.min(
            VIS_BIN_COUNT - 1,
            Math.floor(((i - 1) / (pts - 1)) * (VIS_BIN_COUNT - 1)),
          )
          const prevNorm = ((waveValues[prevBin] ?? 128) - 128) / 128
          const prevX = ((i - 1) / (pts - 1)) * w
          const prevY = h / 2 + prevNorm * (h * 0.44)
          const midX = (prevX + x) / 2
          const midY = (prevY + y) / 2
          ctx.quadraticCurveTo(prevX, prevY, midX, midY)
        }
      }
      ctx.stroke()
    } else if (style === 'spectrum') {
      const gap = 2
      const barW = Math.max(2, (w - gap * (VIS_BAR_COUNT - 1)) / VIS_BAR_COUNT)
      for (let i = 0; i < VIS_BAR_COUNT; i++) {
        const binIdx = Math.min(VIS_BIN_COUNT - 1, Math.floor((i / VIS_BAR_COUNT) * VIS_BIN_COUNT))
        const amp = (freqValues[binIdx] ?? 0) / 255
        const barH = Math.max(2, amp * (h - 6))
        const hue = Math.round((i / VIS_BAR_COUNT) * 280 + 185) % 360
        const grad = ctx.createLinearGradient(0, h, 0, h - barH)
        grad.addColorStop(0, `hsla(${hue}, 82%, 48%, 0.55)`)
        grad.addColorStop(1, `hsl(${hue}, 92%, 64%)`)
        ctx.fillStyle = grad
        const x = i * (barW + gap)
        drawRoundedTopBar(ctx, x, h - barH, barW, barH, 2)

        const prevCap = peakCaps[i] ?? 0
        const nextCap = Math.max(barH, prevCap - 48 * dtSec)
        peakCaps[i] = nextCap
        if (nextCap > 3) {
          ctx.fillStyle = `hsla(${hue}, 95%, 78%, 0.92)`
          ctx.fillRect(x, Math.max(0, h - nextCap - 3), barW, 2)
        }
      }
    } else if (style === 'mirror') {
      const gap = 2.5
      const barW = Math.max(2, (w - gap * (VIS_BAR_COUNT - 1)) / VIS_BAR_COUNT)
      const cy = h / 2
      ctx.fillStyle = `rgba(${primaryRgb}, 0.3)`
      ctx.fillRect(0, cy - 0.5, w, 1)

      const upperGrad = ctx.createLinearGradient(0, cy, 0, 0)
      upperGrad.addColorStop(0, `rgba(${primaryRgb}, 0.65)`)
      upperGrad.addColorStop(1, `rgba(${secondaryRgb}, 0.98)`)

      const lowerGrad = ctx.createLinearGradient(0, cy, 0, h)
      lowerGrad.addColorStop(0, `rgba(${primaryRgb}, 0.55)`)
      lowerGrad.addColorStop(1, `rgba(${secondaryRgb}, 0.25)`)

      for (let i = 0; i < VIS_BAR_COUNT; i++) {
        const binIdx = Math.min(VIS_BIN_COUNT - 1, Math.floor((i / VIS_BAR_COUNT) * VIS_BIN_COUNT))
        const amp = (freqValues[binIdx] ?? 0) / 255
        const halfH = Math.max(1.5, amp * (cy - 3))
        const x = i * (barW + gap)
        ctx.fillStyle = upperGrad
        ctx.fillRect(x, cy - halfH, barW, halfH)
        ctx.fillStyle = lowerGrad
        ctx.fillRect(x, cy + 1, barW, halfH)
      }
    } else if (style === 'mountain') {
      const count = 32
      const pts: Array<{ x: number; y: number }> = []
      for (let i = 0; i < count; i++) {
        const binIdx = Math.min(VIS_BIN_COUNT - 1, Math.floor((i / (count - 1)) * (VIS_BIN_COUNT - 1)))
        const amp = (freqValues[binIdx] ?? 0) / 255
        pts.push({
          x: (i / (count - 1)) * w,
          y: h - 2 - amp * (h * 0.84),
        })
      }

      const first = pts[0]
      const last = pts[pts.length - 1]
      if (first && last) {
        const areaGrad = ctx.createLinearGradient(0, 0, 0, h)
        areaGrad.addColorStop(0, `rgba(${primaryRgb}, 0.6)`)
        areaGrad.addColorStop(1, `rgba(${secondaryRgb}, 0.06)`)

        ctx.beginPath()
        ctx.moveTo(0, h)
        ctx.lineTo(first.x, first.y)
        for (let i = 1; i < pts.length; i++) {
          const prev = pts[i - 1]
          const curr = pts[i]
          if (prev && curr) {
            const midX = (prev.x + curr.x) / 2
            const midY = (prev.y + curr.y) / 2
            ctx.quadraticCurveTo(prev.x, prev.y, midX, midY)
          }
        }
        ctx.lineTo(last.x, last.y)
        ctx.lineTo(w, h)
        ctx.closePath()
        ctx.fillStyle = areaGrad
        ctx.fill()

        ctx.beginPath()
        ctx.moveTo(first.x, first.y)
        for (let i = 1; i < pts.length; i++) {
          const prev = pts[i - 1]
          const curr = pts[i]
          if (prev && curr) {
            const midX = (prev.x + curr.x) / 2
            const midY = (prev.y + curr.y) / 2
            ctx.quadraticCurveTo(prev.x, prev.y, midX, midY)
          }
        }
        ctx.lineTo(last.x, last.y)
        ctx.strokeStyle = `rgba(${primaryRgb}, 0.95)`
        ctx.lineWidth = 2
        ctx.stroke()
      }
    } else {
      const gap = 2.5
      const barW = Math.max(2, (w - gap * (VIS_BAR_COUNT - 1)) / VIS_BAR_COUNT)
      const grad = ctx.createLinearGradient(0, h, 0, 0)
      grad.addColorStop(0, `rgba(${primaryRgb}, 0.42)`)
      grad.addColorStop(1, `rgba(${secondaryRgb}, 0.98)`)
      ctx.fillStyle = grad

      for (let i = 0; i < VIS_BAR_COUNT; i++) {
        const binIdx = Math.min(VIS_BIN_COUNT - 1, Math.floor((i / VIS_BAR_COUNT) * VIS_BIN_COUNT))
        const amp = (freqValues[binIdx] ?? 0) / 255
        const barH = Math.max(2, amp * (h - 4))
        drawRoundedTopBar(ctx, i * (barW + gap), h - barH, barW, barH, 2.5)
      }
    }

    if (keepRunning) {
      visRafId = requestAnimationFrame(render)
    } else {
      visRafId = null
    }
  }

  visRafId = requestAnimationFrame(render)
}

watch(
  () => [settingsStore.theme, settingsStore.accentPalette, paletteVersion.value] as const,
  () => {
    void nextTick(() => resolveVisualizerPalette())
  },
  { immediate: true },
)

watch(
  () =>
    [
      playerStore.showFullPlayer,
      playerStore.playerTab,
      playerStore.isPlaying,
      settingsStore.visualizerEnabled,
      settingsStore.visualizationFrameRate,
      settingsStore.visualizationStyle,
      settingsStore.playerStageStyle,
      isLowMemoryMode.value,
    ] as const,
  async ([show, tab, playing, enabled, fps, _style, _stage, lowMem]) => {
    const normalizedFps = normalizeFrameRate(fps)
    const activeNativeCapture = show && tab === 'artwork' && playing && enabled && !lowMem
    setVisualizerDemand('full-player', activeNativeCapture, normalizedFps)

    if (show && tab === 'artwork' && enabled && !lowMem) {
      stopVisualizer()
      await nextTick()
      drawVisualizer()
    } else {
      stopVisualizer()
    }
  },
  { immediate: true },
)

onUnmounted(() => {
  closeVolumePopover()
  stopVisualizer()
  setVisualizerDemand('full-player', false, DEFAULT_FRAME_RATE)
  if (userScrollTimer) clearTimeout(userScrollTimer)
  if (lyricCalibrateTimer) clearTimeout(lyricCalibrateTimer)
  if (starBurstTimer) clearTimeout(starBurstTimer)
  if (singleTapTimer) clearTimeout(singleTapTimer)
})
</script>

<style lang="scss" scoped>
.full-player {
  position: fixed;
  inset: 0;
  z-index: $z-full-player;
  background: $bg-primary;
  display: flex;
  flex-direction: column;
  padding: calc(var(--safe-top) + 6px) 18px calc(var(--safe-bottom) + 16px);
  overflow: hidden;
  transition:
    transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    border-radius 0.3s ease;

  &.is-dismissing {
    transition: none;
  }
}

.blurred-cover-bg {
  position: absolute;
  inset: -44px;
  background-size: cover;
  background-position: center;
  filter: blur(60px) saturate(1.35);
  opacity: 0.48;
  z-index: 0;
  transition: background-image 0.45s ease;
}

.bg-scrim {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(
      circle at 50% 34%,
      rgba(var(--primary-color-rgb), 0.14) 0%,
      transparent 60%
    ),
    linear-gradient(
      180deg,
      rgba(var(--bg-primary-rgb), 0.44) 0%,
      rgba(var(--bg-primary-rgb), 0.86) 100%
    );
  z-index: 0;
}

.dismiss-pill,
.player-header,
.player-stage,
.player-footer {
  position: relative;
  z-index: 1;
}

.dismiss-pill {
  width: 42px;
  height: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.28);
  margin: 0 auto 6px;
}

.player-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 44px;
}

.header-glass-btn {
  width: 38px;
  height: 38px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.timer-btn {
  position: relative;

  &.active {
    color: $primary-color;
  }
}

.timer-badge {
  position: absolute;
  top: 0;
  inset-inline-end: 0;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 4px;
  border-radius: 999px;
  background: $primary-color;
  color: #fff;
}

.stage-tabs {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  padding: 3px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid $border-color-light;
  min-width: 124px;
  --tab-dir: 1;
}

.full-player.is-rtl .stage-tabs {
  --tab-dir: -1;
}

.full-player.is-light {
  .blurred-cover-bg {
    opacity: 0.24;
    filter: blur(64px) saturate(1.2);
  }

  .bg-scrim {
    background:
      radial-gradient(
        circle at 50% 34%,
        rgba(var(--primary-color-rgb), 0.12) 0%,
        transparent 62%
      ),
      linear-gradient(
        180deg,
        rgba(var(--bg-primary-rgb), 0.8) 0%,
        rgba(var(--bg-secondary-rgb), 0.94) 100%
      );
  }

  .dismiss-pill {
    background: var(--border-color-hover);
  }

  .header-glass-btn {
    background: var(--surface-elevated);
    border-color: var(--border-color);
    box-shadow: var(--shadow-sm);
  }

  .lyric-line {
    opacity: 0.72;

    &.active {
      opacity: 1;
    }
  }

  .seek-slider::-webkit-slider-thumb,
  .volume-slider::-webkit-slider-thumb {
    border: 2px solid var(--primary-color);
    box-shadow: 0 2px 8px rgba(var(--primary-color-rgb), 0.45);
  }
}

.tabs-slider {
  position: absolute;
  top: 3px;
  bottom: 3px;
  inset-inline-start: 3px;
  width: calc((100% - 6px) / 2);
  border-radius: 999px;
  background: var(--gradient-primary);
  box-shadow: 0 2px 10px rgba(var(--primary-color-rgb), 0.35);
  transform: translateX(calc(var(--tab-idx, 0) * 100% * var(--tab-dir)));
  transition: transform 0.32s cubic-bezier(0.34, 1.32, 0.64, 1);
  pointer-events: none;
}

.tab-pill {
  position: relative;
  z-index: 1;
  padding: 5px 14px;
  border-radius: 999px;
  font-size: $font-size-xs;
  font-weight: $font-weight-medium;
  color: $text-secondary;
  transition: color $transition-fast;
  text-align: center;

  &.active {
    color: #fff;
    font-weight: $font-weight-semibold;
  }
}

.player-stage {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.artwork-stage {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-evenly;
  gap: 10px;
  padding: 6px 0;
}

.stage-visual-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: min(74vw, 296px);
  height: min(74vw, 296px);
  transition:
    transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.25s ease;

  &.stage-cassette {
    width: min(84vw, 320px);
    height: min(56vw, 214px);
  }

  &.is-swiping {
    transition: none;
  }
}

.visualizer-canvas.is-orbit-center {
  position: absolute;
  inset: -12px;
  width: calc(100% + 24px);
  height: calc(100% + 24px);
  max-width: none;
  pointer-events: auto;
  z-index: 0;
}

/* ==================== Stage 1: Vinyl Turntable ==================== */
.vinyl-turntable {
  position: relative;
  width: min(64vw, 258px);
  height: min(64vw, 258px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}

.vinyl-aura-glow {
  position: absolute;
  inset: -12px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(var(--primary-color-rgb), 0.35) 0%,
    rgba(var(--accent-color-rgb), 0.14) 52%,
    transparent 74%
  );
  transform: scale(calc(1 + var(--audio-energy, 0) * 0.12));
  transition: transform 0.08s linear;
  pointer-events: none;
}

.vinyl-platter {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: var(--vinyl-disc-bg);
  border: 2px solid rgba(255, 255, 255, 0.14);
  box-shadow:
    0 18px 46px rgba(0, 0, 0, 0.56),
    inset 0 0 0 6px rgba(255, 255, 255, 0.03);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  animation: disc-spin 18s linear infinite;
  animation-play-state: paused;

  &.spinning {
    animation-play-state: running;
  }
}

.vinyl-grooves {
  position: absolute;
  inset: 6px;
  border-radius: 50%;
  background: repeating-radial-gradient(
    circle at 50% 50%,
    rgba(255, 255, 255, 0.04) 0px,
    rgba(255, 255, 255, 0.04) 1px,
    transparent 1px,
    transparent 4px
  );
  pointer-events: none;
}

.vinyl-sheen {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: conic-gradient(
    from 25deg,
    transparent 0deg 55deg,
    rgba(255, 255, 255, 0.11) 80deg,
    transparent 110deg 235deg,
    rgba(255, 255, 255, 0.09) 260deg,
    transparent 290deg 360deg
  );
  pointer-events: none;
}

.vinyl-label {
  position: relative;
  z-index: 1;
  width: 58%;
  height: 58%;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid rgba(12, 13, 20, 0.9);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.14);
  background: $gradient-card;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.vinyl-center-pin {
  position: absolute;
  z-index: 2;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #f8fafc, #64748b);
  border: 2px solid rgba(10, 12, 20, 0.85);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);

  &::after {
    content: '';
    position: absolute;
    inset: 4px;
    border-radius: 50%;
    background: #0f172a;
  }
}

.tonearm-svg {
  position: absolute;
  top: -16px;
  inset-inline-end: -14px;
  width: 78px;
  height: 138px;
  z-index: 3;
  transform-origin: 62px 24px;
  transform: rotate(-25deg);
  transition: transform 0.55s cubic-bezier(0.34, 1.25, 0.64, 1);
  filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.45));
  pointer-events: none;

  &.playing {
    transform: rotate(2deg);
  }
}

/* ==================== Stage 4: Sculpted Poster ==================== */
.poster-stage {
  position: relative;
  width: min(66vw, 260px);
  height: min(66vw, 260px);
  z-index: 1;
}

.poster-reflection {
  position: absolute;
  left: 10%;
  right: 10%;
  bottom: -18px;
  height: 36px;
  background-size: cover;
  background-position: center;
  filter: blur(22px) saturate(1.4);
  opacity: 0.65;
  border-radius: 50%;
  pointer-events: none;
}

.poster-frame {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 34px 16px 34px 16px;
  overflow: hidden;
  background: $gradient-card;
  box-shadow: $shadow-lg;
  border: 1px solid rgba(255, 255, 255, 0.18);
  transition:
    transform 0.45s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.35s ease;

  &.playing {
    box-shadow: $shadow-glow-strong;
    transform: translateY(-3px);
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-muted;
}

@keyframes disc-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* ==================== Double-Tap Starburst ==================== */
.star-burst {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  z-index: 6;
}

.burst-star {
  color: $accent-color;
  filter: drop-shadow(0 0 18px rgba(var(--accent-color-rgb), 0.85));
  animation: burst-heart 0.72s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.burst-ray {
  position: absolute;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--primary-color);
  box-shadow: 0 0 8px var(--accent-color);
  transform: rotate(calc(var(--ray-idx) * 45deg)) translateY(-22px);
  animation: burst-particle 0.68s ease-out forwards;
}

@keyframes burst-heart {
  0% {
    transform: scale(0.35);
    opacity: 0;
  }
  32% {
    transform: scale(1.22);
    opacity: 1;
  }
  70% {
    transform: scale(0.98);
    opacity: 1;
  }
  100% {
    transform: scale(1.3);
    opacity: 0;
  }
}

@keyframes burst-particle {
  0% {
    transform: rotate(calc(var(--ray-idx) * 45deg)) translateY(-16px) scale(0.8);
    opacity: 1;
  }
  100% {
    transform: rotate(calc(var(--ray-idx) * 45deg)) translateY(-76px) scale(0.15);
    opacity: 0;
  }
}

.burst-pop-enter-active,
.burst-pop-leave-active {
  transition: opacity 0.2s ease;
}
.burst-pop-enter-from,
.burst-pop-leave-to {
  opacity: 0;
}

/* ==================== Caption & Live Lyric ==================== */
.track-caption {
  width: 100%;
  text-align: center;
  padding: 0 12px;
}

.caption-title {
  font-size: $font-size-xl;
  font-weight: $font-weight-bold;
  margin-bottom: 4px;
}

.caption-artist {
  font-size: $font-size-sm;
  color: $text-secondary;
}

.caption-tags {
  display: flex;
  justify-content: center;
  gap: 6px;
  margin-top: 8px;
}

.meta-badge {
  font-size: 10px;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid $border-color-light;
  color: $text-secondary;
}

.live-lyric-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  max-width: 90%;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid rgba(var(--primary-color-rgb), 0.24);
  font-size: 12px;
  color: $text-primary;
  transition: transform $transition-fast;

  &:active {
    transform: scale(0.97);
  }
}

.live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--gradient-primary);
  flex-shrink: 0;
  box-shadow: 0 0 8px rgba(var(--primary-color-rgb), 0.7);
}

.live-text {
  min-width: 0;
}

.visualizer-tap-wrap {
  width: 100%;
  display: flex;
  justify-content: center;
  cursor: pointer;
}

.visualizer-canvas {
  width: 100%;
  max-width: 340px;
  height: 52px;

  &.is-orbit-slot {
    width: 88px;
    height: 88px;
    max-width: 88px;
  }
}

/* ==================== Lyrics Stage ==================== */
.lyrics-stage {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.lyrics-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 4px 2px 8px;
  flex-wrap: wrap;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 6px;
}

.lyric-source-chip {
  font-size: 10px;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--surface-subtle);
  color: $text-secondary;
}

.tool-chip-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--surface-subtle);
  color: $text-secondary;

  &.active {
    background: rgba(var(--primary-color-rgb), 0.2);
    color: $primary-color;
  }
}

.offset-group {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  background: var(--surface-subtle);
  padding: 2px 4px;
  gap: 2px;
}

.offset-btn,
.offset-val {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 999px;
  color: $text-secondary;
  font-variant-numeric: tabular-nums;
}

.offset-val.modified {
  color: $primary-color;
  font-weight: $font-weight-semibold;
}

.tool-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--surface-subtle);
  color: $text-secondary;

  &.danger {
    color: $error-color;
  }
}

.plain-scroll {
  padding: 12px 6px;
}

.plain-hint {
  text-align: center;
  font-size: 11px;
  color: $text-muted;
  margin-bottom: 14px;
}

.plain-lyrics-list {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding-bottom: 40px;
}

.plain-lyric-line {
  text-align: center;
  font-size: $font-size-base;
  line-height: 1.65;
  color: $text-primary;
  opacity: 0.9;
}

.empty-lyrics-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 4px;
}

.tab-active {
  color: $primary-color;
}

.lyrics-scroll-area {
  flex: 1;
  overflow-y: auto;
  mask-image: linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%);
}

.lyrics-list {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 36vh 8px;
  gap: 16px;
}

.lyric-line {
  text-align: center;
  padding: 4px 12px;
  transition: transform 0.25s ease, color 0.25s ease, opacity 0.25s ease;
  opacity: 0.55;

  .lyric-main {
    font-size: $font-size-md;
    line-height: 1.5;
    color: $text-secondary;
  }

  .lyric-trans {
    font-size: $font-size-sm;
    color: $text-muted;
    margin-top: 3px;
  }

  &.active {
    opacity: 1;
    transform: scale(1.06);

    .lyric-main {
      color: $text-primary;
      font-weight: $font-weight-semibold;
    }

    .lyric-trans {
      color: $text-secondary;
    }
  }
}

.lyrics-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-align: center;

  .empty-icon {
    color: $text-muted;
  }

  .empty-text {
    color: $text-secondary;
    font-size: $font-size-sm;
  }
}

/* ==================== Bottom Footer & Interactive Scrubber ==================== */
.player-footer {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 6px;
}

.progress-section {
  display: flex;
  align-items: center;
  gap: 10px;
}

.time-label {
  font-size: 11px;
  color: $text-secondary;
  font-variant-numeric: tabular-nums;
  min-width: 38px;
  text-align: center;
}

.seek-slider-wrap {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  height: 22px;
}

.scrub-tooltip {
  position: absolute;
  bottom: calc(100% + 6px);
  transform: translateX(-50%);
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--gradient-primary);
  color: #fff;
  font-size: 11px;
  font-weight: $font-weight-semibold;
  font-variant-numeric: tabular-nums;
  box-shadow: $shadow-glow;
  pointer-events: none;
  white-space: nowrap;
}

.seek-slider {
  width: 100%;
  appearance: none;
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(
    to right,
    var(--primary-color) 0%,
    var(--accent-color) var(--progress, 0%),
    var(--surface-subtle) var(--progress, 0%)
  );
  outline: none;
  transition: height 0.15s ease;

  &.active {
    height: 7px;
  }

  &::-webkit-slider-thumb {
    appearance: none;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 10px rgba(var(--primary-color-rgb), 0.78);
  }
}

.primary-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 6px;
}

.ctrl-skip {
  width: 48px;
  height: 48px;
}

.play-fab {
  width: 66px;
  height: 66px;
  border-radius: 50%;
  background: $gradient-primary;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.32),
    $shadow-glow-strong;
  transition: transform var(--transition-spring);

  &:active {
    transform: scale(0.91);
  }
}

.play-icon-nudge {
  margin-left: 2px;
}

.queue-btn {
  position: relative;
}

.queue-badge {
  position: absolute;
  top: 2px;
  inset-inline-end: 0;
  font-size: 9px;
  padding: 1px 5px;
  border-radius: 999px;
  background: $primary-color;
  color: #fff;
}

.secondary-controls {
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 0 24px;
}

.volume-control-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.vol-active {
  color: $primary-color;
}

.volume-popover {
  position: absolute;
  bottom: calc(100% + 10px);
  inset-inline-end: -8px;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 999px;
  min-width: 196px;
}

.vol-mute-btn {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
}

.volume-slider {
  flex: 1;
  min-width: 92px;
  appearance: none;
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(
    to right,
    var(--primary-color) var(--vol-progress, 85%),
    var(--surface-subtle) var(--vol-progress, 85%)
  );
  outline: none;

  &::-webkit-slider-thumb {
    appearance: none;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 6px rgba(var(--primary-color-rgb), 0.7);
  }
}

.vol-percent {
  font-size: 11px;
  color: $text-secondary;
  font-variant-numeric: tabular-nums;
  min-width: 32px;
  text-align: end;
}

.fav-active {
  color: $accent-color;
}
</style>
