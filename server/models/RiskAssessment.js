const mongoose = require('mongoose');
const { ATTACK_TYPES } = require('../constants/attackTypes');

const RiskAssessmentSchema = new mongoose.Schema({
  incident_id: { type: Number, required: true, unique: true, index: true },
  crime_type: { 
    type: String, 
    enum: ATTACK_TYPES,
    required: true,
    index: true
  },
  risk_level: { 
    type: String, 
    enum: ['Low', 'Medium', 'High'], 
    required: true,
    index: true
  },
  risk_score: { 
    type: Number, 
    required: true, 
    min: 0, 
    max: 100,
    index: true
  },
  attack_severity: { 
    type: Number, 
    min: 0,
    default: 0
  },
  amount_impact: { 
    type: Number, 
    min: 0,
    default: 0
  },
  evidence_quality: { 
    type: Number, 
    min: 0,
    default: 0
  },
  confidence_score: { 
    type: Number, 
    min: 0, 
    max: 100,
    default: 0
  },
  evidence_status: { 
    type: String, 
    enum: ['complete', 'incomplete'], 
    required: true,
    index: true
  },
  assessment_factors: { 
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  recommendations: [String],
  created_at: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('RiskAssessment', RiskAssessmentSchema);
