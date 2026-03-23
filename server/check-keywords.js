const description = 'My computer is completely locked with a message asking me to pay ransom';
const lowerDesc = description.toLowerCase();

console.log('Description:', description);
console.log('Lowercased:', lowerDesc);
console.log('');

const ransomKeywords = [
  'ransomware', 'encrypted', 'encrypt', 'ransom', 'decrypt', 'locked',
  'files locked', 'data locked', 'system locked', 'computer locked', 'device locked',
  'pay', 'payment', 'bitcoin', 'cryptocurrency', 'ransom note', 'ransom demand', 'demand money',
  'cannot access', 'cannot open', 'access denied', 'file extension', 'unusual extension',
  'wannacry', 'petya', 'cryptolocker', 'cryptwall', 'ext changed', 'files unavailable',
  'restore', 'recover', 'recovery'
];

console.log('Testing each keyword...');
ransomKeywords.forEach((kw, i) => {
  const found = lowerDesc.includes(kw);
  if (found) {
    console.log(`✅ ${i}: "${kw}" - FOUND`);
  }
});

console.log('');
console.log('Keywords that should match:');
console.log('- "ransom":', lowerDesc.includes('ransom'));
console.log('- "locked":', lowerDesc.includes('locked'));
console.log('- "pay":', lowerDesc.includes('pay'));
