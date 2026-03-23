#!/usr/bin/env node
const http = require('http');

const testData = {
  name: 'Direct API Test',
  phone_number: '9999999988',
  description: 'Testing direct Atlas storage via API',
  incident_date: new Date().toISOString(),
  amount_involved: 5555,
  crime_type: 'Phishing Scam',
  risk_level: 'High',
  risk_score: 75,
  evidence_status: 'incomplete'
};

console.log('Creating incident via API...');
console.log('Data:', JSON.stringify(testData, null, 2));

const postOptions = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/incidents',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  }
};

const jsonString = JSON.stringify(testData);
postOptions.headers['Content-Length'] = Buffer.byteLength(jsonString);

const postReq = http.request(postOptions, (res) => {
  let responseData = '';
  console.log(`Status: ${res.statusCode}`);
  
  res.on('data', (chunk) => {
    responseData += chunk;
  });
  
  res.on('end', () => {
    console.log('Response:', responseData);
    
    // Now fetch all incidents
    console.log('\n---\nFetching all incidents...');
    const getOptions = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/incidents',
      method: 'GET'
    };
    
    const getReq = http.request(getOptions, (res) => {
      let incidents = '';
      res.on('data', (chunk) => {
        incidents += chunk;
      });
      
      res.on('end', () => {
        try {
          const data = JSON.parse(incidents);
          console.log(`Total incidents: ${data.length}`);
          if (data.length > 0) {
            console.log('\nLatest incidents:');
            data.slice(0, 3).forEach(inc => {
              console.log(`  ID: ${inc.incident_id}, Name: ${inc.name}, Phone: ${inc.phone_number}`);
            });
          }
        } catch (e) {
          console.log('Response:', incidents);
        }
        process.exit(0);
      });
    });
    
    getReq.on('error', (e) => {
      console.error('Error fetching:', e.message);
      process.exit(1);
    });
    
    getReq.end();
  });
});

postReq.on('error', (e) => {
  console.error('Error creating incident:', e.message);
  process.exit(1);
});

postReq.write(jsonString);
postReq.end();
