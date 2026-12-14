/**
 * 设置状态管理
 */
import { setLocale, type LocaleCode } from '@/locales'
import type { DockStyle, HomeModuleId, NavLayout, PlayMode, Settings, SplashTheme, Theme } from '@/types/settings'
import { defineStore } from 'pinia'

const DEFAULT_HOME_MODULES: HomeModuleId[] = ['hero', 'stats', 'recent', 'favorites', 'playlists']

interface SettingsState extends Settings {
  isLoaded: boolean
  lastClassicDock: Extract<DockStyle, 'floating' | 'docked'>
  lastClassicNav: Extract<NavLayout, 'top' | 'rail'>
}

export const useSettingsStore = defineStore('settings', {
  state: (): SettingsState => ({
    theme: 'dark',
    splashTheme: 'cosmic',
    volume: 0.6,
    playMode: 'sequence',
    language: 'zh-CN',
    fontSize: 14,
    localMusicHeaders: ['title', 'artist', 'album', 'duration', 'created_at'],
    visualizationStyle: 'bars',
    visualizationFrameRate: 60,
    rememberPlaybackStatus: true,
    gaplessPlayback: true,
    musicFolders: [],
    autoScan: true,
    visualizerEnabled: true,
    disableSplashScreen: false,
    showTrayIcon: true,
    minimizeToTray: false,
    closeToTray: false,
    quickSwitchThemes: ['dark', 'light'],
    accentPalette: 'aurora',
    customPrimaryColor: '#8b5cf6',
    customAccentColor: '#ec4899',
    dynamicCoverAccent: true,
    ambientBackground: true,
    ambientStyle: 'aurora',
    ambientIntensity: 0.75,
    surfaceStyle: 'glass',
    dockStyle: 'orbital',
    navLayout: 'arc',
    lyricsStageStyle: 'vinyl',
    listDensity: 'comfortable',
    cardHoverTilt: true,
    homeModules: [...DEFAULT_HOME_MODULES],
    hiddenHomeModules: [],
    isLoaded: false,
    lastClassicDock: 'floating',
    lastClassicNav: 'top'
  }),

  getters: {
    isCreativeSpatialLayout: (state) => state.dockStyle === 'orbital' || state.navLayout === 'arc'
  },

  actions: {
    /**
     * 加载设置
     */
    async loadSettings() {
      try {
        const settings = await window.electron.settings.getAll()

        this.theme = settings.theme as Theme
        this.splashTheme = (settings.splashTheme ?? 'cosmic') as SplashTheme
        this.volume = Number(settings.volume ?? 0.7)
        this.playMode = settings.playMode as PlayMode
        this.language = settings.language
        this.fontSize = Number(settings.fontSize ?? 14)
        this.localMusicHeaders = settings.localMusicHeaders ?? ['title', 'artist', 'album', 'duration', 'created_at']
        this.visualizationStyle = settings.visualizationStyle ?? 'bars'
        this.visualizationFrameRate = Number(settings.visualizationFrameRate ?? 60)
        this.rememberPlaybackStatus = Boolean(settings.rememberPlaybackStatus ?? true)
        this.gaplessPlayback = Boolean(settings.gaplessPlayback ?? false)
        this.musicFolders = settings.musicFolders ?? []
        this.autoScan = Boolean(settings.autoScan ?? true)
        this.visualizerEnabled = Boolean(settings.visualizerEnabled ?? true)
        this.disableSplashScreen = Boolean(settings.disableSplashScreen ?? false)
        this.showTrayIcon = Boolean(settings.showTrayIcon ?? true)
        this.minimizeToTray = Boolean(settings.minimizeToTray ?? false)
        this.closeToTray = Boolean(settings.closeToTray ?? false)
        this.quickSwitchThemes = (settings.quickSwitchThemes ?? ['dark', 'light']) as unknown as [Theme, Theme]
        this.accentPalette = settings.accentPalette ?? 'aurora'
        this.customPrimaryColor = settings.customPrimaryColor ?? '#8b5cf6'
        this.customAccentColor = settings.customAccentColor ?? '#ec4899'
        this.dynamicCoverAccent = Boolean(settings.dynamicCoverAccent ?? true)
        this.ambientBackground = Boolean(settings.ambientBackground ?? true)
        this.ambientStyle = settings.ambientStyle ?? 'aurora'
        this.ambientIntensity = Number(settings.ambientIntensity ?? 0.75)
        this.surfaceStyle = settings.surfaceStyle ?? 'glass'
        this.dockStyle = settings.dockStyle ?? 'orbital'
        this.navLayout = settings.navLayout ?? 'arc'
        if (this.dockStyle === 'floating' || this.dockStyle === 'docked') {
          this.lastClassicDock = this.dockStyle
        }
        if (this.navLayout === 'top' || this.navLayout === 'rail') {
          this.lastClassicNav = this.navLayout
        }
        this.lyricsStageStyle = settings.lyricsStageStyle ?? 'vinyl'
        this.listDensity = settings.listDensity ?? 'comfortable'
        this.cardHoverTilt = Boolean(settings.cardHoverTilt ?? true)
        this.homeModules = settings.homeModules?.length ? [...settings.homeModules] : [...DEFAULT_HOME_MODULES]
        this.hiddenHomeModules = settings.hiddenHomeModules ? [...settings.hiddenHomeModules] : []

        this.isLoaded = true

        // 应用主题和外观
        this.applyTheme()
        this.applyAppearance()
        this.applyLanguage()

      } catch (error) {
        console.error('[Settings] 加载设置失败:', error)
      }
    },

    /**
     * 保存设置
     */
    async saveSettings(settings: Partial<Settings>) {
      try {
        // 将响应式对象转换为普通对象，避免 IPC 克隆错误
        const rawSettings = JSON.parse(JSON.stringify(settings))
        await window.electron.settings.setMultiple(rawSettings)

        // 更新本地状态
        Object.assign(this, settings)
        if (settings.dockStyle === 'floating' || settings.dockStyle === 'docked') {
          this.lastClassicDock = settings.dockStyle
        }
        if (settings.navLayout === 'top' || settings.navLayout === 'rail') {
          this.lastClassicNav = settings.navLayout
        }

        // 如果更改了主题，应用主题
        if (settings.theme) {
          this.applyTheme()
        }

        // 如果更改了外观或布局设置，应用外观
        if (
          settings.fontSize !== undefined ||
          settings.accentPalette !== undefined ||
          settings.customPrimaryColor !== undefined ||
          settings.customAccentColor !== undefined ||
          settings.ambientBackground !== undefined ||
          settings.ambientStyle !== undefined ||
          settings.ambientIntensity !== undefined ||
          settings.surfaceStyle !== undefined ||
          settings.dockStyle !== undefined ||
          settings.navLayout !== undefined ||
          settings.listDensity !== undefined ||
          settings.cardHoverTilt !== undefined ||
          settings.theme !== undefined
        ) {
          this.applyAppearance()
        }

        return true
      } catch (error) {
        console.error('[Settings] 保存设置失败:', error)
        return false
      }
    },

    /**
     * 设置主题
     */
    async setTheme(theme: Theme) {
      console.log('[SettingsStore] setTheme called with:', theme)
      this.theme = theme
      this.applyTheme()
      await window.electron.settings.set('theme', theme)
      console.log('[SettingsStore] Theme saved, current theme:', this.theme)
    },

    /**
     * 设置快捷切换主题
     */
    async setQuickSwitchThemes(themes: [Theme, Theme]) {
      this.quickSwitchThemes = themes
      await window.electron.settings.setMultiple({ quickSwitchThemes: themes })
    },

    /**
     * 切换快捷主题
     */
    async toggleQuickSwitchTheme() {
      const [theme1, theme2] = this.quickSwitchThemes
      const nextTheme = this.theme === theme1 ? theme2 : theme1
      await this.setTheme(nextTheme)
    },

    /**
     * 一键切换创意空间形态（星轨唱盘 + 弧形轮盘）与经典布局
     */
    async toggleCreativeSpatialLayout() {
      if (this.isCreativeSpatialLayout) {
        await this.saveSettings({
          dockStyle: this.lastClassicDock,
          navLayout: this.lastClassicNav
        })
      } else {
        if (this.dockStyle === 'floating' || this.dockStyle === 'docked') {
          this.lastClassicDock = this.dockStyle
        }
        if (this.navLayout === 'top' || this.navLayout === 'rail') {
          this.lastClassicNav = this.navLayout
        }
        await this.saveSettings({
          dockStyle: 'orbital',
          navLayout: 'arc'
        })
      }
    },

    /**
     * 更新首页模块排序与可见性
     */
    async setHomeLayout(order: HomeModuleId[], hidden: HomeModuleId[]) {
      await this.saveSettings({
        homeModules: [...order],
        hiddenHomeModules: [...hidden]
      })
    },

    /**
     * 重置首页模块布局
     */
    async resetHomeLayout() {
      await this.saveSettings({
        homeModules: [...DEFAULT_HOME_MODULES],
        hiddenHomeModules: []
      })
    },

    /**
     * 应用主题
     */
    applyTheme() {
      document.documentElement.classList.remove('light', 'dark', 'interstellar', 'gothic', 'papercut', 'quantum', 'sugarland', 'wasteland')
      document.documentElement.classList.add(this.theme)

      if (this.theme === 'dark' || this.theme === 'interstellar' || this.theme === 'gothic' || this.theme === 'papercut' || this.theme === 'quantum' || this.theme === 'wasteland') {
        document.documentElement.classList.add('dark')
      }

      this.applyAppearance()
    },

    /**
     * 应用外观设置
     */
    applyAppearance() {
      const root = document.documentElement
      root.style.setProperty('--font-size-base', `${this.fontSize}px`)
      root.style.setProperty('--ambient-intensity', String(this.ambientIntensity))
      root.dataset.surface = this.surfaceStyle
      root.dataset.dock = this.dockStyle
      root.dataset.nav = this.navLayout
      root.dataset.density = this.listDensity
      root.dataset.tilt = this.cardHoverTilt ? 'on' : 'off'
      root.dataset.ambientStyle = this.ambientStyle

      // Studio palette 仅作用于 dark / light 模式，避免干扰 6 个动态场景主题
      if (this.theme === 'dark' || this.theme === 'light') {
        root.dataset.palette = this.accentPalette
      } else {
        delete root.dataset.palette
      }
    },

    /**
     * 应用语言设置
     */
    applyLanguage() {
      setLocale(this.language as LocaleCode)
    },

    /**
     * 设置语言
     */
    async setLanguage(language: string) {
      this.language = language
      this.applyLanguage()
      await window.electron.settings.set('language', language)
    },

    /**
     * 设置音量
     */
    async setVolume(volume: number) {
      this.volume = volume
      await window.electron.settings.setMultiple({ volume })
    },

    /**
     * 设置播放模式
     */
    async setPlayMode(mode: PlayMode) {
      this.playMode = mode
      await window.electron.settings.set('playMode', mode)
    },

    /**
     * 添加音乐文件夹
     */
    async addMusicFolder(folder: string) {
      try {
        await window.electron.settings.addMusicFolder(folder)
        this.musicFolders.push(folder)

        // 添加文件夹后，重新验证所有歌曲路径
        import('@/store/library.store').then(({ useLibraryStore }) => {
          const libraryStore = useLibraryStore()
          libraryStore.validateMusicPaths()
        })

        return true
      } catch (error) {
        console.error('[Settings] 添加音乐文件夹失败:', error)
        return false
      }
    },

    /**
     * 移除音乐文件夹
     */
    async removeMusicFolder(folder: string) {
      try {
        await window.electron.settings.removeMusicFolder(folder)
        this.musicFolders = this.musicFolders.filter(f => f !== folder)

        // 删除文件夹后，验证所有歌曲路径
        import('@/store/library.store').then(({ useLibraryStore }) => {
          const libraryStore = useLibraryStore()
          libraryStore.validateMusicPaths()
        })

        return true
      } catch (error) {
        console.error('[Settings] 移除音乐文件夹失败:', error)
        return false
      }
    },

    /**
     * 重置设置
     */
    async resetSettings() {
      try {
        await window.electron.settings.reset()
        await this.loadSettings()
        return true
      } catch (error) {
        console.error('[Settings] 重置设置失败:', error)
        return false
      }
    }
  }
})
