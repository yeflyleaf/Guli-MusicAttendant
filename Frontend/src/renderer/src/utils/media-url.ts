/**
 * 本地图片协议 URL 工具
 */

/**
 * 将本地封面路径转换为 local-image:// 协议 URL
 */
export function getLocalImageUrl(coverPath: string | null | undefined): string | null {
  if (!coverPath || coverPath.length <= 5) {
    return null
  }
  return `local-image://${coverPath.replace(/\\/g, '/')}`
}
