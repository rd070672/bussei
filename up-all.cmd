@echo off
setlocal
set "DEPS=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies"
where git >nul 2>&1 || set "PATH=%DEPS%\native\git\cmd;%PATH%"
where node >nul 2>&1 || set "PATH=%DEPS%\node\bin;%PATH%"
node "%~dp0migration\up-all.mjs" %*
exit /b %errorlevel%
