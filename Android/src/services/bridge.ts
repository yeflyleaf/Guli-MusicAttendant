import { Capacitor } from '@capacitor/core'
import { LocalMusic, NativeAudio } from './native-plugins'
import { webAudioEngine, webLocalMusic } from './web-fallback'
import type { ScanResult } from '@/types/music'

export const isNativeAndroid = (): boolean => Capacitor.isNativePlatform()

export const musicBridge = {
  get plugin() {
    return isNativeAndroid() ? LocalMusic : webLocalMusic
  },
  async importBrowserFiles(files: FileList | File[]): Promise<ScanResult> {
    return webLocalMusic.importBrowserFiles(files)
  },
}

export const audioBridge = {
  get plugin() {
    return isNativeAndroid() ? NativeAudio : webAudioEngine
  },
  getWebAnalyser(): AnalyserNode | null {
    return isNativeAndroid() ? null : webAudioEngine.getAnalyser()
  },
}
