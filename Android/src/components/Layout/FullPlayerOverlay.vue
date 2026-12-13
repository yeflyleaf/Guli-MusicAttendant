<template>
  <transition name="player-slide">
    <div v-if="playerStore.showFullPlayer && playerStore.currentSong" class="full-player">
      <div
        v-if="coverUrl"
        class="blurred-cover-bg"
        :style="{ backgroundImage: `url('${coverUrl}')` }"
      ></div>
      <div class="bg-scrim"></div>

      <!-- Top Header -->
      <header class="player-header">
        <button
          type="button"
          class="icon-btn"
          :aria-label="$t('common.close')"
          @click="playerStore.closeFullPlayer()"
        >
          <ChevronDown :size="24" />
        </button>

        <div class="header-actions">
          <button
            type="button"
            class="icon-btn timer-btn"
            :class="{ active: hasActiveTimer }"
            :aria-label="$t('android.sleepTimer')"
            @click="emit('openSleepTimer')"
          >
            <Timer :size="20" />
            <span v-if="playerStore.sleepTimerRemaining > 0" class="timer-badge">
              {{ Math.ceil(playerStore.sleepTimerRemaining / 60) }}
            </span>
          </button>
          <button
            type="button"
            class="icon-btn"
            :aria-label="$t('common.moreActions')"
            @click="emit('openSongActions')"
          >
            <MoreVertical :size="20" />
          </button>
        </div>
      </header>

      <!-- Stage Switch Tabs -->
      <div class="stage-tabs">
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

      <!-- Center Stage -->
      <div class="player-stage">
        <!-- Artwork & Visualizer -->
        <div
          v-show="playerStore.playerTab === 'artwork'"
          class="artwork-stage"
          @click="playerStore.playerTab = 'lyrics'"
        >
          <div class="cover-frame" :class="{ playing: playerStore.isPlaying }">
            <img
              v-if="coverUrl"
              :src="coverUrl"
              :alt="playerStore.currentSong.title"
            />
            <div v-else class="cover-placeholder">
              <Disc3 :size="86" />
            </div>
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

          <canvas
            v-if="settingsStore.visualizerEnabled"
            ref="visualizerCanvas"
            class="visualizer-canvas"
          ></canvas>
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
          <input
            type="range"
            dir="ltr"
            min="0"
            max="100"
            step="0.2"
            :value="sliderValue"
            class="seek-slider"
            :style="{ '--progress': `${sliderValue}%` }"
            @input="onSeekInput"
            @change="onSeekCommit"
          />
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
            <component :is="playModeIcon" :size="22" />
          </button>

          <button
            type="button"
            class="icon-btn ctrl-skip"
            :disabled="!playerStore.hasPrevious"
            :aria-label="$t('player.previous')"
            @click="playerStore.previous()"
          >
            <SkipBack :size="26" />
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
            <SkipForward :size="26" />
          </button>

          <button
            type="button"
            class="icon-btn queue-btn"
            :aria-label="$t('player.playQueue')"
            @click="playerStore.toggleQueue()"
          >
            <ListMusic :size="22" />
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

            <transition name="fade-scale">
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
  ChevronDown,
  Disc3,
  FilePenLine,
  FileText,
  FileUp,
  FolderPlus,
  FolderSearch,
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
import { latestVisualizerFrame } from '@/composables/useAudioEngine'
import { showConfirm } from '@/composables/useConfirm'
import { triggerLightHaptic } from '@/composables/useHaptics'
import { isLowMemoryMode } from '@/composables/useMemoryOptimization'
import { useOverlaySheets } from '@/composables/useOverlaySheets'
import { showToast } from '@/composables/useToast'
import { audioBridge, isNativeAndroid, musicBridge } from '@/services/bridge'
import { resolveCoverUrl } from '@/services/media-url'
import { useLibraryStore } from '@/stores/library.store'
import { usePlayerStore } from '@/stores/player.store'
import { useSettingsStore } from '@/stores/settings.store'
import type { LyricSource } from '@/types/music'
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

// ==================== Seek Slider ====================
const isDragging = ref(false)
const dragProgress = ref(0)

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
const freqValues = new Float32Array(VIS_BIN_COUNT)
const waveValues = new Float32Array(VIS_BIN_COUNT).fill(128)
const peakCaps = new Float32Array(VIS_BAR_COUNT)
let webFreqBuf: Uint8Array<ArrayBuffer> | null = null
let webWaveBuf: Uint8Array<ArrayBuffer> | null = null
let cachedPrimaryRgb = '250, 45, 72'
let cachedSecondaryRgb = '168, 85, 247'

function resolveVisualizerPalette() {
  if (typeof document === 'undefined') return
  const rootStyles = getComputedStyle(document.documentElement)
  cachedPrimaryRgb = rootStyles.getPropertyValue('--primary-color-rgb').trim() || '250, 45, 72'
  cachedSecondaryRgb = rootStyles.getPropertyValue('--secondary-color-rgb').trim() || '168, 85, 247'
}

function stopVisualizer() {
  if (visRafId !== null) {
    cancelAnimationFrame(visRafId)
    visRafId = null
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

  // Smooth decay toward resting baseline when paused or waiting for frames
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
  const cssW = Math.max(220, Math.floor(rect.width || 320))
  const cssH = Math.max(48, Math.floor(rect.height || 54))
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

    const primaryRgb = cachedPrimaryRgb
    const secondaryRgb = cachedSecondaryRgb
    const style = settingsStore.visualizationStyle

    if (style === 'wave') {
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
      // Default: 'bars' (48 vertical rounded gradient bars)
      const gap = 2.5
      const barW = Math.max(2, (w - gap * (VIS_BAR_COUNT - 1)) / VIS_BAR_COUNT)
      const grad = ctx.createLinearGradient(0, h, 0, 0)
      grad.addColorStop(0, `rgba(${primaryRgb}, 0.42)`)
      grad.addColorStop(1, `rgba(${primaryRgb}, 0.98)`)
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
  () => settingsStore.theme,
  () => {
    void nextTick(() => resolveVisualizerPalette())
  },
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
      isLowMemoryMode.value,
    ] as const,
  async ([show, tab, playing, enabled, fps, _style, lowMem]) => {
    const normalizedFps = normalizeFrameRate(fps)
    const activeNativeCapture = show && tab === 'artwork' && playing && enabled && !lowMem
    void audioBridge.plugin.setVisualizerEnabled({
      enabled: activeNativeCapture,
      fps: normalizedFps,
    })

    if (show && tab === 'artwork' && enabled && !lowMem) {
      await nextTick()
      if (visRafId === null) {
        drawVisualizer()
      }
    } else {
      stopVisualizer()
    }
  },
  { immediate: true },
)

onUnmounted(() => {
  closeVolumePopover()
  stopVisualizer()
  void audioBridge.plugin.setVisualizerEnabled({ enabled: false, fps: DEFAULT_FRAME_RATE })
  if (userScrollTimer) clearTimeout(userScrollTimer)
  if (lyricCalibrateTimer) clearTimeout(lyricCalibrateTimer)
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
  padding: calc(var(--safe-top) + 8px) 18px calc(var(--safe-bottom) + 16px);
  overflow: hidden;
}

.blurred-cover-bg {
  position: absolute;
  inset: -40px;
  background-size: cover;
  background-position: center;
  filter: blur(55px) saturate(1.25);
  opacity: 0.42;
  z-index: 0;
}

.bg-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.35) 0%, rgba(0, 0, 0, 0.72) 100%);
  z-index: 0;
}

:global(html.light) .bg-scrim {
  background: rgba(248, 250, 252, 0.78);
  backdrop-filter: blur(18px);
}

.player-header,
.stage-tabs,
.player-stage,
.player-footer {
  position: relative;
  z-index: 1;
}

.player-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 44px;
}

.header-actions {
  display: flex;
  align-items: center;
}

.timer-btn {
  position: relative;

  &.active {
    color: $primary-color;
  }
}

.timer-badge {
  position: absolute;
  top: 2px;
  inset-inline-end: 2px;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 4px;
  border-radius: 999px;
  background: $primary-color;
  color: #fff;
}

.stage-tabs {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin: 8px 0 6px;
}

.tab-pill {
  padding: 5px 14px;
  border-radius: 999px;
  font-size: $font-size-xs;
  color: $text-secondary;
  background: var(--surface-subtle);
  transition: all $transition-fast;

  &.active {
    color: #fff;
    background: $gradient-primary;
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
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  padding: 8px 0;
}

.cover-frame {
  width: min(68vw, 270px);
  height: min(68vw, 270px);
  border-radius: 26px;
  overflow: hidden;
  background: $gradient-card;
  box-shadow: $shadow-lg;
  border: 1px solid $border-color;
  transition: transform 0.35s ease, box-shadow 0.35s ease;

  &.playing {
    box-shadow: $shadow-glow-strong;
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
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--surface-subtle);
  color: $text-secondary;
}

.visualizer-canvas {
  width: 100%;
  max-width: 340px;
  height: 54px;
}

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
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--surface-subtle);
  color: $text-secondary;
}

.tool-chip-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--surface-subtle);
  color: $text-secondary;

  &.active {
    background: rgba(var(--primary-color-rgb), 0.18);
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
  width: 26px;
  height: 26px;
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

.player-footer {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 8px;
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

.seek-slider {
  flex: 1;
  appearance: none;
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(
    to right,
    var(--primary-color) var(--progress, 0%),
    var(--surface-subtle) var(--progress, 0%)
  );
  outline: none;

  &::-webkit-slider-thumb {
    appearance: none;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 8px rgba(var(--primary-color-rgb), 0.7);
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
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: $gradient-primary;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: $shadow-glow;
  transition: transform $transition-fast;

  &:active {
    transform: scale(0.93);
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
  padding: 1px 4px;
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
