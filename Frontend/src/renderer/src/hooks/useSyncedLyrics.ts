import { usePlayerStore } from '@/store/player.store'
import { parseLrc, type LyricLine } from '@/utils/lrc-parser'
import { computed, ref, watch } from 'vue'

const PLACEHOLDER_LYRIC_PATTERNS: readonly RegExp[] = [
  /酷狗音乐/,
  /就是歌多/,
  /网易云音乐/,
  /qq\s*音乐/i,
  /酷我音乐/,
  /咪咕音乐/,
  /虾米音乐/,
  /纯音乐[，,\s]*请欣赏/,
  /没有填词的纯音乐/,
  /该歌曲为纯音乐/,
  /暂无歌词/,
  /^no\s+lyrics?$/i,
  /^instrumental$/i
]

const MAX_LYRICS_CACHE = 24
const parsedLyricsCache = new Map<string, LyricLine[]>()

function setCachedLyrics(path: string, lines: LyricLine[]): void {
  if (parsedLyricsCache.has(path)) {
    parsedLyricsCache.delete(path)
  } else if (parsedLyricsCache.size >= MAX_LYRICS_CACHE) {
    const oldestKey = parsedLyricsCache.keys().next().value
    if (typeof oldestKey === 'string') {
      parsedLyricsCache.delete(oldestKey)
    }
  }
  parsedLyricsCache.set(path, lines)
}

export function isPlaceholderLyricLine(text: string): boolean {
  const trimmed = text.trim()
  if (!trimmed) return true
  return PLACEHOLDER_LYRIC_PATTERNS.some((pattern) => pattern.test(trimmed))
}

/**
 * 同步歌词加载（带 LRU 缓存）、占位水印过滤与二分定位当前高亮行 Hook
 */
export function useSyncedLyrics(getCurrentTime?: () => number) {
  const playerStore = usePlayerStore()

  const lyrics = ref<LyricLine[]>([])
  const isLoadingLyrics = ref(false)
  let loadSeq = 0

  watch(
    () => [playerStore.currentSong?.id, playerStore.currentSong?.lyrics_path] as const,
    async ([, lyricsPath]) => {
      const seq = ++loadSeq
      lyrics.value = []

      if (!lyricsPath) {
        isLoadingLyrics.value = false
        return
      }

      const cached = parsedLyricsCache.get(lyricsPath)
      if (cached) {
        setCachedLyrics(lyricsPath, cached)
        lyrics.value = cached
        isLoadingLyrics.value = false
        return
      }

      isLoadingLyrics.value = true
      try {
        const content = await window.electron?.dialog?.readFile?.(lyricsPath)
        if (seq !== loadSeq) return
        if (content) {
          const parsed = parseLrc(content)
          setCachedLyrics(lyricsPath, parsed)
          lyrics.value = parsed
        }
      } catch (error) {
        if (seq === loadSeq) {
          console.error('[useSyncedLyrics] 加载歌词失败:', error)
          lyrics.value = []
        }
      } finally {
        if (seq === loadSeq) {
          isLoadingLyrics.value = false
        }
      }
    },
    { immediate: true }
  )

  const effectiveLyrics = computed(() =>
    lyrics.value.filter((line) => !isPlaceholderLyricLine(line.text))
  )

  const hasValidLyrics = computed(() => effectiveLyrics.value.length > 0)

  const hasTranslations = computed(() =>
    effectiveLyrics.value.some((line) => Boolean(line.translation))
  )

  const currentLineIndex = computed(() => {
    const list = effectiveLyrics.value
    const len = list.length
    if (len === 0) return -1
    const current = getCurrentTime ? getCurrentTime() : playerStore.currentTime
    // 二分查找最后一个 time <= current 的歌词行
    let low = 0
    let high = len - 1
    let result = 0
    while (low <= high) {
      const mid = (low + high) >> 1
      if (list[mid].time <= current) {
        result = mid
        low = mid + 1
      } else {
        high = mid - 1
      }
    }
    return result
  })

  const prevLine = computed<LyricLine | null>(() => {
    return currentLineIndex.value > 0 ? effectiveLyrics.value[currentLineIndex.value - 1] : null
  })

  const activeLine = computed<LyricLine | null>(() => {
    return currentLineIndex.value >= 0 ? effectiveLyrics.value[currentLineIndex.value] : null
  })

  const nextLine = computed<LyricLine | null>(() => {
    const idx = currentLineIndex.value
    return idx >= 0 && idx < effectiveLyrics.value.length - 1
      ? effectiveLyrics.value[idx + 1]
      : null
  })

  return {
    lyrics,
    effectiveLyrics,
    hasValidLyrics,
    hasTranslations,
    isLoadingLyrics,
    currentLineIndex,
    prevLine,
    activeLine,
    nextLine
  }
}
