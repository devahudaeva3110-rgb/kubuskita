@echo off
REM ============================================================
REM  KubusKita - buat ulang file APK Android (setelah kode diubah)
REM  Hasil: folder apk\KubusKita.apk
REM  Butuh: Node.js, Java JDK 17, Android SDK (lihat docs/apk-android.md)
REM ============================================================
setlocal
set ROOT=%~dp0
set BUILD=%LOCALAPPDATA%\android-build
set NODE_PORTABLE=%LOCALAPPDATA%\nodejs-portable\node-v22.12.0-win-x64
if exist "%NODE_PORTABLE%\node.exe" set PATH=%NODE_PORTABLE%;%PATH%
for /d %%D in ("%BUILD%\jdk\*") do set JAVA_HOME=%%D
if not defined JAVA_HOME (
  echo [!] Java JDK 17 tidak ditemukan di %BUILD%\jdk
  pause
  exit /b 1
)
set ANDROID_HOME=%BUILD%\sdk
set ANDROID_SDK_ROOT=%BUILD%\sdk
set PATH=%JAVA_HOME%\bin;%PATH%

pushd "%ROOT%frontend"
call npm run build:android || goto :fail
pushd android
echo sdk.dir=%ANDROID_HOME:\=\\%> local.properties
"%JAVA_HOME%\bin\java.exe" -Xmx64m -classpath gradle\wrapper\gradle-wrapper.jar org.gradle.wrapper.GradleWrapperMain assembleDebug --no-daemon || goto :fail
popd
popd
if not exist "%ROOT%apk" mkdir "%ROOT%apk"
copy /y "%ROOT%frontend\android\app\build\outputs\apk\debug\app-debug.apk" "%ROOT%apk\KubusKita.apk" >nul
echo.
echo SELESAI: %ROOT%apk\KubusKita.apk
pause
exit /b 0

:fail
echo [!] Gagal membuat APK. Lihat pesan di atas.
pause
exit /b 1
