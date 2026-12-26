@echo off
setlocal
chcp 65001 >nul
echo ==============================================
echo Al Naser 3.0.0 - Windows startup diagnostic
echo ==============================================
echo.
set "APP=%~dp0AlNaser-Windows.exe"
if not exist "%APP%" (
  echo AlNaser-Windows.exe was not found. Extract the entire ZIP first.
  pause
  exit /b 2
)
echo Starting: %APP%
echo Log: %APPDATA%\AlNaser\startup.log
echo If Windows shows an error, copy its exact text and exit code.
echo.
start "" /wait "%APP%" --diagnostic
set "CODE=%ERRORLEVEL%"
echo.
echo Exit code: %CODE%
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
