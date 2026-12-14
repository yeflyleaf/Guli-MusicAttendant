<template>
  <div class="settings-view" :class="{ 'is-rtl': settingsStore.language === 'ar-SA' }">
    <h1 class="page-title gradient-text">{{ $t('settings.title') }}</h1>

    <!-- Studio 1: Theme, Palette & Dynamic Atmosphere -->
    <section class="settings-group glass">
      <div class="group-header">
        <Palette :size="16" class="group-icon" />
        <h2 class="group-title">{{ $t('settings.appearance.sectionTitle') }}</h2>
      </div>

      <!-- Light / Dark Polarity Cards -->
      <div class="setting-block">
        <div class="row-label">
          <span>{{ $t('settings.appearance.theme') }}</span>
          <span class="row-desc">{{ $t('settings.appearance.themeDesc') }}</span>
        </div>
        <div class="polarity-grid">
          <button
            type="button"
            class="polarity-card dark-card"
            :class="{ active: settingsStore.theme === 'dark' }"
            @click="selectTheme('dark')"
          >
            <div class="polarity-preview dark-prev" aria-hidden="true">
              <Moon :size="15" />
            </div>
            <span class="polarity-name">{{ $t('settings.appearance.themeDark') }}</span>
          </button>
          <button
            type="button"
            class="polarity-card light-card"
            :class="{ active: settingsStore.theme === 'light' }"
            @click="selectTheme('light')"
          >
            <div class="polarity-preview light-prev" aria-hidden="true">
              <Sun :size="15" />
            </div>
            <span class="polarity-name">{{ $t('settings.appearance.themeLight') }}</span>
          </button>
        </div>
      </div>

      <!-- 6 Accent Color Orbs (Classic Default + 5 Expressive Palettes) -->
      <div class="setting-block">
        <div class="palette-header-row">
          <div class="row-label">
            <span>{{ $t('settings.appearance.accentPalette') }}</span>
            <span class="row-desc">{{ $t('settings.appearance.accentPaletteDesc') }}</span>
            <span
              v-if="settingsStore.dynamicCoverAccent && activeCoverPalette"
              class="palette-override-hint"
            >
              {{ $t('settings.appearance.paletteOverriddenHint') }}
            </span>
          </div>
          <button
            v-if="settingsStore.accentPalette !== 'classic'"
            type="button"
            class="palette-reset-btn"
            @click="handleResetPalette"
          >
            <RotateCcw :size="12" />
            <span>{{ $t('settings.appearance.resetPalette') }}</span>
          </button>
        </div>
        <div class="palette-orbs">
          <button
            v-for="item in paletteItems"
            :key="item.value"
            type="button"
            class="orb-item"
            :class="{ active: settingsStore.accentPalette === item.value }"
            @click="selectPalette(item.value)"
          >
            <span class="orb-circle" :style="getOrbStyle(item)">
              <Check v-if="settingsStore.accentPalette === item.value" :size="14" class="orb-check" />
            </span>
            <span class="orb-label truncate">{{ $t(item.labelKey) }}</span>
          </button>
        </div>
      </div>

      <!-- Dynamic Cover Accent -->
      <div class="setting-row">
        <div class="row-label">
          <div class="label-with-swatch">
            <span>{{ $t('settings.appearance.dynamicCoverAccent') }}</span>
            <span
              v-if="settingsStore.dynamicCoverAccent && activeCoverPalette"
              class="live-swatch-pill"
              aria-hidden="true"
            >
              <span class="swatch-dot" :style="{ background: activeCoverPalette.primaryHex }"></span>
              <span class="swatch-dot" :style="{ background: activeCoverPalette.secondaryHex }"></span>
            </span>
          </div>
          <span class="row-desc">{{ $t('settings.appearance.dynamicCoverAccentDesc') }}</span>
        </div>
        <input
          type="checkbox"
          class="switch-input"
          :checked="settingsStore.dynamicCoverAccent"
          @change="toggleSetting('dynamicCoverAccent', ($event.target as HTMLInputElement).checked)"
        />
      </div>

      <!-- Ambient Fluid Background & Intensity -->
      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.appearance.ambientBackground') }}</span>
          <span class="row-desc">{{ $t('settings.appearance.ambientBackgroundDesc') }}</span>
        </div>
        <input
          type="checkbox"
          class="switch-input"
          :checked="settingsStore.ambientBackground"
          @change="toggleSetting('ambientBackground', ($event.target as HTMLInputElement).checked)"
        />
      </div>

      <div v-if="settingsStore.ambientBackground" class="setting-block">
        <div class="row-label-inline">
          <span>{{ $t('settings.appearance.ambientIntensity') }}</span>
          <span class="val-pill">{{ ambientIntensity }}%</span>
        </div>
        <input
          v-model.number="ambientIntensity"
          type="range"
          min="0"
          max="100"
          step="5"
          class="range-input"
          @input="onAmbientIntensityInput"
          @change="onAmbientIntensityCommit"
        />
      </div>
    </section>

    <!-- Studio 2: Morphology, Player Stage & Layout Freedom -->
    <section class="settings-group glass">
      <div class="group-header">
        <Shapes :size="16" class="group-icon" />
        <h2 class="group-title">{{ $t('settings.appearance.personalizationTitle') }}</h2>
      </div>

      <!-- Home Space Morphology Visual Selector -->
      <div class="setting-block">
        <div class="row-label">
          <span>{{ $t('settings.appearance.homeSpaceStyle') }}</span>
          <span class="row-desc">{{ $t('settings.appearance.homeSpaceStyleDesc') }}</span>
        </div>
        <div class="space-preview-grid">
          <button
            type="button"
            class="space-card"
            :class="{ active: settingsStore.homeSpaceStyle === 'orbital' }"
            @click="selectHomeSpace('orbital')"
          >
            <div class="space-mini-art mini-orbital" aria-hidden="true">
              <span class="orb-b1"></span>
              <span class="orb-b2"></span>
              <span class="orb-b3"></span>
            </div>
            <span class="stage-name">{{ $t('settings.appearance.homeSpaceOrbital') }}</span>
          </button>
          <button
            type="button"
            class="space-card"
            :class="{ active: settingsStore.homeSpaceStyle === 'classic' }"
            @click="selectHomeSpace('classic')"
          >
            <div class="space-mini-art mini-classic" aria-hidden="true">
              <span class="cls-r1"></span>
              <span class="cls-r2"></span>
              <span class="cls-r3"></span>
            </div>
            <span class="stage-name">{{ $t('settings.appearance.homeSpaceClassic') }}</span>
          </button>
        </div>
      </div>

      <!-- Player Stage Visual Selector -->
      <div class="setting-block">
        <div class="row-label">
          <span>{{ $t('settings.appearance.playerStage') }}</span>
          <span class="row-desc">{{ $t('settings.appearance.playerStageDesc') }}</span>
        </div>
        <div class="stage-preview-grid">
          <button
            v-for="st in stageItems"
            :key="st.value"
            type="button"
            class="stage-card"
            :class="{ active: settingsStore.playerStageStyle === st.value }"
            @click="selectPlayerStage(st.value)"
          >
            <div class="stage-mini-art" :class="`mini-${st.value}`" aria-hidden="true">
              <span v-if="st.value === 'vinyl'" class="mini-tonearm"></span>
              <span v-else-if="st.value === 'liquid'" class="mini-dew"></span>
              <template v-else-if="st.value === 'cassette'">
                <span class="mini-reel left"></span>
                <span class="mini-reel right"></span>
              </template>
            </div>
            <span class="stage-name">{{ $t(st.labelKey) }}</span>
          </button>
        </div>
      </div>

      <!-- Progress Scrubber Style -->
      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.appearance.scrubberStyle') }}</span>
          <span class="row-desc">{{ $t('settings.appearance.scrubberStyleDesc') }}</span>
        </div>
        <div class="seg-duo">
          <button
            type="button"
            class="seg-btn"
            :class="{ active: settingsStore.playerScrubberStyle === 'waveform' }"
            @click="selectScrubberStyle('waveform')"
          >
            {{ $t('settings.appearance.scrubberWaveform') }}
          </button>
          <button
            type="button"
            class="seg-btn"
            :class="{ active: settingsStore.playerScrubberStyle === 'line' }"
            @click="selectScrubberStyle('line')"
          >
            {{ $t('settings.appearance.scrubberLine') }}
          </button>
        </div>
      </div>

      <!-- Surface Silhouette Selector -->
      <div class="setting-block">
        <div class="row-label">
          <span>{{ $t('settings.appearance.surfaceStyle') }}</span>
          <span class="row-desc">{{ $t('settings.appearance.surfaceStyleDesc') }}</span>
        </div>
        <div class="chip-grid-2">
          <button
            v-for="sf in surfaceItems"
            :key="sf.value"
            type="button"
            class="choice-pill"
            :class="{ active: settingsStore.surfaceStyle === sf.value }"
            @click="selectSurfaceStyle(sf.value)"
          >
            <span class="shape-token" :class="`shape-${sf.value}`" aria-hidden="true"></span>
            <span>{{ $t(sf.labelKey) }}</span>
          </button>
        </div>
      </div>

      <!-- Navigation Style & List Density -->
      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.appearance.navStyle') }}</span>
          <span class="row-desc">{{ $t('settings.appearance.navStyleDesc') }}</span>
        </div>
        <div class="seg-duo">
          <button
            type="button"
            class="seg-btn"
            :class="{ active: settingsStore.navStyle === 'floating' }"
            @click="selectNavStyle('floating')"
          >
            {{ $t('settings.appearance.navFloating') }}
          </button>
          <button
            type="button"
            class="seg-btn"
            :class="{ active: settingsStore.navStyle === 'docked' }"
            @click="selectNavStyle('docked')"
          >
            {{ $t('settings.appearance.navDocked') }}
          </button>
        </div>
      </div>

      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('settings.appearance.listDensity') }}</span>
          <span class="row-desc">{{ $t('settings.appearance.listDensityDesc') }}</span>
        </div>
        <div class="seg-duo">
          <button
            type="button"
            class="seg-btn"
            :class="{ active: settingsStore.listDensity === 'comfortable' }"
            @click="selectListDensity('comfortable')"
          >
            {{ $t('settings.appearance.densityComfortable') }}
          </button>
          <button
            type="button"
            class="seg-btn"
            :class="{ active: settingsStore.listDensity === 'compact' }"
            @click="selectListDensity('compact')"
          >
            {{ $t('settings.appearance.densityCompact') }}
          </button>
        </div>
      </div>

      <!-- Home Layout Customizer Entry -->
      <div class="setting-row">
        <div class="row-label">
          <span>{{ $t('home.customizeTitle') }}</span>
          <span class="row-desc">
            {{
              $t('settings.appearance.homeModulesSummary', {
                active: activeHomeModuleCount,
                total: settingsStore.homeModules.length,
              })
            }}
          </span>
        </div>
        <button type="button" class="btn btn-sm" @click="openHomeCustomize()">
          <SlidersHorizontal :size="14" />
          {{ $t('settings.appearance.customizeLayoutBtn') }}
        </button>
      </div>
    </section>

    <!-- Studio 3: Language, Typography & Audio Visualizer -->
    <section class="settings-group glass">
      <div class="group-header">
        <AudioWaveform :size="16" class="group-icon" />
        <h2 class="group-title">{{ $t('settings.appearance.visualization') }}</h2>
      </div>

      <!-- Language Pills -->
      <div class="setting-block">
        <div class="row-label">
          <span>{{ $t('settings.appearance.language') }}</span>
          <span class="row-desc">{{ $t('settings.appearance.languageDesc') }}</span>
        </div>
        <div class="pill-wrap">
          <button
            v-for="loc in supportedLocales"
            :key="loc.code"
            type="button"
            class="choice-pill"
            :class="{ active: selectedLang === loc.code }"
            @click="selectLanguage(loc.code)"
          >
            {{ loc.nativeName }}
          </button>
        </div>
      </div>

      <!-- Font Size -->
      <div class="setting-block">
        <div class="row-label-inline">
          <span>{{ $t('settings.appearance.fontSizeDisplay', { size: fontSize }) }}</span>
          <span class="val-pill">{{ fontSize }}px</span>
        </div>
        <span class="row-desc">{{ $t('settings.appearance.fontSizeDesc') }}</span>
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

      <!-- Visualizer Enable & 6 Styles -->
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

      <div v-if="settingsStore.visualizerEnabled" class="setting-block">
        <div class="row-label">
          <span>{{ $t('settings.appearance.visualizerStyle') }}</span>
          <span class="row-desc">{{ $t('settings.appearance.visualizerStyleDesc') }}</span>
        </div>
        <div class="pill-wrap">
          <button
            v-for="vs in visStyleItems"
            :key="vs.value"
            type="button"
            class="choice-pill"
            :class="{ active: visStyle === vs.value }"
            @click="selectVisStyle(vs.value)"
          >
            {{ $t(vs.labelKey) }}
          </button>
        </div>
      </div>

      <!-- Frame Rate -->
      <div class="setting-block">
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

    <!-- Studio 4: Playback & Splash Behavior -->
    <section class="settings-group glass">
      <div class="group-header">
        <Sliders :size="16" class="group-icon" />
        <h2 class="group-title">{{ $t('settings.behavior.sectionTitle') }}</h2>
      </div>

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

      <div class="setting-block">
        <div class="row-label">
          <span>{{ $t('settings.behavior.splashTheme') }}</span>
          <span class="row-desc">{{ $t('settings.behavior.splashThemeDesc') }}</span>
        </div>
        <div class="pill-wrap">
          <button
            v-for="sp in splashOptions"
            :key="sp.value"
            type="button"
            class="choice-pill"
            :class="{ active: splashTheme === sp.value }"
            @click="selectSplashTheme(sp.value)"
          >
            {{ $t(sp.labelKey) }}
          </button>
        </div>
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

    <!-- Studio 5: Library & Storage -->
    <section class="settings-group glass">
      <div class="group-header">
        <FolderCog :size="16" class="group-icon" />
        <h2 class="group-title">{{ $t('settings.library.sectionTitle') }}</h2>
      </div>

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

      <div class="setting-block">
        <div class="row-label">
          <span>{{ $t('android.minDuration') }}</span>
          <span class="row-desc">{{ $t('android.minDurationDesc') }}</span>
        </div>
        <div class="pill-wrap">
          <button
            v-for="dur in durationOptions"
            :key="dur.value"
            type="button"
            class="choice-pill"
            :class="{ active: minDuration === dur.value }"
            @click="selectMinDuration(dur.value)"
          >
            {{ $t(dur.labelKey) }}
          </button>
        </div>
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

    <!-- Studio 6: About -->
    <section class="settings-group glass">
      <div class="group-header">
        <Info :size="16" class="group-icon" />
        <h2 class="group-title">{{ $t('settings.about.sectionTitle') }}</h2>
      </div>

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
import {
  AudioWaveform,
  Check,
  FolderCog,
  Info,
  Moon,
  Palette,
  RotateCcw,
  Shapes,
  Sliders,
  SlidersHorizontal,
  Sun,
  Trash2,
} from 'lucide-vue-next'
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { showConfirm } from '@/composables/useConfirm'
import { activeCoverPalette } from '@/composables/useDynamicTheme'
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
  type AccentPalette,
  type FrameRateOption,
  type HomeSpaceStyle,
  type ListDensity,
  type NavStyle,
  type PlayerScrubberStyle,
  type PlayerStageStyle,
  type Settings,
  type SplashTheme,
  type SurfaceStyle,
  type Theme,
  type VisualizerStyle,
} from '@/types/settings'
import { formatDuration } from '@/utils/format'

defineOptions({ name: 'SettingsView' })

const settingsStore = useSettingsStore()
const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const { openFolderFilter, openSleepTimer, openHomeCustomize } = useOverlaySheets()
const { t } = useI18n()
const isNative = computed(() => isNativeAndroid())
const isMatchingLyrics = ref(false)
const brandIconUrl = `${import.meta.env.BASE_URL}app-icon.png`

interface PalettePreviewItem {
  value: AccentPalette
  labelKey: string
  darkPrimary: string
  darkAccent: string
  darkBg: string
  lightPrimary: string
  lightAccent: string
  lightBg: string
}

const DEFAULT_PALETTE_ITEM: PalettePreviewItem = {
  value: 'classic',
  labelKey: 'settings.appearance.paletteClassic',
  darkPrimary: '#7c6cf6',
  darkAccent: '#a78bfa',
  darkBg: '#0f1117',
  lightPrimary: '#5046e5',
  lightAccent: '#7c3aed',
  lightBg: '#eef2f6',
}

const paletteItems: ReadonlyArray<PalettePreviewItem> = [
  DEFAULT_PALETTE_ITEM,
  {
    value: 'aurora',
    labelKey: 'settings.appearance.paletteAurora',
    darkPrimary: '#a855f7',
    darkAccent: '#ec4899',
    darkBg: '#10091d',
    lightPrimary: '#7e22ce',
    lightAccent: '#db2777',
    lightBg: '#f1ecfa',
  },
  {
    value: 'vinylGold',
    labelKey: 'settings.appearance.paletteVinylGold',
    darkPrimary: '#e5a94c',
    darkAccent: '#e86a48',
    darkBg: '#120e0a',
    lightPrimary: '#a8620c',
    lightAccent: '#c24124',
    lightBg: '#f5efe6',
  },
  {
    value: 'jadeMist',
    labelKey: 'settings.appearance.paletteJadeMist',
    darkPrimary: '#2dd4bf',
    darkAccent: '#38bdf8',
    darkBg: '#071314',
    lightPrimary: '#0b857a',
    lightAccent: '#0284c7',
    lightBg: '#e9f3f1',
  },
  {
    value: 'crimsonVelvet',
    labelKey: 'settings.appearance.paletteCrimsonVelvet',
    darkPrimary: '#fb7185',
    darkAccent: '#fb923c',
    darkBg: '#14090e',
    lightPrimary: '#cf1742',
    lightAccent: '#df530a',
    lightBg: '#f6edf0',
  },
  {
    value: 'electricCyan',
    labelKey: 'settings.appearance.paletteElectricCyan',
    darkPrimary: '#22d3ee',
    darkAccent: '#818cf8',
    darkBg: '#060d18',
    lightPrimary: '#067d9c',
    lightAccent: '#4f46e5',
    lightBg: '#e9f2f9',
  },
]

const getOrbStyle = (item: PalettePreviewItem) => {
  const isLight = settingsStore.theme === 'light'
  const primary = isLight ? item.lightPrimary : item.darkPrimary
  const accent = isLight ? item.lightAccent : item.darkAccent
  const surface = isLight ? item.lightBg : item.darkBg
  return {
    background: `linear-gradient(135deg, ${primary}, ${accent})`,
    '--orb-surface': surface,
  }
}

const stageItems: ReadonlyArray<{ value: PlayerStageStyle; labelKey: string }> = [
  { value: 'vinyl', labelKey: 'settings.appearance.stageVinyl' },
  { value: 'liquid', labelKey: 'settings.appearance.stageLiquid' },
  { value: 'cassette', labelKey: 'settings.appearance.stageCassette' },
  { value: 'poster', labelKey: 'settings.appearance.stagePoster' },
]

const surfaceItems: ReadonlyArray<{ value: SurfaceStyle; labelKey: string }> = [
  { value: 'fluid', labelKey: 'settings.appearance.surfaceFluid' },
  { value: 'editorial', labelKey: 'settings.appearance.surfaceEditorial' },
]

const visStyleItems: ReadonlyArray<{ value: VisualizerStyle; labelKey: string }> = [
  { value: 'bars', labelKey: 'settings.appearance.styleBars' },
  { value: 'wave', labelKey: 'settings.appearance.styleWave' },
  { value: 'spectrum', labelKey: 'settings.appearance.styleSpectrum' },
  { value: 'mirror', labelKey: 'settings.appearance.styleMirror' },
  { value: 'mountain', labelKey: 'settings.appearance.styleMountain' },
  { value: 'orbit', labelKey: 'settings.appearance.styleOrbit' },
]

const splashOptions: ReadonlyArray<{ value: SplashTheme; labelKey: string }> = [
  { value: 'cosmic', labelKey: 'settings.behavior.splashThemeCosmic' },
  { value: 'emerald', labelKey: 'settings.behavior.splashThemeEmerald' },
  { value: 'silicon', labelKey: 'settings.behavior.splashThemeSilicon' },
  { value: 'ethereal', labelKey: 'settings.behavior.splashThemeEthereal' },
]

const durationOptions: ReadonlyArray<{ value: number; labelKey: string }> = [
  { value: 0, labelKey: 'android.durationNoLimit' },
  { value: 15, labelKey: 'android.duration15s' },
  { value: 30, labelKey: 'android.duration30s' },
  { value: 60, labelKey: 'android.duration60s' },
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

const selectedLang = ref<string>(settingsStore.language)
const fontSize = ref<number>(settingsStore.fontSize)
const ambientIntensity = ref<number>(settingsStore.ambientIntensity)
const visStyle = ref<VisualizerStyle>(settingsStore.visualizationStyle)
const frameRate = ref<FrameRateOption>(settingsStore.visualizationFrameRate)
const splashTheme = ref<SplashTheme>(settingsStore.splashTheme)
const minDuration = ref<number>(settingsStore.minScanDuration)

const activeHomeModuleCount = computed(() => {
  const hidden = new Set(settingsStore.hiddenHomeModules)
  return settingsStore.homeModules.filter((id) => !hidden.has(id)).length
})

watch(
  () => settingsStore.$state,
  () => {
    selectedLang.value = settingsStore.language
    fontSize.value = settingsStore.fontSize
    ambientIntensity.value = settingsStore.ambientIntensity
    visStyle.value = settingsStore.visualizationStyle
    frameRate.value = settingsStore.visualizationFrameRate
    splashTheme.value = settingsStore.splashTheme
    minDuration.value = settingsStore.minScanDuration
  },
  { deep: true },
)

const restoreClassicPalette = async (targetTheme: Theme = settingsStore.theme) => {
  await settingsStore.saveSettings({
    accentPalette: 'classic',
    dynamicCoverAccent: false,
  })
  const themeLabel = t(
    targetTheme === 'light' ? 'settings.appearance.themeLight' : 'settings.appearance.themeDark',
  )
  showToast(t('settings.appearance.restoredDefaultTheme', { theme: themeLabel }), 'info', 2200)
}

const selectTheme = async (theme: Theme) => {
  if (settingsStore.theme !== theme) {
    void triggerLightHaptic()
    await settingsStore.setTheme(theme)
    return
  }
  if (settingsStore.accentPalette !== 'classic' || settingsStore.dynamicCoverAccent) {
    void triggerLightHaptic()
    await restoreClassicPalette(theme)
  }
}

const handleResetPalette = async () => {
  void triggerLightHaptic()
  await restoreClassicPalette(settingsStore.theme)
}

const selectPalette = async (palette: AccentPalette) => {
  void triggerLightHaptic()
  if (settingsStore.dynamicCoverAccent) {
    await settingsStore.saveSettings({
      accentPalette: palette,
      dynamicCoverAccent: false,
    })
    const item = paletteItems.find((p) => p.value === palette)
    if (item) {
      showToast(
        t('settings.appearance.paletteAppliedPausedDynamic', {
          palette: t(item.labelKey),
        }),
        'info',
        2400,
      )
    }
    return
  }
  await settingsStore.setAccentPalette(palette)
}

const selectPlayerStage = (style: PlayerStageStyle) => {
  void triggerLightHaptic()
  void settingsStore.setPlayerStageStyle(style)
}

const selectHomeSpace = (style: HomeSpaceStyle) => {
  void triggerLightHaptic()
  void settingsStore.setHomeSpaceStyle(style)
}

const selectScrubberStyle = (style: PlayerScrubberStyle) => {
  void triggerLightHaptic()
  void settingsStore.setPlayerScrubberStyle(style)
}

const selectSurfaceStyle = (style: SurfaceStyle) => {
  void triggerLightHaptic()
  void settingsStore.setSurfaceStyle(style)
}

const selectNavStyle = (style: NavStyle) => {
  void triggerLightHaptic()
  void settingsStore.setNavStyle(style)
}

const selectListDensity = (density: ListDensity) => {
  void triggerLightHaptic()
  void settingsStore.setListDensity(density)
}

const onAmbientIntensityInput = () => {
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty(
      '--ambient-opacity',
      String(settingsStore.ambientBackground ? ambientIntensity.value / 100 : 0),
    )
  }
}

const onAmbientIntensityCommit = () => {
  void settingsStore.setAmbientIntensity(ambientIntensity.value)
}

const selectLanguage = (code: LocaleCode) => {
  selectedLang.value = code
  void triggerLightHaptic()
  void settingsStore.setLanguage(code)
}

const onFontSizeChange = () => settingsStore.saveSettings({ fontSize: fontSize.value })

const selectVisStyle = (style: VisualizerStyle) => {
  visStyle.value = style
  void triggerLightHaptic()
  void settingsStore.saveSettings({ visualizationStyle: style })
}

const selectFrameRate = (fps: FrameRateOption) => {
  frameRate.value = fps
  void triggerLightHaptic()
  void settingsStore.setFrameRate(fps)
}

const selectSplashTheme = (theme: SplashTheme) => {
  splashTheme.value = theme
  void triggerLightHaptic()
  void settingsStore.saveSettings({ splashTheme: theme })
}

const selectMinDuration = (sec: number) => {
  minDuration.value = sec
  void triggerLightHaptic()
  void settingsStore.setMinScanDuration(sec)
}

const toggleSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
  void triggerLightHaptic()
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

.settings-group {
  border-radius: $radius-surface-lg;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.group-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.group-icon {
  color: $primary-color;
}

.group-title {
  font-size: $font-size-sm;
  font-weight: $font-weight-bold;
  color: $primary-color;
  letter-spacing: 0.03em;
}

.setting-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.row-label {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
}

.row-label-inline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
}

.val-pill {
  font-size: 11px;
  padding: 2px 9px;
  border-radius: 999px;
  background: rgba(var(--primary-color-rgb), 0.16);
  color: $primary-color;
  font-weight: $font-weight-semibold;
  font-variant-numeric: tabular-nums;
}

.row-desc {
  font-size: 11px;
  font-weight: $font-weight-normal;
  color: $text-muted;
  line-height: 1.4;
}

.label-with-swatch {
  display: flex;
  align-items: center;
  gap: 8px;
}

.live-swatch-pill {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 6px;
  border-radius: 999px;
  background: var(--surface-subtle);
}

.swatch-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

/* ==================== Polarity Dual Cards ==================== */
.polarity-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.polarity-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 20px;
  background: var(--surface-subtle);
  border: 1.5px solid transparent;
  transition:
    border-color $transition-fast,
    transform var(--transition-spring);

  &:active {
    transform: scale(0.96);
  }

  &.active {
    border-color: $primary-color;
    background: rgba(var(--primary-color-rgb), 0.14);
  }
}

.polarity-preview {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 1px solid var(--border-color);

  &.dark-prev {
    background: #141724;
    color: #a5b4fc;
    border-color: rgba(255, 255, 255, 0.16);
  }

  &.light-prev {
    background: #eef2f6;
    color: #d97706;
    border-color: rgba(15, 23, 42, 0.14);
  }
}

.polarity-name {
  font-size: $font-size-xs;
  font-weight: $font-weight-semibold;
}

.palette-header-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.palette-reset-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: $font-weight-semibold;
  color: $primary-color;
  background: rgba(var(--primary-color-rgb), 0.12);
  border: 1px solid rgba(var(--primary-color-rgb), 0.24);
  flex-shrink: 0;
  white-space: nowrap;
  transition:
    transform var(--transition-spring),
    background $transition-fast;

  &:active {
    transform: scale(0.94);
    background: rgba(var(--primary-color-rgb), 0.2);
  }
}

.palette-override-hint {
  font-size: 11px;
  color: $primary-color;
  margin-top: 2px;
}

/* ==================== 6 Color Orbs ==================== */
.palette-orbs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  row-gap: 10px;
  column-gap: 8px;
}

.orb-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 6px 2px;
  border-radius: 16px;
  transition: transform var(--transition-spring);

  &:active {
    transform: scale(0.92);
  }

  &.active .orb-circle {
    transform: scale(1.08);
    border-color: var(--bg-primary);
    box-shadow:
      0 0 0 2px var(--primary-color),
      0 6px 16px rgba(var(--primary-color-rgb), 0.42);
  }

  &.active .orb-label {
    color: $primary-color;
    font-weight: $font-weight-semibold;
  }
}

.orb-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2.5px solid var(--orb-surface, var(--bg-secondary));
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  transition: transform var(--transition-spring), box-shadow $transition-fast, border-color $transition-fast;
}

.orb-check {
  color: #fff;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));
}

.orb-label {
  font-size: 10.5px;
  color: $text-secondary;
  max-width: 100%;
  text-align: center;
}

/* ==================== Home Space Visual Selector ==================== */
.space-preview-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.space-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 8px 10px;
  border-radius: 20px;
  background: var(--surface-subtle);
  border: 1.5px solid transparent;
  transition:
    border-color $transition-fast,
    background $transition-fast,
    transform var(--transition-spring);

  &:active {
    transform: scale(0.95);
  }

  &.active {
    border-color: $primary-color;
    background: rgba(var(--primary-color-rgb), 0.14);

    .stage-name {
      color: $primary-color;
      font-weight: $font-weight-semibold;
    }
  }
}

.space-mini-art {
  position: relative;
  width: 58px;
  height: 36px;

  &.mini-orbital {
    .orb-b1,
    .orb-b2,
    .orb-b3 {
      position: absolute;
      border-radius: 50%;
    }

    .orb-b1 {
      width: 22px;
      height: 22px;
      top: 2px;
      left: 4px;
      background: var(--gradient-primary);
    }

    .orb-b2 {
      width: 15px;
      height: 15px;
      top: 4px;
      right: 6px;
      background: var(--accent-color);
      opacity: 0.85;
    }

    .orb-b3 {
      width: 13px;
      height: 13px;
      bottom: 2px;
      left: 26px;
      border: 1.8px solid var(--primary-color);
    }
  }

  &.mini-classic {
    display: grid;
    grid-template-columns: 1.2fr 1fr;
    grid-template-rows: 1fr 1fr;
    gap: 4px;

    .cls-r1 {
      grid-row: 1 / span 2;
      border-radius: 7px;
      background: var(--gradient-primary);
    }

    .cls-r2,
    .cls-r3 {
      border-radius: 5px;
      background: rgba(var(--primary-color-rgb), 0.36);
    }
  }
}

/* ==================== Player Stage Visual Selector ==================== */
.stage-preview-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.stage-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 6px 10px;
  border-radius: 20px;
  background: var(--surface-subtle);
  border: 1.5px solid transparent;
  transition:
    border-color $transition-fast,
    background $transition-fast,
    transform var(--transition-spring);

  &:active {
    transform: scale(0.95);
  }

  &.active {
    border-color: $primary-color;
    background: rgba(var(--primary-color-rgb), 0.14);

    .stage-name {
      color: $primary-color;
      font-weight: $font-weight-semibold;
    }
  }
}

.stage-mini-art {
  position: relative;
  width: 40px;
  height: 40px;

  &.mini-vinyl {
    border-radius: 50%;
    background: radial-gradient(circle, var(--primary-color) 0% 24%, #161822 28% 100%);
    border: 1.5px solid rgba(255, 255, 255, 0.25);

    .mini-tonearm {
      position: absolute;
      top: -2px;
      right: -3px;
      width: 14px;
      height: 22px;
      border-right: 2.5px solid #cbd5e1;
      border-bottom: 2.5px solid var(--primary-color);
      border-bottom-right-radius: 6px;
      transform: rotate(18deg);
    }
  }

  &.mini-liquid {
    border-radius: 62% 38% 48% 52% / 44% 58% 42% 56%;
    background: var(--gradient-primary);
    box-shadow: 0 4px 12px rgba(var(--primary-color-rgb), 0.34);

    .mini-dew {
      position: absolute;
      top: -3px;
      right: -3px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--accent-color);
      border: 1.5px solid var(--bg-primary);
    }
  }

  &.mini-cassette {
    width: 48px;
    height: 32px;
    margin: 4px 0;
    border-radius: 7px;
    background: linear-gradient(155deg, rgba(var(--primary-color-rgb), 0.28), rgba(15, 23, 42, 0.72));
    border: 1.5px solid rgba(var(--primary-color-rgb), 0.55);
    display: flex;
    align-items: center;
    justify-content: space-around;
    padding: 0 5px;

    .mini-reel {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #f8fafc;
      border: 2px solid var(--primary-color);
    }
  }

  &.mini-poster {
    border-radius: 14px 5px 14px 5px;
    background: var(--gradient-primary);
    box-shadow: 0 6px 14px rgba(var(--primary-color-rgb), 0.3);
  }
}

.stage-name {
  font-size: 11px;
  color: $text-secondary;
  text-align: center;
}

/* ==================== Pills & Segments ==================== */
.chip-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.pill-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.choice-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 7px 12px;
  border-radius: 999px;
  font-size: 12px;
  color: $text-secondary;
  background: var(--surface-subtle);
  border: 1px solid transparent;
  transition: all $transition-fast;

  &:active {
    transform: scale(0.95);
  }

  &.active {
    color: #fff;
    background: var(--gradient-primary);
    box-shadow: 0 3px 10px rgba(var(--primary-color-rgb), 0.3);
    font-weight: $font-weight-semibold;

    .shape-token {
      border-color: #fff;
    }
  }
}

.shape-token {
  width: 12px;
  height: 12px;
  border: 1.8px solid currentColor;
  flex-shrink: 0;

  &.shape-fluid {
    border-radius: 5px 3px 5px 3px;
  }
  &.shape-editorial {
    border-radius: 5px 1px 5px 1px;
  }
}

.seg-duo {
  display: inline-flex;
  padding: 3px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid $border-color-light;
  flex-shrink: 0;
}

.seg-btn {
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 11.5px;
  color: $text-secondary;
  transition: all $transition-fast;

  &.active {
    background: var(--gradient-primary);
    color: #fff;
    font-weight: $font-weight-semibold;
  }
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
  border-radius: 20px;
  background: var(--surface-subtle);
  border: 1px solid $border-color-light;
}

.fps-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 46px;
  padding: 7px 6px;
  border-radius: 16px;
  color: $text-secondary;
  transition:
    background $transition-fast,
    color $transition-fast,
    box-shadow $transition-fast,
    transform $transition-fast;

  &:active {
    transform: scale(0.96);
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

.settings-view.is-rtl .switch-input {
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
  border-radius: 50%;
  background: #000;
  object-fit: cover;
  border: 1.5px solid rgba(var(--primary-color-rgb), 0.4);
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
  padding: 3px 10px;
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
  padding: 6px 12px;
  border-radius: 16px;
  background: var(--surface-subtle);
}

.folder-uri {
  flex: 1;
  min-width: 0;
  font-size: 11px;
  color: $text-muted;
}
</style>
