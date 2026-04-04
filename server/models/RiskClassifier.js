/**
 * Risk Classification Model
 * Calculates risk score (0-100) based on:
 * - Attack type severity
 * - Amount involved (financial impact)
 * - Evidence quality (evidence summary)
 * - Classification confidence
 * 
 * Comprehensive attack classification covering 50+ attack vectors
 */

class RiskClassifier {
  /**
   * Comprehensive Attack type severity weights (base score contribution)
   * Covers 50+ attack types with detailed severity scoring
   */
  static ATTACK_TYPE_SEVERITY = {
    // Critical Severity (0.95+)
    'Ransomware Attack': 0.95,           // Data encryption & extortion
    'Advanced Persistent Threat (APT)': 0.95,  // Sophisticated targeted attacks
    'Zero-Day Exploit': 0.94,            // Unpatched vulnerability exploitation
    'Supply Chain Attack': 0.93,         // Compromised dependencies/vendors
    
    // Very High Severity (0.85-0.94)
    'SQL Injection': 0.90,               // Database compromise
    'Command Injection': 0.90,           // OS command execution
    'Remote Code Execution (RCE)': 0.90, // Arbitrary code execution
    'Privilege Escalation': 0.88,        // Unauthorized admin access
    'Fileless Malware': 0.88,            // Memory-resident malware
    'Business Email Compromise (BEC)': 0.87, // Fraudulent financial transfers
    'Identity Theft': 0.86,              // Personal data misuse
    'Credential Stuffing': 0.85,         // Account takeover via leaked credentials
    'SQL Injection Attack': 0.85,        // Database attacks
    
    // High Severity (0.75-0.84)
    'Malware Infection': 0.84,           // Computer infection
    'Spyware': 0.84,                     // Unauthorized surveillance
    'Rootkit': 0.84,                     // Deep system compromise
    'Botnet Attack': 0.83,               // Compromised device network
    'Trojan Horse': 0.82,                // Deceptive malware deployment
    'Worm': 0.82,                        // Self-propagating malware
    'Man-in-the-Middle (MITM) Attack': 0.81, // Traffic interception
    'Session Hijacking': 0.81,           // Stolen session tokens
    'Phishing Scam': 0.80,               // Social engineering credential theft
    'Data Exfiltration': 0.79,           // Unauthorized data theft
    'Insider Threat': 0.79,              // Malicious employee/partner
    'DDoS Attack': 0.78,                 // Service disruption
    'API Abuse': 0.77,                   // Unauthorized API access
    'Account Takeover': 0.76,            // Compromised user account
    'Brute Force Attack': 0.75,          // Password guessing
    'Social Engineering': 0.74,          // Human manipulation leading to compromise
    'Network Attack': 0.73,              // Interception or infrastructure attack
    'OTP Scam': 0.72,                    // OTP-based financial/social fraud
    'Investment Scam': 0.69,             // Fake investment schemes
    'E-commerce Fraud': 0.67,            // Purchase and merchant fraud
    
    // Medium-High Severity (0.65-0.74)
    'Cryptojacking': 0.74,               // Unauthorized cryptocurrency mining
    'Packet Sniffing': 0.73,             // Network traffic eavesdropping
    'DNS Spoofing': 0.72,                // Domain name system manipulation
    'ARP Spoofing': 0.72,                // Address resolution protocol attack
    'Certificate Spoofing': 0.71,        // Fake SSL certificate
    'Cross-Site Scripting (XSS)': 0.70,  // Client-side code injection
    'Cross-Site Request Forgery (CSRF)': 0.70, // Unauthorized actions
    'Password Spray Attack': 0.68,       // Multiple account password guessing
    'Dictionary Attack': 0.68,           // Systematic password cracking
    'Watering Hole Attack': 0.67,        // Compromised website targeting
    'Vishing/Smishing': 0.66,            // Voice/SMS phishing
    'Online Fraud': 0.65,                // Financial fraud
    
    // Medium Severity (0.50-0.64)
    'Heap Overflow': 0.63,               // Memory corruption attack
    'Buffer Overflow': 0.63,             // Memory corruption attack
    'Race Condition': 0.62,              // Timing-based vulnerability
    'Protocol Exploitation': 0.61,       // Protocol-based attack
    'Domain Hijacking': 0.60,            // Unauthorized domain control
    'Logic Bomb': 0.59,                  // Malicious code activation
    'Social Engineering': 0.58,          // Psychological manipulation
    'Patch Management Exploit': 0.57,    // Unpatched system exploitation
    'Cybersquatting': 0.55,              // Domain impersonation
    'Cyber Harassment': 0.52,            // Harassment/threats
    'Unauthorized Access': 0.50,         // Illegal system access
    
    // Lower Severity (0.30-0.49)
    'Information Disclosure': 0.48,      // Unintended data exposure
    'Weak Authentication': 0.45,         // Insufficient security controls
    'Misconfiguration': 0.43,            // Security configuration errors
    'Denial of Service': 0.41,           // Service unavailability
    'Abuse of Functionality': 0.40,      // Feature misuse
    'Reconnaissance': 0.38,              // Information gathering
    'Privacy Violation': 0.37,           // Personal data privacy breach
    'Defacement': 0.35,                  // Website/content alteration
    'Spam/Malware Distribution': 0.33,   // Spam campaigns
    'Vulnerability Disclosure': 0.30,    // Responsible disclosure issues
    
    // Fallback
    'Unknown Attack': 0.50,              // Uncertain nature (non-specific fallback)
    'Other': 0.35                        // Generic/unclassified
  };

  /**
   * Attack keyword mapping for intelligent classification
   * Helps identify attack types from evidence descriptions
   */
  static ATTACK_KEYWORDS = {
    'Ransomware Attack': ['ransomware', 'encrypt', 'locked', 'ransom', 'decrypt', 'crypto-locker', 'wannacry', 'notpetya', 'extortion'],
    'Advanced Persistent Threat (APT)': ['apt', 'persistent threat', 'nation state', 'sophisticated', 'targeted attack', 'compromise chain'],
    'Zero-Day Exploit': ['zero-day', '0-day', 'unpatched', 'vulnerability', 'exploit', 'cve-'],
    'Supply Chain Attack': ['supply chain', 'vendor', 'third party', 'dependency', 'library', 'compromised package'],
    'SQL Injection': ['sql injection', 'sql', 'database', 'injection', 'select', 'where', 'union'],
    'Command Injection': ['command injection', 'shell', 'os command', 'exec', 'bash', 'cmd'],
    'Remote Code Execution (RCE)': ['rce', 'remote code', 'code execution', 'arbitrary code', 'execute'],
    'Privilege Escalation': ['privilege escalation', 'escalate', 'sudo', 'admin', 'root', 'system access'],
    'Fileless Malware': ['fileless', 'registry', 'powershell', 'memory', 'wmi'],
    'Business Email Compromise (BEC)': ['bec', 'email compromise', 'wire transfer', 'business email', 'cfo fraud'],
    'Identity Theft': ['identity theft', 'identity fraud', 'stolen identity', 'ssn', 'personal information', 'credit card in my name', 'my name', 'opened account', 'fraudulent accounts'],
    'Credential Stuffing': ['credential stuffing', 'leaked credentials', 'password list', 'credential reuse'],
    'Malware Infection': ['malware', 'virus', 'infected', 'infection', 'payload', 'malicious code', 'slow', 'pop-ups', 'popup', 'slowdown', 'sluggish', 'stuck'],
    'Social Engineering': ['social engineering', 'fake support', 'screen sharing', 'impersonation', 'tricked', 'manipulated', 'convinced'],
    'Account Takeover': ['account takeover', 'lost access', 'account locked', 'instagram login', 'credentials stolen', 'compromised account'],
    'Network Attack': ['public wifi', 'network attack', 'intercepted', 'man in the middle', 'mitm', 'packet sniffing'],
    'E-commerce Fraud': ['fake courier', 'fake shopping site', 'order scam', 'merchant fraud', 'e-commerce fraud', 'delivery scam'],
    'Investment Scam': ['investment scam', 'fake investment', 'trading app', 'crypto investment', 'withdraw funds', 'ponzi'],
    'OTP Scam': ['otp scam', 'shared otp', 'one time password', 'verification code', 'bank otp', 'told otp'],
    'Spyware': ['spyware', 'surveillance', 'monitoring', 'keylogger', 'tracking'],
    'Rootkit': ['rootkit', 'kernel', 'system level', 'hidden'],
    'Botnet Attack': ['botnet', 'bot', 'zombie', 'compromised device', 'controller'],
    'Trojan Horse': ['trojan', 'trojan horse', 'backdoor', 'remote access'],
    'Worm': ['worm', 'self propagating', 'network propagation'],
    'Man-in-the-Middle (MITM) Attack': ['mitm', 'man in the middle', 'interception', 'eavesdropping', 'traffic capture'],
    'Session Hijacking': ['session hijacking', 'session token', 'cookie theft', 'session steal'],
    'Phishing Scam': ['phishing', 'phish', 'fake email', 'spear phishing', 'whaling', 'credential harvest'],
    'Data Exfiltration': ['data exfiltration', 'data theft', 'stolen data', 'data breach', 'data leakage'],
    'Insider Threat': ['insider', 'disgruntled employee', 'malicious insider', 'internal threat'],
    'DDoS Attack': ['ddos', 'denial of service', 'dos', 'flood', 'traffic spike'],
    'API Abuse': ['api abuse', 'api attack', 'api exploit', 'unauthorized api'],
    'Account Takeover': ['account takeover', 'account compromise', 'stolen account', 'unauthorized access'],
    'Brute Force Attack': ['brute force', 'password brute', 'force attack', 'dictionary attack'],
    'Cryptojacking': ['cryptojacking', 'crypto mining', 'cryptocurrency mining', 'cpu usage'],
    'Packet Sniffing': ['packet sniff', 'network sniff', 'packet capture', 'traffic sniff'],
    'DNS Spoofing': ['dns spoof', 'dns poison', 'dns hijack'],
    'ARP Spoofing': ['arp spoof', 'arp poison', 'arp attack'],
    'Certificate Spoofing': ['certificate spoof', 'ssl spoof', 'fake certificate'],
    'Cross-Site Scripting (XSS)': ['xss', 'cross site scripting', 'javascript injection', 'dom xss'],
    'Cross-Site Request Forgery (CSRF)': ['csrf', 'cross site request', 'token'],
    'Password Spray Attack': ['password spray', 'spray attack', 'multiple accounts'],
    'Watering Hole Attack': ['watering hole', 'website compromise'],
    'Vishing/Smishing': ['vishing', 'smishing', 'voice phishing', 'sms phishing'],
    'Online Fraud': ['fraud', 'financial fraud', 'credit card fraud', 'scam', 'unauthorized charges', 'never made', 'charges'],
    'Buffer Overflow': ['buffer overflow', 'stack overflow', 'heap overflow'],
    'Heap Overflow': ['heap overflow', 'heap corruption'],
    'Race Condition': ['race condition', 'timing attack'],
    'Domain Hijacking': ['domain hijack', 'domain takeover', 'domain registrar'],
    'Logic Bomb': ['logic bomb', 'time bomb', 'code bomb'],
    'Social Engineering': ['social engineering', 'social attack', 'manipulation'],
    'Cyber Harassment': ['harassment', 'cyberbullying', 'threats', 'intimidation'],
    'Privacy Violation': ['privacy violation', 'privacy breach', 'privacy violation'],
    'Information Disclosure': ['information disclosure', 'data leak', 'public information'],
    'Misconfiguration': ['misconfiguration', 'configuration error', 'improper config']
  };

  /**
   * Keyword matching helper - adds confidence boost based on evidence keywords
   * Used as supporting evidence, not deciding factor
   * @param {string} evidenceSummary - Description of the incident
   * @param {string} attackType - Attack type to enhance confidence for
   * @returns {number} Confidence boost (0-100)
   */
  static getKeywordMatchConfidence(evidenceSummary = '', attackType = '') {
    if (!evidenceSummary || !attackType) {
      return 0;
    }

    const summary = evidenceSummary.toLowerCase();
    const keywords = this.ATTACK_KEYWORDS[attackType] || [];
    
    if (keywords.length === 0) {
      return 0;
    }

    let matchCount = 0;
    for (const keyword of keywords) {
      if (summary.includes(keyword)) {
        matchCount++;
      }
    }

    // Convert matches to confidence boost (0-100)
    const confidence = (matchCount / keywords.length) * 100;
    return Math.min(Math.round(confidence), 100);
  }

  /**
   * Intelligent attack type classification based on evidence
   * Uses keyword matching as supporting evidence, not primary deciding factor
   * @param {string} evidenceSummary - Description of the incident
   * @param {string} suggestedType - Pre-suggested attack type (primary source)
   * @returns {Object} { attackType: string, confidence: number (0-100), keywordMatchConfidence: number }
   */
  static classifyAttackType(evidenceSummary = '', suggestedType = '') {
    // Primary classification: use suggested type if valid
    if (suggestedType && this.ATTACK_TYPE_SEVERITY[suggestedType]) {
      const keywordConfidence = this.getKeywordMatchConfidence(evidenceSummary, suggestedType);
      return { 
        attackType: suggestedType, 
        confidence: Math.min(100, 50 + (keywordConfidence * 0.5)), // Base 50% + enhanced by keywords
        keywordMatchConfidence: keywordConfidence
      };
    }

    // Secondary: try to find matches from keywords in evidence
    if (evidenceSummary) {
      const summary = evidenceSummary.toLowerCase();
      let bestMatch = 'Unknown Attack';
      let bestScore = 0;

      for (const [attackType, keywords] of Object.entries(this.ATTACK_KEYWORDS)) {
        let matchCount = 0;
        
        for (const keyword of keywords) {
          if (summary.includes(keyword)) {
            matchCount++;
          }
        }

        if (matchCount > 0) {
          const score = (matchCount / keywords.length) * 100;
          if (score > bestScore) {
            bestScore = score;
            bestMatch = attackType;
          }
        }
      }

      if (bestScore > 0) {
        return {
          attackType: bestMatch,
          confidence: bestScore,
          keywordMatchConfidence: bestScore
        };
      }
    }

    // Fallback: no matches found
    return { 
      attackType: 'Unknown Attack', 
      confidence: 0,
      keywordMatchConfidence: 0
    };
  }

  /**
   * Financial impact scoring (in INR - Indian Rupees)
   * Based on amount involved in the incident (Max: 50 Lakhs)
   */
  static getAmountScore(amount) {
    const num = Number(amount) || 0;
    
    if (num >= 5000000) return 2.0;     // Critical financial impact (₹50+ Lakhs)
    if (num >= 2500000) return 1.8;     // Severe financial impact (₹25-49 Lakhs)
    if (num >= 1250000) return 1.5;     // High financial impact (₹12.5-24 Lakhs)
    if (num >= 500000) return 1.2;      // Moderate-High financial impact (₹5-12 Lakhs)
    if (num >= 250000) return 0.8;      // Moderate financial impact (₹2.5-4 Lakhs)
    if (num >= 50000) return 0.4;       // Low-Moderate financial impact (₹0.5-2 Lakhs)
    if (num > 0) return 0.1;            // Minimal financial impact
    return 0;                           // No financial impact
  }

  /**
   * Evidence quality scoring
   * Based on evidence summary/description
   */
  static getEvidenceScore(evidencePresent, evidenceSummary) {
    let score = 0;
    
    // Base score for evidence presence
    if (evidencePresent) {
      score = 1.0;
      
      // Bonus if we have detailed evidence summary
      if (evidenceSummary && typeof evidenceSummary === 'string') {
        const summary = evidenceSummary.toLowerCase();
        const length = evidenceSummary.length;
        
        // Length bonus (more detailed evidence = higher score)
        if (length > 500) score += 0.8;
        else if (length > 300) score += 0.6;
        else if (length > 150) score += 0.4;
        else if (length > 50) score += 0.2;
        
        // Content-based bonus: look for high-risk indicators
        const highRiskKeywords = [
          'ransomware', 'encrypt', 'malware', 'backdoor', 'exploit',
          'injection', 'credential', 'password', 'authentication', 'breach',
          'compromise', 'vulnerable', 'attack', 'payload', 'suspicious',
          'phishing', 'fraud', 'scam', 'stealer', 'trojan', 'worm'
        ];
        
        const keywordMatches = highRiskKeywords.filter(keyword => 
          summary.includes(keyword)
        ).length;
        
        score += (keywordMatches * 0.15); // Each risk keyword adds 0.15
      }
    }
    
    // Cap at 2.0
    return Math.min(score, 2.0);
  }

  /**
   * Classification confidence scoring
   * Higher confidence adds credibility to the assessment
   */
  static getConfidenceScore(classificationConfidence) {
    const confidence = Number(classificationConfidence) || 0;
    
    // Confidence is 0-100, convert to 0-1 multiplier
    const multiplier = Math.min(confidence / 100, 1.0);
    
    // Confidence multiplier affects final score
    return multiplier;
  }

  /**
   * Calculate comprehensive risk score (0-100) with keyword enhancement
   * 
   * @param {Object} data - Risk assessment data
   * @param {string} data.attackType - Type of attack (primary classification)
   * @param {number} data.amountInvolved - Financial amount involved
   * @param {boolean} data.evidencePresent - Whether evidence exists
   * @param {string} data.evidenceSummary - Detailed evidence analysis
   * @param {number} data.classificationConfidence - Confidence of classification (0-100)
   * @returns {Object} { riskScore: number (0-100), riskLevel: string, attackType: string, classificationConfidence: number, keywordMatchBonus: number, factors: Object }
   */
  static calculateRiskScore(data) {
    let {
      attackType = '',
      amountInvolved = 0,
      evidencePresent = false,
      evidenceSummary = '',
      classificationConfidence = 0
    } = data;

    // Primary: Use provided attack type
    let keywordMatchBonus = 0;
    
    if (attackType && this.ATTACK_TYPE_SEVERITY[attackType]) {
      // Valid attack type provided - use it as primary classification
      // Keyword matching is only a supporting enhancement
      keywordMatchBonus = this.getKeywordMatchConfidence(evidenceSummary, attackType);
    } else if (attackType) {
      // Attack type provided but not found in database
      // Try to classify from evidence
      const classificationResult = this.classifyAttackType(evidenceSummary, attackType);
      attackType = classificationResult.attackType;
      keywordMatchBonus = classificationResult.keywordMatchConfidence;
    } else {
      // No attack type provided - try to find from evidence keywords
      const classificationResult = this.classifyAttackType(evidenceSummary, '');
      
      if (classificationResult.confidence > 0) {
        attackType = classificationResult.attackType;
        keywordMatchBonus = classificationResult.keywordMatchConfidence;
      } else {
        attackType = 'Unknown Attack';
        keywordMatchBonus = 0;
      }
    }

    // Default to Unknown Attack if still empty
    if (!attackType) {
      attackType = 'Unknown Attack';
    }

    // Get severity weights
    const attackSeverity = this.ATTACK_TYPE_SEVERITY[attackType] || 0.5;
    const amountScore = this.getAmountScore(amountInvolved);
    const evidenceScore = this.getEvidenceScore(evidencePresent, evidenceSummary);
    const confidenceMultiplier = this.getConfidenceScore(classificationConfidence);

    // Base score calculation (0-100 scale)
    // Weight distribution:
    // - Attack severity: 40% (40 points max)
    // - Amount involved: 30% (30 points max)
    // - Evidence quality: 20% (20 points max)
    // - Classification confidence: 10% (10 points max as multiplier)
    
    let baseScore = 0;
    baseScore += (attackSeverity * 50);         // Attack severity: 0-50 points (increased importance)
    baseScore += (amountScore * 25);            // Amount: 0-50 points (increased from 30)
    baseScore += (evidenceScore * 15);          // Evidence: 0-30 points (increased from 20)
    
    // Apply confidence multiplier - boost score when confidence is high
    // High confidence (85-100) should add 5-10 points
    let finalScore = baseScore + (confidenceMultiplier * 10); // Add 0-10 boost points
    
    // Add keyword match bonus (enhancement, up to 10 points if keywords strongly match)
    const keywordBonus = (keywordMatchBonus / 100) * 10;
    finalScore += keywordBonus;
    
    // Cap at 100, floor at 0
    finalScore = Math.max(0, Math.min(100, Math.round(finalScore)));

    // Determine risk level based on score
    let riskLevel = 'Low';
    if (finalScore >= 70) {
      riskLevel = 'High';
    } else if (finalScore >= 40) {
      riskLevel = 'Medium';
    }

    return {
      riskScore: finalScore,
      riskLevel: riskLevel,
      attackType: attackType,
      classificationConfidence: classificationConfidence,
      keywordMatchBonus: Math.round(keywordMatchBonus),
      factors: {
        attackSeverity: (attackSeverity * 4).toFixed(2),
        amountImpact: (amountScore * 1.5).toFixed(2),
        evidenceQuality: evidenceScore.toFixed(2),
        confidenceMultiplier: confidenceMultiplier.toFixed(2),
        baseScore: baseScore.toFixed(2),
        keywordEnhancement: keywordBonus.toFixed(2)
      }
    };
  }

  /**
   * Get attack type recommendations based on classification
   * Comprehensive recommendations for 50+ attack types
   */
  static getRecommendations(attackType, riskScore) {
    const recommendations = {
      'Ransomware Attack': [
        'Isolate infected systems immediately',
        'Do not pay ransom - report to law enforcement',
        'Contact FBI/local cyber crime unit',
        'Backup data from unaffected systems',
        'Restore from clean backups if available'
      ],
      'Advanced Persistent Threat (APT)': [
        'Conduct full forensic investigation',
        'Contact law enforcement and cybersecurity agencies',
        'Implement threat hunting across all systems',
        'Review all access logs and authentication events',
        'Segment network and isolate affected systems'
      ],
      'Zero-Day Exploit': [
        'Contact vendor immediately for patches',
        'Implement compensating controls',
        'Monitor for exploitation attempts',
        'Isolate affected systems if possible',
        'Engage professional cybersecurity firm'
      ],
      'Supply Chain Attack': [
        'Audit all dependencies and vendor software',
        'Identify affected software versions',
        'Plan immediate patching/replacement',
        'Review vendor\'s security practices',
        'Implement strict vendor assessment process'
      ],
      'SQL Injection': [
        'Change all database passwords',
        'Audit database access logs',
        'Update vulnerable applications',
        'Implement input validation across application',
        'Use prepared statements/parameterized queries',
        'Enable SQL query logging'
      ],
      'Command Injection': [
        'Update vulnerable applications',
        'Implement input validation',
        'Use allowlists for command parameters',
        'Remove shell command execution where possible',
        'Apply principle of least privilege'
      ],
      'Remote Code Execution (RCE)': [
        'Patch vulnerable systems immediately',
        'Isolate affected systems from network',
        'Review execution logs for unauthorized commands',
        'Reset all credentials on affected systems',
        'Conduct forensic analysis'
      ],
      'Privilege Escalation': [
        'Audit user privileges and accounts',
        'Remove unnecessary admin rights',
        'Implement multi-factor authentication',
        'Review privilege escalation logs',
        'Implement role-based access control'
      ],
      'Fileless Malware': [
        'Scan with behavior-based detection tools',
        'Review PowerShell and WMI execution logs',
        'Check registry for malicious entries',
        'Update endpoint detection and response (EDR) tools',
        'Disable unnecessary scripting features'
      ],
      'Business Email Compromise (BEC)': [
        'Implement multi-factor authentication for email',
        'Enable DMARC, SPF, DKIM protocols',
        'Contact financial institutions to stop transfers',
        'File report with law enforcement',
        'Implement email spoofing filters'
      ],
      'Identity Theft': [
        'Place fraud alert with credit bureaus',
        'Monitor credit reports regularly',
        'Change all online passwords',
        'File a police report',
        'Consider credit freeze',
        'Monitor for new accounts in your name'
      ],
      'Credential Stuffing': [
        'Identify all affected accounts',
        'Force password reset for users',
        'Implement CAPTCHA on login pages',
        'Enable multi-factor authentication',
        'Monitor for account takeover attempts'
      ],
      'Malware Infection': [
        'Scan all systems with updated antivirus',
        'Quarantine infected devices',
        'Review network traffic for data exfiltration',
        'Update security patches',
        'Consider full system reimaging'
      ],
      'Spyware': [
        'Scan with anti-spyware tools',
        'Remove monitoring software',
        'Check browser extensions and plugins',
        'Update all software',
        'Consider full system cleanup'
      ],
      'Rootkit': [
        'Disconnect infected system from network',
        'Use specialized rootkit removal tools',
        'Consider full system reimaging',
        'Verify system integrity using clean media',
        'Update system security'
      ],
      'Botnet Attack': [
        'Identify command and control servers',
        'Block C&C communication at firewall',
        'Scan systems for bot malware',
        'Update antivirus and malware definitions',
        'Monitor outbound traffic'
      ],
      'Trojan Horse': [
        'Remove malicious software',
        'Scan entire system for related threats',
        'Block malicious domains/IPs',
        'Update security software',
        'Review installed software'
      ],
      'Worm': [
        'Isolate infected systems',
        'Scan all systems for infection',
        'Update security patches',
        'Implement network segmentation',
        'Monitor for reinfection attempts'
      ],
      'Man-in-the-Middle (MITM) Attack': [
        'Use HTTPS/TLS for all communications',
        'Verify SSL certificates',
        'Implement VPN for sensitive traffic',
        'Use certificate pinning in applications',
        'Monitor for suspicious network activity'
      ],
      'Session Hijacking': [
        'Invalidate all existing sessions',
        'Implement secure session management',
        'Use secure cookies with HttpOnly flag',
        'Enable HTTPS and HSTS',
        'Implement multi-factor authentication'
      ],
      'Phishing Scam': [
        'Do not click any links in suspicious emails',
        'Report to your email provider',
        'Enable two-factor authentication',
        'Educate users about phishing',
        'Implement email authentication protocols'
      ],
      'Data Exfiltration': [
        'Identify what data was stolen',
        'Notify affected individuals',
        'Implement data loss prevention (DLP)',
        'Monitor for data publication',
        'Review access logs',
        'Implement encryption for sensitive data'
      ],
      'Insider Threat': [
        'Investigate employee actions',
        'Restrict data access immediately',
        'Review employee\'s access history',
        'Preserve evidence for legal action',
        'Implement user behavior analytics'
      ],
      'DDoS Attack': [
        'Contact ISP for mitigation support',
        'Implement rate limiting',
        'Use DDoS protection service',
        'Monitor for continued attacks',
        'Activate incident response procedures'
      ],
      'API Abuse': [
        'Implement API rate limiting',
        'Add authentication to API endpoints',
        'Monitor API usage patterns',
        'Block suspicious API clients',
        'Implement API access controls'
      ],
      'Account Takeover': [
        'Verify legitimate account ownership',
        'Force password reset',
        'Review account activity logs',
        'Enable multi-factor authentication',
        'Monitor for unauthorized changes'
      ],
      'Brute Force Attack': [
        'Implement account lockout policies',
        'Use CAPTCHA after failed attempts',
        'Enable multi-factor authentication',
        'Monitor for brute force attempts',
        'Implement strong password requirements'
      ],
      'Cryptojacking': [
        'Scan for mining software',
        'Block mining pools and C&C servers',
        'Monitor CPU usage patterns',
        'Remove mining scripts',
        'Update security software'
      ],
      'Packet Sniffing': [
        'Use encryption for all network traffic',
        'Implement VPN for sensitive communications',
        'Use HTTPS/TLS for web traffic',
        'Monitor for network sniffing attempts',
        'Implement network access controls'
      ],
      'DNS Spoofing': [
        'Implement DNSSEC',
        'Use trusted DNS providers',
        'Monitor DNS query logs',
        'Block suspicious DNS responses',
        'Verify DNS records with registrar'
      ],
      'ARP Spoofing': [
        'Implement ARP monitoring',
        'Use static ARP entries for critical systems',
        'Deploy ARP security tools',
        'Monitor for ARP anomalies',
        'Implement network segmentation'
      ],
      'Certificate Spoofing': [
        'Verify certificate validity',
        'Implement certificate pinning',
        'Monitor certificate issuance logs',
        'Use Certificate Transparency logs',
        'Update trusted certificate authorities'
      ],
      'Cross-Site Scripting (XSS)': [
        'Implement input validation',
        'Use output encoding',
        'Implement Content Security Policy (CSP)',
        'Use templating engines with auto-escape',
        'Regular security testing'
      ],
      'Cross-Site Request Forgery (CSRF)': [
        'Implement CSRF tokens',
        'Use SameSite cookie attribute',
        'Verify origin headers',
        'Implement same-origin policies',
        'Security training for developers'
      ],
      'Password Spray Attack': [
        'Monitor for multiple failed logins',
        'Implement account lockout policies',
        'Use multi-factor authentication',
        'Monitor for unusual login patterns',
        'Enforce strong password policies'
      ],
      'Watering Hole Attack': [
        'Monitor website traffic for injection',
        'Implement web application firewalls',
        'Regular website security audits',
        'Use subresource integrity checks',
        'Monitor third-party resources'
      ],
      'Vishing/Smishing': [
        'Train users to recognize social engineering',
        'Verify requests through official channels',
        'Use multi-factor authentication',
        'Implement call verification procedures',
        'Report suspicious communications'
      ],
      'Online Fraud': [
        'Dispute fraudulent transactions immediately',
        'Contact your financial institution',
        'File a police report',
        'Document all evidence',
        'Monitor accounts for additional fraud'
      ],
      'Buffer Overflow': [
        'Apply security patches immediately',
        'Enable data execution prevention (DEP)',
        'Implement stack canaries',
        'Use address space layout randomization (ASLR)',
        'Code review for buffer issues'
      ],
      'Heap Overflow': [
        'Apply security patches',
        'Enable heap protections',
        'Use safe memory functions',
        'Implement code review processes',
        'Use static analysis tools'
      ],
      'Race Condition': [
        'Add proper synchronization locks',
        'Implement proper timing controls',
        'Code review for race conditions',
        'Use thread-safe libraries',
        'Test with multiple threads'
      ],
      'Domain Hijacking': [
        'Secure domain registrar account',
        'Enable domain lock feature',
        'Use strong passwords for registrar',
        'Monitor domain WHOIS changes',
        'Implement DNS monitoring'
      ],
      'Logic Bomb': [
        'Code review to identify malicious logic',
        'Remove all suspicious code',
        'Monitor system behavior',
        'Implement code change controls',
        'Security testing and audits'
      ],
      'Social Engineering': [
        'Train employees on social engineering',
        'Implement verification procedures',
        'Use multi-factor authentication',
        'Create security awareness program',
        'Establish clear policies'
      ],
      'Cyber Harassment': [
        'Document all incidents with screenshots',
        'Report to law enforcement',
        'Block harasser on all platforms',
        'Update privacy settings',
        'Consider legal action'
      ],
      'Privacy Violation': [
        'Notify affected individuals',
        'Implement privacy controls',
        'Review data collection practices',
        'Update privacy policies',
        'Implement data minimization'
      ],
      'Information Disclosure': [
        'Identify and secure exposed information',
        'Implement access controls',
        'Enable data loss prevention',
        'Review file permissions',
        'Implement data classification'
      ],
      'Misconfiguration': [
        'Review all system configurations',
        'Implement security baselines',
        'Use configuration management tools',
        'Regular audits of configurations',
        'Implement automated compliance checking'
      ],
      'Unauthorized Access': [
        'Review and revoke unauthorized access',
        'Implement access controls',
        'Monitor access patterns',
        'Implement multi-factor authentication',
        'Regular access reviews'
      ],
      'Patch Management Exploit': [
        'Apply patches immediately when available',
        'Implement patch management process',
        'Monitor for new vulnerabilities',
        'Test patches in staging environment',
        'Track patch compliance'
      ],
      'Cybersquatting': [
        'Register similar domain names',
        'Monitor for domain registrations',
        'Use UDRP if applicable',
        'Implement trademark protections',
        'Monitor brand mentions'
      ],
      'Defacement': [
        'Restore website from clean backup',
        'Fix vulnerability that allowed access',
        'Implement web application firewall',
        'Monitor for further defacement',
        'File report with ISP'
      ],
      'Denial of Service': [
        'Implement rate limiting',
        'Use DDoS mitigation services',
        'Monitor for attacks',
        'Implement redundancy',
        'Update incident response plan'
      ],
      'Abuse of Functionality': [
        'Review feature usage logs',
        'Implement usage controls',
        'Add rate limiting',
        'Monitor for abuse patterns',
        'Update access policies'
      ],
      'Reconnaissance': [
        'Monitor for scanning activity',
        'Block suspicious scanners',
        'Implement intrusion detection',
        'Harden exposed services',
        'Limit information disclosure'
      ],
      'Protocol Exploitation': [
        'Patch vulnerable protocols',
        'Disable insecure protocols',
        'Monitor protocol traffic',
        'Implement network segmentation',
        'Use modern secure protocols'
      ],
      'Vulnerability Disclosure': [
        'Establish responsible disclosure program',
        'Have clear disclosure policy',
        'Respond quickly to reports',
        'Fix vulnerabilities in timely manner',
        'Acknowledge researchers'
      ],
      'Spam/Malware Distribution': [
        'Report to ISP',
        'Update spam filters',
        'Block malicious domains',
        'Implement reputation systems',
        'Monitor for distribution'
      ],
      'Unknown Attack': [
        'Conduct thorough investigation',
        'Preserve all evidence',
        'Consult security professionals',
        'Monitor for similar attacks',
        'Update threat intelligence'
      ],
      'Other': [
        'Document the incident thoroughly',
        'Preserve all evidence',
        'Report to relevant authorities',
        'Consider professional cybersecurity consultation'
      ]
    };

    return recommendations[attackType] || recommendations['Unknown Attack'];
  }
}

module.exports = RiskClassifier;
