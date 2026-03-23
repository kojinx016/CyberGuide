const http = require('http');

const testDescription = "Over the past month, I have received repeated abusive and threatening messages from anonymous accounts on social media. The person has also shared edited photos of me publicly to damage my reputation.";

const testData = JSON.stringify({ description: testDescription });

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/nlp/classify',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(testData)
  }
};

console.log('Testing Cyber Harassment Classification...\n');
console.log('Description:', testDescription);
console.log('\n--- Testing NLP Classification ---\n');

const req = http.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    try {
      const result = JSON.parse(data);
      console.log('✅ RESULT:');
      console.log('Attack Type:', result.attack_type);
      console.log('Confidence:', result.confidence + '%');
      console.log('Keywords Found:', result.keywords_found.length);
      console.log('Keywords:', result.keywords_found.join(', '));
      console.log('Patterns Matched:', result.pattern_matches || 0);
      console.log('Quality Score:', result.quality_score);
    } catch (e) {
      console.log('Raw Response:', data);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Error:', error.message);
});

req.write(testData);
req.end();
