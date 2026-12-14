<template>
  <div class="settings-view">
    <div class="settings-hero">
      <div>
        <h1 class="page-title gradient-text">{{ $t('settings.title') }}</h1>
        <p class="page-subtitle">{{ $t('settings.appearance.themeDesc') }}</p>
      </div>
    </div>

    <el-tabs tab-position="left" class="settings-tabs">
      <!-- 外观个性化工坊 -->
      <el-tab-pane :label="$t('settings.appearance.title')">
        <template #label>
          <span class="tab-label">
            <el-icon><Monitor /></el-icon>
            {{ $t('settings.appearance.title') }}
          </span>
        </template>

        <div class="settings-content">
          <!-- 1. 主题世界 -->
          <h2 class="section-title">{{ $t('settings.appearance.theme') }}</h2>

          <div class="studio-block craft-surface">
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
                <div class="mini-window">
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
                  <span class="truncate">{{ $t(scene.labelKey) }}</span>
                  <span v-if="theme === scene.value" class="active-indicator"></span>
                </div>
              </button>
            </div>

            <div class="inline-setting-row mt-4">
              <div class="setting-label">
                <span>{{ $t('settings.appearance.quickSwitchThemes') }}</span>
                <span class="setting-desc">{{ $t('settings.appearance.quickSwitchThemesDesc') }}</span>
              </div>
              <div class="setting-control pair-selects">
                <el-select v-model="quickSwitchThemes[0]" style="width: 132px" @change="handleQuickSwitchThemesChange">
                  <el-option v-for="opt in allThemeOptions" :key="opt.value" :label="$t(opt.labelKey)" :value="opt.value" />
                </el-select>
                <el-select v-model="quickSwitchThemes[1]" style="width: 132px" @change="handleQuickSwitchThemesChange">
                  <el-option v-for="opt in allThemeOptions" :key="opt.value" :label="$t(opt.labelKey)" :value="opt.value" />
                </el-select>
              </div>
            </div>
          </div>

          <!-- 2. 色彩与光影氛围 -->
          <h3 class="subsection-title">{{ $t('settings.appearance.colorAtmosphere') }}</h3>
          <div class="studio-block craft-surface">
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
            <div class="color-preview-stage" :class="[`preview-style-${ambientStyle}`, { 'ambient-off': !ambientBackground && !isSceneThemeActive }]">
              <div
                class="preview-aura-bg"
                :style="previewAuraStyle"
              ></div>
              <div class="preview-stage-content">
                <div class="preview-source-group">
                  <span class="preview-source-pill">
                    <span class="source-dot" :style="{ background: activeColorState.primaryHex }"></span>
                    <span>{{ colorSourceLabel }}</span>
                  </span>
                  <div class="preview-hex-chips">
                    <span class="hex-chip">
                      <i :style="{ background: activeColorState.primaryHex }"></i>
                      {{ activeColorState.primaryHex.toUpperCase() }}
                    </span>
                    <span class="hex-chip">
                      <i :style="{ background: activeColorState.accentHex }"></i>
                      {{ activeColorState.accentHex.toUpperCase() }}
                    </span>
                  </div>
                </div>

                <div class="preview-ui-sample">
                  <span class="sample-pill" :style="{ background: `linear-gradient(135deg, ${activeColorState.primaryHex}, ${activeColorState.accentHex})` }"></span>
                  <span class="sample-eq">
                    <i :style="{ background: activeColorState.primaryHex }"></i>
                    <i :style="{ background: activeColorState.accentHex }"></i>
                    <i :style="{ background: activeColorState.primaryHex }"></i>
                  </span>
                </div>
              </div>
            </div>

            <!-- 主题调色板 (8 预设 + 自定义双色) -->
            <div class="palette-section mt-4">
              <div class="block-header-row">
                <span class="block-label">{{ $t('settings.appearance.accentPalette') }}</span>
                <span class="setting-desc">{{ $t('settings.appearance.accentPaletteDesc') }}</span>
              </div>

              <div v-if="!isSceneThemeActive && isCoverAccentOverriding" class="cover-override-hint">
                <span class="override-dot"></span>
                <span>{{ $t('settings.appearance.coverAccentOverriding') }}</span>
              </div>

              <div class="palette-orbs" :class="{ dimmed: isSceneThemeActive }">
                <button
                  v-for="pal in displayPaletteOptions"
                  :key="pal.value"
                  type="button"
                  class="palette-orb-btn"
                  :class="{
                    active: !isCoverAccentOverriding && accentPalette === pal.value,
                    overridden: isCoverAccentOverriding && accentPalette === pal.value
                  }"
                  @click="handlePaletteChange(pal.value)"
                >
                  <span
                    class="orb-swatch"
                    :style="{ background: `linear-gradient(135deg, ${pal.primary}, ${pal.accent})` }"
                  ></span>
                  <span class="orb-label">{{ $t(pal.labelKey) }}</span>
                </button>

                <!-- 自定义双色调色板入口 -->
                <button
                  type="button"
                  class="palette-orb-btn custom-orb"
                  :class="{
                    active: !isCoverAccentOverriding && accentPalette === 'custom',
                    overridden: isCoverAccentOverriding && accentPalette === 'custom'
                  }"
                  @click="handlePaletteChange('custom')"
                >
                  <span
                    class="orb-swatch custom-conic-swatch"
                    :style="accentPalette === 'custom' ? { background: `linear-gradient(135deg, ${customPrimaryColor}, ${customAccentColor})` } : undefined"
                  ></span>
                  <span class="orb-label">{{ $t('settings.appearance.paletteCustom') }}</span>
                </button>
              </div>

              <!-- 自定义双色拾色器工作室 -->
              <transition name="fade">
                <div v-if="accentPalette === 'custom'" class="custom-palette-studio">
                  <div class="custom-picker-item">
                    <el-color-picker
                      v-model="customPrimaryColor"
                      :predefine="customPredefineColors"
                      @active-change="handleCustomPrimaryPreview"
                      @change="handleCustomPrimaryCommit"
                    />
                    <div class="picker-meta">
                      <span class="picker-title">{{ $t('settings.appearance.customPrimaryColor') }}</span>
                      <span class="picker-hex">{{ customPrimaryColor.toUpperCase() }}</span>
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
                      <span class="picker-hex">{{ customAccentColor.toUpperCase() }}</span>
                    </div>
                  </div>
                </div>
              </transition>
            </div>

            <div class="setting-divider"></div>

            <!-- 封面动态取色 -->
            <div class="inline-setting-row">
              <div class="setting-label">
                <span>{{ $t('settings.appearance.dynamicCoverAccent') }}</span>
                <span class="setting-desc">{{ $t('settings.appearance.dynamicCoverAccentDesc') }}</span>
                <div v-if="dynamicCoverAccent && !isSceneThemeActive && activeCoverPalette" class="live-swatch-pill">
                  <img
                    v-if="currentCoverUrl"
                    :src="currentCoverUrl"
                    alt=""
                    class="live-cover-mini"
                  />
                  <span>{{ $t('settings.appearance.liveSwatch') }}</span>
                  <i class="swatch-dot" :style="{ background: activeCoverPalette.primaryHex }"></i>
                  <span class="swatch-hex">{{ activeCoverPalette.primaryHex.toUpperCase() }}</span>
                  <i class="swatch-dot" :style="{ background: activeCoverPalette.secondaryHex }"></i>
                  <span class="swatch-hex">{{ activeCoverPalette.secondaryHex.toUpperCase() }}</span>
                </div>
                <div v-else-if="dynamicCoverAccent && !isSceneThemeActive" class="live-swatch-pill muted">
                  <span>{{ $t('settings.appearance.coverAccentWaiting') }}</span>
                </div>
              </div>
              <el-switch v-model="dynamicCoverAccent" @change="handleDynamicCoverAccentChange" />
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

              <div class="inline-setting-row mt-4">
                <div class="setting-label">
                  <span>{{ $t('settings.appearance.ambientIntensity') }} ({{ Math.round(ambientIntensity * 100) }}%)</span>
                  <span class="setting-desc">{{ $t('settings.appearance.ambientIntensityDesc') }}</span>
                </div>
                <div class="slider-control">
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
          </div>

          <!-- 3. 工艺材质与布局自由 -->
          <h3 class="subsection-title">{{ $t('settings.appearance.craftLayout') }}</h3>
          <div class="studio-block craft-surface">
            <!-- 材质风格 -->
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

            <!-- 导航与播放栏形态 -->
            <div class="dual-layout-row mt-4">
              <div>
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

              <div>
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
            </div>

            <!-- 歌词舞台风格 -->
            <div class="block-header-row mt-4">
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

            <div class="setting-divider"></div>

            <!-- 列表视觉密度 -->
            <div class="inline-setting-row">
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

            <div class="setting-divider"></div>

            <!-- 交互微倾斜 & 首页模块 -->
            <div class="inline-setting-row">
              <div class="setting-label">
                <span>{{ $t('settings.appearance.cardHoverTilt') }}</span>
                <span class="setting-desc">{{ $t('settings.appearance.cardHoverTiltDesc') }}</span>
              </div>
              <el-switch v-model="cardHoverTilt" @change="handleCardHoverTiltChange" />
            </div>

            <div class="setting-divider"></div>

            <div class="inline-setting-row">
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

          <!-- 4. 字体语言与页面列 -->
          <h3 class="subsection-title">{{ $t('settings.appearance.page') }}</h3>
          <div class="setting-group">
            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.appearance.language') }}</span>
                <span class="setting-desc">{{ $t('settings.appearance.languageDesc') }}</span>
              </div>
              <el-select v-model="language" style="width: 150px" @change="handleLanguageChange">
                <el-option label="简体中文" value="zh-CN" />
                <el-option label="English" value="en-US" />
                <el-option label="العربية" value="ar-SA" />
                <el-option label="Français" value="fr-FR" />
                <el-option label="Русский" value="ru-RU" />
                <el-option label="Español" value="es-ES" />
              </el-select>
            </div>

            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.appearance.fontSize') }}</span>
                <span class="setting-desc">{{ $t('settings.appearance.fontSizeDesc') }} ({{ fontSize }}px)</span>
              </div>
              <div class="setting-control slider-control wide">
                <el-slider v-model="fontSize" :min="12" :max="20" :step="1" show-input @change="handleFontSizeChange" />
              </div>
            </div>

            <div class="setting-item block craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.appearance.localMusicHeaders') }}</span>
                <span class="setting-desc">{{ $t('settings.appearance.localMusicHeadersDesc') }}</span>
              </div>
              <div class="setting-control mt-2">
                <el-checkbox-group v-model="localMusicHeaders" @change="handleHeadersChange">
                  <el-checkbox value="title">{{ $t('settings.appearance.headerTitle') }}</el-checkbox>
                  <el-checkbox value="artist">{{ $t('settings.appearance.headerArtist') }}</el-checkbox>
                  <el-checkbox value="album">{{ $t('settings.appearance.headerAlbum') }}</el-checkbox>
                  <el-checkbox value="duration">{{ $t('settings.appearance.headerDuration') }}</el-checkbox>
                  <el-checkbox value="created_at">{{ $t('settings.appearance.headerCreatedAt') }}</el-checkbox>
                </el-checkbox-group>
              </div>
            </div>
          </div>

          <!-- 5. 音频可视化 -->
          <h3 class="subsection-title">{{ $t('settings.appearance.visualization') }}</h3>
          <div class="setting-group">
            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.appearance.visualizerEnabled') }}</span>
                <span class="setting-desc">{{ $t('settings.appearance.visualizerEnabledDesc') }}</span>
              </div>
              <el-switch v-model="visualizerEnabled" @change="handleVisualizerEnabledChange" />
            </div>

            <div v-if="visualizerEnabled" class="setting-item block craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.appearance.visualizerStyle') }}</span>
                <span class="setting-desc">{{ $t('settings.appearance.visualizerStyleDesc') }}</span>
              </div>
              <div class="style-chips mt-3">
                <button
                  v-for="vs in visualizerStyleOptions"
                  :key="vs.value"
                  type="button"
                  class="style-chip"
                  :class="{ active: visualizationStyle === vs.value }"
                  @click="handleVisualizerStyleChange(vs.value)"
                >
                  {{ $t(vs.labelKey) }}
                </button>
              </div>
            </div>

            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.appearance.visualizerFrameRate') }}</span>
                <span class="setting-desc">{{ $t('settings.appearance.visualizerFrameRateDesc') }} ({{ visualizationFrameRate }} FPS)</span>
              </div>
              <div class="setting-control slider-control wide">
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
          </div>
        </div>
      </el-tab-pane>

      <!-- 行为设置 -->
      <el-tab-pane :label="$t('settings.behavior.title')">
        <template #label>
          <span class="tab-label">
            <el-icon><Operation /></el-icon>
            {{ $t('settings.behavior.title') }}
          </span>
        </template>

        <div class="settings-content">
          <h2 class="section-title">{{ $t('settings.behavior.sectionTitle') }}</h2>

          <div class="setting-group">
            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.behavior.rememberPlaybackStatus') }}</span>
                <span class="setting-desc">{{ $t('settings.behavior.rememberPlaybackStatusDesc') }}</span>
              </div>
              <el-switch v-model="rememberPlaybackStatus" @change="handleRememberPlaybackStatusChange" />
            </div>

            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.behavior.gaplessPlayback') }}</span>
                <span class="setting-desc">{{ $t('settings.behavior.gaplessPlaybackDesc') }}</span>
              </div>
              <el-switch v-model="gaplessPlayback" @change="handleGaplessPlaybackChange" />
            </div>

            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.behavior.autoScan') }}</span>
                <span class="setting-desc">{{ $t('settings.behavior.autoScanDesc') }}</span>
              </div>
              <el-switch v-model="autoScan" @change="handleAutoScanChange" />
            </div>

            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.behavior.disableSplashScreen') }}</span>
                <span class="setting-desc">{{ $t('settings.behavior.disableSplashScreenDesc') }}</span>
              </div>
              <el-switch v-model="disableSplashScreen" @change="handleDisableSplashScreenChange" />
            </div>

            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.behavior.showSplashScreen') }}</span>
                <span class="setting-desc">{{ $t('settings.behavior.showSplashScreenDesc') }}</span>
              </div>
              <el-button @click="handleShowSplashScreen">{{ $t('settings.behavior.showSplashScreenBtn') }}</el-button>
            </div>

            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.behavior.splashTheme') }}</span>
                <span class="setting-desc">{{ $t('settings.behavior.splashThemeDesc') }}</span>
              </div>
              <el-select v-model="splashTheme" style="width: 150px" @change="handleSplashThemeChange">
                <el-option :label="$t('settings.behavior.splashThemeCosmic')" value="cosmic" />
                <el-option :label="$t('settings.behavior.splashThemeEthereal')" value="ethereal" />
                <el-option v-if="false" :label="$t('settings.behavior.splashThemeMolten')" value="molten" />
                <el-option v-if="false" :label="$t('settings.behavior.splashThemeCyber')" value="cyber" />
                <el-option v-if="false" :label="$t('settings.behavior.splashThemeAbyss')" value="abyss" />
                <el-option v-if="false" :label="$t('settings.behavior.splashThemePrism')" value="prism" />
                <el-option :label="$t('settings.behavior.splashThemeEmerald')" value="emerald" />
                <el-option v-if="false" :label="$t('settings.behavior.splashThemeBrass')" value="brass" />
                <el-option :label="$t('settings.behavior.splashThemeSanctum')" value="sanctum" />
                <el-option :label="$t('settings.behavior.splashThemeSilicon')" value="silicon" />
                <el-option v-if="false" :label="$t('settings.behavior.splashThemeSakura')" value="sakura" />
                <el-option :label="$t('settings.behavior.splashThemeChronos')" value="chronos" />
              </el-select>
            </div>
          </div>

          <h3 class="subsection-title">{{ $t('settings.behavior.systemTray') }}</h3>
          <div class="setting-group">
            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.behavior.showTrayIcon') }}</span>
                <span class="setting-desc">{{ $t('settings.behavior.showTrayIconDesc') }}</span>
              </div>
              <el-switch v-model="showTrayIcon" @change="handleShowTrayIconChange" />
            </div>

            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.behavior.minimizeToTray') }}</span>
                <span class="setting-desc">{{ $t('settings.behavior.minimizeToTrayDesc') }}</span>
              </div>
              <el-switch v-model="minimizeToTray" :disabled="!showTrayIcon" @change="handleMinimizeToTrayChange" />
            </div>

            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.behavior.closeToTray') }}</span>
                <span class="setting-desc">{{ $t('settings.behavior.closeToTrayDesc') }}</span>
              </div>
              <el-switch v-model="closeToTray" :disabled="!showTrayIcon" @change="handleCloseToTrayChange" />
            </div>
          </div>
        </div>
      </el-tab-pane>

      <!-- 音乐库设置 -->
      <el-tab-pane :label="$t('settings.library.title')">
        <template #label>
          <span class="tab-label">
            <el-icon><Folder /></el-icon>
            {{ $t('settings.library.title') }}
          </span>
        </template>

        <div class="settings-content">
          <h2 class="section-title">{{ $t('settings.library.sectionTitle') }}</h2>

          <div class="setting-group">
            <div class="folder-list">
              <div v-for="folder in settingsStore.musicFolders" :key="folder" class="folder-item craft-surface">
                <el-icon class="folder-icon"><FolderOpened /></el-icon>
                <span class="folder-path truncate" :title="folder">{{ folder }}</span>
                <el-button text type="danger" @click="handleRemoveFolder(folder)">
                  <el-icon><Close /></el-icon>
                </el-button>
              </div>
              <div v-if="settingsStore.musicFolders.length === 0" class="empty-folders craft-surface">
                {{ $t('settings.library.emptyFolders') }}
              </div>
            </div>
            <div class="folder-actions">
              <el-button @click="handleAddFolder">
                <el-icon><Plus /></el-icon>
                {{ $t('settings.library.addFolder') }}
              </el-button>
              <el-button type="primary" @click="handleScanAll" :loading="isScanning">
                <el-icon><Refresh /></el-icon>
                {{ $t('settings.library.scanAll') }}
              </el-button>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <!-- 关于 -->
      <el-tab-pane :label="$t('settings.about.title')">
        <template #label>
          <span class="tab-label">
            <el-icon><InfoFilled /></el-icon>
            {{ $t('settings.about.title') }}
          </span>
        </template>

        <div class="settings-content">
          <h2 class="section-title">{{ $t('settings.about.sectionTitle') }}</h2>

          <div class="about-info craft-surface">
            <div class="about-brand-row">
              <div class="about-emblem" aria-hidden="true">
                <img
                  :src="appLogoUrl"
                  :alt="$t('settings.about.appName')"
                  class="about-logo-img"
                  draggable="false"
                />
              </div>
              <div>
                <div class="app-name gradient-text">{{ $t('settings.about.appName') }}</div>
                <p class="app-desc">{{ $t('settings.about.description') }}</p>
              </div>
            </div>

            <div class="tech-stack">
              <span class="tech-tag">Electron</span>
              <span class="tech-tag">Vue 3</span>
              <span class="tech-tag">TypeScript</span>
              <span class="tech-tag">Element Plus</span>
              <span class="tech-tag">SQLite</span>
            </div>
          </div>

          <h3 class="subsection-title">{{ $t('settings.about.contactUs') }}</h3>
          <div class="setting-group">
            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.about.author') }}</span>
                <span class="setting-desc">{{ $t('settings.about.authorDesc') }}</span>
              </div>
              <span class="contact-value">yeflyleaf</span>
            </div>

            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.about.github') }}</span>
                <span class="setting-desc">{{ $t('settings.about.githubDesc') }}</span>
              </div>
              <el-button type="primary" link @click="handleOpenGitHub">
                <el-icon><Link /></el-icon>
                {{ $t('settings.about.visitGitHub') }}
              </el-button>
            </div>

            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.about.license') }}</span>
                <span class="setting-desc">{{ $t('settings.about.licenseDesc') }}</span>
              </div>
              <span class="contact-value license-tag">AGPL-3.0</span>
            </div>
          </div>

          <h3 class="subsection-title">{{ $t('settings.about.other') }}</h3>
          <div class="setting-group">
            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.about.userDataPath') }}</span>
                <span class="setting-desc">{{ $t('settings.about.userDataPathDesc') }}</span>
              </div>
              <span class="contact-value user-data-path">{{ $t('settings.about.userDataPathValue') }}</span>
            </div>

            <div class="setting-item craft-surface">
              <div class="setting-label">
                <span>{{ $t('settings.about.resetSettings') }}</span>
                <span class="setting-desc">{{ $t('settings.about.resetSettingsDesc') }}</span>
              </div>
              <el-button type="danger" plain @click="handleResetSettings">
                {{ $t('settings.about.resetSettings') }}
              </el-button>
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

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
import { hexToRgbTuple, normalizeHexColor, resolveOrbitalContrastPalette, STUDIO_PALETTES } from '@/utils/palettes'
import {
  Close,
  Folder,
  FolderOpened,
  InfoFilled,
  Link,
  Monitor,
  Operation,
  Plus,
  Refresh,
  Switch
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const settingsStore = useSettingsStore()
const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const { selectFolder, resetAndScanAllFolders } = useIpc()

const isScanning = ref(false)
const showHomeCustomizeDialog = ref(false)

const studioThemes: { value: Theme; labelKey: string }[] = [
  { value: 'dark', labelKey: 'settings.appearance.themeDark' },
  { value: 'light', labelKey: 'settings.appearance.themeLight' }
]

const sceneThemes: { value: Theme; labelKey: string; previewGradient: string; accentGlow: string; accentHex: string }[] = [
  {
    value: 'interstellar',
    labelKey: 'settings.appearance.themeInterstellar',
    previewGradient: 'linear-gradient(135deg, #060814 0%, #111b3a 60%, #1e1b4b 100%)',
    accentGlow: 'radial-gradient(circle, rgba(0, 242, 254, 0.45), transparent 70%)',
    accentHex: '#00f2fe'
  },
  {
    value: 'gothic',
    labelKey: 'settings.appearance.themeGothic',
    previewGradient: 'linear-gradient(135deg, #080709 0%, #261219 60%, #1a1410 100%)',
    accentGlow: 'radial-gradient(circle, rgba(197, 160, 89, 0.45), transparent 70%)',
    accentHex: '#c5a059'
  },
  {
    value: 'papercut',
    labelKey: 'settings.appearance.themePapercut',
    previewGradient: 'linear-gradient(135deg, #1a1c29 0%, #2d2642 60%, #45282c 100%)',
    accentGlow: 'radial-gradient(circle, rgba(255, 236, 179, 0.4), transparent 70%)',
    accentHex: '#ffecb3'
  },
  {
    value: 'quantum',
    labelKey: 'settings.appearance.themeQuantum',
    previewGradient: 'linear-gradient(135deg, #020c1b 0%, #062140 60%, #1f0a47 100%)',
    accentGlow: 'radial-gradient(circle, rgba(0, 240, 255, 0.45), transparent 70%)',
    accentHex: '#00f0ff'
  },
  {
    value: 'sugarland',
    labelKey: 'settings.appearance.themeSugarland',
    previewGradient: 'linear-gradient(135deg, #ffe3ee 0%, #fff0f7 55%, #dfffea 100%)',
    accentGlow: 'radial-gradient(circle, rgba(255, 107, 157, 0.42), transparent 70%)',
    accentHex: '#ff6b9d'
  },
  {
    value: 'wasteland',
    labelKey: 'settings.appearance.themeWasteland',
    previewGradient: 'linear-gradient(135deg, #1a0f0f 0%, #3b2019 55%, #1d322e 100%)',
    accentGlow: 'radial-gradient(circle, rgba(255, 112, 67, 0.45), transparent 70%)',
    accentHex: '#ff7043'
  }
]

const allThemeOptions = [...studioThemes, ...sceneThemes.map((s) => ({ value: s.value, labelKey: s.labelKey }))]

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

const isSceneThemeActive = computed(() => theme.value !== 'dark' && theme.value !== 'light')
const isLightStudio = computed(() => theme.value === 'light')
const isCoverAccentOverriding = computed(() => {
  return !isSceneThemeActive.value && dynamicCoverAccent.value && Boolean(activeCoverPalette.value)
})

const displayPaletteOptions = computed(() => {
  return STUDIO_PALETTES.map((item) => {
    const pair = isLightStudio.value ? item.light : item.dark
    return {
      value: item.value,
      labelKey: item.labelKey,
      primary: pair.primary,
      accent: pair.accent
    }
  })
})

const currentCoverUrl = computed(() => {
  const path = playerStore.currentSong?.cover_path
  return path && path.length > 5 ? `local-image://${path.replace(/\\/g, '/')}` : ''
})

const orbitalPreviewVars = computed(() => {
  const p = resolveOrbitalContrastPalette(
    theme.value,
    activeColorState.value.primaryHex,
    activeColorState.value.accentHex
  )
  return {
    '--sil-orbital-primary': p.primaryHex,
    '--sil-orbital-accent': p.accentHex,
    '--sil-orbital-primary-rgb': p.primaryRgb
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

const syncLocalStateFromStore = () => {
  theme.value = settingsStore.theme
  quickSwitchThemes.value = [...settingsStore.quickSwitchThemes]
  accentPalette.value = settingsStore.accentPalette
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

onMounted(() => {
  syncLocalStateFromStore()
})

watch(
  () =>
    [
      settingsStore.theme,
      settingsStore.accentPalette,
      settingsStore.customPrimaryColor,
      settingsStore.customAccentColor,
      settingsStore.dynamicCoverAccent,
      settingsStore.ambientBackground,
      settingsStore.ambientStyle,
      settingsStore.ambientIntensity,
      settingsStore.dockStyle,
      settingsStore.navLayout
    ] as const,
  ([newTheme, newPal, newCp, newCa, newDyn, newAmb, newAmbStyle, newAmbInt, newDock, newNav]) => {
    theme.value = newTheme
    accentPalette.value = newPal
    customPrimaryColor.value = newCp
    customAccentColor.value = newCa
    dynamicCoverAccent.value = newDyn
    ambientBackground.value = newAmb
    ambientStyle.value = newAmbStyle
    ambientIntensity.value = newAmbInt
    dockStyle.value = newDock
    navLayout.value = newNav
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

const handlePaletteChange = async (value: AccentPalette) => {
  accentPalette.value = value
  const hadCoverOverride = dynamicCoverAccent.value
  if (hadCoverOverride) {
    dynamicCoverAccent.value = false
  }
  await settingsStore.saveSettings({
    accentPalette: value,
    ...(hadCoverOverride ? { dynamicCoverAccent: false } : {})
  })
  if (isSceneThemeActive.value) {
    ElMessage.info(t('settings.appearance.paletteSavedSceneHint'))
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
  accentPalette.value = 'custom'
  dynamicCoverAccent.value = false
  await settingsStore.saveSettings({
    accentPalette: 'custom',
    customPrimaryColor: hex,
    dynamicCoverAccent: false
  })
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
  accentPalette.value = 'custom'
  dynamicCoverAccent.value = false
  await settingsStore.saveSettings({
    accentPalette: 'custom',
    customAccentColor: hex,
    dynamicCoverAccent: false
  })
}

const handleSwapCustomColors = async () => {
  const nextPrimary = customAccentColor.value
  const nextAccent = customPrimaryColor.value
  customPrimaryColor.value = nextPrimary
  customAccentColor.value = nextAccent
  accentPalette.value = 'custom'
  dynamicCoverAccent.value = false
  await settingsStore.saveSettings({
    accentPalette: 'custom',
    customPrimaryColor: nextPrimary,
    customAccentColor: nextAccent,
    dynamicCoverAccent: false
  })
}

const handleDynamicCoverAccentChange = async (value: boolean) => {
  dynamicCoverAccent.value = value
  await settingsStore.saveSettings({ dynamicCoverAccent: value })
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
  height: 100%;
  display: flex;
  flex-direction: column;
}

.settings-hero {
  margin-bottom: $spacing-lg;

  .page-title {
    font-size: $font-size-xl;
    font-weight: $font-weight-bold;
    margin-bottom: 4px;
  }

  .page-subtitle {
    font-size: $font-size-xs;
    color: $text-muted;
  }
}

.settings-tabs {
  flex: 1;
  height: 0;

  :deep(.el-tabs__header.is-left) {
    margin-right: 20px;
    border-right: none;
  }

  :deep(.el-tabs__nav-wrap::after),
  :deep(.el-tabs__active-bar) {
    display: none;
  }

  :deep(.el-tabs__item) {
    font-size: $font-size-sm;
    height: 42px;
    line-height: 42px;
    padding: 0 18px;
    margin-bottom: 6px;
    border-radius: 9999px;
    color: $text-secondary;
    justify-content: flex-start;
    transition: all 0.2s ease;

    &:hover {
      color: $text-primary;
      background: var(--bg-hover);
    }

    &.is-active {
      color: $primary-color;
      font-weight: $font-weight-semibold;
      background: rgba(var(--primary-color-rgb), 0.16);
      box-shadow: inset 0 0 0 1px rgba(var(--primary-color-rgb), 0.34);
    }
  }

  :deep(.el-tabs__content) {
    height: 100%;
    overflow-y: auto;
    padding-right: 8px;
  }
}

.tab-label {
  display: flex;
  align-items: center;
  gap: 9px;
}

.settings-content {
  max-width: 860px;
  padding-bottom: $spacing-xl;
}

.section-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  margin-bottom: $spacing-md;
}

.subsection-title {
  font-size: $font-size-md;
  font-weight: $font-weight-semibold;
  margin: 24px 0 12px;
  color: $text-primary;
}

.studio-block {
  padding: 20px;
  border-radius: var(--surface-radius-lg);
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
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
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
  grid-template-columns: repeat(2, 1fr);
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
    height: 76px;
    border-radius: 12px;
    padding: 8px;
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
      width: 24px;
      height: 24px;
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
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

@media (max-width: 780px) {
  .scene-theme-grid {
    grid-template-columns: repeat(2, 1fr);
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
    height: 58px;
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

  .scene-caption {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 4px 2px;
    font-size: $font-size-xs;
    font-weight: $font-weight-medium;
    color: $text-primary;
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
    min-width: 220px;
  }

  .scene-notice-actions {
    display: flex;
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
      background: $gradient-primary;
      border-color: transparent;
      color: #ffffff;
    }
  }
}

.color-preview-stage {
  position: relative;
  height: 84px;
  border-radius: 18px;
  border: 1px solid var(--surface-border);
  background: rgba(var(--bg-primary-rgb), 0.52);
  overflow: hidden;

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
    height: 100%;
    padding: 0 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
  }

  .preview-source-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .preview-source-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    width: fit-content;
    padding: 3px 10px;
    border-radius: 9999px;
    background: rgba(var(--bg-secondary-rgb), 0.68);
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
    align-items: center;
    gap: 8px;
  }

  .hex-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 8px;
    border-radius: 9999px;
    background: rgba(var(--bg-secondary-rgb), 0.56);
    font-family: 'Consolas', 'Monaco', monospace;
    font-size: 11px;
    color: $text-secondary;

    i {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }
  }

  .preview-ui-sample {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 12px;
    border-radius: 9999px;
    background: rgba(var(--bg-secondary-rgb), 0.68);
    border: 1px solid var(--surface-border);

    .sample-pill {
      width: 44px;
      height: 12px;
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

.cover-override-hint {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 10px;
  padding: 4px 12px;
  border-radius: 9999px;
  background: rgba(var(--primary-color-rgb), 0.12);
  border: 1px solid rgba(var(--primary-color-rgb), 0.25);
  font-size: 11px;
  color: $text-secondary;

  .override-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--primary-color);
  }
}

.palette-orbs {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(76px, 1fr));
  gap: 10px;

  &.dimmed {
    opacity: 0.55;
  }
}

.palette-orb-btn {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 9px 8px;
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

  &.overridden {
    border-style: dashed;
    border-color: rgba(var(--primary-color-rgb), 0.38);
  }

  &.active {
    border-color: rgba(var(--primary-color-rgb), 0.6);
    background: rgba(var(--primary-color-rgb), 0.15);

    .orb-swatch {
      box-shadow: 0 0 0 3px var(--surface-bg-elevated), 0 0 16px rgba(var(--primary-color-rgb), 0.65);
    }

    .orb-label {
      color: $primary-color;
      font-weight: $font-weight-semibold;
    }
  }

  .orb-swatch {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.2);
    transition: box-shadow 0.2s ease, transform 0.2s ease;
  }

  .custom-conic-swatch {
    background: conic-gradient(from 0deg, #f43f5e, #f59e0b, #10b981, #38bdf8, #8b5cf6, #ec4899, #f43f5e);
  }

  .orb-label {
    font-size: 11px;
    color: $text-secondary;
    white-space: nowrap;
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
.ambient-detail-panel.dimmed {
  opacity: 0.52;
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

// ==================== 3. 工艺与布局剪影卡 ====================
.silhouette-grid {
  display: grid;
  gap: 10px;

  &.cols-2 {
    grid-template-columns: repeat(2, 1fr);
  }

  &.cols-3 {
    grid-template-columns: repeat(3, 1fr);
  }

  &.cols-4 {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (max-width: 720px) {
  .silhouette-grid.cols-4 {
    grid-template-columns: repeat(2, 1fr);
  }
}

.dual-layout-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

@media (max-width: 980px) {
  .dual-layout-row {
    grid-template-columns: 1fr;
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
    background: radial-gradient(circle, #181a28 32%, #0a0c14 100%);
    border: 2px solid var(--sil-orbital-primary, var(--primary-color));
    box-shadow: 0 0 12px rgba(var(--sil-orbital-primary-rgb, var(--primary-color-rgb)), 0.72);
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

// ==================== 分段器 & 通用设置项 ====================
.segmented-pills,
.style-chips {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px;
  border-radius: 9999px;
  background: rgba(var(--bg-secondary-rgb), 0.38);
  border: 1px solid var(--surface-border);
}

.style-chips {
  border-radius: 16px;
  padding: 6px;
}

.seg-pill,
.style-chip {
  padding: 6px 14px;
  border: none;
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
    background: $gradient-primary;
    color: #ffffff;
    box-shadow: 0 4px 12px -4px rgba(var(--primary-color-rgb), 0.6);
  }
}

.inline-setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.setting-divider {
  height: 1px;
  background: var(--border-color-light);
  margin: 16px 0;
}

.slider-control {
  width: 220px;

  &.wide {
    width: 260px;
  }
}

.pair-selects {
  display: flex;
  gap: 8px;
}

.setting-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 18px;
  border-radius: var(--surface-radius);
  transition: border-color 0.2s ease, transform 0.2s ease;

  &:hover {
    border-color: var(--border-color-active);
  }

  &.block {
    display: block;

    .setting-control {
      margin-top: $spacing-md;
    }
  }
}

.setting-label {
  display: flex;
  flex-direction: column;
  gap: 3px;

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

.mt-2 {
  margin-top: $spacing-sm;
}
.mt-3 {
  margin-top: 12px;
}
.mt-4 {
  margin-top: 18px;
}

.folder-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.folder-item {
  display: flex;
  align-items: center;
  gap: $spacing-md;
  padding: 10px 14px;
  border-radius: 14px;

  .folder-icon {
    font-size: 20px;
    color: $primary-color;
  }

  .folder-path {
    flex: 1;
    font-size: $font-size-sm;
    color: $text-secondary;
  }
}

.empty-folders {
  padding: $spacing-lg;
  text-align: center;
  color: $text-muted;
  border-radius: var(--surface-radius);
}

.folder-actions {
  display: flex;
  gap: $spacing-sm;
}

.about-info {
  margin-bottom: $spacing-xl;
  padding: 22px;
  border-radius: var(--surface-radius-lg);

  .about-brand-row {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 16px;
  }

  .about-emblem {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
    border: 1.5px solid rgba(var(--primary-color-rgb), 0.35);
    box-shadow: 0 6px 20px -6px rgba(var(--primary-color-rgb), 0.45);

    .about-logo-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  }

  .app-name {
    font-size: $font-size-xl;
    font-weight: $font-weight-bold;
    margin-bottom: 4px;
  }

  .app-desc {
    color: $text-secondary;
    font-size: $font-size-sm;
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
}

.contact-value {
  font-size: $font-size-sm;
  color: $text-primary;
  font-weight: $font-weight-medium;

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
    padding: 5px 10px;
    border-radius: 10px;
    border: 1px solid var(--surface-border);
  }
}
</style>
