const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  incident_id: { type: Number, required: true, index: true },
  attack_type: { type: String, required: true },
  classification_confidence: { type: Number, min: 0, max: 100, required: true },
  risk_score: { type: Number, min: 0, max: 100 },
  image_summary: { type: String, default: '' },
  pdf_path: { type: String, default: '' },
  pdf_file_name: { type: String, default: '' },
  pdf_generated_at: { type: Date, default: null },
}, { timestamps: true });

// Virtual method to calculate risk_level dynamically from risk_score (3NF compliance)
ReportSchema.virtual('risk_level').get(function() {
  if (!this.risk_score) return 'Low';
  if (this.risk_score >= 70) return 'High';
  if (this.risk_score >= 40) return 'Medium';
  return 'Low';
});

ReportSchema.set('toJSON', { virtuals: true });
ReportSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Report', ReportSchema);
