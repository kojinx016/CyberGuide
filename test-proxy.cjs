const http = require('http');

const testData = {
  attack_type: 'Phishing Scam',
  risk_level: 'Medium',
  risk_score: 65,
  evidence_summary: 'test',
  amount_involved: 0,
  location: 'India',
  user_role: 'individual'
};

const postData = JSON.stringify(testData);

const options = {
  hostname: 'localhost',
  port: 5174,
  path: '/api/prevention/generate-recommendations',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

console.log('Testing proxy through Vite dev server (port 5174)...\n');

const req = http.request(options, (res) => {
  console.log(`Response Status: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    try {
      const parsed = JSON.parse(data);
      console.log('✅ Proxy working! Response received:');
      console.log(`  - Attack Type: ${parsed.attack_type}`);
      console.log(`  - Risk Level: ${parsed.risk_level}`);
      console.log(`  - Generated at: ${parsed.generated_at}`);
      console.log(`  - Has knowledge_base: ${!!parsed.knowledge_base}`);
      console.log(`  - Has ai_recommendations: ${!!parsed.ai_recommendations}`);
      console.log(`  - Has summary: ${!!parsed.summary}`);
    } catch (e) {
      console.error('Response was not JSON:', data.substring(0, 200));
    }
  });
});

req.on('error', (e) => {
  console.error(`❌ Error: ${e.message}`);
});

req.write(postData);
req.end();
