@echo off
cd /d "%~dp0"
echo Starting local preview server...
echo.
node dev-server.mjs
echo.
echo Server exited. Press any key to close this window.
pause >nul
