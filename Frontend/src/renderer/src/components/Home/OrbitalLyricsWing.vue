<template>
  <div class="orbital-lyrics-wing craft-surface" :class="{ 'is-light': isLight }">
    <!-- 顶部标题栏：星轨诗行 + 译文切换 / 歌词舞台入口 -->
    <div class="lyrics-wing-header">
      <div class="lyrics-wing-title-wrap">
        <span
          class="lyrics-wing-dot"
          :class="{ live: playerStore.isPlaying && hasValidLyrics }"
          aria-hidden="true"
        ></span>
        <h3 class="lyrics-wing-title">
          {{ $t('home.orbital.orbitalLyrics') }}
        </h3>
      </div>

      <div class="lyrics-wing-actions">
        <button
          v-if="hasValidLyrics && hasTranslations"
          type="button"
          class="lyrics-action-pill"
          :class="{ active: showTranslation }"
          :aria-pressed="showTranslation"
          @click="showTranslation = !showTranslation"
        >
          {{ $t('lyrics.toggleTranslation') }}
        </button>

        <el-tooltip
          v-if="playerStore.currentSong"
          :content="$t('nav.lyrics')"
          placement="top"
          :show-after="240"
        >
          <button
            type="button"
            class="lyrics-stage-pill"
            :class="{ active: playerStore.showLyrics }"
            :aria-label="$t('nav.lyrics')"
            @click="playerStore.toggleLyrics"
          >
            <el-icon><LyricsStageIcon /></el-icon>
          </button>
        </el-tooltip>
      </div>
    </div>

    <!-- 同步滚动歌词流 -->
    <div
      v-if="hasValidLyrics"
      ref="viewportRef"
      class="lyrics-wing-viewport"
      @wheel.passive="handleUserScrollIntent"
      @touchstart.passive="handleUserScrollIntent"
    >
      <div class="lyrics-wing-list">
        <button
          v-for="(line, idx) in effectiveLyrics"
          :key="`${idx}-${line.time}`"
          :ref="(el) => setLineRef(el, idx)"
          type="button"
          class="orbital-lyric-line"
          :class="{
            active: idx === currentLineIndex,
            near: currentLineIndex >= 0 && Math.abs(idx - currentLineIndex) === 1
          }"
          v-tooltip="$t('lyrics.clickLineToSeek')"
          @click="handleSeekToLine(line.time)"
        >
          <span class="lyric-line-main">{{ line.text }}</span>
          <span v-if="showTranslation && line.translation" class="lyric-line-trans">
            {{ line.translation }}
          </span>
        </button>
      </div>
    </div>

    <!-- 歌词文件异步读取占位，避免瞬时闪烁无歌词提示 -->
    <div v-else-if="isLoadingLyrics" class="lyrics-wing-loading" aria-hidden="true"></div>

    <!-- 无同步歌词 / 待机状态 -->
    <div v-else class="lyrics-wing-empty">
      <div class="empty-lyrics-orb" aria-hidden="true">
        <el-icon><LyricsStageIcon /></el-icon>
      </div>
      <p class="empty-lyrics-title">{{ $t('lyrics.noLyrics') }}</p>
      <p class="empty-lyrics-hint">
        {{ playerStore.currentSong ? $t('home.orbital.noLyricsHint') : $t('home.orbital.emptyQueueHint') }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LyricsStageIcon } from '@/components/Icons/LyricsStageIcon'
import { useAudio } from '@/hooks/useAudio'
import { isLowMemoryMode } from '@/hooks/useMemoryOptimization'
import { useSyncedLyrics } from '@/hooks/useSyncedLyrics'
import { usePlayerStore } from '@/store/player.store'
import { nextTick, onUnmounted, ref, watch, type ComponentPublicInstance } from 'vue'

const props = withDefaults(
  defineProps<{
    currentTime?: number
    isLight?: boolean
  }>(),
  {
    currentTime: undefined,
    isLight: false
  }
)

const playerStore = usePlayerStore()
const { seek } = useAudio(false)
const {
  effectiveLyrics,
  hasValidLyrics,
  hasTranslations,
  isLoadingLyrics,
  currentLineIndex
} = useSyncedLyrics(() => props.currentTime ?? playerStore.currentTime)

const showTranslation = ref(true)
const viewportRef = ref<HTMLElement | null>(null)
const lineRefs = new Map<number, HTMLElement>()
const isUserScrolling = ref(false)
let resumeScrollTimer: number | null = null
let resizeObserver: ResizeObserver | null = null

const setLineRef = (el: Element | ComponentPublicInstance | null, idx: number) => {
  if (el instanceof HTMLElement) {
    lineRefs.set(idx, el)
  } else {
    lineRefs.delete(idx)
  }
}

const clearResumeTimer = () => {
  if (resumeScrollTimer !== null) {
    clearTimeout(resumeScrollTimer)
    resumeScrollTimer = null
  }
}

const scrollToActiveLine = (immediate = false) => {
  const viewport = viewportRef.value
  const activeEl = lineRefs.get(currentLineIndex.value)
  if (!viewport || !activeEl) return

  const viewportRect = viewport.getBoundingClientRect()
  const activeRect = activeEl.getBoundingClientRect()
  if (viewport.clientHeight <= 0 || activeRect.height <= 0) return

  const relativeTop = activeRect.top - viewportRect.top + viewport.scrollTop
  const targetTop = Math.max(0, relativeTop - (viewport.clientHeight - activeRect.height) / 2)

  viewport.scrollTo({
    top: targetTop,
    behavior: immediate || isLowMemoryMode.value ? 'auto' : 'smooth'
  })
}

const handleUserScrollIntent = () => {
  isUserScrolling.value = true
  clearResumeTimer()
  resumeScrollTimer = window.setTimeout(() => {
    isUserScrolling.value = false
    resumeScrollTimer = null
    scrollToActiveLine(false)
  }, 2600)
}

const handleSeekToLine = (time: number) => {
  const dur = playerStore.duration
  const fallback = playerStore.currentSong?.duration
  const effectiveDuration =
    dur > 0 && Number.isFinite(dur) ? dur : fallback && fallback > 0 && Number.isFinite(fallback) ? fallback : 0
  if (effectiveDuration <= 0) return

  clearResumeTimer()
  isUserScrolling.value = false
  playerStore.setCurrentTime(time)
  seek(time)
  nextTick(() => {
    scrollToActiveLine(false)
  })
}

watch(
  viewportRef,
  (el) => {
    resizeObserver?.disconnect()
    resizeObserver = null
    if (el && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        scrollToActiveLine(true)
      })
      resizeObserver.observe(el)
    }
  },
  { flush: 'post' }
)

watch(currentLineIndex, () => {
  if (isUserScrolling.value) return
  nextTick(() => {
    scrollToActiveLine(false)
  })
})

watch(effectiveLyrics, () => {
  clearResumeTimer()
  isUserScrolling.value = false
  nextTick(() => {
    scrollToActiveLine(true)
  })
})

watch(showTranslation, () => {
  nextTick(() => {
    scrollToActiveLine(true)
  })
})

onUnmounted(() => {
  clearResumeTimer()
  resizeObserver?.disconnect()
  resizeObserver = null
  lineRefs.clear()
})
</script>

<style lang="scss" scoped>
.orbital-lyrics-wing {
  min-width: 0;
  height: 256px;
  padding: 16px;
  border-radius: var(--surface-radius);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.lyrics-wing-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 10px;
  flex-shrink: 0;
}

.lyrics-wing-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.lyrics-wing-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent-color);
  opacity: 0.68;
  flex-shrink: 0;
  transition: opacity 0.2s ease, box-shadow 0.2s ease;

  &.live {
    opacity: 1;
    box-shadow: 0 0 8px rgba(var(--accent-color-rgb), 0.78);
    animation: lyrics-wing-pulse 1.5s ease-in-out infinite;
  }
}

.lyrics-wing-title {
  margin: 0;
  font-size: $font-size-sm;
  font-weight: $font-weight-semibold;
  color: $text-primary;
  line-height: 1.25;
  overflow-wrap: break-word;
}

.lyrics-wing-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  margin-inline-start: auto;
}

.lyrics-action-pill,
.lyrics-stage-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 26px;
  border-radius: 9999px;
  border: 1px solid var(--surface-border);
  background: rgba(var(--bg-secondary-rgb), 0.42);
  color: $text-secondary;
  font-size: 11px;
  font-weight: $font-weight-medium;
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover,
  &.active {
    color: var(--primary-color);
    border-color: rgba(var(--primary-color-rgb), 0.45);
    background: rgba(var(--primary-color-rgb), 0.14);
  }
}

.lyrics-action-pill {
  padding: 0 10px;
}

.lyrics-stage-pill {
  width: 26px;
  padding: 0;
  font-size: 13px;
}

.lyrics-wing-viewport {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: none;
  -ms-overflow-style: none;
  -webkit-mask-image: linear-gradient(
    to bottom,
    transparent 0%,
    #000 18%,
    #000 82%,
    transparent 100%
  );
  mask-image: linear-gradient(
    to bottom,
    transparent 0%,
    #000 18%,
    #000 82%,
    transparent 100%
  );

  &::-webkit-scrollbar {
    display: none;
  }
}

.lyrics-wing-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 66px 2px;
}

.orbital-lyric-line {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  padding-block: 6px;
  padding-inline-start: 14px;
  padding-inline-end: 10px;
  border: none;
  border-radius: 12px;
  background: transparent;
  color: $text-muted;
  text-align: start;
  cursor: pointer;
  opacity: 0.54;
  transition:
    opacity 0.22s ease,
    color 0.22s ease,
    background 0.22s ease,
    transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);

  &::before {
    content: '';
    position: absolute;
    inset-inline-start: 4px;
    top: 8px;
    bottom: 8px;
    width: 2.5px;
    border-radius: 9999px;
    background: linear-gradient(180deg, var(--primary-color), var(--accent-color));
    opacity: 0;
    transform: scaleY(0.5);
    transition: opacity 0.22s ease, transform 0.22s ease;
  }

  .lyric-line-main {
    font-size: 12.5px;
    font-weight: $font-weight-medium;
    line-height: 1.45;
    word-break: break-word;
  }

  .lyric-line-trans {
    font-size: 11px;
    line-height: 1.38;
    color: $text-secondary;
    opacity: 0.85;
    word-break: break-word;
  }

  &:hover {
    opacity: 0.9;
    background: rgba(var(--primary-color-rgb), 0.08);
    color: $text-primary;
  }

  &.near {
    opacity: 0.78;
    color: $text-secondary;
  }

  &.active {
    opacity: 1;
    color: $text-primary;
    background: rgba(var(--primary-color-rgb), 0.12);

    &::before {
      opacity: 1;
      transform: scaleY(1);
    }

    .lyric-line-main {
      font-size: $font-size-sm;
      font-weight: $font-weight-bold;
      text-shadow: 0 0 14px rgba(var(--primary-color-rgb), 0.36);
    }

    .lyric-line-trans {
      color: var(--primary-color);
      opacity: 0.92;
    }
  }
}

.lyrics-wing-loading {
  flex: 1;
  min-height: 0;
}

.lyrics-wing-empty {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 10px;
  text-align: center;

  .empty-lyrics-orb {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1px solid rgba(var(--primary-color-rgb), 0.28);
    background: rgba(var(--primary-color-rgb), 0.12);
    color: var(--primary-color);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    margin-bottom: 2px;
  }

  .empty-lyrics-title {
    margin: 0;
    font-size: $font-size-xs;
    font-weight: $font-weight-semibold;
    color: $text-secondary;
  }

  .empty-lyrics-hint {
    margin: 0;
    font-size: 11px;
    line-height: 1.45;
    color: $text-muted;
  }
}

.orbital-lyrics-wing.is-light {
  .orbital-lyric-line.active .lyric-line-main {
    text-shadow: none;
  }
}

@keyframes lyrics-wing-pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(0.76);
    opacity: 0.45;
  }
}
</style>
