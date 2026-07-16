$root = Split-Path -Parent $MyInvocation.MyCommand.Path

# 後端
$serverCmd = @"
cd '$root\server'
if (-not (Test-Path 'node_modules')) { npm install }
if (-not (Test-Path '.env')) {
  Write-Host '警告: server/.env 不存在，請先建立環境變數檔案' -ForegroundColor Yellow
  pause
  exit
}
node index.js
"@

# 前端
$frontendCmd = @"
cd '$root\frontend'
if (-not (Test-Path 'node_modules')) { npm install }
npm run dev
"@

Start-Process powershell -ArgumentList "-NoExit", "-Command", $serverCmd  -WindowStyle Normal
Start-Sleep -Milliseconds 500
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendCmd -WindowStyle Normal

Write-Host "後端 (port 5001) 與前端 (port 5173) 已在獨立視窗啟動"
