const http = require('http');

// Test the prevention API endpoint
const testData = {
  attack_type: 'Phishing Scam',
  risk_level: 'Medium',
  risk_score: 65,
  evidence_summary: 'Received suspicious email asking to verify bank credentials',
  amount_involved: 0,
  location: 'India',
  user_role: 'individual'
};

const postData = JSON.stringify(testData);

console.log('\n🧪 Testing Prevention API Endpoint...\n');
console.log('📤 Request Body:');
console.log(JSON.stringify(testData, null, 2));

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/prevention/generate-recommendations',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

const req = http.request(options, (res) => {
  console.log(`\n📥 Response Status: ${res.statusCode}`);
  console.log('Response Headers:', res.headers);
  console.log('\n📝 Response Body:');

  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    try {
      const parsed = JSON.parse(data);
      console.log(JSON.stringify(parsed, null, 2));
      
      if (parsed.knowledge_base) {
        console.log('\n✅ Knowledge base retrieved successfully');
      }
      if (parsed.ai_recommendations) {
        console.log('✅ AI recommendations generated successfully');
      }
      if (parsed.summary) {
        console.log('✅ Summary created successfully');
      }
    } catch (e) {
      console.log('Raw response:');
      console.log(data);
    }
  });
});

req.on('error', (e) => {
  console.error(`\n❌ Error: ${e.message}`);
  console.error('Make sure the server is running on port 5000');
});

req.write(postData);
req.end();
