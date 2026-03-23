const RiskClassifier = require('./server/models/RiskClassifier');

console.log('🧪 Testing RiskClassifier with comprehensive attack types...\n');

// Test cases
const testCases = [
  {
    description: 'My computer got infected with ransomware, all files are encrypted and locked',
    attackType: 'Ransomware Attack',
    expected: 'Ransomware Attack'
  },
  {
    description: 'I received a phishing email asking me to verify my account credentials',
    attackType: 'Phishing Scam',
    expected: 'Phishing Scam'
  },
  {
    description: 'SQL injection attack compromised our database with malicious queries',
    attackType: 'SQL Injection',
    expected: 'SQL Injection'
  },
  {
    description: 'APT attack detected with persistent command and control communication',
    attackType: 'Advanced Persistent Threat (APT)',
    expected: 'Advanced Persistent Threat (APT)'
  },
  {
    description: 'DDoS attack is flooding our servers with traffic and causing denial of service',
    attackType: 'DDoS Attack',
    expected: 'DDoS Attack'
  },
  {
    description: 'Malware infection spreading through the network with suspicious backdoor access',
    attackType: 'Malware Infection',
    expected: 'Malware Infection'
  },
  {
    description: 'Zero-day vulnerability being exploited by attackers',
    attackType: 'Zero-Day Exploit',
    expected: 'Zero-Day Exploit'
  },
  {
    description: 'Business email compromise with fraudulent wire transfer requests',
    attackType: 'Business Email Compromise (BEC)',
    expected: 'Business Email Compromise (BEC)'
  }
];

console.log('Testing Attack Type Classification:\n');
console.log('━'.repeat(80));

testCases.forEach((testCase, index) => {
  const result = RiskClassifier.classifyAttackType(testCase.description, testCase.attackType);
  
  const status = result.attackType === testCase.expected ? '✅' : '❌';
  console.log(`\n${status} Test ${index + 1}: ${testCase.attackType}`);
  console.log(`   Description: "${testCase.description.substring(0, 50)}..."`);
  console.log(`   Detected: ${result.attackType} (${result.confidence}% confidence)`);
  console.log(`   Keyword Match: ${result.keywordMatchConfidence}%`);
});

console.log('\n' + '━'.repeat(80));
console.log('\n🧪 Testing Risk Score Calculation:\n');
console.log('━'.repeat(80));

const riskTestCases = [
  {
    attackType: 'Ransomware Attack',
    amount: 5000000,
    hasEvidence: true,
    evidence: 'All files encrypted with .locked extension, ransom note displayed',
    confidence: 95
  },
  {
    attackType: 'SQL Injection',
    amount: 2500000,
    hasEvidence: true,
    evidence: 'Database accessed through SQL injection vulnerability, unauthorized data extraction detected',
    confidence: 90
  },
  {
    attackType: 'Phishing Scam',
    amount: 50000,
    hasEvidence: true,
    evidence: 'Received email impersonating bank asking to click link and verify credentials',
    confidence: 80
  }
];

riskTestCases.forEach((testCase, index) => {
  const result = RiskClassifier.calculateRiskScore({
    attackType: testCase.attackType,
    amountInvolved: testCase.amount,
    evidencePresent: testCase.hasEvidence,
    evidenceSummary: testCase.evidence,
    classificationConfidence: testCase.confidence
  });

  console.log(`\n📊 Risk Assessment ${index + 1}: ${testCase.attackType}`);
  console.log(`   Risk Score: ${result.riskScore}/100`);
  console.log(`   Risk Level: ${result.riskLevel}`);
  console.log(`   Attack Type: ${result.attackType}`);
  console.log(`   Classification Confidence: ${result.classificationConfidence}%`);
  console.log(`   Keyword Match Bonus: ${result.keywordMatchBonus}%`);
  console.log(`   Factors:`);
  console.log(`     - Attack Severity: ${result.factors.attackSeverity}`);
  console.log(`     - Amount Impact: ${result.factors.amountImpact}`);
  console.log(`     - Evidence Quality: ${result.factors.evidenceQuality}`);
  console.log(`     - Base Score: ${result.factors.baseScore}`);
});

console.log('\n' + '━'.repeat(80));
console.log('\n🧪 Testing Recommendations Get:\n');
console.log('━'.repeat(80));

const recommendationTests = [
  { type: 'Ransomware Attack', score: 95 },
  { type: 'SQL Injection', score: 85 },
  { type: 'Advanced Persistent Threat (APT)', score: 90 },
  { type: 'Business Email Compromise (BEC)', score: 88 }
];

recommendationTests.forEach((test, index) => {
  const recommendations = RiskClassifier.getRecommendations(test.type, test.score);
  console.log(`\n💡 ${test.type} (Risk Score: ${test.score}):`);
  console.log(`   Immediate Actions:`);
  recommendations.slice(0, 3).forEach((rec, i) => {
    console.log(`     ${i + 1}. ${rec}`);
  });
  if (recommendations.length > 3) {
    console.log(`     ... and ${recommendations.length - 3} more recommendations`);
  }
});

console.log('\n' + '━'.repeat(80));
console.log('\n✅ All tests completed!\n');

// Count total attack types
const totalAttackTypes = Object.keys(RiskClassifier.ATTACK_TYPE_SEVERITY).length;
console.log(`📈 RiskClassifier Statistics:`);
console.log(`   Total Attack Types Supported: ${totalAttackTypes}`);
console.log(`   Total Keywords for Matching: ${Object.keys(RiskClassifier.ATTACK_KEYWORDS).length}`);
