const express = require('express');
const Incident = require('../models/Incident');
const RiskAssessment = require('../models/RiskAssessment');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { ATTACK_TYPES } = require('../constants/attackTypes');
const { classifyDescriptionWithPython } = require('../services/pythonAttackClassifier');
const { normalizeAttackType } = require('../constants/attackTypes');
const { appendTrainingExample } = require('../services/trainingDataset');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'incidents.json');
const MIN_CLASSIFICATION_CONFIDENCE = 35;
const MIN_PROBABLE_CLASSIFICATION_CONFIDENCE = 15;
const SELF_TRAINING_MIN_CONFIDENCE = 80;

const deriveRiskLevel = (riskScore) => {
  if (riskScore >= 70) return 'High';
  if (riskScore >= 40) return 'Medium';
  return 'Low';
};

async function classifyIncidentDescription(description) {
  const normalizedDescription = String(description || '').trim();

  if (!normalizedDescription) {
    return {
      attackType: 'Unknown Attack',
      confidence: 0,
      rawModelLabel: 'Unknown Attack',
      method: 'skipped-empty-description',
      topPredictions: [],
    };
  }

  try {
    const pythonResult = await classifyDescriptionWithPython(normalizedDescription);
    const confidence = Math.max(0, Math.min(100, Math.round(Number(pythonResult.confidence) || 0)));
    const normalizedAttackType = normalizeAttackType(pythonResult.label);
    const attackType = confidence >= MIN_CLASSIFICATION_CONFIDENCE
      ? normalizedAttackType
      : (confidence >= MIN_PROBABLE_CLASSIFICATION_CONFIDENCE ? normalizedAttackType : 'Unknown Attack');
    const method = confidence >= MIN_CLASSIFICATION_CONFIDENCE
      ? 'python-naive-bayes'
      : (attackType !== 'Unknown Attack' ? 'python-naive-bayes-probable' : 'python-naive-bayes-low-confidence');

    return {
      attackType,
      confidence,
      rawModelLabel: String(pythonResult.label || 'Unknown Attack'),
      method,
      topPredictions: Array.isArray(pythonResult.top_predictions) ? pythonResult.top_predictions : [],
    };
  } catch (error) {
    console.error('Naive Bayes classification failed:', error.message);

    return {
      attackType: 'Unknown Attack',
      confidence: 0,
      rawModelLabel: 'Unknown Attack',
      method: 'python-naive-bayes-error',
      topPredictions: [],
    };
  }
}

async function upsertRiskAssessmentRecord({ incidentId, crimeType, confidenceScore, riskScore, evidenceStatus }) {
  if (!(mongoose.connection && mongoose.connection.readyState === 1)) {
    console.warn('MongoDB not connected; skipping risk assessment persistence');
    return null;
  }

  return RiskAssessment.findOneAndUpdate(
    { incident_id: Number(incidentId) },
    {
      incident_id: Number(incidentId),
      crime_type: crimeType,
      risk_level: deriveRiskLevel(riskScore),
      risk_score: riskScore,
      confidence_score: confidenceScore,
      evidence_status: evidenceStatus,
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );
}

async function captureTrainingFeedback({ description, classification, source }) {
  if (!classification || classification.attackType === 'Unknown Attack') {
    return { added: false, reason: 'unknown-attack-type' };
  }

  if ((Number(classification.confidence) || 0) < SELF_TRAINING_MIN_CONFIDENCE) {
    return { added: false, reason: 'confidence-too-low' };
  }

  try {
    return await appendTrainingExample({
      description,
      attackType: classification.attackType,
      source,
      confidence: classification.confidence,
    });
  } catch (error) {
    console.error('Failed to append training feedback:', error.message);
    return { added: false, reason: 'append-failed', error: error.message };
  }
}

async function ensureDataFile() {
  try {
    await fs.promises.mkdir(DATA_DIR, { recursive: true });
    try {
      await fs.promises.access(DATA_FILE);
    } catch (e) {
      await fs.promises.writeFile(DATA_FILE, JSON.stringify([], null, 2));
    }
  } catch (e) {
    console.warn('Could not ensure data file:', e.message);
  }
}

async function readFileIncidents() {
  await ensureDataFile();
  const raw = await fs.promises.readFile(DATA_FILE, 'utf8');
  try {
    return JSON.parse(raw || '[]');
  } catch (e) {
    return [];
  }
}

async function saveFileIncident(payload) {
  const list = await readFileIncidents();
  const maxId = list.reduce((m, it) => (it.incident_id && it.incident_id > m ? it.incident_id : m), 0);
  const nextId = maxId + 1;
  const record = Object.assign({ incident_id: nextId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, payload);
  list.unshift(record);
  await fs.promises.writeFile(DATA_FILE, JSON.stringify(list, null, 2));
  return record;
}

async function updateFileIncident(incidentId, updates) {
  const list = await readFileIncidents();
  const index = list.findIndex((item) => Number(item.incident_id) === Number(incidentId));

  if (index === -1) {
    return null;
  }

  const record = {
    ...list[index],
    ...updates,
    incident_id: Number(incidentId),
    updatedAt: new Date().toISOString(),
  };

  list[index] = record;
  await fs.promises.writeFile(DATA_FILE, JSON.stringify(list, null, 2));
  return record;
}

const router = express.Router();

// GET /api/incidents - Fetch all incidents from MongoDB
router.get('/', async (req, res, next) => {
  try {
    console.log('Fetching incidents from MongoDB...');
    let incidents = [];
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      incidents = await Incident.find().sort({ createdAt: -1 });
    } else {
      console.log('MongoDB not connected; reading incidents from file');
      incidents = await readFileIncidents();
    }
    console.log(`✅ Fetched ${incidents.length} incidents from MongoDB`);
    
    if (incidents.length === 0) {
      console.warn('⚠️ No incidents found in database');
    } else {
      console.log('First incident ID:', incidents[0].incident_id, 'Name:', incidents[0].name);
    }
    
    res.json(incidents);
  } catch (err) {
    console.error('Error fetching incidents:', err.message);
    next(err);
  }
});

// POST /api/incidents - Save incident to MongoDB
router.post('/', async (req, res, next) => {
  try {
    const { name, phone_number, incident_date, amount_involved, description, crime_type, risk_level, risk_score, evidence_status } = req.body;

    console.log('Saving incident to MongoDB:', { name, phone_number });
    console.log('🔍 Received crime_type:', crime_type);

    const classification = await classifyIncidentDescription(description);
    console.log('🤖 Naive Bayes classification:', classification);

    // Generate a new unique incident_id (simple auto-increment based on max existing id)
    let nextId = 1;
    try {
      const last = await Incident.findOne().sort({ incident_id: -1 }).select('incident_id').lean();
      if (last && last.incident_id) {
        nextId = last.incident_id + 1;
      }
    } catch (e) {
      // MongoDB not connected, just use 1
      const existing = await readFileIncidents();
      const maxId = existing.reduce((m, it) => (it.incident_id && it.incident_id > m ? it.incident_id : m), 0);
      nextId = maxId + 1;
    }

    // Normalize risk_score to 0-100 range
    let riskScoreValue = 50; // default
    if (risk_score !== undefined && risk_score !== null) {
      riskScoreValue = Number(risk_score);
      // If value is < 10, assume it's on 0-10 scale and convert to 0-100
      if (riskScoreValue < 10 && riskScoreValue >= 0) {
        riskScoreValue = Math.round(riskScoreValue * 10);
      }
      // Ensure it's in 0-100 range
      riskScoreValue = Math.max(0, Math.min(100, riskScoreValue));
    }

    // Ensure crime_type is valid
    const normalizedCrimeType = classification.attackType !== 'Unknown Attack'
      ? classification.attackType
      : (ATTACK_TYPES.includes(crime_type) ? crime_type : 'Unknown Attack');
    console.log('✅ Normalized crime_type:', normalizedCrimeType);

    const incident = new Incident({
      incident_id: nextId,
      name: String(name).trim(),
      phone_number: String(phone_number).trim(),
      incident_date: incident_date ? new Date(incident_date) : new Date(),
      amount_involved: Math.max(0, Number(amount_involved) || 0),
      description: description ? String(description).trim() : '',
      crime_type: normalizedCrimeType,
      classification_confidence: classification.confidence,
      risk_score: riskScoreValue,
      evidence_status: evidence_status || 'incomplete',
    });

    let saved;
    try {
      if (mongoose.connection && mongoose.connection.readyState === 1) {
        saved = await incident.save();
      } else {
        // Fallback to file storage when DB is not connected
        console.log('MongoDB not connected; falling back to file storage');
        const payload = incident.toObject ? incident.toObject() : incident;
        // remove _id if present
        delete payload._id;
        saved = await saveFileIncident(payload);
      }
    } catch (e) {
      console.error('Error saving to MongoDB, attempting file fallback:', e.message);
      const payload = incident.toObject ? incident.toObject() : incident;
      delete payload._id;
      saved = await saveFileIncident(payload);
    }
    console.log('Incident saved successfully with ID:', saved.incident_id);
    console.log('Incident _id:', saved._id);
    console.log('Incident name:', saved.name);
    
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      const verify = await Incident.findOne({ incident_id: saved.incident_id }).lean();
      if (verify) {
        console.log('✅ Verification: Incident found in database');
      } else {
        console.warn('⚠️ WARNING: Incident not found in database after save!');
      }
    } else {
      console.log('✅ Verification: Incident saved to file storage');
    }

    let savedRiskAssessment = null;
    try {
      savedRiskAssessment = await upsertRiskAssessmentRecord({
        incidentId: saved.incident_id,
        crimeType: normalizedCrimeType,
        confidenceScore: classification.confidence,
        riskScore: riskScoreValue,
        evidenceStatus: evidence_status || 'incomplete',
      });

      if (savedRiskAssessment) {
        console.log('✅ Risk assessment upserted for incident:', saved.incident_id);
      }
    } catch (riskAssessmentError) {
      console.error('Failed to persist risk assessment after incident save:', riskAssessmentError.message);
    }
    
    res.status(201).json({
      ...((saved.toObject && typeof saved.toObject === 'function') ? saved.toObject() : saved),
      crime_type: normalizedCrimeType,
      classification_confidence: classification.confidence,
      classification_method: classification.method,
      raw_model_label: classification.rawModelLabel,
      top_predictions: classification.topPredictions,
      risk_assessment_saved: Boolean(savedRiskAssessment),
    });
  } catch (err) {
    console.error('Error saving incident:', err.message);
    next(err);
  }
});

// PUT /api/incidents/:id - Update incident details and learn from trusted description changes
router.put('/:id', async (req, res, next) => {
  try {
    const incidentId = Number(req.params.id);

    if (!incidentId) {
      return res.status(400).json({ error: 'Incident ID is required' });
    }

    const existingIncident = mongoose.connection && mongoose.connection.readyState === 1
      ? await Incident.findOne({ incident_id: incidentId })
      : null;
    const existingFileIncident = existingIncident ? null : (await readFileIncidents()).find((item) => Number(item.incident_id) === incidentId);
    const existing = existingIncident || existingFileIncident;

    if (!existing) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    const currentDescription = String(existing.description || '').trim();
    const nextDescription = req.body.description !== undefined
      ? String(req.body.description || '').trim()
      : currentDescription;
    const descriptionChanged = nextDescription !== currentDescription;

    const classification = descriptionChanged
      ? await classifyIncidentDescription(nextDescription)
      : {
          attackType: String(existing.crime_type || 'Unknown Attack'),
          confidence: Math.max(0, Math.min(100, Math.round(Number(existing.classification_confidence) || 0))),
          rawModelLabel: String(existing.crime_type || 'Unknown Attack'),
          method: 'existing-incident-data',
          topPredictions: [],
        };

    let riskScoreValue = existing.risk_score !== undefined ? Number(existing.risk_score) || 0 : 50;
    if (req.body.risk_score !== undefined && req.body.risk_score !== null) {
      riskScoreValue = Number(req.body.risk_score);
      if (riskScoreValue < 10 && riskScoreValue >= 0) {
        riskScoreValue = Math.round(riskScoreValue * 10);
      }
      riskScoreValue = Math.max(0, Math.min(100, riskScoreValue));
    }

    const normalizedCrimeType = descriptionChanged && classification.attackType !== 'Unknown Attack'
      ? classification.attackType
      : (ATTACK_TYPES.includes(req.body.crime_type) ? req.body.crime_type : String(existing.crime_type || 'Unknown Attack'));

    const updatePayload = {
      name: req.body.name !== undefined ? String(req.body.name || '').trim() : existing.name,
      phone_number: req.body.phone_number !== undefined ? String(req.body.phone_number || '').trim() : existing.phone_number,
      incident_date: req.body.incident_date !== undefined
        ? (req.body.incident_date ? new Date(req.body.incident_date) : existing.incident_date)
        : existing.incident_date,
      amount_involved: req.body.amount_involved !== undefined
        ? Math.max(0, Number(req.body.amount_involved) || 0)
        : Number(existing.amount_involved) || 0,
      description: nextDescription,
      crime_type: normalizedCrimeType,
      classification_confidence: descriptionChanged ? classification.confidence : (Number(existing.classification_confidence) || 0),
      risk_score: riskScoreValue,
      evidence_status: req.body.evidence_status || existing.evidence_status || 'incomplete',
    };

    let saved;
    if (existingIncident && mongoose.connection && mongoose.connection.readyState === 1) {
      saved = await Incident.findOneAndUpdate(
        { incident_id: incidentId },
        updatePayload,
        {
          new: true,
          runValidators: true,
        }
      );
    } else {
      saved = await updateFileIncident(incidentId, updatePayload);
    }

    if (!saved) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    let savedRiskAssessment = null;
    try {
      savedRiskAssessment = await upsertRiskAssessmentRecord({
        incidentId,
        crimeType: updatePayload.crime_type,
        confidenceScore: updatePayload.classification_confidence,
        riskScore: updatePayload.risk_score,
        evidenceStatus: updatePayload.evidence_status,
      });
    } catch (riskAssessmentError) {
      console.error('Failed to persist risk assessment after incident update:', riskAssessmentError.message);
    }

    const trainingFeedback = descriptionChanged
      ? await captureTrainingFeedback({
          description: nextDescription,
          classification,
          source: 'incident-description-update',
        })
      : { added: false, reason: 'description-unchanged' };

    res.json({
      ...((saved.toObject && typeof saved.toObject === 'function') ? saved.toObject() : saved),
      crime_type: updatePayload.crime_type,
      classification_confidence: updatePayload.classification_confidence,
      classification_method: classification.method,
      raw_model_label: classification.rawModelLabel,
      top_predictions: classification.topPredictions,
      risk_assessment_saved: Boolean(savedRiskAssessment),
      training_example_added: Boolean(trainingFeedback.added),
      training_feedback: trainingFeedback,
    });
  } catch (err) {
    console.error('Error updating incident:', err.message);
    next(err);
  }
});

// POST /api/incidents/seed/generate - Generate sample test data in MongoDB
router.post('/seed/generate', async (req, res, next) => {
  try {
    const testIncidents = [
      {
        name: "Rajesh Kumar",
        phone_number: "9876543210",
        incident_date: new Date("2025-01-15"),
        amount_involved: 5000,
        description: "Received a phishing email asking to verify bank details. I clicked the link and entered my credentials. Later, I noticed unauthorized transactions of Rs 5000 from my account.",
        crime_type: "Phishing Scam",
        risk_level: "High",
        risk_score: 85,
        evidence_status: "incomplete"
      },
      {
        name: "Priya Singh",
        phone_number: "8765432109",
        incident_date: new Date("2025-01-20"),
        amount_involved: 12500,
        description: "Got a fake SMS about a package delivery and was asked to verify OTP. I shared the OTP thinking it was legitimate. Within hours, Rs 12500 was deducted from my account through UPI.",
        crime_type: "Phishing Scam",
        risk_level: "High",
        risk_score: 90,
        evidence_status: "complete"
      },
      {
        name: "Amit Patel",
        phone_number: "7654321098",
        incident_date: new Date("2025-02-01"),
        amount_involved: 25000,
        description: "Received a call from someone claiming to be from my bank asking for verification. They convinced me to share my account details. Rs 25000 was transferred without my knowledge.",
        crime_type: "Identity Theft",
        risk_level: "High",
        risk_score: 95,
        evidence_status: "incomplete"
      },
      {
        name: "Neha Gupta",
        phone_number: "9123456789",
        incident_date: new Date("2025-02-03"),
        amount_involved: 8500,
        description: "Downloaded a shopping app that asked for banking permissions. Few days later, I noticed multiple unauthorized transactions. Total loss: Rs 8500",
        crime_type: "Online Fraud",
        risk_level: "High",
        risk_score: 88,
        evidence_status: "complete"
      },
      {
        name: "Vikram Sharma",
        phone_number: "8912345678",
        incident_date: new Date("2025-02-04"),
        amount_involved: 15000,
        description: "Clicked on a suspicious link in a WhatsApp message about winning a prize. It led to a fake login page where I entered my credentials. Rs 15000 was stolen from my account.",
        crime_type: "Phishing Scam",
        risk_level: "High",
        risk_score: 92,
        evidence_status: "incomplete"
      },
      {
        name: "Sneha Desai",
        phone_number: "7891234567",
        incident_date: new Date("2025-02-05"),
        amount_involved: 3200,
        description: "Received an email about password reset from my email provider. I verified it was a phishing attempt but by then Rs 3200 was transferred from my account.",
        crime_type: "Phishing Scam",
        risk_level: "Medium",
        risk_score: 72,
        evidence_status: "complete"
      }
    ];

    const createdIncidents = [];
    
    for (const incidentData of testIncidents) {
      const last = await Incident.findOne().sort({ incident_id: -1 }).select('incident_id').lean();
      const nextId = last && last.incident_id ? last.incident_id + 1 : 1;

      const incident = new Incident({
        incident_id: nextId,
        ...incidentData
      });

      const saved = await incident.save();
      createdIncidents.push(saved);
    }

    console.log(`Successfully created ${createdIncidents.length} test incidents in MongoDB`);
    
    res.status(201).json({
      success: true,
      message: `Successfully created ${createdIncidents.length} test incidents`,
      incidents: createdIncidents
    });
  } catch (err) {
    console.error('Error seeding incidents:', err.message);
    next(err);
  }
});

// DELETE /api/incidents/:id - Delete incident by ID
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const incidentId = Number(id);

    if (!incidentId) {
      return res.status(400).json({ error: 'Incident ID is required' });
    }

    console.log(`Deleting incident with ID: ${incidentId}`);

    // Try to delete from MongoDB
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      const Evidence = require('../models/Evidence');
      
      // Delete associated evidence first
      const deletedEvidence = await Evidence.deleteMany({ incident_id: incidentId });
      if (deletedEvidence.deletedCount > 0) {
        console.log(`✅ Deleted ${deletedEvidence.deletedCount} evidence entries for incident ${incidentId}`);
      }
      
      // Delete the incident
      const deleted = await Incident.deleteOne({ incident_id: incidentId });
      if (deleted.deletedCount > 0) {
        console.log(`✅ Incident ${incidentId} deleted from MongoDB`);
        return res.status(200).json({ 
          success: true, 
          message: `Incident ${incidentId} and associated evidence deleted successfully` 
        });
      }
    }

    // Fallback to file storage
    const incidents = await readFileIncidents();
    const index = incidents.findIndex(inc => inc.incident_id === incidentId);
    
    if (index !== -1) {
      // Also remove evidence from file storage
      try {
        const evidenceFile = path.join(__dirname, '..', 'data', 'evidence.json');
        const evidenceData = await fs.promises.readFile(evidenceFile, 'utf8');
        const evidence = JSON.parse(evidenceData || '[]');
        const filteredEvidence = evidence.filter(e => e.incident_id !== incidentId);
        await fs.promises.writeFile(evidenceFile, JSON.stringify(filteredEvidence, null, 2));
        console.log(`✅ Deleted evidence for incident ${incidentId} from file storage`);
      } catch (err) {
        console.warn('Could not delete evidence from file storage:', err.message);
      }
      
      incidents.splice(index, 1);
      await fs.promises.writeFile(DATA_FILE, JSON.stringify(incidents, null, 2));
      console.log(`✅ Incident ${incidentId} deleted from file storage`);
      return res.status(200).json({ 
        success: true, 
        message: `Incident ${incidentId} and associated evidence deleted successfully` 
      });
    }

    return res.status(404).json({ error: 'Incident not found' });
  } catch (err) {
    console.error('Error deleting incident:', err.message);
    next(err);
  }
});

module.exports = router;