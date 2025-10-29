Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Pushing Elucidate Frontend to GitHub" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/3] Adding all files..." -ForegroundColor Yellow
git add .

Write-Host ""
Write-Host "[2/3] Committing changes..." -ForegroundColor Yellow
git commit -m "Implement Scira-style search: AI SDK tools, streaming, sources panel, silent search"

Write-Host ""
Write-Host "[3/3] Pushing to GitHub..." -ForegroundColor Yellow
git push

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "Done! Changes pushed to GitHub" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green

Read-Host "Press Enter to exit"
