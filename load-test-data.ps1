Write-Host "🚀 Loading test data..." -ForegroundColor Cyan
$response = Invoke-WebRequest -Uri "http://localhost:5000/api/incidents/seed/generate" `
  -Method POST `
  -Headers @{'Content-Type'='application/json'} `
  -Body '{}' `
  -UseBasicParsing

$jsonResponse = $response.Content | ConvertFrom-Json
Write-Host "`n✅ Test Data Created:" -ForegroundColor Green
Write-Host "  Success: $($jsonResponse.success)" -ForegroundColor Green
Write-Host "  Message: $($jsonResponse.message)" -ForegroundColor Green
Write-Host "`n📊 Visit http://localhost:5174/admin to view incidents in the dashboard" -ForegroundColor Cyan
