/**
 * 播放器状态管理
 * - 使用 shallowRef 避免千级播放队列产生深层 Proxy 开销
 * - 拆分轻量化持久化快照：进度/音量/模式单独存储 (~120B)，队列仅保存 ID 与路径且仅在结构变更时写入
 */
import type { Music } from '../types/music'
import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'

export type PlayMode = 'sequence' | 'loop' | 'single' | 'random'

const STORAGE_QUEUE_KEY = 'player_queue_v2'
const STORAGE_PROGRESS_KEY = 'player_progress_v2'
const STORAGE_LEGACY_KEY = 'player_status'
const MAX_PERSISTED_QUEUE = 1000

interface QueueSnapshotV2 {
  version: 2
  queueIds: number[]
  queuePaths: string[]
  originalQueueIds?: number[]
  originalQueuePaths?: string[]
  playMode: PlayMode
}

interface ProgressSnapshotV2 {
  version: 2
  currentSongId: number | null
  currentSongPath: string | null
  currentIndex: number
  currentTime: number
  playMode: PlayMode
  volume: number
  isMuted: boolean
}

function shuffleArray<T>(array: readonly T[]): T[] {
  const arr = array.slice()
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export const usePlayerStore = defineStore('player', () => {
  // ==================== 浅层响应式核心状态 ====================
  const currentSong = shallowRef<Music | null>(null)
  const isPlaying = ref(false)
  const currentTime = ref(0)
  const duration = ref(0)
  const volume = ref(0.7)
  const isMuted = ref(false)
  const playMode = ref<PlayMode>('sequence')
  const queue = shallowRef<Music[]>([])
  const originalQueue = shallowRef<Music[]>([])
  const currentIndex = ref(-1)
  const playHistory = shallowRef<number[]>([])
  const showLyrics = ref(false)
  const showQueue = ref(false)
  const isLowMemoryMode = ref(false)
  const queueVersion = ref(0)

  let isQueueDirty = false

  // ==================== 计算属性 ====================
  const progress = computed(() => {
    if (duration.value === 0) return 0
    return (currentTime.value / duration.value) * 100
  })

  const hasPrevious = computed(() => {
    if (playMode.value === 'loop' || playMode.value === 'random') {
      return queue.value.length > 0
    }
    return currentIndex.value > 0
  })

  const hasNext = computed(() => {
    if (playMode.value === 'loop' || playMode.value === 'random') {
      return queue.value.length > 0
    }
    return currentIndex.value < queue.value.length - 1
  })

  const queueLength = computed(() => queue.value.length)

  const totalQueueDuration = computed(() =>
    queue.value.reduce((acc, song) => acc + (song.duration || 0), 0)
  )

  const isFavorite = computed(() => currentSong.value?.is_favorite === 1)

  // ==================== 内部辅助 ====================
  function markQueueChanged() {
    isQueueDirty = true
    queueVersion.value += 1
  }

  function recordPlay(musicId: number) {
    window.electron?.music?.incrementPlayCount(musicId).then(() => {
      import('./library.store').then(({ useLibraryStore }) => {
        const libraryStore = useLibraryStore()
        libraryStore.refreshRecentlyPlayed()
      })
    })
  }

  function resolveSongFromMaps(
    id: number | undefined,
    filePath: string | undefined,
    byId: Map<number, Music>,
    byPath: Map<string, Music>
  ): Music | undefined {
    if (filePath) {
      const hitByPath = byPath.get(filePath)
      if (hitByPath) return hitByPath
    }
    if (typeof id === 'number') {
      return byId.get(id)
    }
    return undefined
  }

  function applyFallbackRecentSong(recent: readonly Music[]) {
    if (recent.length > 0) {
      const recentSong = recent[0]
      currentSong.value = recentSong
      queue.value = [recentSong]
      originalQueue.value = [recentSong]
      currentIndex.value = 0
      currentTime.value = 0
      console.log('[Player] Falling back to most recent song:', recentSong.title)
    }
  }

  // ==================== 播放控制 Actions ====================
  async function play(song: Music, addToQueueFlag = true, skipValidation = false) {
    if (!skipValidation && window.electron?.dialog) {
      try {
        if (window.electron.dialog.validateMusicPath) {
          // 单次 IPC 同时返回文件存在性与文件夹归属
          const result = await window.electron.dialog.validateMusicPath(song.file_path)
          if (!result.valid) {
            window.dispatchEvent(
              new CustomEvent('music-path-validation-failed', {
                detail: {
                  song,
                  fileExists: result.fileExists,
                  musicFolders: result.musicFolders
                }
              })
            )
            return
          }
        } else {
          const fileExists = await window.electron.dialog.checkFileExists(song.file_path)
          if (!fileExists) {
            window.dispatchEvent(
              new CustomEvent('music-path-validation-failed', {
                detail: {
                  song,
                  fileExists: false,
                  musicFolders: await window.electron.settings.getMusicFolders()
                }
              })
            )
            return
          }
        }
      } catch (error) {
        console.error('[Player] Failed to validate music path:', error)
      }
    }

    if (addToQueueFlag) {
      let structuralChange = false
      if (!originalQueue.value.some((s) => s.id === song.id)) {
        originalQueue.value = [...originalQueue.value, song]
        structuralChange = true
      }
      const existingIdx = queue.value.findIndex((s) => s.id === song.id)
      if (existingIdx === -1) {
        queue.value = [...queue.value, song]
        currentIndex.value = queue.value.length - 1
        structuralChange = true
      } else {
        currentIndex.value = existingIdx
      }
      if (structuralChange) {
        markQueueChanged()
      }
    } else {
      const index = queue.value.findIndex((s) => s.id === song.id)
      if (index !== -1) {
        currentIndex.value = index
      }
    }

    currentSong.value = song
    isPlaying.value = true
    currentTime.value = 0

    recordPlay(song.id)
  }

  function playNow(song: Music) {
    console.log('[Player] Playing online music:', song.title)
    currentSong.value = song
    isPlaying.value = true
    currentTime.value = 0
  }

  function togglePlay() {
    if (!currentSong.value && queue.value.length > 0) {
      play(queue.value[0], false)
    } else {
      isPlaying.value = !isPlaying.value
    }
  }

  function pause() {
    isPlaying.value = false
  }

  function resume() {
    if (currentSong.value) {
      isPlaying.value = true
    }
  }

  function stop() {
    isPlaying.value = false
    currentTime.value = 0
  }

  function previous() {
    if (queue.value.length === 0) return

    if (currentIndex.value > 0) {
      currentIndex.value--
    } else if (playMode.value === 'loop' || playMode.value === 'random') {
      currentIndex.value = queue.value.length - 1
    } else {
      return
    }

    currentSong.value = queue.value[currentIndex.value]
    isPlaying.value = true
    currentTime.value = 0
    recordPlay(currentSong.value.id)
  }

  function next() {
    if (queue.value.length === 0) return

    if (playMode.value === 'single') {
      currentTime.value = 0
      isPlaying.value = true
      return
    }

    if (currentIndex.value < queue.value.length - 1) {
      currentIndex.value++
    } else if (playMode.value === 'loop' || playMode.value === 'random') {
      currentIndex.value = 0
    } else {
      isPlaying.value = false
      return
    }

    currentSong.value = queue.value[currentIndex.value]
    isPlaying.value = true
    currentTime.value = 0
    recordPlay(currentSong.value.id)
  }

  function setQueue(songs: Music[], startIndex = 0) {
    originalQueue.value = songs.slice()
    playHistory.value = []

    if (songs.length > 0 && startIndex >= 0 && startIndex < songs.length) {
      const startSong = songs[startIndex]
      if (playMode.value === 'random') {
        const remaining = songs.filter((s) => s.id !== startSong.id)
        queue.value = [startSong, ...shuffleArray(remaining)]
        currentIndex.value = 0
      } else {
        queue.value = songs.slice()
        currentIndex.value = startIndex
      }
      markQueueChanged()
      play(startSong, false)
    } else {
      queue.value = []
      currentIndex.value = -1
      markQueueChanged()
    }
  }

  function addToQueue(song: Music) {
    let changed = false
    if (!originalQueue.value.some((s) => s.id === song.id)) {
      originalQueue.value = [...originalQueue.value, song]
      changed = true
    }
    if (!queue.value.some((s) => s.id === song.id)) {
      queue.value = [...queue.value, song]
      changed = true
    }
    if (changed) {
      markQueueChanged()
    }
  }

  function insertPlayNext(song: Music) {
    if (queue.value.length === 0) {
      originalQueue.value = [song]
      queue.value = [song]
      currentIndex.value = 0
      markQueueChanged()
      play(song, false)
      return
    }

    if (currentSong.value && currentSong.value.id === song.id) {
      return
    }

    // 活跃队列
    const nextQueue = queue.value.slice()
    const oldIndex = nextQueue.findIndex((s) => s.id === song.id)
    if (oldIndex !== -1) {
      nextQueue.splice(oldIndex, 1)
      if (oldIndex < currentIndex.value) {
        currentIndex.value--
      }
    }
    const targetIndex = currentIndex.value + 1
    nextQueue.splice(targetIndex, 0, song)
    queue.value = nextQueue

    // 原始队列
    const nextOriginal = originalQueue.value.slice()
    let currentOrigIndex = currentSong.value
      ? nextOriginal.findIndex((s) => s.id === currentSong.value!.id)
      : -1
    const oldOrigIndex = nextOriginal.findIndex((s) => s.id === song.id)
    if (oldOrigIndex !== -1) {
      nextOriginal.splice(oldOrigIndex, 1)
      if (oldOrigIndex < currentOrigIndex) {
        currentOrigIndex--
      }
    }
    const targetOrigIndex = currentOrigIndex !== -1 ? currentOrigIndex + 1 : nextOriginal.length
    nextOriginal.splice(targetOrigIndex, 0, song)
    originalQueue.value = nextOriginal

    markQueueChanged()
  }

  function addToQueueBatch(songs: Music[]) {
    if (songs.length === 0) return

    const origIds = new Set(originalQueue.value.map((s) => s.id))
    const queueIds = new Set(queue.value.map((s) => s.id))
    const origToAdd: Music[] = []
    const queueToAdd: Music[] = []

    for (const song of songs) {
      if (!origIds.has(song.id)) {
        origIds.add(song.id)
        origToAdd.push(song)
      }
      if (!queueIds.has(song.id)) {
        queueIds.add(song.id)
        queueToAdd.push(song)
      }
    }

    if (origToAdd.length > 0) {
      originalQueue.value = [...originalQueue.value, ...origToAdd]
    }
    if (queueToAdd.length > 0) {
      queue.value = [...queue.value, ...queueToAdd]
    }
    if (origToAdd.length > 0 || queueToAdd.length > 0) {
      markQueueChanged()
    }
  }

  function removeFromQueue(songId: number) {
    const nextOriginal = originalQueue.value.filter((s) => s.id !== songId)
    if (nextOriginal.length !== originalQueue.value.length) {
      originalQueue.value = nextOriginal
    }

    const index = queue.value.findIndex((s) => s.id === songId)
    if (index === -1) return

    const nextQueue = queue.value.slice()
    nextQueue.splice(index, 1)
    queue.value = nextQueue

    if (index < currentIndex.value) {
      currentIndex.value--
    } else if (index === currentIndex.value) {
      if (nextQueue.length === 0) {
        currentSong.value = null
        isPlaying.value = false
        currentIndex.value = -1
      } else if (index >= nextQueue.length) {
        currentIndex.value = nextQueue.length - 1
        currentSong.value = nextQueue[currentIndex.value]
      } else {
        currentSong.value = nextQueue[currentIndex.value]
      }
    }

    markQueueChanged()
  }

  function reorderQueue(oldIndex: number, newIndex: number) {
    if (
      oldIndex < 0 ||
      newIndex < 0 ||
      oldIndex >= queue.value.length ||
      newIndex >= queue.value.length ||
      oldIndex === newIndex
    ) {
      return
    }

    const nextQueue = queue.value.slice()
    const [moved] = nextQueue.splice(oldIndex, 1)
    if (!moved) return
    nextQueue.splice(newIndex, 0, moved)
    queue.value = nextQueue

    if (currentIndex.value === oldIndex) {
      currentIndex.value = newIndex
    } else if (oldIndex < currentIndex.value && newIndex >= currentIndex.value) {
      currentIndex.value--
    } else if (oldIndex > currentIndex.value && newIndex <= currentIndex.value) {
      currentIndex.value++
    }

    if (playMode.value !== 'random') {
      originalQueue.value = nextQueue.slice()
    }

    markQueueChanged()
  }

  function clearQueue() {
    queue.value = []
    originalQueue.value = []
    currentSong.value = null
    currentIndex.value = -1
    isPlaying.value = false
    currentTime.value = 0
    playHistory.value = []
    markQueueChanged()
  }

  function setCurrentTime(time: number) {
    currentTime.value = time
  }

  function setDuration(nextDuration: number) {
    duration.value = nextDuration
  }

  function setVolume(nextVolume: number) {
    volume.value = Math.max(0, Math.min(1, nextVolume))
    if (volume.value > 0) {
      isMuted.value = false
    }
  }

  function toggleMute() {
    isMuted.value = !isMuted.value
  }

  function volumeUp(step = 0.05) {
    setVolume(Math.min(1, volume.value + step))
  }

  function volumeDown(step = 0.05) {
    setVolume(Math.max(0, volume.value - step))
  }

  function togglePlayMode() {
    const modes: PlayMode[] = ['sequence', 'loop', 'single', 'random']
    const idx = modes.indexOf(playMode.value)
    setPlayMode(modes[(idx + 1) % modes.length])
  }

  function setPlayMode(mode: PlayMode) {
    const oldMode = playMode.value
    playMode.value = mode

    if (mode === 'random' && oldMode !== 'random') {
      if (originalQueue.value.length === 0 && queue.value.length > 0) {
        originalQueue.value = queue.value.slice()
      }
      if (queue.value.length > 0) {
        const current = currentSong.value
        if (current) {
          const remaining = queue.value.filter((s) => s.id !== current.id)
          queue.value = [current, ...shuffleArray(remaining)]
          currentIndex.value = 0
        } else {
          queue.value = shuffleArray(queue.value)
          currentIndex.value = 0
        }
        markQueueChanged()
      }
    } else if (oldMode === 'random' && mode !== 'random') {
      if (originalQueue.value.length > 0) {
        const current = currentSong.value
        const restored = originalQueue.value.slice()
        queue.value = restored
        if (current) {
          const index = restored.findIndex((s) => s.id === current.id)
          currentIndex.value = index !== -1 ? index : 0
        }
        markQueueChanged()
      }
    }
  }

  function toggleLyrics() {
    if (!showLyrics.value) {
      showQueue.value = false
    }
    showLyrics.value = !showLyrics.value
  }

  function toggleQueue() {
    if (!showQueue.value) {
      showLyrics.value = false
    }
    showQueue.value = !showQueue.value
  }

  function updateSongFavorite(musicId: number, nextFavorite: boolean) {
    const flag: 0 | 1 = nextFavorite ? 1 : 0

    if (currentSong.value && currentSong.value.id === musicId) {
      currentSong.value = {
        ...currentSong.value,
        is_favorite: flag
      }
    }

    const qIdx = queue.value.findIndex((s) => s.id === musicId)
    if (qIdx !== -1 && queue.value[qIdx].is_favorite !== flag) {
      const nextQueue = queue.value.slice()
      nextQueue[qIdx] = { ...nextQueue[qIdx], is_favorite: flag }
      queue.value = nextQueue
    }

    const origIdx = originalQueue.value.findIndex((s) => s.id === musicId)
    if (origIdx !== -1 && originalQueue.value[origIdx].is_favorite !== flag) {
      const nextOrig = originalQueue.value.slice()
      nextOrig[origIdx] = { ...nextOrig[origIdx], is_favorite: flag }
      originalQueue.value = nextOrig
    }
  }

  function updateCurrentSongFavorite(nextFavorite: boolean) {
    if (currentSong.value) {
      updateSongFavorite(currentSong.value.id, nextFavorite)
    }
  }

  // ==================== 拆分轻量化持久化 ====================
  function saveQueueSnapshot() {
    const queueSlice =
      queue.value.length > MAX_PERSISTED_QUEUE
        ? queue.value.slice(0, MAX_PERSISTED_QUEUE)
        : queue.value

    const payload: QueueSnapshotV2 = {
      version: 2,
      queueIds: queueSlice.map((s) => s.id),
      queuePaths: queueSlice.map((s) => s.file_path),
      playMode: playMode.value
    }

    if (playMode.value === 'random') {
      const origSlice =
        originalQueue.value.length > MAX_PERSISTED_QUEUE
          ? originalQueue.value.slice(0, MAX_PERSISTED_QUEUE)
          : originalQueue.value
      payload.originalQueueIds = origSlice.map((s) => s.id)
      payload.originalQueuePaths = origSlice.map((s) => s.file_path)
    }

    try {
      localStorage.setItem(STORAGE_QUEUE_KEY, JSON.stringify(payload))
      isQueueDirty = false
    } catch (e) {
      console.error('[Player] Failed to save queue snapshot', e)
    }
  }

  function saveProgressSnapshot() {
    const payload: ProgressSnapshotV2 = {
      version: 2,
      currentSongId: currentSong.value?.id ?? null,
      currentSongPath: currentSong.value?.file_path ?? null,
      currentIndex: currentIndex.value,
      currentTime: currentTime.value,
      playMode: playMode.value,
      volume: volume.value,
      isMuted: isMuted.value
    }

    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(payload))
    } catch (e) {
      console.error('[Player] Failed to save progress snapshot', e)
    }
  }

  function savePlaybackStatus() {
    saveProgressSnapshot()
    if (isQueueDirty) {
      saveQueueSnapshot()
    }
  }

  async function restorePlaybackStatus() {
    const { useLibraryStore } = await import('./library.store')
    const libraryStore = useLibraryStore()

    const byId = new Map<number, Music>()
    const byPath = new Map<string, Music>()
    const registerSongs = (songs: readonly Music[]) => {
      for (const song of songs) {
        if (!byId.has(song.id)) byId.set(song.id, song)
        if (!byPath.has(song.file_path)) byPath.set(song.file_path, song)
      }
    }
    registerSongs(libraryStore.allMusic)
    registerSongs(libraryStore.favorites)
    registerSongs(libraryStore.recentlyPlayed)

    try {
      const queueRaw = localStorage.getItem(STORAGE_QUEUE_KEY)
      const progressRaw = localStorage.getItem(STORAGE_PROGRESS_KEY)

      // 优先读取轻量化 v2 快照
      if (queueRaw || progressRaw) {
        const queueData = queueRaw ? (JSON.parse(queueRaw) as Partial<QueueSnapshotV2>) : null
        const progressData = progressRaw
          ? (JSON.parse(progressRaw) as Partial<ProgressSnapshotV2>)
          : null

        const savedMode = progressData?.playMode ?? queueData?.playMode
        if (savedMode) playMode.value = savedMode
        if (typeof progressData?.volume === 'number') volume.value = progressData.volume
        if (typeof progressData?.isMuted === 'boolean') isMuted.value = progressData.isMuted

        const qIds = Array.isArray(queueData?.queueIds) ? queueData!.queueIds : []
        const qPaths = Array.isArray(queueData?.queuePaths) ? queueData!.queuePaths : []
        const origIds = Array.isArray(queueData?.originalQueueIds)
          ? queueData!.originalQueueIds
          : []
        const origPaths = Array.isArray(queueData?.originalQueuePaths)
          ? queueData!.originalQueuePaths
          : []

        // 补充查询可能已在本地隐藏但仍在队列中的歌曲
        const missingIds = new Set<number>()
        for (let i = 0; i < qIds.length; i++) {
          if (!resolveSongFromMaps(qIds[i], qPaths[i], byId, byPath) && typeof qIds[i] === 'number') {
            missingIds.add(qIds[i])
          }
        }
        for (let i = 0; i < origIds.length; i++) {
          if (
            !resolveSongFromMaps(origIds[i], origPaths[i], byId, byPath) &&
            typeof origIds[i] === 'number'
          ) {
            missingIds.add(origIds[i])
          }
        }
        if (missingIds.size > 0 && window.electron?.music?.getByIds) {
          const extraSongs = await window.electron.music.getByIds(Array.from(missingIds))
          registerSongs(extraSongs)
        }

        const validQueue: Music[] = []
        const count = Math.max(qIds.length, qPaths.length)
        for (let i = 0; i < count; i++) {
          const song = resolveSongFromMaps(qIds[i], qPaths[i], byId, byPath)
          if (song) validQueue.push(song)
        }

        if (validQueue.length > 0) {
          const validOriginal: Music[] = []
          if (origIds.length > 0 || origPaths.length > 0) {
            const origCount = Math.max(origIds.length, origPaths.length)
            for (let i = 0; i < origCount; i++) {
              const song = resolveSongFromMaps(origIds[i], origPaths[i], byId, byPath)
              if (song) validOriginal.push(song)
            }
          }

          queue.value = validQueue
          originalQueue.value = validOriginal.length > 0 ? validOriginal : validQueue.slice()

          let targetIndex = -1
          if (progressData?.currentSongPath) {
            targetIndex = validQueue.findIndex((s) => s.file_path === progressData.currentSongPath)
          }
          if (targetIndex === -1 && typeof progressData?.currentSongId === 'number') {
            targetIndex = validQueue.findIndex((s) => s.id === progressData.currentSongId)
          }
          if (
            targetIndex === -1 &&
            typeof progressData?.currentIndex === 'number' &&
            progressData.currentIndex >= 0 &&
            progressData.currentIndex < validQueue.length
          ) {
            targetIndex = progressData.currentIndex
          }

          if (targetIndex !== -1) {
            currentIndex.value = targetIndex
            currentSong.value = validQueue[targetIndex]
            if (typeof progressData?.currentTime === 'number') {
              currentTime.value = progressData.currentTime
            }
          } else {
            currentIndex.value = 0
            currentSong.value = validQueue[0]
            currentTime.value = 0
          }

          isQueueDirty = false
          console.log('[Player] Restored playback status from v2 snapshots:', {
            currentSong: currentSong.value?.title,
            queueLength: queue.value.length
          })
          return
        }

        applyFallbackRecentSong(libraryStore.recentlyPlayed)
        return
      }

      // 兼容旧版 player_status 并一次性迁移为轻量化 v2 快照
      const legacyStr = localStorage.getItem(STORAGE_LEGACY_KEY)
      if (!legacyStr) {
        applyFallbackRecentSong(libraryStore.recentlyPlayed)
        return
      }

      const legacy = JSON.parse(legacyStr) as {
        queue?: Music[]
        originalQueue?: Music[]
        currentIndex?: number
        currentTime?: number
        playMode?: PlayMode
        volume?: number
        isMuted?: boolean
      }

      if (legacy.playMode) playMode.value = legacy.playMode
      if (typeof legacy.volume === 'number') volume.value = legacy.volume
      if (typeof legacy.isMuted === 'boolean') isMuted.value = legacy.isMuted

      if (Array.isArray(legacy.queue) && legacy.queue.length > 0) {
        const missingIds = new Set<number>()
        for (const s of legacy.queue) {
          if (!resolveSongFromMaps(s.id, s.file_path, byId, byPath) && typeof s.id === 'number') {
            missingIds.add(s.id)
          }
        }
        if (missingIds.size > 0 && window.electron?.music?.getByIds) {
          const extraSongs = await window.electron.music.getByIds(Array.from(missingIds))
          registerSongs(extraSongs)
        }

        const validQueue: Music[] = []
        for (const savedSong of legacy.queue) {
          const hit = resolveSongFromMaps(savedSong.id, savedSong.file_path, byId, byPath)
          if (hit) validQueue.push(hit)
        }

        const validOriginal: Music[] = []
        const legacyOrig = Array.isArray(legacy.originalQueue) ? legacy.originalQueue : legacy.queue
        for (const savedSong of legacyOrig) {
          const hit = resolveSongFromMaps(savedSong.id, savedSong.file_path, byId, byPath)
          if (hit) validOriginal.push(hit)
        }

        if (validQueue.length > 0) {
          queue.value = validQueue
          originalQueue.value = validOriginal.length > 0 ? validOriginal : validQueue.slice()

          const savedCurrent =
            typeof legacy.currentIndex === 'number' ? legacy.queue[legacy.currentIndex] : undefined
          const foundIndex = savedCurrent
            ? validQueue.findIndex((s) => s.file_path === savedCurrent.file_path)
            : -1

          if (foundIndex !== -1) {
            currentIndex.value = foundIndex
            currentSong.value = validQueue[foundIndex]
            currentTime.value = typeof legacy.currentTime === 'number' ? legacy.currentTime : 0
          } else {
            currentIndex.value = 0
            currentSong.value = validQueue[0]
            currentTime.value = 0
          }

          // 迁移完成后移除臃肿的旧版 key
          isQueueDirty = true
          savePlaybackStatus()
          localStorage.removeItem(STORAGE_LEGACY_KEY)
          console.log('[Player] Migrated legacy player_status to compact v2 snapshots')
          return
        }
      }

      localStorage.removeItem(STORAGE_LEGACY_KEY)
      applyFallbackRecentSong(libraryStore.recentlyPlayed)
    } catch (e) {
      console.error('[Player] Failed to restore playback status', e)
      applyFallbackRecentSong(libraryStore.recentlyPlayed)
    }
  }

  function enterLowMemoryMode() {
    if (isLowMemoryMode.value) return
    console.log('[Player] Entering low memory mode - queue preserved for tray controls')
    isLowMemoryMode.value = true
  }

  function exitLowMemoryMode() {
    if (!isLowMemoryMode.value) return
    console.log('[Player] Exiting low memory mode')
    isLowMemoryMode.value = false
  }

  return {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    playMode,
    queue,
    originalQueue,
    currentIndex,
    playHistory,
    showLyrics,
    showQueue,
    isLowMemoryMode,
    queueVersion,

    progress,
    hasPrevious,
    hasNext,
    queueLength,
    totalQueueDuration,
    isFavorite,

    play,
    playNow,
    togglePlay,
    pause,
    resume,
    stop,
    previous,
    next,
    setQueue,
    addToQueue,
    insertPlayNext,
    addToQueueBatch,
    removeFromQueue,
    reorderQueue,
    clearQueue,
    setCurrentTime,
    setDuration,
    setVolume,
    toggleMute,
    volumeUp,
    volumeDown,
    togglePlayMode,
    setPlayMode,
    toggleLyrics,
    toggleQueue,
    updateSongFavorite,
    updateCurrentSongFavorite,
    saveQueueSnapshot,
    saveProgressSnapshot,
    savePlaybackStatus,
    restorePlaybackStatus,
    enterLowMemoryMode,
    exitLowMemoryMode
  }
})
