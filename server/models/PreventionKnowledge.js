/**
 * Prevention Knowledge Base
 * Contains prevention and remediation steps for each attack type
 * Used for RAG (Retrieval-Augmented Generation) model
 */

const PREVENTION_KNOWLEDGE = {
  'Phishing Scam': {
    description: 'Email/message-based attack attempting to steal credentials or personal info',
    immediate_steps: [
      'Do NOT click any suspicious links or download attachments from the email',
      'Do NOT reply to or forward the suspicious email',
      'Mark the email as SPAM or PHISHING in your email client',
      'Report the email to your email provider immediately'
    ],
    recovery_steps: [
      'Change passwords for all accounts mentioned in the phishing email',
      'Enable two-factor authentication on critical accounts (email, banking)',
      'Check your account activity for unauthorized access',
      'Monitor your credit report for suspicious activity'
    ],
    prevention_steps: [
      'Enable email filtering and anti-phishing tools in your email provider',
      'Verify sender email address carefully (hover over sender name)',
      'Do not trust email display names - always check actual email address',
      'Use browser extensions like uBlock Origin and Malwarebytes',
      'Enable security keys or authenticator apps for MFA instead of SMS',
      'Be suspicious of urgent/threatening language in emails',
      'Verify links before clicking - hover over them to see real URL'
    ],
    reporting: [
      'Report to your bank if financial information was compromised',
      'File a report with local cybercrime authority',
      'Notify credit bureaus if personal information was exposed',
      'Report to email provider\'s abuse team'
    ],
    risk_level: 'Medium-High',
    impact: 'Account compromise, identity theft, financial loss'
  },

  'Ransomware Attack': {
    description: 'Malware that encrypts files and demands payment for decryption',
    immediate_steps: [
      'DISCONNECT the infected device from the internet immediately',
      'Do NOT pay the ransom - it does not guarantee file recovery',
      'Isolate the device from other computers and network shares',
      'Do NOT reboot the system unless necessary',
      'Take photos/screenshots of any ransom messages for evidence'
    ],
    recovery_steps: [
      'Contact a professional cybersecurity incident response team',
      'Report to law enforcement (FBI/local cybercrime division)',
      'Determine which files are encrypted using file extension identification',
      'Check if the ransomware variant has a known decryption tool (No More Ransom Project)',
      'Restore files from recent clean backups if available',
      'Wipe and reinstall the operating system from clean media',
      'Change all passwords from a secure device after recovery'
    ],
    prevention_steps: [
      'Maintain regular offline backups of critical files (3-2-1 rule)',
      'Keep operating system and software fully updated/patched',
      'Use reliable antivirus/anti-malware software with real-time scanning',
      'Disable unnecessary services and close unused ports',
      'Implement application whitelisting on critical systems',
      'Use strong, unique passwords with 2FA enabled',
      'Segment your network to limit lateral movement',
      'Monitor for suspicious process execution and file encryption',
      'Train employees on email security and phishing recognition'
    ],
    reporting: [
      'Report to law enforcement immediately',
      'Notify your cyber insurance provider',
      'Report to CISA (Cybersecurity and Infrastructure Security Agency)',
      'Share indicators of compromise with other organizations'
    ],
    risk_level: 'CRITICAL',
    impact: 'Complete data loss, business disruption, financial extortion'
  },

  'Online Fraud': {
    description: 'Fraudulent transaction or unauthorized use of financial accounts',
    immediate_steps: [
      'Contact your bank/payment provider immediately',
      'Report the fraudulent transaction and request immediate reversal',
      'Place a fraud alert with your bank and credit card companies',
      'Get transaction ID and details of the fraudulent transaction',
      'Document exact time and amount of unauthorized transaction'
    ],
    recovery_steps: [
      'File a dispute claim with your bank within 60 days of transaction',
      'Change passwords for banking and financial accounts',
      'Monitor your bank and credit card statements weekly',
      'Check your credit report for unauthorized accounts',
      'Place a credit freeze with all three credit bureaus (Equifax, Experian, TransUnion)',
      'Keep copies of all correspondence with financial institutions'
    ],
    prevention_steps: [
      'Use unique, strong passwords for each financial account',
      'Enable transaction notifications on all accounts',
      'Set up account alerts for large transactions',
      'Use secure payment methods (cards with fraud protection vs cash)',
      'Verify website URLs before entering payment information',
      'Use payment methods with chargeback protection',
      'Shop only on secure websites (HTTPS, padlock icon)',
      'Avoid public WiFi for financial transactions',
      'Use a VPN for online banking on untrusted networks',
      'Enable 2FA on all financial accounts'
    ],
    reporting: [
      'File an IC3 (Internet Crime Complaint Center) report',
      'Report to your state\'s attorney general',
      'Report to the Federal Trade Commission (FTC)',
      'File a police report for documentation purposes'
    ],
    risk_level: 'Medium-High',
    impact: 'Financial loss, credit damage, account compromise'
  },

  'Identity Theft': {
    description: 'Unauthorized use of personal information for fraudulent purposes',
    immediate_steps: [
      'Contact credit bureaus and request fraud alert placement',
      'Obtain copies of your credit report from all three bureaus',
      'Review reports for unauthorized accounts or inquiries',
      'Document all fraudulent accounts and unauthorized access',
      'Contact creditors about fraudulent accounts immediately'
    ],
    recovery_steps: [
      'Place a security freeze on your credit report',
      'Close compromised accounts immediately',
      'Request removal of fraudulent accounts from credit bureaus',
      'File a report with the FTC on IdentityTheft.gov',
      'Get an Identity Theft Report from official authorities',
      'Keep detailed records of all communication with institutions',
      'Monitor credit report for at least 7 years',
      'Consider identity theft protection/credit monitoring service'
    ],
    prevention_steps: [
      'Monitor your credit report regularly (use free annual reports)',
      'Shred sensitive documents before disposal',
      'Do not carry SSN card or display SSN unnecessarily',
      'Use strong, unique passwords for all accounts',
      'Enable 2FA wherever available, especially financial accounts',
      'Limit sharing of personal information online',
      'Be cautious with public WiFi and use VPN',
      'Use password manager to manage complex passwords',
      'Review financial statements monthly for unauthorized activity',
      'Keep personal documents in secure location'
    ],
    reporting: [
      'Report to FTC at IdentityTheft.gov',
      'Report to local police and get an official report',
      'Report to credit card companies',
      'Report to financial institutions',
      'File complaint with state attorney general if applicable'
    ],
    risk_level: 'HIGH',
    impact: 'Severe credit damage, long-term financial impact, reputation damage'
  },

  'Cyber Harassment': {
    description: 'Online threats, harassment, blackmail, or extortion',
    immediate_steps: [
      'Document all harassment (screenshots, URLs, timestamps)',
      'Block the harasser on all platforms',
      'Do not engage or respond to harassing messages',
      'Save all threatening messages as evidence',
      'Report the harasser to the platform (Facebook, Twitter, etc.)'
    ],
    recovery_steps: [
      'File a report with local law enforcement',
      'If threats involve extortion, report to FBI/cybercrime authority',
      'Report harassment to the specific platform\'s abuse team',
      'Request removal of defamatory content from platforms',
      'Document impact (psychological, financial) for legal action',
      'Consider legal action (restraining order, cyber harassment charges)',
      'Seek counseling/support if experiencing psychological impact'
    ],
    prevention_steps: [
      'Keep social media accounts set to private',
      'Limit who can contact you (disable comments from strangers)',
      'Do not share personal information online',
      'Use strong passwords and enable 2FA on all accounts',
      'Be cautious about what you post publicly',
      'Do not respond to provocative or hostile messages',
      'Use pseudonyms/aliases for online communities if desired',
      'Monitor your online presence/search yourself regularly',
      'Report abusive accounts immediately',
      'Consider hiding your phone number from public databases'
    ],
    reporting: [
      'Report to local law enforcement',
      'Report to FBI\'s Internet Crime Complaint Center (IC3)',
      'Report to platform (Facebook, Twitter, Instagram, etc.)',
      'Contact NCMEC if involving child exploitation',
      'Report to state attorney general if involves extortion'
    ],
    risk_level: 'Medium',
    impact: 'Psychological distress, reputational damage, safety concerns'
  },

  'Malware Infection': {
    description: 'Malicious software designed to damage, disrupt, or gain unauthorized access',
    immediate_steps: [
      'Disconnect the device from the internet and network',
      'Stop using the device to prevent further infection spread',
      'Do not download files or visit untrusted websites',
      'Boot into Safe Mode with Networking if possible',
      'Do not use the device for sensitive activities (banking, passwords)'
    ],
    recovery_steps: [
      'Run a full antivirus/anti-malware scan from Safe Mode',
      'Use multiple antivirus tools: Malwarebytes, Windows Defender scan',
      'If malware persists, backup important files and reinstall OS',
      'Change all passwords from a clean device',
      'Scan external drives on clean computer before reconnection',
      'Monitor system for suspicious activity after cleaning',
      'Consider professional help if unable to remove malware'
    ],
    prevention_steps: [
      'Keep Windows and all software updated with latest patches',
      'Use reputable antivirus software with real-time protection',
      'Enable Windows Defender or similar built-in protection',
      'Do not download files from untrusted sources',
      'Avoid clicking suspicious email attachments',
      'Be cautious of "free" software - use official sources only',
      'Use ad blockers to prevent malicious advertisements',
      'Enable Windows Firewall and configure rules properly',
      'Do not disable security software for "convenience"',
      'Use browser extensions like uBlock Origin',
      'Regular system scans (weekly or bi-weekly)'
    ],
    reporting: [
      'Report to your antivirus vendor if new malware variant',
      'Report to IC3 if malware led to fraud or data theft',
      'Report to Microsoft (Windows Defender) if targeting Windows',
      'Share samples with security research community if applicable'
    ],
    risk_level: 'HIGH',
    impact: 'System compromise, data theft, financial fraud, privacy violation'
  },

  'SQL Injection': {
    description: 'Attack exploiting database vulnerabilities through unsanitized input',
    immediate_steps: [
      'Take the affected web application offline immediately',
      'Check if customer/user data was exposed or modified',
      'Preserve logs and evidence for forensic investigation',
      'Notify users/customers if personal data was compromised',
      'Contact website hosting provider immediately'
    ],
    recovery_steps: [
      'Conduct full forensic investigation of database',
      'Identify exactly which data was accessed/modified',
      'Implement patches for the SQL injection vulnerability',
      'Audit database for unauthorized changes or deletions',
      'Reset compromised user credentials/passwords',
      'Restore database from clean backups if necessary',
      'File breach notification reports as required by law',
      'Provide credit monitoring to affected users'
    ],
    prevention_steps: [
      'Use parameterized queries/prepared statements (NOT concatenation)',
      'Implement input validation on all user inputs',
      'Use stored procedures with parameter validation',
      'Apply principle of least privilege to database accounts',
      'Encrypt sensitive data in database at rest',
      'Use Web Application Firewall (WAF) to filter malicious input',
      'Regularly update frameworks and database software',
      'Conduct code reviews focusing on database interactions',
      'Perform penetration testing on web applications',
      'Monitor database logs for suspicious queries',
      'Implement database activity monitoring and alerting'
    ],
    reporting: [
      'Report to hosting provider security team',
      'Notify affected users according to law (GDPR, CCPA)',
      'Report to relevant data protection authorities',
      'File incident report with insurance provider',
      'Consider reporting to security research community'
    ],
    risk_level: 'CRITICAL',
    impact: 'Complete data breach, regulatory fines, reputational damage'
  },

  'DDoS Attack': {
    description: 'Distributed Denial of Service - overwhelming service with traffic to make it unavailable',
    immediate_steps: [
      'Contact your DDoS mitigation provider or ISP immediately',
      'Increase network bandwidth capacity if possible',
      'Configure firewall to drop suspicious traffic patterns',
      'Redirect traffic through DDoS protection service (Cloudflare, Akamai)',
      'Monitor network traffic for attack patterns and origin'
    ],
    recovery_steps: [
      'Activate DDoS mitigation service if not already enabled',
      'Work with ISP/hosting provider to trace attack source',
      'Implement stricter rate limiting on critical services',
      'Deploy load balancing across multiple servers',
      'Restore services gradually as attack subsides',
      'Document attack characteristics for future prevention',
      'File report with law enforcement if extortion involved'
    ],
    prevention_steps: [
      'Use DDoS protection/mitigation service (Cloudflare, AWS Shield)',
      'Implement rate limiting on your web application',
      'Configure firewalls to drop packets from suspicious sources',
      'Use Content Delivery Network (CDN) to absorb traffic spikes',
      'Implement geographic IP filtering if applicable',
      'Use anycast network routing to distribute traffic',
      'Maintain redundancy: multiple data centers, load balancing',
      'Monitor traffic patterns for early detection',
      'Have incident response plan prepared',
      'Work with ISP to filter upstream attack traffic',
      'Keep backup connectivity and failover systems ready'
    ],
    reporting: [
      'Report to law enforcement if extortion/threats involved',
      'Report to FBI or IC3',
      'Notify your ISP and hosting provider',
      'File complaint if you have ransom demands',
      'Contact critical infrastructure authorities if applicable'
    ],
    risk_level: 'Medium-High',
    impact: 'Service unavailability, revenue loss, customer impact, reputation damage'
  },

  'Unknown Attack': {
    description: 'Attack type could not be determined - generic prevention recommended',
    immediate_steps: [
      'Preserve all evidence and logs of suspicious activity',
      'Document timeline of what happened',
      'Take screenshots of any suspicious messages or activities',
      'Disconnect from compromised accounts/systems if unsafe',
      'Seek professional security assessment'
    ],
    recovery_steps: [
      'Conduct thorough forensic investigation',
      'Consult with cybersecurity professional',
      'Change all passwords for affected accounts',
      'Enable 2FA on all accounts',
      'Monitor accounts and systems closely for 30+ days',
      'Check credit reports and financial statements'
    ],
    prevention_steps: [
      'Keep all software and systems updated',
      'Use strong, unique passwords with 2FA',
      'Enable firewalls and antivirus protection',
      'Be cautious with email attachments and links',
      'Avoid public WiFi for sensitive activities',
      'Regularly backup important data',
      'Monitor accounts for suspicious activity',
      'Be wary of unsolicited messages or calls',
      'Use password manager to organize credentials',
      'Regular security awareness training'
    ],
    reporting: [
      'Report to relevant authorities (FBI, local law enforcement)',
      'File IC3 complaint if financial fraud involved',
      'Report to platform where incident occurred',
      'Consult with legal counsel if needed',
      'Consider professional incident response if serious'
    ],
    risk_level: 'Unknown',
    impact: 'Varies depending on actual attack type'
  }
};

module.exports = {
  PREVENTION_KNOWLEDGE,
  
  /**
   * Get prevention steps for a specific attack type
   * @param {string} attackType - The type of attack
   * @returns {Object} Prevention knowledge for that attack type
   */
  getPreventionSteps(attackType) {
    return PREVENTION_KNOWLEDGE[attackType] || PREVENTION_KNOWLEDGE['Unknown Attack'];
  },

  /**
   * Get all available attack types
   * @returns {Array} List of attack types with knowledge
   */
  getAvailableAttackTypes() {
    return Object.keys(PREVENTION_KNOWLEDGE);
  },

  /**
   * Get specific section (immediate/recovery/prevention) for an attack type
   * @param {string} attackType - The type of attack
   * @param {string} section - Section name (immediate_steps, recovery_steps, prevention_steps, reporting, etc.)
   * @returns {Array} Steps for that section
   */
  getStepsForSection(attackType, section) {
    const knowledge = this.getPreventionSteps(attackType);
    return knowledge[section] || [];
  }
};
