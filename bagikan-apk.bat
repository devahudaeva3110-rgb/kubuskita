@echo off
REM ============================================================
REM  KubusKita - bagikan APK ke HP lewat Wi-Fi yang sama
REM  Klik dua kali, lalu buka alamat yang tampil di Chrome HP.
REM  Jendela ini harus tetap terbuka selama siswa mengunduh.
REM ============================================================
cd /d "%~dp0apk"
if not exist KubusKita.apk (
  echo [!] apk\KubusKita.apk belum ada. Jalankan buat-apk.bat dulu.
  pause
  exit /b 1
)
echo.
echo Buka di Chrome HP (Wi-Fi harus sama dengan laptop):
echo    http://[angka IPv4 di bawah]:8080
ipconfig | findstr /c:"IPv4"
echo.
echo Bila Windows Firewall bertanya, centang "Private networks" lalu Allow.
echo Tekan Ctrl+C atau tutup jendela ini untuk berhenti.
python -c "import http.server,mimetypes;mimetypes.add_type('application/vnd.android.package-archive','.apk');http.server.ThreadingHTTPServer(('0.0.0.0',8080),http.server.SimpleHTTPRequestHandler).serve_forever()"
