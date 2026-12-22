/**
 * 媒体相关 IPC 处理器
 * 提供封面图 base64 异步读取与 LRU 缓存，供 MediaSession API 和动态取色共用
 */
import { ipcMain } from 'electron'
import { promises as fsPromises } from 'fs'
import path from 'path'

// 支持的图片扩展名
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp']

// 扩展名到 MIME 类型
const MIME_MAP: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.bmp': 'image/bmp'
}

const MAX_CACHE_ENTRIES = 32
const coverDataUrlCache = new Map<string, string>()
const inFlightReads = new Map<string, Promise<string | null>>()

function setCachedCover(key: string, dataUrl: string): void {
  if (coverDataUrlCache.has(key)) {
    coverDataUrlCache.delete(key)
  } else if (coverDataUrlCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = coverDataUrlCache.keys().next().value
    if (typeof oldestKey === 'string') {
      coverDataUrlCache.delete(oldestKey)
    }
  }
  coverDataUrlCache.set(key, dataUrl)
}

async function readCoverDataUrl(normalizedPath: string, ext: string): Promise<string | null> {
  try {
    const buffer = await fsPromises.readFile(normalizedPath)
    const mimeType = MIME_MAP[ext] || 'image/png'
    const dataUrl = `data:${mimeType};base64,${buffer.toString('base64')}`
    setCachedCover(normalizedPath, dataUrl)
    return dataUrl
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') {
      console.warn('[Media IPC] Cover file not found:', normalizedPath)
      return null
    }
    console.error('[Media IPC] Failed to read cover file:', error)
    return null
  }
}

export function setupMediaIpc(): void {
  /**
   * 异步读取封面图片文件并返回 data URL (base64)，支持 LRU 缓存与并发去重
   * 用于 MediaSession artwork 和动态封面取色
   */
  ipcMain.handle('media:getCoverDataUrl', async (_event, filePath: string): Promise<string | null> => {
    if (!filePath || filePath.length < 5) {
      return null
    }

    const normalizedPath = path.normalize(filePath)
    const ext = path.extname(normalizedPath).toLowerCase()
    if (!IMAGE_EXTENSIONS.includes(ext)) {
      console.warn('[Media IPC] Unsupported cover format:', ext)
      return null
    }

    const cached = coverDataUrlCache.get(normalizedPath)
    if (cached) {
      // 刷新 LRU 顺序
      coverDataUrlCache.delete(normalizedPath)
      coverDataUrlCache.set(normalizedPath, cached)
      return cached
    }

    const pending = inFlightReads.get(normalizedPath)
    if (pending) {
      return pending
    }

    const task = readCoverDataUrl(normalizedPath, ext).finally(() => {
      inFlightReads.delete(normalizedPath)
    })
    inFlightReads.set(normalizedPath, task)
    return task
  })

  console.log('[Media IPC] Media IPC handlers registered')
}
