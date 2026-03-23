#!/usr/bin/env node

/**
 * Test Crime Type Fix
 * Verifies that:
 * 1. Incidents are saved with correct crime_type
 * 2. Risk assessment works without errors
 * 3. Fetched incidents display correct crime_type
 */

const http = require('http');

function makeRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('\n🧪 Testing Crime Type Fix\n');

  try {
    // Test 1: Create incident with Phishing classification
    console.log('Test 1️⃣  : Creating incident with Phishing classification...');
    const incidentSubmit = await makeRequest('POST', '/api/incidents', {
      name: 'Test User - Crime Type Fix',
      phone_number: '9999999999',
      incident_date: new Date().toISOString(),
      amount_involved: 5000,
      description: 'I received an email asking me to verify my bank account credentials by clicking a link. It looked legitimate but something felt wrong.',
      crime_type: 'Phishing Scam',
      risk_score: 7,
      evidence_status: 'incomplete'
    });

    if (incidentSubmit.status !== 201) {
      console.error('❌ Test 1 FAILED: Expected 201, got', incidentSubmit.status);
      console.log('Response:', JSON.stringify(incidentSubmit.body, null, 2));
      return;
    }

    const incidentId = incidentSubmit.body.incident_id;
    console.log(`✅ Test 1 PASSED: Incident created with ID ${incidentId}`);
    console.log(`   Crime Type Saved: ${incidentSubmit.body.crime_type}`);

    // Test 2: Fetch incident and verify crime_type
    console.log('\nTest 2️⃣  : Fetching incident to verify crime_type...');
    const fetchIncidents = await makeRequest('GET', '/api/incidents');
    
    if (fetchIncidents.status !== 200) {
      console.error('❌ Test 2 FAILED: Could not fetch incidents');
      return;
    }

    const savedIncident = fetchIncidents.body.find(inc => inc.incident_id === incidentId);
    if (!savedIncident) {
      console.error('❌ Test 2 FAILED: Created incident not found in list');
      return;
    }

    if (savedIncident.crime_type !== 'Phishing Scam') {
      console.error(`❌ Test 2 FAILED: Expected crime_type "Phishing Scam", got "${savedIncident.crime_type}"`);
      return;
    }

    console.log('✅ Test 2 PASSED: Incident fetched correctly');
    console.log(`   Crime Type Retrieved: ${savedIncident.crime_type}`);

    // Test 3: Calculate risk assessment
    console.log('\nTest 3️⃣  : Calculating risk assessment...');
    const riskAssessment = await makeRequest('POST', '/api/risk-assessment', {
      incident_id: incidentId
    });

    if (riskAssessment.status !== 200) {
      console.error(`❌ Test 3 FAILED: Risk assessment failed with status ${riskAssessment.status}`);
      console.log('Response:', JSON.stringify(riskAssessment.body, null, 2));
      return;
    }

    console.log('✅ Test 3 PASSED: Risk assessment calculated');
    console.log(`   Crime Type in Assessment: ${riskAssessment.body.crime_type}`);
    console.log(`   Risk Level: ${riskAssessment.body.final_risk_level}`);
    console.log(`   Risk Score: ${riskAssessment.body.final_risk_score}/100`);

    // Test 4: Verify risk assessment data
    console.log('\nTest 4️⃣  : Verifying risk assessment data...');
    if (!riskAssessment.body.final_risk_level) {
      console.error('❌ Test 4 FAILED: Missing final_risk_level in assessment');
      return;
    }

    if (typeof riskAssessment.body.final_risk_score !== 'number') {
      console.error('❌ Test 4 FAILED: Missing or invalid final_risk_score');
      return;
    }

    console.log('✅ Test 4 PASSED: Risk assessment data is valid');

    console.log('\n✅✅✅ ALL TESTS PASSED ✅✅✅\n');
    console.log('Summary:');
    console.log(`  ✓ Incident saved with correct crime_type: ${savedIncident.crime_type}`);
    console.log(`  ✓ Risk assessment calculated without errors`);
    console.log(`  ✓ Risk level: ${riskAssessment.body.final_risk_level}`);
    console.log(`  ✓ Risk score: ${riskAssessment.body.final_risk_score}/100\n`);

  } catch (err) {
    console.error('\n❌ Test Error:', err.message);
    console.error(err);
  }
  
  process.exit(0);
}

runTests();
