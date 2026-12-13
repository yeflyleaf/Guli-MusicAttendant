<template>
  <div class="settings-view">
    <h1 class="page-title">{{ $t('settings.title') }}</h1>

    <!-- Appearance -->
    <section class="settings-card glass">
      <h2 class="group-title">{{ $t('settings.appearance.sectionTitle') }}</h2>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.appearance.theme') }}</span>
          <span class="row-desc">{{ $t('settings.appearance.themeDesc') }}</span>
        </div>
        <select v-model="selectedTheme" class="select-input" @change="onThemeChange">
          <option v-for="item in themeOptions" :key="item.value" :value="item.value">
            {{ $t(item.labelKey) }}
          </option>
        </select>
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.appearance.language') }}</span>
          <span class="row-desc">{{ $t('settings.appearance.languageDesc') }}</span>
        </div>
        <select v-model="selectedLang" class="select-input" @change="onLanguageChange">
          <option v-for="loc in supportedLocales" :key="loc.code" :value="loc.code">
            {{ loc.nativeName }}
          </option>
        </select>
      </div>

      <div class="setting-row column">
        <div class="row-label">
          <span>{{ $t('settings.appearance.fontSizeDisplay', { size: fontSize }) }}</span>
          <span class="row-desc">{{ $t('settings.appearance.fontSizeDesc') }}</span>
        </div>
        <input
          v-model.number="fontSize"
          type="range"
          min="12"
          max="20"
          step="1"
          class="range-input"
          @change="onFontSizeChange"
        />
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.appearance.visualizerEnabled') }}</span>
          <span class="row-desc">{{ $t('settings.appearance.visualizerEnabledDesc') }}</span>
        </div>
        <input
          type="checkbox"
          class="switch-input"
          :checked="settingsStore.visualizerEnabled"
          @change="toggleSetting('visualizerEnabled', ($event.target as HTMLInputElement).checked)"
        />
      </div>

      <div v-if="settingsStore.visualizerEnabled" class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.appearance.visualizerStyle') }}</span>
          <span class="row-desc">{{ $t('settings.appearance.visualizerStyleDesc') }}</span>
        </div>
        <select v-model="visStyle" class="select-input" @change="onVisStyleChange">
          <option value="bars">{{ $t('settings.appearance.styleBars') }}</option>
          <option value="wave">{{ $t('settings.appearance.styleWave') }}</option>
          <option value="spectrum">{{ $t('settings.appearance.styleSpectrum') }}</option>
          <option value="mirror">{{ $t('settings.appearance.styleMirror') }}</option>
          <option value="mountain">{{ $t('settings.appearance.styleMountain') }}</option>
        </select>
      </div>

      <div class="setting-row column">
        <div class="row-label">
          <span>{{ $t('settings.appearance.visualizerFrameRate') }}</span>
          <span class="row-desc">{{ $t('settings.appearance.visualizerFrameRateDesc') }}</span>
        </div>
        <div
          class="fps-segmented"
          role="radiogroup"
          :aria-label="$t('settings.appearance.visualizerFrameRate')"
        >
          <button
            v-for="item in frameRateOptions"
            :key="item.value"
            type="button"
            role="radio"
            :aria-checked="frameRate === item.value"
            class="fps-option"
            :class="{ active: frameRate === item.value }"
            @click="selectFrameRate(item.value)"
          >
            <span class="fps-value">{{ $t('settings.appearance.fpsOption', { fps: item.value }) }}</span>
            <span class="fps-tier">{{ $t(item.tierKey) }}</span>
          </button>
        </div>
        <p
          v-if="settingsStore.displayMaxRefreshRate && settingsStore.displayMaxRefreshRate > 0"
          class="fps-hint"
          :class="{ 'is-capped': frameRate > settingsStore.displayMaxRefreshRate + 1 }"
        >
          {{
            frameRate > settingsStore.displayMaxRefreshRate + 1
              ? $t('settings.appearance.frameRateDisplayCapHint', {
                  maxHz: settingsStore.displayMaxRefreshRate,
                })
              : $t('settings.appearance.frameRateDisplayCurrent', {
                  maxHz: settingsStore.displayMaxRefreshRate,
                })
          }}
        </p>
      </div>
    </section>

    <!-- Playback & Behavior -->
    <section class="settings-card glass">
      <h2 class="group-title">{{ $t('settings.behavior.sectionTitle') }}</h2>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.behavior.rememberPlaybackStatus') }}</span>
          <span class="row-desc">{{ $t('settings.behavior.rememberPlaybackStatusDesc') }}</span>
        </div>
        <input
          type="checkbox"
          class="switch-input"
          :checked="settingsStore.rememberPlaybackStatus"
          @change="
            toggleSetting('rememberPlaybackStatus', ($event.target as HTMLInputElement).checked)
          "
        />
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.behavior.gaplessPlayback') }}</span>
          <span class="row-desc">{{ $t('settings.behavior.gaplessPlaybackDesc') }}</span>
        </div>
        <input
          type="checkbox"
          class="switch-input"
          :checked="settingsStore.gaplessPlayback"
          @change="toggleSetting('gaplessPlayback', ($event.target as HTMLInputElement).checked)"
        />
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('android.sleepTimer') }}</span>
          <span class="row-desc">
            {{
              playerStore.sleepTimerRemaining > 0
                ? $t('android.sleepTimerRemaining', {
                    time: formatDuration(playerStore.sleepTimerRemaining),
                  })
                : playerStore.sleepTimerFinishTrack
                  ? $t('android.sleepTimerEndOfTrack')
                  : $t('android.sleepTimerOff')
            }}
          </span>
        </div>
        <button type="button" class="btn btn-sm" @click="openSleepTimer()">
          {{ $t('android.sleepTimerSet') }}
        </button>
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.behavior.autoScan') }}</span>
          <span class="row-desc">{{ $t('settings.behavior.autoScanDesc') }}</span>
        </div>
        <input
          type="checkbox"
          class="switch-input"
          :checked="settingsStore.autoScan"
          @change="toggleSetting('autoScan', ($event.target as HTMLInputElement).checked)"
        />
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.behavior.disableSplashScreen') }}</span>
          <span class="row-desc">{{ $t('settings.behavior.disableSplashScreenDesc') }}</span>
        </div>
        <input
          type="checkbox"
          class="switch-input"
          :checked="settingsStore.disableSplashScreen"
          @change="toggleSetting('disableSplashScreen', ($event.target as HTMLInputElement).checked)"
        />
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.behavior.splashTheme') }}</span>
          <span class="row-desc">{{ $t('settings.behavior.splashThemeDesc') }}</span>
        </div>
        <select v-model="splashTheme" class="select-input" @change="onSplashThemeChange">
          <option v-for="sp in splashOptions" :key="sp.value" :value="sp.value">
            {{ $t(sp.labelKey) }}
          </option>
        </select>
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.behavior.showSplashScreen') }}</span>
          <span class="row-desc">{{ $t('settings.behavior.showSplashScreenDesc') }}</span>
        </div>
        <button type="button" class="btn btn-sm" @click="previewSplash">
          {{ $t('settings.behavior.showSplashScreenBtn') }}
        </button>
      </div>
    </section>

    <!-- Library & Storage -->
    <section class="settings-card glass">
      <h2 class="group-title">{{ $t('settings.library.sectionTitle') }}</h2>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('android.permissionTitle') }}</span>
          <span class="row-desc">{{ $t('android.permissionDesc') }}</span>
        </div>
        <button
          type="button"
          class="btn btn-sm"
          :class="{ 'btn-primary': !libraryStore.permissionStatus.granted }"
          @click="handlePermission"
        >
          {{
            libraryStore.permissionStatus.granted
              ? $t('android.permissionGranted')
              : $t('android.grantPermission')
          }}
        </button>
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('android.minDuration') }}</span>
          <span class="row-desc">{{ $t('android.minDurationDesc') }}</span>
        </div>
        <select v-model.number="minDuration" class="select-input" @change="onMinDurationChange">
          <option :value="0">{{ $t('android.durationNoLimit') }}</option>
          <option :value="15">{{ $t('android.duration15s') }}</option>
          <option :value="30">{{ $t('android.duration30s') }}</option>
          <option :value="60">{{ $t('android.duration60s') }}</option>
        </select>
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('android.folderFilter') }}</span>
          <span class="row-desc">
            {{
              settingsStore.includedFolders.length > 0
                ? $t('android.selectedFoldersCount', { count: settingsStore.includedFolders.length })
                : $t('android.allFolders')
            }}
          </span>
        </div>
        <button type="button" class="btn btn-sm" @click="openFolderFilter()">
          {{ $t('android.folderFilterBtn') }}
        </button>
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('android.scanDevice') }}</span>
          <span class="row-desc">{{ $t('android.scanDeviceDesc') }}</span>
        </div>
        <button
          type="button"
          class="btn btn-primary btn-sm"
          :disabled="libraryStore.isScanning"
          @click="handleScan"
        >
          {{ libraryStore.isScanning ? $t('common.loading') : $t('settings.library.scanAll') }}
        </button>
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('android.unhideAll') }}</span>
          <span class="row-desc">{{ $t('android.unhideAllDesc') }}</span>
        </div>
        <button type="button" class="btn btn-sm" @click="handleUnhideAll">
          {{ $t('android.restore') }}
        </button>
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('android.clearCoverCache') }}</span>
          <span class="row-desc">{{ $t('android.clearCoverCacheDesc') }}</span>
        </div>
        <button type="button" class="btn btn-sm" @click="handleClearCoverCache">
          {{ $t('common.clear') }}
        </button>
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('lyrics.matchLyricsTitle') }}</span>
          <span class="row-desc">{{ $t('lyrics.matchLyricsDesc') }}</span>
        </div>
        <button
          type="button"
          class="btn btn-sm"
          :disabled="isMatchingLyrics"
          @click="handleMatchLocalLyrics"
        >
          {{ isMatchingLyrics ? $t('common.loading') : $t('lyrics.matchLyrics') }}
        </button>
      </div>

      <div v-if="isNative" class="lyrics-folders-block">
        <div class="setting-row">
          <div class="row-label">
            <span>{{ $t('lyrics.lyricsFolders') }}</span>
            <span v-if="settingsStore.lyricsFolders.length === 0" class="row-desc">
              {{ $t('lyrics.noLyricsFolders') }}
            </span>
          </div>
          <button type="button" class="btn btn-sm" @click="handlePickLyricsFolder">
            {{ $t('lyrics.pickLyricsFolder') }}
          </button>
        </div>
        <div v-for="uri in settingsStore.lyricsFolders" :key="uri" class="folder-item-row">
          <span class="folder-uri truncate">{{ decodeURIComponent(uri) }}</span>
          <button
            type="button"
            class="icon-btn"
            :aria-label="$t('common.remove')"
            @click="handleRemoveLyricsFolder(uri)"
          >
            <Trash2 :size="15" />
          </button>
        </div>
      </div>
    </section>

    <!-- About -->
    <section class="settings-card glass">
      <h2 class="group-title">{{ $t('settings.about.sectionTitle') }}</h2>
      <div class="about-block">
        <div class="about-header">
          <img
            :src="brandIconUrl"
            :alt="$t('settings.about.appName')"
            class="about-logo"
          />
          <div class="about-name gradient-text">{{ $t('settings.about.appName') }}</div>
        </div>
        <p class="about-desc">{{ $t('settings.about.description') }}</p>
        <div class="tech-tags">
          <span class="tag">{{ $t('settings.about.tagOffline') }}</span>
          <span class="tag">{{ $t('settings.about.tagLossless') }}</span>
          <span class="tag">{{ $t('settings.about.tagVisualizer') }}</span>
          <span class="tag">{{ $t('settings.about.tagLyrics') }}</span>
          <span class="tag">{{ $t('settings.about.tagBackground') }}</span>
        </div>
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.about.author') }}</span>
          <span class="row-desc">{{ $t('settings.about.authorDesc') }}</span>
        </div>
        <span class="meta-val" dir="ltr">yeflyleaf</span>
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.about.license') }}</span>
          <span class="row-desc">{{ $t('settings.about.licenseDesc') }}</span>
        </div>
        <span class="meta-val">{{ $t('settings.about.licenseValue') }}</span>
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.about.github') }}</span>
          <span class="row-desc">{{ $t('settings.about.githubDesc') }}</span>
        </div>
        <a
          href="https://github.com/yeflyleaf/Guli_MusicAttendant"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-sm"
        >
          {{ $t('settings.about.visitGitHub') }}
        </a>
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.about.resetSettings') }}</span>
          <span class="row-desc">{{ $t('settings.about.resetSettingsDesc') }}</span>
        </div>
        <button type="button" class="btn btn-sm btn-danger" @click="handleReset">
          {{ $t('common.reset') }}
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { showConfirm } from '@/composables/useConfirm'
import { triggerLightHaptic } from '@/composables/useHaptics'
import { useOverlaySheets } from '@/composables/useOverlaySheets'
import { showToast } from '@/composables/useToast'
import { supportedLocales, type LocaleCode } from '@/locales'
import { isNativeAndroid } from '@/services/bridge'
import { useLibraryStore } from '@/stores/library.store'
import { usePlayerStore } from '@/stores/player.store'
import { useSettingsStore } from '@/stores/settings.store'
import {
  FRAME_RATE_OPTIONS,
  type FrameRateOption,
  type Settings,
  type SplashTheme,
  type Theme,
  type VisualizerStyle,
} from '@/types/settings'
import { formatDuration } from '@/utils/format'

defineOptions({ name: 'SettingsView' })

const settingsStore = useSettingsStore()
const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const { openFolderFilter, openSleepTimer } = useOverlaySheets()
const { t } = useI18n()
const isNative = computed(() => isNativeAndroid())
const isMatchingLyrics = ref(false)
const brandIconUrl = `${import.meta.env.BASE_URL}app-icon.png`

const themeOptions: Array<{ value: Theme; labelKey: string }> = [
  { value: 'dark', labelKey: 'settings.appearance.themeDark' },
  { value: 'light', labelKey: 'settings.appearance.themeLight' },
]

const splashOptions: Array<{ value: SplashTheme; labelKey: string }> = [
  { value: 'cosmic', labelKey: 'settings.behavior.splashThemeCosmic' },
  { value: 'emerald', labelKey: 'settings.behavior.splashThemeEmerald' },
  { value: 'silicon', labelKey: 'settings.behavior.splashThemeSilicon' },
  { value: 'ethereal', labelKey: 'settings.behavior.splashThemeEthereal' },
]

const FRAME_RATE_TIER_KEYS: Record<FrameRateOption, string> = {
  30: 'settings.appearance.fpsTierPowerSaving',
  60: 'settings.appearance.fpsTierBalanced',
  120: 'settings.appearance.fpsTierSmooth',
}

const frameRateOptions: ReadonlyArray<{ value: FrameRateOption; tierKey: string }> =
  FRAME_RATE_OPTIONS.map((value) => ({
    value,
    tierKey: FRAME_RATE_TIER_KEYS[value],
  }))

const selectedTheme = ref<Theme>(settingsStore.theme)
const selectedLang = ref<string>(settingsStore.language)
const fontSize = ref<number>(settingsStore.fontSize)
const visStyle = ref<VisualizerStyle>(settingsStore.visualizationStyle)
const frameRate = ref<FrameRateOption>(settingsStore.visualizationFrameRate)
const splashTheme = ref<SplashTheme>(settingsStore.splashTheme)
const minDuration = ref<number>(settingsStore.minScanDuration)

watch(
  () => settingsStore.$state,
  () => {
    selectedTheme.value = settingsStore.theme
    selectedLang.value = settingsStore.language
    fontSize.value = settingsStore.fontSize
    visStyle.value = settingsStore.visualizationStyle
    frameRate.value = settingsStore.visualizationFrameRate
    splashTheme.value = settingsStore.splashTheme
    minDuration.value = settingsStore.minScanDuration
  },
  { deep: true },
)

const onThemeChange = () => settingsStore.setTheme(selectedTheme.value)
const onLanguageChange = () => settingsStore.setLanguage(selectedLang.value as LocaleCode)
const onFontSizeChange = () => settingsStore.saveSettings({ fontSize: fontSize.value })
const onVisStyleChange = () => settingsStore.saveSettings({ visualizationStyle: visStyle.value })
const selectFrameRate = (fps: FrameRateOption) => {
  frameRate.value = fps
  void triggerLightHaptic()
  void settingsStore.setFrameRate(fps)
}
const onSplashThemeChange = () => settingsStore.saveSettings({ splashTheme: splashTheme.value })
const onMinDurationChange = () => settingsStore.setMinScanDuration(minDuration.value)

const toggleSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
  void settingsStore.saveSettings({ [key]: value } as Partial<Settings>)
}

const previewSplash = () => {
  window.dispatchEvent(new CustomEvent('show-splash-screen'))
}

const handlePermission = async () => {
  const status = await libraryStore.requestPermission()
  if (status.granted) {
    showToast(t('android.permissionGranted'), 'success')
  } else {
    showToast(t('android.permissionDeniedTip'), 'warning')
  }
}

const handleScan = async () => {
  const res = await libraryStore.scanDevice()
  if (!res) {
    showToast(t('android.permissionDeniedTip'), 'warning')
  } else if (res.added > 0) {
    showToast(t('settings.library.scanComplete', { count: res.added }), 'success')
  } else {
    showToast(t('android.scanEmpty'), 'info')
  }
}

const handleUnhideAll = async () => {
  const count = await libraryStore.unhideAllFromLocal()
  if (count > 0) {
    showToast(t('android.unhideSuccess', { count }), 'success')
  } else {
    showToast(t('android.unhideEmpty'), 'info')
  }
}

const handleClearCoverCache = async () => {
  await libraryStore.clearCoverCache()
  showToast(t('android.coverCacheCleared'), 'success')
}

const handleMatchLocalLyrics = async () => {
  if (isMatchingLyrics.value) return
  isMatchingLyrics.value = true
  try {
    const res = await libraryStore.matchLocalLyrics()
    if (res.matched > 0) {
      showToast(
        t('lyrics.matchLyricsResult', {
          matched: res.matched,
          files: res.totalLyricsFiles,
        }),
        'success',
      )
    } else {
      showToast(t('lyrics.matchLyricsNone'), 'info')
    }
  } finally {
    isMatchingLyrics.value = false
  }
}

const handlePickLyricsFolder = async () => {
  const res = await libraryStore.pickLyricsFolder()
  if (res.folderUri) {
    showToast(t('lyrics.lyricsFolderAdded', { count: res.matched ?? 0 }), 'success')
  }
}

const handleRemoveLyricsFolder = async (uri: string) => {
  await settingsStore.removeLyricsFolder(uri)
  showToast(t('lyrics.lyricsFolderRemoved'), 'info')
}

const handleReset = async () => {
  const ok = await showConfirm({
    title: t('settings.about.resetTitle'),
    message: t('settings.about.confirmReset'),
    type: 'danger',
  })
  if (!ok) return
  await settingsStore.resetSettings()
  showToast(t('settings.about.resetSuccess'), 'success')
}

onMounted(() => {
  void settingsStore.refreshDisplayFrameRateInfo()
})
</script>

<style lang="scss" scoped>
.settings-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-title {
  font-size: $font-size-xl;
  font-weight: $font-weight-bold;
}

.settings-card {
  border-radius: $border-radius-lg;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.group-title {
  font-size: $font-size-sm;
  font-weight: $font-weight-semibold;
  color: $primary-color;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  &.column {
    flex-direction: column;
    align-items: stretch;
  }
}

.row-label {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: $font-size-sm;
}

.row-desc {
  font-size: 11px;
  color: $text-muted;
  line-height: 1.4;
}

.select-input {
  max-width: min(48%, 185px);
  padding: 7px 10px;
  border-radius: $border-radius-sm;
  border: 1px solid $border-color;
  background: $bg-tertiary;
  color: $text-primary;
  font-size: $font-size-xs;
  outline: none;
}

.range-input {
  width: 100%;
  accent-color: var(--primary-color);
}

.fps-segmented {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  padding: 4px;
  border-radius: $border-radius-md;
  background: var(--surface-subtle);
  border: 1px solid $border-color;
}

.fps-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 46px;
  padding: 7px 6px;
  border-radius: $border-radius-sm;
  color: $text-secondary;
  transition:
    background $transition-fast,
    color $transition-fast,
    box-shadow $transition-fast,
    transform $transition-fast;

  &:active {
    transform: scale(0.97);
  }

  &.active {
    background: $gradient-primary;
    color: #ffffff;
    box-shadow: $shadow-sm;

    .fps-tier {
      color: rgba(255, 255, 255, 0.88);
    }
  }
}

.fps-value {
  font-size: $font-size-xs;
  font-weight: $font-weight-semibold;
  line-height: 1.25;
}

.fps-tier {
  font-size: 11px;
  color: $text-muted;
  line-height: 1.2;
}

.fps-hint {
  font-size: 11px;
  color: $text-muted;
  line-height: 1.4;

  &.is-capped {
    color: $warning-color;
  }
}

.switch-input {
  width: 44px;
  height: 24px;
  appearance: none;
  border-radius: 999px;
  background: var(--switch-track-bg);
  position: relative;
  transition: background $transition-fast;
  flex-shrink: 0;

  &::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    transition: transform $transition-fast;
  }

  &:checked {
    background: var(--primary-color);

    &::after {
      transform: translateX(20px);
    }
  }
}

:global(html[dir='rtl']) .switch-input {
  &::after {
    left: auto;
    right: 3px;
  }

  &:checked::after {
    transform: translateX(-20px);
  }
}

.btn-sm {
  min-height: 34px;
  padding: 5px 12px;
  font-size: $font-size-xs;
  flex-shrink: 0;
}

.about-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.about-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.about-logo {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: #000;
  object-fit: cover;
  border: 1px solid rgba(var(--primary-color-rgb), 0.35);
  box-shadow: $shadow-glow;
  flex-shrink: 0;
}

.about-name {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
}

.about-desc {
  font-size: $font-size-xs;
  color: $text-secondary;
  line-height: 1.5;
}

.tech-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag {
  font-size: 11px;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(var(--primary-color-rgb), 0.14);
  color: $primary-color;
}

.meta-val {
  font-size: $font-size-sm;
  color: $text-secondary;
}

.lyrics-folders-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.folder-item-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  border-radius: $border-radius-sm;
  background: var(--surface-subtle);
}

.folder-uri {
  flex: 1;
  min-width: 0;
  font-size: 11px;
  color: $text-muted;
}
</style>
