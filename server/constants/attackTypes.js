const ATTACK_TYPES = [
  'Phishing Scam',
  'Ransomware Attack',
  'Online Fraud',
  'Identity Theft',
  'Cyber Harassment',
  'Malware Infection',
  'SQL Injection',
  'DDoS Attack',
  'Social Engineering',
  'Account Takeover',
  'Network Attack',
  'E-commerce Fraud',
  'Investment Scam',
  'OTP Scam',
  'Unknown Attack',
  'Other',
];

const PYTHON_MODEL_LABEL_MAP = {
  Phishing: 'Phishing Scam',
  Ransomware: 'Ransomware Attack',
  Malware: 'Malware Infection',
  'Identity Theft': 'Identity Theft',
  'Social Engineering': 'Social Engineering',
  'Account Takeover': 'Account Takeover',
  'Network Attack': 'Network Attack',
  'E-commerce Fraud': 'E-commerce Fraud',
  'Investment Scam': 'Investment Scam',
  'OTP Scam': 'OTP Scam',
};

const APP_TO_PYTHON_MODEL_LABEL_MAP = {
  'Phishing Scam': 'Phishing',
  'Ransomware Attack': 'Ransomware',
  'Malware Infection': 'Malware',
  'Identity Theft': 'Identity Theft',
  'Social Engineering': 'Social Engineering',
  'Account Takeover': 'Account Takeover',
  'Network Attack': 'Network Attack',
  'E-commerce Fraud': 'E-commerce Fraud',
  'Investment Scam': 'Investment Scam',
  'OTP Scam': 'OTP Scam',
};

const normalizeAttackType = (label) => {
  const normalizedLabel = String(label || '').trim();

  if (!normalizedLabel) {
    return 'Unknown Attack';
  }

  if (ATTACK_TYPES.includes(normalizedLabel)) {
    return normalizedLabel;
  }

  return PYTHON_MODEL_LABEL_MAP[normalizedLabel] || 'Unknown Attack';
};

const toPythonModelLabel = (label) => {
  const normalizedLabel = String(label || '').trim();

  if (!normalizedLabel) {
    return null;
  }

  if (PYTHON_MODEL_LABEL_MAP[normalizedLabel]) {
    return normalizedLabel;
  }

  return APP_TO_PYTHON_MODEL_LABEL_MAP[normalizedLabel] || null;
};

module.exports = {
  ATTACK_TYPES,
  PYTHON_MODEL_LABEL_MAP,
  APP_TO_PYTHON_MODEL_LABEL_MAP,
  normalizeAttackType,
  toPythonModelLabel,
};