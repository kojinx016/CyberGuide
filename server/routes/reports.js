const express = require('express');
const router = express.Router();
const Report = require('../models/Report');
const fs = require('fs');
const path = require('path');

const reportsDirectory = path.join(__dirname, '..', 'data', 'reports');

const sanitizeFileName = (value) => String(value || 'incident-report.pdf').replace(/[^a-zA-Z0-9._-]+/g, '-');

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

// POST /api/reports/:incidentId/pdf - store generated PDF for an incident report
router.post('/:incidentId/pdf', async (req, res, next) => {
  try {
    const { incidentId } = req.params;
    const { pdf_base64, file_name } = req.body;

    if (!pdf_base64) {
      return res.status(400).json({ error: 'pdf_base64 is required' });
    }

    const report = await Report.findOne({ incident_id: Number(incidentId) }).sort({ createdAt: -1 });
    if (!report) {
      return res.status(404).json({ error: 'No report found for this incident' });
    }

    fs.mkdirSync(reportsDirectory, { recursive: true });

    const sanitizedBaseName = sanitizeFileName(file_name || `incident-${incidentId}.pdf`);
    const storedFileName = `${Date.now()}-${sanitizedBaseName.endsWith('.pdf') ? sanitizedBaseName : `${sanitizedBaseName}.pdf`}`;
    const absolutePath = path.join(reportsDirectory, storedFileName);
    const base64Payload = String(pdf_base64).includes(',') ? String(pdf_base64).split(',').pop() : String(pdf_base64);

    fs.writeFileSync(absolutePath, Buffer.from(base64Payload, 'base64'));

    report.pdf_path = `/reports-files/${storedFileName}`;
    report.pdf_file_name = storedFileName;
    report.pdf_generated_at = new Date();
    await report.save();

    res.json({
      incident_id: report.incident_id,
      pdf_path: report.pdf_path,
      pdf_file_name: report.pdf_file_name,
      pdf_generated_at: report.pdf_generated_at,
    });
  } catch (err) {
    console.error('Error storing report PDF:', err.message);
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
