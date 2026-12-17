import { useI18n } from 'vue-i18n'
import { showConfirm } from '@/composables/useConfirm'
import { useLibraryStore } from '@/stores/library.store'
import type { Music } from '@/types/music'

/**
 * Prompts for confirmation before playing a track flagged as missing
 * or outside the active folder filter.
 */
export function usePlaybackGuard() {
  const libraryStore = useLibraryStore()
  const { t } = useI18n()

  const confirmPlayIfInvalid = async (song: Music): Promise<boolean> => {
    const isMissing = libraryStore.missingFileIds.has(song.id)
    const isInvalid = !isMissing && libraryStore.invalidMusicIds.has(song.id)
    if (!isMissing && !isInvalid) {
      return true
    }

    const reason = isMissing ? t('player.fileNotFound') : t('player.notInMusicFolder')
    const message = `${reason}\n${t('player.filePathLine', { path: song.file_path })}\n${t('player.pathValidationFailed')}`

    return showConfirm({
      title: t('player.pathValidationTitle'),
      message,
      type: 'warning',
    })
  }

  return {
    confirmPlayIfInvalid,
  }
}
