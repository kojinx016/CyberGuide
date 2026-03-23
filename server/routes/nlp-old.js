const express = require('express');
const router = express.Router();

// Simple NLP-based attack classification
// This uses pattern matching and keyword analysis for attack detection

const ATTACK_PATTERNS = {
  'Phishing Scam': {
    keywords: [
      // Direct phishing terms
      'email', 'phishing', 'suspicious email', 'fake link', 'impersonate', 'impersonat',
      // Action indicators
      'click', 'link', 'button', 'url', 'website', 'verify', 'confirm', 'validate',
      // Credential/account terms
      'password', 'credentials', 'account', 'login', 'username', 'signin', 'sign in',
      // Urgency/pressure tactics
      'urgent', 'immediate', 'action required', 'confirm identity', 'verify account',
      // Common phishing targets
      'bank', 'paypal', 'amazon', 'apple', 'google', 'microsoft', 'facebook', 'twitter',
      // Suspicious communication
      'unexpected email', 'unusual email', 'strange email', 'weird link', 'suspicious link'
    ],
    patterns: [
      /asked\s+(me\s+)?to\s+(click|enter|provide)\s+(\w+\s+)?(password|credentials|info)/i,
      /received.*email.*asking\s+(to\s+)?(verify|confirm|click)/i,
      /link\s+in\s+(email|message|text|sms)/i,
      /(email|message)\s+from\s+(fake|unknown|suspicious|fraudulent)/i,
      /verify\s+(my\s+)?(account|identity|credentials)/i,
    ],
    confidence: 0.85
  },
  'Ransomware Attack': {
    keywords: [
      // Direct ransomware terms
      'ransomware', 'encrypted', 'encrypt', 'ransom', 'decrypt', 'locked',
      // System state indicators
      'files locked', 'data locked', 'system locked', 'computer locked', 'device locked',
      // Ransom/payment indicators
      'pay', 'payment', 'bitcoin', 'cryptocurrency', 'ransom note', 'ransom demand', 'demand money',
      // Recovery indicators
      'cannot access', 'cannot open', 'access denied', 'file extension', 'unusual extension',
      // Attack variations
      'wannacry', 'petya', 'cryptolocker', 'cryptwall', 'ext changed', 'files unavailable'
    ],
    patterns: [
      /files?.*(encrypted|locked|inaccessible)/i,
      /(encrypted|locked).*files?/i,
      /ransom\s+(note|demand|demand|message)/i,
      /cannot\s+(access|open|read)\s+\w+\s+files?/i,
      /(pay|payment)\s+(ransom|bitcoin|cryptocurrency|money)/i,
      /all.*files.*\.(.*)\s+(encrypted|locked)/i,
    ],
    confidence: 0.9
  },
  'Online Fraud': {
    keywords: [
      // Fraud indicators
      'fraud', 'scam', 'fraudulent', 'fake', 'bogus',
      // Financial terms
      'money', 'transfer', 'payment', 'lose', 'lost', 'stolen', 'unauthorized',
      // Transaction terms
      'transaction', 'charge', 'charge on card', 'credit card', 'debit card',
      // Action indicators
      'tricked', 'deceived', 'fooled', 'cheated', 'conned',
      // Claim/item related
      'refund', 'order', 'delivery', 'fake product', 'didn\'t receive', 'not received'
    ],
    patterns: [
      /fraudulent\s+(transaction|charge|payment)/i,
      /(money|payment).*transferred\s+(to|from)/i,
      /lost\s+\w+\s+due\s+to\s+(fraud|scam|fake)/i,
      /(tricked|deceived|fooled)\s+(into|to)\s+(send|transfer|pay)/i,
      /didn't\s+receive\s+(order|package|item)/i,
    ],
    confidence: 0.8
  },
  'Identity Theft': {
    keywords: [
      // Identity theft terms
      'identity', 'identity theft', 'stolen identity', 'impersonation', 'impersonat',
      // Personal documents
      'passport', 'ssn', 'social security', 'drivers license', 'documents',
      // Personal information
      'personal info', 'personal information', 'pii', 'birth date', 'address',
      // Fraudulent accounts
      'fake account', 'account opened', 'accounts in my name', 'credit card in my name',
      // Discovery indicators
      'discovered', 'found out', 'realized', 'noticed', 'someone using my name'
    ],
    patterns: [
      /(stolen|fake|fraudulent)\s+(identity|account|documents?)/i,
      /accounts.*opened\s+in\s+(my\s+)?name/i,
      /someone.*using\s+(my\s+)?(name|identity|social security|ssn)/i,
      /(passport|drivers?.?license|birth|ssn).*stolen/i,
      /personal\s+(information|documents|identity)\s+(stolen|compromised|used)/i,
    ],
    confidence: 0.85
  },
  'Cyber Harassment': {
    keywords: [
      // Harassment terms
      'harass', 'harassment', 'threaten', 'threat', 'abuse', 'abusive', 'bully', 'bullying',
      // Extortion/blackmail
      'blackmail', 'extortion', 'blackmailing', 'demanding money',
      // Offensive content
      'offensive', 'hate', 'hateful', 'sexual harassment', 'sexual abuse', 'stalking',
      // Communication platforms
      'social media', 'facebook', 'instagram', 'twitter', 'tiktok', 'snapchat', 'reddit',
      // Threat types
      'death threat', 'revenge porn', 'doxxing'
    ],
    patterns: [
      /receiving.*(?:threatening|abusive|offensive|harassing)\s+messages?/i,
      /(blackmail|extortion|demanding)\s+money/i,
      /threatening\s+(to|my)\s+/i,
      /(?:posted|shared|leaked).*(?:intimate|private|revenge)/i,
    ],
    confidence: 0.8
  },
  'Malware Infection': {
    keywords: [
      // Malware types
      'malware', 'virus', 'trojan', 'spyware', 'adware', 'worm', 'bot', 'botnet',
      // System indicators
      'infected', 'compromised', 'suspicious download', 'strange software',
      // Behavior indicators
      'slow', 'crashing', 'popups', 'pop-ups', 'ads', 'redirecting', 'redirect',
      // Prevention/detection
      'antivirus', 'suspicious file', 'unknown program', 'unwanted software'
    ],
    patterns: [
      /(?:virus|malware|trojan|spyware|adware)\s+(?:detected|found|infected)/i,
      /(?:computer|system|device)\s+(?:infected|compromised|has.*virus)/i,
      /downloaded.*(?:suspicious|unknown|malicious)\s+file/i,
      /(?:sudden|unusual)\s+(?:popup|ads?|redirect|slowdown)/i,
    ],
    confidence: 0.85
  },
  'SQL Injection': {
    keywords: [
      // Technical terms
      'database', 'sql', 'sql injection', 'query', 'injection', 'vulnerable',
      // Data breach terms
      'data breach', 'data leak', 'exposed data', 'database access',
      // Technical indicators
      'unauthorized access', 'compromised database', 'leaked data'
    ],
    patterns: [
      /sql\s+injection|database\s+(?:hacked|compromised|breached)/i,
      /data\s+(?:breach|leak|exposed)\s+(?:from|in)\s+database/i,
    ],
    confidence: 0.9
  },
  'DDoS Attack': {
    keywords: [
      // DDoS terms
      'ddos', 'distributed denial', 'denial of service', 'dos',
      // Service indicators
      'website down', 'server down', 'service unavailable', 'unavailable',
      // Traffic indicators
      'traffic spike', 'overwhelming traffic', 'crashed'
    ],
    patterns: [
      /(?:website|server|service|application)\s+(?:is )?down|unavailable|crashed/i,
      /(?:ddos|distributed denial|denial of service)\s+attack/i,
    ],
    confidence: 0.9
  }
};

const classifyAttack = (description) => {
  const lowerDesc = description.toLowerCase();
  const words = lowerDesc.split(/\s+/);
  
  // Check if description is too vague or irrelevant
  const vaguenessCheck = checkVagueness(lowerDesc, words);
  
  let bestMatch = {
    attack_type: 'Unknown Attack',
    confidence: 0,
    keywords_found: [],
    is_vague: false,
    quality_score: vaguenessCheck.quality_score
  };

  // If description is too vague, return immediately with guidance
  if (vaguenessCheck.is_vague) {
    return {
      attack_type: 'Unknown Attack',
      confidence: 0,
      keywords_found: [],
      match_percentage: 0,
      is_vague: true,
      quality_score: vaguenessCheck.quality_score,
      reason: vaguenessCheck.reason
    };
  }

  // Check each attack pattern
  for (const [attackType, pattern] of Object.entries(ATTACK_PATTERNS)) {
    let matchCount = 0;
    const matchedKeywords = [];
    let patternMatches = 0;

    // Count keyword matches
    for (const keyword of pattern.keywords) {
      if (lowerDesc.includes(keyword)) {
        matchCount++;
        matchedKeywords.push(keyword);
      }
    }

    // Check contextual patterns (these are more reliable indicators)
    if (pattern.patterns) {
      for (const regex of pattern.patterns) {
        if (regex.test(lowerDesc)) {
          patternMatches++;
          // Pattern matches give additional weight
        }
      }
    }

    // Calculate match percentage with pattern boost
    const keywordScore = matchCount / pattern.keywords.length;
    const patternBoost = patternMatches > 0 ? Math.min(0.3, patternMatches * 0.15) : 0;
    const confidence = (keywordScore * pattern.confidence) + patternBoost;

    // Update best match if this is better
    if (confidence > bestMatch.confidence) {
      bestMatch = {
        attack_type: attackType,
        confidence: Math.round(confidence * 100),
        keywords_found: matchedKeywords,
        match_percentage: Math.round(keywordScore * 100),
        is_vague: false,
        quality_score: vaguenessCheck.quality_score,
        pattern_matches: patternMatches
      };
    }
  }

  // Lowered threshold from 25% to 15% for better detection
  // This catches more legitimate attack descriptions that don't have redundant keywords
  if (bestMatch.confidence < 15) {
    return {
      attack_type: 'Unknown Attack',
      confidence: bestMatch.confidence,
      keywords_found: [],
      match_percentage: 0,
      is_vague: false,
      quality_score: vaguenessCheck.quality_score,
      reason: 'Description does not clearly match known attack patterns. Please provide more specific details about the incident (e.g., "I received a suspicious email asking for my password").',
      suggestion: 'Try describing: What happened? How did you discover it? What was affected? What actions did attackers/scammers ask you to take?'
    };
  }

  return bestMatch;
};

const checkVagueness = (lowerDesc, words) => {
  // Improved vagueness detection - more lenient to catch real incidents
  
  // Check 1: Minimum word count (lowered from 5 to 3)
  if (words.length < 3) {
    return {
      is_vague: true,
      quality_score: 10,
      reason: 'Description is too short. Please provide more details about what happened.'
    };
  }

  // Check 2: Check for actual content (not just common words)
  const commonWords = ['the', 'a', 'is', 'are', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'this', 'that', 'have', 'has', 'i', 'me', 'my', 'you', 'your', 'we', 'they', 'it', 'be', 'been', 'was', 'were'];
  const contentWords = words.filter(w => w.length > 2 && !commonWords.includes(w));
  
  // Lowered from 3 to 2 content words
  if (contentWords.length < 2) {
    return {
      is_vague: true,
      quality_score: 20,
      reason: 'Description lacks specific details. Please describe: What happened? How did you discover it? What was affected?'
    };
  }

  // Check 3: Check for random characters or gibberish
  const specialCharRatio = (lowerDesc.match(/[^a-z0-9\s]/g) || []).length / lowerDesc.length;
  if (specialCharRatio > 0.4) {
    return {
      is_vague: true,
      quality_score: 15,
      reason: 'Description appears to contain random characters. Please enter a clear description.'
    };
  }

  // Check 4: Enhanced cyber-related keywords detection
  const cyberKeywords = [
    // Attack indicators
    'email', 'account', 'password', 'money', 'link', 'click', 'download', 'file', 'data', 'system', 'website',
    'call', 'phone', 'sms', 'message', 'fraud', 'scam', 'virus', 'malware', 'suspicious', 'unknown', 'attack',
    'breach', 'hacked', 'unauthorized', 'infected', 'locked', 'ransom', 'encrypt', 'stolen', 'fake', 'verify',
    // Additional indicators
    'confirm', 'urgent', 'immediate', 'transfer', 'payment', 'transaction', 'login', 'credentials', 'identity',
    'document', 'threat', 'blackmail', 'extortion', 'threat', 'abuse', 'harass', 'spam', 'bot', 'ddos'
  ];
  const cyberMatch = cyberKeywords.filter(kw => lowerDesc.includes(kw)).length;
  
  // Calculate quality score with improved weighting
  let qualityScore = 40; // Lowered base score to be more lenient
  qualityScore += Math.min(30, contentWords.length * 5); // Bonus for content words
  qualityScore += Math.min(30, cyberMatch * 8); // Bonus for cyber keywords
  
  // Check for descriptive phrases
  if (/(?:received|got|found|discovered|noticed|realized|saw|happened|occurred|started)/i.test(lowerDesc)) {
    qualityScore += 10;
  }
  
  return {
    is_vague: false,
    quality_score: Math.min(100, qualityScore),
    reason: null
  };
};

// POST /api/nlp/classify - Classify attack from description
router.post('/classify', async (req, res, next) => {
  try {
    const { description, crime_type } = req.body;

    if (!description || typeof description !== 'string') {
      return res.status(400).json({ error: 'Description is required and must be a string' });
    }

    if (description.trim().length < 10) {
      return res.status(400).json({ 
        error: 'Description is too short',
        message: 'Please provide at least 10 characters describing the incident.'
      });
    }

    console.log('Classifying attack description...');
    console.log('Description:', description.substring(0, 100) + '...');

    // Classify the attack
    const classification = classifyAttack(description);
    
    console.log('Classification result:', {
      attack_type: classification.attack_type,
      confidence: classification.confidence,
      keywords_found: classification.keywords_found.length,
      is_vague: classification.is_vague
    });
    
    // Check if attack is unknown or vague
    if (classification.attack_type === 'Unknown Attack' || classification.is_vague) {
      const result = {
        attack_type: 'Unknown Attack',
        classification_confidence: 0,
        keywords_found: [],
        match_percentage: 0,
        is_unknown: true,
        quality_score: classification.quality_score,
        reason: classification.reason || 'Unable to determine attack type from description. Please provide more specific details.',
        suggestion: classification.suggestion || 'Examples: "Received email asking for password", "My files are encrypted and locked", "Unauthorized charges on my credit card"',
        guidance: generateGuidance(),
        note: 'Please try again with more specific details. Mention: What happened? How did you discover it? What actions were involved?'
      };

      console.log('Unknown or vague attack detected:', {
        quality_score: result.quality_score,
        reason: result.reason
      });
      return res.json(result);
    }
    
    const result = {
      attack_type: classification.attack_type,
      classification_confidence: classification.confidence,
      keywords_found: classification.keywords_found,
      match_percentage: classification.match_percentage,
      quality_score: classification.quality_score,
      is_unknown: false,
      pattern_matches: classification.pattern_matches || 0,
      note: 'Classification based on keywords and patterns. Additional factors (evidence, amount, location) will refine risk assessment.'
    };

    console.log('✅ Attack classified successfully:', {
      type: result.attack_type,
      confidence: result.classification_confidence,
      keywords: result.keywords_found.length
    });
    res.json(result);

  } catch (err) {
    console.error('Error classifying attack:', err.message);
    next(err);
  }
});

// POST /api/nlp/analyze-multiple - Analyze multiple descriptions
router.post('/analyze-multiple', async (req, res, next) => {
  try {
    const { descriptions } = req.body;

    if (!Array.isArray(descriptions)) {
      return res.status(400).json({ error: 'Descriptions must be an array' });
    }

    const results = descriptions.map(desc => ({
      description: desc,
      ...classifyAttack(desc)
    }));

    console.log(`Analyzed ${results.length} descriptions`);
    res.json(results);

  } catch (err) {
    console.error('Error analyzing descriptions:', err.message);
    next(err);
  }
});

const generateRecommendation = (attackType) => {
  const recommendations = {
    'Phishing Scam': 'Do not click any suspicious links. Report the email to the authorities. Change your passwords immediately.',
    'Ransomware Attack': 'Disconnect infected device from network. Do not pay ransom. Contact law enforcement immediately.',
    'Online Fraud': 'Contact your bank/payment provider immediately. File a complaint with local authorities. Freeze your accounts if needed.',
    'Identity Theft': 'Place a fraud alert with credit bureaus. Monitor your credit reports. Report to local law enforcement.',
    'Cyber Harassment': 'Document all communications. Report to the platform. Contact law enforcement if threats escalate.',
    'Malware Infection': 'Run antivirus scan. Update all software. Change all passwords from a clean device.',
    'SQL Injection': 'Check database integrity. Change database credentials. Review access logs. Consider professional security audit.',
    'DDoS Attack': 'Contact your hosting provider. Implement DDoS protection. Report to authorities.',
    'Unknown Attack': 'Please provide more details about the incident to help us classify it correctly.',
    'Other': 'Contact appropriate authorities and seek professional help if needed.'
  };

  return recommendations[attackType] || recommendations['Other'];
};

const generateGuidance = () => {
  return [
    '1. What happened? Describe the incident in detail (e.g., "I received a suspicious email asking for password")',
    '2. When did it happen? Provide approximate date and time',
    '3. What was affected? (e.g., account, money, computer, personal information)',
    '4. How did you discover it? (e.g., unusual account activity, system slowdown, message from someone)',
    '5. Did you take any action? (e.g., clicked a link, downloaded a file, responded to a message)'
  ];
};

module.exports = router;
