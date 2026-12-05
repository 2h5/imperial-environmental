@echo off
rem Double-click to rebuild dist\ (the folder to upload to Cloudflare Pages).
cd /d "%~dp0"
node build.mjs
echo.
pause
