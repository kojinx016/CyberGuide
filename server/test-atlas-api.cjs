const http = require('http');

function makeRequest(method, path, data) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {},
      timeout: 5000
    };

    if (data) {
      const body = JSON.stringify(data);
      options.headers['Content-Type'] = 'application/json';
      options.headers['Content-Length'] = Buffer.byteLength(body);
    }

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
    req.setTimeout(5000, () => {
      req.destroy();
      reject(new Error('Timeout'));
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function test() {
  try {
    console.log('1. Testing health...');
    const health = await makeRequest('GET', '/api/health');
    console.log('Health:', health);

    console.log('\n2. Creating test incident...');
    const testIncident = {
      name: 'Atlas Test User',
      phone_number: '1111111111',
      description: 'Test to verify Atlas storage',
      incident_date: new Date().toISOString(),
      amount_involved: 1000,
      crime_type: 'Phishing Scam',
      risk_level: 'High',
      risk_score: 80,
      evidence_status: 'incomplete'
    };

    const created = await makeRequest('POST', '/api/incidents', testIncident);
    console.log('Created:', JSON.stringify(created, null, 2));

    console.log('\n3. Fetching all incidents...');
    const allIncidents = await makeRequest('GET', '/api/incidents');
    if (Array.isArray(allIncidents)) {
      console.log('Total incidents:', allIncidents.length);
      if (allIncidents.length > 0) {
        console.log('Latest:', JSON.stringify(allIncidents[0], null, 2));
      }
    } else {
      console.log('Response:', allIncidents);
    }

    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

test();
