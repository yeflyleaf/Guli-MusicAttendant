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

### 目录结构总览

```text
Guli_MusicAttendant/
├── Frontend/                                                                  # 桌面端应用 (Electron 39 + Vue 3 + TypeScript + Element Plus + SQLite)
│   ├── build/                                                                 # 桌面端打包资源
│   │   ├── icons/
│   │   │   └── icon.ico                                                       # 应用品牌图标
│   │   └── installer.nsh                                                      # Windows NSIS 安装脚本
│   ├── public/
│   │   └── Home.png                                                           # 主页预览截图
│   ├── src/
│   │   ├── main/                                                              # Electron 主进程
│   │   │   ├── index.ts                                                       # 主进程启动入口、V8/GPU 参数配置、生命周期与单实例管理
│   │   │   ├── db/                                                            # SQLite 数据持久化层
│   │   │   │   ├── index.ts                                                   # 数据库初始化与连接封装
│   │   │   │   ├── schema.sql                                                 # 曲库、歌单、配置与音源表结构
│   │   │   │   └── repositories/                                              # 数据仓储实现
│   │   │   │       ├── music.repo.ts                                          # 歌曲曲库 CRUD、收藏与播放历史
│   │   │   │       ├── playlist.repo.ts                                       # 歌单与歌单曲目排序管理
│   │   │   │       ├── setting.repo.ts                                        # 应用设置键值存取与外观/布局配置校验归一化
│   │   │   │       └── source.repo.ts                                         # 扩展音源配置存取
│   │   │   ├── ipc/                                                           # 主进程与渲染进程 IPC 通道注册
│   │   │   │   ├── index.ts                                                   # IPC 模块汇总注册入口
│   │   │   │   ├── dialog.ipc.ts                                              # 系统文件/目录选择弹窗
│   │   │   │   ├── media.ipc.ts                                               # 音频流与媒体资源处理
│   │   │   │   ├── music.ipc.ts                                               # 曲库扫描、元数据更新与删除
│   │   │   │   ├── playlist.ipc.ts                                            # 歌单管理接口
│   │   │   │   ├── settings.ipc.ts                                            # 设置读写与重置接口
│   │   │   │   ├── tray.ipc.ts                                                # 系统托盘交互接口
│   │   │   │   └── window.ipc.ts                                              # 窗口最小化、最大化与迷你模式切换
│   │   │   ├── services/                                                      # 主进程核心业务服务
│   │   │   │   ├── metadata.service.ts                                        # 音频标签、内嵌封面与歌词解析
│   │   │   │   ├── protocol.service.ts                                        # 自定义本地媒体协议注册 (local-audio:// / local-image://)
│   │   │   │   ├── scanner.service.ts                                         # 本地音乐文件夹递归扫描
│   │   │   │   ├── tray.service.ts                                            # 系统托盘菜单与图标控制
│   │   │   │   └── window.service.ts                                          # 主窗口、迷你窗状态与硬件加速配置
│   │   │   ├── types/                                                         # 主进程共享类型 (music / playlist / settings / source)
│   │   │   └── utils/                                                         # 主进程工具 (logger.ts / paths.ts)
│   │   ├── preload/                                                           # 预加载桥接层 (Context Bridge)
│   │   │   ├── index.ts                                                       # 暴露受控 IPC API 至渲染进程
│   │   │   └── index.d.ts                                                     # 预加载接口类型声明
│   │   └── renderer/                                                          # Vue 3 渲染进程
│   │       ├── index.html                                                     # 渲染进程 HTML 模板
│   │       └── src/
│   │           ├── main.ts                                                    # Vue 应用挂载与插件初始化
│   │           ├── App.vue                                                    # 根壳组件、主题与流体背景挂载、空间布局调度及开屏编排
│   │           ├── env.d.ts                                                   # Vite 客户端环境类型声明
│   │           ├── assets/                                                    # 渲染层静态资源与全局样式
│   │           │   ├── images/
│   │           │   │   └── app-icon.png                                       # 应用内展示用高清品牌图标
│   │           │   └── styles/                                                # 全局样式与视觉令牌 (main / theme-tokens / variables.scss)
│   │           ├── components/
│   │           │   ├── Base/                                                  # 通用组件与弹窗
│   │           │   │   ├── AddToPlaylistDialog.vue                            # 添加到歌单弹窗
│   │           │   │   ├── CustomConfirmDialog.vue                            # 统一风格确认弹窗
│   │           │   │   ├── HomeCustomizeDialog.vue                            # 首页模块拖拽排序与显隐配置弹窗
│   │           │   │   ├── SearchBar.vue                                      # 页面检索输入栏
│   │           │   │   └── SongCard.vue                                       # 支持 3D 微倾与黑胶侧露效果的曲目卡片
│   │           │   ├── Icons/
│   │           │   │   └── VolumeIcons.ts                                     # 音量状态矢量图标定义
│   │           │   ├── Layout/                                                # 布局、导航、播控与 12 套开屏动画组件
│   │           │   │   ├── Header.vue                                         # 自定义标题栏、顶部胶囊导航岛、空间/经典布局与双主题快捷切换
│   │           │   │   ├── FloatingNavRail.vue                                # 左侧悬浮导航轨组件 (rail 布局)
│   │           │   │   ├── RadialArcNav.vue                                   # 左下角弧形罗盘轮盘导航组件 (arc 布局)
│   │           │   │   ├── Sidebar.vue                                        # 经典侧边栏导航组件（备用保留）
│   │           │   │   ├── FooterPlayer.vue                                   # 底部播控坞（悬浮玻璃坞/经典贴边栏）与 6 种实时音频频谱画布
│   │           │   │   ├── OrbitalPlayer.vue                                  # 可拖拽星轨唱盘悬浮岛播放器（8 颗环绕控制翼与径向频谱）
│   │           │   │   ├── MiniPlayer.vue                                     # 可拖拽迷你小窗播放器
│   │           │   │   ├── PlayQueue.vue                                      # 可拖拽排序播放队列抽屉
│   │           │   │   ├── SplashScreen.vue                                   # 开屏动画：星际穿梭 (cosmic)
│   │           │   │   ├── EmeraldSanctuarySplash.vue                         # 开屏动画：翡翠圣域 (emerald)
│   │           │   │   ├── MoltenForgeSplash.vue                              # 开屏动画：热能冲击 (molten)
│   │           │   │   ├── BioluminescentAbyssSplash.vue                      # 开屏动画：深蓝幽光 (abyss)
│   │           │   │   ├── BrassEraSplash.vue                                 # 开屏动画：黄铜纪元 (brass)
│   │           │   │   ├── SubzeroPrismSplash.vue                             # 开屏动画：零度棱镜 (prism)
│   │           │   │   ├── SanctumOfTruthSplash.vue                           # 开屏动画：真理殿堂 (sanctum)
│   │           │   │   ├── SiliconOrderSplash.vue                             # 开屏动画：硅基秩序 (silicon)
│   │           │   │   ├── EtherealGeometrySplash.vue                         # 开屏动画：极简几何 (ethereal)
│   │           │   │   ├── CyberCityscapeSplash.vue                           # 开屏动画：未来都市 (cyber)
│   │           │   │   ├── ZenCherryBlossomSplash.vue                         # 开屏动画：和风落樱 (sakura)
│   │           │   │   └── ChronosRiftSplash.vue                              # 开屏动画：时空裂隙 (chronos)
│   │           │   ├── Settings/
│   │           │   │   └── SourceManagerDialog.vue                            # 扩展音源管理弹窗
│   │           │   └── Theme/                                                 # Studio 流体光影与 6 套沉浸动态场景背景
│   │           │       ├── AmbientAuraBackground.vue                          # Studio 深浅模式流体光影（极光漫流/流体弥散/律动光环/舞台聚光）
│   │           │       ├── InterstellarCruiseBackground.vue                   # 动态场景：星际巡航
│   │           │       ├── GothicSanctuaryBackground.vue                      # 动态场景：烛光曳影
│   │           │       ├── PapercutTheatreBackground.vue                      # 动态场景：剪纸戏梦
│   │           │       ├── QuantumFoamBackground.vue                          # 动态场景：虚空湮灭
│   │           │       ├── SugarLandBackground.vue                            # 动态场景：糖果乐园
│   │           │       └── WastelandAfterglowBackground.vue                   # 动态场景：废土余晖
│   │           ├── hooks/                                                     # Vue 组合式函数
│   │           │   ├── useAudio.ts                                            # Web Audio 引擎与频谱采集
│   │           │   ├── useCardTilt.ts                                         # 指针追踪 3D 卡片微倾与高光反射动效
│   │           │   ├── useConfirm.ts                                          # 统一确认弹窗调度
│   │           │   ├── useDynamicTheme.ts                                     # 封面动态取色、Studio 调色板与自定义双色实时同步
│   │           │   ├── useIpc.ts                                              # 渲染层 IPC 调用封装
│   │           │   ├── useKeyboardControls.ts                                 # 全局/应用内快捷键与媒体键监听
│   │           │   └── useMemoryOptimization.ts                               # 后台动画暂停与内存回收
│   │           ├── locales/                                                   # 国际化模块
│   │           │   ├── index.ts                                               # vue-i18n 实例、语言切换与 RTL 适配
│   │           │   └── messages/                                              # 6 国语言包 (zh-CN / en-US / fr-FR / ru-RU / es-ES / ar-SA)
│   │           ├── router/
│   │           │   └── index.ts                                               # 桌面端路由配置
│   │           ├── store/                                                     # Pinia 状态管理
│   │           │   ├── library.store.ts                                       # 本地曲库、收藏、历史与歌单状态
│   │           │   ├── online.store.ts                                        # 在线/扩展音源检索状态
│   │           │   ├── player.store.ts                                        # 播放状态、队列、模式与进度同步
│   │           │   ├── settings.store.ts                                      # 主题、调色板、光影、空间布局、开屏、频谱与行为设置
│   │           │   └── source.store.ts                                        # 自定义音源列表管理
│   │           ├── types/                                                     # 前端类型 (electron.d / music / online / playlist / settings / source)
│   │           ├── utils/                                                     # 工具集
│   │           │   ├── cover-color.ts                                         # 专辑封面主副色提取、HSL 转换与明暗对比度适配
│   │           │   ├── debounce.ts                                            # 防抖工具函数
│   │           │   ├── format.ts                                              # 时长、码率与时间格式化
│   │           │   ├── lrc-parser.ts                                          # LRC 同步歌词与双语译文合并解析
│   │           │   ├── lyrics-parser.ts                                       # 歌词元信息与扩展时间标签解析
│   │           │   └── palettes.ts                                            # 8 套 Studio 预设调色板、自定义双色规范化与 CSS 变量注入
│   │           └── views/                                                     # 页面视图
│   │               ├── Home.vue                                               # 模块化自由编排首页（黑胶点唱主舞台、Bento 看板与唱片架）
│   │               ├── LocalMusic.vue                                         # 本地音乐列表/黑胶网格双视图、表头配置与批量管理
│   │               ├── Favorites.vue                                          # 我喜欢
│   │               ├── RecentlyPlayed.vue                                     # 最近播放
│   │               ├── Playlists.vue                                          # 歌单列表
│   │               ├── PlaylistDetail.vue                                     # 歌单详情与曲目排序
│   │               ├── Lyrics.vue                                             # 沉浸式同步歌词舞台（黑胶唱机/音律光环/立体海报/纯净歌词）
│   │               └── Settings.vue                                           # 外观个性化工坊、动态场景、空间布局、开屏、频谱与托盘设置
│   ├── demo-source.js / example-source.js                                     # 扩展音乐源脚本完整演示与模板文件
│   ├── inspect_sources.js                                                     # 本地 SQLite 扩展音源表调试检查脚本
│   ├── electron.vite.config.ts                                                # Electron-Vite 构建配置
│   ├── electron-builder.yml                                                   # 多平台安装包打包配置
│   ├── eslint.config.mts / .prettierrc.json / .editorconfig                   # 代码规范与格式化配置
│   ├── tsconfig.json / tsconfig.node.json / tsconfig.web.json                 # TypeScript 编译配置
│   └── package.json                                                           # 桌面端依赖与构建脚本
│
├── Android/                                                                   # Android 移动端工程 (Capacitor 9 + Vue 3 + TypeScript + Media3 + SQLite)
│   ├── public/                                                                # Web 静态品牌资源
│   │   ├── app-icon.png                                                       # 应用内展示用高清品牌图标
│   │   └── favicon.ico                                                        # 浏览器预览图标
│   ├── src/                                                                   # 移动端 Vue 3 前端源码
│   │   ├── main.ts                                                            # 应用入口与插件挂载
│   │   ├── App.vue                                                            # 移动壳层、流体极光背景、底部导航、浮层弹窗栈与开屏协调
│   │   ├── assets/styles/                                                     # 样式令牌与双主题变量 (main / themes / theme-tokens / variables.scss)
│   │   ├── components/
│   │   │   ├── Base/                                                          # 移动端基础弹窗、底部抽屉与触控组件
│   │   │   │   ├── AddToPlaylistSheet.vue                                     # 添加到歌单底部抽屉
│   │   │   │   ├── ConfirmDialog.vue                                          # 确认对话框
│   │   │   │   ├── CreatePlaylistModal.vue                                    # 新建/编辑歌单弹窗
│   │   │   │   ├── EditSongModal.vue                                          # 编辑歌曲信息弹窗
│   │   │   │   ├── EmptyState.vue                                             # 空状态引导组件
│   │   │   │   ├── FolderFilterSheet.vue                                      # 设备扫描目录过滤抽屉
│   │   │   │   ├── HomeCustomizeSheet.vue                                     # 首页空间形态切换与模块拖拽排序/显隐编排抽屉
│   │   │   │   ├── LyricsEditorModal.vue                                      # 本地歌词导入、在线编辑、保存与清除弹窗
│   │   │   │   ├── SearchInput.vue                                            # 移动端搜索输入栏
│   │   │   │   ├── SleepTimerSheet.vue                                        # 睡眠定时设置抽屉
│   │   │   │   ├── SongActionSheet.vue                                        # 单曲操作底部菜单
│   │   │   │   ├── SongListItem.vue                                           # 歌曲列表项组件（支持舒展/紧凑密度）
│   │   │   │   └── ToastContainer.vue                                         # 轻提示容器
│   │   │   ├── Home/                                                          # 首页星轨无界空间专属组件
│   │   │   │   ├── OrbitalHeroStage.vue                                       # 无框黑胶雕塑主舞台与弧形进度环
│   │   │   │   ├── OrbitalStatsConstellation.vue                              # 曲库星轨星盘数据概览（含实时 4 频段音频律动）
│   │   │   │   └── VinylCoverFlow.vue                                         # 横向黑胶封套滑轨浏览流
│   │   │   ├── Layout/                                                        # 移动端核心布局与开屏组件
│   │   │   │   ├── AmbientAuraBackground.vue                                  # 流体极光氛围动态背景层
│   │   │   │   ├── BottomNav.vue                                              # 底部导航栏（悬浮胶囊 / 经典贴底双形态）
│   │   │   │   ├── MiniPlayerBar.vue                                          # 悬浮迷你播控条（环形进度与手势切歌）
│   │   │   │   ├── FullPlayerOverlay.vue                                      # 全屏播放器（4 种舞台形态、双模式进度条、歌词与 6 种实时频谱）
│   │   │   │   ├── PlayQueueSheet.vue                                         # 可拖拽播放队列抽屉
│   │   │   │   ├── SplashOverlay.vue                                          # 开屏动画覆盖层与状态栏极性协调
│   │   │   │   └── Splash/                                                    # 4 套精简开屏动画组件
│   │   │   │       ├── DefaultNebulaSplash.vue                                # 开屏动画：星际穿梭 (cosmic)
│   │   │   │       ├── EmeraldSanctuarySplash.vue                             # 开屏动画：翡翠圣域 (emerald)
│   │   │   │       ├── SiliconOrderSplash.vue                                 # 开屏动画：硅基秩序 (silicon)
│   │   │   │       └── EtherealGeometrySplash.vue                             # 开屏动画：极简几何 (ethereal)
│   │   │   └── Player/                                                        # 全屏播放器创意舞台与进度条组件
│   │   │       ├── CassetteStage.vue                                          # 复古磁带舞台（双卷轴联动旋转与带盘比例变化）
│   │   │       ├── LiquidOrbStage.vue                                         # 液态声球舞台（随音频能量呼吸变形的有机流体球）
│   │   │       └── WaveformScrubber.vue                                       # 声波轨道可触控进度条（曲目声波轮廓与拖动时间预览）
│   │   ├── composables/                                                       # 移动端组合式能力
│   │   │   ├── useAudioEngine.ts                                              # 原生 Media3 / Web Audio 双引擎监听与按需频谱消费调度
│   │   │   ├── useBackButton.ts                                               # Android 物理/手势返回键逐层关闭处理
│   │   │   ├── useConfirm.ts                                                  # 全局确认对话框状态调度
│   │   │   ├── useDynamicTheme.ts                                             # 专辑封面动态取色与 CSS 颜色令牌实时同步
│   │   │   ├── useHaptics.ts                                                  # Capacitor 触觉反馈封装
│   │   │   ├── useMemoryOptimization.ts                                       # 前后台切换动画暂停与省电优化
│   │   │   ├── useOverlaySheets.ts                                            # 底部抽屉、歌词编辑与首页定制弹窗层级栈管理
│   │   │   ├── usePlaybackGuard.ts                                            # 失效曲目校验与播放前提醒
│   │   │   ├── useSplashLifecycle.ts                                          # 开屏定时器、RAF 与 Canvas 生命周期清理
│   │   │   └── useToast.ts                                                    # 全局 Toast 提示管理
│   │   ├── locales/                                                           # 国际化模块
│   │   │   ├── index.ts                                                       # 语言初始化、规范化与 RTL 方向切换
│   │   │   └── messages/                                                      # 6 国语言包 (zh-CN / en-US / fr-FR / ru-RU / es-ES / ar-SA)
│   │   ├── router/
│   │   │   └── index.ts                                                       # 移动端路由配置
│   │   ├── services/                                                          # 原生桥接与降级服务
│   │   │   ├── bridge.ts                                                      # 运行环境判别与插件统一桥接
│   │   │   ├── media-url.ts                                                   # 本地音频与封面 URI 转换
│   │   │   ├── native-plugins.ts                                              # LocalMusic / NativeAudio TypeScript 接口与刷新率/歌词契约定义
│   │   │   └── web-fallback.ts                                                # 浏览器预览下的 Web 音频与 localStorage 降级实现
│   │   ├── stores/                                                            # Pinia 状态管理
│   │   │   ├── library.store.ts                                               # 设备曲库扫描、权限、隐藏/恢复、收藏、歌词与歌单状态
│   │   │   ├── player.store.ts                                                # 播放队列、进度、睡眠定时与状态恢复
│   │   │   └── settings.store.ts                                              # 双主题、6 套调色板、个性形态、30/60/120Hz 刷新率与系统栏同步
│   │   ├── types/                                                             # 类型定义 (music / playlist / settings)
│   │   ├── utils/                                                             # 工具函数集
│   │   │   ├── audio-bands.ts                                                 # FFT 4 频段能量提取、帧率无关包络平滑与径向频谱采样
│   │   │   ├── cover-color.ts                                                 # 专辑封面主副色提取、HSL 转换与明暗对比度适配
│   │   │   ├── debounce.ts                                                    # 防抖工具函数
│   │   │   ├── format.ts                                                      # 时长、艺人、码率与文件大小格式化
│   │   │   ├── frame-rate.ts                                                  # 30/60/120 三档帧率归一化、VSync 容差阈值与帧间平滑缩放
│   │   │   ├── lrc-parser.ts                                                  # LRC 同步歌词解析与当前行定位
│   │   │   ├── sort.ts                                                        # 多语言曲目与歌单排序工具
│   │   │   └── waveform.ts                                                    # 基于曲目种子的确定性声波轨道振幅轮廓生成
│   │   ├── views/                                                             # 移动端页面视图
│   │   │   ├── HomeView.vue                                                   # 可自由编排首页（星轨无界/经典流光双空间形态与快捷主题/扫描）
│   │   │   ├── LocalMusicView.vue                                             # 本地曲库、搜索、排序、目录过滤与批量操作
│   │   │   ├── FavoritesView.vue                                              # 我喜欢（支持批量导入收藏与排序）
│   │   │   ├── RecentlyPlayedView.vue                                         # 最近播放（支持最近播放/播放最多排序与记录清理）
│   │   │   ├── PlaylistsView.vue                                              # 歌单列表（唱片箱网格/列表双视图与多维排序）
│   │   │   ├── PlaylistDetailView.vue                                         # 歌单详情、曲目拖拽排序与批量导入管理
│   │   │   └── SettingsView.vue                                               # 外观调色板、个性形态、刷新率/可视化、开屏预览、扫描过滤与关于页
│   │   └── __tests__/                                                         # Vitest 前端单元测试 (11 个测试套件)
│   │       ├── App.spec.ts                                                    # 应用壳层挂载测试
│   │       ├── appearance-customization.spec.ts                               # 调色板、个性形态归一化、封面取色与声波生成测试
│   │       ├── audio-bands.spec.ts                                            # 4 频段能量提取、包络平滑与频谱消费调度测试
│   │       ├── format.spec.ts                                                 # 时长与码率格式化测试
│   │       ├── frame-rate.spec.ts                                             # 30/60/120 帧率归一化、帧间隔阈值与设置页同步测试
│   │       ├── library-features.spec.ts                                       # 收藏、隐藏回退、批量操作与曲库联动集成测试
│   │       ├── locales.spec.ts                                                # 6 国语言包键名完整性校验
│   │       ├── lrc-parser.spec.ts                                             # LRC 歌词解析与行定位测试
│   │       ├── player.store.spec.ts                                           # 播放器队列与模式状态测试
│   │       ├── sort.spec.ts                                                   # 曲目多语言排序测试
│   │       └── startup-restore.spec.ts                                        # 启动去重、主题切换与旧值归一化测试
│   ├── android/                                                               # Android 原生 Gradle 工程
│   │   ├── app/
│   │   │   ├── build.gradle                                                   # App 模块依赖 (Media3 / Capacitor) 与 Release 混淆配置
│   │   │   ├── proguard-rules.pro                                             # R8 代码混淆保留规则
│   │   │   └── src/
│   │   │       ├── main/
│   │   │       │   ├── AndroidManifest.xml                                    # 权限声明、前台服务与 Activity 配置
│   │   │       │   ├── assets/                                                # Capacitor 同步配置与打包后的 Web 静态产物 (public/)
│   │   │       │   ├── java/com/guli/musicattendant/
│   │   │       │   │   ├── MainActivity.java                                  # Capacitor 启动入口、EdgeToEdge 沉浸式启用与原生插件注册
│   │   │       │   │   ├── audio/                                             # 原生音频播放与频谱子系统
│   │   │       │   │   │   ├── MusicPlaybackService.java                      # Media3 MediaSessionService 后台播控与通知栏服务
│   │   │       │   │   │   ├── AudioVisualizerEngine.java                     # 实时 FFT 频谱与波形帧计算引擎
│   │   │       │   │   │   └── VisualizerAudioProcessor.java                  # ExoPlayer PCM 音频采样处理器
│   │   │       │   │   ├── db/
│   │   │       │   │   │   └── MusicDatabaseHelper.java                       # 原生 SQLite 建表、曲库/歌单/自定义歌词持久化与设置归一化
│   │   │       │   │   ├── display/                                           # 屏幕刷新率与高刷适配子系统
│   │   │       │   │   │   ├── DisplayFrameRateController.java                # Window 首选刷新率模式应用与硬件刷新率能力上报
│   │   │       │   │   │   └── DisplayFrameRateUtils.java                     # 30/60/120 三档帧率归一化与最佳物理 Display.Mode 选择算法
│   │   │       │   │   ├── media/                                             # 媒体扫描与标签解析子系统
│   │   │       │   │   │   ├── MediaStoreScanner.java                         # Android MediaStore 增量扫描与封面提取缓存
│   │   │       │   │   │   ├── MediaFilterUtils.java                          # 目录白名单与最小时长过滤工具
│   │   │       │   │   │   └── LyricsTagReader.java                           # 内嵌 ID3/FLAC/OGG/MP4 歌词与外置/自定义 LRC 多编码读取
│   │   │       │   │   └── plugin/                                            # Capacitor 原生插件桥接
│   │   │       │   │       ├── LocalMusicPlugin.java                          # 权限、扫描、曲库、歌单、歌词读写、刷新率、设置与系统栏插件
│   │   │       │   │       ├── NativeAudioPlugin.java                         # 播控、无缝切歌、队列、睡眠定时与频谱事件插件
│   │   │       │   │       └── PluginParamUtils.java                          # Capacitor PluginCall 数值与字符串参数类型安全转换工具
│   │   │       │   └── res/                                                   # Android 原生资源
│   │   │       │       ├── mipmap-*/                                          # 全密度品牌启动图标与自适应图标前景层
│   │   │       │       ├── drawable*/splash.png                               # 横竖屏多密度原生启动过渡图
│   │   │       │       ├── layout/activity_main.xml                           # 主界面容器布局
│   │   │       │       ├── values/                                            # 默认英文应用名、主题样式与图标背景色
│   │   │       │       ├── values-{zh-rCN,ar,es,fr,ru}/strings.xml            # 其余 5 国语言原生应用名本地化资源
│   │   │       │       └── xml/                                               # Capacitor 配置 (config.xml) 与 FileProvider 路径 (file_paths.xml)
│   │   │       ├── test/java/com/guli/musicattendant/                         # Android 本地 JUnit 单元测试 (5 个测试类)
│   │   │       │   ├── audio/VisualizerAudioProcessorTest.java                # PCM 采样处理器单元测试
│   │   │       │   ├── display/DisplayFrameRateUtilsTest.java                 # 三档刷新率与物理显示模式匹配单元测试
│   │   │       │   ├── LyricsTagReaderTest.java                               # 内嵌/外置歌词多编码读取单元测试
│   │   │       │   ├── MediaFilterUtilsTest.java                              # 目录白名单与最小时长过滤单元测试
│   │   │       │   └── PluginParamUtilsTest.java                              # 插件参数类型安全转换单元测试
│   │   │       └── androidTest/java/com/getcapacitor/myapp/
│   │   │           └── ExampleInstrumentedTest.java                           # Android 仪器测试模板
│   │   ├── build.gradle / settings.gradle / variables.gradle / gradle.properties
│   │   ├── gradlew / gradlew.bat                                              # Gradle Wrapper 脚本
│   │   └── Capacitor移动端构建指南.md                                          # 移动端环境配置、真机调试、签名与 APK/AAB 打包指南
│   ├── capacitor.config.ts                                                    # Capacitor 应用 ID、名称与插件配置
│   ├── env.d.ts                                                               # Vite 与 Vue 全局类型声明
│   ├── index.html                                                             # 移动端 Web 入口模板
│   ├── vite.config.ts / vitest.config.ts / eslint.config.ts / .prettierrc.json
│   ├── tsconfig.json / tsconfig.app.json / tsconfig.node.json / tsconfig.vitest.json
│   ├── README.md                                                              # 移动端模板开发说明
│   └── package.json                                                           # 移动端依赖与构建/测试/同步脚本
├── .gitignore                                                                 # 跨端构建产物、签名密钥与本地缓存忽略规则
├── LICENSE                                                                    # AGPL-3.0 开源许可证
└── README.md                                                                  # 项目总览说明文档
```

---

## 许可证 (License)

本项目采用 [AGPL-3.0](LICENSE) 许可证。

Copyright (c) 2026-Present [yeflyleaf](https://github.com/yeflyleaf). All Rights Reserved.
