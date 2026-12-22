/**
 * 列表视图与排序偏好持久化 Hook
 */
import type { MusicSortField, SortOrder } from '@/utils/music-search'

const STORAGE_KEY = 'guli_list_prefs_v1'

export interface ListPreferences {
  localMusic: {
    viewMode: 'list' | 'grid'
    sortBy: MusicSortField
    sortOrder: SortOrder
  }
}

const DEFAULT_PREFERENCES: ListPreferences = {
  localMusic: {
    viewMode: 'list',
    sortBy: 'created_at',
    sortOrder: 'DESC'
  }
}

function cloneDefaults(): ListPreferences {
  return {
    localMusic: { ...DEFAULT_PREFERENCES.localMusic }
  }
}

export function loadListPreferences(): ListPreferences {
  const defaults = cloneDefaults()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw) as Partial<ListPreferences>
    return {
      localMusic: { ...defaults.localMusic, ...(parsed.localMusic || {}) }
    }
  } catch {
    return defaults
  }
}

export function saveListPreferenceSection<K extends keyof ListPreferences>(
  section: K,
  patch: Partial<ListPreferences[K]>
): void {
  try {
    const current = loadListPreferences()
    current[section] = {
      ...current[section],
      ...patch
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
  } catch {
    // 忽略 localStorage 异常（如配额限制）
  }
}
