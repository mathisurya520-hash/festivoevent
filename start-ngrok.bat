@echo off
echo ========================================
echo   Starting ngrok for Public Access
echo ========================================
echo.
echo Make sure your server is running on port 3001!
echo.
echo Press any key to start ngrok...
pause >nul
echo.
echo Starting ngrok...
echo.

if exist ngrok.exe (
    ngrok.exe http 3001
) else if exist ngrok (
    ngrok http 3001
) else (
    echo ERROR: ngrok not found!
    echo.
    echo Please download ngrok from: https://ngrok.com/download
    echo Extract ngrok.exe to this folder: %CD%
    echo.
    pause
)




