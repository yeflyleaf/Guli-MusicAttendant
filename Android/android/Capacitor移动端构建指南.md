# 故里音乐助手 Android 移动端打包与调试指南

故里音乐助手（Guli Music）移动端前端与 Capacitor 工程位于 `Android/`（版本已对齐至 `v2.3.6`），基于 **Vue 3 + TypeScript + Vite + Pinia + Capacitor 9** 构建，纯本地离线运行；原生 Android 工程位于 `Android/android/`，内置 `LocalMusic` 与 `NativeAudio`（Media3 ExoPlayer + 实时 PCM 频谱采样与无间隙播放控制）自定义插件，完整实现深色与浅色双主题、4 套开屏过场动画、5 种音频可视化样式与 6 国语言适配。

## 一、环境准备与构建同步

1. **Node.js**：推荐 `v22.18+` 或 `v24.12+`（需满足 `Android/package.json` 的 `engines` 要求）。
2. **Android Studio**：配置 Android SDK（`compileSdk/targetSdk 37`，`minSdk 26`，见 `Android/android/variables.gradle`）与 **Java 21+**（推荐使用 Android Studio 内置 JBR；若命令行运行 Gradle 且系统默认 JDK 低于 21，需临时将 `JAVA_HOME` 指向 Android Studio 的 `jbr` 目录）。
3. **构建与同步**：每次修改前端代码或 `capacitor.config.ts` 后，必须在 `Android` 目录执行构建同步：

```powershell
cd Android
npm install
npm run cap:build
```

> 说明：`npm run cap:build` 会执行 `npm run build && cap sync android`（包含类型检查、Vite 构建，并将产物同步至 `android/app/src/main/assets/public/` 与 `capacitor.config.json`）；快速跳过类型检查可用 `npm run cap:sync`，打开原生工程可用 `npm run cap:open`（若 Windows PowerShell 策略拦截 `npm`，请改用 `npm.cmd`）。

---

## 二、本地调试与音频权限要点

本应用为纯本地离线音乐播放器，无后端接口或 Docker 依赖，调试重点为本地音频扫描、后台播放与系统权限：

1. **Web 端快速预览**：在 `Android` 目录执行 `npm run dev`，浏览器下自动降级为 Web 音频引擎并支持导入本地音频预览界面（MediaStore 扫描、SQLite 持久化与系统媒体会话需在 Android 环境验证）。
2. **Android Studio 模拟器调试**：可通过 `adb push <本地音乐目录> /sdcard/Music/` 推入测试音频后，在 App 内执行扫描，验证列表、封面与 LRC 歌词解析。
3. **USB 真机调试**：开启手机 USB 调试后连接电脑，授权 `READ_MEDIA_AUDIO`（Android 12 及以下为存储权限）与 `POST_NOTIFICATIONS`（通知栏播控权限），即可直接运行调试。
4. **核心链路核对**：重点验证本地文件夹扫描、Media3 前台服务后台播放、原生 `VisualizerAudioProcessor` 频谱采集、无间隙切歌开关、通知栏/锁屏及蓝牙耳机按键控制，以及沉浸式状态栏/导航栏明暗极性适配与返回键交互。

---

## 三、正式 APK 打包前准备

1. **核对应用名称、包名与版本号**
   - 核对 `Android/capacitor.config.ts` 中的 `appId`（`com.guli.musicattendant`）与 `appName`（`故里音乐助手`），修改后执行 `npm run cap:build`。
   - 修改 `android/app/build.gradle` 中的 `applicationId`，并按发版递增 `versionCode` 与 `versionName`（当前版本 `versionCode 2` / `versionName "2.3.7"`）。
   - 同步核对 `android/app/src/main/res/values/strings.xml`（默认英文名 `Guli Music`、`package_name`、`custom_url_scheme`）与 `values-zh-rCN/strings.xml`（简体中文名 `故里音乐助手`）。
2. **更换软件图标与启动图**
   - 在 Android Studio 右键 `android/app/src/main/res` -> **New -> Image Asset**，Icon Type 选 **Launcher Icons (Adaptive and Legacy)**，Name 保持 `ic_launcher`，导入高分辨率透明 PNG 或 SVG 后按向导覆盖生成全尺寸 `mipmap-*` 图标。
   - 如需同步更换启动画面，按对应分辨率替换 `res/drawable*/splash.png`。
3. **核对发布混淆配置（Release）**
   - `android/app/build.gradle` 的 `release` 构建已开启 `minifyEnabled true` 与 `shrinkResources true`（`@capacitor/android` 已内置插件注解与反射保留规则）；若后续新增反射类或第三方原生依赖，请补充规则至 `android/app/proguard-rules.pro` 并实测 `release` 包。
4. **准备与备份签名证书（Keystore）**
   - 正式包必须使用 `.jks` / `.keystore` 私钥签名（首次可在下方打包向导中新建）；请妥善备份证书文件、密钥库密码与 Key Alias（`Android/.gitignore` 已忽略 `*.jks`、`*.keystore`、`*.apk`、`*.aab` 与 `android/app/release/`，切勿提交仓库）。

---

## 四、APK / AAB 打包与校验步骤

1. **打开与同步工程**：Android Studio 选择 **File -> Open** 打开 `Guli_MusicAttendant/Android/android`（或在 `Android` 目录运行 `npm run cap:open`），等待底部 Gradle Sync 完成。
2. **调试运行或导出测试包**
   - 调试运行：设备栏选择模拟器或已开启 USB 调试的真机，点击 **Run (app)** 验证本地扫描与播放链路。
   - 导出测试 APK：菜单点击 **Build -> Generate App Bundles or APKs -> Generate APKs**，输出路径为 `android/app/build/outputs/apk/debug/app-debug.apk`。
3. **打包正式签名 APK / AAB**
   - 菜单点击 **Build -> Generate Signed APK Bundle or APK...**。
   - 选择 **APK**（直接安装分发或国内应用商店）或 **Android App Bundle**（Google Play 上架 `.aab`），点击 **Next**。
   - 指定签名证书：已有证书点击 **Choose existing...**；首次生成点击 **Create new...**，在 **New Key Store** 弹窗中按以下要点填写后点击 **OK -> Next**：
     - **Key store path**：点击右侧文件夹图标选择长期保存路径并命名（后缀 `.jks`，如 `guli-music-release.jks`；建议存放在工程外的安全目录并备份，切勿丢失或提交仓库）。
     - **Password / Confirm**（上方密钥库密码）：设置并确认密钥库密码（建议 6 位以上字母加数字）。
     - **Key（Alias / Password / Validity）**：`Alias` 保持默认 `key0`（或改为英文别名）；下方 **Password** 建议与上方密钥库密码保持一致；`Validity (years)` 保持默认 `25` 年以上。
     - **Certificate（证书信息）**：至少填一项即可，建议用英文或拼音填写（如 `First and Last Name` 填姓名或 `Guli Music`，`Country Code (XX)` 填 `CN`，其余部门/组织/省市按需填写或留空）。
   - **Build Variants** 选择 **release**，确认输出路径后点击 **Create / Finish** 等待构建；产物默认位于 `android/app/release/`（如 `app-release.apk` / `app-release.aab`）。
4. **代码与实装校验**：
   - 前端校验：在 `Android` 目录执行 `npx vue-tsc --noEmit`、`npm run lint`、`npm run test:unit -- --run` 与 `npm run cap:build`。
   - 原生校验：在 `Android/android` 目录使用 Java 21+ 执行 `.\gradlew.bat compileDebugSources lintDebug testDebugUnitTest`（若终端默认 `JAVA_HOME` 低于 21，可在 PowerShell 中先设置 `$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"`），并将 `release` 包安装至真机复核图标、中英文应用名、本地扫描与后台播放正常。
