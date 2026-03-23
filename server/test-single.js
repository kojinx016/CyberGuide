const http = require('http');

const description = 'My computer is completely locked with a message asking me to pay ransom';
const postData = JSON.stringify({
  description: description,
  crime_type: 'Other'
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/nlp/classify',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

console.log('Testing:', description);
console.log('');

const req = http.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    const result = JSON.parse(data);
    console.log('Response:', JSON.stringify(result, null, 2));
  });
});

req.on('error', (e) => {
  console.error(`Problem with request: ${e.message}`);
});

req.write(postData);
req.end();
