const http = require('http');

const riskData = JSON.stringify({ incident_id: 11 });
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

console.log('Testing Risk Assessment Response...\n');

const riskReq = http.request(riskOptions, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Raw Response:');
    console.log(JSON.stringify(JSON.parse(data), null, 2));
  });
});

riskReq.on('error', e => console.error('Error:', e.message));
riskReq.write(riskData);
riskReq.end();
