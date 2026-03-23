const http = require('http');

const testIncident = {
  name: 'Test User',
  phone_number: '1234567890',
  incident_date: new Date().toISOString(),
  amount_involved: 0,
  description: 'Test incident submission',
  crime_type: 'Phishing',
  risk_level: 'Medium',
  risk_score: 50,
  evidence_status: 'incomplete'
};

const postData = JSON.stringify(testIncident);

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/incidents',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

console.log('Testing incident submission...\n');
console.log('Request:', JSON.stringify(testIncident, null, 2), '\n');

const req = http.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    try {
      const result = JSON.parse(data);
      console.log('✅ SUCCESS! Response:');
      console.log(JSON.stringify(result, null, 2));
      console.log('\nIncident ID:', result.incident_id);
    } catch (e) {
      console.log('Response (raw):', data);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ ERROR:', error.message);
  process.exit(1);
});

req.write(postData);
req.end();
