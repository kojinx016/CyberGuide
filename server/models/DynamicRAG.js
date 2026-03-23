/**
 * Dynamic RAG Model for Cyber Incident Prevention
 * Integrates with RiskClassifier to provide intelligent prevention recommendations
 * for all 63+ attack types based on attack characteristics
 */

const RiskClassifier = require('./RiskClassifier');

class DynamicRAG {
  /**
   * Attack characteristic patterns that determine prevention strategies
   * Links attack characteristics to appropriate prevention approaches
   */
  static ATTACK_CHARACTERISTICS = {
    // Severity-based patterns
    'critical_severity': {
      keywords: ['Ransomware', 'APT', 'Zero-Day', 'RCE', 'Command Injection'],
      immediate_focus: 'Isolation and Containment',
      recovery_focus: 'Forensic Investigation and Restoration',
      prevention_focus: 'Advanced Security Infrastructure'
    },
    'high_severity': {
      keywords: ['SQL Injection', 'Identity Theft', 'BEC', 'MITM', 'Malware'],
      immediate_focus: 'Access Control and Investigation',
      recovery_focus: 'System Hardening and Migration',
      prevention_focus: 'Detection Systems and Monitoring'
    },
    'medium_severity': {
      keywords: ['Phishing', 'DDoS', 'Credential Stuffing', 'API Abuse'],
      immediate_focus: 'User Communication and Blocking',
      recovery_focus: 'Account Recovery and Audit',
      prevention_focus: 'User Education and Authentication'
    },
    'data_breach': {
      keywords: ['Data Exfiltration', 'Identity Theft', 'Privacy Violation', 'Information Disclosure'],
      immediate_focus: 'Notification and Containment',
      recovery_focus: 'Credit Monitoring and Legal',
      prevention_focus: 'Data Classification and Encryption'
    },
    'service_disruption': {
      keywords: ['DDoS', 'Denial of Service', 'Ransomware'],
      immediate_focus: 'Service Restoration',
      recovery_focus: 'Performance Optimization',
      prevention_focus: 'Redundancy and Resilience'
    },
    'social_engineering': {
      keywords: ['Phishing', 'Vishing', 'Social Engineering', 'Cyber Harassment'],
      immediate_focus: 'User Communication and Support',
      recovery_focus: 'Awareness Training',
      prevention_focus: 'Security Culture and Policies'
    },
    'infrastructure_attack': {
      keywords: ['SQL Injection', 'Buffer Overflow', 'Privilege Escalation', 'Rootkit'],
      immediate_focus: 'System Hardening',
      recovery_focus: 'Comprehensive Patching',
      prevention_focus: 'Security Posture Assessment'
    }
  };

  /**
   * Generate immediate action steps based on attack characteristics
   * @param {string} attackType - Attack type from RiskClassifier
   * @param {number} riskScore - Risk score (0-100)
   * @returns {Array} Immediate action steps
   */
  static generateImmediateSteps(attackType, riskScore) {
    const steps = [];
    const severity = this.getAttackSeverity(attackType);

    // Determine immediate actions based on attack characteristics
    const isDataBreach = /Identity Theft|Data Exfiltration|Privacy|Information Disclosure|Credential/i.test(attackType);
    const isActive = /Ransomware|DDoS|APT|Malware|RCE|Command Injection/i.test(attackType);
    const isFinancial = /Online Fraud|BEC|Identity Theft|Account Takeover|Credential Stuffing/i.test(attackType);
    const isSocialEng = /Phishing|Vishing|Social Engineering|Cyber Harassment|Business Email/i.test(attackType);

    // Priority based on attack characteristics
    if (isActive && riskScore >= 75) {
      steps.push('ISOLATE affected systems from network immediately');
      steps.push('Disconnect from internet to prevent further compromise');
      steps.push('Take forensic snapshots of affected devices');
      steps.push('Notify your IT security team urgently');
    }

    if (isDataBreach) {
      steps.push('Identify what personal/financial data was exposed');
      steps.push('Contact affected individuals if applicable');
      steps.push('Place fraud alert with credit reporting agencies');
      steps.push('Change passwords for all online accounts');
    }

    if (isFinancial) {
      steps.push('Contact financial institution immediately');
      steps.push('Request account freeze/monitoring');
      steps.push('Dispute any unauthorized transactions');
      steps.push('Document all fraudulent activities');
    }

    if (isSocialEng) {
      steps.push('Do NOT click any suspicious links or attachments');
      steps.push('Report the incident to abuse team');
      steps.push('Verify any requests through official channels');
      steps.push('Enable multi-factor authentication on accounts');
    }

    // Generic critical actions
    if (riskScore >= 75) {
      steps.push('Document all observations and evidence');
      steps.push('Consider contacting law enforcement');
    }

    return steps.length > 0 ? steps : [
      'Document the incident details thoroughly',
      'Preserve all evidence and logs',
      'Report to appropriate authorities',
      'Contact cybersecurity professionals if needed'
    ];
  }

  /**
   * Generate recovery steps based on attack type
   * @param {string} attackType - Attack type
   * @param {number} riskScore - Risk score
   * @returns {Array} Recovery and remediation steps
   */
  static generateRecoverySteps(attackType, riskScore) {
    const steps = [];
    const severity = this.getAttackSeverity(attackType);

    const isEncryption = /Ransomware|Malware/i.test(attackType);
    const isDatabase = /SQL Injection|Database|Server/i.test(attackType);
    const isAccount = /Account Takeover|Credential|Identity/i.test(attackType);
    const isAccess = /Unauthorized Access|Privilege Escalation|Backdoor/i.test(attackType);

    if (isEncryption) {
      steps.push('Restore systems from clean backups (prior to infection)');
      steps.push('Verify backup integrity before restoration');
      steps.push('Rebuild systems from known-good installation media');
      steps.push('Update all software and security patches');
    }

    if (isDatabase) {
      steps.push('Restore database from clean backup');
      steps.push('Audit all database access and modifications');
      steps.push('Update all database passwords and credentials');
      steps.push('Implement database activity monitoring');
    }

    if (isAccount) {
      steps.push('Reset compromised account passwords');
      steps.push('Review account activity logs for unauthorized access');
      steps.push('Remove unauthorized linked accounts or devices');
      steps.push('Monitor credit reports for new fraudulent accounts');
    }

    if (isAccess) {
      steps.push('Audit all user and service accounts');
      steps.push('Remove unauthorized accounts and permissions');
      steps.push('Reset credentials for all privileged accounts');
      steps.push('Review and tighten access control policies');
    }

    // For critical incidents
    if (riskScore >= 75) {
      steps.push('Conduct full forensic investigation');
      steps.push('Identify attack vectors and root cause');
      steps.push('Review security logs from last 90 days');
    }

    return steps.length > 0 ? steps : [
      'Restore systems from clean backups',
      'Update and patch all software',
      'Change all credentials and tokens',
      'Monitor for reinfection indicators'
    ];
  }

  /**
   * Generate long-term prevention steps
   * @param {string} attackType - Attack type
   * @param {number} riskScore - Risk score
   * @returns {Array} Prevention and hardening steps
   */
  static generatePreventionSteps(attackType, riskScore) {
    const steps = [];
    const severity = this.getAttackSeverity(attackType);

    const isNetwork = /DDoS|MITM|Packet Sniffing|ARP Spoofing|DNS Spoofing/i.test(attackType);
    const isApplication = /XSS|CSRF|Injection|API Abuse/i.test(attackType);
    const isPhishing = /Phishing|Vishing|Social Engineering|Business Email/i.test(attackType);
    const isInfrastructure = /Privilege Escalation|Rootkit|Backdoor|Buffer Overflow|Heap Overflow/i.test(attackType);
    const isAuthentication = /Brute Force|Credential Stuffing|Password Spray/i.test(attackType);

    // Network-based prevention
    if (isNetwork) {
      steps.push('Implement network segmentation and firewalls');
      steps.push('Deploy DDoS mitigation services');
      steps.push('Use VPN for sensitive communications');
      steps.push('Monitor network traffic for anomalies');
      steps.push('Implement encrypted protocols (HTTPS, TLS, SFTP)');
    }

    // Application-based prevention
    if (isApplication) {
      steps.push('Implement input validation and output encoding');
      steps.push('Use parameterized queries and prepared statements');
      steps.push('Deploy Web Application Firewall (WAF)');
      steps.push('Regular security code reviews and testing');
      steps.push('Keep frameworks and libraries updated');
    }

    // Phishing and social engineering
    if (isPhishing) {
      steps.push('Implement email authentication (DMARC, SPF, DKIM)');
      steps.push('Deploy email filtering and anti-phishing tools');
      steps.push('Conduct regular security awareness training');
      steps.push('Enable multi-factor authentication (MFA)');
      steps.push('Create incident reporting procedures');
    }

    // Infrastructure hardening
    if (isInfrastructure) {
      steps.push('Apply security patches immediately');
      steps.push('Implement principle of least privilege');
      steps.push('Use address space layout randomization (ASLR)');
      steps.push('Deploy endpoint detection and response (EDR)');
      steps.push('Regular vulnerability scans and penetration testing');
    }

    // Authentication security
    if (isAuthentication) {
      steps.push('Implement account lockout policies');
      steps.push('Use strong password requirements');
      steps.push('Deploy multi-factor authentication');
      steps.push('Monitor for suspicious login patterns');
      steps.push('Use password managers for credential management');
    }

    // General prevention applicable to all
    steps.push('Maintain regular backup and disaster recovery plans');
    steps.push('Keep all software and systems patched');
    steps.push('Implement comprehensive logging and monitoring');
    steps.push('Schedule regular security audits');

    return [...new Set(steps)]; // Remove duplicates
  }

  /**
   * Get organizational impact based on attack type
   * @param {string} attackType - Attack type
   * @param {number} riskScore - Risk score
   * @returns {Object} Impact assessment
   */
  static getImpactAssessment(attackType, riskScore) {
    const impacts = {
      availability: 0,
      confidentiality: 0,
      integrity: 0,
      financial: 0,
      reputational: 0
    };

    // Determine impact categories based on attack type
    const availability = /DDoS|Denial of Service|Ransomware|Malware|Outage/i.test(attackType);
    const confidentiality = /Data Exfiltration|Privacy|Information Disclosure|Credential|Identity|Phishing/i.test(attackType);
    const integrity = /SQL Injection|Buffer Overflow|Malware|Logic Bomb|Tampering/i.test(attackType);
    const financial = /Online Fraud|BEC|Identity Theft|Ransomware|Unauthorized Access/i.test(attackType);
    const reputational = /Defacement|Data Breach|Cyber Harassment|Privacy Violation/i.test(attackType);

    // Impact scores normalized to 0-1 (0-100%)
    const baseImpact = Math.min(1, riskScore / 100);
    
    if (availability) impacts.availability = baseImpact;
    if (confidentiality) impacts.confidentiality = baseImpact;
    if (integrity) impacts.integrity = baseImpact;
    if (financial) impacts.financial = baseImpact;
    if (reputational) impacts.reputational = baseImpact;

    return impacts;
  }

  /**
   * Generate reporting guidance based on attack type
   * @param {string} attackType - Attack type
   * @param {number} riskScore - Risk score
   * @returns {Array} Reporting contacts and procedures
   */
  static generateReportingGuidance(attackType, riskScore) {
    const reporting = [];

    const isFinancial = /Online Fraud|BEC|Account Takeover|Ransomware|Credential/i.test(attackType);
    const isPersonal = /Identity Theft|Privacy|Personal Information/i.test(attackType);
    const isDataBreach = /Data Exfiltration|Privacy Violation|Information Disclosure/i.test(attackType);
    const isCriminal = /Ransomware|APT|Insider Threat|Malware|Backdoor/i.test(attackType);

    if (isFinancial) {
      reporting.push('Contact your bank/credit card company immediately');
      reporting.push('File report with financial institutions affected');
    }

    if (isPersonal) {
      reporting.push('Place fraud alert with credit bureaus (Equifax, Experian, TransUnion)');
      reporting.push('Consider credit freeze on credit reports');
      reporting.push('Monitor credit reports for new accounts');
    }

    if (isDataBreach) {
      reporting.push('Report to relevant data protection authority (if in India: notify MEITY)');
      reporting.push('Notify affected individuals per data protection regulations');
    }

    if (isCriminal || riskScore >= 75) {
      reporting.push('File FIR with local Cybercrime Cell / Police');
      reporting.push('Contact India Cyber Crime Coordination Centre (I4C)');
      reporting.push('Report to FBI IC3 if international involvement');
    }

    // Always include general reporting
    reporting.push('Document all incident details and timeline');
    reporting.push('Preserve evidence for law enforcement');

    return [...new Set(reporting)];
  }

  /**
   * Get attack severity level
   * @param {string} attackType - Attack type
   * @returns {string} Severity level
   */
  static getAttackSeverity(attackType) {
    const severity = RiskClassifier.ATTACK_TYPE_SEVERITY[attackType];
    if (severity >= 0.9) return 'Critical';
    if (severity >= 0.75) return 'High';
    if (severity >= 0.5) return 'Medium';
    return 'Low';
  }

  /**
   * Generate comprehensive RAG recommendation combining all strategies
   * @param {Object} incidentData - Incident details
   * @returns {Object} Comprehensive prevention and response plan
   */
  static generateComprehensiveRAG(incidentData) {
    const {
      attack_type = 'Unknown Attack',
      risk_score = 50,
      risk_level = 'Medium',
      evidence_summary = '',
      amount_involved = 0,
      location = 'India',
      user_role = 'individual'
    } = incidentData;

    // Verify attack type is in RiskClassifier
    if (!RiskClassifier.ATTACK_TYPE_SEVERITY[attack_type]) {
      return {
        error: 'Unknown attack type',
        suggestion: 'Please provide more specific details about the incident'
      };
    }

    const immediateSteps = this.generateImmediateSteps(attack_type, risk_score);
    const recoverySteps = this.generateRecoverySteps(attack_type, risk_score);
    const preventionSteps = this.generatePreventionSteps(attack_type, risk_score);
    const reportingGuidance = this.generateReportingGuidance(attack_type, risk_score);
    const impactAssessment = this.getImpactAssessment(attack_type, risk_score);

    return {
      attack_type,
      risk_score,
      risk_level,
      severity: this.getAttackSeverity(attack_type),
      generated_at: new Date().toISOString(),

      // Organized by timeframe
      immediate_response: {
        title: 'Do This NOW (First 24 hours)',
        icon: 'zap',
        steps: immediateSteps.slice(0, 5),
        timeline: 'URGENT - Next 24 hours'
      },

      short_term_recovery: {
        title: 'Recovery (1-7 days)',
        icon: 'tool',
        steps: recoverySteps.slice(0, 5),
        timeline: 'This week'
      },

      medium_term_hardening: {
        title: 'System Hardening (1-4 weeks)',
        icon: 'shield',
        steps: preventionSteps.slice(0, 5),
        timeline: 'Next month'
      },

      long_term_prevention: {
        title: 'Long-Term Prevention (Ongoing)',
        icon: 'target',
        steps: preventionSteps.slice(5),
        timeline: 'Continuous improvement'
      },

      // Impact and reporting
      impact_assessment: {
        ...impactAssessment,
        summary: `This ${risk_level.toLowerCase()}-risk incident affects ${Object.entries(impactAssessment)
          .filter(([, val]) => val > 0)
          .map(([key]) => key)
          .join(', ') || 'various business areas'}`
      },

      reporting_guidance: reportingGuidance,

      // User-specific guidance
      user_guidance: {
        role: user_role,
        location: location,
        context: this.getContextualGuidance(attack_type, user_role, location)
      },

      // Complete action list for reference
      all_steps: {
        immediate: immediateSteps,
        recovery: recoverySteps,
        prevention: preventionSteps,
        reporting: reportingGuidance
      }
    };
  }

  /**
   * Get contextual guidance based on user role and location
   * @param {string} attackType - Attack type
   * @param {string} userRole - Individual, business, enterprise
   * @param {string} location - User location
   * @returns {Array} Context-specific guidance
   */
  static getContextualGuidance(attackType, userRole, location) {
    const guidance = [];

    if (userRole === 'individual') {
      guidance.push('As an individual, prioritize personal financial security');
      guidance.push('Monitor credit reports for fraud');
      guidance.push('Consider identity theft protection services');
    } else if (userRole === 'small_business') {
      guidance.push('Notify your business insurance provider');
      guidance.push('Assess impact on customer data and notify if needed');
      guidance.push('Review business continuity plans');
    } else if (userRole === 'enterprise') {
      guidance.push('Activate incident response team');
      guidance.push('Brief board/executive leadership');
      guidance.push('Engage external cybersecurity incident responders');
      guidance.push('Coordinate with legal and PR teams');
    }

    if (location === 'India') {
      guidance.push('Consider reporting to local Police Cybercrime Cell');
      guidance.push('Review MEITY guidelines for data security');
      guidance.push('Check if RBI/regulatory reporting required');
    }

    return guidance;
  }
}

module.exports = DynamicRAG;
