const express = require('express');
const router = express.Router();
const Incident = require('../models/Incident');
const Evidence = require('../models/Evidence');
const Report = require('../models/Report');
const RiskAssessment = require('../models/RiskAssessment');
const RiskClassifier = require('../models/RiskClassifier');
const mongoose = require('mongoose');
const dataStore = require('../dataStore');

// Helper function to calculate comprehensive risk assessment
const calculateComprehensiveRisk = async (incident, evidence) => {
  try {
    // Get evidence summary if available
    let evidenceSummary = '';
    let evidencePresent = false;
    if (evidence) {
      evidenceSummary = evidence.analysis_summary || '';
      evidencePresent = Boolean(evidence.content || evidence.path || evidence.transaction_id || evidence.suspicious_phone_number || evidence.suspicious_url);
    }

    // Use attack type as-is - RiskClassifier handles all 50+ attack types
    let attackType = incident.crime_type || 'Unknown Attack';
    
    // If not recognized, try to classify from evidence
    if (!RiskClassifier.ATTACK_TYPE_SEVERITY[attackType]) {
      const classificationResult = RiskClassifier.classifyAttackType(evidenceSummary, attackType);
      attackType = classificationResult.attackType;
      console.log(`🔍 Auto-classified attack type: ${attackType} (confidence: ${classificationResult.confidence}%)`);
    }

    // Prepare data for classifier
    const riskData = {
      attackType: attackType,
      amountInvolved: incident.amount_involved || 0,
      evidencePresent,
      evidenceSummary: evidenceSummary,
      classificationConfidence: incident.classification_confidence || 0
    };

    console.log(`📊 Calculating risk for incident ${incident.incident_id}: attackType=${attackType}, amountInvolved=${riskData.amountInvolved}`);

    // Calculate risk using the classifier
    const riskCalculation = RiskClassifier.calculateRiskScore(riskData);
    
    // Get recommendations
    const recommendations = RiskClassifier.getRecommendations(
      attackType,
      riskCalculation.riskScore
    );

    return {
      riskScore: riskCalculation.riskScore,
      riskLevel: riskCalculation.riskLevel,
      attackType: riskCalculation.attackType,
      factors: riskCalculation.factors,
      recommendations: recommendations,
      evidencePresent: riskData.evidencePresent,
      evidenceQuality: evidenceSummary.length > 0 ? 'high' : 'low'
    };
  } catch (err) {
    console.error('Error in calculateComprehensiveRisk:', err);
    throw err;
  }
};

// POST /api/risk-assessment - Calculate comprehensive risk assessment
router.post('/', async (req, res, next) => {
  try {
    const { incident_id, evidence_id } = req.body;

    if (!incident_id) {
      return res.status(400).json({ error: 'incident_id is required' });
    }

    console.log(`Calculating comprehensive risk assessment for incident ${incident_id}`);

    // Get incident data
    let incident = null;
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      incident = await Incident.findOne({ incident_id: Number(incident_id) });
    } else {
      incident = await dataStore.findFileIncidentById(Number(incident_id));
    }
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    // Get evidence data
    let evidence = null;
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      evidence = await Evidence.findOne({ incident_id: Number(incident_id) }).maxTimeMS(5000).catch(err => {
        console.warn('⚠️ Could not fetch evidence from MongoDB:', err.message);
        return null;
      });
    } else {
      console.log('⚠️ MongoDB not connected; skipping evidence fetch');
    }

    // Calculate comprehensive risk using classifier
    const riskAssessment = await calculateComprehensiveRisk(incident, evidence);

    console.log(`Risk assessment for incident ${incident_id}:`, riskAssessment);

    // Update incident with risk scores and level
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      incident.crime_type = riskAssessment.attackType;
      incident.risk_score = riskAssessment.riskScore;
      incident.final_risk_score = riskAssessment.riskScore;
      incident.final_risk_level = riskAssessment.riskLevel;
      incident.evidence_status = riskAssessment.evidencePresent ? 'complete' : 'incomplete';
      await incident.save();

      // Save or update risk assessment record
      let riskRecord = await RiskAssessment.findOne({ incident_id: Number(incident_id) });
      if (!riskRecord) {
        riskRecord = new RiskAssessment({
          incident_id: Number(incident_id),
          crime_type: riskAssessment.attackType,
          risk_level: riskAssessment.riskLevel,
          risk_score: riskAssessment.riskScore,
          attack_severity: parseFloat(riskAssessment.factors.attackSeverity),
          amount_impact: parseFloat(riskAssessment.factors.amountImpact),
          evidence_quality: parseFloat(riskAssessment.factors.evidenceQuality),
          confidence_score: incident.classification_confidence,
          evidence_status: riskAssessment.evidencePresent ? 'complete' : 'incomplete',
          assessment_factors: riskAssessment.factors,
          recommendations: riskAssessment.recommendations
        });
      } else {
        riskRecord.crime_type = riskAssessment.attackType;
        riskRecord.risk_level = riskAssessment.riskLevel;
        riskRecord.risk_score = riskAssessment.riskScore;
        riskRecord.attack_severity = parseFloat(riskAssessment.factors.attackSeverity);
        riskRecord.amount_impact = parseFloat(riskAssessment.factors.amountImpact);
        riskRecord.evidence_quality = parseFloat(riskAssessment.factors.evidenceQuality);
        riskRecord.confidence_score = incident.classification_confidence;
        riskRecord.evidence_status = riskAssessment.evidencePresent ? 'complete' : 'incomplete';
        riskRecord.assessment_factors = riskAssessment.factors;
        riskRecord.recommendations = riskAssessment.recommendations;
      }
      await riskRecord.save();
    } else {
      const updated = await dataStore.updateFileIncident(Number(incident_id), {
        final_risk_level: riskAssessment.riskLevel,
        final_risk_score: riskAssessment.riskScore,
        evidence_status: riskAssessment.evidencePresent ? 'complete' : 'incomplete'
      });
      incident = updated;
    }

    res.json({
      incident_id,
      crime_type: incident.crime_type,
      attack_type: riskAssessment.attackType,
      classification_confidence: incident.classification_confidence,
      amount_involved: incident.amount_involved,
      evidence_present: riskAssessment.evidencePresent,
      evidence_quality: riskAssessment.evidenceQuality,
      final_risk_level: riskAssessment.riskLevel,
      final_risk_score: riskAssessment.riskScore,
      risk_factors: riskAssessment.factors,
      recommendations: riskAssessment.recommendations,
      note: 'Risk assessment (0-100 scale) based on attack severity, financial impact, evidence quality, and classification confidence.'
    });
  } catch (err) {
    console.error('Error calculating risk assessment:', err.message);
    next(err);
  }
});

// GET /api/risk-assessment/:incidentId - Get risk assessment for an incident
router.get('/:incidentId', async (req, res, next) => {
  try {
    const { incidentId } = req.params;

    // Get incident data
    let incident = null;
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      incident = await Incident.findOne({ incident_id: Number(incidentId) });
    } else {
      incident = await dataStore.findFileIncidentById(Number(incidentId));
    }
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    // Get evidence data
    let evidence = null;
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      evidence = await Evidence.findOne({ incident_id: Number(incidentId) }).maxTimeMS(5000).catch(err => {
        console.warn('⚠️ Could not fetch evidence from MongoDB:', err.message);
        return null;
      });
    }
    const riskAssessment = await calculateComprehensiveRisk(incident, evidence);

    // Fetch detailed risk record if available
    const riskRecord = await RiskAssessment.findOne({ incident_id: Number(incidentId) });

    res.json({
      incident_id: incident.incident_id,
      crime_type: incident.crime_type,
      attack_type: riskAssessment.attackType,
      classification_confidence: incident.classification_confidence,
      amount_involved: incident.amount_involved,
      evidence_present: riskAssessment.evidencePresent,
      evidence_quality: riskAssessment.evidenceQuality,
      final_risk_level: riskAssessment.riskLevel,
      final_risk_score: riskAssessment.riskScore,
      risk_factors: riskAssessment.factors,
      recommendations: riskAssessment.recommendations,
      ...(riskRecord && { assessment_record: riskRecord })
    });
  } catch (err) {
    console.error('Error fetching risk assessment:', err.message);
    next(err);
  }
});

// GET /api/risk-assessment - Get all risk assessments with statistics
router.get('/', async (req, res, next) => {
  try {
    const riskAssessments = await RiskAssessment.find().sort({ created_at: -1 });

    // Calculate statistics
    const stats = {
      total: riskAssessments.length,
      byLevel: {
        High: riskAssessments.filter(r => r.risk_level === 'High').length,
        Medium: riskAssessments.filter(r => r.risk_level === 'Medium').length,
        Low: riskAssessments.filter(r => r.risk_level === 'Low').length
      },
      averageRiskScore: riskAssessments.length > 0 
        ? (riskAssessments.reduce((sum, r) => sum + r.risk_score, 0) / riskAssessments.length).toFixed(2)
        : 0,
      averageConfidence: riskAssessments.length > 0 
        ? (riskAssessments.reduce((sum, r) => sum + r.confidence_score, 0) / riskAssessments.length).toFixed(2)
        : 0
    };

    res.json({
      statistics: stats,
      assessments: riskAssessments
    });
  } catch (err) {
    console.error('Error fetching risk assessments:', err.message);
    next(err);
  }
});

module.exports = router;
