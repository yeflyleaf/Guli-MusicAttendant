import { Capacitor } from '@capacitor/core'

export function resolveCoverUrl(coverPath?: string | null): string | null {
  if (!coverPath || coverPath.trim().length === 0) {
    return null
  }
  const trimmed = coverPath.trim()
  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://')
  ) {
    return trimmed
  }
  if (Capacitor.isNativePlatform()) {
    return Capacitor.convertFileSrc(trimmed)
  }
  return trimmed
}
