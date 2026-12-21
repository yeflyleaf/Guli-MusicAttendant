<template>
  <div
    class="orbital-home"
    :class="{
      'is-light': isLightTheme,
      'has-orbital-dock': settingsStore.dockStyle === 'orbital',
      'is-playing': isActivelyPlaying
    }"
  >
    <!-- 顶部星历地平线栏 -->
    <header class="orbital-horizon-bar">
      <div class="horizon-brand">
        <div class="horizon-eyebrow-row">
          <span class="horizon-orbit-badge" :class="{ live: isActivelyPlaying }" aria-hidden="true">
            <span class="badge-orbit-core"></span>
          </span>
          <span class="horizon-eyebrow">{{ $t('home.orbital.eyebrow') }}</span>
          <span class="horizon-state-pill" :class="{ live: isActivelyPlaying }">
            {{ isActivelyPlaying ? $t('home.orbital.nowOrbiting') : $t('home.orbital.standbyOrbit') }}
          </span>
        </div>
        <h1 class="horizon-greeting gradient-text">{{ greetingText }}</h1>
      </div>

      <div class="horizon-actions">
        <button
          v-if="libraryStore.allMusic.length > 0"
          type="button"
          class="horizon-btn horizon-btn-primary"
          @click="handleSpinRandom"
        >
          <el-icon><Refresh /></el-icon>
          <span>{{ $t('home.spinRandom') }}</span>
        </button>

        <button
          type="button"
          class="horizon-btn horizon-btn-ghost craft-surface"
          @click="emit('openCustomize')"
        >
          <el-icon><Operation /></el-icon>
          <span>{{ $t('home.customize') }}</span>
        </button>
      </div>
    </header>

    <!-- 空音乐库星象引导台 -->
    <section v-if="libraryStore.musicCount === 0" class="orbital-empty-observatory">
      <div class="empty-observatory-card craft-surface">
        <div class="empty-astrolabe-emblem" aria-hidden="true">
          <svg class="empty-rings-svg" viewBox="0 0 180 180" fill="none">
            <circle
              cx="90"
              cy="90"
              r="82"
              stroke="currentColor"
              stroke-opacity="0.22"
              stroke-width="1"
              stroke-dasharray="4 7"
            />
            <circle cx="90" cy="90" r="62" stroke="currentColor" stroke-opacity="0.34" stroke-width="1.2" />
            <circle cx="152" cy="90" r="4" fill="currentColor" fill-opacity="0.7" />
          </svg>
          <div class="empty-core-icon">
            <el-icon><FolderAdd /></el-icon>
          </div>
        </div>
        <h2 class="empty-title">{{ $t('home.quickStartTitle') }}</h2>
        <p class="empty-desc">{{ $t('home.quickStartDesc') }}</p>
        <el-button type="primary" size="large" @click="handleAddFolder">
          <el-icon><Plus /></el-icon>
          <span>{{ $t('home.addMusicFolder') }}</span>
        </el-button>
      </div>
    </section>

    <!-- 可自由排序与显隐的星轨主页模块 -->
    <template v-for="modId in visibleModules" :key="modId">
      <!-- 1. 星轨星图主舞台 (Celestial Astrolabe Observatory Arena) -->
      <section v-if="modId === 'hero' && libraryStore.musicCount > 0" class="orbital-section orbital-arena-section">
        <div class="arena-theater craft-surface">
          <!-- 背景星轨装饰几何 -->
          <div class="arena-ambient-glow" aria-hidden="true"></div>
          <svg class="arena-astrolabe-bg" viewBox="0 0 920 380" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="orbitalHomeHaloGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="var(--primary-color)" stop-opacity="0.55" />
                <stop offset="50%" stop-color="var(--accent-color)" stop-opacity="0.35" />
                <stop offset="100%" stop-color="var(--primary-color)" stop-opacity="0.55" />
              </linearGradient>
            </defs>
            <line
              x1="40"
              y1="190"
              x2="880"
              y2="190"
              stroke="url(#orbitalHomeHaloGrad)"
              stroke-width="1"
              stroke-opacity="0.24"
              stroke-dasharray="3 8"
            />
            <g class="astrolabe-outer-spin" :class="{ spinning: isActivelyPlaying && !isLowMemoryMode }">
              <circle
                cx="460"
                cy="190"
                r="176"
                stroke="url(#orbitalHomeHaloGrad)"
                stroke-width="1"
                stroke-opacity="0.32"
                stroke-dasharray="5 9"
              />
              <circle cx="460" cy="14" r="3" fill="var(--primary-color)" fill-opacity="0.7" />
              <circle cx="460" cy="366" r="2.5" fill="var(--accent-color)" fill-opacity="0.7" />
            </g>
            <circle
              cx="460"
              cy="190"
              r="142"
              stroke="url(#orbitalHomeHaloGrad)"
              stroke-width="1"
              stroke-opacity="0.22"
            />
          </svg>

          <div class="arena-grid">
            <!-- 左翼：声轨遥测与实时播放控制 -->
            <div class="arena-telemetry-wing">
              <div class="wing-meta-row">
                <span class="wing-status-chip">
                  <span class="chip-pulse" :class="{ live: isActivelyPlaying }"></span>
                  <span>{{ playerStore.currentSong ? $t('home.orbital.nowOrbiting') : $t('home.orbital.standbyOrbit') }}</span>
                </span>
                <span v-if="audioSpecLabel" class="wing-spec-chip" dir="ltr">
                  {{ audioSpecLabel }}
                </span>
              </div>

              <template v-if="playerStore.currentSong">
                <h2 class="arena-song-title line-clamp-2" dir="auto" v-tooltip="formatTrackTitle(playerStore.currentSong.title)">
                  {{ formatTrackTitle(playerStore.currentSong.title) }}
                </h2>
                <p class="arena-song-meta truncate" dir="auto">
                  <span>{{ formatArtist(playerStore.currentSong.artist) }}</span>
                  <template v-if="playerStore.currentSong.album">
                    <span class="meta-dot">·</span>
                    <span>{{ formatAlbum(playerStore.currentSong.album) }}</span>
                  </template>
                </p>

                <!-- 交互式星轨进度条 -->
                <div class="arena-progress-block" dir="ltr">
                  <div
                    :ref="setTrackRef"
                    class="arena-scrub-bar"
                    :class="{ dragging: isScrubbing }"
                    role="slider"
                    tabindex="0"
                    :aria-label="$t('home.orbital.clickToSeek')"
                    :aria-valuemin="0"
                    :aria-valuemax="Math.round(playerStore.duration || 0)"
                    :aria-valuenow="Math.round(displayCurrentTime || 0)"
                    v-tooltip="$t('home.orbital.clickToSeek')"
                    @pointerdown="handlePointerDown"
                    @keydown="handleKeydown"
                  >
                    <div class="scrub-track-rail">
                      <div class="scrub-track-fill" :style="{ width: `${displayProgress}%` }">
                        <span class="scrub-star-head"></span>
                      </div>
                    </div>
                  </div>
                  <div class="arena-time-readout">
                    <span>{{ formatDuration(displayCurrentTime) }}</span>
                    <span>{{ formatDuration(playerStore.duration) }}</span>
                  </div>
                </div>

                <!-- 主控星环按钮组 -->
                <div class="arena-controls-row">
                  <button type="button" class="arena-primary-cta" @click="playerStore.togglePlay">
                    <el-icon>
                      <VideoPause v-if="playerStore.isPlaying" />
                      <VideoPlay v-else />
                    </el-icon>
                    <span>{{ playerStore.isPlaying ? $t('player.pause') : $t('player.play') }}</span>
                  </button>

                  <div class="arena-circle-tools">
                    <el-tooltip :content="$t('player.previous')" placement="top" :show-after="250">
                      <button
                        type="button"
                        class="arena-circle-btn"
                        :disabled="!playerStore.hasPrevious"
                        :aria-label="$t('player.previous')"
                        @click="playerStore.previous"
                      >
                        <el-icon><CaretLeft /></el-icon>
                      </button>
                    </el-tooltip>

                    <el-tooltip :content="$t('player.next')" placement="top" :show-after="250">
                      <button
                        type="button"
                        class="arena-circle-btn"
                        :disabled="!playerStore.hasNext"
                        :aria-label="$t('player.next')"
                        @click="playerStore.next"
                      >
                        <el-icon><CaretRight /></el-icon>
                      </button>
                    </el-tooltip>

                    <el-tooltip :content="$t('nav.favorites')" placement="top" :show-after="250">
                      <button
                        type="button"
                        class="arena-circle-btn"
                        :class="{ 'is-fav': playerStore.isFavorite }"
                        :aria-label="$t('nav.favorites')"
                        @click="handleToggleCurrentFavorite"
                      >
                        <el-icon>
                          <StarFilled v-if="playerStore.isFavorite" />
                          <Star v-else />
                        </el-icon>
                      </button>
                    </el-tooltip>

                    <el-tooltip :content="$t('nav.lyrics')" placement="top" :show-after="250">
                      <button
                        type="button"
                        class="arena-circle-btn"
                        :class="{ active: playerStore.showLyrics }"
                        :aria-label="$t('nav.lyrics')"
                        @click="playerStore.toggleLyrics"
                      >
                        <el-icon><LyricsStageIcon /></el-icon>
                      </button>
                    </el-tooltip>
                  </div>
                </div>
              </template>

              <template v-else>
                <h2 class="arena-song-title">{{ $t('home.idleHeroTitle') }}</h2>
                <p class="arena-song-meta">{{ $t('home.idleHeroDesc') }}</p>
                <div class="arena-controls-row">
                  <button type="button" class="arena-primary-cta" @click="handleSpinRandom">
                    <el-icon><VideoPlay /></el-icon>
                    <span>{{ $t('home.spinRandom') }}</span>
                  </button>
                  <button type="button" class="arena-ghost-cta" @click="router.push('/local-music')">
                    <el-icon><Headset /></el-icon>
                    <span>{{ $t('nav.localMusic') }}</span>
                  </button>
                </div>
              </template>
            </div>

            <!-- 中央：天体专辑星盘 + 环绕伴星 -->
            <div class="arena-planet-stage">
              <div class="planet-corona" aria-hidden="true"></div>

              <!-- 246x246 径向进度环 SVG -->
              <svg class="planet-ring-svg" viewBox="0 0 246 246" aria-hidden="true">
                <defs>
                  <linearGradient id="orbitalHomeRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="var(--primary-color)" />
                    <stop offset="100%" stop-color="var(--accent-color)" />
                  </linearGradient>
                </defs>

                <!-- 刻度外环 -->
                <circle
                  cx="123"
                  cy="123"
                  r="118"
                  fill="none"
                  stroke="var(--primary-color)"
                  stroke-opacity="0.34"
                  stroke-width="1"
                  stroke-dasharray="2 7"
                />

                <!-- 进度底轨 -->
                <circle
                  class="planet-ring-track"
                  cx="123"
                  cy="123"
                  :r="RING_RADIUS"
                  fill="none"
                  stroke-width="3.5"
                />

                <!-- 实时播放弧 -->
                <circle
                  class="planet-ring-progress"
                  cx="123"
                  cy="123"
                  :r="RING_RADIUS"
                  fill="none"
                  stroke="url(#orbitalHomeRingGrad)"
                  stroke-width="4"
                  stroke-linecap="round"
                  :stroke-dasharray="RING_CIRCUMFERENCE"
                  :stroke-dashoffset="ringDashOffset"
                  transform="rotate(-90 123 123)"
                />

                <!-- 发光星标指针 -->
                <circle
                  v-if="playerStore.duration > 0"
                  class="planet-ring-knob"
                  :cx="knobPos.x"
                  :cy="knobPos.y"
                  r="4.5"
                />
              </svg>

              <!-- 4 颗对称外轨道伴星曲目 -->
              <div v-if="orbitSatellites.length > 0" class="planet-satellites-layer">
                <el-tooltip
                  v-for="(sat, idx) in orbitSatellites"
                  :key="sat.id"
                  :content="`${formatTrackTitle(sat.title)} · ${formatArtist(sat.artist)}`"
                  :placement="idx % 2 === 0 ? 'top' : 'bottom'"
                  :show-after="220"
                >
                  <button
                    type="button"
                    class="planet-satellite-moon"
                    :style="satellitePositions[idx]"
                    :aria-label="formatTrackTitle(sat.title)"
                    @click="handlePlay(sat)"
                  >
                    <img v-if="getCoverUrl(sat.cover_path)" :src="getCoverUrl(sat.cover_path)" alt="" loading="lazy" />
                    <el-icon v-else><Headset /></el-icon>
                    <span class="moon-play-overlay">
                      <el-icon><VideoPlay /></el-icon>
                    </span>
                  </button>
                </el-tooltip>
              </div>

              <!-- 中央黑胶行星盘 -->
              <button
                type="button"
                class="planet-disc-btn"
                :class="{ spinning: isActivelyPlaying && !isLowMemoryMode }"
                :aria-label="
                  playerStore.currentSong
                    ? playerStore.isPlaying
                      ? $t('player.pause')
                      : $t('player.play')
                    : $t('home.spinRandom')
                "
                @click="handlePlanetDiscClick"
              >
                <span class="planet-grooves" aria-hidden="true"></span>
                <span class="planet-sheen" aria-hidden="true"></span>
                <span class="planet-cover-frame">
                  <img v-if="currentCoverUrl" :src="currentCoverUrl" alt="" draggable="false" />
                  <span v-else class="planet-cover-placeholder">
                    <el-icon><Headset /></el-icon>
                  </span>
                </span>
                <span class="planet-hover-veil" aria-hidden="true">
                  <el-icon>
                    <VideoPause v-if="isActivelyPlaying" />
                    <VideoPlay v-else />
                  </el-icon>
                </span>
              </button>
            </div>

            <!-- 右翼：星轨诗行（同步歌词流） -->
            <OrbitalLyricsWing
              class="arena-lyrics-wing"
              :current-time="displayCurrentTime"
              :is-light="isLightTheme"
            />
          </div>
        </div>
      </section>

      <!-- 2. 星域遥测坐标带 (Orbital Telemetry Coordinate Ribbon) -->
      <section v-else-if="modId === 'stats'" class="orbital-section orbital-telemetry-section">
        <div class="telemetry-ribbon craft-surface">
          <button type="button" class="telemetry-cell" @click="router.push('/local-music')">
            <span class="telemetry-icon-ring">
              <el-icon><Headset /></el-icon>
            </span>
            <span class="telemetry-data">
              <span class="telemetry-value" dir="ltr">{{ libraryStore.musicCount }}</span>
              <span class="telemetry-label">{{ $t('nav.localMusic') }} · {{ $t('common.songs') }}</span>
            </span>
          </button>

          <button type="button" class="telemetry-cell" @click="router.push('/favorites')">
            <span class="telemetry-icon-ring accent">
              <el-icon><StarFilled /></el-icon>
            </span>
            <span class="telemetry-data">
              <span class="telemetry-value" dir="ltr">{{ libraryStore.favoriteCount }}</span>
              <span class="telemetry-label">{{ $t('common.favorites') }}</span>
            </span>
          </button>

          <button type="button" class="telemetry-cell" @click="router.push('/playlists')">
            <span class="telemetry-icon-ring">
              <el-icon><Tickets /></el-icon>
            </span>
            <span class="telemetry-data">
              <span class="telemetry-value" dir="ltr">{{ libraryStore.playlistCount }}</span>
              <span class="telemetry-label">{{ $t('common.playlists') }}</span>
            </span>
          </button>

          <button type="button" class="telemetry-cell" @click="router.push('/recently-played')">
            <span class="telemetry-icon-ring accent">
              <el-icon><Clock /></el-icon>
            </span>
            <span class="telemetry-data">
              <span class="telemetry-value telemetry-duration">{{ totalLibraryDurationText }}</span>
              <span class="telemetry-label">{{ $t('home.orbital.totalDuration') }}</span>
            </span>
          </button>
        </div>
      </section>

      <!-- 3. 星轨唱片回廊 (Orbital Vinyl Disc Carousel) -->
      <section v-else-if="modId === 'recent' && libraryStore.recentlyPlayed.length > 0" class="orbital-section">
        <div class="orbital-section-header">
          <div class="section-heading-group">
            <span class="heading-orbit-marker" aria-hidden="true"></span>
            <h2 class="orbital-section-title">{{ $t('home.orbital.recentOrbit') }}</h2>
          </div>

          <div class="section-right-tools">
            <div class="carousel-nav-group">
              <button
                type="button"
                class="carousel-arrow-btn craft-surface"
                :disabled="!canScrollLeft"
                aria-label="Scroll left"
                @click="scrollCarousel(-1)"
              >
                <el-icon><ArrowLeft /></el-icon>
              </button>
              <button
                type="button"
                class="carousel-arrow-btn craft-surface"
                :disabled="!canScrollRight"
                aria-label="Scroll right"
                @click="scrollCarousel(1)"
              >
                <el-icon><ArrowRight /></el-icon>
              </button>
            </div>

            <router-link to="/recently-played" class="orbital-view-all">
              <span>{{ $t('home.viewAll') }}</span>
              <el-icon><ArrowRight /></el-icon>
            </router-link>
          </div>
        </div>

        <div class="vinyl-carousel-shell">
          <div :ref="setCarouselRef" class="vinyl-carousel-track" @scroll="updateCarouselScrollState">
            <article
              v-for="song in libraryStore.recentlyPlayed.slice(0, 12)"
              :key="song.id"
              class="orbit-disc-item"
              :class="{
                active: playerStore.currentSong?.id === song.id,
                spinning: playerStore.currentSong?.id === song.id && isActivelyPlaying && !isLowMemoryMode
              }"
              @click="handlePlay(song)"
            >
              <div class="orbit-disc-platter">
                <span class="disc-platter-grooves" aria-hidden="true"></span>
                <div class="disc-platter-label">
                  <img
                    v-if="getCoverUrl(song.cover_path)"
                    :src="getCoverUrl(song.cover_path)"
                    alt=""
                    loading="lazy"
                  />
                  <div v-else class="disc-platter-placeholder">
                    <el-icon><Headset /></el-icon>
                  </div>
                </div>
                <span class="disc-spindle-hole" aria-hidden="true"></span>

                <div class="disc-hover-actions">
                  <button
                    type="button"
                    class="disc-mini-btn"
                    v-tooltip="$t('player.playNext')"
                    :aria-label="$t('player.playNext')"
                    @click.stop="handlePlayNext(song)"
                  >
                    <el-icon><Plus /></el-icon>
                  </button>
                  <span class="disc-center-play">
                    <el-icon>
                      <VideoPause v-if="playerStore.currentSong?.id === song.id && isActivelyPlaying" />
                      <VideoPlay v-else />
                    </el-icon>
                  </span>
                  <button
                    type="button"
                    class="disc-mini-btn"
                    :class="{ 'is-fav': song.is_favorite === 1 }"
                    v-tooltip="$t('nav.favorites')"
                    :aria-label="$t('nav.favorites')"
                    @click.stop="handleToggleFavorite(song)"
                  >
                    <el-icon>
                      <StarFilled v-if="song.is_favorite === 1" />
                      <Star v-else />
                    </el-icon>
                  </button>
                </div>
              </div>

              <div class="orbit-disc-caption">
                <div class="disc-title truncate" v-tooltip="formatTrackTitle(song.title)">
                  {{ formatTrackTitle(song.title) }}
                </div>
                <div class="disc-artist truncate" v-tooltip="formatArtist(song.artist)">
                  {{ formatArtist(song.artist) }}
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- 4. 挚爱星云观测舱 (Stardust Favorites Observatory Pod) -->
      <section v-else-if="modId === 'favorites' && libraryStore.favorites.length > 0" class="orbital-section">
        <div class="orbital-section-header">
          <div class="section-heading-group">
            <span class="heading-orbit-marker accent" aria-hidden="true"></span>
            <h2 class="orbital-section-title">{{ $t('home.orbital.favoriteNebula') }}</h2>
          </div>

          <router-link to="/favorites" class="orbital-view-all">
            <span>{{ $t('home.viewAll') }}</span>
            <el-icon><ArrowRight /></el-icon>
          </router-link>
        </div>

        <div class="nebula-observatory-grid">
          <!-- 左侧星云聚焦卡 -->
          <div class="nebula-spotlight-card craft-surface">
            <div
              v-if="featuredFavorite && getCoverUrl(featuredFavorite.cover_path)"
              class="spotlight-backdrop"
              :style="{ backgroundImage: `url(${getCoverUrl(featuredFavorite.cover_path)})` }"
              aria-hidden="true"
            ></div>
            <div class="spotlight-veil" aria-hidden="true"></div>

            <div class="spotlight-inner">
              <div class="spotlight-orb">
                <img
                  v-if="featuredFavorite && getCoverUrl(featuredFavorite.cover_path)"
                  :src="getCoverUrl(featuredFavorite.cover_path)"
                  alt=""
                  loading="lazy"
                />
                <div v-else class="spotlight-orb-placeholder">
                  <el-icon><StarFilled /></el-icon>
                </div>
                <span class="spotlight-orb-ring" aria-hidden="true"></span>
              </div>

              <div class="spotlight-copy">
                <span class="spotlight-count-tag" dir="ltr">
                  {{ libraryStore.favoriteCount }} {{ $t('common.favorites') }}
                </span>
                <h3 v-if="featuredFavorite" class="spotlight-track truncate">
                  {{ formatTrackTitle(featuredFavorite.title) }}
                </h3>
                <p v-if="featuredFavorite" class="spotlight-artist truncate">
                  {{ formatArtist(featuredFavorite.artist) }}
                </p>
              </div>

              <button type="button" class="spotlight-play-cta" @click="handlePlayAllFavorites">
                <el-icon><VideoPlay /></el-icon>
                <span>{{ $t('home.orbital.playAllFavorites') }}</span>
              </button>
            </div>
          </div>

          <!-- 右侧双列轨道挚爱控制台 -->
          <div class="nebula-tracks-pod craft-surface">
            <div class="nebula-tracks-grid">
              <div
                v-for="(song, idx) in libraryStore.favorites.slice(0, 6)"
                :key="song.id"
                class="nebula-track-row"
                :class="{ playing: playerStore.currentSong?.id === song.id }"
                @click="handlePlay(song)"
              >
                <div class="nebula-row-index" dir="ltr">
                  <div v-if="playerStore.currentSong?.id === song.id" class="row-eq-bars" :class="{ active: isActivelyPlaying }">
                    <span></span><span></span><span></span>
                  </div>
                  <span v-else>0{{ idx + 1 }}</span>
                </div>

                <div class="nebula-row-cover">
                  <img
                    v-if="getCoverUrl(song.cover_path)"
                    :src="getCoverUrl(song.cover_path)"
                    alt=""
                    loading="lazy"
                  />
                  <div v-else class="nebula-cover-placeholder">
                    <el-icon><Headset /></el-icon>
                  </div>
                </div>

                <div class="nebula-row-meta">
                  <div class="nebula-row-title truncate" v-tooltip="formatTrackTitle(song.title)">
                    {{ formatTrackTitle(song.title) }}
                  </div>
                  <div class="nebula-row-artist truncate" v-tooltip="formatArtist(song.artist)">
                    {{ formatArtist(song.artist) }}
                  </div>
                </div>

                <span class="nebula-row-duration" dir="ltr">{{ formatDuration(song.duration) }}</span>

                <div class="nebula-row-actions">
                  <button
                    type="button"
                    class="nebula-action-btn"
                    v-tooltip="$t('player.playNext')"
                    :aria-label="$t('player.playNext')"
                    @click.stop="handlePlayNext(song)"
                  >
                    <el-icon><Plus /></el-icon>
                  </button>
                  <button
                    type="button"
                    class="nebula-action-btn fav-active"
                    v-tooltip="$t('nav.favorites')"
                    :aria-label="$t('nav.favorites')"
                    @click.stop="handleToggleFavorite(song)"
                  >
                    <el-icon><StarFilled /></el-icon>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 5. 黑胶歌单唱片匣 (Orbital Vinyl Folio Shelf) -->
      <section v-else-if="modId === 'playlists' && libraryStore.playlists.length > 0" class="orbital-section">
        <div class="orbital-section-header">
          <div class="section-heading-group">
            <span class="heading-orbit-marker" aria-hidden="true"></span>
            <h2 class="orbital-section-title">{{ $t('home.orbital.playlistFolio') }}</h2>
          </div>

          <router-link to="/playlists" class="orbital-view-all">
            <span>{{ $t('home.viewAll') }}</span>
            <el-icon><ArrowRight /></el-icon>
          </router-link>
        </div>

        <div class="folio-playlists-grid">
          <div
            v-for="playlist in libraryStore.playlists.slice(0, 6)"
            :key="playlist.id"
            class="playlist-folio-card craft-surface"
            @click="router.push(`/playlist/${playlist.id}`)"
          >
            <div class="folio-sleeve-stage">
              <div class="folio-peeking-disc" aria-hidden="true">
                <span class="peeking-disc-ring"></span>
                <span class="peeking-disc-core"></span>
              </div>
              <div class="folio-sleeve-cover">
                <img
                  v-if="getCoverUrl(playlist.first_cover)"
                  :src="getCoverUrl(playlist.first_cover)"
                  alt=""
                  loading="lazy"
                />
                <div v-else class="folio-cover-placeholder">
                  <el-icon><Tickets /></el-icon>
                </div>
              </div>
            </div>

            <div class="folio-info">
              <h3 class="folio-name truncate" v-tooltip="playlist.name">{{ playlist.name }}</h3>
              <p class="folio-desc truncate">
                {{ playlist.description || formatDate(playlist.created_at) }}
              </p>
              <span class="folio-count-chip" dir="ltr">
                {{ playlist.song_count }} {{ $t('common.songs') }}
              </span>
            </div>

            <button
              type="button"
              class="folio-quick-play"
              v-tooltip="$t('localMusic.playAll')"
              :aria-label="$t('localMusic.playAll')"
              @click.stop="handleQuickPlayPlaylist(playlist)"
            >
              <el-icon><VideoPlay /></el-icon>
            </button>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import OrbitalLyricsWing from '@/components/Home/OrbitalLyricsWing.vue'
import { LyricsStageIcon } from '@/components/Icons/LyricsStageIcon'
import { useIpc } from '@/hooks/useIpc'
import { isLowMemoryMode } from '@/hooks/useMemoryOptimization'
import { useProgressScrub } from '@/hooks/useProgressScrub'
import { useLibraryStore } from '@/store/library.store'
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import type { Music } from '@/types/music'
import type { Playlist } from '@/types/playlist'
import {
  formatAlbum,
  formatArtist,
  formatBitrate,
  formatDate,
  formatDuration,
  formatSampleRate,
  formatTrackTitle
} from '@/utils/format'
import {
  ArrowLeft,
  ArrowRight,
  CaretLeft,
  CaretRight,
  Clock,
  FolderAdd,
  Headset,
  Operation,
  Plus,
  Refresh,
  Star,
  StarFilled,
  Tickets,
  VideoPause,
  VideoPlay
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { computed, nextTick, onMounted, onUnmounted, ref, watch, type ComponentPublicInstance } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const emit = defineEmits<{
  (e: 'openCustomize'): void
}>()

const RING_RADIUS = 108
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

const satellitePositions = [
  { '--sat-x': '-116px', '--sat-y': '-86px' },
  { '--sat-x': '-116px', '--sat-y': '86px' },
  { '--sat-x': '116px', '--sat-y': '-86px' },
  { '--sat-x': '116px', '--sat-y': '86px' }
] as const

const router = useRouter()
const { t } = useI18n()
const libraryStore = useLibraryStore()
const playerStore = usePlayerStore()
const settingsStore = useSettingsStore()
const { selectFolder, scanFolder } = useIpc()
const {
  setTrackRef,
  isScrubbing,
  displayProgress,
  displayCurrentTime,
  handlePointerDown,
  handleKeydown
} = useProgressScrub()

const isLightTheme = computed(() => {
  return settingsStore.theme === 'light' || settingsStore.theme === 'sugarland'
})

const isActivelyPlaying = computed(() => {
  return playerStore.isPlaying && !!playerStore.currentSong
})

const greetingText = computed(() => {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return t('home.greetingMorning')
  if (hour >= 12 && hour < 18) return t('home.greetingAfternoon')
  if (hour >= 18 && hour < 22) return t('home.greetingEvening')
  return t('home.greetingNight')
})

const visibleModules = computed(() => {
  const hidden = new Set(settingsStore.hiddenHomeModules)
  return settingsStore.homeModules.filter((id) => !hidden.has(id))
})

const getCoverUrl = (path?: string | null): string => {
  if (path && path.length > 5) {
    return `local-image://${path.replace(/\\/g, '/')}`
  }
  return ''
}

const currentCoverUrl = computed(() => getCoverUrl(playerStore.currentSong?.cover_path))

const ringDashOffset = computed(() => {
  return RING_CIRCUMFERENCE * (1 - displayProgress.value / 100)
})

const knobPos = computed(() => {
  const rad = (displayProgress.value / 100) * Math.PI * 2 - Math.PI / 2
  return {
    x: 123 + RING_RADIUS * Math.cos(rad),
    y: 123 + RING_RADIUS * Math.sin(rad)
  }
})

const audioSpecLabel = computed(() => {
  const song = playerStore.currentSong
  if (!song) return ''
  const parts: string[] = []
  if (song.format) parts.push(song.format.toUpperCase())
  if (song.sample_rate) parts.push(formatSampleRate(song.sample_rate))
  if (song.bitrate) parts.push(formatBitrate(song.bitrate))
  return parts.join(' · ')
})

const orbitSatellites = computed<Music[]>(() => {
  const currentId = playerStore.currentSong?.id
  const seen = new Set<number>()
  if (currentId !== undefined) seen.add(currentId)

  const result: Music[] = []
  const pools = [libraryStore.recentlyPlayed, libraryStore.favorites, libraryStore.allMusic]
  for (const pool of pools) {
    for (const song of pool) {
      if (seen.has(song.id)) continue
      seen.add(song.id)
      result.push(song)
      if (result.length >= 4) return result
    }
  }
  return result
})

const totalLibraryDurationText = computed(() => {
  let totalSec = 0
  for (const song of libraryStore.allMusic) {
    if (song.duration && Number.isFinite(song.duration) && song.duration > 0) {
      totalSec += song.duration
    }
  }
  if (totalSec >= 3600) {
    const hours = Math.floor(totalSec / 3600)
    const minutes = Math.floor((totalSec % 3600) / 60)
    return t('player.hoursMinutes', { hours, minutes })
  }
  const minutes = Math.max(0, Math.round(totalSec / 60))
  return t('player.minutesOnly', { minutes })
})

const featuredFavorite = computed<Music | null>(() => {
  const current = playerStore.currentSong
  if (current && current.is_favorite === 1) {
    return current
  }
  return libraryStore.favorites[0] ?? null
})

// ==================== 唱片回廊横向滚动状态 ====================
const carouselRef = ref<HTMLElement | null>(null)
const canScrollLeft = ref(false)
const canScrollRight = ref(false)
let carouselObserver: ResizeObserver | null = null

const setCarouselRef = (el: Element | ComponentPublicInstance | null) => {
  const htmlEl = el instanceof HTMLElement ? el : null
  if (carouselRef.value === htmlEl) return
  carouselRef.value = htmlEl
  carouselObserver?.disconnect()
  carouselObserver = null
  if (htmlEl && typeof ResizeObserver !== 'undefined') {
    carouselObserver = new ResizeObserver(updateCarouselScrollState)
    carouselObserver.observe(htmlEl)
  }
  nextTick(updateCarouselScrollState)
}

const updateCarouselScrollState = () => {
  const el = carouselRef.value
  if (!el) {
    canScrollLeft.value = false
    canScrollRight.value = false
    return
  }
  canScrollLeft.value = el.scrollLeft > 4
  canScrollRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 4
}

const scrollCarousel = (direction: -1 | 1) => {
  const el = carouselRef.value
  if (!el) return
  el.scrollBy({
    left: direction * 340,
    behavior: 'smooth'
  })
}

watch(
  () => libraryStore.recentlyPlayed.length,
  () => {
    nextTick(updateCarouselScrollState)
  }
)

onMounted(() => {
  nextTick(updateCarouselScrollState)
  window.addEventListener('resize', updateCarouselScrollState)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateCarouselScrollState)
  carouselObserver?.disconnect()
  carouselObserver = null
})

// ==================== 交互事件 ====================
const handleAddFolder = async () => {
  const folder = await selectFolder()
  if (!folder) return

  const success = await settingsStore.addMusicFolder(folder)
  if (!success) {
    ElMessage.error(t('common.error'))
    return
  }

  ElMessage.info(t('settings.library.scanning'))
  const result = await scanFolder(folder)
  if (result) {
    ElMessage.success(t('settings.library.scanComplete', { count: result.added }))
    await libraryStore.refreshMusic()
  }
}

const handleSpinRandom = () => {
  const pool = libraryStore.allMusic
  if (pool.length === 0) return
  const candidate = pool[Math.floor(Math.random() * pool.length)]
  if (candidate) {
    playerStore.setQueue(pool, pool.findIndex((s) => s.id === candidate.id))
  }
}

const handlePlanetDiscClick = () => {
  if (playerStore.currentSong) {
    playerStore.togglePlay()
  } else {
    handleSpinRandom()
  }
}

const handlePlay = (song: Music) => {
  playerStore.play(song)
}

const handlePlayNext = (song: Music) => {
  playerStore.insertPlayNext(song)
  ElMessage.success(t('player.playNextSuccess'))
}

const handleToggleFavorite = async (song: Music) => {
  await libraryStore.toggleFavorite(song.id)
}

const handleToggleCurrentFavorite = async () => {
  if (!playerStore.currentSong) return
  await libraryStore.toggleFavorite(playerStore.currentSong.id)
}

const handlePlayAllFavorites = () => {
  if (libraryStore.favorites.length === 0) return
  playerStore.setQueue(libraryStore.favorites, 0)
}

const handleQuickPlayPlaylist = async (playlist: Playlist) => {
  try {
    const songs = await window.electron.playlist.getMusic(playlist.id)
    if (songs.length > 0) {
      playerStore.setQueue(songs, 0)
    } else {
      router.push(`/playlist/${playlist.id}`)
    }
  } catch {
    router.push(`/playlist/${playlist.id}`)
  }
}
</script>

<style lang="scss" scoped>
.orbital-home {
  container-type: inline-size;
  container-name: orbital-home;
  min-height: 100%;
  padding-bottom: 56px;

  &.has-orbital-dock {
    padding-bottom: 220px;
  }
}

.orbital-section {
  margin-bottom: 28px;
}

// ==================== 顶部星历地平线栏 ====================
.orbital-horizon-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.horizon-brand {
  min-width: 0;
}

.horizon-eyebrow-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}

.horizon-orbit-badge {
  position: relative;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1.5px solid rgba(var(--primary-color-rgb), 0.55);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .badge-orbit-core {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--primary-color);
  }

  &.live {
    border-color: var(--primary-color);
    box-shadow: 0 0 10px rgba(var(--primary-color-rgb), 0.55);

    .badge-orbit-core {
      animation: orbit-pulse 1.8s ease-in-out infinite;
    }
  }
}

.horizon-eyebrow {
  font-size: 11px;
  font-weight: $font-weight-semibold;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $text-muted;
}

.horizon-state-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: $font-weight-medium;
  color: $text-secondary;
  background: rgba(var(--bg-secondary-rgb), 0.42);
  border: 1px solid var(--surface-border);

  &.live {
    color: var(--primary-color);
    background: rgba(var(--primary-color-rgb), 0.14);
    border-color: rgba(var(--primary-color-rgb), 0.34);
  }
}

.horizon-greeting {
  font-size: clamp(1.6rem, 2.5vw, 2.15rem);
  font-weight: $font-weight-bold;
  line-height: 1.16;
}

.horizon-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.horizon-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 16px;
  border-radius: 9999px;
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;

  &:hover {
    transform: translateY(-1px);
  }

  &.horizon-btn-primary {
    border: none;
    background: $gradient-primary;
    color: #ffffff;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.22);
    box-shadow: 0 8px 20px -8px rgba(var(--primary-color-rgb), 0.65);

    &:hover {
      box-shadow: var(--shadow-glow);
    }
  }

  &.horizon-btn-ghost {
    color: $text-primary;

    &:hover {
      border-color: var(--border-color-active);
    }
  }
}

// ==================== 空库星象引导 ====================
.orbital-empty-observatory {
  margin-top: 12px;
}

.empty-observatory-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 56px 32px;
  border-radius: var(--surface-radius-lg);

  .empty-astrolabe-emblem {
    position: relative;
    width: 148px;
    height: 148px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 18px;
    color: var(--primary-color);

    .empty-rings-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      animation: vinyl-spin 28s linear infinite;
    }

    .empty-core-icon {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      background: $gradient-card;
      border: 1px solid rgba(var(--primary-color-rgb), 0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32px;
      box-shadow: 0 0 28px -4px rgba(var(--primary-color-rgb), 0.38);
    }
  }

  .empty-title {
    font-size: $font-size-xl;
    font-weight: $font-weight-semibold;
    color: $text-primary;
    margin-bottom: 8px;
  }

  .empty-desc {
    color: $text-secondary;
    margin-bottom: 24px;
    max-width: 420px;
  }
}

// ==================== 1. 星轨星图主舞台 ====================
.arena-theater {
  position: relative;
  border-radius: var(--surface-radius-lg);
  padding: 26px 28px;
  overflow: hidden;
  border: 1px solid var(--surface-border);
}

.arena-ambient-glow {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 420px;
  height: 420px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(var(--primary-color-rgb), 0.2) 0%,
    rgba(var(--accent-color-rgb), 0.1) 46%,
    transparent 72%
  );
  filter: blur(28px);
  pointer-events: none;
}

.arena-astrolabe-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  opacity: 0.9;

  .astrolabe-outer-spin {
    transform-origin: 460px 190px;
    animation: vinyl-spin 56s linear infinite;
    animation-play-state: paused;

    &.spinning {
      animation-play-state: running;
    }
  }
}

.arena-grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(220px, 1fr) 316px minmax(220px, 1fr);
  align-items: center;
  gap: 22px;
}

// 左翼遥测控制
.arena-telemetry-wing {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wing-meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.wing-status-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 11px;
  border-radius: 9999px;
  background: rgba(var(--primary-color-rgb), 0.14);
  border: 1px solid rgba(var(--primary-color-rgb), 0.28);
  color: $primary-color;
  font-size: 11px;
  font-weight: $font-weight-semibold;

  .chip-pulse {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--primary-color);

    &.live {
      animation: orbit-pulse 1.5s ease-in-out infinite;
    }
  }
}

.wing-spec-chip {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: $text-secondary;
  background: rgba(var(--bg-secondary-rgb), 0.45);
  border: 1px solid var(--surface-border);
}

.arena-song-title {
  font-size: clamp(1.35rem, 2.2vw, 1.8rem);
  font-weight: $font-weight-bold;
  color: $text-primary;
  line-height: 1.24;
}

.arena-song-meta {
  font-size: $font-size-sm;
  color: $text-secondary;

  .meta-dot {
    margin: 0 6px;
    opacity: 0.65;
  }
}

.arena-progress-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 2px;
}

.arena-scrub-bar {
  display: flex;
  align-items: center;
  height: 18px;
  padding: 0;
  cursor: pointer;
  touch-action: none;
  user-select: none;

  &:hover,
  &:focus-visible,
  &.dragging {
    outline: none;

    .scrub-track-rail {
      height: 6px;
    }

    .scrub-star-head {
      transform: translateY(-50%) scale(1.18);
    }
  }

  &.dragging {
    cursor: grabbing;

    .scrub-track-fill {
      transition: none;
    }
  }

  .scrub-track-rail {
    position: relative;
    width: 100%;
    height: 4px;
    border-radius: 9999px;
    background: rgba(148, 163, 184, 0.22);
    transition: height 0.16s ease;
  }

  .scrub-track-fill {
    position: relative;
    height: 100%;
    border-radius: 9999px;
    background: $gradient-primary;
    transition: width 0.2s linear;

    .scrub-star-head {
      position: absolute;
      right: -4px;
      top: 50%;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      transform: translateY(-50%);
      background: #ffffff;
      border: 2px solid var(--primary-color);
      box-shadow: 0 0 8px rgba(var(--primary-color-rgb), 0.85);
      pointer-events: none;
      transition: transform 0.16s ease;
    }
  }
}

.arena-time-readout {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: $text-muted;
}

.arena-controls-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 4px;
}

.arena-primary-cta {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 18px;
  border: none;
  border-radius: 9999px;
  background: $gradient-primary;
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.22);
  font-size: $font-size-sm;
  font-weight: $font-weight-semibold;
  cursor: pointer;
  box-shadow: 0 8px 20px -6px rgba(var(--primary-color-rgb), 0.65);
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    transform: scale(1.04);
    box-shadow: var(--shadow-glow);
  }
}

.arena-ghost-cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: 9999px;
  border: 1px solid var(--surface-border);
  background: rgba(var(--bg-secondary-rgb), 0.45);
  color: $text-primary;
  font-size: $font-size-xs;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: rgba(var(--primary-color-rgb), 0.5);
    background: var(--bg-hover);
  }
}

.arena-circle-tools {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.arena-circle-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--surface-border);
  background: rgba(var(--bg-secondary-rgb), 0.45);
  color: $text-secondary;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover:not(:disabled) {
    color: $text-primary;
    border-color: rgba(var(--primary-color-rgb), 0.5);
    background: var(--bg-hover);
    transform: translateY(-1px);
  }

  &.active {
    color: var(--primary-color);
    background: rgba(var(--primary-color-rgb), 0.16);
    border-color: rgba(var(--primary-color-rgb), 0.42);
  }

  &.is-fav {
    color: #facc15;
    border-color: rgba(250, 204, 21, 0.5);
  }

  &:disabled {
    opacity: 0.36;
    cursor: not-allowed;
  }
}

// 中央天体行星盘
.arena-planet-stage {
  position: relative;
  width: 316px;
  height: 304px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
}

.planet-corona {
  position: absolute;
  width: 244px;
  height: 244px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(var(--primary-color-rgb), 0.28) 0%,
    rgba(var(--accent-color-rgb), 0.12) 55%,
    transparent 74%
  );
  filter: blur(14px);
  pointer-events: none;
}

.planet-ring-svg {
  position: absolute;
  width: 246px;
  height: 246px;
  pointer-events: none;
  overflow: visible;

  .planet-ring-track {
    stroke: rgba(148, 163, 184, 0.2);
  }

  .planet-ring-progress {
    transition: stroke-dashoffset 0.2s linear;
    filter: drop-shadow(0 0 8px rgba(var(--primary-color-rgb), 0.7));
  }

  .planet-ring-knob {
    fill: #ffffff;
    stroke: var(--primary-color);
    stroke-width: 2.2;
    filter: drop-shadow(0 0 8px rgba(var(--primary-color-rgb), 0.9));
  }
}

.planet-satellites-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.planet-satellite-moon {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  padding: 2px;
  border: 1.5px solid var(--surface-border);
  background: var(--surface-bg-elevated);
  box-shadow: 0 8px 20px -6px rgba(0, 0, 0, 0.45);
  color: $text-muted;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: pointer;
  pointer-events: auto;
  transform: translate(calc(-50% + var(--sat-x)), calc(-50% + var(--sat-y)));
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.2s ease, box-shadow 0.2s ease;

  img {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
  }

  .moon-play-overlay {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: rgba(10, 12, 22, 0.56);
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    opacity: 0;
    transition: opacity 0.18s ease;
  }

  &:hover {
    transform: translate(calc(-50% + var(--sat-x)), calc(-50% + var(--sat-y))) scale(1.16);
    border-color: var(--primary-color);
    box-shadow: 0 0 18px rgba(var(--primary-color-rgb), 0.52);

    .moon-play-overlay {
      opacity: 1;
    }
  }
}

.planet-disc-btn {
  position: relative;
  width: 196px;
  height: 196px;
  border-radius: 50%;
  border: none;
  padding: 0;
  background: radial-gradient(circle, #252736 0%, #101119 66%, #05060b 100%);
  box-shadow:
    0 18px 40px rgba(0, 0, 0, 0.52),
    0 0 0 2px rgba(var(--primary-color-rgb), 0.42),
    0 0 32px rgba(var(--primary-color-rgb), 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  animation: vinyl-spin 22s linear infinite;
  animation-play-state: paused;
  transition: transform 0.26s ease, box-shadow 0.26s ease;

  &.spinning {
    animation-play-state: running;
  }

  &:hover {
    transform: scale(1.03);
    box-shadow:
      0 20px 44px rgba(0, 0, 0, 0.58),
      0 0 0 2.5px var(--primary-color),
      0 0 38px rgba(var(--primary-color-rgb), 0.48);

    .planet-hover-veil {
      opacity: 1;
    }
  }

  .planet-grooves {
    position: absolute;
    inset: 6px;
    border-radius: 50%;
    background: repeating-radial-gradient(
      circle,
      rgba(255, 255, 255, 0.04) 0px,
      rgba(255, 255, 255, 0.04) 1px,
      transparent 2px,
      transparent 4px
    );
    pointer-events: none;
  }

  .planet-sheen {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: conic-gradient(
      from 25deg,
      transparent 0deg,
      rgba(var(--primary-color-rgb), 0.22) 38deg,
      transparent 75deg,
      transparent 195deg,
      rgba(var(--accent-color-rgb), 0.16) 232deg,
      transparent 270deg
    );
    pointer-events: none;
  }

  .planet-cover-frame {
    position: relative;
    z-index: 1;
    width: 146px;
    height: 146px;
    border-radius: 50%;
    overflow: hidden;
    border: 2.5px solid rgba(var(--primary-color-rgb), 0.45);
    background: $gradient-card;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .planet-cover-placeholder {
      font-size: 46px;
      color: var(--primary-color);
      display: flex;
    }
  }

  .planet-hover-veil {
    position: absolute;
    inset: 0;
    z-index: 2;
    border-radius: 50%;
    background: rgba(10, 12, 22, 0.48);
    backdrop-filter: blur(2px);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
    font-size: 40px;
    opacity: 0;
    transition: opacity 0.2s ease;
  }
}

@container orbital-home (max-width: 900px) {
  .arena-grid {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: auto auto;
  }

  .arena-planet-stage {
    grid-column: 1 / -1;
    grid-row: 1;
  }

  .arena-telemetry-wing {
    grid-column: 1;
    grid-row: 2;
  }

  .arena-lyrics-wing {
    grid-column: 2;
    grid-row: 2;
  }
}

@container orbital-home (max-width: 620px) {
  .arena-theater {
    padding: 20px 16px;
  }

  .arena-grid {
    grid-template-columns: 1fr;
  }

  .arena-planet-stage,
  .arena-telemetry-wing,
  .arena-lyrics-wing {
    grid-column: 1;
    grid-row: auto;
  }

  .arena-grid .arena-lyrics-wing {
    height: 224px;
  }

  .arena-planet-stage {
    width: 280px;
    height: 274px;
  }
}

// ==================== 2. 星域遥测坐标带 ====================
.telemetry-ribbon {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border-radius: 9999px;
  padding: 8px;
  overflow: hidden;
}

.telemetry-cell {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  border: none;
  border-radius: 9999px;
  background: transparent;
  color: $text-primary;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.2s ease;

  &:not(:last-child)::after {
    content: '';
    position: absolute;
    right: 0;
    top: 22%;
    height: 56%;
    width: 1px;
    background: var(--border-color-light);
  }

  &:hover {
    background: rgba(var(--primary-color-rgb), 0.11);

    .telemetry-icon-ring {
      transform: scale(1.08);
      border-color: var(--primary-color);
    }
  }

  .telemetry-icon-ring {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: rgba(var(--primary-color-rgb), 0.14);
    border: 1px solid rgba(var(--primary-color-rgb), 0.3);
    color: var(--primary-color);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    flex-shrink: 0;
    transition: transform 0.2s ease, border-color 0.2s ease;

    &.accent {
      background: rgba(var(--accent-color-rgb), 0.14);
      border-color: rgba(var(--accent-color-rgb), 0.3);
      color: var(--accent-color);
    }
  }

  .telemetry-data {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .telemetry-value {
    font-size: 1.25rem;
    font-weight: $font-weight-bold;
    font-variant-numeric: tabular-nums;
    color: $text-primary;
    line-height: 1.1;

    &.telemetry-duration {
      font-size: 1.05rem;
    }
  }

  .telemetry-label {
    font-size: 11.5px;
    color: $text-muted;
    line-height: 1.3;
    overflow-wrap: break-word;
  }
}

@container orbital-home (max-width: 720px) {
  .telemetry-ribbon {
    grid-template-columns: repeat(2, 1fr);
    border-radius: var(--surface-radius-lg);
    gap: 6px;
  }

  .telemetry-cell {
    border-radius: var(--surface-radius);

    &:not(:last-child)::after {
      display: none;
    }
  }
}

// ==================== 通用模块头 ====================
.orbital-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.section-heading-group {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;

  .heading-orbit-marker {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    border: 2px solid var(--primary-color);
    box-shadow: 0 0 10px rgba(var(--primary-color-rgb), 0.65);
    flex-shrink: 0;

    &.accent {
      border-color: var(--accent-color);
      box-shadow: 0 0 10px rgba(var(--accent-color-rgb), 0.65);
    }
  }

  .orbital-section-title {
    font-size: $font-size-lg;
    font-weight: $font-weight-bold;
    color: $text-primary;
    letter-spacing: -0.01em;
  }
}

.section-right-tools {
  display: flex;
  align-items: center;
  gap: 10px;
}

.carousel-nav-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.carousel-arrow-btn {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: $text-secondary;
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover:not(:disabled) {
    color: var(--primary-color);
    border-color: rgba(var(--primary-color-rgb), 0.5);
  }

  &:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
}

.orbital-view-all {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 12px;
  border-radius: 9999px;
  font-size: $font-size-xs;
  color: $text-secondary;
  background: rgba(var(--bg-secondary-rgb), 0.38);
  border: 1px solid var(--surface-border);
  transition: all 0.2s ease;

  &:hover {
    color: var(--primary-color);
    border-color: rgba(var(--primary-color-rgb), 0.45);
  }
}

// ==================== 3. 星轨唱片回廊 (圆形黑胶横向廊道) ====================
.vinyl-carousel-shell {
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 16px;
    right: 16px;
    top: 74px;
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(var(--primary-color-rgb), 0.38) 20%,
      rgba(var(--accent-color-rgb), 0.38) 80%,
      transparent 100%
    );
    pointer-events: none;
    z-index: 0;
  }
}

.vinyl-carousel-track {
  position: relative;
  z-index: 1;
  display: flex;
  gap: 20px;
  overflow-x: auto;
  padding: 8px 6px 12px;
  scroll-snap-type: x proximity;

  &::-webkit-scrollbar {
    height: 6px;
  }
}

.orbit-disc-item {
  flex: 0 0 144px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  cursor: pointer;
  scroll-snap-align: start;
  transition: transform 0.22s ease;

  &:hover {
    transform: translateY(-4px);

    .orbit-disc-platter {
      box-shadow:
        0 14px 30px rgba(0, 0, 0, 0.55),
        0 0 0 2px var(--primary-color),
        0 0 22px rgba(var(--primary-color-rgb), 0.42);
    }

    .disc-hover-actions {
      opacity: 1;
    }
  }

  &.active .orbit-disc-platter {
    box-shadow:
      0 14px 30px rgba(0, 0, 0, 0.52),
      0 0 0 2px var(--primary-color),
      0 0 24px rgba(var(--primary-color-rgb), 0.55);
  }

  &.active .disc-title {
    color: var(--primary-color);
  }

  &.spinning .orbit-disc-platter {
    animation: vinyl-spin 16s linear infinite;
  }
}

.orbit-disc-platter {
  position: relative;
  width: 132px;
  height: 132px;
  border-radius: 50%;
  background: radial-gradient(circle, #252736 0%, #101119 68%, #06070c 100%);
  box-shadow:
    0 12px 26px rgba(0, 0, 0, 0.48),
    0 0 0 1.5px rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
  transition: box-shadow 0.24s ease;

  .disc-platter-grooves {
    position: absolute;
    inset: 6px;
    border-radius: 50%;
    background: repeating-radial-gradient(
      circle,
      rgba(255, 255, 255, 0.04) 0px,
      rgba(255, 255, 255, 0.04) 1px,
      transparent 2px,
      transparent 4px
    );
    pointer-events: none;
  }

  .disc-platter-label {
    position: relative;
    z-index: 1;
    width: 84px;
    height: 84px;
    border-radius: 50%;
    overflow: hidden;
    border: 2px solid rgba(255, 255, 255, 0.16);
    background: $gradient-card;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .disc-platter-placeholder {
      font-size: 28px;
      color: $text-muted;
    }
  }

  .disc-spindle-hole {
    position: absolute;
    z-index: 2;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--bg-primary);
    border: 2px solid rgba(255, 255, 255, 0.28);
    pointer-events: none;
  }

  .disc-hover-actions {
    position: absolute;
    inset: 0;
    z-index: 3;
    border-radius: 50%;
    background: rgba(10, 12, 22, 0.56);
    backdrop-filter: blur(2px);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    opacity: 0;
    transition: opacity 0.2s ease;
  }

  .disc-center-play {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: $gradient-primary;
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    box-shadow: var(--shadow-glow);
  }

  .disc-mini-btn {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.24);
    background: rgba(15, 18, 30, 0.72);
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    cursor: pointer;
    transition: transform 0.16s ease, background 0.16s ease;

    &:hover {
      transform: scale(1.1);
      background: rgba(var(--primary-color-rgb), 0.85);
      border-color: transparent;
    }

    &.is-fav {
      color: #facc15;
    }
  }
}

.orbit-disc-caption {
  width: 100%;
  padding: 0 4px;

  .disc-title {
    font-size: $font-size-sm;
    font-weight: $font-weight-semibold;
    color: $text-primary;
    margin-bottom: 2px;
  }

  .disc-artist {
    font-size: 11px;
    color: $text-muted;
  }
}

// ==================== 4. 挚爱星云观测舱 ====================
.nebula-observatory-grid {
  display: grid;
  grid-template-columns: 268px minmax(0, 1fr);
  gap: 16px;
}

.nebula-spotlight-card {
  position: relative;
  border-radius: var(--surface-radius-lg);
  overflow: hidden;
  padding: 22px 18px;
  display: flex;
  flex-direction: column;
  justify-content: center;

  .spotlight-backdrop {
    position: absolute;
    inset: -16px;
    background-size: cover;
    background-position: center;
    filter: blur(22px) saturate(1.25);
    opacity: 0.32;
    pointer-events: none;
  }

  .spotlight-veil {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      180deg,
      rgba(var(--bg-secondary-rgb), 0.42) 0%,
      rgba(var(--bg-secondary-rgb), 0.78) 100%
    );
    pointer-events: none;
  }

  .spotlight-inner {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 12px;
  }

  .spotlight-orb {
    position: relative;
    width: 96px;
    height: 96px;
    border-radius: 50%;
    overflow: hidden;
    border: 2px solid rgba(var(--primary-color-rgb), 0.55);
    background: $gradient-card;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.38);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .spotlight-orb-placeholder {
      font-size: 34px;
      color: var(--accent-color);
    }

    .spotlight-orb-ring {
      position: absolute;
      inset: 4px;
      border-radius: 50%;
      border: 1px dashed rgba(255, 255, 255, 0.35);
      pointer-events: none;
    }
  }

  .spotlight-copy {
    width: 100%;
    min-width: 0;
  }

  .spotlight-count-tag {
    display: inline-block;
    padding: 2px 10px;
    border-radius: 9999px;
    font-size: 11px;
    font-weight: $font-weight-semibold;
    color: var(--primary-color);
    background: rgba(var(--primary-color-rgb), 0.16);
    border: 1px solid rgba(var(--primary-color-rgb), 0.32);
    margin-bottom: 6px;
  }

  .spotlight-track {
    font-size: $font-size-base;
    font-weight: $font-weight-bold;
    color: $text-primary;
    margin-bottom: 2px;
  }

  .spotlight-artist {
    font-size: $font-size-xs;
    color: $text-secondary;
  }

  .spotlight-play-cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    width: 100%;
    min-height: 36px;
    padding: 7px 14px;
    line-height: 1.25;
    text-align: center;
    border: none;
    border-radius: 9999px;
    background: $gradient-primary;
    color: #ffffff;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.22);
    font-size: $font-size-sm;
    font-weight: $font-weight-semibold;
    cursor: pointer;
    box-shadow: 0 8px 20px -8px rgba(var(--primary-color-rgb), 0.65);
    transition: transform 0.2s ease, box-shadow 0.2s ease;

    &:hover {
      transform: translateY(-1px);
      box-shadow: var(--shadow-glow);
    }
  }
}

.nebula-tracks-pod {
  border-radius: var(--surface-radius-lg);
  padding: 12px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.nebula-tracks-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.nebula-track-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 14px;
  border: 1px solid transparent;
  background: rgba(var(--bg-secondary-rgb), 0.25);
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover {
    background: var(--bg-hover);
    border-color: rgba(var(--primary-color-rgb), 0.38);

    .nebula-row-actions {
      opacity: 1;
    }
  }

  &.playing {
    background: $gradient-card;
    border-color: rgba(var(--primary-color-rgb), 0.45);

    .nebula-row-title {
      color: var(--primary-color);
    }
  }

  .nebula-row-index {
    width: 20px;
    font-size: 11px;
    font-weight: $font-weight-semibold;
    font-variant-numeric: tabular-nums;
    color: $text-muted;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .row-eq-bars {
    display: flex;
    align-items: flex-end;
    gap: 2px;
    height: 11px;

    span {
      width: 2.5px;
      height: 4px;
      border-radius: 2px;
      background: var(--primary-color);
    }

    &.active span {
      animation: row-eq-bounce 0.75s ease-in-out infinite;

      &:nth-child(2) {
        animation-delay: 0.2s;
      }

      &:nth-child(3) {
        animation-delay: 0.4s;
      }
    }
  }

  .nebula-row-cover {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
    background: $gradient-card;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .nebula-cover-placeholder {
      color: $text-muted;
      font-size: 16px;
    }
  }

  .nebula-row-meta {
    flex: 1;
    min-width: 0;

    .nebula-row-title {
      font-size: $font-size-sm;
      font-weight: $font-weight-semibold;
      color: $text-primary;
      margin-bottom: 2px;
    }

    .nebula-row-artist {
      font-size: 11px;
      color: $text-muted;
    }
  }

  .nebula-row-duration {
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    color: $text-muted;
    flex-shrink: 0;
  }

  .nebula-row-actions {
    display: flex;
    align-items: center;
    gap: 2px;
    opacity: 0.72;
    transition: opacity 0.16s ease;
  }

  .nebula-action-btn {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: none;
    background: transparent;
    color: $text-secondary;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.16s ease;

    &:hover {
      background: rgba(var(--primary-color-rgb), 0.18);
      color: var(--primary-color);
    }

    &.fav-active {
      color: #facc15;
    }
  }
}

@container orbital-home (max-width: 800px) {
  .nebula-observatory-grid {
    grid-template-columns: 1fr;
  }
}

@container orbital-home (max-width: 660px) {
  .nebula-tracks-grid {
    grid-template-columns: 1fr;
  }
}

// ==================== 5. 黑胶歌单唱片匣 ====================
.folio-playlists-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 14px;
}

.playlist-folio-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 14px;
  border-radius: var(--surface-radius);
  cursor: pointer;
  transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;

  &:hover {
    transform: translateY(-2px);
    border-color: rgba(var(--primary-color-rgb), 0.48);
    box-shadow: var(--shadow-glow);

    .folio-peeking-disc {
      transform: translateX(14px) rotate(42deg);
    }

    .folio-quick-play {
      background: $gradient-primary;
      color: #ffffff;
      border-color: transparent;
      transform: scale(1.06);
    }
  }
}

.folio-sleeve-stage {
  position: relative;
  width: 98px;
  height: 78px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.folio-peeking-disc {
  position: absolute;
  right: 4px;
  width: 70px;
  height: 70px;
  border-radius: 50%;
  background: radial-gradient(circle, #2a2b38 0%, #101119 64%, #06070c 100%);
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.44);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);

  .peeking-disc-ring {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.14);
  }

  .peeking-disc-core {
    position: absolute;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: $gradient-primary;
  }
}

.folio-sleeve-cover {
  position: relative;
  z-index: 1;
  width: 78px;
  height: 78px;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--surface-border);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.35);
  background: $gradient-card;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .folio-cover-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: $text-muted;
    font-size: 28px;
  }
}

.folio-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;

  .folio-name {
    font-size: $font-size-base;
    font-weight: $font-weight-semibold;
    color: $text-primary;
  }

  .folio-desc {
    font-size: $font-size-xs;
    color: $text-muted;
  }

  .folio-count-chip {
    align-self: flex-start;
    padding: 2px 8px;
    border-radius: 9999px;
    font-size: 11px;
    color: var(--primary-color);
    background: rgba(var(--primary-color-rgb), 0.12);
    border: 1px solid rgba(var(--primary-color-rgb), 0.25);
  }
}

.folio-quick-play {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid var(--surface-border);
  background: rgba(var(--bg-secondary-rgb), 0.48);
  color: $text-primary;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  transition: all 0.2s ease;
}

// ==================== 浅色模式对比度微调 ====================
.orbital-home.is-light {
  .planet-disc-btn,
  .orbit-disc-platter {
    box-shadow:
      0 14px 28px rgba(15, 23, 42, 0.18),
      0 0 0 2px rgba(var(--primary-color-rgb), 0.34);
  }

  .planet-ring-svg .planet-ring-track {
    stroke: rgba(15, 23, 42, 0.12);
  }

  .nebula-spotlight-card .spotlight-veil {
    background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.45) 0%,
      rgba(255, 255, 255, 0.85) 100%
    );
  }
}

// ==================== 动画 ====================
@keyframes orbit-pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(0.75);
    opacity: 0.45;
  }
}

@keyframes row-eq-bounce {
  0%,
  100% {
    height: 4px;
  }
  50% {
    height: 11px;
  }
}
</style>
