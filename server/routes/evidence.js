const express = require('express');
const Evidence = require('../models/Evidence');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const DATA_DIR = path.join(__dirname, '..', 'data');
const EVIDENCE_FILE = path.join(DATA_DIR, 'evidence.json');

async function ensureDataFile() {
  try {
    await fs.promises.mkdir(DATA_DIR, { recursive: true });
    try {
      await fs.promises.access(EVIDENCE_FILE);
    } catch (e) {
      await fs.promises.writeFile(EVIDENCE_FILE, JSON.stringify([], null, 2));
    }
  } catch (e) {
    console.warn('Could not ensure evidence data file:', e.message);
  }
}

async function readFileEvidence() {
  await ensureDataFile();
  const raw = await fs.promises.readFile(EVIDENCE_FILE, 'utf8');
  try {
    return JSON.parse(raw || '[]');
  } catch (e) {
    return [];
  }
}

async function saveFileEvidence(payload) {
  const list = await readFileEvidence();
  const maxId = list.reduce((m, it) => (it.evidence_id && it.evidence_id > m ? it.evidence_id : m), 0);
  const nextId = maxId + 1;
  const record = Object.assign({ evidence_id: nextId, createdAt: new Date().toISOString() }, payload);
  list.unshift(record);
  await fs.promises.writeFile(EVIDENCE_FILE, JSON.stringify(list, null, 2));
  return record;
}

const router = express.Router();

// GET /api/evidence - Fetch all evidence from MongoDB
router.get('/', async (req, res, next) => {
  try {
    let evidence = [];
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      evidence = await Evidence.find().sort({ createdAt: -1 }).lean();
      console.log(`✅ Fetched ${evidence.length} evidence records from MongoDB`);
    } else {
      console.log('MongoDB not connected; reading evidence from file');
      evidence = await readFileEvidence();
      console.log(`✅ Fetched ${evidence.length} evidence records from file`);
    }
    res.json(evidence);
  } catch (err) {
    console.error('Error fetching evidence:', err.message);
    next(err);
  }
});

// GET /api/evidence/incident/:incident_id - Fetch evidence for a specific incident
router.get('/incident/:incident_id', async (req, res, next) => {
  try {
    const { incident_id } = req.params;
    const incidentIdNum = Number(incident_id);
    
    let evidence = [];
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      evidence = await Evidence.find({ incident_id: incidentIdNum }).sort({ createdAt: -1 }).lean();
      console.log(`✅ Fetched ${evidence.length} evidence records for incident ${incidentIdNum} from MongoDB`);
    } else {
      console.log(`MongoDB not connected; reading evidence for incident ${incidentIdNum} from file`);
      const allEvidence = await readFileEvidence();
      evidence = allEvidence.filter(e => e.incident_id === incidentIdNum);
      console.log(`✅ Fetched ${evidence.length} evidence records for incident ${incidentIdNum} from file`);
    }
    res.json(evidence);
  } catch (err) {
    console.error('Error fetching evidence for incident:', err.message);
    next(err);
  }
});

// POST /api/evidence - Save evidence to MongoDB (screenshot-based)
router.post('/', async (req, res, next) => {
  try {
    const { 
      incident_id, 
      screenshots,
      transaction_id, 
      suspicious_phone_number, 
      suspicious_url,
      analysis_summary
    } = req.body;

    // Validate incident_id is provided
    if (!incident_id && incident_id !== 0) {
      console.error('❌ Missing incident_id in evidence request');
      return res.status(400).json({ error: 'incident_id is required' });
    }

    const incidentIdNum = Number(incident_id);
    if (isNaN(incidentIdNum)) {
      console.error('❌ Invalid incident_id:', incident_id);
      return res.status(400).json({ error: 'incident_id must be a valid number' });
    }

    console.log('📸 POST /api/evidence received for incident:', incidentIdNum);
    
    // If no screenshots provided, return success with count 0
    if (!screenshots || !Array.isArray(screenshots) || screenshots.length === 0) {
      console.log('ℹ️ No screenshots to save, returning success with count: 0');
      return res.status(201).json({
        success: true,
        count: 0,
        evidence_id: null,
        records: []
      });
    }

    // Validate that screenshots are valid Base64 strings
    for (let i = 0; i < screenshots.length; i++) {
      if (!screenshots[i] || typeof screenshots[i] !== 'string') {
        console.error(`❌ Screenshot ${i} is invalid or not a string`);
        return res.status(400).json({ error: `Screenshot ${i} must be a valid Base64 string` });
      }
    }

    console.log('✅ Processing', screenshots.length, 'screenshot(s) for incident', incidentIdNum);
    
    const savedRecords = [];
    const isMongoDB = mongoose.connection && mongoose.connection.readyState === 1;
    
    if (isMongoDB) {
      // Save to MongoDB
      for (let i = 0; i < screenshots.length; i++) {
        try {
          const last = await Evidence.findOne().sort({ evidence_id: -1 }).select('evidence_id').lean();
          const nextId = last && last.evidence_id ? last.evidence_id + 1 : 1;
          
          const evidence = new Evidence({
            evidence_id: nextId,
            incident_id: incidentIdNum,
            type: 'screenshot',
            path: `screenshot_${i + 1}`,
            content: screenshots[i], // Base64 data
            transaction_id: transaction_id || '',
            suspicious_phone_number: suspicious_phone_number || '',
            suspicious_url: suspicious_url || '',
            analysis_summary: analysis_summary || '',
          });
          
          const saved = await evidence.save();
          savedRecords.push(saved);
          console.log('  ✓ Screenshot', i + 1, 'saved with ID:', saved.evidence_id);
        } catch (saveErr) {
          console.error(`  ❌ Error saving screenshot ${i + 1} to MongoDB:`, saveErr.message);
          throw saveErr;
        }
      }
    } else {
      // Fall back to file storage
      console.log('⚠️ MongoDB not connected, saving evidence to file storage...');
      for (let i = 0; i < screenshots.length; i++) {
        try {
          const saved = await saveFileEvidence({
            incident_id: incidentIdNum,
            type: 'screenshot',
            path: `screenshot_${i + 1}`,
            content: screenshots[i],
            transaction_id: transaction_id || '',
            suspicious_phone_number: suspicious_phone_number || '',
            suspicious_url: suspicious_url || '',
            analysis_summary: analysis_summary || '',
          });
          savedRecords.push(saved);
          console.log('  ✓ Screenshot', i + 1, 'saved to file with ID:', saved.evidence_id);
        } catch (saveErr) {
          console.error(`  ❌ Error saving screenshot ${i + 1} to file:`, saveErr.message);
          throw saveErr;
        }
      }
    }
    
    console.log('📦 Evidence save complete:', savedRecords.length, 'record(s)');
    res.status(201).json({
      success: true,
      count: savedRecords.length,
      evidence_id: savedRecords[0] ? savedRecords[0].evidence_id : null,
      records: savedRecords
    });
  } catch (err) {
    console.error('❌ Error saving evidence:', err.message);
    next(err);
  }
});

// PUT /api/evidence/:evidence_id - Update evidence
router.put('/:evidence_id', async (req, res, next) => {
  try {
    const { evidence_id } = req.params;
    const { 
      type,
      path,
      content,
      transaction_id, 
      suspicious_phone_number, 
      suspicious_url,
      analysis_summary
    } = req.body;

    const updated = await Evidence.findOneAndUpdate(
      { evidence_id: Number(evidence_id) },
      {
        type: type || undefined,
        path: path || undefined,
        content: content || '',
        transaction_id: transaction_id || '',
        suspicious_phone_number: suspicious_phone_number || '',
        suspicious_url: suspicious_url || '',
        analysis_summary: analysis_summary || '',
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Evidence not found' });
    }

    console.log('Evidence updated successfully:', evidence_id);
    res.json(updated);
  } catch (err) {
    console.error('Error updating evidence:', err.message);
    next(err);
  }
});

// DELETE /api/evidence/:evidence_id - Delete evidence
router.delete('/:evidence_id', async (req, res, next) => {
  try {
    const { evidence_id } = req.params;
    
    const deleted = await Evidence.findOneAndDelete({ evidence_id: Number(evidence_id) });

    if (!deleted) {
      return res.status(404).json({ error: 'Evidence not found' });
    }

    console.log('Evidence deleted successfully:', evidence_id);
    res.json({ message: 'Evidence deleted successfully', deleted });
  } catch (err) {
    console.error('Error deleting evidence:', err.message);
    next(err);
  }
});

module.exports = router;
