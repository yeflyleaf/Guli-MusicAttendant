/**
 * 设置相关类型定义
 */

// 播放模式
export type PlayMode = 'sequence' | 'loop' | 'single' | 'random'

// 主题
export type Theme = 'dark' | 'light' | 'interstellar' | 'gothic' | 'papercut' | 'quantum' | 'sugarland' | 'wasteland'

// 开屏动画主题
export type SplashTheme = 'cosmic' | 'emerald' | 'molten' | 'abyss' | 'brass' | 'prism' | 'sanctum' | 'silicon' | 'ethereal' | 'cyber' | 'sakura' | 'chronos'

// Studio 强调色调色板
export type AccentPalette = 'cover' | 'aurora' | 'amber' | 'emerald' | 'ocean' | 'crimson' | 'sakura' | 'indigo' | 'gold' | 'custom'

// 流体光影风格
export type AmbientStyle = 'aurora' | 'mesh' | 'pulse' | 'spotlight'

// 材质风格
export type SurfaceStyle = 'glass' | 'silk' | 'minimal'

// 播放栏停靠风格
export type DockStyle = 'orbital' | 'floating' | 'docked'

// 导航栏布局
export type NavLayout = 'arc' | 'top' | 'rail'

// 歌词舞台风格
export type LyricsStageStyle = 'vinyl' | 'halo' | 'poster' | 'minimal'

// 列表密度
export type ListDensity = 'compact' | 'comfortable' | 'spacious'

// 首页模块 ID
export type HomeModuleId = 'hero' | 'stats' | 'recent' | 'favorites' | 'playlists'

// 设置键名
export type SettingKey =
  | 'theme'
  | 'splashTheme'
  | 'volume'
  | 'playMode'
  | 'language'
  | 'fontSize'
  | 'localMusicHeaders'
  | 'visualizationStyle'
  | 'visualizationFrameRate'
  | 'rememberPlaybackStatus'
  | 'gaplessPlayback'
  | 'musicFolders'
  | 'autoScan'
  | 'visualizerEnabled'
  | 'disableSplashScreen'
  | 'showTrayIcon'
  | 'minimizeToTray'
  | 'closeToTray'
  | 'quickSwitchThemes'
  | 'accentPalette'
  | 'customPrimaryColor'
  | 'customAccentColor'
  | 'dynamicCoverAccent'
  | 'ambientBackground'
  | 'ambientStyle'
  | 'ambientIntensity'
  | 'surfaceStyle'
  | 'dockStyle'
  | 'navLayout'
  | 'lyricsStageStyle'
  | 'listDensity'
  | 'cardHoverTilt'
  | 'homeModules'
  | 'hiddenHomeModules'

// 完整设置对象
export interface Settings {
  theme: Theme               // 主题：暗色/亮色/动态场景
  splashTheme: SplashTheme   // 开屏动画主题
  volume: number             // 音量 0-1
  playMode: PlayMode         // 播放模式
  language: string           // 语言
  fontSize: number           // 文字大小
  localMusicHeaders: string[] // 本地音乐列表显示的表头
  visualizationStyle: string // 音频可视化样式
  visualizationFrameRate: number // 音频可视化帧率
  rememberPlaybackStatus: boolean // 重启后记住播放状态
  gaplessPlayback: boolean   // 无缝播放
  musicFolders: string[]     // 音乐文件夹列表
  autoScan: boolean          // 启动时自动扫描
  visualizerEnabled: boolean // 启用可视化
  disableSplashScreen: boolean // 下次启动时关闭过场动画
  showTrayIcon: boolean      // 在系统托盘显示应用图标
  minimizeToTray: boolean    // 最小化到系统托盘
  closeToTray: boolean       // 关闭到系统托盘
  quickSwitchThemes: [Theme, Theme] // 快捷切换的主题
  accentPalette: AccentPalette // Studio 强调色调色板
  customPrimaryColor: string // 自定义主强调色 HEX
  customAccentColor: string // 自定义副强调色 HEX
  dynamicCoverAccent: boolean // 封面动态取色
  ambientBackground: boolean // 流体光影环境背景
  ambientStyle: AmbientStyle // 流体光影流态风格
  ambientIntensity: number // 流体光影强度 0.15 - 1.0
  surfaceStyle: SurfaceStyle // 表面材质风格
  dockStyle: DockStyle // 底部播放栏停靠样式
  navLayout: NavLayout // 导航布局位置
  lyricsStageStyle: LyricsStageStyle // 歌词舞台样式
  listDensity: ListDensity // 歌曲列表视觉密度
  cardHoverTilt: boolean // 卡片 3D 指针微倾动效
  homeModules: HomeModuleId[] // 首页模块排序
  hiddenHomeModules: HomeModuleId[] // 首页隐藏模块
}
