@echo off
setlocal
echo ========================================================
echo   CardioAI — Intelligent Insights for a Healthier Heart
echo ========================================================
echo.

REM Ensure Python and Node are in PATH for this session
set "PATH=C:\Program Files\nodejs;C:\Users\%USERNAME%\AppData\Local\Programs\Python\Python312;C:\Users\%USERNAME%\AppData\Local\Programs\Python\Python312\Scripts;%PATH%"

REM Detect Python executable
where python >nul 2>nul
if %errorlevel% equ 0 (
    set "PY_CMD=python"
) else (
    if exist "C:\Users\%USERNAME%\AppData\Local\Programs\Python\Python312\python.exe" (
        set "PY_CMD=C:\Users\%USERNAME%\AppData\Local\Programs\Python\Python312\python.exe"
    ) else (
        echo [ERROR] Python not found. Please ensure Python 3.11+ is installed.
        pause
        exit /b 1
    )
)

REM Check if trained model artifact exists
if not exist "ml\artifacts\cardioai_model.joblib" (
    echo [SETUP] Model artifact not found. Training CardioAI ML model...
    cd ml\training
    "%PY_CMD%" train.py
    cd ..\..
    echo [SETUP] Model training complete!
    echo.
)

echo [1/2] Launching FastAPI Backend on http://localhost:8000 ...
start "CardioAI Backend API" cmd /k "set "PATH=C:\Program Files\nodejs;C:\Users\%USERNAME%\AppData\Local\Programs\Python\Python312;C:\Users\%USERNAME%\AppData\Local\Programs\Python\Python312\Scripts;%%PATH%%" && cd backend && "%PY_CMD%" -m uvicorn app.main:app --reload --port 8000"

timeout /t 2 /nobreak >nul

echo [2/2] Launching React Frontend on http://localhost:5173 ...
start "CardioAI React Frontend" cmd /k "set "PATH=C:\Program Files\nodejs;%%PATH%%" && cd frontend && npm run dev"

echo.
echo ========================================================
echo   CardioAI is running!
echo   Frontend : http://localhost:5173
echo   API Docs : http://localhost:8000/docs
echo   Health   : http://localhost:8000/api/health
echo   Credits  : http://localhost:5173/credits
echo ========================================================
echo Close the backend and frontend terminal windows to stop.
echo.
pause
