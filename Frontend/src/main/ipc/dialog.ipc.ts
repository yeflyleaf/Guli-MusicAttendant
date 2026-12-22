/**
 * 对话框相关 IPC 通信处理
 * 处理文件选择、消息提示等系统对话框
 */
import { dialog, ipcMain, shell } from 'electron'
import fs from 'fs'
import path from 'path'
import * as settingRepo from '../db/repositories/setting.repo'
import { scanDirectories, scanDirectory } from '../services/scanner.service'
import { getMainWindow } from '../services/window.service'
import { tMain } from '../utils/i18n'

/**
 * 从脚本内容中解析元数据
 * 支持以下格式的注释头：
 * // @name 源名称
 * // @version 1.0.0
 * // @icon 🎵
 * // @author 作者名
 */
function parseScriptMetadata(content: string, filePath: string): {
  name: string
  version: string
  icon?: string
  author?: string
} {
  const lines = content.split('\n').slice(0, 30) // 只检查前30行
  const metadata: Record<string, string> = {}

  for (const line of lines) {
    const match = line.match(/^\s*\/\/\s*@(\w+)\s+(.+)$/)
    if (match) {
      metadata[match[1].toLowerCase()] = match[2].trim()
    }
  }

  // 如果没有找到名称，使用文件名作为默认名称
  const defaultName = path.basename(filePath, '.js')

  return {
    name: metadata.name || defaultName,
    version: metadata.version || '1.0.0',
    icon: metadata.icon,
    author: metadata.author
  }
}

/**
 * 注册对话框相关的 IPC 处理器
 */
export function setupDialogIpc(): void {
  // 选择文件夹
  ipcMain.handle('dialog:selectFolder', async () => {
    const mainWindow = getMainWindow()
    if (!mainWindow) return null

    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory'],
      title: tMain('selectMusicFolder')
    })

    if (result.canceled || result.filePaths.length === 0) {
      return null
    }

    return result.filePaths[0]
  })

  // 选择多个文件夹
  ipcMain.handle('dialog:selectFolders', async () => {
    const mainWindow = getMainWindow()
    if (!mainWindow) return []

    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory', 'multiSelections'],
      title: tMain('selectMusicFolder')
    })

    if (result.canceled) {
      return []
    }

    return result.filePaths
  })

  // 选择音频文件
  ipcMain.handle('dialog:selectAudioFiles', async () => {
    const mainWindow = getMainWindow()
    if (!mainWindow) return []

    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile', 'multiSelections'],
      title: tMain('selectAudioFiles'),
      filters: [
        { name: tMain('audioFilesFilter'), extensions: ['mp3', 'flac', 'wav', 'aac', 'm4a', 'ogg', 'wma'] },
        { name: tMain('allFilesFilter'), extensions: ['*'] }
      ]
    })

    if (result.canceled) {
      return []
    }

    return result.filePaths
  })

  // 选择脚本文件（用于导入音乐源）
  ipcMain.handle('dialog:selectScriptFile', async () => {
    const mainWindow = getMainWindow()
    if (!mainWindow) return null

    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile'],
      title: tMain('selectScriptFile'),
      filters: [
        { name: tMain('jsFilesFilter'), extensions: ['js'] },
        { name: tMain('allFilesFilter'), extensions: ['*'] }
      ]
    })

    if (result.canceled || result.filePaths.length === 0) {
      return null
    }

    // 读取脚本文件内容并解析基本信息
    const filePath = result.filePaths[0]
    try {
      const content = await fs.promises.readFile(filePath, 'utf-8')

      // 尝试从脚本内容中提取元数据（如果脚本遵循特定格式）
      const metadata = parseScriptMetadata(content, filePath)

      return {
        filePath,
        content,
        ...metadata
      }
    } catch (error) {
      console.error('[Dialog] 读取脚本文件失败:', error)
      return { filePath, error: tMain('readFileFailed') }
    }
  })

  // 从 URL 获取脚本内容（用于在线导入音乐源）
  ipcMain.handle('dialog:fetchUrlContent', async (_event, url: string) => {
    try {
      // 使用 fetch API 获取 URL 内容
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      })

      if (!response.ok) {
        console.error('[Dialog] 获取 URL 内容失败:', response.status, response.statusText)
        return null
      }

      const content = await response.text()

      // 解析脚本元数据
      const metadata = parseScriptMetadata(content, url)

      return {
        content,
        ...metadata,
        sourceUrl: url
      }
    } catch (error) {
      console.error('[Dialog] 获取 URL 内容失败:', error)
      return null
    }
  })

  // 扫描文件夹
  ipcMain.handle('dialog:scanFolder', async (_event, folderPath?: string) => {
    let targetPath = folderPath

    // 如果没有指定路径，弹出选择对话框
    if (!targetPath) {
      const mainWindow = getMainWindow()
      if (!mainWindow) return null

      const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openDirectory'],
        title: tMain('selectScanFolder')
      })

      if (result.canceled || result.filePaths.length === 0) {
        return null
      }

      targetPath = result.filePaths[0]
    }

    // 执行扫描
    const scanResult = await scanDirectory(targetPath, (current, total, file) => {
      // 发送进度到渲染进程
      const mainWindow = getMainWindow()
      if (mainWindow) {
        mainWindow.webContents.send('scan:progress', { current, total, file })
      }
    })

    return scanResult
  })

  // 扫描所有已添加的音乐文件夹
  ipcMain.handle('dialog:scanAllFolders', async () => {
    const folders = settingRepo.getMusicFolders()

    if (folders.length === 0) {
      return { total: 0, added: 0, skipped: 0, failed: 0, errors: [tMain('noMusicFoldersConfigured')] }
    }

    const scanResult = await scanDirectories(folders, (current, total, file, dir) => {
      const mainWindow = getMainWindow()
      if (mainWindow) {
        mainWindow.webContents.send('scan:progress', { current, total, file, dir })
      }
    })

    return scanResult
  })

  // 扫描所有已添加的音乐文件夹（增量扫描，只添加不删除）
  ipcMain.handle('dialog:resetAndScanAllFolders', async () => {
    const folders = settingRepo.getMusicFolders()

    if (folders.length === 0) {
      return { total: 0, added: 0, skipped: 0, failed: 0, errors: [tMain('noMusicFoldersConfigured')] }
    }

    // 增量扫描：不删除现有记录，只添加新歌曲
    console.log('[IPC] Starting incremental scan (add only, no delete)')

    const scanResult = await scanDirectories(folders, (current, total, file, dir) => {
      const mainWindow = getMainWindow()
      if (mainWindow) {
        mainWindow.webContents.send('scan:progress', { current, total, file, dir })
      }
    })

    return scanResult
  })

  // 在文件管理器中显示文件
  ipcMain.handle('dialog:showInFolder', (_event, filePath: string) => {
    shell.showItemInFolder(filePath)
  })

  // 用默认程序打开文件
  ipcMain.handle('dialog:openFile', (_event, filePath: string) => {
    return shell.openPath(filePath)
  })

  // 显示消息框
  ipcMain.handle('dialog:showMessage', async (_event, options: {
    type?: 'none' | 'info' | 'error' | 'question' | 'warning'
    title?: string
    message: string
    detail?: string
    buttons?: string[]
  }) => {
    const mainWindow = getMainWindow()
    if (!mainWindow) return -1

    const result = await dialog.showMessageBox(mainWindow, {
      type: options.type || 'info',
      title: options.title || tMain('infoTitle'),
      message: options.message,
      detail: options.detail,
      buttons: options.buttons || [tMain('okButton')]
    })

    return result.response
  })

  // 显示确认对话框
  ipcMain.handle('dialog:confirm', async (_event, message: string, title?: string) => {
    const mainWindow = getMainWindow()
    if (!mainWindow) return false

    const result = await dialog.showMessageBox(mainWindow, {
      type: 'question',
      title: title || tMain('confirmTitle'),
      message: message,
      buttons: [tMain('okButton'), tMain('cancelButton')],
      defaultId: 0,
      cancelId: 1
    })

    return result.response === 0
  })

  // 读取文件内容
  ipcMain.handle('dialog:readFile', async (_event, filePath: string) => {
    try {
      return await fs.promises.readFile(filePath, 'utf-8')
    } catch (e) {
      console.error('Failed to read file:', filePath, e)
      return null
    }
  })

  // 验证歌曲路径是否在音乐文件夹中，并同步返回文件是否存在（单次 IPC 完成双校验）
  ipcMain.handle('dialog:validateMusicPath', async (_event, filePath: string) => {
    const folders = settingRepo.getMusicFolders()

    const checkAccess = async (target: string): Promise<boolean> => {
      try {
        await fs.promises.access(target)
        return true
      } catch {
        return false
      }
    }

    const normalizedPath = filePath.replace(/\\/g, '/').toLowerCase()
    const inFolder =
      folders.length > 0 &&
      folders.some((folder) => normalizedPath.startsWith(folder.replace(/\\/g, '/').toLowerCase()))

    const fileExists = await checkAccess(filePath)
    if (!fileExists) {
      return {
        valid: false,
        inFolder,
        fileExists: false,
        musicFolders: folders
      }
    }

    if (inFolder) {
      return { valid: true, inFolder: true, fileExists: true }
    }

    return {
      valid: false,
      inFolder: false,
      fileExists: true,
      musicFolders: folders
    }
  })

  // 检查单个文件是否存在
  ipcMain.handle('dialog:checkFileExists', async (_event, filePath: string) => {
    try {
      await fs.promises.access(filePath)
      return true
    } catch {
      return false
    }
  })

  // 批量检查文件是否存在（异步并发分批，避免阻塞主进程）
  ipcMain.handle('dialog:checkFilesExist', async (_event, filePaths: string[]) => {
    const result: Record<string, boolean> = {}
    const BATCH_SIZE = 32
    for (let i = 0; i < filePaths.length; i += BATCH_SIZE) {
      const batch = filePaths.slice(i, i + BATCH_SIZE)
      await Promise.all(
        batch.map(async (filePath) => {
          try {
            await fs.promises.access(filePath)
            result[filePath] = true
          } catch {
            result[filePath] = false
          }
        })
      )
    }
    return result
  })

  console.log('[IPC] Dialog handler registered')
}
