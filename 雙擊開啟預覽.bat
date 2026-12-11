@echo off
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Please install Node.js and try again.
  pause
  exit /b 1
)

node "%~dp0scripts\preview-server.mjs"
if errorlevel 1 (
  pause
)
