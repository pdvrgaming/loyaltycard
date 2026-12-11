@echo off
setlocal
cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
    echo [QA] Creating local Python virtual environment...
    python -m venv .venv
    if errorlevel 1 (
        echo [ERROR] Python 3 not found. Install Python 3 and retry.
        pause
        exit /b 1
    )
)

".venv\Scripts\python.exe" -m pip show playwright >nul 2>&1
if errorlevel 1 (
    echo [QA] Installing Playwright...
    ".venv\Scripts\python.exe" -m pip install -r requirements.txt
)

echo [QA] Running PDVR Gaming automated QA suite...
".venv\Scripts\python.exe" run_qa.py %*
set EXIT_CODE=%ERRORLEVEL%
echo.
if exist "reports\qa_report.html" (
    echo [QA] Opening visual report...
    start "" "reports\qa_report.html"
)
if not "%EXIT_CODE%"=="0" (
    echo [QA] Finished with exit code %EXIT_CODE%. Check output above.
    pause
)
endlocal
