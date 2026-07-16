$root = Split-Path -Parent $MyInvocation.MyCommand.Path

# 偵測 LAN IP（排除 loopback 127.x 與 APIPA 169.x）
$lanIP = (Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.IPAddress -notmatch '^(127\.|169\.)' } |
  Select-Object -First 1).IPAddress

if (-not $lanIP) { $lanIP = 'localhost' }

$apiUrl = "http://${lanIP}:5001"

# 後端
$serverCmd = "cd '$root\server'; " +
  "if (-not (Test-Path 'node_modules')) { npm install }; " +
  "if (-not (Test-Path '.env')) { Write-Host '警告: server/.env 不存在，請先建立環境變數檔案' -ForegroundColor Red; pause; exit }; " +
  "node index.js"

# 前端（注入 VITE_API_URL，讓瀏覽器知道後端 LAN 位址）
$frontendCmd = "cd '$root\frontend'; " +
  "if (-not (Test-Path 'node_modules')) { npm install }; " +
  "`$env:VITE_API_URL='$apiUrl'; npm run dev"

Start-Process powershell -ArgumentList "-NoExit", "-Command", $serverCmd -WindowStyle Normal
Start-Sleep -Milliseconds 500
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendCmd -WindowStyle Normal

Write-Host ""
Write-Host "  後端：$apiUrl" -ForegroundColor Cyan
Write-Host "  前端：http://${lanIP}:5173  <- 同學用這個網址" -ForegroundColor Green
Write-Host ""
Write-Host "（若只有自己使用，直接開 http://localhost:5173 即可）" -ForegroundColor DarkGray
