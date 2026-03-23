const mongoose = require('mongoose');

const RiskLevelSchema = new mongoose.Schema({
  level_id: { type: Number, required: true, unique: true, index: true },
  level_name: { 
    type: String, 
    required: true, 
    unique: true,
    enum: ['Low', 'Medium', 'High']
  },
  score_range_min: { type: Number, required: true, min: 0, max: 100 },
  score_range_max: { type: Number, required: true, min: 0, max: 100 },
  color_code: { type: String },
  severity_description: { type: String },
  recommended_actions: [{ type: String }],
  is_active: { type: Boolean, default: true, index: true },
}, { timestamps: true });

module.exports = mongoose.model('RiskLevel', RiskLevelSchema);
