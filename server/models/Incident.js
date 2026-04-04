const mongoose = require('mongoose');
const { ATTACK_TYPES } = require('../constants/attackTypes');

const IncidentSchema = new mongoose.Schema({
  incident_id: { type: Number, required: true, unique: true, index: true },
  name: { type: String, required: true },
  phone_number: { type: String, required: true },
  incident_date: { type: Date, required: true },
  amount_involved: { type: Number, required: true },
  description: { type: String },
  crime_type: { type: String, enum: ATTACK_TYPES, default: 'Other' },
  classification_confidence: { type: Number, min: 0, max: 100, default: 0 },
  risk_score: { type: Number, min: 0, max: 100, default: 50 },
  final_risk_score: { type: Number, min: 0, max: 100 },
  final_risk_level: { type: String, enum: ['Low', 'Medium', 'High'] },
  evidence_status: { type: String, enum: ['complete', 'incomplete'], default: 'incomplete' },
}, { timestamps: true });

IncidentSchema.index({ incident_id: 1 }, { unique: true });
IncidentSchema.index({ incident_id: 1 });

// Virtual method to calculate risk_level dynamically from risk_score (3NF compliance)
IncidentSchema.virtual('risk_level').get(function() {
  if (this.risk_score >= 70) return 'High';
  if (this.risk_score >= 40) return 'Medium';
  return 'Low';
});

// Ensure virtuals are included when converting to JSON
IncidentSchema.set('toJSON', { virtuals: true });
IncidentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Incident', IncidentSchema);