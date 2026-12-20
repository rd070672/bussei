@echo off
setlocal
set "DEPS=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies"
where node >nul 2>&1 || set "PATH=%DEPS%\node\bin;%PATH%"
where git >nul 2>&1 || set "PATH=%DEPS%\native\git\cmd;%PATH%"
if not defined BUSSEI_PYTHON if exist "%DEPS%\python\python.exe" set "BUSSEI_PYTHON=%DEPS%\python\python.exe"
set "PYTHONUTF8=1"
node "%~dp0migration\english\sync.mjs" %*
exit /b %errorlevel%
