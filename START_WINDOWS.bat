@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 18 or newer is required for the complete news network.
  echo Install Node.js from https://nodejs.org/ or open index.html for limited standalone mode.
  pause
  start "" "index.html"
  exit /b
)
node server.js --open
pause
