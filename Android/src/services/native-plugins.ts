import { registerPlugin, type PluginListenerHandle } from '@capacitor/core'
import type {
  AudioFolderInfo,
  CoverUpdateItem,
  LyricsMatchResult,
  Music,
  MusicQueryParams,
  MusicUpdateDTO,
  PermissionStatus,
  ScanProgress,
  ScanResult,
  TrackLyricsResult,
} from '@/types/music'
import type { Playlist, PlaylistCreateDTO } from '@/types/playlist'
import type { PlayMode, Settings } from '@/types/settings'

export interface PlaybackStatePayload {
  isPlaying: boolean
  isBuffering: boolean
  currentTime: number
  duration: number
  currentIndex: number
  currentTrackId: number | null
}

export interface TrackChangedPayload {
  currentIndex: number
  currentTrackId: number | null
  duration: number
  reason?: 'auto' | 'repeat' | 'seek' | 'playlist_changed'
  playWhenReady?: boolean
}

export interface PositionUpdatePayload {
  currentTime: number
  duration: number
}

export interface SleepTimerTickPayload {
  remainingSeconds: number
  finishCurrentTrack: boolean
}

export interface AudioErrorPayload {
  message: string
}

export interface VisualizerDataPayload {
  frequency: number[]
  waveform: number[]
}

export interface DisplayFrameRateInfo {
  requestedFps?: number
  appliedRefreshRate: number
  maxRefreshRate: number
  supportedRefreshRates: number[]
}

export interface LocalMusicPluginInterface {
  checkStoragePermission(): Promise<PermissionStatus>
  requestStoragePermission(): Promise<PermissionStatus>
  getDeviceAudioFolders(options?: { minDurationSec?: number }): Promise<{ folders: AudioFolderInfo[] }>
  scanDeviceMusic(options?: {
    includedFolders?: string[]
    minDurationSec?: number
    mode?: 'incremental' | 'full'
  }): Promise<ScanResult>
  pickFolder(): Promise<{ folderUri: string | null; scanResult?: ScanResult }>
  scanFolder(options: { folderUri: string; minDurationSec?: number }): Promise<ScanResult>
  clearCoverCache(): Promise<{ success: boolean }>
  checkTracksExist(options: {
    tracks: Array<{ id: number; file_path: string; content_uri: string | null }>
  }): Promise<{ existsMap: Record<string, boolean> }>
  getMissingTrackIds(): Promise<{ missingIds: number[] }>
  startCoverEnrichment(): Promise<{ started: boolean }>
  prioritizeTrackCover(options: { id: number }): Promise<{ coverPath: string | null }>

  getAllMusic(params?: MusicQueryParams): Promise<{ tracks: Music[] }>
  getMusicById(options: { id: number }): Promise<{ track: Music | null }>
  updateMusic(options: { id: number } & MusicUpdateDTO): Promise<{ success: boolean }>
  deleteMusic(options: { id: number }): Promise<{ success: boolean }>
  deleteMusicBatch(options: { ids: number[] }): Promise<{ count: number }>
  hideFromLocal(options: { id: number }): Promise<{ success: boolean }>
  hideFromLocalBatch(options: { ids: number[] }): Promise<{ count: number }>
  unhideAllFromLocal(): Promise<{ count: number }>
  toggleFavorite(options: { id: number }): Promise<{ isFavorite: boolean }>
  setFavorite(options: { id: number; isFavorite: boolean }): Promise<{ isFavorite: boolean }>
  setFavoriteBatch(options: { ids: number[]; isFavorite: boolean }): Promise<{ count: number }>
  incrementPlayCount(options: { id: number }): Promise<{ success: boolean }>
  getFavorites(): Promise<{ tracks: Music[] }>
  getRecentlyPlayed(options?: { limit?: number }): Promise<{ tracks: Music[] }>
  removeRecentlyPlayed(options: { ids: number[] }): Promise<{ success: boolean }>
  clearRecentlyPlayed(): Promise<{ success: boolean }>

  getAllPlaylists(): Promise<{ playlists: Playlist[] }>
  getPlaylistById(options: { id: number }): Promise<{ playlist: Playlist | null }>
  createPlaylist(data: PlaylistCreateDTO): Promise<{ id: number }>
  updatePlaylist(options: { id: number } & Partial<PlaylistCreateDTO>): Promise<{ success: boolean }>
  deletePlaylist(options: { id: number }): Promise<{ success: boolean }>
  getPlaylistMusic(options: { playlistId: number }): Promise<{ tracks: Music[] }>
  addMusicToPlaylist(options: { playlistId: number; musicId: number }): Promise<{ success: boolean }>
  addMusicBatchToPlaylist(options: {
    playlistId: number
    musicIds: number[]
  }): Promise<{ count: number }>
  removeMusicFromPlaylist(options: {
    playlistId: number
    musicId: number
  }): Promise<{ success: boolean }>
  removeMusicBatchFromPlaylist(options: {
    playlistId: number
    musicIds: number[]
  }): Promise<{ count: number }>
  getPlaylistMatchCounts(options: { musicIds: number[] }): Promise<{ counts: Record<string, number> }>
  clearPlaylist(options: { playlistId: number }): Promise<{ count: number }>
  updatePlaylistOrder(options: {
    playlistId: number
    musicIds: number[]
  }): Promise<{ success: boolean }>
  hasMusicInPlaylist(options: {
    playlistId: number
    musicId: number
  }): Promise<{ exists: boolean }>

  getLyricsForTrack(options: { id: number }): Promise<TrackLyricsResult>
  importLyricsForTrack(options: { id: number }): Promise<TrackLyricsResult>
  saveLyricsForTrack(options: { id: number; lyrics: string }): Promise<TrackLyricsResult>
  clearLyricsForTrack(options: { id: number }): Promise<{ success: boolean }>
  setLyricsOffset(options: { id: number; offsetMs: number }): Promise<{ offsetMs: number }>
  pickLyricsFolder(): Promise<{ folderUri: string | null } & Partial<LyricsMatchResult>>
  matchLocalLyrics(): Promise<LyricsMatchResult>

  getAllSettings(): Promise<Settings>
  setSettings(options: { settings: Partial<Settings> }): Promise<{ success: boolean }>
  resetSettings(): Promise<Settings>
  setSystemBarsAppearance(options: { light: boolean }): Promise<void>
  setPreferredFrameRate(options: { fps: number }): Promise<DisplayFrameRateInfo>
  getDisplayFrameRateInfo(): Promise<DisplayFrameRateInfo>

  addListener(
    eventName: 'scanProgress',
    listenerFunc: (data: ScanProgress) => void,
  ): Promise<PluginListenerHandle>
  addListener(
    eventName: 'coversUpdated',
    listenerFunc: (data: { updates: CoverUpdateItem[] }) => void,
  ): Promise<PluginListenerHandle>
}

export interface NativeAudioPluginInterface {
  setQueue(options: {
    tracks: Music[]
    startIndex: number
    autoPlay: boolean
    startPositionSec?: number
  }): Promise<void>
  replaceQueuePreservingCurrent(options: {
    tracks: Music[]
    currentIndex: number
    currentTrackId?: number | null
    autoPlay?: boolean
    startPositionSec?: number
  }): Promise<void>
  addQueueItem(options: { track: Music; index?: number }): Promise<void>
  removeQueueItem(options: { index: number }): Promise<void>
  moveQueueItem(options: { fromIndex: number; toIndex: number }): Promise<void>
  playTrackAt(options: { index: number; autoPlay?: boolean }): Promise<void>
  play(): Promise<void>
  pause(): Promise<void>
  stop(): Promise<void>
  seekTo(options: { position: number }): Promise<void>
  next(): Promise<void>
  previous(): Promise<void>
  setPlayMode(options: { mode: PlayMode }): Promise<void>
  setVolume(options: { volume: number }): Promise<void>
  setMuted(options: { muted: boolean }): Promise<void>
  setVisualizerEnabled(options: { enabled: boolean; fps?: number }): Promise<void>
  setGaplessPlayback(options: { enabled: boolean }): Promise<void>
  getPlaybackState(): Promise<PlaybackStatePayload>
  setSleepTimer(options: { minutes: number; finishCurrentTrack: boolean }): Promise<void>
  cancelSleepTimer(): Promise<void>

  addListener(
    eventName: 'playbackStateChanged',
    listenerFunc: (data: PlaybackStatePayload) => void,
  ): Promise<PluginListenerHandle>
  addListener(
    eventName: 'trackChanged',
    listenerFunc: (data: TrackChangedPayload) => void,
  ): Promise<PluginListenerHandle>
  addListener(
    eventName: 'positionUpdate',
    listenerFunc: (data: PositionUpdatePayload) => void,
  ): Promise<PluginListenerHandle>
  addListener(
    eventName: 'queueEnded',
    listenerFunc: () => void,
  ): Promise<PluginListenerHandle>
  addListener(
    eventName: 'audioError',
    listenerFunc: (data: AudioErrorPayload) => void,
  ): Promise<PluginListenerHandle>
  addListener(
    eventName: 'sleepTimerTick',
    listenerFunc: (data: SleepTimerTickPayload) => void,
  ): Promise<PluginListenerHandle>
  addListener(
    eventName: 'visualizerData',
    listenerFunc: (data: VisualizerDataPayload) => void,
  ): Promise<PluginListenerHandle>
}

export const LocalMusic = registerPlugin<LocalMusicPluginInterface>('LocalMusic')
export const NativeAudio = registerPlugin<NativeAudioPluginInterface>('NativeAudio')
