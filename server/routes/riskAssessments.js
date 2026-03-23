const express = require('express');
const RiskAssessment = require('../models/RiskAssessment');

const router = express.Router();

// GET /api/risk-assessments - Fetch all risk assessments
router.get('/', async (req, res, next) => {
  try {
    const assessments = await RiskAssessment.find().sort({ createdAt: -1 }).lean();
    console.log(`Fetched ${assessments.length} risk assessments from MongoDB`);
    res.json(assessments);
  } catch (err) {
    console.error('Error fetching risk assessments:', err.message);
    next(err);
  }
});

// GET /api/risk-assessments/:incident_id - Fetch risk assessment by incident ID
router.get('/:incident_id', async (req, res, next) => {
  try {
    const { incident_id } = req.params;
    const assessment = await RiskAssessment.findOne({ incident_id: Number(incident_id) }).lean();
    
    if (!assessment) {
      return res.status(404).json({ error: 'Risk assessment not found' });
    }
    
    console.log(`Fetched risk assessment for incident ${incident_id}`);
    res.json(assessment);
  } catch (err) {
    console.error('Error fetching risk assessment:', err.message);
    next(err);
  }
});

// POST /api/risk-assessments - Save risk assessment to MongoDB
router.post('/', async (req, res, next) => {
  try {
    const { incident_id, crime_type, risk_level, risk_score, evidence_status } = req.body;

    // Validate required fields
    if (!incident_id || !crime_type || !risk_level || risk_score === undefined || !evidence_status) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    console.log('Saving risk assessment to MongoDB:', { incident_id, crime_type, risk_level });

    const assessment = new RiskAssessment({
      incident_id: Number(incident_id),
      crime_type,
      risk_level,
      risk_score: Number(risk_score),
      evidence_status,
    });

    const saved = await assessment.save();
    console.log('Risk assessment saved successfully for incident:', saved.incident_id);
    res.status(201).json(saved);
  } catch (err) {
    console.error('Error saving risk assessment:', err.message);
    next(err);
  }
});

// PUT /api/risk-assessments/:incident_id - Update risk assessment
router.put('/:incident_id', async (req, res, next) => {
  try {
    const { incident_id } = req.params;
    const { crime_type, risk_level, risk_score, evidence_status } = req.body;

    console.log('Updating risk assessment for incident:', incident_id);

    const updated = await RiskAssessment.findOneAndUpdate(
      { incident_id: Number(incident_id) },
      {
        crime_type,
        risk_level,
        risk_score: Number(risk_score),
        evidence_status,
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Risk assessment not found' });
    }

    console.log('Risk assessment updated successfully for incident:', incident_id);
    res.json(updated);
  } catch (err) {
    console.error('Error updating risk assessment:', err.message);
    next(err);
  }
});

// DELETE /api/risk-assessments/:incident_id - Delete risk assessment
router.delete('/:incident_id', async (req, res, next) => {
  try {
    const { incident_id } = req.params;

    console.log('Deleting risk assessment for incident:', incident_id);

    const deleted = await RiskAssessment.findOneAndDelete({ incident_id: Number(incident_id) });

    if (!deleted) {
      return res.status(404).json({ error: 'Risk assessment not found' });
    }

    console.log('Risk assessment deleted successfully for incident:', incident_id);
    res.json({ success: true, message: 'Risk assessment deleted' });
  } catch (err) {
    console.error('Error deleting risk assessment:', err.message);
    next(err);
  }
});

module.exports = router;
