@echo off
setlocal
chcp 65001 >nul
echo ==============================================
echo Al Naser 3.1.1 - Windows startup diagnostic (32-bit / x64 compatible)
echo ==============================================
echo.
set "APP=%~dp0AlNaser-Windows.exe"
if not exist "%APP%" (
  echo AlNaser-Windows.exe was not found. Extract the entire ZIP first.
  pause
  exit /b 2
)
echo Starting: %APP%
echo Processor: %PROCESSOR_ARCHITECTURE% %PROCESSOR_ARCHITEW6432%
powershell -NoProfile -Command "Write-Host ('OS 64-bit: ' + [Environment]::Is64BitOperatingSystem)" 2>nul
echo SHA256 (compare with SHA256SUMS.txt):
certutil -hashfile "%APP%" SHA256
echo Log: %APPDATA%\AlNaser\startup.log
echo If Windows shows an error, copy its exact text and exit code.
echo.
start "" /wait "%APP%" --diagnostic
set "CODE=%ERRORLEVEL%"
echo.
echo Exit code: %CODE%
if "%CODE%"=="193" echo Windows reports an invalid executable format. Re-extract the complete ZIP and compare the SHA256 above.
if "%CODE%"=="216" echo Windows reports that this executable is not compatible with this machine. Send the processor and OS lines above.
if exist "%APPDATA%\AlNaser\startup.log" (
  echo.
  echo --- startup.log ---
  type "%APPDATA%\AlNaser\startup.log"
)
if not exist "%APPDATA%\AlNaser\startup.log" if exist "%TEMP%\AlNaser-startup.log" type "%TEMP%\AlNaser-startup.log"
echo.
echo If the application did not open, send the exact Windows message and this exit code.
pause
exit /b %CODE%
