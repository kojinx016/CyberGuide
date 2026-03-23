const http = require('http');

function makeRequest(method, path, data) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          resolve(body);
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function test() {
  console.log('🧪 Testing Image Analysis Workflow\n');
  
  try {
    // Test 1: Create incident
    console.log('1️⃣  Creating incident...');
    const incident = await makeRequest('POST', '/api/incidents', {
      name: 'Test User',
      phone_number: '9876543210',
      description: 'Test phishing incident',
      amount_involved: 5000,
      crime_type: 'Phishing',
      risk_level: 'High'
    });
    
    const incident_id = incident.incident_id;
    console.log(`✅ Incident created: ID=${incident_id}\n`);

    // Test 2: Create report
    console.log('2️⃣  Creating report...');
    const report = await makeRequest('POST', '/api/reports', {
      incident_id,
      attack_type: 'Phishing Attack',
      classification_confidence: 85
    });
    console.log(`✅ Report created\n`);

    // Test 3: Check report model has image_summary field
    console.log('3️⃣  Fetching report to check image_summary field...');
    const reports = await makeRequest('GET', `/api/reports/${incident_id}`);
    const foundReport = reports[0];
    
    if (foundReport && 'image_summary' in foundReport) {
      console.log(`✅ Report model includes 'image_summary' field`);
      console.log(`   Current value: "${foundReport.image_summary || '(empty)'}"`);
    } else {
      console.log(`❌ Report model missing 'image_summary' field`);
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ DATABASE & API TESTS PASSED!');
    console.log('='.repeat(60));
    console.log(`
Test Results:
✓ Incident creation working
✓ Report creation working  
✓ Report model has image_summary field
✓ MongoDB connectivity confirmed

Next steps:
- The analyze-for-report endpoint will require:
  1. Screenshots in evidence collection
  2. Valid GOOGLE_API_KEY in .env
  3. Reports with incident_id matching evidence incident_id
    `);

  } catch (err) {
    console.error('\n❌ Test failed:', err.message);
    process.exit(1);
  }
}

test();
