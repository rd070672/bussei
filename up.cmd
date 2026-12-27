@echo off
setlocal
set "GIT_PAGER=cat"
cd /d "%~dp0" || exit /b 1
set "DEPS=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies"
where git >nul 2>&1 || set "PATH=%DEPS%\native\git\cmd;%PATH%"
where node >nul 2>&1 || set "PATH=%DEPS%\node\bin;%PATH%"
set "BRANCH="
set "TARGET="
for /f "delims=" %%B in ('git branch --show-current') do set "BRANCH=%%B"
for /f "delims=" %%R in ('git remote get-url --push origin') do set "TARGET=%%R"
if not "%BRANCH%"=="main" (echo Expected main. 1>&2 & exit /b 1)
if not "%TARGET%"=="https://rd070672@github.com/rd070672/bussei.git" (echo Unexpected push target. 1>&2 & exit /b 1)
git diff --cached --quiet || exit /b 1
set "REMOTE=%BUSSEI_FETCHED_MAIN%"
if defined REMOTE goto fetched
git fetch --no-tags origin main || exit /b 1
for /f "delims=" %%S in ('git rev-parse FETCH_HEAD') do set "REMOTE=%%S"
if not defined REMOTE exit /b 1
:fetched
git merge-base --is-ancestor "%REMOTE%" HEAD || exit /b 1
if not defined BUSSEI_FETCHED_MAIN if not "%BUSSEI_JA_ONLY%"=="1" (
  cd portal
  node refresh.mjs || exit /b 1
  cd ..
)
if "%BUSSEI_JA_ONLY%"=="1" (
  git add -- portal migration contact en.cmd README.md up.cmd up-all.cmd up-ja.cmd test-all.cmd .github/workflows/deploy.yml ":(exclude)portal/.vitepress/theme/english" ":(exclude)migration/english" ":(exclude)en.cmd" || exit /b 1
) else (
  git add -- portal migration contact en.cmd README.md up.cmd up-all.cmd up-ja.cmd test-all.cmd .github/workflows/deploy.yml || exit /b 1
)
git -c core.whitespace=cr-at-eol diff --cached --check || exit /b 1
git diff --cached --quiet
if errorlevel 1 git commit -m "Update bussei"
if errorlevel 1 exit /b 1
for /f "delims=" %%S in ('git rev-parse HEAD') do if "%%S"=="%REMOTE%" exit /b 0
git push -u origin main
exit /b %errorlevel%
