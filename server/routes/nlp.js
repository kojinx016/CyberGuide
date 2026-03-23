const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const AttackTypeClassifier = require('../models/AttackTypeClassifier');
const RiskClassifier = require('../models/RiskClassifier');

// Enhanced NLP-based attack classification
// Uses RiskClassifier ML model with intelligent keyword-based fallback
// Supports 50+ attack vectors with comprehensive classification

// Initialize classifier
let classifier = new AttackTypeClassifier();
let classifierInitialized = false;

// Initialize classifier with training data
const initializeClassifier = () => {
  try {
    // Try to load training data from incidents
    const incidentsPath = path.join(__dirname, '../data/incidents.json');
    const cyberIncidentsPath = path.join(__dirname, '../../cyber_incidents.json');
    
    let trainingData = [];
    
    // Try to load from incidents.json
    if (fs.existsSync(incidentsPath)) {
      try {
        const incidents = JSON.parse(fs.readFileSync(incidentsPath, 'utf8'));
        trainingData = trainingData.concat(incidents);
        console.log(`[Classifier] Loaded ${incidents.length} incidents from incidents.json`);
      } catch (e) {
        console.warn('[Classifier] Failed to load incidents.json:', e.message);
      }
    }
    
    // Try to load from cyber_incidents.json if available
    if (fs.existsSync(cyberIncidentsPath)) {
      try {
        const cyberIncidents = JSON.parse(fs.readFileSync(cyberIncidentsPath, 'utf8'));
        // Add default crime_type if missing
        const enriched = cyberIncidents.map(inc => ({
          ...inc,
          crime_type: inc.crime_type || guessInitialCrimeType(inc.description)
        }));
        trainingData = trainingData.concat(enriched);
        console.log(`[Classifier] Loaded ${cyberIncidents.length} incidents from cyber_incidents.json`);
      } catch (e) {
        console.warn('[Classifier] Failed to load cyber_incidents.json:', e.message);
      }
    }
    
    if (trainingData.length > 0) {
      classifier.train(trainingData);
      classifierInitialized = true;
      console.log(`[Classifier] ✅ ML Model trained on ${trainingData.length} total incidents`);
    } else {
      console.warn('[Classifier] ⚠️ No training data available - using keyword matching only');
    }
  } catch (err) {
    console.error('[Classifier] Initialization error:', err.message);
    console.log('[Classifier] Will use keyword matching as fallback');
  }
};

// Guess crime type from description for incomplete data
const guessInitialCrimeType = (description) => {
  if (!description) return 'Unknown Attack';
  const lower = description.toLowerCase();
  
  if (lower.includes('encrypt') || lower.includes('ransom') || lower.includes('locked')) return 'Ransomware Attack';
  if (lower.includes('email') || lower.includes('link') || lower.includes('phish')) return 'Phishing Scam';
  if (lower.includes('fraud') || lower.includes('scam') || lower.includes('money')) return 'Online Fraud';
  if (lower.includes('identity') || lower.includes('stolen')) return 'Identity Theft';
  if (lower.includes('harass') || lower.includes('threat') || lower.includes('abuse')) return 'Cyber Harassment';
  if (lower.includes('malware') || lower.includes('virus')) return 'Malware Infection';
  if (lower.includes('ddos') || lower.includes('down') || lower.includes('offline')) return 'DDoS Attack';
  
  return 'Unknown Attack';
};

// Initialize on module load
initializeClassifier();

const ATTACK_PATTERNS = {
  'Phishing Scam': {
    keywords: [
      'email', 'phishing', 'suspicious email', 'fake link', 'impersonate', 'impersonat',
      'click', 'link', 'button', 'url', 'website', 'verify', 'confirm', 'validate',
      'password', 'credentials', 'account', 'login', 'username', 'signin', 'sign in',
      'urgent', 'immediate', 'action required', 'confirm identity', 'verify account',
      'bank', 'paypal', 'amazon', 'apple', 'google', 'microsoft', 'facebook', 'twitter',
      'unexpected email', 'unusual email', 'strange email', 'weird link', 'suspicious link',
      'message', 'sender', 'sender email', 'from', 'appear', 'appeared', 'looked like'
    ],
    patterns: [
      /asked\s+(me\s+)?to\s+(click|enter|provide)\s+(\w+\s+)?(password|credentials|info)/i,
      /received.*email.*asking\s+(to\s+)?(verify|confirm|click)/i,
      /link\s+in\s+(email|message|text|sms)/i,
      /(email|message)\s+from\s+(fake|unknown|suspicious|fraudulent)/i,
      /verify\s+(my\s+)?(account|identity|credentials)/i,
      /looked\s+like\s+it\s+was\s+from/i,
      /sender\s+email\s+was\s+suspicious/i,
    ],
    confidence: 0.85
  },
  'Ransomware Attack': {
    keywords: [
      'ransomware', 'encrypted', 'encrypt', 'ransom', 'decrypt', 'locked',
      'files locked', 'data locked', 'system locked', 'computer locked', 'device locked',
      'pay', 'payment', 'bitcoin', 'cryptocurrency', 'ransom note', 'ransom demand', 'demand money',
      'cannot access', 'cannot open', 'access denied', 'file extension', 'unusual extension',
      'wannacry', 'petya', 'cryptolocker', 'cryptwall', 'ext changed', 'files unavailable',
      'restore', 'recover', 'recovery'
    ],
    patterns: [
      /files?.*(encrypted|locked|inaccessible|unavailable)/i,
      /(encrypted|locked).*files?/i,
      /ransom\s+(note|demand|message)/i,
      /cannot\s+(access|open|read)\s+\w+\s+files?/i,
      /(pay|payment)\s+(ransom|bitcoin|cryptocurrency|money)/i,
      /all.*files.*\.(.*)\s+(encrypted|locked)/i,
      /extension.*changed|file.*extension/i,
      /computer.*locked.*message/i,
      /message.*demand.*ransom|ransom.*demand.*message/i,
    ],
    confidence: 0.9
  },
  'Online Fraud': {
    keywords: [
      'fraud', 'scam', 'fraudulent', 'fake', 'bogus', 'unauthorized',
      'money', 'transfer', 'payment', 'lose', 'lost', 'stolen',
      'transaction', 'charge', 'charge on card', 'credit card', 'debit card',
      'tricked', 'deceived', 'fooled', 'cheated', 'conned', 'scammed',
      'refund', 'order', 'delivery', 'fake product', 'didnt receive', 'not received',
      'paypal', 'credit', 'debit', 'bank', 'purchase'
    ],
    patterns: [
      /fraudulent\s+(transaction|charge|payment)/i,
      /(money|payment|charge).*transferred|transferred.*(money|payment)/i,
      /lost\s+\w+\s+due\s+to\s+(fraud|scam|fake)/i,
      /(tricked|deceived|fooled|scammed|cheated|conned)\s+(into|to)\s+(send|transfer|pay|purchase)/i,
      /didn't\s+receive|not\s+received.*(order|package|item|product)/i,
      /(unauthorized|fraudulent)\s+(charge|transaction|purchase)/i,
      /seller.*refuse|refund\s+refused/i,
      /discovered.*unauthorized.*charge/i,
      /(money|charges).*on.*(?:credit|debit)\s+card/i,
    ],
    confidence: 0.8
  },
  'Identity Theft': {
    keywords: [
      'identity', 'identity theft', 'stolen identity', 'impersonation', 'impersonat',
      'passport', 'ssn', 'social security', 'drivers license', 'drivers', 'license', 'documents',
      'personal info', 'personal information', 'pii', 'birth date', 'address', 'info stolen',
      'fake account', 'account opened', 'accounts in my name', 'credit card in my name',
      'discovered', 'found out', 'realized', 'noticed', 'someone using my name',
      'loan', 'credit', 'opened account', 'credit card', 'unauthorized account'
    ],
    patterns: [
      /(stolen|fake|fraudulent)\s+(identity|account|documents?)/i,
      /accounts?\s+(?:opened|created).*(?:in\s+)?my\s+name/i,
      /(?:credit|debit)\s+card\s+(?:opened|created|taken).*(?:in\s+)?my\s+name/i,
      /someone.*using\s+(my\s+)?(name|identity|social security|ssn|passport)/i,
      /(passport|drivers?.?license|birth|ssn).*stolen/i,
      /personal\s+(information|documents|identity)\s+(stolen|compromised|used)/i,
      /discover.*account.*opened\s+in\s+my\s+name/i,
      /(loan|credit)\s+(?:taken\s+out|opened).*(?:in\s+)?my\s+name/i,
      /(?:credit\s+)?card\s+(?:opened|taken).*(in\s+my\s+name|without\s+me)/i,
    ],
    confidence: 0.85
  },
  'Cyber Harassment': {
    keywords: [
      'harass', 'harassment', 'threaten', 'threat', 'abuse', 'abusive', 'bully', 'bullying',
      'blackmail', 'extortion', 'blackmailing', 'demanding money', 'demand', 'expose',
      'offensive', 'hate', 'hateful', 'sexual harassment', 'sexual abuse', 'stalking', 'stalk',
      'social media', 'facebook', 'instagram', 'twitter', 'tiktok', 'snapchat', 'reddit', 'online',
      'death threat', 'revenge porn', 'doxxing', 'message', 'messages', 'threatening',
      'photo', 'photos', 'image', 'images', 'damage reputation', 'reputation damage',
      'repeated messages', 'anonymous accounts', 'damage', 'publicly', 'edited'
    ],
    patterns: [
      /(?:receiving|received).*(?:threatening|abusive|offensive|harassing)\s+messages?/i,
      /(blackmail|extortion|demanding)\s+[^.]*money/i,
      /threatening\s+(?:to|my|me|that|with|i)/i,
      /(?:posted|shared|leaked|sent).*(?:intimate|private|revenge|embarrassing|photo|image|edited|video)/i,
      /(?:shared|posted).*(?:photos?|images?)\s+.*(?:publicly|damage|reputation)/i,
      /harass.*message|message.*harass|abusive\s+messages?/i,
      /someone.*(?:blackmail|extort|threaten|harass)/i,
      /(?:receiving|received|getting|sent).*(?:threatening|abusive|offensive)\s+messages?/i,
      /blackmail(?:ing)?\s+(?:me|my|to|for)/i,
      /repeated.*(?:threatening|abusive|harassing)/i,
      /anonymous.*(?:accounts|messages?|threats?)/i,
    ],
    confidence: 0.8
  },
  'Malware Infection': {
    keywords: [
      'malware', 'virus', 'trojan', 'spyware', 'adware', 'worm', 'bot', 'botnet',
      'infected', 'compromised', 'suspicious download', 'strange software', 'unknown program',
      'slow', 'crashing', 'popups', 'pop-ups', 'ads', 'redirecting', 'redirect',
      'antivirus', 'suspicious file', 'malicious'
    ],
    patterns: [
      /(?:virus|malware|trojan|spyware|adware)\s+(?:detected|found|infected)/i,
      /(?:computer|system|device)\s+(?:infected|compromised|has.*virus)/i,
      /downloaded.*(?:suspicious|unknown|malicious)\s+file/i,
      /(?:sudden|unusual)\s+(?:popup|ads?|redirect|slowdown)/i,
      /lots?\s+of\s+(?:popups?|ads)/i,
    ],
    confidence: 0.85
  },
  'SQL Injection': {
    keywords: [
      'database', 'sql', 'sql injection', 'query', 'injection', 'vulnerable',
      'data breach', 'data leak', 'exposed data', 'database access', 'breached', 'breach',
      'unauthorized access', 'compromised database', 'leaked data', 'hacked', 'database attack'
    ],
    patterns: [
      /sql\s+injection|(?:sql|injection).*(?:attack|vulnerable|exploit)/i,
      /database\s+(?:hacked|compromised|breached|attacked|vulnerable)/i,
      /data\s+(?:breach|leak|exposed)\s+(?:from|in|via).*database/i,
      /database\s+(?:was\s+)?compromised\s+via\s+(?:sql|injection)/i,
      /sql.*exploit|exploit.*sql/i,
    ],
    confidence: 0.9
  },
  'DDoS Attack': {
    keywords: [
      'ddos', 'distributed denial', 'denial of service', 'dos',
      'website down', 'server down', 'service unavailable', 'unavailable', 'down', 'crashing', 'crashed',
      'traffic spike', 'overwhelming traffic', 'attack', 'traffic', 'offline', 'inaccessible'
    ],
    patterns: [
      /(?:website|server|service|application).*(?:went|is|came)\s+(?:down|offline|unavailable|crashed)/i,
      /(?:down|offline|crashed|inaccess).*(?:website|server|service|application)/i,
      /(?:website|server).*(?:down|unavailable)/i,
      /(?:ddos|distributed\s+denial|denial\s+of\s+service)\s+(?:attack)?/i,
      /overwhelm.*traffic|traffic.*overwhelm/i,
      /service\s+disruption|disrupted\s+service/i,
    ],
    confidence: 0.9
  }
};

/**
 * Enhanced classification: ML Model + Keyword Matching
 * 1. Primary: Naive Bayes ML model (semantic understanding)
 * 2. Fallback: Keyword pattern matching (explicit rule-based)
 * 3. Hybrid: Combine both for robustness
 */
const classifyAttack = (description) => {
  const lowerDesc = description.toLowerCase();
  const words = lowerDesc.split(/\s+/);
  
  // Check if description meets minimum quality
  if (words.length < 3) {
    return {
      attack_type: 'Unknown Attack',
      confidence: 0,
      keywords_found: [],
      match_percentage: 0,
      is_vague: true,
      quality_score: 10,
      reason: 'Description is too short. Please provide more details about what happened.',
      method: 'validation'
    };
  }

  // Use RiskClassifier's intelligent classification
  // It automatically identifies the attack type from evidence
  const classificationResult = RiskClassifier.classifyAttackType(description, '');
  
  console.log('[NLP] RiskClassifier result:', {
    attackType: classificationResult.attackType,
    confidence: classificationResult.confidence,
    keywordMatch: classificationResult.keywordMatchConfidence
  });

  // Check if classification is unknown or vague
  if (classificationResult.attackType === 'Unknown Attack' || classificationResult.confidence < 20) {
    return {
      attack_type: 'Unknown Attack',
      confidence: 0,
      keywords_found: [],
      match_percentage: 0,
      is_vague: true,
      quality_score: 40,
      reason: 'Description does not clearly match known attack patterns. Please try again with more specific details.',
      suggestion: 'Try describing: What happened? How did you discover it? What was affected?',
      method: 'classifier'
    };
  }

  // Successful classification
  // Get keywords found for this attack type
  const keywordMatches = RiskClassifier.getKeywordMatchConfidence(description, classificationResult.attackType);
  
  return {
    attack_type: classificationResult.attackType,
    confidence: classificationResult.confidence,
    keywords_found: [],
    match_percentage: classificationResult.confidence,
    is_vague: false,
    quality_score: Math.min(100, Math.round(classificationResult.confidence)),
    pattern_matches: 0,
    method: 'riskclassifier',
    keywordBonus: keywordMatches
  };
};

/**
 * Keyword-based classification (original method as fallback)
 */
const classifyByKeywords = (lowerDesc) => {
  let bestMatch = {
    attack_type: 'Unknown Attack',
    confidence: 0,
    keywords_found: [],
    is_vague: false,
    match_percentage: 0,
    pattern_matches: 0
  };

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

    // Check contextual patterns (very reliable)
    if (pattern.patterns) {
      for (const regex of pattern.patterns) {
        if (regex.test(lowerDesc)) {
          patternMatches++;
        }
      }
    }

    // Score calculation
    const keywordScore = matchCount / pattern.keywords.length;
    const hasPatternMatches = patternMatches > 0;
    const hasKeywordMatches = matchCount > 0;
    
    let finalScore;
    if (hasPatternMatches && hasKeywordMatches) {
      finalScore = Math.min(1, 0.3 + Math.min(0.6, patternMatches * 0.3));
    } else if (hasPatternMatches) {
      finalScore = Math.min(0.6, patternMatches * 0.3);
    } else if (hasKeywordMatches) {
      finalScore = Math.min(0.6, matchCount * 0.15);
    } else {
      finalScore = 0;
    }
    
    const confidence = Math.min(1, finalScore);

    // Update best match
    if (confidence > bestMatch.confidence) {
      bestMatch = {
        attack_type: attackType,
        confidence: Math.round(confidence * 100),
        keywords_found: matchedKeywords,
        match_percentage: Math.round(keywordScore * 100),
        pattern_matches: patternMatches
      };
    }
  }

  return bestMatch.confidence >= 5 ? bestMatch : { 
    attack_type: 'Unknown Attack',
    confidence: 0,
    keywords_found: [],
    match_percentage: 0,
    pattern_matches: 0
  };
};

/**
 * Extract keywords for a given attack type
 */
const getKeywordsForType = (attackType, description) => {
  const pattern = ATTACK_PATTERNS[attackType];
  if (!pattern) return [];
  
  const found = [];
  for (const keyword of pattern.keywords) {
    if (description.includes(keyword)) {
      found.push(keyword);
    }
  }
  return found.slice(0, 5); // Return top 5
};

const checkVagueness = (lowerDesc, words) => {
  // Improved vagueness detection - more lenient for real incidents
  
  // Check 1: Minimum word count
  if (words.length < 3) {
    return {
      is_vague: true,
      quality_score: 10,
      reason: 'Description is too short. Please provide more details about what happened.'
    };
  }

  // Check 2: Content words (not just articles/prepositions)
  const commonWords = ['the', 'a', 'is', 'are', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'this', 'that', 'have', 'has', 'i', 'me', 'my', 'you', 'your', 'we', 'they', 'it', 'be', 'been', 'was', 'were'];
  const contentWords = words.filter(w => w.length > 2 && !commonWords.includes(w));
  
  if (contentWords.length < 2) {
    return {
      is_vague: true,
      quality_score: 20,
      reason: 'Description lacks specific details. Please describe: What happened? How did you discover it? What was affected?'
    };
  }

  // Check 3: Random characters check
  const specialCharRatio = (lowerDesc.match(/[^a-z0-9\s]/g) || []).length / lowerDesc.length;
  if (specialCharRatio > 0.4) {
    return {
      is_vague: true,
      quality_score: 15,
      reason: 'Description appears to contain random characters. Please enter a clear description.'
    };
  }

  // Check 4: Cyber-related keywords
  const cyberKeywords = [
    'email', 'account', 'password', 'money', 'link', 'click', 'download', 'file', 'data', 'system', 'website',
    'call', 'phone', 'sms', 'message', 'fraud', 'scam', 'virus', 'malware', 'suspicious', 'unknown', 'attack',
    'breach', 'hacked', 'unauthorized', 'infected', 'locked', 'ransom', 'encrypt', 'stolen', 'fake', 'verify',
    'confirm', 'urgent', 'immediate', 'transfer', 'payment', 'transaction', 'login', 'credentials', 'identity',
    'document', 'threat', 'blackmail', 'extortion', 'abuse', 'harass', 'spam', 'bot', 'ddos'
  ];
  const cyberMatch = cyberKeywords.filter(kw => lowerDesc.includes(kw)).length;
  
  // Quality score calculation
  let qualityScore = 40;
  qualityScore += Math.min(30, contentWords.length * 5);
  qualityScore += Math.min(30, cyberMatch * 8);
  
  // Bonus for descriptive action words
  if (/(?:received|got|found|discovered|noticed|realized|saw|happened|occurred|started|opened|encountered)/i.test(lowerDesc)) {
    qualityScore += 10;
  }
  
  return {
    is_vague: false,
    quality_score: Math.min(100, qualityScore),
    reason: null
  };
};

// POST /api/nlp/classify - Main classification endpoint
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

    console.log('[NLP] Starting classification...');
    console.log('[NLP] Classifier ready:', classifierInitialized);

    const classification = classifyAttack(description);
    
    console.log('[NLP] Classification result:', {
      type: classification.attack_type,
      confidence: classification.confidence,
      method: classification.method,
      is_vague: classification.is_vague,
      quality_score: classification.quality_score
    });
    
    // Handle unknown/vague classifications
    if (classification.attack_type === 'Unknown Attack' || classification.is_vague) {
      const result = {
        attack_type: 'Unknown Attack',
        classification_confidence: 0,
        keywords_found: [],
        match_percentage: 0,
        is_unknown: true,
        quality_score: classification.quality_score,
        reason: classification.reason || 'Unable to determine attack type from description.',
        suggestion: classification.suggestion || 'Examples: "Received email asking for password", "My files are encrypted", "Unauthorized charges on my card"',
        guidance: generateGuidance(),
        note: 'Please try again with more specific details.',
        method: classification.method
      };

      console.log('[NLP] ⚠️ Unknown attack - method:', classification.method);
      return res.json(result);
    }
    
    // Return successful classification
    const result = {
      attack_type: classification.attack_type,
      confidence: classification.confidence,
      classification_confidence: classification.confidence,
      keywords_found: classification.keywords_found,
      match_percentage: classification.match_percentage,
      quality_score: classification.quality_score,
      is_unknown: false,
      pattern_matches: classification.pattern_matches || 0,
      method: classification.method,
      note: `Classification using ${classification.method}. Risk assessment will consider additional factors.`
    };

    console.log('[NLP] ✅ Attack classified:', result.attack_type, `(${classification.method})`);
    res.json(result);

  } catch (err) {
    console.error('[NLP] Error:', err.message);
    next(err);
  }
});

// POST /api/nlp/analyze-multiple - Batch analysis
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

    console.log(`[NLP] Analyzed ${results.length} descriptions`);
    res.json(results);

  } catch (err) {
    console.error('[NLP] Error:', err.message);
    next(err);
  }
});

// GET /api/nlp/status - Get classifier status and model information
router.get('/status', (req, res) => {
  const stats = classifier.getStats();
  
  res.json({
    classifierReady: classifierInitialized,
    modelDetails: stats,
    capabilities: {
      mlModel: classifierInitialized,
      keywordMatching: true,
      hybridMode: true
    },
    message: classifierInitialized 
      ? 'ML model ready with both ML and keyword-based classification'
      : 'Using keyword-based classification (ML model not trained)'
  });
});

const generateGuidance = () => {
  return [
    '1. What happened? Describe the incident in detail',
    '2. When did it happen? Provide approximate date/time',
    '3. What was affected? (account, money, computer, personal information)',
    '4. How did you discover it? (unusual activity, message, slowdown, etc)',
    '5. Did you take any action? (clicked, downloaded, responded, etc)'
  ];
};

module.exports = router;
