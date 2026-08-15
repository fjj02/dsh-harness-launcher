@echo off
rem ============================================================
rem  Install to desktop: create shortcut for the launcher
rem  Double-click: creates desktop icon (whale) + shows guide
rem ============================================================
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-desktop.ps1"
