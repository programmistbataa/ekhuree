# Expo Go-д шаардлагатай портуудыг нээх
$ports = @(8081, 19000, 19001, 19002)
foreach ($port in $ports) {
    $ruleName = "Expo Port $port"
    $existing = netsh advfirewall firewall show rule name=$ruleName 2>&1
    if ($existing -match "No rules match") {
        netsh advfirewall firewall add rule name=$ruleName dir=in action=allow protocol=TCP localport=$port
        Write-Host "Port $port opened" -ForegroundColor Green
    } else {
        Write-Host "Port $port already open" -ForegroundColor Yellow
    }
}
Write-Host "`nDone! Now run: npx expo start --lan" -ForegroundColor Cyan
