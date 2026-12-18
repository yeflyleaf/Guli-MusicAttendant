/**
 * 音频播放 Hook
 * 封装 HTML5 Audio API，提供播放控制功能
 * 使用单例模式确保全局只有一个 Audio 实例
 */
import { usePlayerStore } from '../store/player.store'
import { useSettingsStore } from '../store/settings.store'
import { i18n } from '../locales'
import { formatAlbum, formatArtist, formatTrackTitle } from '../utils/format'
import { storeToRefs } from 'pinia'
import { ref, watch, type Ref } from 'vue'

// ============ 全局单例 ============
let globalAudio: HTMLAudioElement | null = null
let globalAudioContext: AudioContext | null = null
let globalAnalyser: AnalyserNode | null = null
let globalSource: MediaElementAudioSourceNode | null = null
let isInitialized = false
let watchersSetUp = false

// 恢复进度的标志，防止 timeupdate 在恢复前覆盖保存的进度
let pendingSeekTime: number | null = null

// 共享的 ref，用于让多个组件访问 analyser
const sharedAnalyser: Ref<AnalyserNode | null> = ref(null)

/**
 * 初始化全局 Audio 实例（只执行一次）
 */
function initGlobalAudio(playerStore: ReturnType<typeof usePlayerStore>) {
  if (isInitialized) return
  isInitialized = true

  globalAudio = new Audio()
  globalAudio.crossOrigin = "anonymous"
  globalAudio.volume = playerStore.volume

  // 初始化 Web Audio API (用于可视化)
  try {
    if (window.AudioContext) {
      globalAudioContext = new AudioContext()
      globalAnalyser = globalAudioContext.createAnalyser()
      globalAnalyser.fftSize = 512

      globalSource = globalAudioContext.createMediaElementSource(globalAudio)
      globalSource.connect(globalAnalyser)
      globalAnalyser.connect(globalAudioContext.destination)

      sharedAnalyser.value = globalAnalyser
    }
  } catch (e) {
    console.error('Web Audio API initialization failed:', e)
  }

  // 监听事件
  globalAudio.addEventListener('timeupdate', () => {
    if (globalAudio) {
      // 如果有待恢复的进度，不要覆盖它
      if (pendingSeekTime !== null) {
        return
      }
      playerStore.setCurrentTime(globalAudio.currentTime)
    }
  })

  globalAudio.addEventListener('durationchange', () => {
    if (globalAudio) {
      playerStore.setDuration(globalAudio.duration)
    }
  })

  globalAudio.addEventListener('ended', () => {
    const settingsStore = useSettingsStore()

    if (playerStore.playMode === 'single') {
      if (globalAudio) {
        globalAudio.currentTime = 0
        globalAudio.play()
      }
    } else {
      // 无缝播放：立即切换下一首
      if (settingsStore.gaplessPlayback) {
        // 预加载下一首已在 timeupdate 中处理
        playerStore.next()
      } else {
        playerStore.next()
      }
    }
  })

  globalAudio.addEventListener('error', (e: Event) => {
    console.error('[Audio] 播放错误:', e)
    playerStore.pause()
  })

  globalAudio.addEventListener('canplay', () => {
    if (playerStore.isPlaying && globalAudio) {
      globalAudio.play()
    }
  })

  console.log('[Audio] Global audio instance initialized')
}

/**
 * 设置状态监听器（只在主播放组件中调用一次）
 */
function setupWatchers(
  playerStore: ReturnType<typeof usePlayerStore>,
  settingsStore: ReturnType<typeof useSettingsStore>
) {
  if (watchersSetUp) return
  watchersSetUp = true

  const { currentSong, isPlaying, volume, isMuted } = storeToRefs(playerStore)

  // 监听当前歌曲变化
  watch(() => currentSong.value, (newSong, oldSong) => {
    // 如果歌曲 ID 没有变化，说明只是更新了元数据（如收藏状态），不需要重新加载音频
    if (newSong && oldSong && newSong.id === oldSong.id) {
      return
    }

    if (newSong && globalAudio) {
      const normalizedPath = newSong.file_path.replace(/\\/g, '/')
      globalAudio.src = `local-audio://${normalizedPath}`

      // 如果有恢复的进度，设置待跳转时间
      if (playerStore.currentTime > 0 && !playerStore.isPlaying) {
        pendingSeekTime = playerStore.currentTime
        console.log('[Audio] Pending seek to:', pendingSeekTime)
      }

      globalAudio.load()

      // 如果有待恢复的进度，在歌曲加载后跳转
      if (pendingSeekTime !== null) {
        const onCanPlay = () => {
          if (globalAudio && pendingSeekTime !== null && pendingSeekTime > 0) {
            console.log('[Audio] Seeking to saved position:', pendingSeekTime)
            globalAudio.currentTime = pendingSeekTime
            playerStore.setCurrentTime(pendingSeekTime)
          }
          // 清除 pending 标志
          pendingSeekTime = null
          globalAudio?.removeEventListener('canplay', onCanPlay)
        }
        globalAudio.addEventListener('canplay', onCanPlay)
      }

      // 更新 MediaSession 元数据（蓝牙耳机/系统媒体控件显示曲目信息）
      updateMediaSessionMetadata(newSong)
    }
  }, { immediate: true })

  // 监听语言切换，同步刷新系统媒体控件元数据
  watch(
    () => i18n.global.locale.value,
    () => {
      if (currentSong.value) {
        updateMediaSessionMetadata(currentSong.value)
      }
    }
  )

  // 监听播放状态变化
  watch(isPlaying, (playing: boolean) => {
    if (globalAudio) {
      if (playing) {
        globalAudio.play().catch(console.error)
      } else {
        globalAudio.pause()
      }

      // 同步更新 MediaSession 状态（这对蓝牙设备响应是必需的）
      if ('mediaSession' in navigator) {
        navigator.mediaSession.playbackState = playing ? 'playing' : 'paused'
      }
    }
  })

  // 监听音量变化
  watch(volume, (vol: number) => {
    if (globalAudio) {
      globalAudio.volume = isMuted.value ? 0 : vol
    }
  })

  // 监听静音变化
  watch(isMuted, (muted: boolean) => {
    if (globalAudio) {
      globalAudio.volume = muted ? 0 : volume.value
    }
  })

  // 无缝播放：在歌曲即将结束时预加载下一首
  // 使用 settingsStore 来检查是否启用无缝播放
  if (globalAudio) {
    globalAudio.addEventListener('timeupdate', () => {
      if (!globalAudio) return

      // 当剩余时间小于 0.5 秒时，预热下一首
      if (settingsStore.gaplessPlayback && globalAudio.duration && globalAudio.currentTime > 0) {
        const remaining = globalAudio.duration - globalAudio.currentTime
        if (remaining < 0.5 && remaining > 0) {
          // 可以在这里预热下一首歌曲的 fetch，但 HTML5 Audio 限制较大
          // 真正的无缝播放需要 Web Audio API 双 buffer 方案
          // 这里只是一个简化实现
        }
      }
    })
  }

  // ============ MediaSession API（蓝牙耳机/系统媒体控件支持）============
  setupMediaSession(playerStore)

  console.log('[Audio] Watchers set up')
}

/**
 * 设置 MediaSession API（蓝牙耳机/系统媒体控件支持）
 * 蓝牙耳机通过 AVRCP 协议 → 操作系统媒体传输控制（Windows SMTC）→ Chromium MediaSession
 * 这是接收蓝牙耳机信号的核心机制
 */
function setupMediaSession(playerStore: ReturnType<typeof usePlayerStore>): void {
  if (!('mediaSession' in navigator)) {
    console.warn('[Audio] MediaSession API not supported')
    return
  }

  // 播放
  navigator.mediaSession.setActionHandler('play', () => {
    console.log('[MediaSession] play action received (蓝牙/系统媒体控件)')
    playerStore.togglePlay()
  })

  // 暂停
  navigator.mediaSession.setActionHandler('pause', () => {
    console.log('[MediaSession] pause action received (蓝牙/系统媒体控件)')
    playerStore.pause()
  })

  // 上一曲
  navigator.mediaSession.setActionHandler('previoustrack', () => {
    console.log('[MediaSession] previoustrack action received (蓝牙/系统媒体控件)')
    playerStore.previous()
  })

  // 下一曲
  navigator.mediaSession.setActionHandler('nexttrack', () => {
    console.log('[MediaSession] nexttrack action received (蓝牙/系统媒体控件)')
    playerStore.next()
  })

  // 停止
  navigator.mediaSession.setActionHandler('stop', () => {
    console.log('[MediaSession] stop action received (蓝牙/系统媒体控件)')
    playerStore.stop()
  })

  // 快进/快退（部分蓝牙设备支持长按跳转）
  navigator.mediaSession.setActionHandler('seekforward', () => {
    if (globalAudio && globalAudio.duration) {
      globalAudio.currentTime = Math.min(globalAudio.duration, globalAudio.currentTime + 10)
    }
  })

  navigator.mediaSession.setActionHandler('seekbackward', () => {
    if (globalAudio) {
      globalAudio.currentTime = Math.max(0, globalAudio.currentTime - 10)
    }
  })

  // 精确跳转（部分系统媒体控件支持）
  try {
    navigator.mediaSession.setActionHandler('seekto', (details) => {
      if (globalAudio && details.seekTime !== undefined) {
        globalAudio.currentTime = details.seekTime
      }
    })
  } catch {
    // seekto 可能不被支持，忽略
  }

  console.log('[Audio] MediaSession handlers registered (蓝牙耳机支持已启用)')
}

/**
 * 更新 MediaSession 元数据
 * 让蓝牙耳机、Windows 系统媒体控件等显示当前播放的曲目信息
 * 封面图通过 IPC 从主进程读取为 data URL，确保 Windows SMTC 可以正确显示
 */
function updateMediaSessionMetadata(song: { title: string; artist: string; album: string; cover_path?: string | null }): void {
  if (!('mediaSession' in navigator)) return

  try {
    // 先设置不带封面的元数据（确保曲目信息立即生效）
    navigator.mediaSession.metadata = new MediaMetadata({
      title: formatTrackTitle(song.title),
      artist: formatArtist(song.artist),
      album: formatAlbum(song.album),
      artwork: []
    })

    console.log('[MediaSession] Metadata updated:', song.title, '-', song.artist)

    // 异步加载封面图并更新 artwork
    if (song.cover_path && song.cover_path.length > 5 && window.electron?.media) {
      window.electron.media.getCoverDataUrl(song.cover_path)
        .then(dataUrl => {
          if (!dataUrl) {
            console.warn('[MediaSession] No cover data returned for:', song.cover_path)
            return
          }

          // 用 data URL 设置封面（data URL 是自包含的，SMTC 可以直接解析）
          navigator.mediaSession.metadata = new MediaMetadata({
            title: formatTrackTitle(song.title),
            artist: formatArtist(song.artist),
            album: formatAlbum(song.album),
            artwork: [
              { src: dataUrl, sizes: '96x96', type: 'image/png' },
              { src: dataUrl, sizes: '128x128', type: 'image/png' },
              { src: dataUrl, sizes: '256x256', type: 'image/png' },
              { src: dataUrl, sizes: '512x512', type: 'image/png' }
            ]
          })
          console.log('[MediaSession] Artwork loaded for:', song.title)
        })
        .catch(e => {
          console.warn('[MediaSession] Failed to load artwork via IPC:', e)
        })
    }
  } catch (e) {
    console.error('[MediaSession] Failed to update metadata:', e)
  }
}

/**
 * 音频播放 Hook
 * @param isPrimary 是否为主播放器（只有主播放器会设置 watchers）
 */
export function useAudio(isPrimary = false) {
  const playerStore = usePlayerStore()
  const settingsStore = useSettingsStore()

  // 确保全局 Audio 已初始化
  initGlobalAudio(playerStore)

  // 仅主播放器设置 watchers
  if (isPrimary) {
    setupWatchers(playerStore, settingsStore)
  }

  // 跳转到指定时间
  const seek = (time: number) => {
    pendingSeekTime = null
    if (globalAudio) {
      if (globalAudio.readyState >= 1) {
        globalAudio.currentTime = time
      } else {
        pendingSeekTime = time
        const onReady = () => {
          if (globalAudio && pendingSeekTime !== null) {
            globalAudio.currentTime = pendingSeekTime
            playerStore.setCurrentTime(pendingSeekTime)
            pendingSeekTime = null
          }
          globalAudio?.removeEventListener('canplay', onReady)
        }
        globalAudio.addEventListener('canplay', onReady)
      }
    }
  }

  // 跳转到指定百分比
  const seekPercent = (percent: number) => {
    if (globalAudio && globalAudio.duration) {
      globalAudio.currentTime = (percent / 100) * globalAudio.duration
    }
  }

  // 设置音量
  const setVolume = (vol: number) => {
    if (globalAudio) {
      globalAudio.volume = vol
    }
    playerStore.setVolume(vol)
    settingsStore.setVolume(vol)
  }

  // 播放
  const play = () => {
    if (globalAudio) {
      globalAudio.play().catch(console.error)
    }
  }

  // 暂停
  const pause = () => {
    if (globalAudio) {
      globalAudio.pause()
    }
  }

  // 加载歌曲
  const loadSong = (filePath: string) => {
    if (globalAudio) {
      const normalizedPath = filePath.replace(/\\/g, '/')
      globalAudio.src = `local-audio://${normalizedPath}`
      globalAudio.load()
    }
  }

  return {
    audio: ref(globalAudio),
    play,
    pause,
    seek,
    seekPercent,
    setVolume,
    loadSong,
    analyser: sharedAnalyser
  }
}
