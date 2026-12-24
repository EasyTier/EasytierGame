@echo off
chcp 65001 >nul
setlocal

rem 构建 Nuxt 静态资源
call pnpm run build
if errorlevel 1 exit /b %errorlevel%

rem 默认使用 stable 工具链构建当前 Windows 版本
call rustup default stable
if errorlevel 1 exit /b %errorlevel%
call pnpm exec tauri build
if errorlevel 1 exit /b %errorlevel%

rem 将运行时资源复制到 Tauri release 目录
set "RELEASE_DIR=src-tauri\target\release"
robocopy src-tauri\easytier "%RELEASE_DIR%\easytier" /E /XF *.zip /XD cache logs guiLogs
if errorlevel 8 exit /b %errorlevel%
copy /Y src-tauri\帮助.txt "%RELEASE_DIR%\帮助.txt" >nul
copy /Y src-tauri\uninstall.exe "%RELEASE_DIR%\uninstall.exe" >nul

rem 生成普通 Windows 便携包
call pnpm run release
if errorlevel 1 exit /b %errorlevel%

echo 构建和打包完成
endlocal
