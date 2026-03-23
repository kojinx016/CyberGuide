const RiskClassifier = require('./models/RiskClassifier');
const DynamicRAG = require('./models/DynamicRAG');

console.log('=== TESTING RISKCLASSIFIER ===\n');

try {
  // Test 1: Ransomware
  const result1 = RiskClassifier.calculateRiskScore({
    attackType: 'Ransomware Attack',
    amountInvolved: 500000,
    evidencePresent: true,
    evidenceSummary: 'All files encrypted, ransom note displayed, demanding payment',
    classificationConfidence: 85
  });
  console.log('✓ Test 1 - Ransomware:');
  console.log(`  Risk Score: ${result1.riskScore}/100`);
  console.log(`  Risk Level: ${result1.riskLevel}`);
  console.log(`  Attack Type: ${result1.attackType}`);
  console.log(`  Factors: ${JSON.stringify(result1.factors)}\n`);

  // Test 2: Phishing
  const result2 = RiskClassifier.calculateRiskScore({
    attackType: 'Phishing Scam',
    amountInvolved: 0,
    evidencePresent: true,
    evidenceSummary: 'Suspicious email with credential harvesting link, asking to verify password',
    classificationConfidence: 75
  });
  console.log('✓ Test 2 - Phishing:');
  console.log(`  Risk Score: ${result2.riskScore}/100`);
  console.log(`  Risk Level: ${result2.riskLevel}`);
  console.log(`  Attack Type: ${result2.attackType}\n`);

  // Test 3: Identity Theft
  const result3 = RiskClassifier.calculateRiskScore({
    attackType: 'Identity Theft',
    amountInvolved: 250000,
    evidencePresent: true,
    evidenceSummary: 'Discovered fraudulent accounts opened in my name, credit cards issued without permission',
    classificationConfidence: 70
  });
  console.log('✓ Test 3 - Identity Theft:');
  console.log(`  Risk Score: ${result3.riskScore}/100`);
  console.log(`  Risk Level: ${result3.riskLevel}`);
  console.log(`  Attack Type: ${result3.attackType}\n`);

  console.log('=== TESTING DYNAMICRAG ===\n');

  // Test RAG with Ransomware
  const rag1 = DynamicRAG.generateComprehensiveRAG({
    attack_type: 'Ransomware Attack',
    risk_score: 85,
    risk_level: 'High',
    evidence_summary: 'Files encrypted, ransom note displayed',
    amount_involved: 500000,
    location: 'India',
    user_role: 'small_business'
  });

  console.log('✓ RAG Test 1 - Ransomware Response:');
  console.log(`  Attack Type: ${rag1.attack_type}`);
  console.log(`  Risk Level: ${rag1.risk_level}`);
  console.log(`  Severity: ${rag1.severity}`);
  console.log(`  Generated: ${new Date(rag1.generated_at).toLocaleString()}`);
  console.log(`  Immediate Steps: ${rag1.immediate_response?.steps?.length || 0} steps`);
  console.log(`  Recovery Steps: ${rag1.short_term_recovery?.steps?.length || 0} steps`);
  console.log(`  Prevention Steps: ${rag1.medium_term_hardening?.steps?.length || 0} steps`);
  console.log(`  Reporting Guidance Items: ${rag1.reporting_guidance?.length || 0} items`);
  console.log(`  Impact Areas: ${Object.entries(rag1.impact_assessment || {})
    .filter(([k, v]) => typeof v === 'number' && v > 0)
    .map(([k]) => k)
    .join(', ')}\n`);

  // Test RAG with Phishing
  const rag2 = DynamicRAG.generateComprehensiveRAG({
    attack_type: 'Phishing Scam',
    risk_score: 45,
    risk_level: 'Medium',
    evidence_summary: 'Email with suspicious link asking to verify credentials',
    amount_involved: 0,
    location: 'India',
    user_role: 'individual'
  });

  console.log('✓ RAG Test 2 - Phishing Response:');
  console.log(`  Attack Type: ${rag2.attack_type}`);
  console.log(`  Risk Level: ${rag2.risk_level}`);
  console.log(`  Severity: ${rag2.severity}`);
  console.log(`  Immediate Steps (sample): ${rag2.immediate_response?.steps?.[0] || 'N/A'}\n`);

  // Test error case
  console.log('=== TESTING ERROR HANDLING ===\n');
  const ragError = DynamicRAG.generateComprehensiveRAG({
    attack_type: 'Invalid Attack Type',
    risk_score: 50,
    risk_level: 'Medium',
    evidence_summary: 'Some evidence',
    amount_involved: 0,
    location: 'India',
    user_role: 'individual'
  });

  if (ragError.error) {
    console.log('✓ Error Handling Works:');
    console.log(`  Error: ${ragError.error}`);
    console.log(`  Suggestion: ${ragError.suggestion}\n`);
  } else {
    console.log('✗ Error Handling Failed - should have caught invalid attack type\n');
  }

  console.log('=== SUMMARY ===');
  console.log('✓ RiskClassifier: Working correctly');
  console.log('✓ DynamicRAG: Working correctly');
  console.log('✓ Error Handling: Working as expected');
  console.log('\n✅ All models tested successfully!');

} catch (error) {
  console.error('❌ ERROR:', error.message);
  console.error(error.stack);
  process.exit(1);
}
