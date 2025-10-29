@echo off
echo ========================================
echo Pushing Elucidate Frontend to GitHub
echo ========================================
echo.

echo [1/3] Adding all files...
git add .

echo.
echo [2/3] Committing changes...
git commit -m "Implement Scira-style search: AI SDK tools, streaming, sources panel, silent search"

echo.
echo [3/3] Pushing to GitHub...
git push

echo.
echo ========================================
echo Done! Changes pushed to GitHub
echo ========================================
pause
