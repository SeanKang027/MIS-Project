$root = Split-Path -Parent $MyInvocation.MyCommand.Path

# Detect real LAN IP: prefer Wi-Fi/Ethernet, exclude Hamachi (25.x), APIPA (169.x), VirtualBox (192.168.56.x)
$candidateIPs = Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notmatch '^(127\.|169\.|25\.)' -and $_.IPAddress -notmatch '^192\.168\.56\.' }
$lanIP = ($candidateIPs | Where-Object { $_.InterfaceAlias -match 'Wi-Fi|WiFi|WLAN|Wireless' } | Select-Object -First 1).IPAddress
if (-not $lanIP) { $lanIP = ($candidateIPs | Select-Object -First 1).IPAddress }
if (-not $lanIP) { $lanIP = 'localhost' }

$apiUrl = "http://${lanIP}:5001"

# Backend window
$serverCmd = "cd '$root\server'; " +
  "if (-not (Test-Path 'node_modules')) { npm install }; " +
  "if (-not (Test-Path '.env')) { Write-Host '[ERROR] server/.env not found' -ForegroundColor Red; pause; exit }; " +
  "node index.js"

# Frontend window (inject VITE_API_URL so browser knows backend LAN address)
$frontendCmd = "cd '$root\frontend'; " +
  "if (-not (Test-Path 'node_modules')) { npm install }; " +
  "`$env:VITE_API_URL='$apiUrl'; npm run dev"

Start-Process powershell -ArgumentList "-NoExit", "-Command", $serverCmd -WindowStyle Normal
Start-Sleep -Milliseconds 500
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendCmd -WindowStyle Normal

Write-Host ""
Write-Host "  Backend : $apiUrl" -ForegroundColor Cyan
Write-Host "  Frontend: http://${lanIP}:5173  <-- share this URL with students" -ForegroundColor Green
Write-Host ""
Write-Host "  (For local-only use, open http://localhost:5173)" -ForegroundColor DarkGray
