@echo off
setlocal
where node >nul 2>&1 || set "PATH=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;%PATH%"
set "FAILED=0"
for %%R in (review-bussei notes-bussei tools-bussei ai-bussei) do (
  echo [%%R]
  pushd "%~dp0..\%%R" || exit /b 1
  node --test tests/*.test.mjs
  if errorlevel 1 set "FAILED=1"
  popd
)
exit /b %FAILED%
