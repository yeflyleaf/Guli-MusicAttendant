; GL_Music 自定义 NSIS 安装与卸载脚本
; 目标：
; 1. 覆盖安装时直接安全清理旧程序文件并绕过旧版带缺陷卸载程序（old-uninstaller.exe），确保一次安装即覆盖成功
; 2. 进程检测与关闭按 PID + 完整可执行文件路径精确过滤，即使安装包被重命名为 GL_Music.exe 也不误杀自身且能关闭客户端
; 3. 全新安装通过 GetDriveType 检测固定磁盘 D:\，存在时默认装入 D:\GL_Music；覆盖安装保留用户上次选择的真实安装目录
; 4. 锁定为用户级安装（避免 HKLM / HKCU 双安装冲突），卸载时释放目录句柄彻底清除空目录，同时保留 AppData 用户数据

!ifndef BUILD_UNINSTALLER
  !define _GL_PS_FIND_CMD `exit ([int](@(Get-Process -Name '${PRODUCT_FILENAME}' -ErrorAction SilentlyContinue | Where-Object { $$_.Id -ne [int]$$env:GL_NSIS_SELF_PID -and (-not $$_.Path -or $$_.Path -ne $$env:GL_NSIS_SELF_EXE) }).Count -eq 0))`
  !define _GL_PS_CLOSE_CMD `Get-Process -Name '${PRODUCT_FILENAME}' -ErrorAction SilentlyContinue | Where-Object { $$_.Id -ne [int]$$env:GL_NSIS_SELF_PID -and (-not $$_.Path -or $$_.Path -ne $$env:GL_NSIS_SELF_EXE) } | ForEach-Object { try { $$_.CloseMainWindow() | Out-Null } catch {} }`
  !define _GL_PS_KILL_CMD `Get-Process -Name '${PRODUCT_FILENAME}' -ErrorAction SilentlyContinue | Where-Object { $$_.Id -ne [int]$$env:GL_NSIS_SELF_PID -and (-not $$_.Path -or $$_.Path -ne $$env:GL_NSIS_SELF_EXE) } | ForEach-Object { try { Stop-Process -Id $$_.Id -Force -ErrorAction SilentlyContinue } catch {} }`
!else
  !define _GL_PS_FIND_CMD `exit ([int](@(Get-Process -Name '${PRODUCT_FILENAME}' -ErrorAction SilentlyContinue | Where-Object { $$_.Id -ne [int]$$env:GL_NSIS_SELF_PID -and $$_.Path -and $$_.Path.StartsWith($$env:GL_NSIS_INST_DIR.TrimEnd('\') + '\', [System.StringComparison]::OrdinalIgnoreCase) }).Count -eq 0))`
  !define _GL_PS_CLOSE_CMD `Get-Process -Name '${PRODUCT_FILENAME}' -ErrorAction SilentlyContinue | Where-Object { $$_.Id -ne [int]$$env:GL_NSIS_SELF_PID -and $$_.Path -and $$_.Path.StartsWith($$env:GL_NSIS_INST_DIR.TrimEnd('\') + '\', [System.StringComparison]::OrdinalIgnoreCase) } | ForEach-Object { try { $$_.CloseMainWindow() | Out-Null } catch {} }`
  !define _GL_PS_KILL_CMD `Get-Process -Name '${PRODUCT_FILENAME}' -ErrorAction SilentlyContinue | Where-Object { $$_.Id -ne [int]$$env:GL_NSIS_SELF_PID -and $$_.Path -and $$_.Path.StartsWith($$env:GL_NSIS_INST_DIR.TrimEnd('\') + '\', [System.StringComparison]::OrdinalIgnoreCase) } | ForEach-Object { try { Stop-Process -Id $$_.Id -Force -ErrorAction SilentlyContinue } catch {} }`
!endif

; 初始化进程过滤所需的环境变量与 64 位原生 PowerShell 路径（调用前须由外层 Push/Pop $0 和 $R9）
!macro _GL_INIT_PROC_ENV
  System::Call 'kernel32::GetCurrentProcessId() i .r0'
  System::Call 'kernel32::SetEnvironmentVariable(t "GL_NSIS_SELF_PID", t "$0")'
  System::Call 'kernel32::SetEnvironmentVariable(t "GL_NSIS_SELF_EXE", t "$EXEPATH")'
  System::Call 'kernel32::SetEnvironmentVariable(t "GL_NSIS_INST_DIR", t "$INSTDIR")'
  ${If} ${FileExists} "$WINDIR\Sysnative\WindowsPowerShell\v1.0\powershell.exe"
    StrCpy $R9 "$WINDIR\Sysnative\WindowsPowerShell\v1.0\powershell.exe"
  ${Else}
    StrCpy $R9 "$SYSDIR\WindowsPowerShell\v1.0\powershell.exe"
  ${EndIf}
!macroend

; 检测目标客户端进程是否存在（0 = 存在，1 = 不存在）
!macro _GL_FIND_TARGET_APP OUT_VAR
  nsExec::Exec `"$R9" -NoProfile -NonInteractive -InputFormat None -Command "${_GL_PS_FIND_CMD}"`
  Pop ${OUT_VAR}
!macroend

; 温和关闭目标客户端进程窗口
!macro _GL_GRACEFUL_CLOSE_APP
  nsExec::Exec `"$R9" -NoProfile -NonInteractive -InputFormat None -Command "${_GL_PS_CLOSE_CMD}"`
  Pop $R0
!macroend

; 强制结束目标客户端进程（按 PID + 完整路径过滤，避免同名安装包自杀）
!macro _GL_FORCE_KILL_APP
  nsExec::Exec `"$R9" -NoProfile -NonInteractive -InputFormat None -Command "${_GL_PS_KILL_CMD}"`
  Pop $R0
!macroend

; 关闭正在运行的应用进程（安装器与卸载器共用）
!macro _GL_CLOSE_RUNNING_APP
  !define _GL_CLOSE_UID ${__LINE__}
  Push $0
  Push $R0
  Push $R1
  Push $R9

  !insertmacro _GL_INIT_PROC_ENV
  !insertmacro _GL_FIND_TARGET_APP $R0

  ${If} $R0 == 0
    ${If} ${isUpdated}
      Sleep 300
      Goto _gl_close_kill_${_GL_CLOSE_UID}
    ${EndIf}

    MessageBox MB_OKCANCEL|MB_ICONEXCLAMATION "$(appRunning)" /SD IDOK IDOK _gl_close_kill_${_GL_CLOSE_UID}
    Quit

    _gl_close_kill_${_GL_CLOSE_UID}:
    DetailPrint `Closing running "${PRODUCT_NAME}"...`

    ; 先尝试温和关闭主进程
    !insertmacro _GL_GRACEFUL_CLOSE_APP
    Sleep 800

    StrCpy $R1 0
    _gl_close_loop_${_GL_CLOSE_UID}:
      !insertmacro _GL_FIND_TARGET_APP $R0

      ${If} $R0 != 0
        Goto _gl_close_stopped_${_GL_CLOSE_UID}
      ${EndIf}

      IntOp $R1 $R1 + 1
      ${If} $R1 > 3
        MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(appCannotBeClosed)" /SD IDCANCEL IDRETRY _gl_close_reset_${_GL_CLOSE_UID}
        Quit
        _gl_close_reset_${_GL_CLOSE_UID}:
          StrCpy $R1 0
      ${EndIf}

      DetailPrint `Force closing running "${PRODUCT_NAME}"...`
      !insertmacro _GL_FORCE_KILL_APP
      Sleep 800
      Goto _gl_close_loop_${_GL_CLOSE_UID}

    _gl_close_stopped_${_GL_CLOSE_UID}:
    ; 等待 Windows 释放可执行文件与 better-sqlite3 原生模块句柄
    Sleep 500
  ${EndIf}

  Pop $R9
  Pop $R1
  Pop $R0
  Pop $0
  !undef _GL_CLOSE_UID
!macroend

!ifndef BUILD_UNINSTALLER
  Var /GLOBAL glOldInstallDir

  ; 若 D 盘为本地固定磁盘（DRIVE_FIXED == 3），将默认安装目录设为 D:\GL_Music
  !macro _GL_SET_DEFAULT_D_DRIVE
    Push $0
    System::Call 'kernel32::GetDriveType(t "D:\") i .r0'
    ${If} $0 == 3
      StrCpy $INSTDIR "D:\GL_Music"
    ${EndIf}
    Pop $0
  !macroend

  ; 安全原地清理指定目录中的本应用文件（保留用户个人文件及 AppData 数据）
  !macro _GL_CLEAN_APP_FILES DIR REMOVE_EMPTY_DIR
    !define _GL_CLEAN_UID ${__LINE__}
    Push $0
    Push $R0
    Push $R1
    Push $R2
    Push $R9

    StrCpy $R2 "${DIR}"
    ${If} $R2 == ""
      Goto _gl_clean_done_${_GL_CLEAN_UID}
    ${EndIf}

    ; 安全校验：仅当目录中存在本应用特征文件时才执行清理，防止误删无关目录
    ${IfNot} ${FileExists} "$R2\${APP_EXECUTABLE_FILENAME}"
    ${AndIfNot} ${FileExists} "$R2\${UNINSTALL_FILENAME}"
    ${AndIfNot} ${FileExists} "$R2\resources\app.asar"
      Goto _gl_clean_done_${_GL_CLEAN_UID}
    ${EndIf}

    ; 释放可能持有的目录工作路径句柄
    SetOutPath "$TEMP"
    DetailPrint "Preparing installation directory: $R2"

    StrCpy $R1 0
    _gl_clean_retry_${_GL_CLEAN_UID}:
      IntOp $R1 $R1 + 1
      ClearErrors

      Delete "$R2\${APP_EXECUTABLE_FILENAME}"
      Delete "$R2\${UNINSTALL_FILENAME}"
      Delete "$R2\uninstallerIcon.ico"
      Delete "$R2\*.dll"
      Delete "$R2\*.pak"
      Delete "$R2\*.bin"
      Delete "$R2\*.dat"
      Delete "$R2\vk_swiftshader_icd.json"
      Delete "$R2\LICENSE.electron.txt"
      Delete "$R2\LICENSES.chromium.html"
      Delete "$R2\debug.log"
      RMDir /r "$R2\resources"
      RMDir /r "$R2\locales"
      RMDir /r "$R2\swiftshader"

      ${If} ${FileExists} "$R2\${APP_EXECUTABLE_FILENAME}"
      ${OrIf} ${FileExists} "$R2\resources\app.asar"
      ${OrIf} ${FileExists} "$R2\${UNINSTALL_FILENAME}"
        ${If} $R1 < 5
          !insertmacro _GL_INIT_PROC_ENV
          !insertmacro _GL_FORCE_KILL_APP
          Sleep 600
          Goto _gl_clean_retry_${_GL_CLEAN_UID}
        ${Else}
          MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(appCannotBeClosed)" /SD IDCANCEL IDRETRY _gl_clean_retry_reset_${_GL_CLEAN_UID}
          Quit
          _gl_clean_retry_reset_${_GL_CLEAN_UID}:
            StrCpy $R1 0
            !insertmacro _GL_INIT_PROC_ENV
            !insertmacro _GL_FORCE_KILL_APP
            Sleep 600
            Goto _gl_clean_retry_${_GL_CLEAN_UID}
        ${EndIf}
      ${EndIf}

    ${If} "${REMOVE_EMPTY_DIR}" == "true"
      RMDir "$R2"
    ${EndIf}

    ClearErrors

    _gl_clean_done_${_GL_CLEAN_UID}:
    Pop $R9
    Pop $R2
    Pop $R1
    Pop $R0
    Pop $0
    !undef _GL_CLEAN_UID
  !macroend

  ; 纵深防御：若极端场景仍触发了旧版卸载程序，避免旧卸载程序删完文件后异常退出码阻断覆盖安装
  !macro _GL_HANDLE_UNINSTALL_CHECK
    !define _GL_UCHK_UID ${__LINE__}
    ${If} ${Errors}
      DetailPrint "Uninstall was not successful. Not able to launch uninstaller!"
      Goto _gl_uchk_done_${_GL_UCHK_UID}
    ${EndIf}

    ${If} $R0 != 0
      Push $R2
      StrCpy $R2 "$glOldInstallDir"
      ${If} $R2 == ""
        !insertmacro readReg $R2 "$rootKey_uninstallResult" "${INSTALL_REGISTRY_KEY}" InstallLocation
      ${EndIf}
      ${If} $R2 != ""
      ${AndIfNot} ${FileExists} "$R2\${APP_EXECUTABLE_FILENAME}"
        Pop $R2
        DetailPrint "Old uninstaller exited with code $R0 after removing old files; continuing overwrite install."
        ClearErrors
      ${ElseIf} $R2 == ""
      ${AndIfNot} ${FileExists} "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
        Pop $R2
        DetailPrint "Old uninstaller exited with code $R0; continuing overwrite install."
        ClearErrors
      ${Else}
        Pop $R2
        MessageBox MB_OK|MB_ICONEXCLAMATION "$(uninstallFailed): $R0"
        DetailPrint "Uninstall was not successful. Uninstaller error code: $R0."
        SetErrorLevel 2
        Quit
      ${EndIf}
    ${EndIf}

    _gl_uchk_done_${_GL_UCHK_UID}:
    !undef _GL_UCHK_UID
  !macroend

  ; 全新安装（非升级、未指定 /D=）且 D 盘为本地固定磁盘时，默认安装目录为 D:\GL_Music
  !macro customInit
    StrCpy $glOldInstallDir ""
    Push $R0
    ${If} $perUserInstallationFolder == ""
    ${AndIf} $perMachineInstallationFolder == ""
      ${StdUtils.GetParameter} $R0 "D" ""
      ${If} $R0 == ""
        !insertmacro _GL_SET_DEFAULT_D_DRIVE
      ${EndIf}
    ${EndIf}
    Pop $R0
  !macroend

  ; 跳过“为所有用户 / 仅为我安装”选择页，锁定用户级安装并保留全新安装默认路径 D:\GL_Music
  !macro customInstallMode
    ${IfNot} ${isForAllUsers}
    ${AndIf} $hasPerMachineInstallation != "1"
      StrCpy $hasPerMachineInstallation "0"
      StrCpy $hasPerUserInstallation "1"
      !insertmacro setInstallModePerUser
      Push $R0
      ${If} $perUserInstallationFolder == ""
        ${StdUtils.GetParameter} $R0 "D" ""
        ${If} $R0 == ""
          !insertmacro _GL_SET_DEFAULT_D_DRIVE
        ${EndIf}
      ${EndIf}
      Pop $R0
      Abort
    ${EndIf}
  !macroend

  !macro customUnInstallCheck
    !insertmacro _GL_HANDLE_UNINSTALL_CHECK
  !macroend

  !macro customUnInstallCheckCurrentUser
    !insertmacro _GL_HANDLE_UNINSTALL_CHECK
  !macroend
!endif

; 安装前关闭运行中的应用并在安装器阶段原地安全清理旧版本，绕过 old-uninstaller.exe
!macro customCheckAppRunning
  !insertmacro _GL_CLOSE_RUNNING_APP

  !ifndef BUILD_UNINSTALLER
    Push $R0
    Push $R1
    Push $R2
    Push $R3
    Push $R4

    ; 读取当前注册表上下文中的旧安装目录
    ReadRegStr $R2 SHELL_CONTEXT "${INSTALL_REGISTRY_KEY}" InstallLocation
    ${If} $R2 == ""
      ReadRegStr $R4 SHELL_CONTEXT "${UNINSTALL_REGISTRY_KEY}" UninstallString
      ${If} $R4 != ""
        !insertmacro GetInQuotes $R3 "$R4"
        ${If} $R3 != ""
          Push $R3
          Call GetFileParent
          Pop $R2
        ${EndIf}
      ${EndIf}
    ${EndIf}

    ; 若更换了安装目录，清理旧目录程序文件并在为空时移除旧目录
    StrCpy $glOldInstallDir "$R2"
    ${If} $R2 != ""
    ${AndIf} $R2 != $INSTDIR
      !insertmacro _GL_CLEAN_APP_FILES "$R2" "true"
    ${EndIf}

    ; 原地清理目标目录中的旧程序文件
    !insertmacro _GL_CLEAN_APP_FILES "$INSTDIR" "false"

    ; 清理名称发生变化的旧快捷方式（后续 installSection 会重建最新快捷方式）
    ${If} $oldDesktopLink != ""
    ${AndIf} $oldDesktopLink != $newDesktopLink
    ${AndIf} ${FileExists} "$oldDesktopLink"
      WinShell::UninstShortcut "$oldDesktopLink"
      Delete "$oldDesktopLink"
    ${EndIf}

    ${If} $oldStartMenuLink != ""
    ${AndIf} $oldStartMenuLink != $newStartMenuLink
    ${AndIf} ${FileExists} "$oldStartMenuLink"
      WinShell::UninstShortcut "$oldStartMenuLink"
      Delete "$oldStartMenuLink"
    ${EndIf}

    ; 清理成功后移除旧 UninstallString，避免 installSection 拉起存在缺陷的 old-uninstaller.exe
    DeleteRegValue SHELL_CONTEXT "${UNINSTALL_REGISTRY_KEY}" "UninstallString"
    !ifdef UNINSTALL_REGISTRY_KEY_2
      DeleteRegValue SHELL_CONTEXT "${UNINSTALL_REGISTRY_KEY_2}" "UninstallString"
    !endif

    ; 若为机器级安装模式，同步清理可能残留的当前用户级旧安装及注册表项
    ${If} $installMode == "all"
      StrCpy $R2 ""
      ReadRegStr $R2 HKEY_CURRENT_USER "${INSTALL_REGISTRY_KEY}" InstallLocation
      ${If} $R2 == ""
        ReadRegStr $R4 HKEY_CURRENT_USER "${UNINSTALL_REGISTRY_KEY}" UninstallString
        ${If} $R4 != ""
          !insertmacro GetInQuotes $R3 "$R4"
          ${If} $R3 != ""
            Push $R3
            Call GetFileParent
            Pop $R2
          ${EndIf}
        ${EndIf}
      ${EndIf}

      ${If} $R2 != ""
      ${AndIf} $R2 != $INSTDIR
        !insertmacro _GL_CLEAN_APP_FILES "$R2" "true"
      ${EndIf}

      DeleteRegValue HKEY_CURRENT_USER "${UNINSTALL_REGISTRY_KEY}" "UninstallString"
      !ifdef UNINSTALL_REGISTRY_KEY_2
        DeleteRegValue HKEY_CURRENT_USER "${UNINSTALL_REGISTRY_KEY_2}" "UninstallString"
      !endif
      DeleteRegKey HKEY_CURRENT_USER "${UNINSTALL_REGISTRY_KEY}"
      !ifdef UNINSTALL_REGISTRY_KEY_2
        DeleteRegKey HKEY_CURRENT_USER "${UNINSTALL_REGISTRY_KEY_2}"
      !endif
      DeleteRegKey HKEY_CURRENT_USER "${INSTALL_REGISTRY_KEY}"
    ${EndIf}

    ClearErrors

    Pop $R4
    Pop $R3
    Pop $R2
    Pop $R1
    Pop $R0
  !endif
!macroend

!macro customInstall
  ; 不再在文档目录创建文件夹，避免写入 C 盘
!macroend

!macro customUnInstall
  ; 释放 un.onInit 中 SetOutPath $INSTDIR 持有的目录句柄，确保 RMDir /r $INSTDIR 可删除安装目录本身
  SetOutPath "$TEMP"
!macroend
