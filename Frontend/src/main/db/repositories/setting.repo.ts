/**
 * 设置数据仓库
 */
import type {
  AccentPalette,
  AmbientStyle,
  DockStyle,
  HomeModuleId,
  ListDensity,
  LyricsStageStyle,
  NavLayout,
  SettingKey,
  Settings,
  SurfaceStyle
} from '../../types/settings';
import { cache, CACHE_KEYS, execute, invalidateSettingsCache, queryAll, queryOne, transaction } from '../index';

function cloneSettings(settings: Settings): Settings {
  return {
    ...settings,
    localMusicHeaders: [...settings.localMusicHeaders],
    musicFolders: [...settings.musicFolders],
    quickSwitchThemes: [...settings.quickSwitchThemes] as Settings['quickSwitchThemes'],
    homeModules: [...settings.homeModules],
    hiddenHomeModules: [...settings.hiddenHomeModules]
  }
}

const DEFAULT_HOME_MODULES: HomeModuleId[] = ['hero', 'stats', 'recent', 'favorites', 'playlists']
const VALID_PALETTES: readonly AccentPalette[] = [
  'cover',
  'aurora',
  'amber',
  'emerald',
  'ocean',
  'crimson',
  'sakura',
  'indigo',
  'gold',
  'custom'
]
const VALID_AMBIENT_STYLES: readonly AmbientStyle[] = ['aurora', 'mesh', 'pulse', 'spotlight']
const VALID_SURFACES: readonly SurfaceStyle[] = ['glass', 'silk', 'minimal']
const VALID_DOCKS: readonly DockStyle[] = ['orbital', 'floating', 'docked']
const VALID_NAVS: readonly NavLayout[] = ['arc', 'top', 'rail']
const VALID_STAGES: readonly LyricsStageStyle[] = ['vinyl', 'halo', 'poster', 'minimal']
const VALID_DENSITIES: readonly ListDensity[] = ['compact', 'comfortable', 'spacious']

function parseEnum<T extends string>(value: string, allowed: readonly T[], fallback: T): T {
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback
}

function parseHexColor(value: string, fallback: string): string {
  const trimmed = value.trim()
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed.toLowerCase() : fallback
}

function parseHomeModules(raw: string, includeMissing: boolean): HomeModuleId[] {
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return includeMissing ? [...DEFAULT_HOME_MODULES] : []
    }
    const valid = parsed.filter((item): item is HomeModuleId =>
      typeof item === 'string' && (DEFAULT_HOME_MODULES as readonly string[]).includes(item)
    )
    const unique = Array.from(new Set(valid))
    if (!includeMissing) {
      return unique
    }
    for (const id of DEFAULT_HOME_MODULES) {
      if (!unique.includes(id)) {
        unique.push(id)
      }
    }
    return unique
  } catch {
    return includeMissing ? [...DEFAULT_HOME_MODULES] : []
  }
}

/**
 * 获取所有设置
 */
export function getAllSettings(): Settings {
  const cached = cache.get<Settings>(CACHE_KEYS.SETTINGS)
  if (cached) {
    return cloneSettings(cached)
  }

  const rows = queryAll<{ key: string; value: string }>('SELECT key, value FROM settings')

  const settings: Settings = {
    theme: 'dark',
    splashTheme: 'cosmic',
    volume: 0.7,
    playMode: 'sequence',
    language: 'zh-CN',
    fontSize: 14,
    localMusicHeaders: ['title', 'artist', 'album', 'duration', 'created_at'],
    visualizationStyle: 'bars',
    visualizationFrameRate: 60,
    rememberPlaybackStatus: true,
    gaplessPlayback: false,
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
    hiddenHomeModules: []
  }

  for (const row of rows) {
    switch (row.key) {
      case 'theme':
        settings.theme = row.value as Settings['theme']
        break
      case 'splashTheme':
        settings.splashTheme = row.value as Settings['splashTheme']
        break
      case 'volume':
        settings.volume = parseFloat(row.value)
        break
      case 'playMode':
        settings.playMode = row.value as 'sequence' | 'loop' | 'single' | 'random'
        break
      case 'language':
        settings.language = row.value
        break
      case 'fontSize':
        settings.fontSize = parseInt(row.value) || 14
        break
      case 'localMusicHeaders':
        try {
          settings.localMusicHeaders = JSON.parse(row.value)
        } catch {
          settings.localMusicHeaders = ['title', 'artist', 'album', 'duration', 'created_at']
        }
        break
      case 'visualizationStyle':
        settings.visualizationStyle = row.value
        break
      case 'visualizationFrameRate':
        settings.visualizationFrameRate = parseInt(row.value) || 60
        break
      case 'rememberPlaybackStatus':
        settings.rememberPlaybackStatus = row.value === 'true'
        break
      case 'gaplessPlayback':
        settings.gaplessPlayback = row.value === 'true'
        break
      case 'musicFolders':
        try {
          settings.musicFolders = JSON.parse(row.value)
        } catch {
          settings.musicFolders = []
        }
        break
      case 'autoScan':
        settings.autoScan = row.value === 'true'
        break
      case 'visualizerEnabled':
        settings.visualizerEnabled = row.value === 'true'
        break
      case 'disableSplashScreen':
        settings.disableSplashScreen = row.value === 'true'
        break
      case 'showTrayIcon':
        settings.showTrayIcon = row.value === 'true'
        break
      case 'minimizeToTray':
        settings.minimizeToTray = row.value === 'true'
        break
      case 'closeToTray':
        settings.closeToTray = row.value === 'true'
        break
      case 'quickSwitchThemes':
        try {
          settings.quickSwitchThemes = JSON.parse(row.value)
        } catch {
          settings.quickSwitchThemes = ['dark', 'light']
        }
        break
      case 'accentPalette':
        settings.accentPalette = parseEnum(row.value, VALID_PALETTES, 'aurora')
        break
      case 'customPrimaryColor':
        settings.customPrimaryColor = parseHexColor(row.value, '#8b5cf6')
        break
      case 'customAccentColor':
        settings.customAccentColor = parseHexColor(row.value, '#ec4899')
        break
      case 'dynamicCoverAccent':
        settings.dynamicCoverAccent = row.value === 'true'
        break
      case 'ambientBackground':
        settings.ambientBackground = row.value === 'true'
        break
      case 'ambientStyle':
        settings.ambientStyle = parseEnum(row.value, VALID_AMBIENT_STYLES, 'aurora')
        break
      case 'ambientIntensity': {
        const parsed = parseFloat(row.value)
        settings.ambientIntensity = Number.isFinite(parsed)
          ? Math.min(1, Math.max(0.15, parsed))
          : 0.75
        break
      }
      case 'surfaceStyle':
        settings.surfaceStyle = parseEnum(row.value, VALID_SURFACES, 'glass')
        break
      case 'dockStyle':
        settings.dockStyle = parseEnum(row.value, VALID_DOCKS, 'orbital')
        break
      case 'navLayout':
        settings.navLayout = parseEnum(row.value, VALID_NAVS, 'arc')
        break
      case 'lyricsStageStyle':
        settings.lyricsStageStyle = parseEnum(row.value, VALID_STAGES, 'vinyl')
        break
      case 'listDensity':
        settings.listDensity = parseEnum(row.value, VALID_DENSITIES, 'comfortable')
        break
      case 'cardHoverTilt':
        settings.cardHoverTilt = row.value === 'true'
        break
      case 'homeModules':
        settings.homeModules = parseHomeModules(row.value, true)
        break
      case 'hiddenHomeModules':
        settings.hiddenHomeModules = parseHomeModules(row.value, false)
        break
    }
  }

  // 一次性将默认布局升级为「星轨唱盘 + 弧形轮盘」创意空间体验，保留后续用户的手动切换选择
  const hasSpatialUpgrade = rows.some((row) => row.key === 'spatialLayoutV1Applied')
  if (!hasSpatialUpgrade) {
    transaction(() => {
      execute(
        `INSERT INTO settings (key, value, updated_at)
         VALUES (?, ?, datetime('now', 'localtime'))
         ON CONFLICT(key) DO UPDATE SET
           value = excluded.value,
           updated_at = datetime('now', 'localtime')`,
        ['dockStyle', 'orbital']
      )
      execute(
        `INSERT INTO settings (key, value, updated_at)
         VALUES (?, ?, datetime('now', 'localtime'))
         ON CONFLICT(key) DO UPDATE SET
           value = excluded.value,
           updated_at = datetime('now', 'localtime')`,
        ['navLayout', 'arc']
      )
      execute(
        `INSERT INTO settings (key, value, updated_at)
         VALUES (?, ?, datetime('now', 'localtime'))
         ON CONFLICT(key) DO UPDATE SET
           value = excluded.value,
           updated_at = datetime('now', 'localtime')`,
        ['spatialLayoutV1Applied', 'true']
      )
    })
    settings.dockStyle = 'orbital'
    settings.navLayout = 'arc'
  }

  cache.set(CACHE_KEYS.SETTINGS, cloneSettings(settings))
  cache.set(CACHE_KEYS.MUSIC_FOLDERS, [...settings.musicFolders])

  return settings
}

/**
 * 获取单个设置项
 */
export function getSetting(key: SettingKey): string | null {
  const result = queryOne<{ value: string }>('SELECT value FROM settings WHERE key = ?', [key])
  return result?.value ?? null
}

/**
 * 设置单个配置项
 */
export function setSetting(key: SettingKey, value: string): boolean {
  const result = execute(`
    INSERT INTO settings (key, value, updated_at)
    VALUES (?, ?, datetime('now', 'localtime'))
    ON CONFLICT(key) DO UPDATE SET
      value = excluded.value,
      updated_at = datetime('now', 'localtime')
  `, [key, value])
  if (result.changes > 0) {
    invalidateSettingsCache()
  }
  return result.changes > 0
}

/**
 * 批量设置配置项
 */
export function setSettings(settings: Partial<Settings>): boolean {
  const ok = transaction(() => {
    for (const [key, value] of Object.entries(settings)) {
      let strValue: string
      if (typeof value === 'object') {
        strValue = JSON.stringify(value)
      } else if (typeof value === 'boolean') {
        strValue = value ? 'true' : 'false'
      } else {
        strValue = String(value)
      }

      execute(`
        INSERT INTO settings (key, value, updated_at)
        VALUES (?, ?, datetime('now', 'localtime'))
        ON CONFLICT(key) DO UPDATE SET
          value = excluded.value,
          updated_at = datetime('now', 'localtime')
      `, [key, strValue])
    }
    return true
  })
  if (ok) {
    invalidateSettingsCache()
  }
  return ok
}

/**
 * 获取音乐文件夹列表
 */
export function getMusicFolders(): string[] {
  const cached = cache.get<string[]>(CACHE_KEYS.MUSIC_FOLDERS)
  if (cached) {
    return [...cached]
  }

  const value = getSetting('musicFolders')
  let folders: string[] = []
  if (value) {
    try {
      const parsed = JSON.parse(value)
      if (Array.isArray(parsed)) {
        folders = parsed
      }
    } catch {
      folders = []
    }
  }

  cache.set(CACHE_KEYS.MUSIC_FOLDERS, [...folders])
  return folders
}

/**
 * 添加音乐文件夹
 */
export function addMusicFolder(folder: string): boolean {
  const folders = getMusicFolders()
  if (folders.includes(folder)) {
    return false
  }
  folders.push(folder)
  return setSetting('musicFolders', JSON.stringify(folders))
}

/**
 * 移除音乐文件夹
 */
export function removeMusicFolder(folder: string): boolean {
  const folders = getMusicFolders()
  const index = folders.indexOf(folder)
  if (index === -1) {
    return false
  }
  folders.splice(index, 1)
  return setSetting('musicFolders', JSON.stringify(folders))
}

/**
 * 重置所有设置为默认值
 */
export function resetSettings(): boolean {
  execute('DELETE FROM settings')

  const defaults = [
    ['theme', 'dark'],
    ['splashTheme', 'cosmic'],
    ['volume', '0.7'],
    ['playMode', 'sequence'],
    ['language', 'zh-CN'],
    ['fontSize', '14'],
    ['localMusicHeaders', '["title","artist","album","duration","created_at"]'],
    ['visualizationStyle', 'bars'],
    ['visualizationFrameRate', '60'],
    ['rememberPlaybackStatus', 'true'],
    ['gaplessPlayback', 'false'],
    ['musicFolders', '[]'],
    ['autoScan', 'true'],
    ['visualizerEnabled', 'true'],
    ['disableSplashScreen', 'false'],
    ['showTrayIcon', 'true'],
    ['minimizeToTray', 'false'],
    ['closeToTray', 'false'],
    ['quickSwitchThemes', '["dark","light"]'],
    ['accentPalette', 'aurora'],
    ['customPrimaryColor', '#8b5cf6'],
    ['customAccentColor', '#ec4899'],
    ['dynamicCoverAccent', 'true'],
    ['ambientBackground', 'true'],
    ['ambientStyle', 'aurora'],
    ['ambientIntensity', '0.75'],
    ['surfaceStyle', 'glass'],
    ['dockStyle', 'orbital'],
    ['navLayout', 'arc'],
    ['spatialLayoutV1Applied', 'true'],
    ['lyricsStageStyle', 'vinyl'],
    ['listDensity', 'comfortable'],
    ['cardHoverTilt', 'true'],
    ['homeModules', JSON.stringify(DEFAULT_HOME_MODULES)],
    ['hiddenHomeModules', '[]']
  ]

  const ok = transaction(() => {
    for (const [key, value] of defaults) {
      execute('INSERT INTO settings (key, value) VALUES (?, ?)', [key, value])
    }
    return true
  })
  invalidateSettingsCache()
  return ok
}
