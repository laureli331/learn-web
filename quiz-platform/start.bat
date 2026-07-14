@echo off
set PATH=C:\Program Files\nodejs;%PATH%
cd /d "%~dp0"
echo.
echo 正在启动刷题平台...
echo 打开后请在浏览器中访问 http://localhost:5173
echo.
npx vite preview --port 5173
pause
