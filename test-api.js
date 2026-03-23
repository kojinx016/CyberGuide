#!/usr/bin/env node
const http = require('http');

// Test 1: Check API health
console.log('Testing API health...');
const req = http.get('http://localhost:5000/api/health', (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    console.log('✅ API HEALTH:', data);
    
    // Test 2: Create a test incident
    console.log('\nTesting incident creation...');
    const payload = JSON.stringify({
      name: 'Test from Node',
      phone_number: '9999999999',
      description: 'Test incident creation',
      incident_date: new Date().toISOString(),
      amount_involved: 1000,
      crime_type: 'Phishing Scam',
      risk_level: 'High',
      risk_score: 85,
      evidence_status: 'incomplete'
    });

    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/incidents',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };

    const createReq = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const incident = JSON.parse(data);
          console.log('✅ INCIDENT CREATED:', JSON.stringify(incident, null, 2));
        } catch (e) {
          console.log('Response:', data);
        }
      });
    });

    createReq.on('error', (e) => {
      console.error('❌ CREATE ERROR:', e.message);
    });

    createReq.write(payload);
    createReq.end();
  });
});

req.on('error', (e) => {
  console.error('❌ HEALTH CHECK ERROR:', e.message);
  process.exit(1);
});

req.setTimeout(5000, () => {
  console.error('❌ TIMEOUT: API not responding');
  process.exit(1);
});
