@echo off
title Malik Ice Cream preview
cd /d "%~dp0"

where node >nul 2>nul || goto nonode
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>20||(a===20&&b>=18)?0:1)" || goto oldnode

set PORT=3000
netstat -ano | findstr /r /c:":3000 .*LISTENING" >nul && set PORT=3100
set NEXT_PUBLIC_SITE_URL=http://localhost:%PORT%

echo.
echo  Step 1 of 3: installing. The first time takes a few minutes.
call npm install --no-fund --no-audit || goto failed
echo.
echo  Step 2 of 3: preparing the pages.
call npm run build || goto failed
echo.
echo  Step 3 of 3: opening http://localhost:%PORT%
echo  Keep this window open. Close it to stop the site.
echo.
start "" /min cmd /c "timeout /t 5 /nobreak >nul & start http://localhost:%PORT%"
call npm start -- -p %PORT%
goto failed

:nonode
echo.
echo  Node.js is not installed. Get the LTS version from https://nodejs.org
echo  Install it, then double-click this file again.
goto end
:oldnode
echo.
echo  Your Node.js is too old. Get the LTS version from https://nodejs.org
echo  Install it, then double-click this file again.
goto end
:failed
echo.
echo  The site stopped. If you see an error above, copy it and send it to Claude.
:end
echo.
pause
