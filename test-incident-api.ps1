# Test incident creation and retrieval
$incidentBody = @{
    name = "Test User From API"
    phone_number = "1234567890"
    description = "Test cyber attack incident via API"
    incident_date = (Get-Date).ToUniversalTime().ToString("o")
    amount_involved = 5000
    crime_type = "Phishing Scam"
    risk_level = "High"
    risk_score = 85
    evidence_status = "incomplete"
} | ConvertTo-Json

Write-Output "`n========== CREATE INCIDENT ==========="
Write-Output "Payload: $incidentBody"

$createRes = Invoke-WebRequest -Uri "http://localhost:5000/api/incidents" `
    -Method Post `
    -ContentType "application/json" `
    -Body $incidentBody `
    -UseBasicParsing 2>&1

Write-Output "Status: $($createRes.StatusCode)"
Write-Output "Response: $($createRes.Content)"

Write-Output "`n========== GET ALL INCIDENTS ==========="
$getRes = Invoke-WebRequest -Uri "http://localhost:5000/api/incidents" `
    -TimeoutSec 5 `
    -UseBasicParsing 2>&1

Write-Output "Status: $($getRes.StatusCode)"
Write-Output "Count of incidents: $(($getRes.Content | ConvertFrom-Json | Measure-Object).Count)"
Write-Output "Content:`n$($getRes.Content)"
