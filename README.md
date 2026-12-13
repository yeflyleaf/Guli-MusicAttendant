<h1 align="center">🎵 故里音乐助手</h1>

<p align="center">
  <img src="./Frontend/build/icons/icon.ico" width="64" alt="Logo">
</p>

<p align="center">
  <a href="https://vuejs.org/">
    <img src="https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vuedotjs&logoColor=white" alt="Vue">
  </a>
  <a href="https://www.typescriptlang.org/">
    <img src="https://img.shields.io/badge/TypeScript-5.9%2B-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  </a>
  <a href="https://www.electronjs.org/">
    <img src="https://img.shields.io/badge/Electron-39-47848F?logo=electron&logoColor=white" alt="Electron">
  </a>
  <a href="https://capacitorjs.com/">
    <img src="https://img.shields.io/badge/Capacitor-9-119EFF?logo=capacitor&logoColor=white" alt="Capacitor">
  </a>
  <a href="https://developer.android.com/">
    <img src="https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white" alt="Android">
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-AGPL_v3-blue.svg" alt="License">
  </a>
</p>

**全平台本地离线音乐管理系统**

覆盖桌面端（Electron 39 + Vue 3 + TypeScript + Element Plus + SQLite）与 Android 移动端（Capacitor 9 + Vue 3 + TypeScript + AndroidX Media3 + SQLite），纯本地离线运行，注重隐私安全与高性能体验。

---

<p align="center">
  <img src="./Frontend/public/Home.png" width="800" alt="Home">
</p>

---

## 功能特性

### 双端通用能力

| 模块               | 说明                                                                                                                                          |
| :----------------- | :-------------------------------------------------------------------------------------------------------------------------------------------- |
| **本地音乐库**     | 扫描本地目录或设备 MediaStore，自动解析音频标签、封面及内嵌/外置 LRC 歌词，支持搜索与批量管理                                                 |
| **歌单与收藏**     | 支持自定义歌单、拖拽排序、我喜欢、最近播放记录与可视化播放队列                                                                                |
| **播放与听感**     | 支持顺序/循环/单曲/随机播放、无缝切歌、播放状态记忆及 5 种音频频谱可视化（可调帧率）                                                          |
| **播控与离线安全** | 支持系统媒体键、通知栏及蓝牙耳机按键控制；全量数据本地 SQLite 持久化，零云端依赖                                                              |
| **多语言支持**     | 完整适配简体中文（`zh-CN`）、English（`en-US`）、Français（`fr-FR`）、Русский（`ru-RU`）、Español（`es-ES`）、العربية（`ar-SA`，含 RTL 布局） |

### 端侧差异特性

| 平台                            | 专属特性                                                                                                                                                                       |
| :------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **桌面端 (`Frontend/`)**        | 8 套外观主题（深色、浅色及 6 套动态背景）、12 套开屏动画、标题栏一键双主题切换、迷你小窗模式、系统托盘、全局快捷键、便携模式与扩展音源管理                                     |
| **Android 移动端 (`Android/`)** | 深色/浅色双主题与沉浸式状态栏明暗自适应、4 套开屏动画（星际穿梭、翡翠圣域、硅基秩序、极简几何）、Media3 后台播放服务与原生 PCM 频谱采样、目录/时长扫描过滤、睡眠定时与触觉反馈 |

---

## 性能优化

| 策略                       | 说明                                                                              |
| :------------------------- | :-------------------------------------------------------------------------------- |
| **启动预加载与缓冲**       | 启动阶段并行加载配置与曲库，结合开屏动画平滑过渡，降低冷启动等待感知              |
| **渐进式渲染与视图缓存**   | 大曲库分批渲染并配合 `<keep-alive>` 页面缓存，保障数千首歌曲快速切换              |
| **频谱帧率节流与后台省电** | 音频可视化支持帧率上限控制，应用切入后台时自动暂停非必要渲染与动画                |
| **原生媒体与封面缓存**     | 移动端基于 Media3 独立前台服务与封面缓存机制，降低 WebView 内存占用并稳定后台播控 |

---

## 快速开始

### 环境要求

| 平台               | 环境要求                                                                                  |
| :----------------- | :---------------------------------------------------------------------------------------- |
| **桌面端**         | Node.js >= 20（推荐 22+）、npm >= 10；Windows 10+ / macOS 10.15+ / Linux                  |
| **Android 移动端** | Node.js >= 22.18（或 >= 24.12）、Java 21+、Android Studio（`minSdk 26` / `targetSdk 37`） |

### 桌面端 (`Frontend/`)

```bash
git clone https://github.com/yeflyleaf/Guli_MusicAttendant.git
cd Guli_MusicAttendant/Frontend

npm install
npm run dev          # 开发调试
npm run build        # 生产构建
npm run build:win    # 打包 Windows（另有 build:mac / build:linux）
```

### Android 移动端 (`Android/`)

```bash
cd Guli_MusicAttendant/Android

npm install
npm run dev          # 浏览器快速预览（Web 音频降级）
npm run cap:build    # 类型检查、构建并同步至 Android 原生工程
npm run cap:open     # 使用 Android Studio 调试或打包 APK / AAB
```

更多真机调试、证书签名、混淆配置与 Gradle 校验步骤，请参见 [Android 移动端打包与调试指南](./Android/android/Capacitor移动端构建指南.md)。

---

## 项目结构

```text
Guli_MusicAttendant/
├── Frontend/                                              # 桌面端应用 (Electron 39 + Vue 3 + Element Plus + SQLite)
│   ├── build/                                             # 桌面端打包资源
│   │   ├── icons/
│   │   │   └── icon.ico                                   # 应用品牌图标
│   │   └── installer.nsh                                  # Windows NSIS 安装脚本
│   ├── public/
│   │   └── Home.png                                       # 主页预览截图
│   ├── src/
│   │   ├── main/                                          # Electron 主进程
│   │   │   ├── index.ts                                   # 主进程启动入口、生命周期与单实例管理
│   │   │   ├── db/                                        # SQLite 数据持久化层
│   │   │   │   ├── index.ts                               # 数据库初始化与连接封装
│   │   │   │   ├── schema.sql                             # 曲库、歌单、配置与音源表结构
│   │   │   │   └── repositories/                          # 数据仓储实现
│   │   │   │       ├── music.repo.ts                      # 歌曲曲库 CRUD、收藏与播放历史
│   │   │   │       ├── playlist.repo.ts                   # 歌单与歌单曲目排序管理
│   │   │   │       ├── setting.repo.ts                    # 应用设置键值存取
│   │   │   │       └── source.repo.ts                     # 扩展音源配置存取
│   │   │   ├── ipc/                                       # 主进程与渲染进程 IPC 通道注册
│   │   │   │   ├── index.ts                               # IPC 模块汇总注册入口
│   │   │   │   ├── dialog.ipc.ts                          # 系统文件/目录选择弹窗
│   │   │   │   ├── media.ipc.ts                           # 音频流与媒体资源处理
│   │   │   │   ├── music.ipc.ts                           # 曲库扫描、元数据更新与删除
│   │   │   │   ├── playlist.ipc.ts                        # 歌单管理接口
│   │   │   │   ├── settings.ipc.ts                        # 设置读写与重置接口
│   │   │   │   ├── tray.ipc.ts                            # 系统托盘交互接口
│   │   │   │   └── window.ipc.ts                          # 窗口最小化、最大化与迷你模式切换
│   │   │   ├── services/                                  # 主进程核心业务服务
│   │   │   │   ├── metadata.service.ts                    # 音频标签、内嵌封面与歌词解析
│   │   │   │   ├── protocol.service.ts                    # 自定义本地媒体协议注册
│   │   │   │   ├── scanner.service.ts                     # 本地音乐文件夹递归扫描
│   │   │   │   ├── tray.service.ts                        # 系统托盘菜单与图标控制
│   │   │   │   └── window.service.ts                      # 主窗口、迷你窗状态与硬件加速配置
│   │   │   ├── types/                                     # 主进程共享类型 (music / playlist / settings / source)
│   │   │   └── utils/                                     # 主进程工具 (logger.ts / paths.ts)
│   │   ├── preload/                                       # 预加载桥接层 (Context Bridge)
│   │   │   ├── index.ts                                   # 暴露受控 IPC API 至渲染进程
│   │   │   └── index.d.ts                                 # 预加载接口类型声明
│   │   └── renderer/                                      # Vue 3 渲染进程
│   │       ├── index.html                                 # 渲染进程 HTML 模板
│   │       └── src/
│   │           ├── main.ts                                # Vue 应用挂载与插件初始化
│   │           ├── App.vue                                # 根壳组件、主题挂载与开屏调度
│   │           ├── env.d.ts                               # Vite 客户端环境类型声明
│   │           ├── assets/styles/                         # 全局样式 (main / theme-tokens / variables.scss)
│   │           ├── components/
│   │           │   ├── Base/                              # 通用组件 (AddToPlaylistDialog / CustomConfirmDialog / SearchBar / SongCard)
│   │           │   ├── Icons/
│   │           │   │   └── VolumeIcons.ts                 # 音量状态矢量图标定义
│   │           │   ├── Layout/                            # 布局与开屏组件
│   │           │   │   ├── Header.vue                     # 顶部标题栏与双主题快捷切换
│   │           │   │   ├── Sidebar.vue                    # 左侧导航栏与歌单快捷入口
│   │           │   │   ├── FooterPlayer.vue               # 底部播控栏与音频频谱画布
│   │           │   │   ├── MiniPlayer.vue                 # 可拖拽迷你小窗播放器
│   │           │   │   ├── PlayQueue.vue                  # 可拖拽排序播放队列抽屉
│   │           │   │   ├── SplashScreen.vue               # 开屏动画调度器 (含星际穿梭)
│   │           │   │   └── *Splash.vue                    # 其余 11 套桌面端开屏动画组件 (共 12 套)
│   │           │   ├── Settings/
│   │           │   │   └── SourceManagerDialog.vue        # 扩展音源管理弹窗
│   │           │   └── Theme/                             # 6 套动态视觉背景组件
│   │           │       ├── InterstellarCruiseBackground.vue   # 星际巡航
│   │           │       ├── GothicSanctuaryBackground.vue      # 烛光曳影
│   │           │       ├── PapercutTheatreBackground.vue      # 剪纸戏梦
│   │           │       ├── QuantumFoamBackground.vue          # 虚空湮灭
│   │           │       ├── SugarLandBackground.vue            # 糖果乐园
│   │           │       └── WastelandAfterglowBackground.vue   # 废土余晖
│   │           ├── hooks/                                 # Vue 组合式函数
│   │           │   ├── useAudio.ts                        # Web Audio 引擎与频谱采集
│   │           │   ├── useConfirm.ts                      # 统一确认弹窗调度
│   │           │   ├── useIpc.ts                          # 渲染层 IPC 调用封装
│   │           │   ├── useKeyboardControls.ts             # 全局/应用内快捷键与媒体键监听
│   │           │   └── useMemoryOptimization.ts           # 后台动画暂停与内存回收
│   │           ├── locales/                               # 国际化模块
│   │           │   ├── index.ts                           # vue-i18n 实例与语言切换
│   │           │   └── messages/                          # 6 国语言包 (zh-CN / en-US / fr-FR / ru-RU / es-ES / ar-SA)
│   │           ├── router/
│   │           │   └── index.ts                           # 桌面端路由配置
│   │           ├── store/                                 # Pinia 状态管理
│   │           │   ├── library.store.ts                   # 本地曲库、收藏、历史与歌单状态
│   │           │   ├── online.store.ts                    # 在线/扩展音源检索状态
│   │           │   ├── player.store.ts                    # 播放状态、队列、模式与进度同步
│   │           │   ├── settings.store.ts                  # 外观、开屏、频谱与行为设置
│   │           │   └── source.store.ts                    # 自定义音源列表管理
│   │           ├── types/                                 # 前端类型 (electron.d / music / online / playlist / settings / source)
│   │           ├── utils/                                 # 工具集 (debounce / format / lrc-parser / lyrics-parser)
│   │           └── views/                                 # 页面视图
│   │               ├── Home.vue                           # 首页概览
│   │               ├── LocalMusic.vue                     # 本地音乐列表与表头配置
│   │               ├── Favorites.vue                      # 我喜欢
│   │               ├── RecentlyPlayed.vue                 # 最近播放
│   │               ├── Playlists.vue                      # 歌单列表
│   │               ├── PlaylistDetail.vue                 # 歌单详情与曲目排序
│   │               ├── Lyrics.vue                         # 沉浸式同步歌词页
│   │               └── Settings.vue                       # 外观、主题、开屏、播放与托盘设置
│   ├── electron.vite.config.ts                            # Electron-Vite 构建配置
│   ├── electron-builder.yml                               # 多平台安装包打包配置
│   ├── eslint.config.mts                                  # ESLint 代码规范配置
│   ├── tsconfig.json / tsconfig.node.json / tsconfig.web.json
│   └── package.json                                       # 桌面端依赖与构建脚本
│
├── Android/                                               # Android 移动端工程 (Capacitor 9 + Vue 3 + Media3)
│   ├── public/                                            # Web 静态品牌资源
│   │   ├── app-icon.png                                   # 应用内展示用高清品牌图标
│   │   └── favicon.ico                                    # 浏览器预览图标
│   ├── src/                                               # 移动端 Vue 3 前端源码
│   │   ├── main.ts                                        # 应用入口与插件挂载
│   │   ├── App.vue                                        # 移动壳层、底部导航、浮层与开屏协调
│   │   ├── assets/styles/                                 # 样式令牌与双主题变量 (main / themes / theme-tokens / variables.scss)
│   │   ├── components/
│   │   │   ├── Base/                                      # 移动端基础弹窗与触控组件
│   │   │   │   ├── AddToPlaylistSheet.vue                 # 添加到歌单底部抽屉
│   │   │   │   ├── ConfirmDialog.vue                      # 确认对话框
│   │   │   │   ├── CreatePlaylistModal.vue                # 新建/编辑歌单弹窗
│   │   │   │   ├── EditSongModal.vue                      # 编辑歌曲信息弹窗
│   │   │   │   ├── EmptyState.vue                         # 空状态引导组件
│   │   │   │   ├── FolderFilterSheet.vue                  # 设备扫描目录过滤抽屉
│   │   │   │   ├── SearchInput.vue                        # 移动端搜索输入栏
│   │   │   │   ├── SleepTimerSheet.vue                    # 睡眠定时设置抽屉
│   │   │   │   ├── SongActionSheet.vue                    # 单曲操作底部菜单
│   │   │   │   ├── SongListItem.vue                       # 歌曲列表项组件
│   │   │   │   └── ToastContainer.vue                     # 轻提示容器
│   │   │   └── Layout/                                    # 移动端核心布局与开屏组件
│   │   │       ├── BottomNav.vue                          # 底部导航栏
│   │   │       ├── MiniPlayerBar.vue                      # 悬浮迷你播控条
│   │   │       ├── FullPlayerOverlay.vue                  # 全屏播放器 (封面/歌词/5 种实时频谱)
│   │   │       ├── PlayQueueSheet.vue                     # 可拖拽播放队列抽屉
│   │   │       ├── SplashOverlay.vue                      # 开屏动画覆盖层与状态栏极性协调
│   │   │       └── Splash/                                # 4 套精简开屏动画组件
│   │   │           ├── DefaultNebulaSplash.vue            # 星际穿梭 (cosmic)
│   │   │           ├── EmeraldSanctuarySplash.vue         # 翡翠圣域 (emerald)
│   │   │           ├── SiliconOrderSplash.vue             # 硅基秩序 (silicon)
│   │   │           └── EtherealGeometrySplash.vue         # 极简几何 (ethereal)
│   │   ├── composables/                                   # 移动端组合式能力
│   │   │   ├── useAudioEngine.ts                          # 原生 Media3 / Web Audio 双引擎监听与频谱分发
│   │   │   ├── useBackButton.ts                           # Android 物理/手势返回键逐层关闭处理
│   │   │   ├── useConfirm.ts                              # 全局确认对话框状态调度
│   │   │   ├── useHaptics.ts                              # Capacitor 触觉反馈封装
│   │   │   ├── useMemoryOptimization.ts                   # 前后台切换动画暂停优化
│   │   │   ├── useOverlaySheets.ts                        # 底部抽屉与弹窗层级栈管理
│   │   │   ├── usePlaybackGuard.ts                        # 失效曲目校验与播放前提醒
│   │   │   ├── useSplashLifecycle.ts                      # 开屏定时器、RAF 与 Canvas 生命周期清理
│   │   │   └── useToast.ts                                # 全局 Toast 提示管理
│   │   ├── locales/                                       # 国际化模块
│   │   │   ├── index.ts                                   # 语言初始化与 RTL 方向切换
│   │   │   └── messages/                                  # 6 国语言包 (zh-CN / en-US / fr-FR / ru-RU / es-ES / ar-SA)
│   │   ├── router/
│   │   │   └── index.ts                                   # 移动端路由配置
│   │   ├── services/                                      # 原生桥接与降级服务
│   │   │   ├── bridge.ts                                  # 运行环境判别与插件统一桥接
│   │   │   ├── media-url.ts                               # 本地音频与封面 URI 转换
│   │   │   ├── native-plugins.ts                          # LocalMusic / NativeAudio TypeScript 接口定义
│   │   │   └── web-fallback.ts                            # 浏览器预览下的 Web 音频与 localStorage 降级实现
│   │   ├── stores/                                        # Pinia 状态管理
│   │   │   ├── library.store.ts                           # 设备曲库扫描、权限、收藏与歌单状态
│   │   │   ├── player.store.ts                            # 播放队列、进度、睡眠定时与状态恢复
│   │   │   └── settings.store.ts                          # 深浅双主题、4 套开屏归一化与系统栏同步
│   │   ├── types/                                         # 类型定义 (music / playlist / settings)
│   │   ├── utils/                                         # 工具函数 (debounce / format / lrc-parser / sort)
│   │   ├── views/                                         # 移动端页面视图
│   │   │   ├── HomeView.vue                               # 首页、统计卡片与明暗主题快捷切换
│   │   │   ├── LocalMusicView.vue                         # 本地曲库、搜索、排序与批量操作
│   │   │   ├── FavoritesView.vue                          # 我喜欢
│   │   │   ├── RecentlyPlayedView.vue                     # 最近播放
│   │   │   ├── PlaylistsView.vue                          # 歌单列表
│   │   │   ├── PlaylistDetailView.vue                     # 歌单详情与曲目管理
│   │   │   └── SettingsView.vue                           # 外观、开屏预览、可视化、扫描过滤与关于页
│   │   └── __tests__/                                     # Vitest 前端单元测试 (7 个测试套件)
│   │       ├── App.spec.ts                                # 应用壳层挂载测试
│   │       ├── format.spec.ts                             # 时长与码率格式化测试
│   │       ├── locales.spec.ts                            # 6 国语言包键名完整性校验
│   │       ├── lrc-parser.spec.ts                         # LRC 歌词解析与行定位测试
│   │       ├── player.store.spec.ts                       # 播放器队列与模式状态测试
│   │       ├── sort.spec.ts                               # 曲目多语言排序测试
│   │       └── startup-restore.spec.ts                    # 启动去重、主题切换与旧值归一化测试
│   ├── android/                                           # Android 原生 Gradle 工程
│   │   ├── app/
│   │   │   ├── build.gradle                               # App 模块依赖 (Media3 / Capacitor) 与 Release 混淆配置
│   │   │   ├── proguard-rules.pro                         # R8 代码混淆保留规则
│   │   │   └── src/
│   │   │       ├── main/
│   │   │       │   ├── AndroidManifest.xml                # 权限声明、前台服务与 Activity 配置
│   │   │       │   ├── assets/                            # Capacitor 同步配置与打包后的 Web 静态产物 (public/)
│   │   │       │   ├── java/com/guli/musicattendant/
│   │   │       │   │   ├── MainActivity.java              # Capacitor 启动入口与原生插件注册
│   │   │       │   │   ├── audio/                         # 原生音频播放与频谱子系统
│   │   │       │   │   │   ├── MusicPlaybackService.java      # Media3 MediaSessionService 后台播控与通知栏服务
│   │   │       │   │   │   ├── AudioVisualizerEngine.java     # 实时 FFT 频谱与波形帧计算引擎
│   │   │       │   │   │   └── VisualizerAudioProcessor.java  # ExoPlayer PCM 音频采样处理器
│   │   │       │   │   ├── db/
│   │   │       │   │   │   └── MusicDatabaseHelper.java       # 原生 SQLite 建表、曲库/歌单持久化与设置归一化
│   │   │       │   │   ├── media/                         # 媒体扫描与标签解析子系统
│   │   │       │   │   │   ├── MediaStoreScanner.java         # Android MediaStore 增量扫描与封面提取缓存
│   │   │       │   │   │   ├── MediaFilterUtils.java          # 目录白名单与最小时长过滤工具
│   │   │       │   │   │   └── LyricsTagReader.java           # 内嵌 ID3/FLAC/MP4 歌词与同名 LRC 读取
│   │   │       │   │   └── plugin/                        # Capacitor 原生插件桥接
│   │   │       │   │       ├── LocalMusicPlugin.java          # 权限、扫描、曲库、歌单、设置与系统栏极性插件
│   │   │       │   │       └── NativeAudioPlugin.java         # 播控、无缝切歌、队列、睡眠定时与频谱事件插件
│   │   │       │   └── res/                               # Android 原生资源
│   │   │       │       ├── mipmap-*/                      # 全密度品牌启动图标与自适应图标前景层
│   │   │       │       ├── drawable*/splash.png           # 横竖屏多密度原生启动过渡图
│   │   │       │       ├── layout/activity_main.xml       # 主界面容器布局
│   │   │       │       ├── values/                        # 默认英文应用名、主题样式与图标背景色
│   │   │       │       ├── values-zh-rCN/strings.xml      # 简体中文应用名资源
│   │   │       │       └── xml/                           # Capacitor 配置与 FileProvider 路径声明
│   │   │       └── test/java/com/guli/musicattendant/     # Android 本地 JUnit 单元测试 (3 个测试类)
│   │   │           ├── audio/VisualizerAudioProcessorTest.java
│   │   │           ├── LyricsTagReaderTest.java
│   │   │           └── MediaFilterUtilsTest.java
│   │   ├── build.gradle / settings.gradle / variables.gradle / gradle.properties
│   │   ├── gradlew / gradlew.bat                          # Gradle Wrapper 脚本
│   │   └── Capacitor移动端构建指南.md                      # 移动端环境配置、真机调试、签名与 APK/AAB 打包指南
│   ├── capacitor.config.ts                                # Capacitor 应用 ID、名称与插件配置
│   ├── index.html                                         # 移动端 Web 入口模板
│   ├── vite.config.ts / vitest.config.ts / eslint.config.ts
│   ├── tsconfig.json / tsconfig.app.json / tsconfig.node.json / tsconfig.vitest.json
│   ├── README.md                                          # 移动端模板开发说明
│   └── package.json                                       # 移动端依赖与构建/同步脚本
├── .gitignore                                             # 跨端构建产物、签名密钥与本地缓存忽略规则
├── LICENSE                                                # AGPL-3.0 开源许可证
└── README.md                                              # 项目总览说明文档
```

---

## 许可证 (License)

本项目采用 [AGPL-3.0](LICENSE) 许可证。

Copyright (c) 2026-Present [yeflyleaf](https://github.com/yeflyleaf). All Rights Reserved.
