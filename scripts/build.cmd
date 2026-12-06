@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Build-VMS.ps1" %*
exit /b %ERRORLEVEL%
