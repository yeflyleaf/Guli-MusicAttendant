/**
 * 主进程六国语言本地化工具（托盘菜单、原生对话框、主窗口标题）
 */
import * as settingRepo from '../db/repositories/setting.repo'

export type MainLocaleCode = 'zh-CN' | 'en-US' | 'ar-SA' | 'fr-FR' | 'ru-RU' | 'es-ES'

export const MAIN_MESSAGES = {
  'zh-CN': {
    appName: '故里音乐助手',
    nowPlaying: '正在播放: {title}',
    artistLabel: '歌手: {artist}',
    trackLabel: '曲名: {title}',
    unknownArtist: '未知歌手',
    showMainWindow: '显示主窗口',
    play: '播放',
    pause: '暂停',
    previous: '上一曲',
    next: '下一曲',
    quit: '退出',
    selectMusicFolder: '选择音乐文件夹',
    selectAudioFiles: '选择音频文件',
    audioFilesFilter: '音频文件',
    allFilesFilter: '所有文件',
    selectScriptFile: '选择音乐源脚本文件',
    jsFilesFilter: 'JavaScript 文件',
    readFileFailed: '读取文件失败',
    selectScanFolder: '选择要扫描的音乐文件夹',
    noMusicFoldersConfigured: '未设置音乐文件夹',
    infoTitle: '提示',
    confirmTitle: '确认',
    okButton: '确定',
    cancelButton: '取消'
  },
  'en-US': {
    appName: 'Guli Music Assistant',
    nowPlaying: 'Now Playing: {title}',
    artistLabel: 'Artist: {artist}',
    trackLabel: 'Track: {title}',
    unknownArtist: 'Unknown Artist',
    showMainWindow: 'Show Main Window',
    play: 'Play',
    pause: 'Pause',
    previous: 'Previous',
    next: 'Next',
    quit: 'Quit',
    selectMusicFolder: 'Select Music Folder',
    selectAudioFiles: 'Select Audio Files',
    audioFilesFilter: 'Audio Files',
    allFilesFilter: 'All Files',
    selectScriptFile: 'Select Music Source Script',
    jsFilesFilter: 'JavaScript Files',
    readFileFailed: 'Failed to read file',
    selectScanFolder: 'Select Music Folder to Scan',
    noMusicFoldersConfigured: 'No music folders configured',
    infoTitle: 'Information',
    confirmTitle: 'Confirm',
    okButton: 'OK',
    cancelButton: 'Cancel'
  },
  'ar-SA': {
    appName: 'مساعد قولي للموسيقى',
    nowPlaying: 'قيد التشغيل: {title}',
    artistLabel: 'الفنان: {artist}',
    trackLabel: 'المقطع: {title}',
    unknownArtist: 'فنان غير معروف',
    showMainWindow: 'إظهار النافذة الرئيسية',
    play: 'تشغيل',
    pause: 'إيقاف مؤقت',
    previous: 'السابق',
    next: 'التالي',
    quit: 'خروج',
    selectMusicFolder: 'تحديد مجلد الموسيقى',
    selectAudioFiles: 'تحديد ملفات صوتية',
    audioFilesFilter: 'ملفات صوتية',
    allFilesFilter: 'جميع الملفات',
    selectScriptFile: 'تحديد ملف نص برمجي لمصدر الموسيقى',
    jsFilesFilter: 'ملفات JavaScript',
    readFileFailed: 'فشلت قراءة الملف',
    selectScanFolder: 'تحديد مجلد الموسيقى للفحص',
    noMusicFoldersConfigured: 'لم يتم إعداد مجلدات موسيقى',
    infoTitle: 'تنبيه',
    confirmTitle: 'تأكيد',
    okButton: 'موافق',
    cancelButton: 'إلغاء'
  },
  'fr-FR': {
    appName: 'Assistant Musique Guli',
    nowPlaying: 'Lecture en cours : {title}',
    artistLabel: 'Artiste : {artist}',
    trackLabel: 'Titre : {title}',
    unknownArtist: 'Artiste inconnu',
    showMainWindow: 'Afficher la fenêtre principale',
    play: 'Lecture',
    pause: 'Pause',
    previous: 'Précédent',
    next: 'Suivant',
    quit: 'Quitter',
    selectMusicFolder: 'Sélectionner un dossier musical',
    selectAudioFiles: 'Sélectionner des fichiers audio',
    audioFilesFilter: 'Fichiers audio',
    allFilesFilter: 'Tous les fichiers',
    selectScriptFile: 'Sélectionner un script de source musicale',
    jsFilesFilter: 'Fichiers JavaScript',
    readFileFailed: 'Échec de la lecture du fichier',
    selectScanFolder: 'Sélectionner le dossier musical à analyser',
    noMusicFoldersConfigured: 'Aucun dossier musical configuré',
    infoTitle: 'Information',
    confirmTitle: 'Confirmer',
    okButton: 'OK',
    cancelButton: 'Annuler'
  },
  'ru-RU': {
    appName: 'Музыкальный помощник Guli',
    nowPlaying: 'Сейчас играет: {title}',
    artistLabel: 'Исполнитель: {artist}',
    trackLabel: 'Трек: {title}',
    unknownArtist: 'Неизвестный исполнитель',
    showMainWindow: 'Показать главное окно',
    play: 'Воспроизвести',
    pause: 'Пауза',
    previous: 'Предыдущий',
    next: 'Следующий',
    quit: 'Выход',
    selectMusicFolder: 'Выбрать папку с музыкой',
    selectAudioFiles: 'Выбрать аудиофайлы',
    audioFilesFilter: 'Аудиофайлы',
    allFilesFilter: 'Все файлы',
    selectScriptFile: 'Выбрать скрипт источника музыки',
    jsFilesFilter: 'Файлы JavaScript',
    readFileFailed: 'Не удалось прочитать файл',
    selectScanFolder: 'Выбрать папку с музыкой для сканирования',
    noMusicFoldersConfigured: 'Папки с музыкой не настроены',
    infoTitle: 'Уведомление',
    confirmTitle: 'Подтверждение',
    okButton: 'ОК',
    cancelButton: 'Отмена'
  },
  'es-ES': {
    appName: 'Asistente Musical Guli',
    nowPlaying: 'Reproduciendo: {title}',
    artistLabel: 'Artista: {artist}',
    trackLabel: 'Pista: {title}',
    unknownArtist: 'Artista desconocido',
    showMainWindow: 'Mostrar ventana principal',
    play: 'Reproducir',
    pause: 'Pausar',
    previous: 'Anterior',
    next: 'Siguiente',
    quit: 'Salir',
    selectMusicFolder: 'Seleccionar carpeta de música',
    selectAudioFiles: 'Seleccionar archivos de audio',
    audioFilesFilter: 'Archivos de audio',
    allFilesFilter: 'Todos los archivos',
    selectScriptFile: 'Seleccionar script de fuente musical',
    jsFilesFilter: 'Archivos JavaScript',
    readFileFailed: 'Error al leer el archivo',
    selectScanFolder: 'Seleccionar carpeta de música para escanear',
    noMusicFoldersConfigured: 'No hay carpetas de música configuradas',
    infoTitle: 'Información',
    confirmTitle: 'Confirmar',
    okButton: 'Aceptar',
    cancelButton: 'Cancelar'
  }
} as const

export type MainMessageKey = keyof (typeof MAIN_MESSAGES)['zh-CN']

const SUPPORTED_LOCALES = new Set<string>(Object.keys(MAIN_MESSAGES))
const UNKNOWN_ARTIST_VALUES = new Set(['未知歌手', '未知艺术家', 'unknown artist', '<unknown>'])

/**
 * 获取主进程当前生效语言
 */
export function getMainLocale(): MainLocaleCode {
  try {
    const lang = settingRepo.getSetting('language')
    if (lang && SUPPORTED_LOCALES.has(lang)) {
      return lang as MainLocaleCode
    }
  } catch {
    // 数据库尚未初始化时回退到默认语言
  }
  return 'zh-CN'
}

/**
 * 翻译主进程文案并替换命名占位符
 */
export function tMain(key: MainMessageKey, params?: Record<string, string | number>): string {
  const locale = getMainLocale()
  let template: string = MAIN_MESSAGES[locale][key] || MAIN_MESSAGES['zh-CN'][key]
  if (params) {
    for (const [paramKey, paramValue] of Object.entries(params)) {
      template = template.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue))
    }
  }
  return template
}

/**
 * 本地化主进程歌手兜底名称
 */
export function formatMainArtist(artist?: string | null): string {
  const trimmed = artist?.trim()
  if (!trimmed || UNKNOWN_ARTIST_VALUES.has(trimmed.toLowerCase())) {
    return tMain('unknownArtist')
  }
  return trimmed
}
