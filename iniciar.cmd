@echo off
cd /d "%~dp0"
if exist "..\node-v22.22.0-win-x64\node.exe" set "PATH=%CD%\..\node-v22.22.0-win-x64;%PATH%"
if not exist "node_modules\next" call npm.cmd ci
if not exist ".next\BUILD_ID" call npm.cmd run build
echo Abre http://127.0.0.1:3001 en tu navegador
call npm.cmd start -- -H 127.0.0.1
pause
