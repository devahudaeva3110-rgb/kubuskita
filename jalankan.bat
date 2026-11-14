@echo off
REM ============================================================
REM  KubusKita - jalankan backend (FastAPI) + frontend (Vite)
REM  Klik dua kali file ini. Dua jendela hitam akan terbuka;
REM  jangan ditutup selama aplikasi dipakai.
REM ============================================================
setlocal
set ROOT=%~dp0
set NODE_PORTABLE=%LOCALAPPDATA%\nodejs-portable\node-v22.12.0-win-x64
if exist "%NODE_PORTABLE%\node.exe" set PATH=%NODE_PORTABLE%;%PATH%

where node >nul 2>nul
if errorlevel 1 (
  echo [!] Node.js tidak ditemukan. Install dari https://nodejs.org lalu jalankan lagi.
  pause
  exit /b 1
)

if not exist "%ROOT%backend\.venv\Scripts\python.exe" (
  echo Menyiapkan Python backend pertama kali...
  python -m venv "%ROOT%backend\.venv"
  "%ROOT%backend\.venv\Scripts\python.exe" -m pip install -r "%ROOT%backend\requirements.txt"
)

if not exist "%ROOT%frontend\node_modules" (
  echo Memasang paket frontend pertama kali, mohon tunggu...
  pushd "%ROOT%frontend"
  call npm install
  popd
)

start "KubusKita Backend" cmd /k "cd /d "%ROOT%backend" && .venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
start "KubusKita Frontend" cmd /k "cd /d "%ROOT%frontend" && npm run dev -- --host"

echo.
echo Tunggu sekitar 10 detik, lalu buka di browser:  http://localhost:5173
echo Kode demo untuk masuk:  8A-TEST
timeout /t 8 >nul
start "" http://localhost:5173
endlocal
