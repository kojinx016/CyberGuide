const express = require('express');
const axios = require('axios');
const router = express.Router();

const { PREVENTION_KNOWLEDGE } = require('../models/PreventionKnowledge');
const RiskClassifier = require('../models/RiskClassifier');
const DynamicRAG = require('../models/DynamicRAG');

const GROQ_CHAT_COMPLETIONS_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_TEXT_MODELS = [
  'llama-3.3-70b-versatile',
  'qwen/qwen3-32b',
  'openai/gpt-oss-20b',
];

const parseJsonObject = (rawText) => {
  const normalized = String(rawText || '').trim();
  if (!normalized) {
    return null;
  }

  try {
    return JSON.parse(normalized);
  } catch (error) {
    const match = normalized.match(/\{[\s\S]*\}/);
    if (!match) {
      return null;
    }

    try {
      return JSON.parse(match[0]);
    } catch (nestedError) {
      return null;
    }
  }
};

const callGroqText = async ({ promptText, maxCompletionTokens = 1500, temperature = 0.3 }) => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('GROQ_API_KEY is not configured');
  }

  let lastError = null;

  for (const modelName of GROQ_TEXT_MODELS) {
    try {
      const response = await axios.post(
        GROQ_CHAT_COMPLETIONS_URL,
        {
          model: modelName,
          messages: [{ role: 'user', content: promptText }],
          max_completion_tokens: maxCompletionTokens,
          temperature,
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data?.choices?.[0]?.message?.content || '';
    } catch (error) {
      lastError = error;
      const statusCode = error?.response?.status;
      if (statusCode === 400 || statusCode === 404) {
        continue;
      }
      throw error;
    }
  }

  throw lastError || new Error('No Groq text model endpoint was available');
};

const buildFallbackSuccessIndicators = ({ riskScore, attackType, evidenceSummary }) => {
  const indicators = [
    'All exposed passwords and access tokens have been reset.',
    'Multi-factor authentication is enabled on affected accounts.',
    'No new unauthorized activity is visible in monitored systems or accounts.',
  ];

  if ((Number(riskScore) || 0) >= 70) {
    indicators.push(`A documented recovery and monitoring plan is active for ${attackType}.`);
  }

  if (String(evidenceSummary || '').trim()) {
    indicators.push('Evidence has been preserved and attached to the incident report.');
  }

  return indicators;
};

const buildLegacyRecommendationShape = ({
  attackType,
  riskScore,
  dynamicRagRecommendations,
  aiAugmentation,
}) => {
  const immediateSteps = dynamicRagRecommendations?.immediate_response?.steps || [];
  const recoverySteps = dynamicRagRecommendations?.short_term_recovery?.steps || [];
  const hardeningSteps = dynamicRagRecommendations?.medium_term_hardening?.steps || [];
  const preventionSteps = dynamicRagRecommendations?.long_term_prevention?.steps || [];
  const reportingGuidance = dynamicRagRecommendations?.reporting_guidance || [];
  const localResources = Array.isArray(aiAugmentation?.local_resources) ? aiAugmentation.local_resources : [];

  return {
    summary: {
      immediate_priority: immediateSteps,
      success_indicators: Array.isArray(aiAugmentation?.success_criteria) && aiAugmentation.success_criteria.length > 0
        ? aiAugmentation.success_criteria
        : buildFallbackSuccessIndicators({
            riskScore,
            attackType,
            evidenceSummary: dynamicRagRecommendations?.impact_assessment?.summary,
          }),
    },
    ai_recommendations: {
      personalized_steps: {
        today: immediateSteps,
        this_week: recoverySteps,
        this_month: hardeningSteps,
        ongoing: preventionSteps,
      },
      recovery_timeline: aiAugmentation?.timeline_estimate
        || [
          dynamicRagRecommendations?.immediate_response?.timeline,
          dynamicRagRecommendations?.short_term_recovery?.timeline,
          dynamicRagRecommendations?.medium_term_hardening?.timeline,
          dynamicRagRecommendations?.long_term_prevention?.timeline,
        ].filter(Boolean).join(' | '),
      warning_signs: Array.isArray(aiAugmentation?.avoid_common_mistakes) ? aiAugmentation.avoid_common_mistakes : [],
      professional_help: {
        when_to_seek: reportingGuidance.length > 0
          ? 'Seek professional help if you cannot contain the incident quickly or if regulated, financial, or identity impact is involved.'
          : '',
        contact_info: {
          cyber_crime_authority: localResources[0] || reportingGuidance.find((item) => /cyber|police|i4c|law enforcement/i.test(item)) || '',
          financial_fraud: localResources[1] || reportingGuidance.find((item) => /bank|financial|credit/i.test(item)) || '',
          cyber_counselor: localResources[2] || '',
        },
      },
    },
    knowledge_base: {
      immediate_steps: immediateSteps,
      recovery_steps: recoverySteps,
      prevention_steps: [...hardeningSteps, ...preventionSteps],
    },
  };
};

/**
 * POST /api/prevention/dynamic-recommendations
 * Generate comprehensive recommendations using DynamicRAG model
 * Works with all 63+ RiskClassifier attack types
 * 
 * Request body:
 * {
 *   attack_type: "Ransomware Attack",
 *   risk_score: 85,
 *   risk_level: "High",
 *   evidence_summary: "...",
 *   amount_involved: 5000000,
 *   location: "India",
 *   user_role: "individual"
 * }
 */
router.post('/dynamic-recommendations', async (req, res, next) => {
  try {
    const {
      attack_type = 'Unknown Attack',
      risk_score = 50,
      risk_level = 'Medium',
      evidence_summary = '',
      amount_involved = 0,
      location = 'India',
      user_role = 'individual'
    } = req.body;

    console.log('[DynamicRAG] Generating recommendations for:', attack_type);

    // Validate attack type is from RiskClassifier
    if (!RiskClassifier.ATTACK_TYPE_SEVERITY[attack_type]) {
      return res.status(400).json({
        error: 'Unknown attack type',
        message: `Attack type "${attack_type}" is not recognized`
      });
    }

    // Generate comprehensive RAG recommendations
    const ragRecommendations = DynamicRAG.generateComprehensiveRAG({
      attack_type,
      risk_score: Math.round(risk_score),
      risk_level,
      evidence_summary,
      amount_involved,
      location,
      user_role
    });

    console.log('[DynamicRAG] ✅ Recommendations generated for:', attack_type);

    res.json({
      success: true,
      data: ragRecommendations,
      generated_at: new Date().toISOString(),
      method: 'dynamic_rag_model'
    });

  } catch (err) {
    console.error('[DynamicRAG] Error:', err.message);
    next(err);
  }
});

/**
 * POST /api/prevention/integrated-analysis
 * Comprehensive endpoint that synchronizes RiskClassifier + DynamicRAG
 * Classification determines attack type → DynamicRAG provides prevention
 * 
 * Request body:
 * {
 *   description: "Detailed incident description",
 *   amount_involved: 500000,
 *   evidence_summary: "Evidence details",
 *   location: "India",
 *   user_role: "individual"
 * }
 * 
 * Returns: Complete analysis + prevention recommendations
 */
router.post('/integrated-analysis', async (req, res, next) => {
  try {
    const {
      description = '',
      amount_involved = 0,
      evidence_summary = '',
      location = 'India',
      user_role = 'individual'
    } = req.body;

    if (!description || description.trim().length < 10) {
      return res.status(400).json({ error: 'Description must be at least 10 characters' });
    }

    console.log('[Integrated Analysis] Starting comprehensive analysis...');

    // Step 1: Use RiskClassifier to identify attack type
    const classificationResult = RiskClassifier.classifyAttackType(description, '');
    
    // If classification fails, return error
    if (classificationResult.attackType === 'Unknown Attack' && classificationResult.confidence < 20) {
      return res.status(400).json({
        error: 'Unable to classify incident',
        message: 'Please provide more specific details about what happened',
        suggestion: 'Try describing: What happened? How did you discover it? What was affected?'
      });
    }

    console.log('[Integrated Analysis] Classification:', classificationResult.attackType);

    // Step 2: Calculate risk score using RiskClassifier
    const riskCalculation = RiskClassifier.calculateRiskScore({
      attackType: classificationResult.attackType,
      amountInvolved: amount_involved,
      evidencePresent: evidence_summary.length > 0,
      evidenceSummary: evidence_summary,
      classificationConfidence: classificationResult.confidence
    });

    console.log('[Integrated Analysis] Risk Score:', riskCalculation.riskScore);

    // Step 3: Generate recommendations using DynamicRAG
    const ragRecommendations = DynamicRAG.generateComprehensiveRAG({
      attack_type: riskCalculation.attackType,
      risk_score: riskCalculation.riskScore,
      risk_level: riskCalculation.riskLevel,
      evidence_summary: evidence_summary,
      amount_involved: amount_involved,
      location: location,
      user_role: user_role
    });

    console.log('[Integrated Analysis] ✅ Analysis complete');

    // Combined response
    const combinedResponse = {
      success: true,
      classification: {
        attack_type: riskCalculation.attackType,
        confidence: riskCalculation.classificationConfidence,
        keyword_support: riskCalculation.keywordMatchBonus
      },
      risk_assessment: {
        risk_score: riskCalculation.riskScore,
        risk_level: riskCalculation.riskLevel,
        factors: riskCalculation.factors
      },
      prevention_plan: ragRecommendations,
      generated_at: new Date().toISOString()
    };

    res.json(combinedResponse);

  } catch (err) {
    console.error('[Integrated Analysis] Error:', err.message);
    next(err);
  }
});

/**
 * POST /api/prevention/generate-recommendations
 * Generate comprehensive personalized recommendations using DynamicRAG + Groq AI
 * Primary: DynamicRAG model for all 63+ RiskClassifier attack types
 * Optional: Groq AI for personalization and local context
 * 
 * Request body:
 * {
 *   attack_type: "Phishing Scam",
 *   risk_level: "High",
 *   risk_score: 75,
 *   evidence_summary: "...",
 *   amount_involved: 50000,
 *   location: "India",
 *   user_role: "individual"
 * }
 * 
 * Returns personalized recommendations from DynamicRAG with optional AI augmentation
 */
router.post('/generate-recommendations', async (req, res, next) => {
  try {
    const {
      attack_type = 'Unknown Attack',
      risk_level = 'Medium',
      risk_score = 50,
      evidence_summary = '',
      amount_involved = 0,
      location = 'India',
      user_role = 'individual' // individual, small_business, enterprise
    } = req.body;

    const normalizedAttackType = RiskClassifier.ATTACK_TYPE_SEVERITY[attack_type]
      ? attack_type
      : 'Unknown Attack';

    console.log('[Generate Recommendations] Request received:', {
      attack_type: normalizedAttackType,
      risk_level,
      risk_score,
      user_role,
      location
    });

    // Step 1: Generate core recommendations using DynamicRAG
    console.log('[DynamicRAG] Generating comprehensive recommendations...');
    
    let dynamicRagRecommendations = {};
    try {
      dynamicRagRecommendations = DynamicRAG.generateComprehensiveRAG({
        attack_type: normalizedAttackType,
        risk_score: Math.round(risk_score),
        risk_level,
        evidence_summary,
        amount_involved,
        location,
        user_role
      });
      console.log('[DynamicRAG] ✅ Recommendations generated successfully');
    } catch (ragErr) {
      console.error('[DynamicRAG] Error:', ragErr.message);
      // Fallback: Use RiskClassifier directly
      console.log('[Fallback] Using RiskClassifier recommendations');
      const riskRecs = RiskClassifier.getRecommendations(normalizedAttackType, risk_score);
      dynamicRagRecommendations = {
        attack_type: normalizedAttackType,
        severity_level: RiskClassifier.ATTACK_TYPE_SEVERITY[normalizedAttackType] || 'Unknown',
        immediate_response: { steps: riskRecs.slice(0, 3), timeline: 'URGENT - Next 24 hours' },
        short_term_recovery: { steps: riskRecs.slice(3, 6), timeline: 'This week' },
        medium_term_hardening: { steps: riskRecs.slice(6, 9), timeline: 'Next month' },
        long_term_prevention: { steps: riskRecs.slice(9, 12), timeline: 'Continuous improvement' },
        impact_assessment: { confidence: 'Medium' }
      };
    }

    if (dynamicRagRecommendations?.error) {
      const riskRecs = RiskClassifier.getRecommendations(normalizedAttackType, risk_score);
      dynamicRagRecommendations = {
        attack_type: normalizedAttackType,
        immediate_response: { steps: riskRecs.slice(0, 3), timeline: 'URGENT - Next 24 hours' },
        short_term_recovery: { steps: riskRecs.slice(3, 6), timeline: 'This week' },
        medium_term_hardening: { steps: riskRecs.slice(6, 9), timeline: 'Next month' },
        long_term_prevention: { steps: riskRecs.slice(9, 12), timeline: 'Continuous improvement' },
        impact_assessment: { summary: 'Fallback recommendations were used because the RAG model could not classify the attack in detail.' },
        reporting_guidance: ['Document all incident details and preserve evidence.'],
        user_guidance: { role: user_role, location, context: [] },
        all_steps: {
          immediate: riskRecs.slice(0, 3),
          recovery: riskRecs.slice(3, 6),
          prevention: riskRecs.slice(6, 12),
          reporting: ['Document all incident details and preserve evidence.'],
        },
      };
    }

    // Step 2: Optional: Augment with Groq for personalization
    const apiKey = process.env.GROQ_API_KEY;
    let aiAugmentation = null;
    let aiSuccess = false;

    if (apiKey) {
      console.log('[Groq AI] GROQ_API_KEY found, attempting personalization...');
      try {
        const promptText = `You are a cybersecurity expert providing personalized guidance. 
Based on this incident profile, provide locally-relevant resources and personalized advice:

Attack Type: ${attack_type}
Risk Level: ${risk_level} (Score: ${risk_score}/100)
User Role: ${user_role}
Location: ${location}
Financial Impact: ₹${amount_involved}

TASK: Provide ONLY these specific items as JSON:
{
  "local_resources": ["Specific resources/contacts in ${location}"],
  "role_specific_advice": ["Specific advice for a ${user_role}"],
  "quick_wins": ["Quick 15-min actions that have highest impact"],
  "avoid_common_mistakes": ["What NOT to do"],
  "timeline_estimate": "Realistic timeline to recover",
  "success_criteria": ["How to know you're secure"]
}

Output ONLY valid JSON, no other text.`;

        const aiResponse = await callGroqText({
          promptText,
          maxCompletionTokens: 1500,
          temperature: 0.3,
        });
        aiAugmentation = parseJsonObject(aiResponse);

        if (aiAugmentation) {
          aiSuccess = true;
          console.log('[Groq AI] ✅ Personalization augmentation successful');
        }
      } catch (aiErr) {
        console.warn('[Groq AI] Augmentation failed, using DynamicRAG only:', aiErr.message);
        aiSuccess = false;
      }
    } else {
      console.log('[Groq AI] API key not configured, using DynamicRAG only');
    }

    // Step 3: Combine DynamicRAG + optional AI augmentation
    const finalRecommendations = {
      attack_type: normalizedAttackType,
      risk_level,
      risk_score: Math.round(risk_score),
      generated_at: new Date().toISOString(),
      method: aiSuccess ? 'dynamic_rag_with_ai_augmentation' : 'dynamic_rag',

      // Core DynamicRAG recommendations organized by timeframe
      prevention_plan: {
        immediate_response: dynamicRagRecommendations.immediate_response || [],
        short_term_recovery: dynamicRagRecommendations.short_term_recovery || [],
        medium_term_hardening: dynamicRagRecommendations.medium_term_hardening || [],
        long_term_prevention: dynamicRagRecommendations.long_term_prevention || []
      },

      // Context and assessment from DynamicRAG
      context: {
        impact_assessment: dynamicRagRecommendations.impact_assessment || {},
        reporting_guidance: dynamicRagRecommendations.reporting_guidance || {},
        user_guidance: dynamicRagRecommendations.user_guidance || {}
      },

      // All steps as reference list
      all_steps_reference: dynamicRagRecommendations.all_steps || []
    };

    // Merge AI augmentation if successful
    if (aiSuccess && aiAugmentation) {
      finalRecommendations.ai_personalization = aiAugmentation;
      finalRecommendations.prevention_plan.local_resources = aiAugmentation.local_resources;
      finalRecommendations.prevention_plan.role_specific = aiAugmentation.role_specific_advice;
      finalRecommendations.prevention_plan.quick_wins = aiAugmentation.quick_wins;
    }

    Object.assign(
      finalRecommendations,
      buildLegacyRecommendationShape({
        attackType: normalizedAttackType,
        riskScore: Math.round(risk_score),
        dynamicRagRecommendations,
        aiAugmentation,
      })
    );

    console.log('[Generate Recommendations] ✅ Complete - returning combined recommendations');
    res.json(finalRecommendations);

  } catch (err) {
    console.error('[Generate Recommendations] Error:', err.message);
    next(err);
  }
});

/**
 * GET /api/prevention/attack-types
 * Get list of all supported attack types from RiskClassifier
 * Now supports 63+ attack types instead of just 8-9 legacy types
 */
router.get('/attack-types', (req, res) => {
  // Use RiskClassifier attack types (63+)
  const attackTypes = Object.entries(RiskClassifier.ATTACK_TYPE_SEVERITY).map(([type, severity]) => ({
    type,
    severity,
    severity_tag: severity >= 0.95 ? 'Critical' : 
                  severity >= 0.85 ? 'Very High' : 
                  severity >= 0.75 ? 'High' : 
                  severity >= 0.50 ? 'Medium' : 'Lower'
  }));

  // Sort by severity (highest first)
  attackTypes.sort((a, b) => b.severity - a.severity);

  res.json({
    total: attackTypes.length,
    attack_types: attackTypes,
    sources: ['RiskClassifier (63+ types)', 'PreventionKnowledge (legacy 8-9 types)'],
    note: 'All attack types are now supported by DynamicRAG model'
  });
});

/**
 * GET /api/prevention/:attack_type
 * Get detailed information about a specific attack type
 * Combines RiskClassifier severity + DynamicRAG pattern information
 */
router.get('/:attack_type', (req, res) => {
  const { attack_type } = req.params;

  // Check if attack type exists in RiskClassifier
  if (!RiskClassifier.ATTACK_TYPE_SEVERITY[attack_type]) {
    return res.status(404).json({ 
      error: `Unknown attack type: ${attack_type}`,
      message: 'Check /attack-types endpoint for supported types'
    });
  }

  const severity = RiskClassifier.ATTACK_TYPE_SEVERITY[attack_type];
  const recommendations = RiskClassifier.getRecommendations(attack_type, 70);

  // Determine severity tag
  let severity_tag = 'Low';
  if (severity >= 0.95) severity_tag = 'Critical';
  else if (severity >= 0.85) severity_tag = 'Very High';
  else if (severity >= 0.75) severity_tag = 'High';
  else if (severity >= 0.50) severity_tag = 'Medium';
  else if (severity >= 0.30) severity_tag = 'Lower';

  // Check if in legacy knowledge base
  const legacyKB = PREVENTION_KNOWLEDGE[attack_type];

  res.json({
    attack_type,
    severity_score: severity,
    severity_tag,
    has_legacy_kb: !!legacyKB,
    legacy_kb: legacyKB || null,
    rag_supported: true,
    model_recommendations: recommendations,
    description: `${attack_type} is a cyber threat with severity level ${severity_tag} (${(severity * 100).toFixed(1)}%)`
  });
});

/**
 * POST /api/prevention/quick-tips
 * Get quick tips for an attack type using DynamicRAG
 * Instant recommendations without AI generation
 */
router.post('/quick-tips', (req, res) => {
  try {
    const { 
      attack_type,
      risk_score = 50 
    } = req.body;

    if (!attack_type) {
      return res.status(400).json({ error: 'attack_type is required' });
    }

    // Check if attack type is valid
    if (!RiskClassifier.ATTACK_TYPE_SEVERITY[attack_type]) {
      return res.status(400).json({ 
        error: `Unknown attack type: ${attack_type}`,
        supported_types: Object.keys(RiskClassifier.ATTACK_TYPE_SEVERITY)
      });
    }

    // Get quick recommendations from RiskClassifier
    const allRecs = RiskClassifier.getRecommendations(attack_type, risk_score);
    
    res.json({
      attack_type,
      risk_score: Math.round(risk_score),
      severity_level: RiskClassifier.ATTACK_TYPE_SEVERITY[attack_type],
      quick_tips: {
        immediate: allRecs.slice(0, 2),
        important: allRecs.slice(2, 4),
        followup: allRecs.slice(4, 6)
      },
      full_list: allRecs,
      rag_model: 'DynamicRAG'
    });
  } catch (err) {
    console.error('[Quick Tips] Error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/prevention/detailed-guide
 * Generate detailed guide using DynamicRAG model
 * Comprehensive timeframe-based recommendations
 */
router.post('/detailed-guide', async (req, res, next) => {
  try {
    const {
      attack_type = 'Unknown Attack',
      risk_score = 50,
      location = 'India',
      user_role = 'individual'
    } = req.body;

    if (!attack_type) {
      return res.status(400).json({ error: 'attack_type is required' });
    }

    // Check if attack type is valid
    if (!RiskClassifier.ATTACK_TYPE_SEVERITY[attack_type]) {
      return res.status(400).json({ 
        error: `Unknown attack type: ${attack_type}`,
        supported_types: Object.keys(RiskClassifier.ATTACK_TYPE_SEVERITY)
      });
    }

    // Generate comprehensive guide using DynamicRAG
    const dynamicGuide = DynamicRAG.generateComprehensiveRAG({
      attack_type,
      risk_score: Math.round(risk_score),
      risk_level: risk_score >= 75 ? 'High' : risk_score >= 50 ? 'Medium' : 'Low',
      evidence_summary: '',
      amount_involved: 0,
      location,
      user_role
    });

    // Optionally enhance with Groq AI
    const apiKey = process.env.GROQ_API_KEY;
    let aiEnhancement = null;

    if (apiKey) {
      try {
        const promptText = `Create a detailed, easy-to-understand guide for someone who just experienced ${attack_type}.

Use this as reference:
${JSON.stringify(dynamicGuide, null, 2)}

Create a markdown guide that:
1. Explains what happened in simple terms
2. Gives emotional support (this is scary!)
3. Lists immediate actions (today)
4. Lists recovery steps (this week)
5. Lists prevention steps (ongoing)
6. Provides local resources in ${location}
7. Gives advice specific to a ${user_role}

Make it compassionate and actionable.`;

        aiEnhancement = await callGroqText({
          promptText,
          maxCompletionTokens: 3000,
          temperature: 0.5,
        });
      } catch (aiErr) {
        console.warn('[Detailed Guide] AI enhancement failed:', aiErr.message);
      }
    }

    res.json({
      attack_type,
      risk_score: Math.round(risk_score),
      location,
      user_role,
      dynamic_rag_guide: dynamicGuide,
      ai_enhanced_guide: aiEnhancement || null,
      generated_at: new Date().toISOString(),
      method: aiEnhancement ? 'dynamic_rag_with_ai' : 'dynamic_rag_only'
    });

  } catch (err) {
    console.error('[Detailed Guide] Error:', err.message);
    next(err);
  }
});

module.exports = router;
