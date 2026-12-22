/**
 * 音乐库状态管理
 * 使用 shallowRef 避免千级歌曲对象被深层 Proxy 包装，大幅降低内存与首屏响应耗时
 */
import type { Music } from '@/types/music'
import type { Playlist } from '@/types/playlist'
import { searchMusicList } from '@/utils/music-search'
import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'

const RECENTLY_PLAYED_LIMIT = 500

export const useLibraryStore = defineStore('library', () => {
  // ==================== 浅层响应式核心列表 ====================
  const allMusic = shallowRef<Music[]>([])
  const playlists = shallowRef<Playlist[]>([])
  const favorites = shallowRef<Music[]>([])
  const recentlyPlayed = shallowRef<Music[]>([])
  const playlistSongsCache = shallowRef<Map<number, Music[]>>(new Map())

  // 状态标志
  const isLoaded = ref(false)
  const isLoading = ref(false)
  const searchKeyword = ref('')
  const isLowMemoryMode = ref(false)

  // 无效歌曲 ID 集合（不在有效音乐文件夹中的歌曲）
  const invalidMusicIds = shallowRef<Set<number>>(new Set())
  // 文件不存在的歌曲 ID 集合
  const missingFileIds = shallowRef<Set<number>>(new Set())

  let validationVersion = 0
  let idleValidationHandle: number | null = null
  let idleValidationKind: 'idle' | 'timeout' | null = null

  // ==================== 计算属性 ====================
  const musicCount = computed(() => allMusic.value.length)
  const playlistCount = computed(() => playlists.value.length)
  const favoriteCount = computed(() => favorites.value.length)
  const invalidMusicCount = computed(() => invalidMusicIds.value.size)
  const missingFileCount = computed(() => missingFileIds.value.size)

  const filteredMusic = computed<Music[]>(() => {
    if (!searchKeyword.value.trim()) {
      return []
    }
    return searchMusicList(allMusic.value, searchKeyword.value)
  })

  const displayMusic = computed<Music[]>(() => {
    if (!searchKeyword.value.trim()) {
      return allMusic.value
    }
    return filteredMusic.value
  })

  // ==================== 内部工具 ====================
  function clearScheduledValidation() {
    if (idleValidationHandle === null) return
    if (idleValidationKind === 'idle' && typeof window.cancelIdleCallback === 'function') {
      window.cancelIdleCallback(idleValidationHandle)
    } else {
      window.clearTimeout(idleValidationHandle)
    }
    idleValidationHandle = null
    idleValidationKind = null
  }

  function scheduleValidateMusicPaths() {
    clearScheduledValidation()
    const run = () => {
      idleValidationHandle = null
      idleValidationKind = null
      void validateMusicPaths()
    }
    if (typeof window.requestIdleCallback === 'function') {
      idleValidationKind = 'idle'
      idleValidationHandle = window.requestIdleCallback(run, { timeout: 2000 })
    } else {
      idleValidationKind = 'timeout'
      idleValidationHandle = window.setTimeout(run, 800)
    }
  }

  function patchMusicAcrossCollections(
    updater: (song: Music) => Music | null,
    favoriteAddedSongs: Music[] = [],
    favoriteRemovedIds: Set<number> = new Set()
  ) {
    // 1. allMusic
    let allChanged = false
    const nextAll = allMusic.value.map((song) => {
      const updated = updater(song)
      if (updated && updated !== song) {
        allChanged = true
        return updated
      }
      return song
    })
    if (allChanged) {
      allMusic.value = nextAll
    }

    // 2. recentlyPlayed
    let recentChanged = false
    const nextRecent = recentlyPlayed.value.map((song) => {
      const updated = updater(song)
      if (updated && updated !== song) {
        recentChanged = true
        return updated
      }
      return song
    })
    if (recentChanged) {
      recentlyPlayed.value = nextRecent
    }

    // 3. favorites
    let favChanged = false
    const nextFavs: Music[] = []
    const existingFavIds = new Set<number>()
    for (const song of favorites.value) {
      if (favoriteRemovedIds.has(song.id)) {
        favChanged = true
        continue
      }
      const updated = updater(song) ?? song
      if (updated !== song) {
        favChanged = true
      }
      existingFavIds.add(updated.id)
      nextFavs.push(updated)
    }
    for (const added of favoriteAddedSongs) {
      if (!existingFavIds.has(added.id)) {
        existingFavIds.add(added.id)
        nextFavs.unshift(added)
        favChanged = true
      }
    }
    if (favChanged) {
      favorites.value = nextFavs
    }

    // 4. playlistSongsCache
    if (playlistSongsCache.value.size > 0) {
      let cacheChanged = false
      const nextCache = new Map<number, Music[]>()
      for (const [playlistId, songs] of playlistSongsCache.value.entries()) {
        let listChanged = false
        const nextSongs = songs.map((song) => {
          const updated = updater(song)
          if (updated && updated !== song) {
            listChanged = true
            return updated
          }
          return song
        })
        if (listChanged) {
          cacheChanged = true
          nextCache.set(playlistId, nextSongs)
        } else {
          nextCache.set(playlistId, songs)
        }
      }
      if (cacheChanged) {
        playlistSongsCache.value = nextCache
      }
    }
  }

  function findSongAnywhere(musicId: number): Music | undefined {
    const inAll = allMusic.value.find((m) => m.id === musicId)
    if (inAll) return inAll
    const inFav = favorites.value.find((m) => m.id === musicId)
    if (inFav) return inFav
    const inRecent = recentlyPlayed.value.find((m) => m.id === musicId)
    if (inRecent) return inRecent
    for (const songs of playlistSongsCache.value.values()) {
      const found = songs.find((m) => m.id === musicId)
      if (found) return found
    }
    return undefined
  }

  function removeIdsFromValidationSets(idSet: Set<number>) {
    if (idSet.size === 0) return
    let invChanged = false
    const nextInv = new Set(invalidMusicIds.value)
    let missChanged = false
    const nextMiss = new Set(missingFileIds.value)

    for (const id of idSet) {
      if (nextInv.delete(id)) invChanged = true
      if (nextMiss.delete(id)) missChanged = true
    }

    if (invChanged) invalidMusicIds.value = nextInv
    if (missChanged) missingFileIds.value = nextMiss
  }

  function removeIdsFromPlaylistCache(idSet: Set<number>) {
    if (idSet.size === 0 || playlistSongsCache.value.size === 0) return
    let changed = false
    const nextCache = new Map<number, Music[]>()
    for (const [playlistId, songs] of playlistSongsCache.value.entries()) {
      const filtered = songs.filter((s) => !idSet.has(s.id))
      if (filtered.length !== songs.length) {
        changed = true
        nextCache.set(playlistId, filtered)
      } else {
        nextCache.set(playlistId, songs)
      }
    }
    if (changed) {
      playlistSongsCache.value = nextCache
    }
  }

  // ==================== Actions ====================
  async function loadAll() {
    if (isLoading.value) return

    isLoading.value = true
    console.time('[Library] loadAll')

    try {
      console.time('[Library] IPC calls')
      const [musicRows, playlistRows, favRows, recentRows] = await Promise.all([
        window.electron.music.getAll(),
        window.electron.playlist.getAll(),
        window.electron.music.getFavorites(),
        window.electron.music.getRecentlyPlayed(RECENTLY_PLAYED_LIMIT)
      ])
      console.timeEnd('[Library] IPC calls')

      allMusic.value = musicRows
      playlists.value = playlistRows
      favorites.value = favRows
      recentlyPlayed.value = recentRows
      isLoaded.value = true

      console.log(`[Library] Loaded ${musicRows.length} songs`)

      // 空闲时再执行路径验证，避免阻塞启动与首屏交互
      scheduleValidateMusicPaths()
    } catch (error) {
      console.error('[Library] 加载数据失败:', error)
    } finally {
      isLoading.value = false
      console.timeEnd('[Library] loadAll')
    }
  }

  async function refreshMusic() {
    try {
      const [musicRows, favRows, recentRows] = await Promise.all([
        window.electron.music.getAll(),
        window.electron.music.getFavorites(),
        window.electron.music.getRecentlyPlayed(RECENTLY_PLAYED_LIMIT)
      ])
      allMusic.value = musicRows
      favorites.value = favRows
      recentlyPlayed.value = recentRows
      playlistSongsCache.value = new Map()
      scheduleValidateMusicPaths()
    } catch (error) {
      console.error('[Library] 刷新歌曲失败:', error)
    }
  }

  async function refreshPlaylists() {
    try {
      playlists.value = await window.electron.playlist.getAll()
    } catch (error) {
      console.error('[Library] 刷新歌单失败:', error)
    }
  }

  async function refreshRecentlyPlayed() {
    try {
      recentlyPlayed.value = await window.electron.music.getRecentlyPlayed(RECENTLY_PLAYED_LIMIT)
    } catch (error) {
      console.error('[Library] 刷新最近播放失败:', error)
    }
  }

  async function getPlaylistSongs(playlistId: number, forceRefresh = false): Promise<Music[]> {
    if (!forceRefresh) {
      const cached = playlistSongsCache.value.get(playlistId)
      if (cached) {
        return cached
      }
    }
    const rows = await window.electron.playlist.getMusic(playlistId)
    setPlaylistSongsCache(playlistId, rows)
    return rows
  }

  function setPlaylistSongsCache(playlistId: number, songs: Music[]) {
    const nextCache = new Map(playlistSongsCache.value)
    nextCache.set(playlistId, songs)
    playlistSongsCache.value = nextCache
  }

  function invalidatePlaylistSongsCache(playlistId?: number) {
    if (playlistId === undefined) {
      if (playlistSongsCache.value.size > 0) {
        playlistSongsCache.value = new Map()
      }
      return
    }
    if (playlistSongsCache.value.has(playlistId)) {
      const nextCache = new Map(playlistSongsCache.value)
      nextCache.delete(playlistId)
      playlistSongsCache.value = nextCache
    }
  }

  /**
   * 纯内存零 IPC 延迟检索
   */
  function search(keyword: string) {
    searchKeyword.value = keyword
  }

  function clearSearch() {
    searchKeyword.value = ''
  }

  async function toggleFavorite(musicId: number): Promise<boolean> {
    try {
      await window.electron.music.toggleFavorite(musicId)

      const existing = findSongAnywhere(musicId)
      const nextFav: 0 | 1 = existing?.is_favorite === 1 ? 0 : 1
      const updatedSong = existing ? { ...existing, is_favorite: nextFav } : undefined

      if (updatedSong) {
        patchMusicAcrossCollections(
          (song) => (song.id === musicId ? updatedSong : song),
          nextFav === 1 ? [updatedSong] : [],
          nextFav === 0 ? new Set([musicId]) : new Set()
        )
      }

      const { usePlayerStore } = await import('@/store/player.store')
      const playerStore = usePlayerStore()
      playerStore.updateSongFavorite(musicId, nextFav === 1)

      return true
    } catch (error) {
      console.error('[Library] 切换收藏失败:', error)
      return false
    }
  }

  async function unfavoriteBatch(musicIds: number[]): Promise<boolean> {
    if (musicIds.length === 0) return true
    try {
      await window.electron.music.setFavoriteBatch(musicIds, false)
      const idSet = new Set(musicIds)

      patchMusicAcrossCollections(
        (song) => (idSet.has(song.id) && song.is_favorite !== 0 ? { ...song, is_favorite: 0 } : song),
        [],
        idSet
      )

      const { usePlayerStore } = await import('@/store/player.store')
      const playerStore = usePlayerStore()
      for (const id of idSet) {
        playerStore.updateSongFavorite(id, false)
      }

      return true
    } catch (error) {
      console.error('[Library] 批量取消收藏失败:', error)
      return false
    }
  }

  async function deleteMusic(musicId: number): Promise<boolean> {
    try {
      await window.electron.music.delete(musicId)
      const idSet = new Set([musicId])

      allMusic.value = allMusic.value.filter((m) => m.id !== musicId)
      favorites.value = favorites.value.filter((m) => m.id !== musicId)
      recentlyPlayed.value = recentlyPlayed.value.filter((m) => m.id !== musicId)
      removeIdsFromPlaylistCache(idSet)
      removeIdsFromValidationSets(idSet)

      return true
    } catch (error) {
      console.error('[Library] 删除歌曲失败:', error)
      return false
    }
  }

  async function deleteMusicBatch(musicIds: number[]): Promise<boolean> {
    if (musicIds.length === 0) return true
    try {
      await window.electron.music.deleteBatch(musicIds)
      const idSet = new Set(musicIds)

      allMusic.value = allMusic.value.filter((m) => !idSet.has(m.id))
      favorites.value = favorites.value.filter((m) => !idSet.has(m.id))
      recentlyPlayed.value = recentlyPlayed.value.filter((m) => !idSet.has(m.id))
      removeIdsFromPlaylistCache(idSet)
      removeIdsFromValidationSets(idSet)

      return true
    } catch (error) {
      console.error('[Library] 批量删除失败:', error)
      return false
    }
  }

  async function removeRecentlyPlayed(musicIds: number[]): Promise<boolean> {
    try {
      await window.electron.music.removeRecentlyPlayed(musicIds)
      const idSet = new Set(musicIds)
      recentlyPlayed.value = recentlyPlayed.value.filter((m) => !idSet.has(m.id))
      return true
    } catch (error) {
      console.error('[Library] 移除最近播放失败:', error)
      return false
    }
  }

  async function clearRecentlyPlayed(): Promise<boolean> {
    try {
      await window.electron.music.clearRecentlyPlayed()
      recentlyPlayed.value = []
      return true
    } catch (error) {
      console.error('[Library] 清空最近播放失败:', error)
      return false
    }
  }

  async function createPlaylist(name: string, description?: string): Promise<number | null> {
    try {
      const id = await window.electron.playlist.create({ name, description })
      await refreshPlaylists()
      return id
    } catch (error) {
      console.error('[Library] 创建歌单失败:', error)
      return null
    }
  }

  async function deletePlaylist(playlistId: number): Promise<boolean> {
    try {
      await window.electron.playlist.delete(playlistId)
      playlists.value = playlists.value.filter((p) => p.id !== playlistId)
      invalidatePlaylistSongsCache(playlistId)
      return true
    } catch (error) {
      console.error('[Library] 删除歌单失败:', error)
      return false
    }
  }

  async function addToPlaylist(playlistId: number, musicId: number): Promise<boolean> {
    try {
      await window.electron.playlist.addMusic(playlistId, musicId)
      invalidatePlaylistSongsCache(playlistId)
      await refreshPlaylists()
      return true
    } catch (error) {
      console.error('[Library] 添加到歌单失败:', error)
      return false
    }
  }

  async function validateMusicPaths() {
    const version = ++validationVersion
    try {
      const folders = await window.electron.settings.getMusicFolders()
      if (version !== validationVersion) return

      if (folders.length === 0) {
        const allIds = new Set<number>(allMusic.value.map((m) => m.id))
        invalidMusicIds.value = allIds
        missingFileIds.value = new Set()
        console.log(`[Library] 无音乐文件夹设置，所有 ${allIds.size} 首歌曲标记为不在有效文件夹中`)
        return
      }

      const normalizedFolders = folders.map((f) => f.replace(/\\/g, '/').toLowerCase())

      const uniquePaths = Array.from(
        new Set([
          ...allMusic.value.map((m) => m.file_path),
          ...favorites.value.map((m) => m.file_path),
          ...recentlyPlayed.value.map((m) => m.file_path)
        ])
      )

      const fileExistsMap = await window.electron.dialog.checkFilesExist(uniquePaths)
      if (version !== validationVersion) return

      const invalidIds = new Set<number>()
      const missingIds = new Set<number>()

      const checkMusic = (music: { id: number; file_path: string }) => {
        const normalizedPath = music.file_path.replace(/\\/g, '/').toLowerCase()
        const isInFolder = normalizedFolders.some((folder) => normalizedPath.startsWith(folder))
        const fileExists = fileExistsMap[music.file_path] ?? false

        if (!fileExists) {
          missingIds.add(music.id)
        } else if (!isInFolder) {
          invalidIds.add(music.id)
        }
      }

      allMusic.value.forEach(checkMusic)
      favorites.value.forEach(checkMusic)
      recentlyPlayed.value.forEach(checkMusic)

      invalidMusicIds.value = invalidIds
      missingFileIds.value = missingIds
      console.log(
        `[Library] 路径验证完成: ${invalidIds.size} 首不在有效文件夹中, ${missingIds.size} 首文件不存在`
      )
    } catch (error) {
      console.error('[Library] 验证歌曲路径失败:', error)
    }
  }

  function isInvalidMusic(musicId: number): boolean {
    return invalidMusicIds.value.has(musicId)
  }

  function isMissingFile(musicId: number): boolean {
    return missingFileIds.value.has(musicId)
  }

  function clearInvalidMusic() {
    invalidMusicIds.value = new Set()
    missingFileIds.value = new Set()
  }

  async function hideFromLocal(musicId: number): Promise<boolean> {
    try {
      await window.electron.music.hideFromLocal(musicId)
      allMusic.value = allMusic.value.filter((m) => m.id !== musicId)
      return true
    } catch (error) {
      console.error('[Library] 隐藏歌曲失败:', error)
      return false
    }
  }

  async function hideFromLocalBatch(musicIds: number[]): Promise<boolean> {
    try {
      await window.electron.music.hideFromLocalBatch(musicIds)
      const idSet = new Set(musicIds)
      allMusic.value = allMusic.value.filter((m) => !idSet.has(m.id))
      return true
    } catch (error) {
      console.error('[Library] 批量隐藏歌曲失败:', error)
      return false
    }
  }

  async function unhideAllFromLocal(): Promise<number> {
    try {
      const count = await window.electron.music.unhideAllFromLocal()
      if (count > 0) {
        await refreshMusic()
      }
      return count
    } catch (error) {
      console.error('[Library] 恢复隐藏歌曲失败:', error)
      return 0
    }
  }

  function enterLowMemoryMode() {
    if (isLowMemoryMode.value) return
    console.log('[Library] Entering low memory mode - Clearing secondary playlist song cache')
    isLowMemoryMode.value = true
    playlistSongsCache.value = new Map()
  }

  async function exitLowMemoryMode() {
    if (!isLowMemoryMode.value) return
    console.log('[Library] Exiting low memory mode - Instant restoration enabled')
    isLowMemoryMode.value = false
    console.log(`[Library] Low memory mode disabled - Total=${allMusic.value.length}`)
  }

  return {
    allMusic,
    playlists,
    favorites,
    recentlyPlayed,
    playlistSongsCache,
    isLoaded,
    isLoading,
    searchKeyword,
    filteredMusic,
    invalidMusicIds,
    missingFileIds,
    isLowMemoryMode,

    musicCount,
    playlistCount,
    favoriteCount,
    invalidMusicCount,
    missingFileCount,
    displayMusic,

    loadAll,
    refreshMusic,
    refreshPlaylists,
    refreshRecentlyPlayed,
    getPlaylistSongs,
    setPlaylistSongsCache,
    invalidatePlaylistSongsCache,
    search,
    clearSearch,
    toggleFavorite,
    unfavoriteBatch,
    deleteMusic,
    deleteMusicBatch,
    removeRecentlyPlayed,
    clearRecentlyPlayed,
    createPlaylist,
    deletePlaylist,
    addToPlaylist,
    validateMusicPaths,
    scheduleValidateMusicPaths,
    isInvalidMusic,
    isMissingFile,
    clearInvalidMusic,
    hideFromLocal,
    hideFromLocalBatch,
    unhideAllFromLocal,
    enterLowMemoryMode,
    exitLowMemoryMode
  }
})
