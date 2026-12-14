import { reactive } from 'vue'
import type { Music } from '@/types/music'

export interface SongActionOptions {
  showRemoveFromPlaylist?: boolean
  showRemoveFromHistory?: boolean
  showHideFromLocal?: boolean
  showDelete?: boolean
  onRemoveFromPlaylist?: (song: Music) => Promise<void> | void
  onRemoveFromHistory?: (song: Music) => Promise<void> | void
}

export interface PlaylistModalOptions {
  mode: 'create' | 'edit'
  initialName?: string
  initialDescription?: string | null
  onSubmit: (payload: { name: string; description: string }) => Promise<void> | void
}

interface OverlaySheetsState {
  songActionVisible: boolean
  songActionTarget: Music | null
  songActionOptions: SongActionOptions

  addToPlaylistVisible: boolean
  addToPlaylistIds: number[]
  addToPlaylistOnAdded: (() => void) | null

  editSongVisible: boolean
  editSongTarget: Music | null

  lyricsEditorVisible: boolean
  lyricsEditorTarget: Music | null

  sleepTimerVisible: boolean
  folderFilterVisible: boolean
  homeCustomizeVisible: boolean

  playlistModalVisible: boolean
  playlistModalMode: 'create' | 'edit'
  playlistModalName: string
  playlistModalDesc: string
  playlistModalSubmit: ((payload: { name: string; description: string }) => Promise<void> | void) | null
}

const state = reactive<OverlaySheetsState>({
  songActionVisible: false,
  songActionTarget: null,
  songActionOptions: {},

  addToPlaylistVisible: false,
  addToPlaylistIds: [],
  addToPlaylistOnAdded: null,

  editSongVisible: false,
  editSongTarget: null,

  lyricsEditorVisible: false,
  lyricsEditorTarget: null,

  sleepTimerVisible: false,
  folderFilterVisible: false,
  homeCustomizeVisible: false,

  playlistModalVisible: false,
  playlistModalMode: 'create',
  playlistModalName: '',
  playlistModalDesc: '',
  playlistModalSubmit: null,
})

const transientClosers: Array<() => boolean> = []

export function useOverlaySheets() {
  const registerTransientCloser = (closer: () => boolean): (() => void) => {
    transientClosers.push(closer)
    return () => {
      const idx = transientClosers.indexOf(closer)
      if (idx !== -1) {
        transientClosers.splice(idx, 1)
      }
    }
  }
  const openSongActions = (song: Music, options: SongActionOptions = {}) => {
    state.songActionTarget = song
    state.songActionOptions = options
    state.songActionVisible = true
  }

  const closeSongActions = () => {
    state.songActionVisible = false
  }

  const openAddToPlaylist = (songIds: number[], options?: { onAdded?: () => void }) => {
    state.addToPlaylistIds = [...songIds]
    state.addToPlaylistOnAdded = options?.onAdded ?? null
    state.addToPlaylistVisible = true
  }

  const closeAddToPlaylist = () => {
    state.addToPlaylistVisible = false
    state.addToPlaylistOnAdded = null
  }

  const openEditSong = (song: Music) => {
    state.editSongTarget = song
    state.editSongVisible = true
  }

  const closeEditSong = () => {
    state.editSongVisible = false
  }

  const openLyricsEditor = (song: Music) => {
    state.lyricsEditorTarget = song
    state.lyricsEditorVisible = true
  }

  const closeLyricsEditor = () => {
    state.lyricsEditorVisible = false
  }

  const openSleepTimer = () => {
    state.sleepTimerVisible = true
  }

  const closeSleepTimer = () => {
    state.sleepTimerVisible = false
  }

  const openFolderFilter = () => {
    state.folderFilterVisible = true
  }

  const closeFolderFilter = () => {
    state.folderFilterVisible = false
  }

  const openHomeCustomize = () => {
    state.homeCustomizeVisible = true
  }

  const closeHomeCustomize = () => {
    state.homeCustomizeVisible = false
  }

  const openPlaylistModal = (options: PlaylistModalOptions) => {
    state.playlistModalMode = options.mode
    state.playlistModalName = options.initialName ?? ''
    state.playlistModalDesc = options.initialDescription ?? ''
    state.playlistModalSubmit = options.onSubmit
    state.playlistModalVisible = true
  }

  const closePlaylistModal = () => {
    state.playlistModalVisible = false
  }

  const closeTopSheet = (): boolean => {
    for (let i = transientClosers.length - 1; i >= 0; i--) {
      const closer = transientClosers[i]
      if (closer && closer()) {
        return true
      }
    }
    if (state.editSongVisible) {
      state.editSongVisible = false
      return true
    }
    if (state.lyricsEditorVisible) {
      state.lyricsEditorVisible = false
      return true
    }
    if (state.playlistModalVisible) {
      state.playlistModalVisible = false
      return true
    }
    if (state.addToPlaylistVisible) {
      state.addToPlaylistVisible = false
      return true
    }
    if (state.songActionVisible) {
      state.songActionVisible = false
      return true
    }
    if (state.sleepTimerVisible) {
      state.sleepTimerVisible = false
      return true
    }
    if (state.folderFilterVisible) {
      state.folderFilterVisible = false
      return true
    }
    if (state.homeCustomizeVisible) {
      state.homeCustomizeVisible = false
      return true
    }
    return false
  }

  return {
    sheets: state,
    openSongActions,
    closeSongActions,
    openAddToPlaylist,
    closeAddToPlaylist,
    openEditSong,
    closeEditSong,
    openLyricsEditor,
    closeLyricsEditor,
    openSleepTimer,
    closeSleepTimer,
    openFolderFilter,
    closeFolderFilter,
    openHomeCustomize,
    closeHomeCustomize,
    openPlaylistModal,
    closePlaylistModal,
    registerTransientCloser,
    closeTopSheet,
  }
}
