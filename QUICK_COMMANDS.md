# Quick Commands Reference

## Testing the Implementation

### 1. Run Test Suite (Recommended First Step)
```bash
cd server
node test-classifier.cjs
```

### 2. Start Server and Check Status
```bash
# Terminal 1: Start server
npm start
# or
node index.js

# Terminal 2: Check classifier status
curl http://localhost:5000/api/nlp/status
```

### 3. Test Classification EndPoint

#### Test Phishing Scam
```bash
curl -X POST http://localhost:5000/api/nlp/classify \
  -H "Content-Type: application/json" \
  -d '{
    "description": "I received an email asking me to click a link and verify my bank credentials immediately due to security concerns."
  }'
```

#### Test Ransomware Attack
```bash
curl -X POST http://localhost:5000/api/nlp/classify \
  -H "Content-Type: application/json" \
  -d '{
    "description": "My computer screen displays a ransom note stating all files have been encrypted and I must pay Bitcoin to decrypt them."
  }'
```

#### Test Online Fraud
```bash
curl -X POST http://localhost:5000/api/nlp/classify \
  -H "Content-Type: application/json" \
  -d '{
    "description": "I was tricked into sending money to a fake seller on social media. After I transferred the payment, they disappeared and I never received the product."
  }'
```

#### Test Identity Theft
```bash
curl -X POST http://localhost:5000/api/nlp/classify \
  -H "Content-Type: application/json" \
  -d '{
    "description": "I discovered that someone opened a credit card and bank account in my name without my knowledge or permission."
  }'
```

#### Test Cyber Harassment
```bash
curl -X POST http://localhost:5000/api/nlp/classify \
  -H "Content-Type: application/json" \
  -d '{
    "description": "I am receiving repeated threatening and abusive messages from anonymous accounts on social media. They have also shared edited photos of me to damage my reputation."
  }'
```

#### Test Malware Infection
```bash
curl -X POST http://localhost:5000/api/nlp/classify \
  -H "Content-Type: application/json" \
  -d '{
    "description": "After downloading a file from an unknown website, my computer is running very slow with lots of pop-ups appearing frequently. Antivirus detected unusual background processes."
  }'
```

#### Test DDoS Attack
```bash
curl -X POST http://localhost:5000/api/nlp/classify \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Our company website became inaccessible for several hours. The hosting provider informed us that the server was overwhelmed by an extremely high number of requests from multiple IP addresses."
  }'
```

#### Test Unknown/Vague Description
```bash
curl -X POST http://localhost:5000/api/nlp/classify \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Something happened to my computer"
  }'
```

### 4. Test Batch Analysis
```bash
curl -X POST http://localhost:5000/api/nlp/analyze-multiple \
  -H "Content-Type: application/json" \
  -d '{
    "descriptions": [
      "My files are encrypted with ransom demand",
      "I received a fake bank email asking for password",
      "Unauthorized charges on my credit card"
    ]
  }'
```

### 5. Pretty Print JSON Response
```bash
# Using jq (install if needed: brew install jq / apt-get install jq)
curl http://localhost:5000/api/nlp/status | jq .

# Or using Python
curl http://localhost:5000/api/nlp/status | python -m json.tool

# Or using Node.js
curl http://localhost:5000/api/nlp/status | node -e "const data = ''; process.stdin.on('data', c => data += c); process.stdin.on('end', () => console.log(JSON.stringify(JSON.parse(data), null, 2)));"
```

---

## Development & Debugging

### Check for Errors
```bash
# In src directory
npx eslint server/models/AttackTypeClassifier.js server/routes/nlp.js

# Or simply verify no syntax errors
node -c server/models/AttackTypeClassifier.js
node -c server/routes/nlp.js
```

### View Server Logs (Look for these patterns)
```
[Classifier] Loaded XXX incidents from incidents.json
[Classifier] ✅ ML Model trained on XXX total incidents
[NLP] Classifier ready: true
[NLP] ML Model prediction: { type: '...', confidence: XX, tokens: XX }
[NLP] ✅ Attack classified: ... (ml_model)
```

### Monitor Classification Methods
```bash
# Watch for method field in responses
curl -s http://localhost:5000/api/nlp/classify ... | jq '.method'
# Expected values: ml_model, keyword_matching, hybrid_agreement, vagueness_check
```

---

## Production Deployment

### Before Deploying
```bash
cd server
node test-classifier.cjs
# Should show: ✓ Overall Accuracy: 100% (7/7 correct)
```

### Verify in Production
```bash
# Check classifier is ready
curl https://production-url.com/api/nlp/status

# Expected response
{
  "classifierReady": true,
  "modelDetails": {
    "isTrained": true,
    "vocabularySize": 2847,
    ...
  }
}
```

---

## Performance Testing

### Measure Response Time
```bash
# Single request timing
time curl -X POST http://localhost:5000/api/nlp/classify \
  -H "Content-Type: application/json" \
  -d '{"description": "Phishing email..."}'

# Expected: < 100ms total
```

### Batch Performance
```bash
# Test with 10 descriptions
time curl -X POST http://localhost:5000/api/nlp/analyze-multiple \
  -H "Content-Type: application/json" \
  -d '{
    "descriptions": [
      "Description 1",
      "Description 2",
      ...
      "Description 10"
    ]
  }'

# Expected: < 50ms per description
```

---

## Debugging Commands

### Check Model Status
```bash
curl http://localhost:5000/api/nlp/status | jq '.modelDetails'
```

### Compare Methods
```bash
# Create test script to see how different methods affect confidence
curl -s http://localhost:5000/api/nlp/classify \
  -d '{"description":"..."}' \
  | jq '{type: .attack_type, confidence: .confidence, method: .method, keywords: .keywords_found}'
```

### Log Classification Flow
```bash
# Edit nlp.js to add debug logging, then run
NODE_DEBUG=* node server/index.js
```

---

## Windows PowerShell Commands

### Test on Windows
```powershell
# Test status
Invoke-WebRequest -Uri "http://localhost:5000/api/nlp/status" | Select-Object -ExpandProperty Content | ConvertFrom-Json

# Test classification
$body = @{
    description = "I received a phishing email asking for my password"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5000/api/nlp/classify" `
  -Method Post `
  -Headers @{"Content-Type"="application/json"} `
  -Body $body | Select-Object -ExpandProperty Content | ConvertFrom-Json
```

### Run Test Suite
```powershell
cd server
node test-classifier.cjs
```

---

## Useful jq Filters

### Extract Specific Fields
```bash
# Get attack type and confidence only
curl -s http://localhost:5000/api/nlp/classify ... | jq '{type: .attack_type, confidence: .confidence}'

# Get all methods used
curl -s http://localhost:5000/api/nlp/analyze-multiple ... | jq '.[] | .method'

# Get accuracy per attack type (from test)
curl -s ... | jq 'group_by(.attack_type) | map({type: .[0].attack_type, count: length})'
```

---

## Docker Commands (If Containerized)

```bash
# Build
docker build -t cyber-sentinel-server .

# Run
docker run -p 5000:5000 -e MONGODB_URI=... cyber-sentinel-server

# Check logs
docker logs -f container_id | grep "\[NLP\]\|\[Classifier\]"

# Test
docker exec container_id curl http://localhost:5000/api/nlp/status
```

---

## Continuous Testing

### Set up Automated Checks
```bash
# Run test suite every 5 minutes
watch -n 300 'cd server && node test-classifier.cjs'

# Or use cron
*/5 * * * * cd /path/to/server && node test-classifier.cjs >> test.log 2>&1
```

### Monitor in Production
```bash
# Check status periodically
while true; do 
  curl -s http://localhost:5000/api/nlp/status | jq '.classifierReady'
  sleep 60
done
```

---

## Troubleshooting Commands

### Check if Port is in Use
```bash
# Linux/Mac
lsof -i :5000

# Windows
netstat -ano | findstr :5000

# Kill process
kill -9 <PID>
```

### Check Node Version
```bash
node --version
# Expected: v14+
```

### Check Dependencies
```bash
npm ls
npm ls --depth=0
```

### Clear and Reinstall
```bash
rm -rf node_modules package-lock.json
npm install
npm start
```

---

## Quick Reference Table

| Command | Purpose | Time |
|---------|---------|------|
| `node test-classifier.cjs` | Full test suite | 5-10s |
| `curl /status` | Check model ready | <10ms |
| `curl /classify` | Single classification | <1ms |
| `curl /analyze-multiple` | Batch of 10 | <50ms |
| `npm start` | Start server | 2-3s |

---

## File Locations

```
server/
├── models/
│   └── AttackTypeClassifier.js          ← ML Classifier
├── routes/
│   └── nlp.js                           ← Enhanced routes
├── data/
│   └── incidents.json                   ← Training data
├── test-classifier.cjs                  ← Test suite
└── index.js                             ← Server

root/
├── cyber_incidents.json                 ← Additional training data
├── ML_CLASSIFIER_GUIDE.md              ← Full guide
├── ML_CLASSIFIER_QUICKSTART.md         ← Quick start
├── ARCHITECTURE_DIAGRAM.md              ← Architecture
└── IMPLEMENTATION_SUMMARY.md            ← This implementation
```

---

## Key Endpoints Summary

| Endpoint | Method | Purpose | New? |
|----------|--------|---------|------|
| `/api/nlp/classify` | POST | Single classification | No* |
| `/api/nlp/analyze-multiple` | POST | Batch classification | No* |
| `/api/nlp/status` | GET | Check model info | Yes ✅ |

*Modified to include "method" field in response

---

## Next Steps

1. **Test:** `node test-classifier.cjs`
2. **Check:** `curl http://localhost:5000/api/nlp/status`  
3. **Verify:** Test classifications with sample data
4. **Deploy:** Push to production
5. **Monitor:** Check `/status` endpoint regularly

---

Enjoy! 🚀
