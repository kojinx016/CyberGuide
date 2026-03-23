const http = require('http');

// Simulate a complete test flow
const testScenarios = [
  {
    name: 'Phishing Scam', 
    data: {
      attack_type: 'Phishing Scam',
      risk_level: 'Medium',
      risk_score: 65,
      evidence_summary: 'Received suspicious email asking to verify bank credentials',
      amount_involved: 0,
      location: 'India',
      user_role: 'individual'
    }
  },
  {
    name: 'Ransomware Attack',
    data: {
      attack_type: 'Ransomware Attack',
      risk_level: 'High',
      risk_score: 85,
      evidence_summary: 'Files encrypted and ransom note detected',
      amount_involved: 50000,
      location: 'India',
      user_role: 'individual'
    }
  },
  {
    name: 'Identity Theft',
    data: {
      attack_type: 'Identity Theft',
      risk_level: 'High',
      risk_score: 78,
      evidence_summary: 'Unauthorized accounts opened in my name',
      amount_involved: 25000,
      location: 'India',
      user_role: 'individual'
    }
  }
];

let completed = 0;

testScenarios.forEach((scenario) => {
  const postData = JSON.stringify(scenario.data);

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
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      try {
        const parsed = JSON.parse(data);
        console.log(`\n✅ [${scenario.name}] Status: ${res.statusCode}`);
        console.log(`   ├─ Attack Type: ${parsed.attack_type}`);
        console.log(`   ├─ Risk Level: ${parsed.risk_level}`);
        console.log(`   ├─ Risk Score: ${parsed.risk_score}`);
        console.log(`   ├─ Priority Actions: ${parsed.summary?.immediate_priority?.length || 0} items`);
        console.log(`   ├─ Timeline Steps: ${Object.keys(parsed.ai_recommendations?.personalized_steps || {}).length} timeframes`);
        console.log(`   └─ Generated at: ${parsed.generated_at}`);
      } catch (e) {
        console.error(`❌ [${scenario.name}] Failed to parse response`);
      }
      
      completed++;
      if (completed === testScenarios.length) {
        console.log('\n✨ All tests completed!');
      }
    });
  });

  req.on('error', (e) => {
    console.error(`❌ [${scenario.name}] Error: ${e.message}`);
    completed++;
  });

  req.write(postData);
  req.end();
});
