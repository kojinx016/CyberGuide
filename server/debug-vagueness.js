// Copy the checkVagueness logic from nlp.js to test it
const checkVagueness = (lowerDesc, words) => {
  // Improved vagueness detection - more lenient for real incidents
  
  // Check 1: Minimum word count
  // Most vague descriptions have very few words
  if (words.length < 3) {
    return {
      is_vague: true,
      quality_score: (words.length / 6) * 30,
      reason: 'Description too short (less than 3 words)'
    };
  }

  // Check 2: High proportion of pronouns and generic words
  const genericWords = [
    'something', 'someone', 'some', 'thing', 'stuff', 'is', 'was', 'what',
    'help', 'bad', 'wrong', 'problem', 'issue', 'weird', 'strange', 'unknown',
    'a', 'an', 'the', 'my', 'this', 'that', 'it', 'they', 'them'
  ];

  let genericCount = 0;
  words.forEach(w => {
    if (genericWords.includes(w)) genericCount++;
  });

  const genericRatio = genericCount / words.length;
  if (genericRatio > 0.7) {
    return {
      is_vague: true,
      quality_score: 35,
      reason: 'Description too generic (70%+ generic/pronoun words)'
    };
  }

  // Check 3: Content/cyber keywords
  const cyberKeywords = [
    'phishing', 'ransomware', 'malware', 'virus', 'encrypted', 'locked',
    'attack', 'hack', 'breach', 'fraud', 'scam', 'identity', 'theft',
    'harassment', 'ddos', 'sql', 'password', 'credentials', 'email',
    'link', 'click', 'bank', 'account', 'payment', 'money', 'transfer',
    'unauthorized', 'suspicious', 'compromised', 'stolen', 'blackmail',
    'threatening', 'database', 'injection', 'transaction', 'charge',
    'downloaded', 'pop', 'antivirus', 'message', 'asking', 'ransom'
  ];

  let cyberKeywordCount = 0;
  words.forEach(w => {
    // Check if word contains cyber keywords
    for (const ck of cyberKeywords) {
      if (w.includes(ck)) {
        cyberKeywordCount++;
        break; // Only count once per word
      }
    }
  });

  // Calculate quality score
  let baseQuality = 40 + (words.length / 2) * 5;
  let keywordBonus = cyberKeywordCount * 8;
  let qualityScore = Math.min(100, baseQuality + keywordBonus);

  // If we have strong cyber keywords, it's not vague
  if (cyberKeywordCount >= 2) {
    return {
      is_vague: false,
      quality_score: qualityScore,
      cyber_keywords_found: cyberKeywordCount
    };
  }

  // Check 4: Content word percentage (not generic or pronouns)
  const contentWords = words.filter(w => !genericWords.includes(w));
  const contentWordRatio = contentWords.length / words.length;

  if (contentWordRatio < 0.3 || contentWords.length < 2) {
    return {
      is_vague: true,
      quality_score: qualityScore,
      reason: 'Insufficient content words (less than 30% or fewer than 2)'
    };
  }

  return {
    is_vague: false,
    quality_score: qualityScore,
    content_words: contentWords.length,
    generic_words: genericCount,
    cyber_keywords: cyberKeywordCount
  };
};

// Test it
const test4 = 'My computer is completely locked with a message asking me to pay ransom';
const lowerDesc = test4.toLowerCase();
const words = lowerDesc.split(/\s+/);

console.log('Description:', test4);
console.log('Words:', words);
console.log('Word count:', words.length);
console.log('');
const result = checkVagueness(lowerDesc, words);
console.log('Vagueness check result:');
console.log(JSON.stringify(result, null, 2));
