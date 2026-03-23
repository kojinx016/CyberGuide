const http = require('http');

// Get all incidents to find the latest one
const getOptions = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/incidents',
  method: 'GET',
  headers: {
    'Content-Type': 'application/json'
  }
};

console.log('Fetching incidents to find the latest one...\n');

const getReq = http.request(getOptions, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const incidents = JSON.parse(data);
      console.log('Total incidents:', incidents.length);
      if (incidents.length > 0) {
        const latest = incidents[incidents.length - 1];
        console.log('\nLatest Incident:');
        console.log('ID:', latest.incident_id);
        console.log('Name:', latest.name);
        console.log('Crime Type:', latest.crime_type);
        console.log('Description:', latest.description.substring(0, 100) + '...');
        
        // Now test risk assessment with this ID
        testRiskAssessment(latest.incident_id);
      }
    } catch (e) {
      console.log('Error:', e.message);
    }
  });
});

getReq.on('error', e => console.error('Error:', e.message));
getReq.end();

function testRiskAssessment(incidentId) {
  console.log('\n\nTesting Risk Assessment for Incident', incidentId, '...\n');
  
  const riskData = JSON.stringify({ incident_id: incidentId });
  const riskOptions = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/risk-assessment',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(riskData)
    }
  };

  const riskReq = http.request(riskOptions, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      try {
        const result = JSON.parse(data);
        console.log('Risk Assessment Response:');
        console.log(JSON.stringify(result, null, 2));
      } catch (e) {
        console.log('Response (raw):', data);
      }
    });
  });

  riskReq.on('error', e => console.error('Error:', e.message));
  riskReq.write(riskData);
  riskReq.end();
}
