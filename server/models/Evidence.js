const mongoose = require('mongoose');

const EvidenceSchema = new mongoose.Schema({
  evidence_id: { type: Number, required: true, unique: true, index: true },
  incident_id: { type: Number, required: true, index: true },
  type: { type: String, enum: ['screenshot', 'file', 'text'], default: 'screenshot' },
  path: { type: String, default: '' },
  content: { type: String, default: '' },
  transaction_id: { type: String, default: '' },
  suspicious_phone_number: { type: String, default: '' },
  suspicious_url: { type: String, default: '' },
  analysis_summary: { type: String, default: '' },
}, { timestamps: true });

// Ensure a unique index on evidence_id
EvidenceSchema.index({ evidence_id: 1 }, { unique: true });
EvidenceSchema.index({ incident_id: 1 });

module.exports = mongoose.model('Evidence', EvidenceSchema);
