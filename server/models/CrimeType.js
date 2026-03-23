const mongoose = require('mongoose');

const CrimeTypeSchema = new mongoose.Schema({
  crime_type_id: { type: Number, required: true, unique: true, index: true },
  name: { 
    type: String, 
    required: true, 
    unique: true,
    enum: ['Phishing Scam', 'Ransomware Attack', 'Online Fraud', 'Identity Theft', 'Cyber Harassment', 'Other']
  },
  description: { type: String },
  min_risk_score: { type: Number, min: 0, max: 100 },
  max_risk_score: { type: Number, min: 0, max: 100 },
  typical_risk_level: { 
    type: String, 
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  keywords: [{ type: String }],
  is_active: { type: Boolean, default: true, index: true },
}, { timestamps: true });

module.exports = mongoose.model('CrimeType', CrimeTypeSchema);
