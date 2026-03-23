const express = require('express');
const router = express.Router();
const Report = require('../models/Report');

// POST /api/reports - create a report record
router.post('/', async (req, res, next) => {
  try {
    const { incident_id, attack_type, classification_confidence } = req.body;
    if (!incident_id || !attack_type || typeof classification_confidence === 'undefined') {
      return res.status(400).json({ error: 'incident_id, attack_type and classification_confidence are required' });
    }

    const report = new Report({
      incident_id: Number(incident_id),
      attack_type,
      classification_confidence: Number(classification_confidence),
    });

    const saved = await report.save();
    res.json({ report_id: saved._id, incident_id: saved.incident_id, attack_type: saved.attack_type, classification_confidence: saved.classification_confidence });
  } catch (err) {
    console.error('Error creating report:', err.message);
    next(err);
  }
});

// GET /api/reports/:incidentId - get reports for an incident
router.get('/:incidentId', async (req, res, next) => {
  try {
    const { incidentId } = req.params;
    const reports = await Report.find({ incident_id: Number(incidentId) }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    console.error('Error fetching reports:', err.message);
    next(err);
  }
});

module.exports = router;
