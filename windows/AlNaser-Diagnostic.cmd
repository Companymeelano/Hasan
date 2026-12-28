@echo off
setlocal
chcp 65001 >nul
echo ==============================================
echo Al Naser 3.2.0 - Windows startup diagnostic (32-bit / x64 compatible)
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
set "ALNASER_DIAGNOSTIC_EXE=%APP%"
set "ALNASER_DIAGNOSTIC_STDERR=%TEMP%\AlNaser-diagnostic-stderr.log"
if exist "%ALNASER_DIAGNOSTIC_STDERR%" del /q "%ALNASER_DIAGNOSTIC_STDERR%" >nul 2>&1
powershell -NoProfile -Command "$p=New-Object System.Diagnostics.Process; $p.StartInfo.FileName=$env:ALNASER_DIAGNOSTIC_EXE; $p.StartInfo.Arguments='--diagnostic'; $p.StartInfo.UseShellExecute=$false; $p.StartInfo.CreateNoWindow=$true; $p.StartInfo.RedirectStandardOutput=$true; $p.StartInfo.RedirectStandardError=$true; try { if (-not $p.Start()) { exit 1 }; $o=$p.StandardOutput.ReadToEndAsync(); $e=$p.StandardError.ReadToEndAsync(); $p.WaitForExit(); $output=$o.GetAwaiter().GetResult(); $errors=$e.GetAwaiter().GetResult(); if ($output) { [Console]::Out.Write($output) }; if ($errors) { [IO.File]::WriteAllText($env:ALNASER_DIAGNOSTIC_STDERR,$errors); [Console]::Error.Write($errors) }; exit $p.ExitCode } catch { [Console]::Error.WriteLine($_.Exception.Message); exit 1 }"
set "CODE=%ERRORLEVEL%"
echo.
echo Exit code: %CODE%
if "%CODE%"=="134" echo The runtime aborted before or during startup. Native errors above are saved to %ALNASER_DIAGNOSTIC_STDERR%.
if "%CODE%"=="193" echo Windows reports an invalid executable format. Re-extract the complete ZIP and compare the SHA256 above.
if "%CODE%"=="216" echo Windows reports that this executable is not compatible with this machine. Send the processor and OS lines above.
if exist "%APPDATA%\AlNaser\startup.log" (
  echo.
  echo --- startup.log ---
  type "%APPDATA%\AlNaser\startup.log"
)
if not exist "%APPDATA%\AlNaser\startup.log" if exist "%TEMP%\AlNaser-startup.log" type "%TEMP%\AlNaser-startup.log"
echo.
echo If the application did not open, send the exact Windows message, native errors above and this exit code.
pause
exit /b %CODE%
