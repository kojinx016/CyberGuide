const http = require('http');

// Test cases covering various attack types
const testCases = [
  {
    name: 'Phishing - Email asking for password',
    desc: 'I received an email asking me to verify my bank account credentials by clicking a link. It looked like it was from my bank but the sender email was suspicious.',
    expected: 'Phishing Scam'
  },
  {
    name: 'Phishing - Fake login page',
    desc: 'Someone sent me a message with a link to confirm my Apple ID. When I clicked it, it asked for my password. I think it was a phishing attempt.',
    expected: 'Phishing Scam'
  },
  {
    name: 'Ransomware - Files encrypted',
    desc: 'All my files got encrypted with a .locked extension and there is a ransom note asking for bitcoin. I cannot open any of my documents.',
    expected: 'Ransomware Attack'
  },
  {
    name: 'Ransomware - System locked',
    desc: 'My computer is completely locked with a message asking me to pay ransom to recover my data. Files have changed extensions.',
    expected: 'Ransomware Attack'
  },
  {
    name: 'Fraud - Unauthorized transaction',
    desc: 'I discovered unauthorized charges on my credit card from someone I don\'t know. Someone fraudulently used my card to make purchases.',
    expected: 'Online Fraud'
  },
  {
    name: 'Fraud - Fake product',
    desc: 'I paid for an order online but never received it. The seller now refuses to refund me. I think it was a scam.',
    expected: 'Online Fraud'
  },
  {
    name: 'Identity Theft - Account opened',
    desc: 'I discovered someone opened a credit card in my name and took out loans. My identity was stolen.',
    expected: 'Identity Theft'
  },
  {
    name: 'Identity Theft - Document stolen',
    desc: 'My passport was stolen and I later found that someone used my identity documents to open bank accounts.',
    expected: 'Identity Theft'
  },
  {
    name: 'Malware - Suspicious download',
    desc: 'I accidentally downloaded a suspicious file and now my computer is slow with lots of pop-ups and redirects. I think I have a virus.',
    expected: 'Malware Infection'
  },
  {
    name: 'Malware - Infected system',
    desc: 'My antivirus detected malware on my computer. There are unknown programs running and it\'s compromised.',
    expected: 'Malware Infection'
  },
  {
    name: 'Harassment - Threatening messages',
    desc: 'I\'m receiving threatening messages from someone online. They are harassing me with abusive language and making threats.',
    expected: 'Cyber Harassment'
  },
  {
    name: 'Harassment - Blackmail',
    desc: 'Someone is blackmailing me. They say they have private information and demand money or they will expose it.',
    expected: 'Cyber Harassment'
  },
  {
    name: 'DDoS Attack - Website down',
    desc: 'My website suddenly went down and became unavailable. The server is crashing from overwhelming traffic.',
    expected: 'DDoS Attack'
  },
  {
    name: 'SQL Injection - Data breach',
    desc: 'Our database was compromised. Attackers used SQL injection to access sensitive customer data.',
    expected: 'SQL Injection'
  },
  {
    name: 'Generic - Short description',
    desc: 'something bad happened',
    expected: 'Unknown Attack'
  },
  {
    name: 'Generic - Very vague',
    desc: 'I have problem',
    expected: 'Unknown Attack'
  },
  {
    name: 'Phishing - Minimal keywords',
    desc: 'Email from bank link password',
    expected: 'Phishing Scam'
  },
  {
    name: 'Ransomware - Short but clear',
    desc: 'Files encrypted ransom bitcoin',
    expected: 'Ransomware Attack'
  }
];

let completed = 0;
let correct = 0;
let incorrect = 0;

console.log('\n🧪 NLP Attack Classification Tests\n');
console.log('=' .repeat(80));

testCases.forEach((test, idx) => {
  const postData = JSON.stringify({
    description: test.desc,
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

  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      try {
        const result = JSON.parse(data);
        const isCorrect = result.attack_type === test.expected;
        
        if (isCorrect) {
          correct++;
          console.log(`✅ Test ${idx + 1}: ${test.name}`);
        } else {
          incorrect++;
          console.log(`❌ Test ${idx + 1}: ${test.name}`);
        }
        
        console.log(`   Expected: ${test.expected}`);
        console.log(`   Got:      ${result.attack_type} (${result.classification_confidence}% confidence)`);
        
        if (result.keywords_found.length > 0) {
          console.log(`   Keywords: ${result.keywords_found.slice(0, 5).join(', ')}`);
        }
        console.log('');
      } catch (e) {
        console.error(`❌ Test ${idx + 1}: ${test.name} - Parse Error`);
        console.error('Response:', data.substring(0, 200));
        incorrect++;
      }
      
      completed++;
      if (completed === testCases.length) {
        console.log('=' .repeat(80));
        const accuracy = Math.round((correct / testCases.length) * 100);
        console.log(`\n📊 Results: ${correct}/${testCases.length} correct (${accuracy}% accuracy)`);
        console.log(`✅ Passed: ${correct}`);
        console.log(`❌ Failed: ${incorrect}\n`);
        
        if (accuracy >= 80) {
          console.log('🎉 NLP classifier performing well!\n');
        } else {
          console.log('⚠️ NLP classifier needs tuning. Check failed cases above.\n');
        }
      }
    });
  });

  req.on('error', (e) => {
    console.error(`❌ Test ${idx + 1}: ${test.name} - Request Error: ${e.message}`);
    completed++;
    if (completed === testCases.length) {
      console.log('\n🧪 Test run completed with errors\n');
    }
  });

  req.write(postData);
  req.end();
});
