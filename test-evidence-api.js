const http = require('http');

const payload = JSON.stringify({
  incident_id: 99,
  screenshots: ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="],
  transaction_id: "TXN123",
  suspicious_phone_number: "+1234567890",
  suspicious_url: "http://example.com"
});

console.log('Testing evidence API...');
console.log('Payload:', JSON.stringify(JSON.parse(payload), null, 2));

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/evidence',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': payload.length
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('\n✅ Response Status:', res.statusCode);
    console.log('Response Body:', data);
  });
});

req.on('error', (e) => {
  console.error('❌ Error:', e.message);
});

req.write(payload);
req.end();
