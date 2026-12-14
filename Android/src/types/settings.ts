export type PlayMode = 'sequence' | 'loop' | 'single' | 'random'

export type Theme = 'dark' | 'light'

export type SplashTheme = 'cosmic' | 'emerald' | 'silicon' | 'ethereal'

export type VisualizerStyle = 'bars' | 'wave' | 'spectrum' | 'mirror' | 'mountain' | 'orbit'

export type AccentPalette =
  | 'classic'
  | 'aurora'
  | 'vinylGold'
  | 'jadeMist'
  | 'crimsonVelvet'
  | 'electricCyan'

export type PlayerStageStyle = 'vinyl' | 'liquid' | 'cassette' | 'poster'

export type HomeSpaceStyle = 'orbital' | 'classic'

export type PlayerScrubberStyle = 'waveform' | 'line'

export type SurfaceStyle = 'fluid' | 'editorial'

export type NavStyle = 'floating' | 'docked'

export type ListDensity = 'comfortable' | 'compact'

export type HomeModuleId = 'hero' | 'stats' | 'recent' | 'favorites' | 'playlists'

export const ACCENT_PALETTE_OPTIONS: readonly AccentPalette[] = [
  'classic',
  'aurora',
  'vinylGold',
  'jadeMist',
  'crimsonVelvet',
  'electricCyan',
] as const

export const PLAYER_STAGE_OPTIONS: readonly PlayerStageStyle[] = [
  'vinyl',
  'liquid',
  'cassette',
  'poster',
] as const

export const HOME_SPACE_OPTIONS: readonly HomeSpaceStyle[] = ['orbital', 'classic'] as const

export const PLAYER_SCRUBBER_OPTIONS: readonly PlayerScrubberStyle[] = [
  'waveform',
  'line',
] as const

export const SURFACE_STYLE_OPTIONS: readonly SurfaceStyle[] = [
  'fluid',
  'editorial',
] as const

export const DEFAULT_HOME_MODULES: readonly HomeModuleId[] = [
  'hero',
  'stats',
  'recent',
  'favorites',
  'playlists',
] as const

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
  | 'accentPalette'
  | 'dynamicCoverAccent'
  | 'ambientBackground'
  | 'ambientIntensity'
  | 'playerStageStyle'
  | 'homeSpaceStyle'
  | 'playerScrubberStyle'
  | 'surfaceStyle'
  | 'navStyle'
  | 'listDensity'
  | 'homeModules'
  | 'hiddenHomeModules'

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
  accentPalette?: AccentPalette
  dynamicCoverAccent?: boolean
  ambientBackground?: boolean
  ambientIntensity?: number
  playerStageStyle?: PlayerStageStyle
  homeSpaceStyle?: HomeSpaceStyle
  playerScrubberStyle?: PlayerScrubberStyle
  surfaceStyle?: SurfaceStyle
  navStyle?: NavStyle
  listDensity?: ListDensity
  homeModules?: HomeModuleId[]
  hiddenHomeModules?: HomeModuleId[]
}

export interface ResolvedAppearanceSettings {
  theme: Theme
  splashTheme: SplashTheme
  fontSize: number
  visualizationStyle: VisualizerStyle
  visualizationFrameRate: FrameRateOption
  visualizerEnabled: boolean
  accentPalette: AccentPalette
  dynamicCoverAccent: boolean
  ambientBackground: boolean
  ambientIntensity: number
  playerStageStyle: PlayerStageStyle
  homeSpaceStyle: HomeSpaceStyle
  playerScrubberStyle: PlayerScrubberStyle
  surfaceStyle: SurfaceStyle
  navStyle: NavStyle
  listDensity: ListDensity
  homeModules: HomeModuleId[]
  hiddenHomeModules: HomeModuleId[]
}
