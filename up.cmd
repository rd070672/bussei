@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "DEPS=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies"
where git >nul 2>&1 || set "PATH=%DEPS%\native\git\cmd;%PATH%"
where node >nul 2>&1 || set "PATH=%DEPS%\node\bin;%PATH%"
git branch --show-current | findstr /x main >nul || exit /b 1
git remote get-url --push origin | findstr /l /x "https://rd070672@github.com/rd070672/bussei.git" >nul || exit /b 1
git diff --cached --quiet || exit /b 1
git fetch --no-tags origin main || exit /b 1
git merge-base --is-ancestor origin/main HEAD || exit /b 1
cd portal
node refresh.mjs || exit /b 1
cd ..
git add -- portal migration README.md up.cmd .github/workflows/deploy.yml || exit /b 1
git diff --cached --check || exit /b 1
git diff --cached --quiet || git commit -m "Update bussei" || exit /b 1
git push -u origin main
exit /b %errorlevel%
