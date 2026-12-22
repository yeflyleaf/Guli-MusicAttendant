<div align="center">

<img src="./Frontend/build/icons/icon.ico" width="60" alt="故里音乐助手 Logo">

<h1>故里音乐助手<br><small><em>Guli Music Attendant</em></small></h1>

<p>
  <strong>全平台纯本地离线音乐管理系统 · 桌面端与 Android 移动端</strong><br>
  <small><em>Cross-platform offline local music manager · Desktop &amp; Android</em></small>
</p>

<p>
  <a href="https://vuejs.org/"><img src="https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vuedotjs&logoColor=white" alt="Vue"></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.9%2B-3178C6?logo=typescript&logoColor=white" alt="TypeScript"></a>
  <a href="https://www.electronjs.org/"><img src="https://img.shields.io/badge/Electron-39-47848F?logo=electron&logoColor=white" alt="Electron"></a>
  <a href="https://capacitorjs.com/"><img src="https://img.shields.io/badge/Capacitor-9-119EFF?logo=capacitor&logoColor=white" alt="Capacitor"></a>
  <a href="https://developer.android.com/"><img src="https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white" alt="Android"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-AGPL_v3-blue.svg" alt="License"></a>
</p>

<p>
  <a href="#界面预览">界面预览</a> ·
  <a href="#下载安装">下载安装</a> ·
  <a href="#核心能力">核心能力</a> ·
  <a href="#双端对比">双端对比</a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#项目结构">项目结构</a><br>
  <small><em><a href="#界面预览">Preview</a> · <a href="#下载安装">Download</a> · <a href="#核心能力">Features</a> · <a href="#双端对比">Comparison</a> · <a href="#快速开始">Quick Start</a> · <a href="#项目结构">Structure</a></em></small>
</p>

</div>

---

## 界面预览

### <small><em>Interface Preview</em></small>

桌面端内置两套可一键切换的空间首页，均支持模块拖拽排序与显隐自定义。<br>
<small><em>The desktop app includes two spatial home layouts with one-click switching, drag-to-reorder modules, and visibility toggles.</em></small>

<table>
  <tr>
    <td width="50%" valign="top">
      <p align="center">
        <img src="./Frontend/public/HomeOne.png" width="100%" alt="主页预览 - 经典面板台">
      </p>
      <p>
        <strong>经典面板台 · 音乐工坊</strong><br>
        <small><em>Classic Deck · Music Workshop</em></small>
      </p>
      <p>
        顶部悬浮胶囊导航搭配黑胶唱机主舞台与实时词幕/声纹侧栏，下方衔接 Bento 数据看板与最近播放唱片架，底部玻璃播控坞内置实时音频频谱。<br>
        <small><em>Floating pill navigation paired with a vinyl turntable hero, live lyrics/waveform aside, Bento stats, recently played shelf, and a glass dock player with real-time spectrum.</em></small>
      </p>
    </td>
    <td width="50%" valign="top">
      <p align="center">
        <img src="./Frontend/public/HomeTwo.png" width="100%" alt="主页预览 - 星轨观测台">
      </p>
      <p>
        <strong>星轨观测台 · 空间声场</strong><br>
        <small><em>Orbital Observatory · Spatial Soundstage</em></small>
      </p>
      <p>
        切换为顶部居中面包屑与左侧弧形罗盘导航，中央专辑星盘环绕伴星快切与同步歌词翼，配合星域遥测条、圆形黑胶回廊及可拖拽星轨悬浮播放器。<br>
        <small><em>Centered breadcrumb and radial arc navigation with an orbital album disc, satellite quick-switch, synced lyrics wing, telemetry bar, vinyl disc carousel, and a draggable orbital mini player.</em></small>
      </p>
    </td>
  </tr>
</table>

---

## 下载安装

### <small><em>Download &amp; Install</em></small>

普通用户无需配置开发环境，点击下方对应平台即可直接获取最新安装包：<br>
<small><em>No development setup required. Select your platform below to download the latest installer directly:</em></small>

| 平台<br><small><em>Platform</em></small> | 下载链接<br><small><em>Download Link</em></small>                                                                                                                                                                                                                     | 说明<br><small><em>Notes</em></small>                                                                               |
| :--------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------ |
| **Windows**                              | [直接下载 GL_Music.exe](https://github.com/yeflyleaf/Guli-MusicAttendant/releases/latest/download/GL_Music.exe)<br><small><em><a href="https://github.com/yeflyleaf/Guli-MusicAttendant/releases/latest/download/GL_Music.exe">Download GL_Music.exe</a></em></small> | 适用于 Windows 10+（x64），下载后双击安装<br><small><em>For Windows 10+ (x64); double-click to install</em></small> |
| **Android**                              | [直接下载 GL_Music.apk](https://github.com/yeflyleaf/Guli-MusicAttendant/releases/latest/download/GL_Music.apk)<br><small><em><a href="https://github.com/yeflyleaf/Guli-MusicAttendant/releases/latest/download/GL_Music.apk">Download GL_Music.apk</a></em></small> | 适用于 Android 8.0+，下载后直接安装<br><small><em>For Android 8.0+; tap to install</em></small>                     |

> 以上链接会自动指向最新版本。如需查看更新说明或历史版本，请访问 [版本发布页](https://github.com/yeflyleaf/Guli-MusicAttendant/releases)。<br>
> <small><em>These links always point to the latest release. Visit the <a href="https://github.com/yeflyleaf/Guli-MusicAttendant/releases">Releases page</a> for changelogs and previous versions.</em></small>

---

## 核心能力

### <small><em>Core Features</em></small>

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>纯离线本地曲库</strong><br>
      <small><em>Offline Local Library</em></small><br><br>
      扫描本地目录或设备 MediaStore，自动解析标签、封面与内嵌/外置 LRC 歌词，支持检索、过滤与批量管理。<br>
      <small><em>Scans local folders or device MediaStore, parses tags, covers, and embedded/external LRC lyrics, with search, filtering, and batch actions.</em></small>
    </td>
    <td width="50%" valign="top">
      <strong>沉浸播放与可视化</strong><br>
      <small><em>Immersive Playback &amp; Visualizers</em></small><br><br>
      支持顺序、循环、单曲、随机四种模式，无缝切歌与进度记忆，内置 6 种实时音频频谱及帧率控制。<br>
      <small><em>Supports sequence, loop, single, and shuffle modes, gapless playback, resume state, and 6 real-time audio visualizers with frame-rate control.</em></small>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>歌单管理与系统播控</strong><br>
      <small><em>Playlists &amp; Media Controls</em></small><br><br>
      支持自定义歌单、拖拽排序、我喜欢、最近播放与可视化队列，响应系统媒体键、通知栏及蓝牙耳机控制。<br>
      <small><em>Custom playlists, drag-to-reorder, favorites, play history, and visual queue, plus media key, notification, and Bluetooth headset controls.</em></small>
    </td>
    <td width="50%" valign="top">
      <strong>隐私安全与多语言</strong><br>
      <small><em>Privacy &amp; Localization</em></small><br><br>
      全量数据通过本地 SQLite 持久化，零云端依赖；内置 6 国语言（简中、英、法、俄、西、阿，含 RTL 布局）。<br>
      <small><em>All data is persisted locally in SQLite with zero cloud dependency. Supports 6 languages (zh-CN, en-US, fr-FR, ru-RU, es-ES, ar-SA with RTL).</em></small>
    </td>
  </tr>
</table>

---

## 双端对比

### <small><em>Platform Comparison</em></small>

| 维度<br><small><em>Aspect</em></small>                           | 桌面端 (`Frontend/`)<br><small><em>Desktop</em></small>                                                                                                                                                    | Android 移动端 (`Android/`)<br><small><em>Android Mobile</em></small>                                                                                                                               |
| :--------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **技术栈**<br><small><em>Tech Stack</em></small>                 | Electron 39 · Vue 3 · TypeScript · Element Plus · SQLite                                                                                                                                                   | Capacitor 9 · Vue 3 · TypeScript · AndroidX Media3 · SQLite                                                                                                                                         |
| **外观主题**<br><small><em>Themes</em></small>                   | 深色、浅色及 6 套动态场景背景，封面动态取色<br><small><em>Dark, light, and 6 animated scenes with cover-adaptive accents</em></small>                                                                      | 深浅双主题与 6 套强调色调色板，沉浸式状态栏自适应<br><small><em>Dark/light modes, 6 accent palettes, and adaptive edge-to-edge bars</em></small>                                                    |
| **开屏动画**<br><small><em>Splash Screens</em></small>           | 12 套主题开屏动画<br><small><em>12 themed splash animations</em></small>                                                                                                                                   | 4 套主题开屏动画（星际穿梭、翡翠圣域、硅基秩序、极简几何）<br><small><em>4 themed splash animations (Cosmic, Emerald, Silicon, Ethereal)</em></small>                                               |
| **交互与专属能力**<br><small><em>Exclusive Features</em></small> | 经典/星轨双首页，顶部/侧轨/弧形导航，迷你小窗，系统托盘，全局快捷键与扩展音源<br><small><em>Dual home layouts, top/rail/arc nav, mini player, system tray, global hotkeys, and custom sources</em></small> | 星轨/经典双首页，4 种全屏舞台形态，睡眠定时，目录/时长过滤与触觉反馈<br><small><em>Dual home layouts, 4 full-screen player stages, sleep timer, folder/duration filters, and haptics</em></small>   |
| **性能策略**<br><small><em>Performance</em></small>              | 启动预加载、分批渲染、`<keep-alive>` 缓存与后台动画暂停<br><small><em>Startup preloading, chunked rendering, <code>&lt;keep-alive&gt;</code> cache, and background animation pause</em></small>            | Media3 前台播放服务、原生 PCM 频谱采样、30/60/120Hz 刷新率与封面缓存<br><small><em>Media3 foreground service, native PCM spectrum sampling, 30/60/120Hz refresh rates, and cover cache</em></small> |

---

## 快速开始

### <small><em>Quick Start</em></small>

**环境要求**<br>
<small><em>Prerequisites</em></small>

- **桌面端**：Node.js >= 20（推荐 22+）、npm >= 10；Windows 10+ / macOS 10.15+ / Linux<br>
  <small><em>Desktop: Node.js >= 20 (22+ recommended), npm >= 10; Windows 10+ / macOS 10.15+ / Linux</em></small>
- **Android 移动端**：Node.js >= 22.18（或 >= 24.12）、Java 21+、Android Studio（`minSdk 26` / `targetSdk 37`）<br>
  <small><em>Android Mobile: Node.js >= 22.18 (or >= 24.12), Java 21+, Android Studio (<code>minSdk 26</code> / <code>targetSdk 37</code>)</em></small>

```bash
# 1. 克隆仓库 / Clone repository
git clone https://github.com/yeflyleaf/Guli_MusicAttendant.git
```

**桌面端 (`Frontend/`)**<br>
<small><em>Desktop (<code>Frontend/</code>)</em></small>

```bash
cd Guli_MusicAttendant/Frontend
npm install
npm run dev          # 开发调试 / Development mode
npm run build        # 生产构建 / Production build
npm run build:win    # 打包 Windows（另有 build:mac / build:linux）/ Package installer
```

**Android 移动端 (`Android/`)**<br>
<small><em>Android Mobile (<code>Android/</code>)</em></small>

```bash
cd Guli_MusicAttendant/Android
npm install
npm run dev          # 浏览器预览（Web 音频降级）/ Browser preview (Web Audio fallback)
npm run cap:build    # 类型检查、构建并同步至 Android 工程 / Type-check, build & sync
npm run cap:open     # 在 Android Studio 中调试或打包 APK / AAB / Open in Android Studio
```

> 真机调试、签名配置、混淆与 Gradle 校验详见 [Android 移动端打包与调试指南](./Android/android/Capacitor移动端构建指南.md)。<br>
> <small><em>For device debugging, signing, R8 obfuscation, and Gradle checks, see the <a href="./Android/android/Capacitor移动端构建指南.md">Android Build Guide</a>.</em></small>

---

## 项目结构

### <small><em>Project Structure</em></small>

```text
Guli_MusicAttendant/
├── Frontend/                                                                  # 桌面端应用 / Desktop app (Electron 39 + Vue 3 + TypeScript + SQLite)
│   ├── build/                                                                 # 打包资源 / Desktop packaging resources
│   │   ├── icons/
│   │   │   └── icon.ico                                                       # 应用品牌图标 / Application icon
│   │   └── installer.nsh                                                      # Windows NSIS 安装脚本 / Windows NSIS installer script
│   ├── public/                                                                # 静态预览截图 / Public preview screenshots
│   │   ├── Home.png                                                           # 旧版主页预览截图（仍受 Git 跟踪）/ Legacy home screenshot (tracked)
│   │   ├── HomeOne.png                                                        # 经典面板台主页预览截图 / Classic Deck home screenshot
│   │   └── HomeTwo.png                                                        # 星轨观测台主页预览截图 / Orbital Observatory home screenshot
│   ├── src/                                                                   # 桌面端源码 / Desktop source code
│   │   ├── main/                                                              # Electron 主进程 / Electron main process
│   │   │   ├── db/                                                            # SQLite 持久化层 / SQLite persistence layer
│   │   │   │   ├── repositories/                                              # 数据仓储实现 / Data repositories
│   │   │   │   │   ├── music.repo.ts                                          # 歌曲曲库 CRUD、收藏与历史仓储 / Music CRUD, favorites & history repo
│   │   │   │   │   ├── playlist.repo.ts                                       # 歌单与曲目排序数据仓储 / Playlist & track ordering repo
│   │   │   │   │   ├── setting.repo.ts                                        # 设置存取与配置归一化仓储 / Settings persistence & normalization repo
│   │   │   │   │   └── source.repo.ts                                         # 扩展音源配置数据仓储 / Custom audio source repo
│   │   │   │   ├── index.ts                                                   # SQLite 初始化与连接封装 / SQLite initialization & connection
│   │   │   │   └── schema.sql                                                 # 曲库、歌单、设置与音源表结构 / SQLite schema definition
│   │   │   ├── ipc/                                                           # IPC 通道注册 / IPC handlers
│   │   │   │   ├── dialog.ipc.ts                                              # 系统文件/目录选择弹窗 IPC / Native file/folder dialog IPC
│   │   │   │   ├── index.ts                                                   # IPC 模块汇总注册入口 / IPC handler registration entry
│   │   │   │   ├── media.ipc.ts                                               # 音频流与媒体资源处理 IPC / Media & audio resource IPC
│   │   │   │   ├── music.ipc.ts                                               # 曲库扫描、更新与删除 IPC / Library scan, update & delete IPC
│   │   │   │   ├── playlist.ipc.ts                                            # 歌单管理 IPC 接口 / Playlist management IPC
│   │   │   │   ├── settings.ipc.ts                                            # 设置读写与重置 IPC / Settings read/write/reset IPC
│   │   │   │   ├── tray.ipc.ts                                                # 系统托盘交互 IPC / System tray IPC
│   │   │   │   └── window.ipc.ts                                              # 窗口控制与迷你模式 IPC / Window & mini-mode IPC
│   │   │   ├── services/                                                      # 主进程核心服务 / Core services
│   │   │   │   ├── metadata.service.ts                                        # 音频标签、封面与歌词解析服务 / Metadata, cover & lyrics parser
│   │   │   │   ├── protocol.service.ts                                        # 自定义本地媒体协议注册服务 / Custom local-audio/image protocol
│   │   │   │   ├── scanner.service.ts                                         # 本地音乐目录递归扫描服务 / Recursive local folder scanner
│   │   │   │   ├── tray.service.ts                                            # 系统托盘菜单与图标控制服务 / System tray menu & icon service
│   │   │   │   └── window.service.ts                                          # 主窗口、迷你窗与硬件加速管理 / Main/mini window & GPU service
│   │   │   ├── types/                                                         # 主进程类型定义 / Main types
│   │   │   │   ├── music.ts                                                   # 主进程歌曲类型定义 / Main process music types
│   │   │   │   ├── playlist.ts                                                # 主进程歌单类型定义 / Main process playlist types
│   │   │   │   ├── settings.ts                                                # 主进程设置类型定义 / Main process settings types
│   │   │   │   └── source.ts                                                  # 主进程扩展音源类型定义 / Main process source types
│   │   │   ├── utils/                                                         # 主进程工具函数 / Main utilities
│   │   │   │   ├── i18n.ts                                                    # 主进程六国语言本地化工具 / Main process 6-locale i18n helper
│   │   │   │   ├── logger.ts                                                  # 主进程日志工具 / Main process logger
│   │   │   │   └── paths.ts                                                   # 数据与资源路径解析工具 / App data & resource paths helper
│   │   │   └── index.ts                                                       # 主进程启动入口与生命周期管理 / Main process entry & lifecycle
│   │   ├── preload/                                                           # 预加载桥接层 / Context Bridge preload
│   │   │   ├── index.d.ts                                                     # 预加载接口 TypeScript 声明 / Preload API type declarations
│   │   │   └── index.ts                                                       # Context Bridge 受控接口暴露 / Context Bridge preload API
│   │   └── renderer/                                                          # Vue 3 渲染进程 / Vue 3 renderer
│   │       ├── src/
│   │       │   ├── assets/
│   │       │   │   ├── images/
│   │       │   │   │   └── app-icon.png                                       # 应用内展示高清品牌图标 / In-app high-res brand icon
│   │       │   │   └── styles/
│   │       │   │       ├── main.scss                                          # 全局基础样式 / Global base styles
│   │       │   │       ├── theme-tokens.scss                                  # 主题语义设计令牌样式 / Semantic theme token styles
│   │       │   │       └── variables.scss                                     # SCSS 通用变量定义 / SCSS shared variables
│   │       │   ├── components/
│   │       │   │   ├── Base/                                                  # 通用基础组件与弹窗 / Shared base components
│   │       │   │   │   ├── AddToPlaylistDialog.vue                            # 添加到歌单弹窗 / Add-to-playlist dialog
│   │       │   │   │   ├── CustomConfirmDialog.vue                            # 统一风格确认弹窗 / Custom confirm dialog
│   │       │   │   │   ├── HomeCustomizeDialog.vue                            # 首页模块拖拽排序与显隐弹窗 / Home layout customization dialog
│   │       │   │   │   ├── SearchBar.vue                                      # 页面检索输入栏组件 / Search bar component
│   │       │   │   │   ├── SongActionMenu.vue                                 # 曲目上下文操作浮层菜单 / Track action popover menu
│   │       │   │   │   └── SongCard.vue                                       # 3D 微倾与黑胶侧露曲目卡片 / Track card with tilt & vinyl peek
│   │       │   │   ├── Home/                                                  # 首页空间布局专属组件 / Home stage components
│   │       │   │   │   ├── ClassicHeroAside.vue                               # 经典首页实时词幕/声纹侧栏 / Classic home lyrics & waveform aside
│   │       │   │   │   ├── OrbitalHome.vue                                    # 星轨观测台空间声场首页 / Orbital Observatory home layout
│   │       │   │   │   └── OrbitalLyricsWing.vue                              # 星轨首页同步歌词翼组件 / Orbital synced lyrics wing
│   │       │   │   ├── Icons/                                                 # 自定义矢量图标 / Custom SVG icons
│   │       │   │   │   ├── LyricsStageIcon.ts                                 # 歌词舞台自定义矢量图标 / Lyrics stage SVG icon
│   │       │   │   │   └── VolumeIcons.ts                                     # 音量状态矢量图标定义 / Volume state SVG icons
│   │       │   │   ├── Layout/                                                # 布局、播控与 12 套开屏 / Layout, player & 12 splashes
│   │       │   │   │   ├── BioluminescentAbyssSplash.vue                      # 开屏动画：深蓝幽光 (abyss) / Abyss splash animation
│   │       │   │   │   ├── BrassEraSplash.vue                                 # 开屏动画：黄铜纪元 (brass) / Brass Era splash animation
│   │       │   │   │   ├── ChronosRiftSplash.vue                              # 开屏动画：时空裂隙 (chronos) / Chronos Rift splash animation
│   │       │   │   │   ├── CyberCityscapeSplash.vue                           # 开屏动画：未来都市 (cyber) / Cyber Cityscape splash animation
│   │       │   │   │   ├── EmeraldSanctuarySplash.vue                         # 开屏动画：翡翠圣域 (emerald) / Emerald Sanctuary splash animation
│   │       │   │   │   ├── EtherealGeometrySplash.vue                         # 开屏动画：极简几何 (ethereal) / Ethereal Geometry splash animation
│   │       │   │   │   ├── FloatingNavRail.vue                                # 左侧悬浮导航轨 (rail 布局) / Floating left nav rail
│   │       │   │   │   ├── FooterPlayer.vue                                   # 底部播控坞与 6 种实时频谱 / Footer player & 6 visualizers
│   │       │   │   │   ├── Header.vue                                         # 自定义标题栏、胶囊导航与快捷切换 / Title bar, pill nav & toggles
│   │       │   │   │   ├── MiniPlayer.vue                                     # 可拖拽迷你小窗播放器 / Draggable mini player window
│   │       │   │   │   ├── MoltenForgeSplash.vue                              # 开屏动画：热能冲击 (molten) / Molten Forge splash animation
│   │       │   │   │   ├── OrbitalPlayer.vue                                  # 可拖拽星轨悬浮岛播放器 / Draggable orbital player island
│   │       │   │   │   ├── PlayQueue.vue                                      # 可拖拽排序播放队列抽屉 / Reorderable play queue drawer
│   │       │   │   │   ├── RadialArcNav.vue                                   # 左下角弧形罗盘轮盘导航 (arc) / Radial arc compass navigation
│   │       │   │   │   ├── SanctumOfTruthSplash.vue                           # 开屏动画：真理殿堂 (sanctum) / Sanctum of Truth splash animation
│   │       │   │   │   ├── Sidebar.vue                                        # 经典侧边栏导航（备用保留）/ Classic sidebar nav (legacy)
│   │       │   │   │   ├── SiliconOrderSplash.vue                             # 开屏动画：硅基秩序 (silicon) / Silicon Order splash animation
│   │       │   │   │   ├── SplashScreen.vue                                   # 开屏动画：星际穿梭 (cosmic) / Cosmic default splash animation
│   │       │   │   │   ├── SubzeroPrismSplash.vue                             # 开屏动画：零度棱镜 (prism) / Subzero Prism splash animation
│   │       │   │   │   └── ZenCherryBlossomSplash.vue                         # 开屏动画：和风落樱 (sakura) / Zen Sakura splash animation
│   │       │   │   ├── Settings/                                              # 设置弹窗组件 / Settings dialogs
│   │       │   │   │   └── SourceManagerDialog.vue                            # 扩展音源管理弹窗 / Custom source manager dialog
│   │       │   │   └── Theme/                                                 # 流体光影与 6 套动态场景 / Fluid aura & 6 scenes
│   │       │   │       ├── AmbientAuraBackground.vue                          # Studio 深浅流体光影背景 / Ambient aura fluid background
│   │       │   │       ├── GothicSanctuaryBackground.vue                      # 动态场景：烛光曳影 / Gothic Sanctuary scene
│   │       │   │       ├── InterstellarCruiseBackground.vue                   # 动态场景：星际巡航 / Interstellar Cruise scene
│   │       │   │       ├── PapercutTheatreBackground.vue                      # 动态场景：剪纸戏梦 / Papercut Theatre scene
│   │       │   │       ├── QuantumFoamBackground.vue                          # 动态场景：虚空湮灭 / Quantum Foam scene
│   │       │   │       ├── SugarLandBackground.vue                            # 动态场景：糖果乐园 / Sugar Land scene
│   │       │   │       └── WastelandAfterglowBackground.vue                   # 动态场景：废土余晖 / Wasteland Afterglow scene
│   │       │   ├── directives/                                                # Vue 自定义指令 / Custom directives
│   │       │   │   └── tooltip.ts                                             # 全局主题自适应悬浮提示指令 / Theme-adaptive v-tooltip directive
│   │       │   ├── hooks/                                                     # 组合式函数 Hooks / Composable hooks
│   │       │   │   ├── useAudio.ts                                            # Web Audio 引擎与频谱采集 / Web Audio engine & analyser
│   │       │   │   ├── useCardTilt.ts                                         # 卡片 3D 指针微倾与高光动效 / 3D card tilt & glare hook
│   │       │   │   ├── useConfirm.ts                                          # 统一确认弹窗调度 Hook / Confirm dialog hook
│   │       │   │   ├── useDynamicTheme.ts                                     # 封面动态取色与调色板同步 / Dynamic cover theme sync hook
│   │       │   │   ├── useIpc.ts                                              # 渲染层 IPC 与快捷键封装 / Renderer IPC & shortcut hook
│   │       │   │   ├── useKeyboardControls.ts                                 # 应用内快捷键与媒体键监听 / Keyboard & media keys hook
│   │       │   │   ├── useListPreferences.ts                                  # 列表视图与排序偏好持久化 / List view & sort prefs hook
│   │       │   │   ├── useMemoryOptimization.ts                               # 后台动画暂停与内存回收 / Background pause & memory hook
│   │       │   │   ├── useProgressScrub.ts                                    # 线性进度条拖拽与点击寻址 / Interactive progress scrub hook
│   │       │   │   ├── useSyncedLyrics.ts                                     # 同步歌词解析缓存与过滤 / Synced lyrics & cache hook
│   │       │   │   ├── useVirtualList.ts                                      # 虚拟滚动列表与虚拟网格 / Virtual list & grid hook
│   │       │   │   └── useVisualizerControls.ts                               # 可视化样式切换与提示文案 / Visualizer style toggle hook
│   │       │   ├── locales/                                                   # 国际化模块 / Localization (i18n)
│   │       │   │   ├── messages/
│   │       │   │   │   ├── ar-SA.ts                                           # 阿拉伯语语言包 (RTL) / Arabic messages (RTL)
│   │       │   │   │   ├── en-US.ts                                           # 英文语言包 / English messages
│   │       │   │   │   ├── es-ES.ts                                           # 西班牙语语言包 / Spanish messages
│   │       │   │   │   ├── fr-FR.ts                                           # 法语语言包 / French messages
│   │       │   │   │   ├── ru-RU.ts                                           # 俄语语言包 / Russian messages
│   │       │   │   │   └── zh-CN.ts                                           # 简体中文语言包 / Simplified Chinese messages
│   │       │   │   └── index.ts                                               # vue-i18n 初始化与 RTL 适配 / i18n setup & RTL switching
│   │       │   ├── router/
│   │       │   │   └── index.ts                                               # 桌面端路由配置 / Desktop router config
│   │       │   ├── store/                                                     # Pinia 状态管理 / Pinia stores
│   │       │   │   ├── library.store.ts                                       # 曲库、收藏、历史与歌单状态 / Library, favorites & playlists store
│   │       │   │   ├── online.store.ts                                        # 在线/扩展音源检索状态 / Online/custom source store
│   │       │   │   ├── player.store.ts                                        # 播放队列、模式与进度状态 / Playback queue & state store
│   │       │   │   ├── settings.store.ts                                      # 主题、布局、开屏与频谱设置 / Appearance & behavior store
│   │       │   │   └── source.store.ts                                        # 自定义音源列表状态 / Custom source list store
│   │       │   ├── types/                                                     # 前端类型定义 / Frontend types
│   │       │   │   ├── electron.d.ts                                          # window.electron 全局类型声明 / window.electron types
│   │       │   │   ├── music.ts                                               # 前端歌曲类型定义 / Frontend music types
│   │       │   │   ├── online.ts                                              # 在线音源数据模型类型 / Online source types
│   │       │   │   ├── playlist.ts                                            # 前端歌单类型定义 / Frontend playlist types
│   │       │   │   ├── settings.ts                                            # 前端设置与布局类型定义 / Frontend settings types
│   │       │   │   └── source.ts                                              # 前端扩展音源类型定义 / Frontend source types
│   │       │   ├── utils/                                                     # 前端工具集 / Utilities
│   │       │   │   ├── cover-color.ts                                         # 封面主副色提取与对比度适配 / Cover color extraction & contrast
│   │       │   │   ├── debounce.ts                                            # 防抖工具函数 / Debounce utility
│   │       │   │   ├── format.ts                                              # 时长、码率与时间格式化 / Duration, bitrate & time formatters
│   │       │   │   ├── lrc-parser.ts                                          # LRC 歌词与双语译文解析 / LRC & bilingual lyrics parser
│   │       │   │   ├── lyrics-parser.ts                                       # 歌词元信息与时间标签解析 / Lyrics metadata & tag parser
│   │       │   │   ├── media-url.ts                                           # local-image:// 协议转换工具 / local-image:// URL helper
│   │       │   │   ├── music-search.ts                                        # 高性能内存检索与排序引擎 / Indexed search & sort engine
│   │       │   │   └── palettes.ts                                            # Studio 调色板与 CSS 变量注入 / Studio palettes & CSS vars
│   │       │   ├── views/                                                     # 页面视图 / Page views
│   │       │   │   ├── Favorites.vue                                          # 我喜欢页面 / Favorites view
│   │       │   │   ├── Home.vue                                               # 经典/星轨双首页调度视图 / Classic & orbital home view
│   │       │   │   ├── LocalMusic.vue                                         # 本地音乐列表/黑胶网格视图 / Local music list & grid view
│   │       │   │   ├── Lyrics.vue                                             # 沉浸式同步歌词舞台视图 / Immersive synced lyrics stage
│   │       │   │   ├── PlaylistDetail.vue                                     # 歌单详情与曲目排序视图 / Playlist detail & sort view
│   │       │   │   ├── Playlists.vue                                          # 歌单列表视图 / Playlists view
│   │       │   │   ├── RecentlyPlayed.vue                                     # 最近播放视图 / Recently played view
│   │       │   │   └── Settings.vue                                           # 外观工坊、场景、布局与系统设置 / Settings & appearance workshop
│   │       │   ├── App.vue                                                    # 根壳组件、主题与布局/开屏调度 / Root shell, theme, layout & splash
│   │       │   ├── env.d.ts                                                   # Vite 客户端环境类型声明 / Vite env type declarations
│   │       │   └── main.ts                                                    # Vue 应用挂载与插件初始化 / Vue app entry & plugins
│   │       └── index.html                                                     # 渲染进程 HTML 入口模板 / Renderer HTML template
│   ├── .editorconfig                                                          # 编辑器缩进与编码规范 / Editor formatting config
│   ├── .prettierrc.json                                                       # Prettier 代码格式化配置 / Prettier config
│   ├── demo-source.js                                                         # 扩展音源脚本完整演示 / Demo custom source script
│   ├── electron-builder.yml                                                   # 多平台安装包打包配置 / Electron Builder packaging config
│   ├── electron.vite.config.ts                                                # Electron-Vite 构建配置 / Electron-Vite build config
│   ├── eslint-result.json                                                     # ESLint 历史检查输出记录 / Saved ESLint report JSON
│   ├── eslint.config.mts                                                      # ESLint 代码规范配置 / ESLint config
│   ├── example-source.js                                                      # 扩展音源脚本模板示例 / Example custom source template
│   ├── inspect_sources.js                                                     # 本地音源表调试检查脚本 / SQLite sources inspection script
│   ├── package-lock.json                                                      # npm 依赖锁定文件 / npm lockfile
│   ├── package.json                                                           # 桌面端依赖与构建脚本 / Desktop dependencies & scripts
│   ├── tsconfig.json                                                          # TypeScript 项目总配置 / Root TypeScript config
│   ├── tsconfig.node.json                                                     # 主进程/构建脚本 TS 配置 / Node & main TypeScript config
│   └── tsconfig.web.json                                                      # 渲染进程 TS 配置 / Renderer TypeScript config
├── Android/                                                                   # Android 移动端工程 / Mobile app (Capacitor 9 + Vue 3 + Media3 + SQLite)
│   ├── android/                                                               # Android 原生 Gradle 工程 / Native Gradle project
│   │   ├── app/                                                               # Android 应用模块 / Android app module
│   │   │   ├── src/
│   │   │   │   ├── androidTest/
│   │   │   │   │   └── java/
│   │   │   │   │       └── com/
│   │   │   │   │           └── getcapacitor/
│   │   │   │   │               └── myapp/
│   │   │   │   │                   └── ExampleInstrumentedTest.java           # 仪器测试模板 / Instrumented test template
│   │   │   │   ├── main/
│   │   │   │   │   ├── java/
│   │   │   │   │   │   └── com/
│   │   │   │   │   │       └── guli/
│   │   │   │   │   │           └── musicattendant/
│   │   │   │   │   │               ├── audio/                                 # 原生音频与频谱子系统 / Audio & visualizer
│   │   │   │   │   │               │   ├── AudioVisualizerEngine.java         # 实时 FFT 频谱与波形引擎 / Real-time FFT visualizer engine
│   │   │   │   │   │               │   ├── MusicPlaybackService.java          # Media3 后台播控与通知服务 / Media3 background playback service
│   │   │   │   │   │               │   ├── QueueMutationUtils.java            # 队列重排索引解析与无缝保护 / Queue reorder index helpers
│   │   │   │   │   │               │   └── VisualizerAudioProcessor.java      # ExoPlayer PCM 音频采样处理器 / ExoPlayer PCM tap processor
│   │   │   │   │   │               ├── db/                                    # 原生 SQLite 持久化 / Native SQLite DB
│   │   │   │   │   │               │   └── MusicDatabaseHelper.java           # 原生 SQLite 建表与曲库/歌词存储 / Native SQLite DB helper
│   │   │   │   │   │               ├── display/                               # 刷新率与安全区子系统 / Refresh rate & insets
│   │   │   │   │   │               │   ├── DisplayFrameRateController.java    # 窗口首选刷新率应用与上报 / Display refresh-rate controller
│   │   │   │   │   │               │   ├── DisplayFrameRateUtils.java         # 30/60/120Hz 物理模式匹配工具 / Display mode matching utils
│   │   │   │   │   │               │   └── SafeAreaInsetsUtils.java           # 系统栏/刘海安全区换算工具 / Safe-area inset CSS utils
│   │   │   │   │   │               ├── media/                                 # 扫描、封面与歌词解析 / Scan, cover & lyrics
│   │   │   │   │   │               │   ├── CoverEnrichmentManager.java        # 异步封面与元数据补全管理器 / Async cover & tag enrichment
│   │   │   │   │   │               │   ├── LyricsTagReader.java               # 内嵌/外置 LRC 多编码读取器 / Embedded & external LRC reader
│   │   │   │   │   │               │   ├── MediaFilterUtils.java              # 目录白名单与最小时长过滤 / Folder & duration filter utils
│   │   │   │   │   │               │   ├── MediaStoreScanner.java             # MediaStore 增量扫描与封面缓存 / Incremental MediaStore scanner
│   │   │   │   │   │               │   └── MediaSyncUtils.java                # 增量同步签名与去重键工具 / Incremental sync key helpers
│   │   │   │   │   │               ├── plugin/                                # Capacitor 原生插件 / Capacitor plugins
│   │   │   │   │   │               │   ├── LocalMusicPlugin.java              # 曲库、歌词、刷新率与设置插件 / Local music & settings plugin
│   │   │   │   │   │               │   ├── NativeAudioPlugin.java             # 播控、队列、定时与频谱插件 / Native audio playback plugin
│   │   │   │   │   │               │   └── PluginParamUtils.java              # PluginCall 参数安全转换工具 / Safe PluginCall param utils
│   │   │   │   │   │               └── MainActivity.java                      # 启动入口、EdgeToEdge 与插件注册 / MainActivity & plugin init
│   │   │   │   │   ├── res/                                                   # Android 原生资源 / Native resources
│   │   │   │   │   │   ├── drawable/
│   │   │   │   │   │   │   └── splash.png                                     # 默认原生启动过渡图 / Default native splash image
│   │   │   │   │   │   ├── drawable-land-hdpi/
│   │   │   │   │   │   │   └── splash.png                                     # 横屏原生启动图 (HDPI) / Landscape splash (HDPI)
│   │   │   │   │   │   ├── drawable-land-mdpi/
│   │   │   │   │   │   │   └── splash.png                                     # 横屏原生启动图 (MDPI) / Landscape splash (MDPI)
│   │   │   │   │   │   ├── drawable-land-xhdpi/
│   │   │   │   │   │   │   └── splash.png                                     # 横屏原生启动图 (XHDPI) / Landscape splash (XHDPI)
│   │   │   │   │   │   ├── drawable-land-xxhdpi/
│   │   │   │   │   │   │   └── splash.png                                     # 横屏原生启动图 (XXHDPI) / Landscape splash (XXHDPI)
│   │   │   │   │   │   ├── drawable-land-xxxhdpi/
│   │   │   │   │   │   │   └── splash.png                                     # 横屏原生启动图 (XXXHDPI) / Landscape splash (XXXHDPI)
│   │   │   │   │   │   ├── drawable-port-hdpi/
│   │   │   │   │   │   │   └── splash.png                                     # 竖屏原生启动图 (HDPI) / Portrait splash (HDPI)
│   │   │   │   │   │   ├── drawable-port-mdpi/
│   │   │   │   │   │   │   └── splash.png                                     # 竖屏原生启动图 (MDPI) / Portrait splash (MDPI)
│   │   │   │   │   │   ├── drawable-port-xhdpi/
│   │   │   │   │   │   │   └── splash.png                                     # 竖屏原生启动图 (XHDPI) / Portrait splash (XHDPI)
│   │   │   │   │   │   ├── drawable-port-xxhdpi/
│   │   │   │   │   │   │   └── splash.png                                     # 竖屏原生启动图 (XXHDPI) / Portrait splash (XXHDPI)
│   │   │   │   │   │   ├── drawable-port-xxxhdpi/
│   │   │   │   │   │   │   └── splash.png                                     # 竖屏原生启动图 (XXXHDPI) / Portrait splash (XXXHDPI)
│   │   │   │   │   │   ├── layout/
│   │   │   │   │   │   │   └── activity_main.xml                              # 主界面布局容器 / Main activity layout XML
│   │   │   │   │   │   ├── mipmap-anydpi-v26/
│   │   │   │   │   │   │   ├── ic_launcher.xml                                # 自适应桌面图标配置 / Adaptive launcher icon XML
│   │   │   │   │   │   │   └── ic_launcher_round.xml                          # 自适应圆形图标配置 / Adaptive round icon XML
│   │   │   │   │   │   ├── mipmap-hdpi/
│   │   │   │   │   │   │   ├── ic_launcher.png                                # 桌面启动图标 (HDPI) / Launcher icon (HDPI)
│   │   │   │   │   │   │   ├── ic_launcher_foreground.png                     # 自适应图标前景层 (HDPI) / Adaptive icon foreground (HDPI)
│   │   │   │   │   │   │   └── ic_launcher_round.png                          # 圆形桌面图标 (HDPI) / Round launcher icon (HDPI)
│   │   │   │   │   │   ├── mipmap-mdpi/
│   │   │   │   │   │   │   ├── ic_launcher.png                                # 桌面启动图标 (MDPI) / Launcher icon (MDPI)
│   │   │   │   │   │   │   ├── ic_launcher_foreground.png                     # 自适应图标前景层 (MDPI) / Adaptive icon foreground (MDPI)
│   │   │   │   │   │   │   └── ic_launcher_round.png                          # 圆形桌面图标 (MDPI) / Round launcher icon (MDPI)
│   │   │   │   │   │   ├── mipmap-xhdpi/
│   │   │   │   │   │   │   ├── ic_launcher.png                                # 桌面启动图标 (XHDPI) / Launcher icon (XHDPI)
│   │   │   │   │   │   │   ├── ic_launcher_foreground.png                     # 自适应图标前景层 (XHDPI) / Adaptive icon foreground (XHDPI)
│   │   │   │   │   │   │   └── ic_launcher_round.png                          # 圆形桌面图标 (XHDPI) / Round launcher icon (XHDPI)
│   │   │   │   │   │   ├── mipmap-xxhdpi/
│   │   │   │   │   │   │   ├── ic_launcher.png                                # 桌面启动图标 (XXHDPI) / Launcher icon (XXHDPI)
│   │   │   │   │   │   │   ├── ic_launcher_foreground.png                     # 自适应图标前景层 (XXHDPI) / Adaptive icon foreground (XXHDPI)
│   │   │   │   │   │   │   └── ic_launcher_round.png                          # 圆形桌面图标 (XXHDPI) / Round launcher icon (XXHDPI)
│   │   │   │   │   │   ├── mipmap-xxxhdpi/
│   │   │   │   │   │   │   ├── ic_launcher.png                                # 桌面启动图标 (XXXHDPI) / Launcher icon (XXXHDPI)
│   │   │   │   │   │   │   ├── ic_launcher_foreground.png                     # 自适应图标前景层 (XXXHDPI) / Adaptive icon foreground (XXXHDPI)
│   │   │   │   │   │   │   └── ic_launcher_round.png                          # 圆形桌面图标 (XXXHDPI) / Round launcher icon (XXXHDPI)
│   │   │   │   │   │   ├── values/
│   │   │   │   │   │   │   ├── ic_launcher_background.xml                     # 图标背景色定义 / Launcher icon background color
│   │   │   │   │   │   │   ├── strings.xml                                    # 默认英文应用名资源 / Default app strings (EN)
│   │   │   │   │   │   │   └── styles.xml                                     # 原生主题样式定义 / Android theme styles
│   │   │   │   │   │   ├── values-ar/
│   │   │   │   │   │   │   └── strings.xml                                    # 阿拉伯语应用名资源 / Arabic app strings
│   │   │   │   │   │   ├── values-es/
│   │   │   │   │   │   │   └── strings.xml                                    # 西班牙语应用名资源 / Spanish app strings
│   │   │   │   │   │   ├── values-fr/
│   │   │   │   │   │   │   └── strings.xml                                    # 法语应用名资源 / French app strings
│   │   │   │   │   │   ├── values-ru/
│   │   │   │   │   │   │   └── strings.xml                                    # 俄语应用名资源 / Russian app strings
│   │   │   │   │   │   ├── values-zh-rCN/
│   │   │   │   │   │   │   └── strings.xml                                    # 简体中文应用名资源 / Simplified Chinese app strings
│   │   │   │   │   │   └── xml/
│   │   │   │   │   │       ├── file_paths.xml                                 # FileProvider 共享路径配置 / FileProvider paths config
│   │   │   │   │   │       └── locales_config.xml                             # Android 13+ 应用内语言清单 / Per-app locales config
│   │   │   │   │   └── AndroidManifest.xml                                    # 权限、前台服务与 Activity 清单 / Android manifest
│   │   │   │   └── test/
│   │   │   │       └── java/
│   │   │   │           └── com/
│   │   │   │               └── guli/
│   │   │   │                   └── musicattendant/                            # JUnit 本地单元测试 / JUnit unit tests
│   │   │   │                       ├── audio/
│   │   │   │                       │   ├── QueueMutationUtilsTest.java        # 队列重排索引单元测试 / QueueMutationUtils unit test
│   │   │   │                       │   └── VisualizerAudioProcessorTest.java  # PCM 采样处理器单元测试 / VisualizerAudioProcessor unit test
│   │   │   │                       ├── display/
│   │   │   │                       │   ├── DisplayFrameRateUtilsTest.java     # 刷新率模式匹配单元测试 / DisplayFrameRateUtils unit test
│   │   │   │                       │   └── SafeAreaInsetsUtilsTest.java       # 安全区像素换算单元测试 / SafeAreaInsetsUtils unit test
│   │   │   │                       ├── LyricsTagReaderTest.java               # 歌词多编码读取单元测试 / LyricsTagReader unit test
│   │   │   │                       ├── MediaFilterUtilsTest.java              # 目录与时长过滤单元测试 / MediaFilterUtils unit test
│   │   │   │                       ├── MediaSyncUtilsTest.java                # 增量同步辅助函数单元测试 / MediaSyncUtils unit test
│   │   │   │                       └── PluginParamUtilsTest.java              # 插件参数转换单元测试 / PluginParamUtils unit test
│   │   │   ├── .gitignore                                                     # app 模块忽略规则 / App module ignore rules
│   │   │   ├── build.gradle                                                   # App 依赖、签名与混淆配置 / App Gradle build config
│   │   │   ├── capacitor.build.gradle                                         # Capacitor 插件依赖自动配置 / Auto-generated Capacitor deps
│   │   │   └── proguard-rules.pro                                             # R8 代码混淆保留规则 / R8 ProGuard keep rules
│   │   ├── gradle/
│   │   │   ├── wrapper/
│   │   │   │   ├── gradle-wrapper.jar                                         # Gradle Wrapper 核心 JAR / Gradle Wrapper binary JAR
│   │   │   │   └── gradle-wrapper.properties                                  # Gradle 发行版下载地址与版本 / Gradle Wrapper version config
│   │   │   └── gradle-daemon-jvm.properties                                   # Gradle Daemon JVM 配置 / Gradle daemon JVM config
│   │   ├── .gitignore                                                         # Android 原生工程忽略规则 / Native Gradle ignore rules
│   │   ├── build.gradle                                                       # 根 Gradle 构建配置 / Root Gradle build script
│   │   ├── capacitor.settings.gradle                                          # Capacitor 模块自动引入配置 / Capacitor Gradle settings
│   │   ├── Capacitor移动端构建指南.md                                         # 真机调试、签名与打包指南 / Android build & signing guide
│   │   ├── gradle.properties                                                  # Gradle JVM 与构建属性 / Gradle properties
│   │   ├── gradlew                                                            # Linux/macOS Gradle Wrapper / Gradle Wrapper script (Unix)
│   │   ├── gradlew.bat                                                        # Windows Gradle Wrapper / Gradle Wrapper script (Windows)
│   │   ├── settings.gradle                                                    # Gradle 多模块设置 / Gradle settings
│   │   └── variables.gradle                                                   # SDK 与依赖版本统一变量 / Shared SDK & dependency versions
│   ├── public/                                                                # Web 静态品牌资源 / Public Web brand assets
│   │   ├── app-icon.png                                                       # 应用内展示高清品牌图标 / In-app high-res brand icon
│   │   └── favicon.ico                                                        # 浏览器预览图标 / Browser preview favicon
│   ├── src/                                                                   # 移动端前端源码 / Mobile Vue 3 source
│   │   ├── __tests__/                                                         # Vitest 前端单元测试 / Vitest unit tests
│   │   │   ├── about-version.spec.ts                                          # 三处版本号一致性校验测试 / Version alignment test
│   │   │   ├── App.spec.ts                                                    # 应用壳层挂载测试 / App shell mount test
│   │   │   ├── appearance-customization.spec.ts                               # 调色板、取色与声波生成测试 / Palette, cover color & waveform test
│   │   │   ├── audio-bands.spec.ts                                            # 4 频段能量提取与调度测试 / Audio bands & demand test
│   │   │   ├── format.spec.ts                                                 # 时长与码率格式化测试 / Format utility tests
│   │   │   ├── frame-rate.spec.ts                                             # 30/60/120Hz 帧率同步测试 / Frame-rate sync tests
│   │   │   ├── full-player-stage.spec.ts                                      # 全屏播放器舞台切换测试 / Full player stage tests
│   │   │   ├── home-customize-sheet.spec.ts                                   # 首页定制抽屉与排序测试 / Home customize sheet test
│   │   │   ├── library-features.spec.ts                                       # 收藏、隐藏与批量操作测试 / Library feature integration test
│   │   │   ├── locales.spec.ts                                                # 6 国语言包键完整性校验 / 6-locale key parity test
│   │   │   ├── lrc-parser.spec.ts                                             # LRC 歌词解析与定位测试 / LRC parser tests
│   │   │   ├── orbital-constellation-styles.spec.ts                           # 星盘统计与频谱律动测试 / Orbital constellation tests
│   │   │   ├── player.store.spec.ts                                           # 播放队列与模式状态测试 / Player store tests
│   │   │   ├── sort.spec.ts                                                   # 多语言曲目排序测试 / Multilingual sort tests
│   │   │   ├── splash-overlay.spec.ts                                         # 开屏全屏背景与安全区测试 / Splash overlay & safe-area test
│   │   │   └── startup-restore.spec.ts                                        # 启动去重与主题恢复测试 / Startup restore & theme tests
│   │   ├── assets/
│   │   │   └── styles/
│   │   │       ├── main.scss                                                  # 全局基础样式 / Global base styles
│   │   │       ├── theme-tokens.scss                                          # 主题语义令牌样式 / Theme design tokens
│   │   │       ├── themes.scss                                                # 深浅双主题变量定义 / Dark & light theme rules
│   │   │       └── variables.scss                                             # SCSS 通用变量定义 / SCSS shared variables
│   │   ├── components/
│   │   │   ├── Base/
│   │   │   │   ├── AddToPlaylistSheet.vue                                     # 添加到歌单底部抽屉 / Add-to-playlist bottom sheet
│   │   │   │   ├── ConfirmDialog.vue                                          # 确认对话框 / Confirm dialog
│   │   │   │   ├── CreatePlaylistModal.vue                                    # 新建/编辑歌单弹窗 / Create/edit playlist modal
│   │   │   │   ├── EditSongModal.vue                                          # 编辑歌曲信息弹窗 / Edit track metadata modal
│   │   │   │   ├── EmptyState.vue                                             # 空状态引导组件 / Empty state component
│   │   │   │   ├── FolderFilterSheet.vue                                      # 扫描目录过滤抽屉 / Folder filter sheet
│   │   │   │   ├── HomeCustomizeSheet.vue                                     # 首页形态切换与排序抽屉 / Home layout customize sheet
│   │   │   │   ├── LyricsEditorModal.vue                                      # 歌词导入、编辑与保存弹窗 / Lyrics import & editor modal
│   │   │   │   ├── SearchInput.vue                                            # 搜索输入栏组件 / Search input component
│   │   │   │   ├── SleepTimerSheet.vue                                        # 睡眠定时设置抽屉 / Sleep timer sheet
│   │   │   │   ├── SongActionSheet.vue                                        # 单曲操作底部菜单 / Track action sheet
│   │   │   │   ├── SongListItem.vue                                           # 歌曲列表项（舒展/紧凑）/ Track list item component
│   │   │   │   └── ToastContainer.vue                                         # 轻提示容器 / Toast container
│   │   │   ├── Home/                                                          # 星轨首页专属组件 / Orbital home components
│   │   │   │   ├── OrbitalHeroStage.vue                                       # 无框黑胶雕塑主舞台 / Orbital hero vinyl stage
│   │   │   │   ├── OrbitalStatsConstellation.vue                              # 星盘数据概览与 4 频段律动 / Orbital stats & 4-band canvas
│   │   │   │   └── VinylCoverFlow.vue                                         # 横向黑胶封套滑轨浏览流 / Horizontal vinyl cover flow
│   │   │   ├── Layout/
│   │   │   │   ├── Splash/                                                    # 4 套精简开屏动画 / 4 splash animations
│   │   │   │   │   ├── DefaultNebulaSplash.vue                                # 开屏动画：星际穿梭 (cosmic) / Cosmic splash animation
│   │   │   │   │   ├── EmeraldSanctuarySplash.vue                             # 开屏动画：翡翠圣域 (emerald) / Emerald splash animation
│   │   │   │   │   ├── EtherealGeometrySplash.vue                             # 开屏动画：极简几何 (ethereal) / Ethereal splash animation
│   │   │   │   │   └── SiliconOrderSplash.vue                                 # 开屏动画：硅基秩序 (silicon) / Silicon splash animation
│   │   │   │   ├── AmbientAuraBackground.vue                                  # 流体极光氛围动态背景 / Ambient aura background
│   │   │   │   ├── BottomNav.vue                                              # 底部导航（悬浮胶囊/贴底）/ Bottom nav (floating/docked)
│   │   │   │   ├── FullPlayerOverlay.vue                                      # 全屏播放器（4 舞台/歌词/6 频谱）/ Full player overlay
│   │   │   │   ├── MiniPlayerBar.vue                                          # 悬浮迷你播控条 / Floating mini player bar
│   │   │   │   ├── PlayQueueSheet.vue                                         # 可拖拽播放队列抽屉 / Reorderable play queue sheet
│   │   │   │   └── SplashOverlay.vue                                          # 开屏覆盖层与状态栏协调 / Splash overlay & status bar sync
│   │   │   └── Player/                                                        # 全屏播放器舞台与进度条 / Player stages & scrubber
│   │   │       ├── CassetteStage.vue                                          # 复古磁带双卷轴舞台 / Cassette tape stage
│   │   │       ├── LiquidOrbStage.vue                                         # 液态声球呼吸变形舞台 / Liquid orb reactive stage
│   │   │       └── WaveformScrubber.vue                                       # 声波轨道可触控进度条 / Waveform scrubber bar
│   │   ├── composables/                                                       # 移动端组合式函数 / Composables
│   │   │   ├── useAudioEngine.ts                                              # 原生 Media3/Web Audio 双引擎 / Dual audio engine composable
│   │   │   ├── useBackButton.ts                                               # 物理/手势返回键逐层关闭 / Hardware back button handler
│   │   │   ├── useConfirm.ts                                                  # 全局确认对话框调度 / Confirm dialog composable
│   │   │   ├── useDynamicTheme.ts                                             # 封面动态取色与令牌同步 / Dynamic cover theme sync
│   │   │   ├── useHaptics.ts                                                  # Capacitor 触觉反馈封装 / Haptics feedback wrapper
│   │   │   ├── useMemoryOptimization.ts                                       # 前后台动画暂停与省电 / Background animation pause
│   │   │   ├── useOverlaySheets.ts                                            # 底部抽屉与弹窗层级栈 / Overlay sheet stack manager
│   │   │   ├── usePlaybackGuard.ts                                            # 失效曲目校验与播放提醒 / Playback validity guard
│   │   │   ├── useScrollState.ts                                              # 滚动期间动画节流状态 / Scroll-idle animation throttle
│   │   │   ├── useSplashLifecycle.ts                                          # 开屏定时器与 Canvas 清理 / Splash lifecycle cleanup
│   │   │   └── useToast.ts                                                    # 全局 Toast 提示管理 / Toast notification manager
│   │   ├── locales/                                                           # 国际化模块 / Localization (i18n)
│   │   │   ├── messages/
│   │   │   │   ├── ar-SA.ts                                                   # 阿拉伯语语言包 (RTL) / Arabic messages (RTL)
│   │   │   │   ├── en-US.ts                                                   # 英文语言包 / English messages
│   │   │   │   ├── es-ES.ts                                                   # 西班牙语语言包 / Spanish messages
│   │   │   │   ├── fr-FR.ts                                                   # 法语语言包 / French messages
│   │   │   │   ├── ru-RU.ts                                                   # 俄语语言包 / Russian messages
│   │   │   │   └── zh-CN.ts                                                   # 简体中文语言包 / Simplified Chinese messages
│   │   │   └── index.ts                                                       # 语言初始化与 RTL 切换 / i18n setup & RTL switching
│   │   ├── router/
│   │   │   └── index.ts                                                       # 移动端路由配置 / Mobile router config
│   │   ├── services/                                                          # 原生桥接与 Web 降级 / Native bridge & fallback
│   │   │   ├── bridge.ts                                                      # 运行环境判别与插件统一桥接 / Platform detection & plugin bridge
│   │   │   ├── media-url.ts                                                   # 本地音频与封面 URI 转换 / Local audio & cover URI helper
│   │   │   ├── native-plugins.ts                                              # 原生插件 TypeScript 契约 / Native plugin TS contracts
│   │   │   └── web-fallback.ts                                                # 浏览器预览 Web 音频降级 / Browser Web Audio fallback
│   │   ├── stores/                                                            # Pinia 状态管理 / Pinia stores
│   │   │   ├── library.store.ts                                               # 扫描、权限、收藏、歌词与歌单 / Library, lyrics & playlists store
│   │   │   ├── player.store.ts                                                # 队列、进度与睡眠定时状态 / Player queue & sleep timer store
│   │   │   └── settings.store.ts                                              # 主题、调色板、刷新率与系统栏 / Theme, palette & frame-rate store
│   │   ├── types/
│   │   │   ├── music.ts                                                       # 歌曲类型定义 / Music types
│   │   │   ├── playlist.ts                                                    # 歌单类型定义 / Playlist types
│   │   │   └── settings.ts                                                    # 设置与个性形态类型定义 / Settings & style types
│   │   ├── utils/                                                             # 前端工具函数 / Utilities
│   │   │   ├── audio-bands.ts                                                 # FFT 4 频段能量提取与平滑 / FFT 4-band smoothing utility
│   │   │   ├── cover-color.ts                                                 # 封面主副色提取与对比度适配 / Cover color extraction & contrast
│   │   │   ├── debounce.ts                                                    # 防抖工具函数 / Debounce utility
│   │   │   ├── format.ts                                                      # 时长、艺人、码率与大小格式化 / Metadata & duration formatters
│   │   │   ├── frame-rate.ts                                                  # 30/60/120Hz 帧率归一化工具 / 30/60/120Hz frame-rate helper
│   │   │   ├── lrc-parser.ts                                                  # LRC 歌词解析与当前行定位 / LRC parser & line lookup
│   │   │   ├── sort.ts                                                        # 多语言曲目与歌单排序工具 / Multilingual sort utility
│   │   │   └── waveform.ts                                                    # 确定性声波轮廓振幅生成 / Deterministic waveform generator
│   │   ├── views/                                                             # 移动端页面视图 / Mobile views
│   │   │   ├── FavoritesView.vue                                              # 我喜欢页面 / Favorites view
│   │   │   ├── HomeView.vue                                                   # 星轨/经典双形态首页视图 / Orbital & classic home view
│   │   │   ├── LocalMusicView.vue                                             # 本地曲库、搜索与目录过滤 / Local music & filter view
│   │   │   ├── PlaylistDetailView.vue                                         # 歌单详情与曲目拖拽排序 / Playlist detail & drag-sort view
│   │   │   ├── PlaylistsView.vue                                              # 歌单列表（网格/列表双视图）/ Playlists grid/list view
│   │   │   ├── RecentlyPlayedView.vue                                         # 最近播放视图 / Recently played view
│   │   │   └── SettingsView.vue                                               # 外观、刷新率、扫描与关于页 / Settings, refresh rate & about view
│   │   ├── App.vue                                                            # 移动壳层、极光背景、导航与开屏 / Mobile shell, aura, nav & splash
│   │   └── main.ts                                                            # 应用入口与插件挂载 / App entry & plugin setup
│   ├── .gitignore                                                             # 移动端 Git 忽略规则 / Mobile Git ignore rules
│   ├── .prettierrc.json                                                       # Prettier 代码格式化配置 / Prettier config
│   ├── capacitor.config.ts                                                    # Capacitor 应用与插件配置 / Capacitor app & plugin config
│   ├── env.d.ts                                                               # Vite 与 Vue 全局类型声明 / Vite & Vue env declarations
│   ├── eslint.config.ts                                                       # ESLint 代码规范配置 / ESLint config
│   ├── index.html                                                             # 移动端 Web 入口模板 / Mobile Web HTML template
│   ├── package-lock.json                                                      # npm 依赖锁定文件 / npm lockfile
│   ├── package.json                                                           # 移动端依赖与构建/同步脚本 / Mobile dependencies & scripts
│   ├── README.md                                                              # 移动端开发说明 / Mobile template README
│   ├── tsconfig.app.json                                                      # 应用源码 TS 配置 / App TypeScript config
│   ├── tsconfig.json                                                          # TypeScript 项目总配置 / Root TypeScript config
│   ├── tsconfig.node.json                                                     # 构建工具 TS 配置 / Node TypeScript config
│   ├── tsconfig.vitest.json                                                   # Vitest 测试 TS 配置 / Vitest TypeScript config
│   ├── vite.config.ts                                                         # Vite 构建配置 / Vite build config
│   └── vitest.config.ts                                                       # Vitest 单元测试配置 / Vitest test config
├── .gitignore                                                                 # Git 忽略规则 / Root Git ignore rules
├── LICENSE                                                                    # AGPL-3.0 开源许可证 / AGPL-3.0 license
└── README.md                                                                  # 项目总览说明文档 / Project overview README
```

---

<div align="center">

基于 <a href="LICENSE">AGPL-3.0</a> 许可证开源 · Copyright (c) 2026-Present <a href="https://github.com/yeflyleaf">yeflyleaf</a><br>
<small><em>Licensed under <a href="LICENSE">AGPL-3.0</a> · Copyright (c) 2026-Present <a href="https://github.com/yeflyleaf">yeflyleaf</a></em></small>

</div>
