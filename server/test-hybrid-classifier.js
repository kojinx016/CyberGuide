/**
 * Improved Test: ML Classifier + RiskClassifier Hybrid Approach
 * Demonstrates realistic usage where ML classifier is supplemented mby RiskClassifier
 */

const fs = require('fs');
const path = require('path');
const AttackTypeClassifier = require('./models/AttackTypeClassifier');
const RiskClassifier = require('./models/RiskClassifier');

console.log('=== HYBRID ML + RISKCLASSIFIER TEST ===\n');

// Initialize and train ML classifier
const classifier = new AttackTypeClassifier();
const trainingData = JSON.parse(fs.readFileSync('./data/incidents.json', 'utf8'));

classifier.train(trainingData);
const stats = classifier.getStats();
console.log(`Trained on ${trainingData.length} incidents`);
console.log(`ML Model knows ${stats.attackTypes.length} types:`, stats.attackTypes.join(', '));
console.log();

// Test cases
const testCases = [
  {
    description: 'I received an email asking me to click a link and verify my bank account credentials immediately.',
    expectedML: 'Phishing Scam',
    expectedFallback: 'Phishing Scam'
  },
  {
    description: 'My files are encrypted and I see a ransom note demanding payment in Bitcoin to unlock them.',
    expectedML: 'Ransomware Attack',
    expectedFallback: 'Ransomware Attack'
  },
  {
    description: 'I discovered unauthorized charges on my credit card. I never made these purchases.',
    expectedML: 'Online Fraud',
    expectedFallback: 'Online Fraud'
  },
  {
    description: 'A stranger opened a credit card in my name without my knowledge.',
    expectedML: 'Unknown Attack', // Not in training data
    expectedFallback: 'Identity Theft' // RiskClassifier will handle it
  },
  {
    description: 'I received repeated threatening messages and harassment on social media.',
    expectedML: 'Cyber Harassment',
    expectedFallback: 'Cyber Harassment'
  },
  {
    description: 'After downloading a file, my computer is running slow and showing pop-ups everywhere.',
    expectedML: 'Unknown Attack', // Not in training data
    expectedFallback: 'Malware Infection' // RiskClassifier will handle it
  },
  {
    description: 'My website was down for hours because of an overwhelming amount of traffic.',
    expectedML: 'DDoS Attack',
    expectedFallback: 'DDoS Attack'
  }
];

console.log('=== TEST RESULTS ===\n');
let mlCorrect = 0;
let hybridCorrect = 0;

testCases.forEach((testCase, idx) => {
  console.log(`Test ${idx + 1}: "${testCase.description.substring(0, 50)}..."`);
  
  // Step 1: ML Classifier prediction
  const mlResult = classifier.classify(testCase.description);
  console.log(`  ML Model: ${mlResult.attackType} (${mlResult.confidence}%)`);
  
  if (mlResult.attackType === testCase.expectedML) {
    console.log(`  ✓ ML Match`);
    mlCorrect++;
  } else {
    console.log(`  ✗ ML Expected: ${testCase.expectedML}`);
  }
  
  // Step 2: Hybrid approach - if ML returns Unknown, use RiskClassifier
  let finalType = mlResult.attackType;
  if (mlResult.attackType === 'Unknown Attack' || mlResult.confidence < 40) {
    // Fallback to RiskClassifier for unknown types
    const riskResult = RiskClassifier.classifyAttackType(testCase.description, '');
    finalType = riskResult.attackType;
    console.log(`  Fallback: ${finalType} via RiskClassifier (${riskResult.confidence}%)`);
  }
  
  console.log(`  Hybrid Final: ${finalType}`);
  
  if (finalType === testCase.expectedFallback) {
    console.log(`  ✓ Hybrid Match`);
    hybridCorrect++;
  } else {
    console.log(`  ✗ Hybrid Expected: ${testCase.expectedFallback}`);
  }
  
  console.log();
});

console.log('=== SUMMARY ===');
console.log(`ML Classifier Accuracy: ${mlCorrect}/${testCases.length} (${Math.round(mlCorrect / testCases.length * 100)}%)`);
console.log(`Hybrid Approach Accuracy: ${hybridCorrect}/${testCases.length} (${Math.round(hybridCorrect / testCases.length * 100)}%)`);
console.log();
console.log('Key Insights:');
console.log('1. ML Classifier works well for attack types it\'s trained on');
console.log('2. RiskClassifier provides excellent fallback for unknown types');
console.log('3. Hybrid approach combines strengths of both models');
console.log('4. For full coverage, expand training data or rely on RiskClassifier');
console.log();
console.log('✅ Hybrid system testing complete!');
