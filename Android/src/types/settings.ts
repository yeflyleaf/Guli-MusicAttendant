export type PlayMode = 'sequence' | 'loop' | 'single' | 'random'

export type Theme = 'dark' | 'light'

export type SplashTheme = 'cosmic' | 'emerald' | 'silicon' | 'ethereal'

export type VisualizerStyle = 'bars' | 'wave' | 'spectrum' | 'mirror' | 'mountain'

export const FRAME_RATE_OPTIONS = [30, 60, 120] as const

export type FrameRateOption = (typeof FRAME_RATE_OPTIONS)[number]

export const DEFAULT_FRAME_RATE: FrameRateOption = 60

export type SettingKey =
  | 'theme'
  | 'splashTheme'
  | 'volume'
  | 'playMode'
  | 'language'
  | 'fontSize'
  | 'visualizationStyle'
  | 'visualizationFrameRate'
  | 'rememberPlaybackStatus'
  | 'gaplessPlayback'
  | 'musicFolders'
  | 'includedFolders'
  | 'lyricsFolders'
  | 'minScanDuration'
  | 'autoScan'
  | 'visualizerEnabled'
  | 'disableSplashScreen'

export interface Settings {
  theme: Theme
  splashTheme: SplashTheme
  volume: number
  playMode: PlayMode
  language: string
  fontSize: number
  visualizationStyle: VisualizerStyle
  visualizationFrameRate: FrameRateOption
  rememberPlaybackStatus: boolean
  gaplessPlayback: boolean
  musicFolders: string[]
  includedFolders: string[]
  lyricsFolders: string[]
  minScanDuration: number
  autoScan: boolean
  visualizerEnabled: boolean
  disableSplashScreen: boolean
}
