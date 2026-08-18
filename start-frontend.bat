@echo off
REM Node isn't on this machine's system PATH, so anything the npm/next
REM shims shell out to internally (they just call "node") fails to
REM resolve unless we put it on PATH ourselves first.
set "PATH=C:\Program Files\nodejs;%PATH%"

REM Starts the frontend dev server, but only if it isn't already
REM running on port 3000 (avoids spawning a duplicate on relaunch).
netstat -ano | findstr ":3000" | findstr "LISTENING" >nul
if %errorlevel%==0 (
  exit /b
)
cd /d "C:\Users\abdel\OneDrive\Desktop\Code\CONSTRUCTION-PLATFORM\frontend"
"C:\Program Files\nodejs\npm.cmd" run dev
