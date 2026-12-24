<template>
  <div
    class="settings-view"
    :class="{
      'dock-orbital': settingsStore.dockStyle === 'orbital',
      'is-rtl': settingsStore.language === 'ar-SA'
    }"
  >
    <!-- 顶部聚光灯页头 + 分段导航胶囊 -->
    <header class="settings-spotlight craft-surface">
      <div class="header-ambient" aria-hidden="true"></div>

      <div class="spotlight-left">
        <div class="header-badge" aria-hidden="true">
          <el-icon><Setting /></el-icon>
        </div>
        <div class="spotlight-titles">
          <div class="title-row">
            <h1 class="page-title gradient-text">{{ $t('settings.title') }}</h1>
            <span class="live-theme-chip">
              <span class="chip-dot" :style="{ background: activeColorState.primaryHex }"></span>
              <span>{{ $t(currentThemeLabelKey) }}</span>
            </span>
          </div>
          <p class="page-subtitle">{{ activeTabSubtitle }}</p>
        </div>
      </div>

      <nav class="settings-nav-pills" :aria-label="$t('settings.title')">
        <button
          v-for="tab in tabItems"
          :key="tab.id"
          type="button"
          class="settings-nav-pill"
          :class="{ active: activeTab === tab.id }"
          @click="switchTab(tab.id)"
        >
          <el-icon class="nav-pill-icon"><component :is="tab.icon" /></el-icon>
          <span class="nav-pill-label">{{ $t(tab.labelKey) }}</span>
        </button>
      </nav>
    </header>

    <!-- 外观页签专属快速跳转条 -->
    <nav
      v-if="activeTab === 'appearance'"
      class="section-jump-bar"
      :aria-label="$t('settings.appearance.sectionTitle')"
    >
      <button
        v-for="sec in appearanceSections"
        :key="sec.id"
        type="button"
        class="jump-pill"
        :class="{ active: activeAppearanceSection === sec.id }"
        @click="scrollToAppearanceSection(sec.id)"
      >
        {{ $t(sec.labelKey) }}
      </button>
    </nav>

    <!-- 全屏自适应滚动画布 -->
    <div ref="scrollAreaRef" class="settings-scroll-area" @scroll="handleScrollAreaScroll">
      <div class="settings-canvas">
        <!-- ==================== Tab 1: 外观个性化工坊 ==================== -->
        <div v-if="activeTab === 'appearance'" class="tab-panel appearance-panel">
          <!-- 第一行 Bento：主题世界 + 色彩与光影氛围 -->
          <div class="appearance-top-grid">
            <!-- 左卡：主题世界 -->
            <section data-section="theme" class="studio-block craft-surface theme-studio-card">
              <div class="card-header">
                <div class="card-header-left">
                  <div class="card-icon-badge">
                    <el-icon><MagicStick /></el-icon>
                  </div>
                  <div class="card-title-group">
                    <h2 class="section-title">{{ $t('settings.appearance.theme') }}</h2>
                    <span class="setting-desc">{{ $t('settings.appearance.themeDesc') }}</span>
                  </div>
                </div>
                <span class="card-status-pill">{{ $t(currentThemeLabelKey) }}</span>
              </div>

              <div class="block-label">{{ $t('settings.appearance.studioModes') }}</div>
              <div class="studio-theme-grid">
                <button
                  v-for="item in studioThemes"
                  :key="item.value"
                  type="button"
                  class="studio-theme-card"
                  :class="[`preview-${item.value}`, { active: theme === item.value }]"
                  @click="handleThemeChange(item.value)"
                >
                  <div
                    class="mini-window"
                    :style="item.value === 'dark' ? darkStudioPreviewStyle : lightStudioPreviewStyle"
                  >
                    <div class="mini-topbar">
                      <span class="mini-pill"></span>
                      <span class="mini-dots"><i></i><i></i></span>
                    </div>
                    <div class="mini-body">
                      <div class="mini-card"></div>
                      <div class="mini-lines"><span></span><span></span></div>
                    </div>
                    <div class="mini-dock"></div>
                  </div>
                  <div class="card-caption">
                    <span>{{ $t(item.labelKey) }}</span>
                    <span v-if="theme === item.value" class="active-indicator"></span>
                  </div>
                </button>
              </div>

              <div class="block-label mt-4">{{ $t('settings.appearance.dynamicWorlds') }}</div>
              <div class="scene-theme-grid">
                <button
                  v-for="scene in sceneThemes"
                  :key="scene.value"
                  type="button"
                  class="scene-theme-card"
                  :class="[`scene-${scene.value}`, { active: theme === scene.value }]"
                  @click="handleThemeChange(scene.value)"
                >
                  <div class="scene-preview" :style="{ background: scene.previewGradient }">
                    <span class="scene-glow" :style="{ background: scene.accentGlow }"></span>
                    <span class="scene-disc" :style="{ borderColor: scene.accentHex }"></span>
                  </div>
                  <div class="scene-caption">
                    <span>{{ $t(scene.labelKey) }}</span>
                    <span v-if="theme === scene.value" class="active-indicator"></span>
                  </div>
                </button>
              </div>

              <div class="theme-card-footer">
                <div class="inline-setting-row wrap-row">
                  <div class="setting-label">
                    <span>{{ $t('settings.appearance.quickSwitchThemes') }}</span>
                    <span class="setting-desc">{{ $t('settings.appearance.quickSwitchThemesDesc') }}</span>
                  </div>
                  <div class="setting-control pair-selects">
                    <el-select
                      v-model="quickSwitchThemes[0]"
                      class="quick-theme-select"
                      @change="handleQuickSwitchThemesChange"
                    >
                      <el-option
                        v-for="opt in allThemeOptions"
                        :key="opt.value"
                        :label="$t(opt.labelKey)"
                        :value="opt.value"
                      />
                    </el-select>
                    <el-tooltip :content="$t('settings.appearance.quickSwitchThemes')" placement="top">
                      <button
                        type="button"
                        class="pair-swap-btn"
                        :aria-label="$t('settings.appearance.quickSwitchThemes')"
                        @click="handleSwapQuickSwitchThemes"
                      >
                        <el-icon><Switch /></el-icon>
                      </button>
                    </el-tooltip>
                    <el-select
                      v-model="quickSwitchThemes[1]"
                      class="quick-theme-select"
                      @change="handleQuickSwitchThemesChange"
                    >
                      <el-option
                        v-for="opt in allThemeOptions"
                        :key="opt.value"
                        :label="$t(opt.labelKey)"
                        :value="opt.value"
                      />
                    </el-select>
                  </div>
                </div>
              </div>
            </section>

            <!-- 右卡：色彩与光影氛围 -->
            <section data-section="color" class="studio-block craft-surface color-studio-card">
              <div class="card-header">
                <div class="card-header-left">
                  <div class="card-icon-badge">
                    <el-icon><Brush /></el-icon>
                  </div>
                  <div class="card-title-group">
                    <h2 class="section-title">{{ $t('settings.appearance.colorAtmosphere') }}</h2>
                    <span class="setting-desc">{{ $t('settings.appearance.accentPaletteDesc') }}</span>
                  </div>
                </div>
                <span class="card-status-pill">{{ colorSourceLabel }}</span>
              </div>

              <!-- 动态场景提示 + 一键回切基础工作室 -->
              <div v-if="isSceneThemeActive" class="scene-notice">
                <span class="scene-notice-text">{{ $t('settings.appearance.sceneThemeNotice') }}</span>
                <div class="scene-notice-actions">
                  <button type="button" class="notice-switch-btn" @click="handleThemeChange('dark')">
                    {{ $t('settings.appearance.switchToDarkStudio') }}
                  </button>
                  <button type="button" class="notice-switch-btn" @click="handleThemeChange('light')">
                    {{ $t('settings.appearance.switchToLightStudio') }}
                  </button>
                </div>
              </div>

              <!-- 实时色彩与光影预览舞台 -->
              <div
                class="color-preview-stage"
                :class="[`preview-style-${ambientStyle}`, { 'ambient-off': !ambientBackground && !isSceneThemeActive }]"
              >
                <div class="preview-aura-bg" :style="previewAuraStyle"></div>
                <div class="preview-stage-content">
                  <div class="preview-source-group">
                    <div class="preview-source-row">
                      <img
                        v-if="isCoverFollowEnabled && !isSceneThemeActive && currentCoverUrl"
                        :src="currentCoverUrl"
                        alt=""
                        class="preview-cover-thumb"
                      />
                      <span class="preview-source-pill">
                        <span class="source-dot" :style="{ background: activeColorState.primaryHex }"></span>
                        <span>{{ colorSourceLabel }}</span>
                      </span>
                    </div>
                    <div class="preview-hex-chips" dir="ltr">
                      <span class="hex-chip">
                        <i :style="{ background: activeColorState.bgPrimaryHex }"></i>
                        <span class="chip-tag">{{ $t('settings.appearance.swatchBg') }}</span>
                        {{ activeColorState.bgPrimaryHex.toUpperCase() }}
                      </span>
                      <span class="hex-chip">
                        <i :style="{ background: activeColorState.bgSecondaryHex }"></i>
                        <span class="chip-tag">{{ $t('settings.appearance.swatchSurface') }}</span>
                        {{ activeColorState.bgSecondaryHex.toUpperCase() }}
                      </span>
                      <span class="hex-chip">
                        <i :style="{ background: activeColorState.primaryHex }"></i>
                        <span class="chip-tag">{{ $t('settings.appearance.swatchPrimary') }}</span>
                        {{ activeColorState.primaryHex.toUpperCase() }}
                      </span>
                      <span class="hex-chip">
                        <i :style="{ background: activeColorState.accentHex }"></i>
                        <span class="chip-tag">{{ $t('settings.appearance.swatchAccent') }}</span>
                        {{ activeColorState.accentHex.toUpperCase() }}
                      </span>
                    </div>
                  </div>

                  <div class="preview-ui-sample">
                    <div
                      class="mini-orbital-preview"
                      :style="orbitalPreviewVars"
                      v-tooltip="$t('settings.appearance.orbitalSyncLabel')"
                    >
                      <span class="mini-orb-corona"></span>
                      <span class="mini-orb-ring"></span>
                      <span class="mini-orb-disc">
                        <img v-if="currentCoverUrl" :src="currentCoverUrl" alt="" class="mini-orb-cover" />
                        <span v-else class="mini-orb-core"></span>
                      </span>
                      <span class="mini-orb-arm"></span>
                    </div>
                    <span
                      class="sample-pill"
                      :style="{ background: `linear-gradient(135deg, ${activeColorState.primaryHex}, ${activeColorState.accentHex})` }"
                    ></span>
                    <span class="sample-eq">
                      <i :style="{ background: activeColorState.primaryHex }"></i>
                      <i :style="{ background: activeColorState.accentHex }"></i>
                      <i :style="{ background: activeColorState.primaryHex }"></i>
                    </span>
                  </div>
                </div>
              </div>

              <!-- 主题配色 (跟随封面动态取色 + 8 预设 + 自定义双色) -->
              <div class="palette-section mt-4">
                <div class="block-header-row">
                  <span class="block-label">{{ $t('settings.appearance.accentPalette') }}</span>
                </div>

                <!-- 跟随封面动态取色 主模式卡 -->
                <div
                  class="cover-follow-card"
                  :class="{
                    active: isCoverFollowEnabled && !isSceneThemeActive,
                    'has-cover': !!currentCoverUrl
                  }"
                  role="button"
                  tabindex="0"
                  @click="handleToggleCoverMode(!isCoverFollowEnabled)"
                  @keydown.enter.prevent="handleToggleCoverMode(!isCoverFollowEnabled)"
                  @keydown.space.prevent="handleToggleCoverMode(!isCoverFollowEnabled)"
                >
                  <div class="cover-follow-badge">
                    <img v-if="currentCoverUrl" :src="currentCoverUrl" alt="" class="badge-cover-img" />
                    <el-icon v-else class="badge-prism-icon"><MagicStick /></el-icon>
                    <span class="badge-ring"></span>
                  </div>
                  <div class="cover-follow-info">
                    <div class="cover-follow-title-row">
                      <span class="cover-follow-title">{{ $t('settings.appearance.dynamicCoverAccent') }}</span>
                      <span v-if="isCoverFollowEnabled" class="cover-follow-pill">
                        {{ $t('settings.appearance.paletteCover') }}
                      </span>
                    </div>
                    <span class="cover-follow-desc">{{ $t('settings.appearance.dynamicCoverAccentDesc') }}</span>
                    <div
                      v-if="isCoverFollowEnabled && !isSceneThemeActive && activeCoverPalette"
                      class="live-swatch-pill"
                    >
                      <span>{{ $t('settings.appearance.liveSwatch') }}</span>
                      <i class="swatch-dot" :style="{ background: activeColorState.bgPrimaryHex }"></i>
                      <i class="swatch-dot" :style="{ background: activeColorState.bgSecondaryHex }"></i>
                      <i class="swatch-dot" :style="{ background: activeCoverPalette.primaryHex }"></i>
                      <span class="swatch-hex" dir="ltr">{{ activeCoverPalette.primaryHex.toUpperCase() }}</span>
                      <i class="swatch-dot" :style="{ background: activeCoverPalette.secondaryHex }"></i>
                      <span class="swatch-hex" dir="ltr">{{ activeCoverPalette.secondaryHex.toUpperCase() }}</span>
                    </div>
                    <div v-else-if="isCoverFollowEnabled && !isSceneThemeActive" class="live-swatch-pill muted">
                      <span>{{ $t('settings.appearance.coverAccentWaiting') }}</span>
                    </div>
                  </div>
                  <div class="cover-follow-switch" @click.stop>
                    <el-switch
                      :model-value="isCoverFollowEnabled"
                      @change="(val: string | number | boolean) => handleToggleCoverMode(Boolean(val))"
                    />
                  </div>
                </div>

                <div class="palette-orbs" :class="{ dimmed: isSceneThemeActive }">
                  <button
                    v-for="pal in displayPaletteOptions"
                    :key="pal.value"
                    type="button"
                    class="palette-orb-btn"
                    :class="{
                      active: !isSceneThemeActive && !isCoverFollowEnabled && accentPalette === pal.value
                    }"
                    @click="handlePaletteChange(pal.value)"
                  >
                    <span
                      class="orb-theme-frame"
                      :style="{ background: pal.bgPrimaryHex, borderColor: pal.borderColor }"
                    >
                      <span
                        class="orb-swatch"
                        :style="{ background: `linear-gradient(135deg, ${pal.primary}, ${pal.accent})` }"
                      ></span>
                    </span>
                    <span class="orb-label">{{ $t(pal.labelKey) }}</span>
                  </button>

                  <!-- 自定义双色调色板入口 -->
                  <button
                    type="button"
                    class="palette-orb-btn custom-orb"
                    :class="{
                      active: !isSceneThemeActive && !isCoverFollowEnabled && accentPalette === 'custom'
                    }"
                    @click="handlePaletteChange('custom')"
                  >
                    <span
                      class="orb-theme-frame"
                      :style="{
                        background: customThemePreviewTokens.bgPrimaryHex,
                        borderColor: customThemePreviewTokens.borderColor
                      }"
                    >
                      <span
                        class="orb-swatch custom-conic-swatch"
                        :style="
                          accentPalette === 'custom'
                            ? { background: `linear-gradient(135deg, ${customPrimaryColor}, ${customAccentColor})` }
                            : undefined
                        "
                      ></span>
                    </span>
                    <span class="orb-label">{{ $t('settings.appearance.paletteCustom') }}</span>
                  </button>
                </div>

                <!-- 自定义双色拾色器工作室 -->
                <transition name="fade">
                  <div v-if="!isCoverFollowEnabled && accentPalette === 'custom'" class="custom-palette-studio">
                    <div class="custom-picker-item">
                      <el-color-picker
                        v-model="customPrimaryColor"
                        :predefine="customPredefineColors"
                        @active-change="handleCustomPrimaryPreview"
                        @change="handleCustomPrimaryCommit"
                      />
                      <div class="picker-meta">
                        <span class="picker-title">{{ $t('settings.appearance.customPrimaryColor') }}</span>
                        <span class="picker-hex" dir="ltr">{{ customPrimaryColor.toUpperCase() }}</span>
                      </div>
                    </div>

                    <div class="custom-gradient-bridge">
                      <span
                        class="bridge-bar"
                        :style="{ background: `linear-gradient(90deg, ${customPrimaryColor}, ${customAccentColor})` }"
                      ></span>
                      <el-tooltip :content="$t('settings.appearance.swapCustomColors')" placement="top">
                        <button type="button" class="swap-colors-btn" @click="handleSwapCustomColors">
                          <el-icon><Switch /></el-icon>
                        </button>
                      </el-tooltip>
                    </div>

                    <div class="custom-picker-item">
                      <el-color-picker
                        v-model="customAccentColor"
                        :predefine="customPredefineColors"
                        @active-change="handleCustomAccentPreview"
                        @change="handleCustomAccentCommit"
                      />
                      <div class="picker-meta">
                        <span class="picker-title">{{ $t('settings.appearance.customAccentColor') }}</span>
                        <span class="picker-hex" dir="ltr">{{ customAccentColor.toUpperCase() }}</span>
                      </div>
                    </div>
                  </div>
                </transition>
              </div>

              <div class="setting-divider"></div>

              <!-- 流体光影氛围开关与风格 -->
              <div class="inline-setting-row" :class="{ 'dimmed-row': isSceneThemeActive }">
                <div class="setting-label">
                  <span>{{ $t('settings.appearance.ambientBackground') }}</span>
                  <span class="setting-desc">{{ $t('settings.appearance.ambientBackgroundDesc') }}</span>
                </div>
                <el-switch v-model="ambientBackground" @change="handleAmbientBackgroundChange" />
              </div>

              <div v-if="ambientBackground" class="ambient-detail-panel" :class="{ dimmed: isSceneThemeActive }">
                <div class="block-header-row mt-4">
                  <span class="block-label">{{ $t('settings.appearance.ambientStyle') }}</span>
                  <span class="setting-desc">{{ $t('settings.appearance.ambientStyleDesc') }}</span>
                </div>
                <div class="silhouette-grid cols-4">
                  <button
                    v-for="amb in ambientStyleOptions"
                    :key="amb.value"
                    type="button"
                    class="silhouette-card"
                    :class="[`amb-${amb.value}`, { active: ambientStyle === amb.value }]"
                    @click="handleAmbientStyleChange(amb.value)"
                  >
                    <div class="sil-preview sil-amb-preview">
                      <span class="amb-layer-a"></span>
                      <span class="amb-layer-b"></span>
                    </div>
                    <span class="sil-label">{{ $t(amb.labelKey) }}</span>
                  </button>
                </div>

                <div class="slider-setting-block mt-4">
                  <div class="slider-header-row">
                    <div class="setting-label">
                      <span>{{ $t('settings.appearance.ambientIntensity') }}</span>
                      <span class="setting-desc">{{ $t('settings.appearance.ambientIntensityDesc') }}</span>
                    </div>
                    <span class="value-badge" dir="ltr">{{ Math.round(ambientIntensity * 100) }}%</span>
                  </div>
                  <div class="slider-control full-width" dir="ltr">
                    <el-slider
                      v-model="ambientIntensity"
                      :min="0.15"
                      :max="1"
                      :step="0.05"
                      :format-tooltip="(v: number) => `${Math.round(v * 100)}%`"
                      @input="handleAmbientIntensityPreview"
                      @change="handleAmbientIntensityChange"
                    />
                  </div>
                </div>
              </div>
            </section>
          </div>

          <!-- 第二行 全宽 Bento：工艺材质与空间布局 -->
          <section data-section="craft" class="studio-block craft-surface mt-section">
            <div class="card-header">
              <div class="card-header-left">
                <div class="card-icon-badge">
                  <el-icon><Grid /></el-icon>
                </div>
                <div class="card-title-group">
                  <h2 class="section-title">{{ $t('settings.appearance.craftLayout') }}</h2>
                  <span class="setting-desc">{{ $t('settings.appearance.surfaceStyleDesc') }}</span>
                </div>
              </div>
            </div>

            <div class="craft-visuals-grid">
              <!-- 1. 界面表面材质 -->
              <div class="craft-subpanel">
                <div class="block-header-row">
                  <span class="block-label">{{ $t('settings.appearance.surfaceStyle') }}</span>
                  <span class="setting-desc">{{ $t('settings.appearance.surfaceStyleDesc') }}</span>
                </div>
                <div class="silhouette-grid cols-3">
                  <button
                    v-for="surf in surfaceOptions"
                    :key="surf.value"
                    type="button"
                    class="silhouette-card"
                    :class="[`surf-${surf.value}`, { active: surfaceStyle === surf.value }]"
                    @click="handleSurfaceStyleChange(surf.value)"
                  >
                    <div class="sil-preview">
                      <div class="sil-surface-sample"></div>
                    </div>
                    <span class="sil-label">{{ $t(surf.labelKey) }}</span>
                  </button>
                </div>
              </div>

              <!-- 2. 导航排列形式 -->
              <div class="craft-subpanel">
                <div class="block-header-row">
                  <span class="block-label">{{ $t('settings.appearance.navLayout') }}</span>
                  <span class="setting-desc">{{ $t('settings.appearance.navLayoutDesc') }}</span>
                </div>
                <div class="silhouette-grid cols-3">
                  <button
                    type="button"
                    class="silhouette-card"
                    :class="{ active: navLayout === 'arc' }"
                    @click="handleNavLayoutChange('arc')"
                  >
                    <div class="sil-preview sil-nav-arc">
                      <span class="sil-arc-orb"></span>
                      <span class="sil-arc-fan"></span>
                      <span class="sil-page"></span>
                    </div>
                    <span class="sil-label">{{ $t('settings.appearance.navArc') }}</span>
                  </button>
                  <button
                    type="button"
                    class="silhouette-card"
                    :class="{ active: navLayout === 'top' }"
                    @click="handleNavLayoutChange('top')"
                  >
                    <div class="sil-preview sil-nav-top">
                      <span class="sil-capsule"></span>
                      <span class="sil-page"></span>
                    </div>
                    <span class="sil-label">{{ $t('settings.appearance.navTop') }}</span>
                  </button>
                  <button
                    type="button"
                    class="silhouette-card"
                    :class="{ active: navLayout === 'rail' }"
                    @click="handleNavLayoutChange('rail')"
                  >
                    <div class="sil-preview sil-nav-rail">
                      <span class="sil-rail"></span>
                      <span class="sil-page"></span>
                    </div>
                    <span class="sil-label">{{ $t('settings.appearance.navRail') }}</span>
                  </button>
                </div>
              </div>

              <!-- 3. 底栏播放坞 -->
              <div class="craft-subpanel">
                <div class="block-header-row">
                  <span class="block-label">{{ $t('settings.appearance.dockStyle') }}</span>
                  <span class="setting-desc">{{ $t('settings.appearance.dockStyleDesc') }}</span>
                </div>
                <div class="silhouette-grid cols-3">
                  <button
                    type="button"
                    class="silhouette-card"
                    :class="{ active: dockStyle === 'orbital' }"
                    @click="handleDockStyleChange('orbital')"
                  >
                    <div class="sil-preview sil-dock-orbital" :style="orbitalPreviewVars">
                      <span class="sil-orbit-ring"></span>
                      <span class="sil-orbit-disc"></span>
                    </div>
                    <span class="sil-label">{{ $t('settings.appearance.dockOrbital') }}</span>
                  </button>
                  <button
                    type="button"
                    class="silhouette-card"
                    :class="{ active: dockStyle === 'floating' }"
                    @click="handleDockStyleChange('floating')"
                  >
                    <div class="sil-preview sil-dock-floating">
                      <span class="sil-page"></span>
                      <span class="sil-floating-pill"></span>
                    </div>
                    <span class="sil-label">{{ $t('settings.appearance.dockFloating') }}</span>
                  </button>
                  <button
                    type="button"
                    class="silhouette-card"
                    :class="{ active: dockStyle === 'docked' }"
                    @click="handleDockStyleChange('docked')"
                  >
                    <div class="sil-preview sil-dock-docked">
                      <span class="sil-page"></span>
                      <span class="sil-full-bar"></span>
                    </div>
                    <span class="sil-label">{{ $t('settings.appearance.dockDocked') }}</span>
                  </button>
                </div>
              </div>

              <!-- 4. 歌词沉浸舞台 -->
              <div class="craft-subpanel">
                <div class="block-header-row">
                  <span class="block-label">{{ $t('settings.appearance.lyricsStageStyle') }}</span>
                  <span class="setting-desc">{{ $t('settings.appearance.lyricsStageStyleDesc') }}</span>
                </div>
                <div class="silhouette-grid cols-4">
                  <button
                    v-for="stage in stageOptions"
                    :key="stage.value"
                    type="button"
                    class="silhouette-card"
                    :class="{ active: lyricsStageStyle === stage.value }"
                    @click="handleStageStyleChange(stage.value)"
                  >
                    <div class="sil-preview" :class="`sil-stage-${stage.value}`">
                      <span class="stage-art"></span>
                      <span class="stage-lines"><i></i><i></i><i></i></span>
                    </div>
                    <span class="sil-label">{{ $t(stage.labelKey) }}</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="setting-divider"></div>

            <!-- 底部 3 栏精调控制块 -->
            <div class="craft-controls-grid">
              <div class="craft-control-tile">
                <div class="setting-label">
                  <span>{{ $t('settings.appearance.listDensity') }}</span>
                  <span class="setting-desc">{{ $t('settings.appearance.listDensityDesc') }}</span>
                </div>
                <div class="segmented-pills">
                  <button
                    v-for="d in densityOptions"
                    :key="d.value"
                    type="button"
                    class="seg-pill"
                    :class="{ active: listDensity === d.value }"
                    @click="handleDensityChange(d.value)"
                  >
                    {{ $t(d.labelKey) }}
                  </button>
                </div>
              </div>

              <div class="craft-control-tile horizontal">
                <div class="setting-label">
                  <span>{{ $t('settings.appearance.cardHoverTilt') }}</span>
                  <span class="setting-desc">{{ $t('settings.appearance.cardHoverTiltDesc') }}</span>
                </div>
                <el-switch v-model="cardHoverTilt" @change="handleCardHoverTiltChange" />
              </div>

              <div class="craft-control-tile horizontal">
                <div class="setting-label">
                  <span>{{ $t('settings.appearance.homeCustomize') }}</span>
                  <span class="setting-desc">{{ $t('settings.appearance.homeCustomizeDesc') }}</span>
                </div>
                <el-button @click="showHomeCustomizeDialog = true">
                  <el-icon><Operation /></el-icon>
                  {{ $t('settings.appearance.homeCustomizeBtn') }}
                </el-button>
              </div>
            </div>
          </section>

          <!-- 第三行 Bento：字体语言与页面列 + 音频可视化 -->
          <div class="appearance-bottom-grid mt-section">
            <!-- 左卡：字体、语言与列表列 -->
            <section data-section="page" class="studio-block craft-surface">
              <div class="card-header">
                <div class="card-header-left">
                  <div class="card-icon-badge">
                    <el-icon><Document /></el-icon>
                  </div>
                  <div class="card-title-group">
                    <h2 class="section-title">{{ $t('settings.appearance.page') }}</h2>
                    <span class="setting-desc">{{ $t('settings.appearance.languageDesc') }}</span>
                  </div>
                </div>
              </div>

              <div class="inline-setting-row wrap-row">
                <div class="setting-label">
                  <span>{{ $t('settings.appearance.language') }}</span>
                  <span class="setting-desc">{{ $t('settings.appearance.languageDesc') }}</span>
                </div>
                <el-select v-model="language" style="width: 168px" @change="handleLanguageChange">
                  <el-option
                    v-for="item in supportedLocales"
                    :key="item.code"
                    :label="item.nativeName"
                    :value="item.code"
                  />
                </el-select>
              </div>

              <div class="setting-divider"></div>

              <div class="slider-setting-block">
                <div class="slider-header-row">
                  <div class="setting-label">
                    <span>{{ $t('settings.appearance.fontSize') }}</span>
                    <span class="setting-desc">{{ $t('settings.appearance.fontSizeDesc') }}</span>
                  </div>
                  <span class="value-badge" dir="ltr">{{ fontSize }}px</span>
                </div>
                <div class="slider-control full-width" dir="ltr">
                  <el-slider
                    v-model="fontSize"
                    :min="12"
                    :max="20"
                    :step="1"
                    show-input
                    @change="handleFontSizeChange"
                  />
                </div>
              </div>

              <div class="setting-divider"></div>

              <div class="headers-setting-block">
                <div class="setting-label">
                  <span>{{ $t('settings.appearance.localMusicHeaders') }}</span>
                  <span class="setting-desc">{{ $t('settings.appearance.localMusicHeadersDesc') }}</span>
                </div>
                <div class="headers-checkbox-wrap mt-3">
                  <el-checkbox-group v-model="localMusicHeaders" :min="1" @change="handleHeadersChange">
                    <el-checkbox value="title">{{ $t('settings.appearance.headerTitle') }}</el-checkbox>
                    <el-checkbox value="artist">{{ $t('settings.appearance.headerArtist') }}</el-checkbox>
                    <el-checkbox value="album">{{ $t('settings.appearance.headerAlbum') }}</el-checkbox>
                    <el-checkbox value="duration">{{ $t('settings.appearance.headerDuration') }}</el-checkbox>
                    <el-checkbox value="created_at">{{ $t('settings.appearance.headerCreatedAt') }}</el-checkbox>
                  </el-checkbox-group>
                </div>
              </div>
            </section>

            <!-- 右卡：音频可视化 -->
            <section data-section="visualizer" class="studio-block craft-surface">
              <div class="card-header">
                <div class="card-header-left">
                  <div class="card-icon-badge">
                    <el-icon><DataLine /></el-icon>
                  </div>
                  <div class="card-title-group">
                    <h2 class="section-title">{{ $t('settings.appearance.visualization') }}</h2>
                    <span class="setting-desc">{{ $t('settings.appearance.visualizerEnabledDesc') }}</span>
                  </div>
                </div>
                <el-switch v-model="visualizerEnabled" @change="handleVisualizerEnabledChange" />
              </div>

              <div class="visualizer-style-section" :class="{ dimmed: !visualizerEnabled }">
                <div class="block-header-row">
                  <span class="block-label">{{ $t('settings.appearance.visualizerStyle') }}</span>
                  <span class="setting-desc">{{ $t('settings.appearance.visualizerStyleDesc') }}</span>
                </div>

                <div class="visualizer-style-grid">
                  <button
                    v-for="vs in visualizerStyleOptions"
                    :key="vs.value"
                    type="button"
                    class="silhouette-card viz-card"
                    :class="[`viz-style-${vs.value}`, { active: visualizationStyle === vs.value }]"
                    @click="handleVisualizerStyleChange(vs.value)"
                  >
                    <div class="sil-preview viz-preview" aria-hidden="true">
                      <div v-if="vs.value === 'bars' || vs.value === 'spectrum'" class="viz-bars-graphic">
                        <span v-for="n in 7" :key="n" class="viz-bar"></span>
                      </div>
                      <div v-else-if="vs.value === 'mirror'" class="viz-mirror-graphic">
                        <span v-for="n in 7" :key="n" class="viz-mirror-bar"></span>
                      </div>
                      <svg v-else-if="vs.value === 'wave'" class="viz-svg" viewBox="0 0 80 28" fill="none">
                        <path
                          d="M2 14 C 12 3, 22 25, 32 14 C 42 3, 52 25, 62 14 C 68 8, 74 11, 78 14"
                          stroke="currentColor"
                          stroke-width="2.2"
                          stroke-linecap="round"
                        />
                      </svg>
                      <svg v-else-if="vs.value === 'mountain'" class="viz-svg" viewBox="0 0 80 28" fill="none">
                        <path
                          d="M2 24 L 16 14 L 28 19 L 44 6 L 58 17 L 70 11 L 78 24 Z"
                          fill="currentColor"
                          fill-opacity="0.22"
                          stroke="currentColor"
                          stroke-width="1.8"
                          stroke-linejoin="round"
                        />
                      </svg>
                      <svg v-else class="viz-svg" viewBox="0 0 80 28" fill="none">
                        <ellipse cx="40" cy="14" rx="26" ry="8" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.55" />
                        <ellipse cx="40" cy="14" rx="16" ry="11" stroke="currentColor" stroke-width="1.8" transform="rotate(-18 40 14)" />
                        <circle cx="40" cy="14" r="3" fill="currentColor" />
                      </svg>
                    </div>
                    <span class="sil-label">{{ $t(vs.labelKey) }}</span>
                  </button>
                </div>
              </div>

              <div class="setting-divider"></div>

              <div class="slider-setting-block">
                <div class="slider-header-row">
                  <div class="setting-label">
                    <span>{{ $t('settings.appearance.visualizerFrameRate') }}</span>
                    <span class="setting-desc">{{ $t('settings.appearance.visualizerFrameRateDesc') }}</span>
                  </div>
                  <span class="value-badge" dir="ltr">{{ visualizationFrameRate }} FPS</span>
                </div>
                <div class="slider-control full-width slider-with-marks" dir="ltr">
                  <el-slider
                    v-model="visualizationFrameRate"
                    :min="30"
                    :max="240"
                    :step="1"
                    :marks="{ 30: '30', 60: '60', 120: '120', 165: '165', 240: '240' }"
                    @change="handleVisualizerFrameRateChange"
                  />
                </div>
              </div>
            </section>
          </div>
        </div>

        <!-- ==================== Tab 2: 行为设置 ==================== -->
        <div v-else-if="activeTab === 'behavior'" class="tab-panel behavior-panel">
          <div class="behavior-top-grid">
            <!-- 左卡：播放与启动 -->
            <section class="studio-block craft-surface">
              <div class="card-header">
                <div class="card-header-left">
                  <div class="card-icon-badge">
                    <el-icon><Odometer /></el-icon>
                  </div>
                  <div class="card-title-group">
                    <h2 class="section-title">{{ $t('settings.behavior.playbackAndStartup') }}</h2>
                    <span class="setting-desc">{{ $t('settings.behavior.sectionTitle') }}</span>
                  </div>
                </div>
              </div>

              <div class="inline-setting-row">
                <div class="setting-label">
                  <span>{{ $t('settings.behavior.rememberPlaybackStatus') }}</span>
                  <span class="setting-desc">{{ $t('settings.behavior.rememberPlaybackStatusDesc') }}</span>
                </div>
                <el-switch v-model="rememberPlaybackStatus" @change="handleRememberPlaybackStatusChange" />
              </div>

              <div class="setting-divider"></div>

              <div class="inline-setting-row">
                <div class="setting-label">
                  <span>{{ $t('settings.behavior.gaplessPlayback') }}</span>
                  <span class="setting-desc">{{ $t('settings.behavior.gaplessPlaybackDesc') }}</span>
                </div>
                <el-switch v-model="gaplessPlayback" @change="handleGaplessPlaybackChange" />
              </div>

              <div class="setting-divider"></div>

              <div class="inline-setting-row">
                <div class="setting-label">
                  <span>{{ $t('settings.behavior.autoScan') }}</span>
                  <span class="setting-desc">{{ $t('settings.behavior.autoScanDesc') }}</span>
                </div>
                <el-switch v-model="autoScan" @change="handleAutoScanChange" />
              </div>
            </section>

            <!-- 右卡：系统托盘 -->
            <section class="studio-block craft-surface">
              <div class="card-header">
                <div class="card-header-left">
                  <div class="card-icon-badge">
                    <el-icon><Bell /></el-icon>
                  </div>
                  <div class="card-title-group">
                    <h2 class="section-title">{{ $t('settings.behavior.systemTray') }}</h2>
                    <span class="setting-desc">{{ $t('settings.behavior.showTrayIconDesc') }}</span>
                  </div>
                </div>
              </div>

              <div class="inline-setting-row">
                <div class="setting-label">
                  <span>{{ $t('settings.behavior.showTrayIcon') }}</span>
                  <span class="setting-desc">{{ $t('settings.behavior.showTrayIconDesc') }}</span>
                </div>
                <el-switch v-model="showTrayIcon" @change="handleShowTrayIconChange" />
              </div>

              <div class="setting-divider"></div>

              <div class="inline-setting-row" :class="{ 'dimmed-row': !showTrayIcon }">
                <div class="setting-label">
                  <span>{{ $t('settings.behavior.minimizeToTray') }}</span>
                  <span class="setting-desc">{{ $t('settings.behavior.minimizeToTrayDesc') }}</span>
                </div>
                <el-switch
                  v-model="minimizeToTray"
                  :disabled="!showTrayIcon"
                  @change="handleMinimizeToTrayChange"
                />
              </div>

              <div class="setting-divider"></div>

              <div class="inline-setting-row" :class="{ 'dimmed-row': !showTrayIcon }">
                <div class="setting-label">
                  <span>{{ $t('settings.behavior.closeToTray') }}</span>
                  <span class="setting-desc">{{ $t('settings.behavior.closeToTrayDesc') }}</span>
                </div>
                <el-switch
                  v-model="closeToTray"
                  :disabled="!showTrayIcon"
                  @change="handleCloseToTrayChange"
                />
              </div>
            </section>
          </div>

          <!-- 底部全宽卡：开屏过场动画工作室 -->
          <section class="studio-block craft-surface mt-section">
            <div class="card-header">
              <div class="card-header-left">
                <div class="card-icon-badge">
                  <el-icon><VideoPlay /></el-icon>
                </div>
                <div class="card-title-group">
                  <h2 class="section-title">{{ $t('settings.behavior.splashStudio') }}</h2>
                  <span class="setting-desc">{{ $t('settings.behavior.showSplashScreenDesc') }}</span>
                </div>
              </div>
              <el-button type="primary" @click="handleShowSplashScreen">
                <el-icon><VideoPlay /></el-icon>
                {{ $t('settings.behavior.showSplashScreenBtn') }}
              </el-button>
            </div>

            <div class="inline-setting-row">
              <div class="setting-label">
                <span>{{ $t('settings.behavior.disableSplashScreen') }}</span>
                <span class="setting-desc">{{ $t('settings.behavior.disableSplashScreenDesc') }}</span>
              </div>
              <el-switch v-model="disableSplashScreen" @change="handleDisableSplashScreenChange" />
            </div>

            <div class="setting-divider"></div>

            <div class="block-header-row">
              <span class="block-label">{{ $t('settings.behavior.splashTheme') }}</span>
              <span class="setting-desc">{{ $t('settings.behavior.splashThemeDesc') }}</span>
            </div>

            <div class="splash-theme-grid">
              <button
                v-for="item in splashThemeOptions"
                :key="item.value"
                type="button"
                class="splash-theme-card"
                :class="{ active: splashTheme === item.value }"
                @click="handleSplashThemeChange(item.value)"
              >
                <div class="splash-preview" :style="{ background: item.gradient }">
                  <span class="splash-glow" :style="{ background: item.glow }"></span>
                  <span class="splash-emblem" :style="{ borderColor: item.accent }">
                    <span class="splash-core" :style="{ background: item.accent }"></span>
                  </span>
                </div>
                <div class="splash-caption">
                  <span>{{ $t(item.labelKey) }}</span>
                  <span v-if="splashTheme === item.value" class="active-indicator"></span>
                </div>
              </button>
            </div>
          </section>
        </div>

        <!-- ==================== Tab 3: 音乐库指挥中心 ==================== -->
        <div v-else-if="activeTab === 'library'" class="tab-panel library-panel">
          <!-- 音乐文件夹管理主卡 -->
          <section class="studio-block craft-surface">
            <div class="card-header wrap-header">
              <div class="card-header-left">
                <div class="card-icon-badge">
                  <el-icon><Folder /></el-icon>
                </div>
                <div class="card-title-group">
                  <div class="title-with-pill">
                    <h2 class="section-title">{{ $t('settings.library.sectionTitle') }}</h2>
                    <span class="card-status-pill" dir="ltr">{{ settingsStore.musicFolders.length }}</span>
                  </div>
                  <span class="setting-desc">{{ $t('settings.behavior.autoScanDesc') }}</span>
                </div>
              </div>

              <div class="folder-actions">
                <el-button @click="handleAddFolder">
                  <el-icon><Plus /></el-icon>
                  {{ $t('settings.library.addFolder') }}
                </el-button>
                <el-button type="primary" :loading="isScanning" :disabled="isScanning" @click="handleScanAll">
                  <el-icon><Refresh /></el-icon>
                  {{ $t('settings.library.scanAll') }}
                </el-button>
              </div>
            </div>

            <!-- 实时扫描进度条 -->
            <transition name="fade">
              <div v-if="isScanning" class="scan-progress-banner">
                <div class="scan-banner-top">
                  <span class="scan-status-text">
                    {{
                      scanProgress.total > 0
                        ? $t('settings.library.scanProgress', {
                            current: scanProgress.current,
                            total: scanProgress.total
                          })
                        : $t('settings.library.scanning')
                    }}
                  </span>
                  <span v-if="scanProgress.fileName" class="scan-file-name truncate" dir="ltr">
                    {{ scanProgress.fileName }}
                  </span>
                </div>
                <div class="scan-progress-track">
                  <div
                    class="scan-progress-fill"
                    :class="{ indeterminate: scanProgress.total === 0 }"
                    :style="scanProgress.total > 0 ? { width: `${scanProgressPercent}%` } : undefined"
                  ></div>
                </div>
              </div>
            </transition>

            <!-- 文件夹网格 -->
            <div
              v-if="settingsStore.musicFolders.length > 0"
              class="folder-grid"
              :class="{ single: settingsStore.musicFolders.length === 1 }"
            >
              <div v-for="folder in settingsStore.musicFolders" :key="folder" class="folder-card">
                <div class="folder-card-badge">
                  <el-icon><FolderOpened /></el-icon>
                </div>
                <div class="folder-meta">
                  <div class="folder-name-row">
                    <span class="folder-name truncate" v-tooltip="folder">{{ getFolderName(folder) }}</span>
                    <span class="folder-count-pill">
                      {{ $t('playlist.songCount', { count: folderSongCounts[folder] ?? 0 }) }}
                    </span>
                  </div>
                  <span class="folder-path truncate" dir="ltr" v-tooltip="folder">{{ folder }}</span>
                </div>
                <div class="folder-card-actions">
                  <el-tooltip :content="$t('settings.library.openFolder')" placement="top">
                    <el-button text @click="handleOpenFolder(folder)">
                      <el-icon><TopRight /></el-icon>
                    </el-button>
                  </el-tooltip>
                  <el-tooltip :content="$t('common.remove')" placement="top">
                    <el-button text type="danger" @click="handleRemoveFolder(folder)">
                      <el-icon><Close /></el-icon>
                    </el-button>
                  </el-tooltip>
                </div>
              </div>
            </div>

            <!-- 空文件夹引导 -->
            <div v-else class="empty-folders">
              <div class="empty-folder-orb">
                <el-icon><FolderOpened /></el-icon>
              </div>
              <p class="empty-folder-text">{{ $t('settings.library.emptyFolders') }}</p>
              <el-button type="primary" @click="handleAddFolder">
                <el-icon><Plus /></el-icon>
                {{ $t('settings.library.addFolder') }}
              </el-button>
            </div>
          </section>
        </div>

        <!-- ==================== Tab 4: 关于 ==================== -->
        <div v-else class="tab-panel about-panel">
          <!-- 顶部全宽品牌英雄卡 -->
          <section class="about-hero-card craft-surface">
            <div class="about-hero-glow" aria-hidden="true"></div>
            <div class="about-hero-main">
              <div class="about-emblem" aria-hidden="true">
                <img
                  :src="appLogoUrl"
                  :alt="$t('settings.about.appName')"
                  class="about-logo-img"
                  draggable="false"
                />
              </div>
              <div class="about-brand-copy">
                <h2 class="app-name gradient-text">{{ $t('settings.about.appName') }}</h2>
                <p class="app-desc">{{ $t('settings.about.description') }}</p>
                <div class="tech-stack">
                  <span class="tech-tag">Electron</span>
                  <span class="tech-tag">Vue 3</span>
                  <span class="tech-tag">TypeScript</span>
                  <span class="tech-tag">Element Plus</span>
                  <span class="tech-tag">SQLite</span>
                </div>
              </div>
            </div>

            <div class="about-hero-actions">
              <el-button type="primary" @click="handleOpenGitHub">
                <el-icon><Link /></el-icon>
                {{ $t('settings.about.visitGitHub') }}
              </el-button>
            </div>
          </section>

          <!-- 底部 2 栏 Bento 信息卡 -->
          <div class="about-bento-grid mt-section">
            <section class="studio-block craft-surface">
              <div class="card-header">
                <div class="card-header-left">
                  <div class="card-icon-badge">
                    <el-icon><InfoFilled /></el-icon>
                  </div>
                  <div class="card-title-group">
                    <h2 class="section-title">{{ $t('settings.about.contactUs') }}</h2>
                    <span class="setting-desc">{{ $t('settings.about.sectionTitle') }}</span>
                  </div>
                </div>
              </div>

              <div class="inline-setting-row">
                <div class="setting-label">
                  <span>{{ $t('settings.about.version') }}</span>
                  <span class="setting-desc">{{ $t('settings.about.versionDesc') }}</span>
                </div>
                <span class="contact-value version-tag" dir="ltr">{{ appVersion }}</span>
              </div>

              <div class="setting-divider"></div>

              <div class="inline-setting-row">
                <div class="setting-label">
                  <span>{{ $t('settings.about.author') }}</span>
                  <span class="setting-desc">{{ $t('settings.about.authorDesc') }}</span>
                </div>
                <span class="contact-value">yeflyleaf</span>
              </div>

              <div class="setting-divider"></div>

              <div class="inline-setting-row">
                <div class="setting-label">
                  <span>{{ $t('settings.about.github') }}</span>
                  <span class="setting-desc">{{ $t('settings.about.githubDesc') }}</span>
                </div>
                <el-button type="primary" link @click="handleOpenGitHub">
                  <el-icon><Link /></el-icon>
                  {{ $t('settings.about.visitGitHub') }}
                </el-button>
              </div>

              <div class="setting-divider"></div>

              <div class="inline-setting-row">
                <div class="setting-label">
                  <span>{{ $t('settings.about.license') }}</span>
                  <span class="setting-desc">{{ $t('settings.about.licenseDesc') }}</span>
                </div>
                <span class="contact-value license-tag" dir="ltr">AGPL-3.0</span>
              </div>
            </section>

            <section class="studio-block craft-surface">
              <div class="card-header">
                <div class="card-header-left">
                  <div class="card-icon-badge">
                    <el-icon><Setting /></el-icon>
                  </div>
                  <div class="card-title-group">
                    <h2 class="section-title">{{ $t('settings.about.other') }}</h2>
                    <span class="setting-desc">{{ $t('settings.about.userDataPathDesc') }}</span>
                  </div>
                </div>
              </div>

              <div class="setting-stack-block">
                <div class="setting-label">
                  <span>{{ $t('settings.about.userDataPath') }}</span>
                  <span class="setting-desc">{{ $t('settings.about.userDataPathDesc') }}</span>
                </div>
                <div class="contact-value user-data-path" dir="ltr">
                  {{ $t('settings.about.userDataPathValue') }}
                </div>
              </div>

              <div class="setting-divider"></div>

              <div class="inline-setting-row wrap-row">
                <div class="setting-label">
                  <span>{{ $t('settings.about.resetSettings') }}</span>
                  <span class="setting-desc">{{ $t('settings.about.resetSettingsDesc') }}</span>
                </div>
                <el-button type="danger" plain @click="handleResetSettings">
                  {{ $t('settings.about.resetSettings') }}
                </el-button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>

    <!-- 首页自定义弹窗 -->
    <HomeCustomizeDialog v-model="showHomeCustomizeDialog" />
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'SettingsView' })

import appLogoUrl from '@/assets/images/app-icon.png'
import HomeCustomizeDialog from '@/components/Base/HomeCustomizeDialog.vue'
import { showConfirm } from '@/hooks/useConfirm'
import { activeColorState, activeCoverPalette, previewStudioColors } from '@/hooks/useDynamicTheme'
import { useIpc } from '@/hooks/useIpc'
import { supportedLocales } from '@/locales'
import { useLibraryStore } from '@/store/library.store'
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import type {
  AccentPalette,
  AmbientStyle,
  DockStyle,
  ListDensity,
  LyricsStageStyle,
  NavLayout,
  SplashTheme,
  SurfaceStyle,
  Theme
} from '@/types/settings'
import {
  computeStudioThemeTokens,
  hexToRgbTuple,
  normalizeHexColor,
  resolveOrbitalContrastPalette,
  STUDIO_PALETTES
} from '@/utils/palettes'
import {
  Bell,
  Brush,
  Close,
  DataLine,
  Document,
  Folder,
  FolderOpened,
  Grid,
  InfoFilled,
  Link,
  MagicStick,
  Monitor,
  Odometer,
  Operation,
  Plus,
  Refresh,
  Setting,
  Switch,
  TopRight,
  VideoPlay
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { computed, onMounted, onUnmounted, ref, watch, type Component } from 'vue'
import { useI18n } from 'vue-i18n'

type SettingsTab = 'appearance' | 'behavior' | 'library' | 'about'
type AppearanceSectionId = 'theme' | 'color' | 'craft' | 'page' | 'visualizer'

const { t } = useI18n()
const settingsStore = useSettingsStore()
const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const { selectFolder, resetAndScanAllFolders } = useIpc()

const activeTab = ref<SettingsTab>('appearance')
const activeAppearanceSection = ref<AppearanceSectionId>('theme')
const scrollAreaRef = ref<HTMLElement | null>(null)
let scrollSpyLockTimer: ReturnType<typeof setTimeout> | null = null
let isProgrammaticScroll = false

const isScanning = ref(false)
const scanProgress = ref({ current: 0, total: 0, fileName: '' })
const showHomeCustomizeDialog = ref(false)
const appVersion = __APP_VERSION__.startsWith('v') ? __APP_VERSION__ : `v${__APP_VERSION__}`

const tabItems: { id: SettingsTab; labelKey: string; icon: Component }[] = [
  { id: 'appearance', labelKey: 'settings.appearance.title', icon: Monitor },
  { id: 'behavior', labelKey: 'settings.behavior.title', icon: Operation },
  { id: 'library', labelKey: 'settings.library.title', icon: Folder },
  { id: 'about', labelKey: 'settings.about.title', icon: InfoFilled }
]

const appearanceSections: { id: AppearanceSectionId; labelKey: string }[] = [
  { id: 'theme', labelKey: 'settings.appearance.theme' },
  { id: 'color', labelKey: 'settings.appearance.colorAtmosphere' },
  { id: 'craft', labelKey: 'settings.appearance.craftLayout' },
  { id: 'page', labelKey: 'settings.appearance.page' },
  { id: 'visualizer', labelKey: 'settings.appearance.visualization' }
]

const studioThemes: { value: Theme; labelKey: string }[] = [
  { value: 'dark', labelKey: 'settings.appearance.themeDark' },
  { value: 'light', labelKey: 'settings.appearance.themeLight' }
]

const sceneThemes: { value: Theme; labelKey: string; previewGradient: string; accentGlow: string; accentHex: string }[] = [
  {
    value: 'interstellar',
    labelKey: 'settings.appearance.themeInterstellar',
    previewGradient: 'linear-gradient(135deg, #020512 0%, #091738 42%, #241958 76%, #040a1d 100%)',
    accentGlow:
      'radial-gradient(circle at 22% 24%, rgba(0, 242, 254, 0.56), transparent 46%), radial-gradient(circle at 78% 76%, rgba(139, 92, 246, 0.42), transparent 52%)',
    accentHex: '#00f2fe'
  },
  {
    value: 'gothic',
    labelKey: 'settings.appearance.themeGothic',
    previewGradient: 'linear-gradient(135deg, #09050a 0%, #240f19 38%, #3c1c18 72%, #130a0d 100%)',
    accentGlow:
      'radial-gradient(circle at 50% 24%, rgba(169, 29, 54, 0.52), transparent 48%), radial-gradient(circle at 24% 82%, rgba(255, 184, 77, 0.48), transparent 46%), radial-gradient(circle at 78% 82%, rgba(223, 180, 100, 0.42), transparent 46%)',
    accentHex: '#dfb464'
  },
  {
    value: 'papercut',
    labelKey: 'settings.appearance.themePapercut',
    previewGradient: 'linear-gradient(135deg, #0e0914 0%, #2a111d 42%, #4a1922 72%, #141a28 100%)',
    accentGlow:
      'radial-gradient(circle at 50% 28%, rgba(255, 232, 168, 0.56), transparent 46%), radial-gradient(circle at 20% 78%, rgba(232, 90, 79, 0.5), transparent 46%), radial-gradient(circle at 82% 78%, rgba(242, 197, 109, 0.42), transparent 48%)',
    accentHex: '#e85a4f'
  },
  {
    value: 'quantum',
    labelKey: 'settings.appearance.themeQuantum',
    previewGradient: 'linear-gradient(135deg, #04020b 0%, #14072b 42%, #2d0c4e 74%, #090318 100%)',
    accentGlow:
      'radial-gradient(circle at 50% 42%, rgba(184, 107, 255, 0.56), transparent 46%), radial-gradient(circle at 20% 78%, rgba(34, 230, 255, 0.44), transparent 48%), radial-gradient(circle at 82% 24%, rgba(240, 56, 168, 0.48), transparent 48%)',
    accentHex: '#b86bff'
  },
  {
    value: 'sugarland',
    labelKey: 'settings.appearance.themeSugarland',
    previewGradient: 'linear-gradient(135deg, #dfd0ff 0%, #f7d4f2 28%, #ffd4eb 54%, #ffebd6 78%, #d4f6f0 100%)',
    accentGlow:
      'radial-gradient(circle at 20% 24%, rgba(239, 60, 134, 0.48), transparent 46%), radial-gradient(circle at 50% 42%, rgba(255, 224, 114, 0.52), transparent 48%), radial-gradient(circle at 82% 76%, rgba(44, 202, 180, 0.46), transparent 48%), radial-gradient(circle at 76% 22%, rgba(159, 114, 248, 0.36), transparent 44%)',
    accentHex: '#ef3c86'
  },
  {
    value: 'wasteland',
    labelKey: 'settings.appearance.themeWasteland',
    previewGradient: 'linear-gradient(135deg, #090609 0%, #2a1312 38%, #6d2c19 72%, #131c1e 100%)',
    accentGlow:
      'radial-gradient(circle at 50% 34%, rgba(255, 122, 61, 0.58), transparent 46%), radial-gradient(circle at 22% 76%, rgba(230, 166, 86, 0.42), transparent 48%), radial-gradient(circle at 80% 76%, rgba(38, 230, 216, 0.44), transparent 48%)',
    accentHex: '#ff7a3d'
  }
]

const allThemeOptions = [...studioThemes, ...sceneThemes.map((s) => ({ value: s.value, labelKey: s.labelKey }))]

const splashThemeOptions: {
  value: SplashTheme
  labelKey: string
  gradient: string
  glow: string
  accent: string
}[] = [
  {
    value: 'cosmic',
    labelKey: 'settings.behavior.splashThemeCosmic',
    gradient: 'linear-gradient(135deg, #06091b 0%, #16204b 60%, #2a1859 100%)',
    glow: 'radial-gradient(circle, rgba(56, 189, 248, 0.48), transparent 70%)',
    accent: '#38bdf8'
  },
  {
    value: 'ethereal',
    labelKey: 'settings.behavior.splashThemeEthereal',
    gradient: 'linear-gradient(135deg, #141625 0%, #242947 55%, #37284a 100%)',
    glow: 'radial-gradient(circle, rgba(167, 139, 250, 0.44), transparent 70%)',
    accent: '#a78bfa'
  },
  {
    value: 'emerald',
    labelKey: 'settings.behavior.splashThemeEmerald',
    gradient: 'linear-gradient(135deg, #041b15 0%, #093d2c 58%, #0c4d49 100%)',
    glow: 'radial-gradient(circle, rgba(16, 185, 129, 0.48), transparent 70%)',
    accent: '#34d399'
  },
  {
    value: 'sanctum',
    labelKey: 'settings.behavior.splashThemeSanctum',
    gradient: 'linear-gradient(135deg, #120d08 0%, #2b1d12 58%, #181f36 100%)',
    glow: 'radial-gradient(circle, rgba(234, 179, 8, 0.46), transparent 70%)',
    accent: '#eab308'
  },
  {
    value: 'silicon',
    labelKey: 'settings.behavior.splashThemeSilicon',
    gradient: 'linear-gradient(135deg, #071019 0%, #0e2236 60%, #10324a 100%)',
    glow: 'radial-gradient(circle, rgba(0, 240, 255, 0.46), transparent 70%)',
    accent: '#00f0ff'
  },
  {
    value: 'chronos',
    labelKey: 'settings.behavior.splashThemeChronos',
    gradient: 'linear-gradient(135deg, #140b24 0%, #2e1545 55%, #4a2318 100%)',
    glow: 'radial-gradient(circle, rgba(244, 114, 182, 0.44), transparent 70%)',
    accent: '#f472b6'
  }
]

const customPredefineColors = [
  '#8b5cf6',
  '#ec4899',
  '#38bdf8',
  '#10b981',
  '#f59e0b',
  '#f43f5e',
  '#818cf8',
  '#eab308',
  '#06b6d4',
  '#c084fc'
]

const ambientStyleOptions: { value: AmbientStyle; labelKey: string }[] = [
  { value: 'aurora', labelKey: 'settings.appearance.ambientStyleAurora' },
  { value: 'mesh', labelKey: 'settings.appearance.ambientStyleMesh' },
  { value: 'pulse', labelKey: 'settings.appearance.ambientStylePulse' },
  { value: 'spotlight', labelKey: 'settings.appearance.ambientStyleSpotlight' }
]

const surfaceOptions: { value: SurfaceStyle; labelKey: string }[] = [
  { value: 'glass', labelKey: 'settings.appearance.surfaceGlass' },
  { value: 'silk', labelKey: 'settings.appearance.surfaceSilk' },
  { value: 'minimal', labelKey: 'settings.appearance.surfaceMinimal' }
]

const stageOptions: { value: LyricsStageStyle; labelKey: string }[] = [
  { value: 'vinyl', labelKey: 'lyrics.stageVinyl' },
  { value: 'halo', labelKey: 'lyrics.stageHalo' },
  { value: 'poster', labelKey: 'lyrics.stagePoster' },
  { value: 'minimal', labelKey: 'lyrics.stageMinimal' }
]

const densityOptions: { value: ListDensity; labelKey: string }[] = [
  { value: 'compact', labelKey: 'settings.appearance.densityCompact' },
  { value: 'comfortable', labelKey: 'settings.appearance.densityComfortable' },
  { value: 'spacious', labelKey: 'settings.appearance.densitySpacious' }
]

const visualizerStyleOptions = [
  { value: 'bars', labelKey: 'settings.appearance.styleBars' },
  { value: 'wave', labelKey: 'settings.appearance.styleWave' },
  { value: 'spectrum', labelKey: 'settings.appearance.styleSpectrum' },
  { value: 'mirror', labelKey: 'settings.appearance.styleMirror' },
  { value: 'mountain', labelKey: 'settings.appearance.styleMountain' },
  { value: 'orbit', labelKey: 'settings.appearance.styleOrbit' }
]

// 外观与个性化状态
const theme = ref<Theme>('dark')
const quickSwitchThemes = ref<[Theme, Theme]>(['dark', 'light'])
const accentPalette = ref<AccentPalette>('aurora')
const lastFixedPalette = ref<Exclude<AccentPalette, 'cover'>>('aurora')
const customPrimaryColor = ref('#8b5cf6')
const customAccentColor = ref('#ec4899')
const dynamicCoverAccent = ref(true)
const ambientBackground = ref(true)
const ambientStyle = ref<AmbientStyle>('aurora')
const ambientIntensity = ref(0.75)
const surfaceStyle = ref<SurfaceStyle>('glass')
const dockStyle = ref<DockStyle>('orbital')
const navLayout = ref<NavLayout>('arc')
const lyricsStageStyle = ref<LyricsStageStyle>('vinyl')
const listDensity = ref<ListDensity>('comfortable')
const cardHoverTilt = ref(true)

const language = ref('zh-CN')
const fontSize = ref(14)
const localMusicHeaders = ref<string[]>([])
const visualizerEnabled = ref(true)
const visualizationStyle = ref('bars')
const visualizationFrameRate = ref(60)

// 行为设置
const rememberPlaybackStatus = ref(true)
const gaplessPlayback = ref(false)
const autoScan = ref(true)
const disableSplashScreen = ref(false)
const splashTheme = ref<SplashTheme>('cosmic')

// 系统托盘设置
const showTrayIcon = ref(true)
const minimizeToTray = ref(false)
const closeToTray = ref(false)

const currentThemeLabelKey = computed(() => {
  return allThemeOptions.find((o) => o.value === theme.value)?.labelKey ?? 'settings.appearance.themeDark'
})

const activeTabSubtitle = computed(() => {
  switch (activeTab.value) {
    case 'behavior':
      return t('settings.behavior.sectionTitle')
    case 'library':
      return t('settings.library.sectionTitle')
    case 'about':
      return t('settings.about.description')
    default:
      return t('settings.appearance.themeDesc')
  }
})

const isSceneThemeActive = computed(() => theme.value !== 'dark' && theme.value !== 'light')
const isLightStudio = computed(() => theme.value === 'light')
const isCoverFollowEnabled = computed(() => dynamicCoverAccent.value || accentPalette.value === 'cover')

const darkStudioPreviewStyle = computed(() => {
  const tokens = computeStudioThemeTokens(
    activeColorState.value.primaryHex,
    activeColorState.value.accentHex,
    false,
    activeColorState.value.atmosphereHex
  )
  return {
    background: `radial-gradient(circle at 22% 20%, rgba(${tokens.primaryRgb}, 0.36), ${tokens.bgPrimaryHex} 72%)`,
    borderColor: tokens.borderColor
  }
})

const lightStudioPreviewStyle = computed(() => {
  const tokens = computeStudioThemeTokens(
    activeColorState.value.primaryHex,
    activeColorState.value.accentHex,
    true,
    activeColorState.value.atmosphereHex
  )
  return {
    background: `radial-gradient(circle at 22% 20%, rgba(${tokens.primaryRgb}, 0.24), ${tokens.bgPrimaryHex} 74%)`,
    borderColor: tokens.borderColor
  }
})

const displayPaletteOptions = computed(() => {
  const light = isLightStudio.value
  return STUDIO_PALETTES.map((item) => {
    const pair = light ? item.light : item.dark
    const tokens = computeStudioThemeTokens(pair.primary, pair.accent, light)
    return {
      value: item.value,
      labelKey: item.labelKey,
      primary: pair.primary,
      accent: pair.accent,
      bgPrimaryHex: tokens.bgPrimaryHex,
      bgSecondaryHex: tokens.bgSecondaryHex,
      borderColor: tokens.borderColor
    }
  })
})

const customThemePreviewTokens = computed(() => {
  return computeStudioThemeTokens(customPrimaryColor.value, customAccentColor.value, isLightStudio.value)
})

const currentCoverUrl = computed(() => {
  const path = playerStore.currentSong?.cover_path
  return path && path.length > 5 ? `local-image://${path.replace(/\\/g, '/')}` : ''
})

const orbitalPreviewVars = computed(() => {
  const p = resolveOrbitalContrastPalette(
    theme.value,
    activeColorState.value.primaryHex,
    activeColorState.value.accentHex,
    activeColorState.value.atmosphereHex
  )
  return {
    '--sil-orbital-primary': p.primaryHex,
    '--sil-orbital-accent': p.accentHex,
    '--sil-orbital-primary-rgb': p.primaryRgb,
    '--sil-orbital-accent-rgb': p.accentRgb,
    '--sil-orbital-shell': p.shellBg,
    '--sil-orbital-platter': p.platterBg,
    '--sil-orbital-border': p.shellBorder,
    '--sil-orbital-shadow': p.haloShadow
  }
})

const colorSourceLabel = computed(() => {
  switch (activeColorState.value.source) {
    case 'scene':
      return t('settings.appearance.colorSourceScene')
    case 'cover':
      return t('settings.appearance.colorSourceCover')
    case 'custom':
      return t('settings.appearance.colorSourceCustom')
    default:
      return t('settings.appearance.colorSourcePreset')
  }
})

const previewAuraStyle = computed(() => {
  const [pr, pg, pb] = hexToRgbTuple(activeColorState.value.primaryHex)
  const [ar, ag, ab] = hexToRgbTuple(activeColorState.value.accentHex)
  const strength = !ambientBackground.value && !isSceneThemeActive.value ? 0.14 : ambientIntensity.value
  const alpha1 = (0.18 + strength * 0.42).toFixed(2)
  const alpha2 = (0.14 + strength * 0.36).toFixed(2)

  if (ambientStyle.value === 'pulse') {
    return {
      background: `radial-gradient(circle at 50% 50%, rgba(${pr}, ${pg}, ${pb}, ${alpha1}) 0%, rgba(${ar}, ${ag}, ${ab}, ${alpha2}) 48%, transparent 78%)`
    }
  }
  if (ambientStyle.value === 'spotlight') {
    return {
      background: `radial-gradient(ellipse at 12% 10%, rgba(${pr}, ${pg}, ${pb}, ${alpha1}) 0%, transparent 58%), radial-gradient(ellipse at 88% 90%, rgba(${ar}, ${ag}, ${ab}, ${alpha2}) 0%, transparent 60%)`
    }
  }
  if (ambientStyle.value === 'mesh') {
    return {
      background: `radial-gradient(circle at 20% 25%, rgba(${pr}, ${pg}, ${pb}, ${alpha1}) 0%, transparent 54%), radial-gradient(circle at 80% 75%, rgba(${ar}, ${ag}, ${ab}, ${alpha2}) 0%, transparent 54%), radial-gradient(circle at 75% 20%, rgba(${pr}, ${pg}, ${pb}, 0.22) 0%, transparent 48%)`
    }
  }
  return {
    background: `linear-gradient(125deg, rgba(${pr}, ${pg}, ${pb}, ${alpha1}) 0%, rgba(${ar}, ${ag}, ${ab}, ${alpha2}) 56%, rgba(${pr}, ${pg}, ${pb}, 0.14) 100%)`
  }
})

const scanProgressPercent = computed(() => {
  if (scanProgress.value.total <= 0) return 0
  return Math.min(100, Math.round((scanProgress.value.current / scanProgress.value.total) * 100))
})

const normalizeFolderPrefix = (folder: string): string => {
  const normalized = folder.replace(/\\/g, '/').toLowerCase()
  return normalized.endsWith('/') ? normalized : `${normalized}/`
}

const folderSongCounts = computed<Record<string, number>>(() => {
  const counts: Record<string, number> = {}
  const entries = settingsStore.musicFolders.map((folder) => ({
    folder,
    prefix: normalizeFolderPrefix(folder)
  }))

  for (const entry of entries) {
    counts[entry.folder] = 0
  }

  for (const song of libraryStore.allMusic) {
    const normalizedPath = song.file_path.replace(/\\/g, '/').toLowerCase()
    for (const entry of entries) {
      if (normalizedPath.startsWith(entry.prefix)) {
        counts[entry.folder] += 1
      }
    }
  }

  return counts
})

const getFolderName = (folder: string): string => {
  const trimmed = folder.replace(/[\\/]+$/, '')
  if (!trimmed) return folder
  const parts = trimmed.split(/[\\/]/)
  return parts[parts.length - 1] || folder
}

const switchTab = (tab: SettingsTab) => {
  activeTab.value = tab
  if (tab === 'appearance') {
    activeAppearanceSection.value = 'theme'
  }
  if (scrollAreaRef.value) {
    scrollAreaRef.value.scrollTop = 0
  }
}

const scrollToAppearanceSection = (sectionId: AppearanceSectionId) => {
  activeAppearanceSection.value = sectionId
  const container = scrollAreaRef.value
  if (!container) return
  const target = container.querySelector<HTMLElement>(`[data-section="${sectionId}"]`)
  if (!target) return

  isProgrammaticScroll = true
  if (scrollSpyLockTimer) {
    clearTimeout(scrollSpyLockTimer)
  }
  scrollSpyLockTimer = setTimeout(() => {
    isProgrammaticScroll = false
  }, 480)

  const offsetTop = target.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop
  container.scrollTo({ top: Math.max(0, offsetTop - 2), behavior: 'smooth' })
}

const handleScrollAreaScroll = () => {
  if (activeTab.value !== 'appearance' || isProgrammaticScroll) return
  const container = scrollAreaRef.value
  if (!container) return

  const containerTop = container.getBoundingClientRect().top
  const sectionElements = Array.from(
    container.querySelectorAll<HTMLElement>('[data-section]')
  )
  if (sectionElements.length === 0) return

  // Keep right-side card highlighted if currently selected and at the same vertical offset
  const currentEl = sectionElements.find(
    (el) => el.dataset.section === activeAppearanceSection.value
  )
  const currentTop = currentEl ? currentEl.getBoundingClientRect().top - containerTop : null

  let candidate: HTMLElement = sectionElements[0]
  for (const el of sectionElements) {
    const relTop = el.getBoundingClientRect().top - containerTop
    if (relTop <= 96) {
      candidate = el
    }
  }

  const candidateId = candidate.dataset.section as AppearanceSectionId | undefined
  if (!candidateId) return

  const candidateTop = candidate.getBoundingClientRect().top - containerTop
  if (currentTop !== null && Math.abs(currentTop - candidateTop) < 24) {
    return
  }

  activeAppearanceSection.value = candidateId
}

const syncLocalStateFromStore = () => {
  theme.value = settingsStore.theme
  quickSwitchThemes.value = [...settingsStore.quickSwitchThemes]
  accentPalette.value = settingsStore.accentPalette
  if (settingsStore.accentPalette !== 'cover') {
    lastFixedPalette.value = settingsStore.accentPalette
  }
  customPrimaryColor.value = settingsStore.customPrimaryColor
  customAccentColor.value = settingsStore.customAccentColor
  dynamicCoverAccent.value = settingsStore.dynamicCoverAccent
  ambientBackground.value = settingsStore.ambientBackground
  ambientStyle.value = settingsStore.ambientStyle
  ambientIntensity.value = settingsStore.ambientIntensity
  surfaceStyle.value = settingsStore.surfaceStyle
  dockStyle.value = settingsStore.dockStyle
  navLayout.value = settingsStore.navLayout
  lyricsStageStyle.value = settingsStore.lyricsStageStyle
  listDensity.value = settingsStore.listDensity
  cardHoverTilt.value = settingsStore.cardHoverTilt

  language.value = settingsStore.language
  fontSize.value = settingsStore.fontSize
  localMusicHeaders.value = [...settingsStore.localMusicHeaders]
  visualizerEnabled.value = settingsStore.visualizerEnabled
  visualizationStyle.value = settingsStore.visualizationStyle
  visualizationFrameRate.value = settingsStore.visualizationFrameRate

  rememberPlaybackStatus.value = settingsStore.rememberPlaybackStatus
  gaplessPlayback.value = settingsStore.gaplessPlayback
  autoScan.value = settingsStore.autoScan
  disableSplashScreen.value = settingsStore.disableSplashScreen
  splashTheme.value = settingsStore.splashTheme

  showTrayIcon.value = settingsStore.showTrayIcon
  minimizeToTray.value = settingsStore.minimizeToTray
  closeToTray.value = settingsStore.closeToTray
}

const handleScanProgress = (rawPayload: unknown) => {
  const payload = rawPayload as { current?: number; total?: number; file?: string } | null
  if (!payload || typeof payload !== 'object') return
  const rawFile = typeof payload.file === 'string' ? payload.file : ''
  const fileName = rawFile ? rawFile.split(/[\\/]/).pop() || rawFile : ''
  scanProgress.value = {
    current: Number(payload.current ?? 0),
    total: Number(payload.total ?? 0),
    fileName
  }
}

onMounted(() => {
  syncLocalStateFromStore()
  window.electron?.on('scan:progress', handleScanProgress)
})

onUnmounted(() => {
  if (scrollSpyLockTimer) {
    clearTimeout(scrollSpyLockTimer)
    scrollSpyLockTimer = null
  }
  window.electron?.removeAllListeners('scan:progress')
})

watch(
  () =>
    [
      settingsStore.theme,
      settingsStore.quickSwitchThemes[0],
      settingsStore.quickSwitchThemes[1],
      settingsStore.accentPalette,
      settingsStore.customPrimaryColor,
      settingsStore.customAccentColor,
      settingsStore.dynamicCoverAccent,
      settingsStore.ambientBackground,
      settingsStore.ambientStyle,
      settingsStore.ambientIntensity,
      settingsStore.surfaceStyle,
      settingsStore.dockStyle,
      settingsStore.navLayout,
      settingsStore.lyricsStageStyle,
      settingsStore.listDensity,
      settingsStore.cardHoverTilt,
      settingsStore.language,
      settingsStore.fontSize,
      settingsStore.localMusicHeaders.join(','),
      settingsStore.visualizerEnabled,
      settingsStore.visualizationStyle,
      settingsStore.visualizationFrameRate,
      settingsStore.rememberPlaybackStatus,
      settingsStore.gaplessPlayback,
      settingsStore.autoScan,
      settingsStore.disableSplashScreen,
      settingsStore.splashTheme,
      settingsStore.showTrayIcon,
      settingsStore.minimizeToTray,
      settingsStore.closeToTray
    ] as const,
  () => {
    syncLocalStateFromStore()
  }
)

// --- 外观与工坊处理 ---
const handleThemeChange = async (value: Theme) => {
  theme.value = value
  await settingsStore.setTheme(value)
}

const handleQuickSwitchThemesChange = async () => {
  await settingsStore.setQuickSwitchThemes([...quickSwitchThemes.value])
}

const handleSwapQuickSwitchThemes = async () => {
  quickSwitchThemes.value = [quickSwitchThemes.value[1], quickSwitchThemes.value[0]]
  await settingsStore.setQuickSwitchThemes([...quickSwitchThemes.value])
}

const getTargetStudioTheme = (): Theme => (theme.value === 'sugarland' ? 'light' : 'dark')

const handleToggleCoverMode = async (enabled: boolean) => {
  if (enabled) {
    if (accentPalette.value !== 'cover') {
      lastFixedPalette.value = accentPalette.value
    }
    const wasScene = isSceneThemeActive.value
    const nextTheme = wasScene ? getTargetStudioTheme() : theme.value
    dynamicCoverAccent.value = true
    accentPalette.value = 'cover'
    if (wasScene) {
      theme.value = nextTheme
    }
    await settingsStore.saveSettings({
      dynamicCoverAccent: true,
      accentPalette: 'cover',
      ...(wasScene ? { theme: nextTheme } : {})
    })
    if (wasScene) {
      ElMessage.success(t('settings.appearance.coverModeActivatedStudio'))
    }
    return
  }

  const fallback = lastFixedPalette.value
  dynamicCoverAccent.value = false
  accentPalette.value = fallback
  await settingsStore.saveSettings({
    dynamicCoverAccent: false,
    accentPalette: fallback
  })
}

const handlePaletteChange = async (value: Exclude<AccentPalette, 'cover'>) => {
  lastFixedPalette.value = value
  accentPalette.value = value
  dynamicCoverAccent.value = false
  const wasScene = isSceneThemeActive.value
  const nextTheme = wasScene ? getTargetStudioTheme() : theme.value
  if (wasScene) {
    theme.value = nextTheme
  }
  await settingsStore.saveSettings({
    accentPalette: value,
    dynamicCoverAccent: false,
    ...(wasScene ? { theme: nextTheme } : {})
  })
  if (wasScene) {
    ElMessage.success(t('settings.appearance.paletteAppliedStudio'))
  }
}

const handleCustomPrimaryPreview = (val: string | null) => {
  const hex = normalizeHexColor(val, customPrimaryColor.value)
  customPrimaryColor.value = hex
  if (!isSceneThemeActive.value) {
    previewStudioColors(hex, customAccentColor.value, isLightStudio.value)
  }
}

const handleCustomPrimaryCommit = async (val: string | null) => {
  const hex = normalizeHexColor(val, customPrimaryColor.value)
  customPrimaryColor.value = hex
  lastFixedPalette.value = 'custom'
  accentPalette.value = 'custom'
  dynamicCoverAccent.value = false
  const wasScene = isSceneThemeActive.value
  const nextTheme = wasScene ? getTargetStudioTheme() : theme.value
  if (wasScene) {
    theme.value = nextTheme
  }
  await settingsStore.saveSettings({
    accentPalette: 'custom',
    customPrimaryColor: hex,
    dynamicCoverAccent: false,
    ...(wasScene ? { theme: nextTheme } : {})
  })
  if (wasScene) {
    ElMessage.success(t('settings.appearance.paletteAppliedStudio'))
  }
}

const handleCustomAccentPreview = (val: string | null) => {
  const hex = normalizeHexColor(val, customAccentColor.value)
  customAccentColor.value = hex
  if (!isSceneThemeActive.value) {
    previewStudioColors(customPrimaryColor.value, hex, isLightStudio.value)
  }
}

const handleCustomAccentCommit = async (val: string | null) => {
  const hex = normalizeHexColor(val, customAccentColor.value)
  customAccentColor.value = hex
  lastFixedPalette.value = 'custom'
  accentPalette.value = 'custom'
  dynamicCoverAccent.value = false
  const wasScene = isSceneThemeActive.value
  const nextTheme = wasScene ? getTargetStudioTheme() : theme.value
  if (wasScene) {
    theme.value = nextTheme
  }
  await settingsStore.saveSettings({
    accentPalette: 'custom',
    customAccentColor: hex,
    dynamicCoverAccent: false,
    ...(wasScene ? { theme: nextTheme } : {})
  })
  if (wasScene) {
    ElMessage.success(t('settings.appearance.paletteAppliedStudio'))
  }
}

const handleSwapCustomColors = async () => {
  const nextPrimary = customAccentColor.value
  const nextAccent = customPrimaryColor.value
  customPrimaryColor.value = nextPrimary
  customAccentColor.value = nextAccent
  lastFixedPalette.value = 'custom'
  accentPalette.value = 'custom'
  dynamicCoverAccent.value = false
  const wasScene = isSceneThemeActive.value
  const nextTheme = wasScene ? getTargetStudioTheme() : theme.value
  if (wasScene) {
    theme.value = nextTheme
  }
  await settingsStore.saveSettings({
    accentPalette: 'custom',
    customPrimaryColor: nextPrimary,
    customAccentColor: nextAccent,
    dynamicCoverAccent: false,
    ...(wasScene ? { theme: nextTheme } : {})
  })
  if (wasScene) {
    ElMessage.success(t('settings.appearance.paletteAppliedStudio'))
  }
}

const handleAmbientBackgroundChange = async (value: boolean) => {
  ambientBackground.value = value
  await settingsStore.saveSettings({ ambientBackground: value })
}

const handleAmbientStyleChange = async (value: AmbientStyle) => {
  ambientStyle.value = value
  await settingsStore.saveSettings({ ambientStyle: value })
}

const handleAmbientIntensityPreview = (value: number) => {
  ambientIntensity.value = value
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--ambient-intensity', String(value))
  }
}

const handleAmbientIntensityChange = async (value: number) => {
  ambientIntensity.value = value
  await settingsStore.saveSettings({ ambientIntensity: value })
}

const handleSurfaceStyleChange = async (value: SurfaceStyle) => {
  surfaceStyle.value = value
  await settingsStore.saveSettings({ surfaceStyle: value })
}

const handleNavLayoutChange = async (value: NavLayout) => {
  navLayout.value = value
  await settingsStore.saveSettings({ navLayout: value })
}

const handleDockStyleChange = async (value: DockStyle) => {
  dockStyle.value = value
  await settingsStore.saveSettings({ dockStyle: value })
}

const handleStageStyleChange = async (value: LyricsStageStyle) => {
  lyricsStageStyle.value = value
  await settingsStore.saveSettings({ lyricsStageStyle: value })
}

const handleDensityChange = async (value: ListDensity) => {
  listDensity.value = value
  await settingsStore.saveSettings({ listDensity: value })
}

const handleCardHoverTiltChange = async (value: boolean) => {
  await settingsStore.saveSettings({ cardHoverTilt: value })
}

const handleLanguageChange = async (value: string) => {
  await settingsStore.setLanguage(value)
}

const handleFontSizeChange = async (value: number) => {
  await settingsStore.saveSettings({ fontSize: value })
}

const handleHeadersChange = async (value: string[]) => {
  await settingsStore.saveSettings({ localMusicHeaders: value })
}

const handleVisualizerEnabledChange = async (value: boolean) => {
  await settingsStore.saveSettings({ visualizerEnabled: value })
}

const handleVisualizerStyleChange = async (value: string) => {
  visualizationStyle.value = value
  await settingsStore.saveSettings({ visualizationStyle: value })
}

const handleVisualizerFrameRateChange = async (value: number) => {
  await settingsStore.saveSettings({ visualizationFrameRate: value })
}

// --- 行为设置处理 ---
const handleRememberPlaybackStatusChange = async (value: boolean) => {
  await settingsStore.saveSettings({ rememberPlaybackStatus: value })
}

const handleGaplessPlaybackChange = async (value: boolean) => {
  await settingsStore.saveSettings({ gaplessPlayback: value })
}

const handleAutoScanChange = async (value: boolean) => {
  await settingsStore.saveSettings({ autoScan: value })
}

const handleDisableSplashScreenChange = async (value: boolean) => {
  await settingsStore.saveSettings({ disableSplashScreen: value })
}

const handleShowSplashScreen = () => {
  window.dispatchEvent(new CustomEvent('show-splash-screen'))
}

const handleSplashThemeChange = async (value: SplashTheme) => {
  splashTheme.value = value
  await settingsStore.saveSettings({ splashTheme: value })
}

// --- 系统托盘设置处理 ---
const handleShowTrayIconChange = async (value: boolean) => {
  await settingsStore.saveSettings({ showTrayIcon: value })
  if (!value) {
    minimizeToTray.value = false
    closeToTray.value = false
    await settingsStore.saveSettings({ minimizeToTray: false, closeToTray: false })
  }
}

const handleMinimizeToTrayChange = async (value: boolean) => {
  await settingsStore.saveSettings({ minimizeToTray: value })
}

const handleCloseToTrayChange = async (value: boolean) => {
  await settingsStore.saveSettings({ closeToTray: value })
}

// --- 音乐库设置处理 ---
const handleAddFolder = async () => {
  const folder = await selectFolder()
  if (!folder) return

  await settingsStore.addMusicFolder(folder)
  ElMessage.success(t('settings.library.folderAdded'))
}

const handleOpenFolder = async (folder: string) => {
  try {
    await window.electron?.dialog?.openFile(folder)
  } catch (error) {
    console.error('[Settings] Failed to open folder:', error)
  }
}

const handleRemoveFolder = async (folder: string) => {
  const confirmed = await showConfirm({
    message: t('settings.library.confirmRemoveFolder', { folder }),
    type: 'warning'
  })
  if (!confirmed) return

  await settingsStore.removeMusicFolder(folder)
  ElMessage.success(t('settings.library.folderRemoved'))
}

const handleScanAll = async () => {
  if (settingsStore.musicFolders.length === 0) {
    ElMessage.warning(t('settings.library.addFolderFirst'))
    return
  }

  isScanning.value = true
  scanProgress.value = { current: 0, total: 0, fileName: '' }
  ElMessage.info(t('settings.library.scanning'))

  try {
    const result = await resetAndScanAllFolders()
    if (result) {
      ElMessage.success(t('settings.library.scanComplete', { count: result.added }))
    }
    await libraryStore.refreshMusic()
  } catch {
    ElMessage.error(t('settings.library.scanFailed'))
  } finally {
    isScanning.value = false
  }
}

// --- 其他 ---
const handleOpenGitHub = () => {
  window.open('https://github.com/yeflyleaf/Guli_MusicAttendant', '_blank')
}

const handleResetSettings = async () => {
  const confirmed = await showConfirm({ message: t('settings.about.confirmReset'), type: 'warning' })
  if (!confirmed) return

  await settingsStore.resetSettings()
  syncLocalStateFromStore()
  await libraryStore.refreshMusic()

  ElMessage.success(t('settings.about.resetSuccess'))
}
</script>

<style lang="scss" scoped>
.settings-view {
  width: 100%;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
  container-type: inline-size;
  container-name: settings-shell;

  &.is-rtl {
    direction: rtl;
  }
}

// ==================== 聚光灯页头 & 顶部胶囊导航 ====================
.settings-spotlight {
  position: relative;
  flex-shrink: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 22px;
  border-radius: var(--surface-radius-lg);
  overflow: hidden;

  .header-ambient {
    position: absolute;
    left: -30px;
    top: -40px;
    width: 240px;
    height: 170px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(var(--primary-color-rgb), 0.24) 0%, transparent 72%);
    pointer-events: none;
  }
}

.spotlight-left {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.header-badge {
  width: 48px;
  height: 48px;
  border-radius: 16px;
  background: rgba(var(--primary-color-rgb), 0.16);
  border: 1px solid rgba(var(--primary-color-rgb), 0.24);
  color: $primary-color;
  font-size: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.spotlight-titles {
  min-width: 0;

  .title-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-bottom: 3px;
  }

  .page-title {
    font-size: $font-size-xl;
    font-weight: $font-weight-bold;
    line-height: 1.15;
  }

  .page-subtitle {
    font-size: $font-size-xs;
    color: $text-muted;
  }
}

.live-theme-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 9999px;
  background: rgba(var(--bg-secondary-rgb), 0.56);
  border: 1px solid var(--surface-border);
  font-size: 11px;
  font-weight: $font-weight-medium;
  color: $text-secondary;

  .chip-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    box-shadow: 0 0 8px rgba(var(--primary-color-rgb), 0.65);
  }
}

.settings-nav-pills {
  position: relative;
  z-index: 1;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 9999px;
  background: rgba(var(--bg-secondary-rgb), 0.48);
  border: 1px solid var(--surface-border);
  max-width: 100%;
}

.settings-nav-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 15px;
  border: 1px solid transparent;
  border-radius: 9999px;
  background: transparent;
  color: $text-secondary;
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;

  .nav-pill-icon {
    font-size: 15px;
  }

  &:hover {
    color: $text-primary;
    background: var(--bg-hover);
  }

  &.active {
    color: $primary-color;
    font-weight: $font-weight-semibold;
    background: rgba(var(--primary-color-rgb), 0.18);
    border-color: rgba(var(--primary-color-rgb), 0.36);
    box-shadow: 0 4px 14px -4px rgba(var(--primary-color-rgb), 0.42);
  }
}

// ==================== 外观快速跳转条 ====================
.section-jump-bar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  overflow-x: auto;
  padding: 2px 0;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.jump-pill {
  flex-shrink: 0;
  height: 30px;
  padding: 0 14px;
  border-radius: 9999px;
  border: 1px solid var(--surface-border);
  background: rgba(var(--bg-secondary-rgb), 0.4);
  color: $text-secondary;
  font-size: 12px;
  font-weight: $font-weight-medium;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.18s ease;

  &:hover {
    color: $text-primary;
    border-color: var(--border-color-active);
    background: var(--bg-hover);
  }

  &.active {
    color: $primary-color;
    font-weight: $font-weight-semibold;
    background: rgba(var(--primary-color-rgb), 0.16);
    border-color: rgba(var(--primary-color-rgb), 0.42);
  }
}

// ==================== 全屏滚动画布 ====================
.settings-scroll-area {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding-inline-end: 6px;
}

.settings-canvas {
  width: 100%;
  padding-bottom: 40px;
}

.settings-view.dock-orbital .settings-canvas {
  padding-bottom: 156px;
}

.tab-panel {
  width: 100%;
}

.mt-section {
  margin-top: 20px;
}

// ==================== Bento 栅格与容器查询 ====================
.appearance-top-grid,
.appearance-bottom-grid,
.behavior-top-grid,
.about-bento-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

.craft-visuals-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

.craft-controls-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

.folder-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

.splash-theme-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.visualizer-style-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  gap: 10px;
}

@container settings-shell (min-width: 520px) {
  .visualizer-style-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@container settings-shell (min-width: 660px) {
  .splash-theme-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@container settings-shell (min-width: 740px) {
  .craft-controls-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container settings-shell (min-width: 960px) {
  .craft-visuals-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container settings-shell (min-width: 980px) {
  .behavior-top-grid,
  .about-bento-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: stretch;
  }
}

@container settings-shell (min-width: 1060px) {
  .folder-grid:not(.single) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container settings-shell (min-width: 1080px) {
  .appearance-bottom-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: stretch;
  }
}

@container settings-shell (min-width: 1180px) {
  .appearance-top-grid {
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
    align-items: stretch;
  }

  .craft-controls-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .splash-theme-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

// ==================== 卡片骨架与标题栏 ====================
.studio-block {
  padding: 20px 22px;
  border-radius: var(--surface-radius-lg);
  min-width: 0;
}

.theme-studio-card {
  display: flex;
  flex-direction: column;
}

.theme-card-footer {
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid var(--border-color-light);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;

  &.wrap-header {
    flex-wrap: wrap;
  }
}

.card-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.card-icon-badge {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: rgba(var(--primary-color-rgb), 0.14);
  border: 1px solid rgba(var(--primary-color-rgb), 0.24);
  color: $primary-color;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-title-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;

  .setting-desc {
    font-size: $font-size-xs;
    color: $text-muted;
  }
}

.title-with-pill {
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title {
  font-size: $font-size-md;
  font-weight: $font-weight-bold;
  color: $text-primary;
  line-height: 1.25;
}

.card-status-pill {
  flex-shrink: 0;
  padding: 4px 11px;
  border-radius: 9999px;
  background: rgba(var(--primary-color-rgb), 0.14);
  border: 1px solid rgba(var(--primary-color-rgb), 0.28);
  color: $primary-color;
  font-size: 11px;
  font-weight: $font-weight-semibold;
  white-space: nowrap;
}

.block-label {
  display: block;
  font-size: $font-size-sm;
  font-weight: $font-weight-semibold;
  color: $text-primary;
  margin-bottom: 10px;
}

.block-header-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 12px;
  margin-bottom: 10px;

  .block-label {
    margin-bottom: 0;
  }

  .setting-desc {
    font-size: $font-size-xs;
    color: $text-muted;
  }
}

// ==================== 1. 主题预览卡片 ====================
.studio-theme-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.studio-theme-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border-radius: 18px;
  border: 1.5px solid var(--surface-border);
  background: rgba(var(--bg-secondary-rgb), 0.32);
  cursor: pointer;
  text-align: left;
  transition: all 0.22s ease;

  &:hover {
    border-color: var(--border-color-active);
    transform: translateY(-2px);
  }

  &.active {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px rgba(var(--primary-color-rgb), 0.25);
  }

  .mini-window {
    position: relative;
    height: 84px;
    border-radius: 12px;
    padding: 9px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
  }

  &.preview-dark .mini-window {
    background: radial-gradient(circle at 20% 20%, rgba(var(--primary-color-rgb), 0.34), #0d0f1a 72%);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  &.preview-light .mini-window {
    background: radial-gradient(circle at 20% 20%, rgba(var(--primary-color-rgb), 0.2), #f4f7fc 75%);
    border: 1px solid rgba(15, 23, 42, 0.1);
  }

  .mini-topbar {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .mini-pill {
      width: 48px;
      height: 6px;
      border-radius: 999px;
      background: rgba(148, 163, 184, 0.45);
    }

    .mini-dots {
      display: flex;
      gap: 3px;

      i {
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: rgba(148, 163, 184, 0.45);
      }
    }
  }

  .mini-body {
    display: flex;
    align-items: center;
    gap: 8px;

    .mini-card {
      width: 26px;
      height: 26px;
      border-radius: 7px;
      background: $gradient-primary;
    }

    .mini-lines {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;

      span {
        height: 5px;
        border-radius: 999px;
        background: rgba(148, 163, 184, 0.35);

        &:last-child {
          width: 60%;
        }
      }
    }
  }

  .mini-dock {
    width: 68%;
    height: 7px;
    margin: 0 auto;
    border-radius: 999px;
    background: rgba(var(--primary-color-rgb), 0.45);
  }

  .card-caption {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: $font-size-sm;
    font-weight: $font-weight-medium;
    color: $text-primary;
  }
}

.scene-theme-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

@container settings-shell (min-width: 540px) {
  .scene-theme-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.scene-theme-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px;
  border-radius: 16px;
  border: 1.5px solid var(--surface-border);
  background: rgba(var(--bg-secondary-rgb), 0.3);
  cursor: pointer;
  transition: all 0.22s ease;
  min-width: 0;

  &:hover {
    border-color: var(--border-color-active);
    transform: translateY(-2px);
  }

  &.active {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px rgba(var(--primary-color-rgb), 0.25);
  }

  .scene-preview {
    position: relative;
    height: 66px;
    border-radius: 11px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .scene-glow {
    position: absolute;
    inset: 0;
  }

  .scene-disc {
    position: relative;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    border: 2px solid;
    background: rgba(0, 0, 0, 0.25);
  }

  &.scene-interstellar .scene-disc {
    border-color: rgba(165, 243, 252, 0.78);
    background: radial-gradient(circle at 30% 28%, #67e8f9 0%, #1d4ed8 46%, #1e1b4b 88%);
    box-shadow: 0 0 12px rgba(0, 242, 254, 0.38);

    &::after {
      content: '';
      position: absolute;
      left: 50%;
      top: 50%;
      width: 44px;
      height: 13px;
      border-radius: 50%;
      border: 1.5px solid rgba(165, 243, 252, 0.76);
      border-top-color: rgba(196, 181, 253, 0.35);
      transform: translate(-50%, -50%) rotate(-21deg);
      box-shadow: 0 0 8px rgba(0, 242, 254, 0.32);
    }
  }

  &.scene-gothic .scene-disc {
    border-color: rgba(243, 213, 152, 0.85);
    background:
      radial-gradient(circle at 50% 50%, #e7bf70 0%, #a91d36 38%, #1d448f 70%, #14080e 100%);
    box-shadow:
      0 0 14px rgba(223, 180, 100, 0.45),
      0 0 6px rgba(169, 29, 54, 0.42);

    &::before {
      content: '';
      position: absolute;
      left: 50%;
      top: 50%;
      width: 7px;
      height: 11px;
      border-radius: 50% 50% 50% 50% / 65% 65% 35% 35%;
      background: linear-gradient(to top, #f97316 0%, #fde68a 60%, #fffbeb 100%);
      transform: translate(-50%, -54%);
      box-shadow: 0 0 8px rgba(255, 214, 122, 0.9);
    }

    &::after {
      content: '';
      position: absolute;
      left: 50%;
      top: 50%;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1px dashed rgba(243, 213, 152, 0.58);
      transform: translate(-50%, -50%);
    }
  }

  &.scene-papercut .scene-disc {
    border-color: rgba(242, 197, 109, 0.88);
    background: radial-gradient(circle at 46% 38%, #fff6d9 0%, #f2c56d 38%, #d6453c 72%, #4a111a 100%);
    box-shadow:
      0 0 14px rgba(242, 197, 109, 0.48),
      0 0 7px rgba(232, 90, 79, 0.44);

    &::before {
      content: '';
      position: absolute;
      left: 50%;
      top: 50%;
      width: 8px;
      height: 10px;
      border-radius: 3px;
      background: linear-gradient(to bottom, #ffd87a 0%, #e85a4f 55%, #a82424 100%);
      border: 1px solid rgba(255, 240, 200, 0.78);
      transform: translate(-50%, -50%);
      box-shadow: 0 0 8px rgba(255, 212, 118, 0.85);
    }

    &::after {
      content: '';
      position: absolute;
      left: 50%;
      top: 50%;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1px dashed rgba(255, 226, 152, 0.62);
      transform: translate(-50%, -50%);
    }
  }

  &.scene-quantum .scene-disc {
    border-color: rgba(224, 184, 255, 0.88);
    background: radial-gradient(circle at 50% 50%, #020006 0%, #020006 44%, #8b3dff 72%, #f038a8 100%);
    box-shadow:
      0 0 14px rgba(184, 107, 255, 0.55),
      0 0 8px rgba(34, 230, 255, 0.42);

    &::before {
      content: '';
      position: absolute;
      left: 50%;
      top: 50%;
      width: 44px;
      height: 12px;
      border-radius: 50%;
      border: 1.6px solid rgba(34, 230, 255, 0.86);
      border-right-color: rgba(240, 56, 168, 0.82);
      border-top-color: rgba(224, 184, 255, 0.4);
      transform: translate(-50%, -50%) rotate(-14deg);
      box-shadow: 0 0 10px rgba(184, 107, 255, 0.52);
    }

    &::after {
      content: '';
      position: absolute;
      left: 50%;
      top: 50%;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1px dashed rgba(224, 184, 255, 0.58);
      transform: translate(-50%, -50%);
    }
  }

  &.scene-sugarland .scene-disc {
    border-color: rgba(255, 247, 224, 0.96);
    background:
      radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.95) 0%, rgba(255, 244, 198, 0.9) 18%, transparent 24%),
      conic-gradient(
        from 0deg,
        #ef3c86 0deg,
        #ffb27d 45deg,
        #ffe066 95deg,
        #38dec6 155deg,
        #6bc8ff 210deg,
        #9f72f8 275deg,
        #ff8ec0 325deg,
        #ef3c86 360deg
      );
    box-shadow:
      0 0 16px rgba(239, 60, 134, 0.5),
      0 0 10px rgba(44, 202, 180, 0.44),
      inset 0 0 0 1.5px rgba(244, 182, 76, 0.72);

    &::before {
      content: '';
      position: absolute;
      left: 5px;
      top: 4px;
      width: 7px;
      height: 4px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.92);
      transform: rotate(-32deg);
    }

    &::after {
      content: '';
      position: absolute;
      left: 50%;
      top: 50%;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 1.2px dashed rgba(244, 182, 76, 0.86);
      transform: translate(-50%, -50%);
    }
  }

  &.scene-wasteland .scene-disc {
    border-color: rgba(255, 168, 92, 0.88);
    background: radial-gradient(circle at 50% 50%, #0d1618 0%, #1c1110 42%, #7a2d18 76%, #ff7a3d 100%);
    box-shadow:
      0 0 14px rgba(255, 122, 61, 0.55),
      0 0 8px rgba(38, 230, 216, 0.44);

    &::before {
      content: '';
      position: absolute;
      left: 50%;
      top: 50%;
      width: 9px;
      height: 9px;
      background: radial-gradient(circle, #e8fffd 0%, #26e6d8 60%, #0e7490 100%);
      border: 1px solid rgba(255, 226, 178, 0.84);
      transform: translate(-50%, -50%) rotate(45deg);
      box-shadow: 0 0 10px rgba(38, 230, 216, 0.92);
    }

    &::after {
      content: '';
      position: absolute;
      left: 50%;
      top: 50%;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 1px dashed rgba(230, 166, 86, 0.7);
      transform: translate(-50%, -50%);
    }
  }

  .scene-caption {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding: 0 4px 2px;
    font-size: $font-size-xs;
    font-weight: $font-weight-medium;
    color: $text-primary;

    > span:first-child {
      min-width: 0;
      text-align: start;
      line-height: 1.3;
      overflow-wrap: break-word;
    }
  }
}

.active-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary-color);
  box-shadow: 0 0 8px rgba(var(--primary-color-rgb), 0.8);
  flex-shrink: 0;
}

.pair-selects {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  flex: 1;
  justify-content: flex-end;
  min-width: 0;

  .quick-theme-select {
    flex: 1;
    min-width: 168px;
    max-width: 240px;
  }
}

.pair-swap-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid var(--surface-border);
  background: rgba(var(--bg-secondary-rgb), 0.55);
  color: $text-secondary;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.2s ease;

  &:hover {
    color: $primary-color;
    border-color: var(--border-color-active);
    transform: rotate(180deg);
  }
}

// ==================== 2. 色彩与光影 ====================
.scene-notice {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
  padding: 10px 14px;
  border-radius: 14px;
  background: rgba(var(--primary-color-rgb), 0.12);
  border: 1px solid rgba(var(--primary-color-rgb), 0.26);
  font-size: $font-size-xs;
  color: $text-secondary;

  .scene-notice-text {
    flex: 1;
    min-width: 200px;
  }

  .scene-notice-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .notice-switch-btn {
    padding: 4px 11px;
    border-radius: 9999px;
    border: 1px solid rgba(var(--primary-color-rgb), 0.4);
    background: rgba(var(--bg-secondary-rgb), 0.55);
    color: $primary-color;
    font-size: 11px;
    font-weight: $font-weight-semibold;
    cursor: pointer;
    transition: all 0.18s ease;

    &:hover {
      background: rgba(var(--primary-color-rgb), 0.22);
      border-color: var(--primary-color);
    }
  }
}

.color-preview-stage {
  position: relative;
  min-height: 98px;
  border-radius: 18px;
  border: 1px solid var(--surface-border);
  background: rgba(var(--bg-primary-rgb), 0.76);
  overflow: hidden;
  transition: background-color 0.45s ease, border-color 0.45s ease;

  .preview-aura-bg {
    position: absolute;
    inset: -16px;
    filter: blur(20px);
    transition: background 0.35s ease, opacity 0.3s ease;
  }

  &.ambient-off .preview-aura-bg {
    opacity: 0.35;
  }

  .preview-stage-content {
    position: relative;
    z-index: 1;
    min-height: 98px;
    padding: 12px 16px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px 14px;
  }

  .preview-source-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
    flex: 1;
  }

  .preview-source-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .preview-cover-thumb {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    object-fit: cover;
    border: 1px solid var(--surface-border);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
    flex-shrink: 0;
  }

  .preview-source-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    width: fit-content;
    padding: 3px 10px;
    border-radius: 9999px;
    background: rgba(var(--bg-secondary-rgb), 0.72);
    border: 1px solid var(--surface-border);
    font-size: 11px;
    font-weight: $font-weight-semibold;
    color: $text-primary;

    .source-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
    }
  }

  .preview-hex-chips {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  .hex-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 7px;
    border-radius: 9999px;
    background: rgba(var(--bg-secondary-rgb), 0.62);
    border: 1px solid var(--border-color-light);
    font-family: 'Consolas', 'Monaco', monospace;
    font-size: 10.5px;
    color: $text-secondary;

    .chip-tag {
      font-family: $font-family;
      font-size: 10px;
      color: $text-muted;
    }

    i {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.25);
      flex-shrink: 0;
    }
  }

  .preview-ui-sample {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 12px 6px 8px;
    border-radius: 9999px;
    background: rgba(var(--bg-secondary-rgb), 0.72);
    border: 1px solid var(--surface-border);
    flex-shrink: 0;

    .mini-orbital-preview {
      position: relative;
      width: 34px;
      height: 34px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      .mini-orb-corona {
        position: absolute;
        inset: -4px;
        border-radius: 50%;
        background: radial-gradient(
          circle,
          rgba(var(--sil-orbital-primary-rgb, var(--primary-color-rgb)), 0.42) 0%,
          transparent 72%
        );
        filter: blur(4px);
      }

      .mini-orb-ring {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        border: 2px solid var(--sil-orbital-primary, var(--primary-color));
        border-right-color: var(--sil-orbital-accent, var(--accent-color));
        box-shadow: 0 0 10px rgba(var(--sil-orbital-primary-rgb, var(--primary-color-rgb)), 0.52);
        transition: border-color 0.35s ease, box-shadow 0.35s ease;
      }

      .mini-orb-disc {
        position: relative;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: var(--sil-orbital-platter, radial-gradient(circle, #282a36 0%, #101119 64%, #06070b 100%));
        border: 1px solid rgba(var(--sil-orbital-primary-rgb, var(--primary-color-rgb)), 0.55);
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        transition: background 0.35s ease, border-color 0.35s ease;

        .mini-orb-cover {
          width: 15px;
          height: 15px;
          border-radius: 50%;
          object-fit: cover;
        }

        .mini-orb-core {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: linear-gradient(
            135deg,
            var(--sil-orbital-primary, var(--primary-color)),
            var(--sil-orbital-accent, var(--accent-color))
          );
          opacity: 0.85;
        }
      }

      .mini-orb-arm {
        position: absolute;
        top: 1px;
        right: 1px;
        width: 11px;
        height: 2px;
        border-radius: 999px;
        background: linear-gradient(90deg, var(--sil-orbital-primary, var(--primary-color)), #f8fafc);
        transform: rotate(-28deg);
        transform-origin: right center;
      }
    }

    .sample-pill {
      width: 36px;
      height: 11px;
      border-radius: 9999px;
    }

    .sample-eq {
      display: inline-flex;
      align-items: flex-end;
      gap: 3px;
      height: 14px;

      i {
        width: 3px;
        border-radius: 2px;

        &:nth-child(1) {
          height: 8px;
        }
        &:nth-child(2) {
          height: 14px;
        }
        &:nth-child(3) {
          height: 10px;
        }
      }
    }
  }
}

.cover-follow-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  margin-bottom: 12px;
  border-radius: 16px;
  border: 1.5px solid var(--surface-border);
  background: rgba(var(--bg-secondary-rgb), 0.36);
  cursor: pointer;
  transition: all 0.24s ease;

  &:hover {
    border-color: var(--border-color-active);
    background: var(--bg-hover);
  }

  &.active {
    border-color: rgba(var(--primary-color-rgb), 0.65);
    background: linear-gradient(
      135deg,
      rgba(var(--primary-color-rgb), 0.18) 0%,
      rgba(var(--accent-color-rgb), 0.12) 100%
    );
    box-shadow: 0 8px 24px -10px rgba(var(--primary-color-rgb), 0.45);
  }

  .cover-follow-badge {
    position: relative;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: conic-gradient(
      from 0deg,
      rgba(var(--primary-color-rgb), 0.85),
      rgba(var(--accent-color-rgb), 0.85),
      rgba(var(--primary-color-rgb), 0.85)
    );
    padding: 2px;

    .badge-cover-img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      position: relative;
      z-index: 1;
    }

    .badge-prism-icon {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      background: var(--bg-secondary);
      color: $primary-color;
      font-size: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      z-index: 1;
    }

    .badge-ring {
      position: absolute;
      inset: -3px;
      border-radius: 50%;
      border: 1px dashed rgba(var(--primary-color-rgb), 0.55);
      pointer-events: none;
    }
  }

  .cover-follow-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .cover-follow-title-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .cover-follow-title {
    font-size: $font-size-sm;
    font-weight: $font-weight-semibold;
    color: $text-primary;
  }

  .cover-follow-pill {
    padding: 1px 8px;
    border-radius: 9999px;
    background: rgba(var(--primary-color-rgb), 0.22);
    border: 1px solid rgba(var(--primary-color-rgb), 0.45);
    color: $primary-color;
    font-size: 10px;
    font-weight: $font-weight-semibold;
  }

  .cover-follow-desc {
    font-size: $font-size-xs;
    color: $text-muted;
    line-height: 1.4;
  }

  .cover-follow-switch {
    flex-shrink: 0;
  }
}

.palette-orbs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(92px, 1fr));
  gap: 10px;

  &.dimmed {
    opacity: 0.55;
  }
}

.palette-orb-btn {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 6px;
  padding: 9px 6px;
  border-radius: 16px;
  border: 1px solid var(--surface-border);
  background: rgba(var(--bg-secondary-rgb), 0.28);
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: var(--bg-hover);
    border-color: var(--border-color-active);
    transform: translateY(-2px);
  }

  &.active {
    border-color: rgba(var(--primary-color-rgb), 0.65);
    background: rgba(var(--primary-color-rgb), 0.16);

    .orb-theme-frame {
      box-shadow: 0 0 0 2px var(--surface-bg-elevated), 0 0 16px rgba(var(--primary-color-rgb), 0.62);
    }

    .orb-label {
      color: $primary-color;
      font-weight: $font-weight-semibold;
    }
  }

  .orb-theme-frame {
    width: 42px;
    height: 32px;
    border-radius: 10px;
    border: 1px solid var(--surface-border);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: box-shadow 0.2s ease, transform 0.2s ease;
  }

  .orb-swatch {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.28);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.28);
    flex-shrink: 0;
  }

  .custom-conic-swatch {
    background: conic-gradient(from 0deg, #f43f5e, #f59e0b, #10b981, #38bdf8, #8b5cf6, #ec4899, #f43f5e);
  }

  .orb-label {
    font-size: 11px;
    line-height: 1.25;
    text-align: center;
    color: $text-secondary;
    overflow-wrap: break-word;
  }
}

.custom-palette-studio {
  margin-top: 14px;
  padding: 12px 16px;
  border-radius: 16px;
  background: rgba(var(--bg-secondary-rgb), 0.42);
  border: 1px solid rgba(var(--primary-color-rgb), 0.26);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;

  .custom-picker-item {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .picker-meta {
    display: flex;
    flex-direction: column;
    gap: 2px;

    .picker-title {
      font-size: 12px;
      font-weight: $font-weight-medium;
      color: $text-primary;
    }

    .picker-hex {
      font-family: 'Consolas', 'Monaco', monospace;
      font-size: 11px;
      color: $text-muted;
    }
  }

  .custom-gradient-bridge {
    flex: 1;
    min-width: 110px;
    display: flex;
    align-items: center;
    gap: 8px;

    .bridge-bar {
      flex: 1;
      height: 6px;
      border-radius: 9999px;
      border: 1px solid rgba(255, 255, 255, 0.14);
    }

    .swap-colors-btn {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 1px solid var(--surface-border);
      background: rgba(var(--bg-secondary-rgb), 0.65);
      color: $text-secondary;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        color: $primary-color;
        border-color: var(--border-color-active);
        transform: rotate(180deg);
      }
    }
  }
}

.live-swatch-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
  padding: 3px 10px;
  border-radius: 9999px;
  background: rgba(var(--bg-secondary-rgb), 0.5);
  border: 1px solid var(--surface-border);
  font-size: 11px;
  color: $text-secondary;
  width: fit-content;

  &.muted {
    color: $text-muted;
  }

  .live-cover-mini {
    width: 16px;
    height: 16px;
    border-radius: 4px;
    object-fit: cover;
  }

  .swatch-dot {
    width: 11px;
    height: 11px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.35);
  }

  .swatch-hex {
    font-family: 'Consolas', 'Monaco', monospace;
    font-size: 10.5px;
    color: $text-muted;
  }
}

.dimmed-row,
.ambient-detail-panel.dimmed,
.visualizer-style-section.dimmed {
  opacity: 0.52;
  transition: opacity 0.2s ease;
}

.sil-amb-preview {
  overflow: hidden;

  .amb-layer-a,
  .amb-layer-b {
    position: absolute;
    border-radius: 50%;
    filter: blur(5px);
  }
}

.amb-aurora .sil-amb-preview {
  .amb-layer-a {
    width: 82%;
    height: 16px;
    left: 6%;
    top: 8px;
    transform: rotate(-14deg);
    background: linear-gradient(90deg, rgba(var(--primary-color-rgb), 0.72), rgba(var(--accent-color-rgb), 0.6));
  }
  .amb-layer-b {
    width: 44%;
    height: 16px;
    right: 6%;
    bottom: 6px;
    background: rgba(var(--accent-color-rgb), 0.45);
  }
}

.amb-mesh .sil-amb-preview {
  .amb-layer-a {
    width: 24px;
    height: 24px;
    left: 10%;
    top: 4px;
    background: rgba(var(--primary-color-rgb), 0.75);
  }
  .amb-layer-b {
    width: 24px;
    height: 24px;
    right: 12%;
    bottom: 4px;
    background: rgba(var(--accent-color-rgb), 0.75);
  }
}

.amb-pulse .sil-amb-preview {
  .amb-layer-a {
    width: 30px;
    height: 30px;
    filter: none;
    border: 2px solid rgba(var(--primary-color-rgb), 0.55);
    background: rgba(var(--primary-color-rgb), 0.14);
  }
  .amb-layer-b {
    width: 14px;
    height: 14px;
    filter: none;
    background: $gradient-primary;
  }
}

.amb-spotlight .sil-amb-preview {
  .amb-layer-a {
    width: 34px;
    height: 20px;
    left: -4px;
    top: -4px;
    background: rgba(var(--primary-color-rgb), 0.8);
  }
  .amb-layer-b {
    width: 32px;
    height: 18px;
    right: -4px;
    bottom: -4px;
    background: rgba(var(--accent-color-rgb), 0.72);
  }
}

// ==================== 3. 工艺与布局子面板 ====================
.craft-subpanel {
  padding: 14px 16px;
  border-radius: 18px;
  background: rgba(var(--bg-secondary-rgb), 0.24);
  border: 1px solid var(--border-color-light);
}

.craft-control-tile {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 16px;
  background: rgba(var(--bg-secondary-rgb), 0.24);
  border: 1px solid var(--border-color-light);

  &.horizontal {
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
  }
}

.silhouette-grid {
  display: grid;
  gap: 10px;

  &.cols-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  &.cols-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  &.cols-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container settings-shell (min-width: 540px) {
  .silhouette-grid.cols-4 {
    grid-template-columns: repeat(auto-fit, minmax(94px, 1fr));
  }
}

.silhouette-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 10px;
  border-radius: 16px;
  border: 1.5px solid var(--surface-border);
  background: rgba(var(--bg-secondary-rgb), 0.26);
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 0;

  &:hover {
    border-color: var(--border-color-active);
  }

  &.active {
    border-color: var(--primary-color);
    background: rgba(var(--primary-color-rgb), 0.14);

    .sil-label {
      color: $primary-color;
      font-weight: $font-weight-semibold;
    }
  }

  .sil-preview {
    width: 100%;
    height: 46px;
    border-radius: 10px;
    background: rgba(var(--bg-primary-rgb), 0.5);
    border: 1px solid var(--border-color-light);
    padding: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    position: relative;
  }

  .sil-label {
    font-size: 12px;
    text-align: center;
    line-height: 1.25;
    color: $text-secondary;
  }
}

.surf-glass .sil-surface-sample {
  width: 72%;
  height: 26px;
  border-radius: 10px;
  background: rgba(var(--primary-color-rgb), 0.24);
  border: 1px solid rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(8px);
}

.surf-silk .sil-surface-sample {
  width: 72%;
  height: 26px;
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(var(--primary-color-rgb), 0.28), rgba(var(--accent-color-rgb), 0.2));
  border: 1px solid rgba(var(--primary-color-rgb), 0.3);
}

.surf-minimal .sil-surface-sample {
  width: 72%;
  height: 26px;
  border-radius: 6px;
  background: rgba(148, 163, 184, 0.14);
  border: 1px solid transparent;
}

.sil-nav-arc {
  justify-content: flex-start !important;
  overflow: hidden;

  .sil-arc-orb {
    position: absolute;
    left: 6px;
    top: 50%;
    transform: translateY(-50%);
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: $gradient-primary;
    box-shadow: 0 0 8px rgba(var(--primary-color-rgb), 0.7);
  }

  .sil-arc-fan {
    position: absolute;
    left: 6px;
    top: 50%;
    transform: translateY(-50%);
    width: 20px;
    height: 32px;
    border-radius: 0 20px 20px 0;
    border-top: 3px solid rgba(var(--primary-color-rgb), 0.7);
    border-right: 3px solid rgba(var(--accent-color-rgb), 0.6);
    border-bottom: 3px solid rgba(var(--primary-color-rgb), 0.7);
    pointer-events: none;
  }

  .sil-page {
    margin-left: 24px;
    flex: 1;
    height: 100%;
    border-radius: 5px;
    background: rgba(148, 163, 184, 0.2);
  }
}

.sil-dock-orbital {
  .sil-orbit-ring {
    position: absolute;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 1.5px dashed var(--sil-orbital-primary, var(--primary-color));
    box-shadow: 0 0 10px rgba(var(--sil-orbital-primary-rgb, var(--primary-color-rgb)), 0.35);
  }

  .sil-orbit-disc {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--sil-orbital-platter, radial-gradient(circle, #181a28 32%, #0a0c14 100%));
    border: 2px solid var(--sil-orbital-primary, var(--primary-color));
    box-shadow: 0 0 12px rgba(var(--sil-orbital-primary-rgb, var(--primary-color-rgb)), 0.72);
    transition: background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
  }
}

.sil-nav-top {
  flex-direction: column;
  justify-content: space-between;

  .sil-capsule {
    width: 58%;
    height: 7px;
    border-radius: 999px;
    background: rgba(var(--primary-color-rgb), 0.65);
  }

  .sil-page {
    width: 88%;
    flex: 1;
    border-radius: 5px;
    background: rgba(148, 163, 184, 0.2);
  }
}

.sil-nav-rail {
  .sil-rail {
    width: 10px;
    height: 100%;
    border-radius: 6px;
    background: rgba(var(--primary-color-rgb), 0.65);
  }

  .sil-page {
    flex: 1;
    height: 100%;
    border-radius: 5px;
    background: rgba(148, 163, 184, 0.2);
  }
}

.sil-dock-floating {
  flex-direction: column;
  justify-content: flex-end;

  .sil-page {
    width: 88%;
    flex: 1;
    border-radius: 5px;
    background: rgba(148, 163, 184, 0.18);
  }

  .sil-floating-pill {
    width: 74%;
    height: 8px;
    border-radius: 999px;
    background: $gradient-primary;
  }
}

.sil-dock-docked {
  flex-direction: column;
  justify-content: flex-end;
  padding: 4px 0 0 !important;

  .sil-page {
    width: 84%;
    flex: 1;
    border-radius: 5px;
    background: rgba(148, 163, 184, 0.18);
  }

  .sil-full-bar {
    width: 100%;
    height: 9px;
    border-radius: 0 0 8px 8px;
    background: $gradient-primary;
  }
}

.sil-stage-vinyl,
.sil-stage-halo,
.sil-stage-poster {
  .stage-art {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
    background: rgba(var(--primary-color-rgb), 0.35);
    border: 2px solid var(--primary-color);
  }

  .stage-lines {
    display: flex;
    flex-direction: column;
    gap: 3px;
    width: 34px;

    i {
      height: 3px;
      border-radius: 999px;
      background: rgba(148, 163, 184, 0.55);

      &:nth-child(2) {
        width: 80%;
        background: var(--primary-color);
      }
    }
  }
}

.sil-stage-vinyl .stage-art,
.sil-stage-halo .stage-art {
  border-radius: 50%;
}

.sil-preview.sil-stage-halo {
  gap: 8px;
}

.sil-stage-halo .stage-art {
  position: relative;
  border: none;
  background: conic-gradient(
    #38bdf8,
    #6366f1,
    #a855f7,
    #ec4899,
    #f59e0b,
    #10b981,
    #22d3ee,
    #38bdf8
  );
  box-shadow: 0 0 10px rgba(168, 85, 247, 0.35);

  &::before {
    content: '';
    position: absolute;
    inset: -3.5px;
    border-radius: 50%;
    background: conic-gradient(
      #38bdf8,
      #6366f1,
      #a855f7,
      #ec4899,
      #f59e0b,
      #10b981,
      #22d3ee,
      #38bdf8
    );
    -webkit-mask-image:
      radial-gradient(circle, transparent 0 58%, #000 60% 100%),
      repeating-conic-gradient(#000 0deg 8deg, transparent 8deg 24deg);
    -webkit-mask-composite: source-in;
    mask-image:
      radial-gradient(circle, transparent 0 58%, #000 60% 100%),
      repeating-conic-gradient(#000 0deg 8deg, transparent 8deg 24deg);
    mask-composite: intersect;
    opacity: 0.9;
  }

  &::after {
    content: '';
    position: absolute;
    inset: 3px;
    border-radius: 50%;
    background: rgba(var(--bg-secondary-rgb), 0.94);
    border: 1px solid rgba(255, 255, 255, 0.16);
  }
}

.sil-stage-poster .stage-art {
  border-radius: 6px;
}

.sil-stage-minimal {
  .stage-art {
    display: none;
  }

  .stage-lines {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    width: 56px;

    i {
      width: 100%;
      height: 3px;
      border-radius: 999px;
      background: rgba(148, 163, 184, 0.45);

      &:nth-child(2) {
        width: 72%;
        background: var(--primary-color);
      }
    }
  }
}

// ==================== 4. 可视化卡片缩略图 ====================
.viz-card {
  width: 100%;
  height: 100%;

  .sil-preview {
    flex-shrink: 0;
  }
}

.viz-card .viz-preview {
  color: $primary-color;
}

.viz-bars-graphic,
.viz-mirror-graphic {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 4px;
  height: 24px;
}

.viz-mirror-graphic {
  align-items: center;
}

.viz-bar,
.viz-mirror-bar {
  width: 4px;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--primary-color), var(--accent-color));
}

.viz-bar {
  &:nth-child(1) { height: 8px; }
  &:nth-child(2) { height: 18px; }
  &:nth-child(3) { height: 12px; }
  &:nth-child(4) { height: 22px; }
  &:nth-child(5) { height: 15px; }
  &:nth-child(6) { height: 20px; }
  &:nth-child(7) { height: 10px; }
}

.viz-style-spectrum .viz-bar {
  &:nth-child(1) { background: #38bdf8; }
  &:nth-child(2) { background: #6366f1; }
  &:nth-child(3) { background: #a855f7; }
  &:nth-child(4) { background: #ec4899; }
  &:nth-child(5) { background: #f59e0b; }
  &:nth-child(6) { background: #10b981; }
  &:nth-child(7) { background: #22d3ee; }
}

.viz-mirror-bar {
  &:nth-child(1) { height: 8px; }
  &:nth-child(2) { height: 16px; }
  &:nth-child(3) { height: 22px; }
  &:nth-child(4) { height: 14px; }
  &:nth-child(5) { height: 20px; }
  &:nth-child(6) { height: 12px; }
  &:nth-child(7) { height: 8px; }
}

.viz-svg {
  width: 68px;
  height: 26px;
}

// ==================== 分段器 & 滑块 & 通用设置行 ====================
.segmented-pills {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  border-radius: 9999px;
  background: rgba(var(--bg-secondary-rgb), 0.38);
  border: 1px solid var(--surface-border);
  width: fit-content;
  max-width: 100%;
}

.seg-pill {
  padding: 6px 13px;
  border: 1px solid transparent;
  border-radius: 9999px;
  background: transparent;
  color: $text-secondary;
  font-size: 12px;
  font-weight: $font-weight-medium;
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover {
    color: $text-primary;
    background: var(--bg-hover);
  }

  &.active {
    color: $primary-color;
    font-weight: $font-weight-semibold;
    background: rgba(var(--primary-color-rgb), 0.18);
    border-color: rgba(var(--primary-color-rgb), 0.38);
  }
}

.inline-setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  &.wrap-row {
    flex-wrap: wrap;
  }
}

.setting-stack-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.setting-divider {
  height: 1px;
  background: var(--border-color-light);
  margin: 16px 0;
}

.slider-setting-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.slider-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.value-badge {
  flex-shrink: 0;
  padding: 3px 10px;
  border-radius: 9999px;
  background: rgba(var(--primary-color-rgb), 0.14);
  border: 1px solid rgba(var(--primary-color-rgb), 0.28);
  color: $primary-color;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 12px;
  font-weight: $font-weight-semibold;
}

.slider-control {
  width: 220px;

  &.full-width {
    width: 100%;
    padding: 0 4px;
  }

  &.slider-with-marks {
    padding-bottom: 22px;
  }
}

.headers-checkbox-wrap {
  :deep(.el-checkbox-group) {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 18px;
  }
}

.setting-label {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;

  > span:first-child {
    font-size: $font-size-base;
    font-weight: $font-weight-medium;
    color: $text-primary;
  }

  .setting-desc {
    font-size: $font-size-xs;
    color: $text-muted;
  }
}

.mt-3 {
  margin-top: 12px;
}
.mt-4 {
  margin-top: 18px;
}

// ==================== 5. 行为：开屏主题视觉网格 ====================
.splash-theme-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 9px;
  border-radius: 16px;
  border: 1.5px solid var(--surface-border);
  background: rgba(var(--bg-secondary-rgb), 0.3);
  cursor: pointer;
  transition: all 0.22s ease;
  min-width: 0;

  &:hover {
    border-color: var(--border-color-active);
    transform: translateY(-2px);
  }

  &.active {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px rgba(var(--primary-color-rgb), 0.25);
  }

  .splash-preview {
    position: relative;
    height: 62px;
    border-radius: 11px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .splash-glow {
    position: absolute;
    inset: 0;
  }

  .splash-emblem {
    position: relative;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: 1.5px solid;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.24);
  }

  .splash-core {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }

  .splash-caption {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding: 0 4px 2px;
    font-size: $font-size-xs;
    font-weight: $font-weight-medium;
    color: $text-primary;

    > span:first-child {
      min-width: 0;
      text-align: start;
      line-height: 1.3;
      overflow-wrap: break-word;
    }
  }
}

// ==================== 6. 音乐库指挥中心 ====================
.folder-actions {
  display: flex;
  flex-wrap: wrap;
  gap: $spacing-sm;
}

.scan-progress-banner {
  margin-bottom: 16px;
  padding: 12px 16px;
  border-radius: 14px;
  background: rgba(var(--primary-color-rgb), 0.1);
  border: 1px solid rgba(var(--primary-color-rgb), 0.28);

  .scan-banner-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
  }

  .scan-status-text {
    font-size: $font-size-xs;
    font-weight: $font-weight-semibold;
    color: $primary-color;
    flex-shrink: 0;
  }

  .scan-file-name {
    font-family: 'Consolas', 'Monaco', monospace;
    font-size: 11px;
    color: $text-secondary;
  }

  .scan-progress-track {
    position: relative;
    height: 5px;
    border-radius: 9999px;
    background: rgba(148, 163, 184, 0.22);
    overflow: hidden;
  }

  .scan-progress-fill {
    height: 100%;
    border-radius: 9999px;
    background: $gradient-primary;
    transition: width 0.2s ease;

    &.indeterminate {
      width: 36%;
      animation: scan-shimmer 1.2s ease-in-out infinite;
    }
  }
}

@keyframes scan-shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(300%);
  }
}

.folder-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 16px;
  background: rgba(var(--bg-secondary-rgb), 0.3);
  border: 1px solid var(--surface-border);
  min-width: 0;
  transition: border-color 0.2s ease, transform 0.2s ease;

  &:hover {
    border-color: var(--border-color-active);
    transform: translateY(-1px);
  }

  .folder-card-badge {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background: rgba(var(--primary-color-rgb), 0.14);
    color: $primary-color;
    font-size: 19px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .folder-meta {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .folder-name-row {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .folder-name {
    font-size: $font-size-sm;
    font-weight: $font-weight-semibold;
    color: $text-primary;
  }

  .folder-count-pill {
    flex-shrink: 0;
    padding: 2px 8px;
    border-radius: 9999px;
    background: rgba(var(--primary-color-rgb), 0.12);
    color: $primary-color;
    font-size: 11px;
    font-weight: $font-weight-medium;
  }

  .folder-path {
    font-family: 'Consolas', 'Monaco', monospace;
    font-size: 11px;
    color: $text-muted;
  }

  .folder-card-actions {
    display: flex;
    align-items: center;
    gap: 2px;
    flex-shrink: 0;
  }
}

.empty-folders {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 48px 24px;
  text-align: center;
  border-radius: 18px;
  background: rgba(var(--bg-secondary-rgb), 0.22);
  border: 1px dashed var(--surface-border);

  .empty-folder-orb {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: $gradient-card;
    border: 1px solid var(--surface-border);
    color: $primary-color;
    font-size: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .empty-folder-text {
    color: $text-muted;
    font-size: $font-size-sm;
  }
}

// ==================== 7. 关于页签 ====================
.about-hero-card {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 26px 28px;
  border-radius: var(--surface-radius-lg);
  overflow: hidden;

  .about-hero-glow {
    position: absolute;
    right: -40px;
    top: -40px;
    width: 260px;
    height: 220px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(var(--primary-color-rgb), 0.24) 0%, transparent 70%);
    pointer-events: none;
  }

  .about-hero-main {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 20px;
    min-width: 0;
    flex: 1;
  }

  .about-emblem {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
    border: 2px solid rgba(var(--primary-color-rgb), 0.38);
    box-shadow: 0 10px 26px -8px rgba(var(--primary-color-rgb), 0.5);

    .about-logo-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  }

  .about-brand-copy {
    min-width: 0;
  }

  .app-name {
    width: fit-content;
    max-width: 100%;
    font-size: $font-size-xl;
    font-weight: $font-weight-bold;
    margin-bottom: 6px;
  }

  .app-desc {
    color: $text-secondary;
    font-size: $font-size-sm;
    margin-bottom: 12px;
  }

  .tech-stack {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-sm;
  }

  .tech-tag {
    padding: 4px 12px;
    background: rgba(var(--primary-color-rgb), 0.12);
    border: 1px solid rgba(var(--primary-color-rgb), 0.25);
    border-radius: 9999px;
    font-size: $font-size-xs;
    color: $text-secondary;
  }

  .about-hero-actions {
    position: relative;
    z-index: 1;
    flex-shrink: 0;
  }
}

.contact-value {
  font-size: $font-size-sm;
  color: $text-primary;
  font-weight: $font-weight-medium;

  &.version-tag {
    padding: 4px 12px;
    background: rgba(var(--primary-color-rgb), 0.14);
    border: 1px solid rgba(var(--primary-color-rgb), 0.3);
    border-radius: 9999px;
    color: $primary-color;
    font-family: 'Consolas', 'Monaco', monospace;
    letter-spacing: 0.02em;
  }

  &.license-tag {
    padding: 4px 12px;
    background: rgba(var(--primary-color-rgb), 0.14);
    border: 1px solid rgba(var(--primary-color-rgb), 0.3);
    border-radius: 9999px;
    color: $primary-color;
  }

  &.user-data-path {
    font-family: 'Consolas', 'Monaco', monospace;
    font-size: $font-size-xs;
    color: $text-secondary;
    background: rgba(var(--bg-secondary-rgb), 0.45);
    padding: 8px 12px;
    border-radius: 10px;
    border: 1px solid var(--surface-border);
    word-break: break-all;
    max-width: 100%;
    unicode-bidi: isolate;
  }
}
</style>
