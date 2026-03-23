const test4 = 'My computer is completely locked with a message asking me to pay ransom';
const lowerDesc = test4.toLowerCase();

console.log('=== DEBUG TEST 4 ===');
console.log('Description:', lowerDesc);
console.log('');

// Test keywords
const ransomKeywords = ['ransomware', 'encrypted', 'encrypt', 'ransom', 'decrypt', 'locked',
  'files locked', 'data locked', 'system locked', 'computer locked', 'device locked',
  'pay', 'payment', 'bitcoin', 'cryptocurrency', 'ransom note', 'ransom demand'];

let keywordMatches = [];
ransomKeywords.forEach(kw => {
  if (lowerDesc.includes(kw)) {
    keywordMatches.push(kw);
  }
});

console.log('Keywords found:', keywordMatches);
console.log('Keyword score:', keywordMatches.length, '/', ransomKeywords.length, '=', (keywordMatches.length / ransomKeywords.length * 100).toFixed(1) + '%');
console.log('');

// Test patterns  
console.log('=== PATTERN TESTS ===');
const patterns = [
  [/files?.*(encrypted|locked|inaccessible|unavailable)/i, 'files?...encrypted/locked'],
  [/(encrypted|locked).*files?/i, 'encrypted/locked...files?'],
  [/ransom\s+(note|demand|message)/i, 'ransom (note/demand/message)'],
  [/cannot\s+(access|open|read)\s+\w+\s+files?/i, 'cannot access/open files?'],
  [/(pay|payment)\s+(ransom|bitcoin|cryptocurrency|money)/i, 'pay/payment...ransom/bitcoin'],
  [/all.*files.*\.(.*)\s+(encrypted|locked)/i, 'all...files....encrypted/locked'],
  [/extension.*changed|file.*extension/i, 'extension...changed or file...extension'],
  [/computer.*locked.*message/i, 'computer...locked...message'],
  [/message.*demand.*ransom|ransom.*demand.*message/i, 'message...demand...ransom or ransom...demand...message'],
];

let totalMatches = 0;
patterns.forEach((p, i) => {
  const matched = p[0].test(lowerDesc);
  if (matched) {
    totalMatches++;
    console.log('✅ Pattern', i + 1 + ':', '[' + p[1] + ']');
  } else {
    console.log('❌ Pattern', i + 1 + ':', '[' + p[1] + ']');
  }
});

console.log('');
console.log('Pattern matches:', totalMatches, '/ 9');
console.log('Pattern boost:', totalMatches > 0 ? Math.min(0.5, totalMatches * 0.2) : 0);
console.log('Keyword score:', keywordMatches.length / ransomKeywords.length);
console.log('Base score (keyword score × 0.9):', (keywordMatches.length / ransomKeywords.length) * 0.9);
console.log('Final score (max of base and boost):', Math.max((keywordMatches.length / ransomKeywords.length) * 0.9, (totalMatches > 0 ? Math.min(0.5, totalMatches * 0.2) : 0)));
