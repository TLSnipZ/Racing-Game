@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 goto python
node.exe start.cjs
if errorlevel 1 pause
exit /b
:python
where py.exe >nul 2>nul
if errorlevel 1 goto missing
echo Normal    http://127.0.0.1:4176/
echo Demo      http://127.0.0.1:4176/?demo=1
py.exe -3 -m http.server 4176 --bind 127.0.0.1
if errorlevel 1 pause
exit /b
:missing
echo Node.js oder Python 3 mit py-Launcher fehlt. Siehe START.txt.
pause
