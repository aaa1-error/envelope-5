@echo off
setlocal
cd /d "%~dp0my-agent"
echo Open http://127.0.0.1:8000/ in Edge or Chrome. Ctrl+C stops the server.
where py >nul 2>nul
if errorlevel 1 goto usepython
py -m http.server 8000 --bind 127.0.0.1
goto end
:usepython
where python >nul 2>nul
if errorlevel 1 goto missing
python -m http.server 8000 --bind 127.0.0.1
goto end
:missing
echo Python 3 is required: https://www.python.org/downloads/windows/
:end
pause
