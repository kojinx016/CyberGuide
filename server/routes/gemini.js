const express = require('express');
const axios = require('axios');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const upload = multer();
const Evidence = require('../models/Evidence');
const Report = require('../models/Report');

const DATA_DIR = path.join(__dirname, '..', 'data');
const EVIDENCE_FILE = path.join(DATA_DIR, 'evidence.json');
const GROQ_VISION_MODELS = [
  'meta-llama/llama-4-scout-17b-16e-instruct',
];
const GROQ_TEXT_MODELS = [
  'llama-3.3-70b-versatile',
  'qwen/qwen3-32b',
  'openai/gpt-oss-20b',
];

const GROQ_CHAT_COMPLETIONS_URL = 'https://api.groq.com/openai/v1/chat/completions';

const extractArtifacts = (text) => {
  const normalizedText = String(text || '');
  const phoneMatch = normalizedText.match(/(\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){6,14}\d/);
  const urlMatch = normalizedText.match(/https?:\/\/[^\s]+/i) || normalizedText.match(/www\.[^\s]+/i);
  const txnMatch = normalizedText.match(/(TXN|Txn|txn|Transaction|Ref|Ref:)[:\s-]*([A-Z0-9-]{6,40})/i) || normalizedText.match(/[A-Z0-9]{6,20}-?\d{3,}/i);

  return {
    phoneNumber: phoneMatch ? phoneMatch[0] : '',
    suspiciousUrl: urlMatch ? urlMatch[0] : '',
    transactionId: txnMatch ? (txnMatch[2] || txnMatch[0]) : '',
  };
};

const ensureEvidenceFile = async () => {
  await fs.promises.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.promises.access(EVIDENCE_FILE);
  } catch (error) {
    await fs.promises.writeFile(EVIDENCE_FILE, JSON.stringify([], null, 2));
  }
};

const readFileEvidence = async () => {
  await ensureEvidenceFile();
  const raw = await fs.promises.readFile(EVIDENCE_FILE, 'utf8');
  const parsed = JSON.parse(raw || '[]');
  return Array.isArray(parsed) ? parsed : [];
};

const updateFileEvidenceRecords = async (incidentId, records) => {
  const allEvidence = await readFileEvidence();
  const replacements = new Map(records.map((record) => [Number(record.evidence_id), record]));
  const nextEvidence = allEvidence.map((record) => {
    if (Number(record.incident_id) !== Number(incidentId)) {
      return record;
    }

    return replacements.get(Number(record.evidence_id)) || record;
  });

  await fs.promises.writeFile(EVIDENCE_FILE, JSON.stringify(nextEvidence, null, 2));
};

const getStoredEvidenceRecords = async (incidentId) => {
  if (Evidence.db && Evidence.db.readyState === 1) {
    return Evidence.find({ incident_id: Number(incidentId) }).sort({ evidence_id: 1 });
  }

  const fileEvidence = await readFileEvidence();
  return fileEvidence
    .filter((record) => Number(record.incident_id) === Number(incidentId))
    .sort((left, right) => Number(left.evidence_id) - Number(right.evidence_id));
};

const detectMimeType = (fileLike) => {
  if (fileLike.mimetype) {
    return String(fileLike.mimetype);
  }

  const content = String(fileLike.content || '');
  const dataUrlMatch = content.match(/^data:([^;]+);base64,/i);
  if (dataUrlMatch) {
    return dataUrlMatch[1].toLowerCase();
  }

  return 'application/octet-stream';
};

const extractBase64Payload = (content) => {
  const normalized = String(content || '');
  const commaIndex = normalized.indexOf(',');
  return commaIndex >= 0 ? normalized.slice(commaIndex + 1) : normalized;
};

const normalizeArtifactLabels = (artifacts) => {
  if (!Array.isArray(artifacts)) {
    return [];
  }

  return artifacts
    .map((artifact) => String(artifact || '').trim())
    .filter(Boolean)
    .map((description) => ({ description, score: 1 }));
};

const extractResponseText = (responseBody) => {
  return (responseBody && responseBody.candidates && responseBody.candidates[0] && responseBody.candidates[0].content && responseBody.candidates[0].content.parts && responseBody.candidates[0].content.parts.map((part) => part.text || '').join('')) || '';
};

const parseStructuredJson = (rawText) => {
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

const buildImageAnalysisFallback = (error, fileLike) => {
  const statusCode = error?.response?.status;
  const reason = statusCode === 429
    ? 'External image analysis is temporarily rate-limited.'
    : 'External image analysis is currently unavailable.';
  const filename = String(fileLike?.originalname || fileLike?.filename || '').trim();

  return {
    text: '',
    labels: [],
    summary: filename
      ? `${reason} Uploaded image preserved for review: ${filename}.`
      : `${reason} Uploaded image preserved for manual review.`,
    phoneNumber: '',
    suspiciousUrl: '',
    transactionId: '',
  };
};

const getAiCredentials = () => ({ groqApiKey: process.env.GROQ_API_KEY || '' });

const extractGroqText = (responseBody) => {
  return responseBody?.choices?.[0]?.message?.content || '';
};

const callGroqChat = async ({ apiKey, messages, modelNames = GROQ_TEXT_MODELS, maxCompletionTokens = 700, temperature = 0.2 }) => {
  let lastError = null;

  for (const modelName of modelNames) {
    try {
      const response = await axios.post(
        GROQ_CHAT_COMPLETIONS_URL,
        {
          model: modelName,
          messages,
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

      return extractGroqText(response.data);
    } catch (error) {
      lastError = error;
      const statusCode = error?.response?.status;

      if (statusCode === 404 || statusCode === 400) {
        continue;
      }

      throw error;
    }
  }

  throw lastError || new Error('No Groq model endpoint was available');
};

const analyzeImageWithGroq = async (base64Content, mimeType, apiKey) => {
  const prompt = [
    'Analyze this cybercrime evidence screenshot.',
    'Return strict JSON only.',
    'Keys: summary, extractedText, phoneNumber, suspiciousUrl, transactionId, visibleArtifacts.',
    'visibleArtifacts must be an array of short strings.',
    'Use empty string when a value is not visible and [] for visibleArtifacts when none are clear.',
  ].join(' ');

  const raw = await callGroqChat({
    apiKey,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          {
            type: 'image_url',
            image_url: {
              url: `data:${mimeType};base64,${base64Content}`,
            },
          },
        ],
      },
    ],
    maxCompletionTokens: 900,
    temperature: 0.1,
  });

  const parsed = parseStructuredJson(raw) || {};
  return {
    text: String(parsed.extractedText || '').trim(),
    labels: normalizeArtifactLabels(parsed.visibleArtifacts),
    summary: String(parsed.summary || '').trim(),
    phoneNumber: String(parsed.phoneNumber || '').trim(),
    suspiciousUrl: String(parsed.suspiciousUrl || '').trim(),
    transactionId: String(parsed.transactionId || '').trim(),
  };
};

const analyzeImageContent = async (base64Content, mimeType, credentials) => {
  const { groqApiKey } = credentials || {};

  if (groqApiKey) {
    return analyzeImageWithGroq(base64Content, mimeType, groqApiKey);
  }

  throw new Error('Server not configured with GROQ_API_KEY');
};

const analyzeUploadedFiles = async (files, credentials) => {
  let aggregateText = '';
  let combinedLabels = [];
  let summaryParts = [];
  let phoneNumber = '';
  let suspiciousUrl = '';
  let transactionId = '';
  let processedImages = 0;
  let degradedCount = 0;

  for (const file of files) {
    const mimeType = detectMimeType(file);
    const base64Content = file.buffer ? file.buffer.toString('base64') : extractBase64Payload(file.content);

    if (!mimeType.startsWith('image/')) {
      continue;
    }

    let analysis;

    try {
      analysis = await analyzeImageContent(base64Content, mimeType, credentials);
    } catch (error) {
      degradedCount += 1;
      analysis = buildImageAnalysisFallback(error, file);
    }

    processedImages += 1;

    aggregateText += `\n${analysis.text}`;
    combinedLabels = combinedLabels.concat(analysis.labels || []);
    if (analysis.summary) {
      summaryParts.push(analysis.summary);
    }
    phoneNumber = phoneNumber || analysis.phoneNumber;
    suspiciousUrl = suspiciousUrl || analysis.suspiciousUrl;
    transactionId = transactionId || analysis.transactionId;
  }

  if (processedImages === 0) {
    throw new Error('Only image evidence is supported');
  }

  return {
    aggregateText: aggregateText.trim(),
    combinedLabels,
    phoneNumber: phoneNumber || extractArtifacts(aggregateText).phoneNumber,
    suspiciousUrl: suspiciousUrl || extractArtifacts(aggregateText).suspiciousUrl,
    transactionId: transactionId || extractArtifacts(aggregateText).transactionId,
    imageSummaries: summaryParts,
    degradedCount,
  };
};

const buildFallbackSummary = ({ aggregateText, combinedLabels, phoneNumber, suspiciousUrl, transactionId, imageSummaries }) => {
  const lines = [
    'Evidence summary generated from uploaded files.',
    phoneNumber ? `Phone number detected: ${phoneNumber}` : 'Phone number detected: none',
    suspiciousUrl ? `Suspicious URL detected: ${suspiciousUrl}` : 'Suspicious URL detected: none',
    transactionId ? `Transaction reference detected: ${transactionId}` : 'Transaction reference detected: none',
    combinedLabels.length > 0 ? `Detected labels: ${combinedLabels.map((label) => label.description).join(', ')}` : 'Detected labels: none',
  ];

  if (aggregateText) {
    lines.push(`Extracted text preview: ${aggregateText.slice(0, 400)}`);
  }

  if (Array.isArray(imageSummaries) && imageSummaries.length > 0) {
    lines.push(`Visual summary: ${imageSummaries.join(' ')}`);
  }

  return lines.join('\n');
};

const generateEvidenceSummary = async ({ aggregateText, combinedLabels, phoneNumber, suspiciousUrl, transactionId, imageSummaries }, credentials) => {
  const fallbackSummary = buildFallbackSummary({ aggregateText, combinedLabels, phoneNumber, suspiciousUrl, transactionId, imageSummaries });
  const { groqApiKey } = credentials || {};
  const promptText = `Summarize this cybercrime evidence for an investigator. Include likely issue, important visible artifacts, and next steps.\n\nDetected text:\n${aggregateText || 'No text detected'}\n\nDetected labels:\n${combinedLabels.map((label) => label.description).join(', ') || 'None'}\n\nPer-image notes:\n${(imageSummaries || []).join('\n') || 'None'}\n\nPhone: ${phoneNumber || 'None'}\nURL: ${suspiciousUrl || 'None'}\nTransaction ID: ${transactionId || 'None'}`;

  if (groqApiKey) {
    try {
      const text = await callGroqChat({
        apiKey: groqApiKey,
        messages: [{ role: 'user', content: promptText }],
        modelNames: GROQ_TEXT_MODELS,
        maxCompletionTokens: 512,
        temperature: 0.2,
      });

      if (text) {
        return text;
      }
    } catch (error) {
      return fallbackSummary;
    }
  }

  return fallbackSummary;
};

const persistEvidenceSummary = async (incidentId, evidenceRecords, summary) => {
  if (Evidence.db && Evidence.db.readyState === 1) {
    await Evidence.updateMany(
      { incident_id: Number(incidentId) },
      { $set: { analysis_summary: summary } }
    );
    return;
  }

  const nextRecords = evidenceRecords.map((record) => ({
    ...record,
    analysis_summary: summary,
  }));
  await updateFileEvidenceRecords(incidentId, nextRecords);
};

// POST /api/groq/extract
// Accepts a single file in multipart/form-data under field 'file'
router.post('/extract', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file provided' });

    const credentials = getAiCredentials();
    const mimeType = detectMimeType(req.file);
    if (!mimeType.startsWith('image/')) {
      return res.status(400).json({ error: 'Only image evidence is supported' });
    }

    let analysis;

    try {
      analysis = await analyzeImageContent(req.file.buffer.toString('base64'), mimeType, credentials);
    } catch (error) {
      analysis = buildImageAnalysisFallback(error, req.file);
    }

    return res.json({
      text: analysis.text,
      labels: analysis.labels,
      summary: analysis.summary,
      phoneNumber: analysis.phoneNumber,
      suspiciousUrl: analysis.suspiciousUrl,
      transactionId: analysis.transactionId,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/groq/analyze
// Accepts multiple files in multipart/form-data under field 'files'
router.post('/analyze', upload.array('files'), async (req, res, next) => {
  try {
    const files = req.files;
    if (!files || files.length === 0) return res.status(400).json({ error: 'No files provided' });

    const credentials = getAiCredentials();
    const analysis = await analyzeUploadedFiles(files, credentials);
    const summary = await generateEvidenceSummary(analysis, credentials);

    return res.json({
      summary,
      phoneNumber: analysis.phoneNumber,
      suspiciousUrl: analysis.suspiciousUrl,
      transactionId: analysis.transactionId,
      labels: analysis.combinedLabels,
      degradedAnalysisCount: analysis.degradedCount,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/groq/process-evidence
// Accepts JSON body: { incident_id: number } and processes stored screenshots
router.post('/process-evidence', async (req, res, next) => {
  try {
    const { incident_id } = req.body;
    if (!incident_id) return res.status(400).json({ error: 'incident_id is required' });

    const evidenceRecords = await getStoredEvidenceRecords(incident_id);
    if (!evidenceRecords || evidenceRecords.length === 0) return res.status(404).json({ error: 'No evidence found for this incident' });

    const credentials = getAiCredentials();
    const analysis = await analyzeUploadedFiles(
      evidenceRecords.map((record) => ({ content: record.content, mimetype: detectMimeType(record) })),
      credentials
    );
    const summary = await generateEvidenceSummary(analysis, credentials);
    await persistEvidenceSummary(incident_id, evidenceRecords, summary);

    return res.json({
      incident_id: Number(incident_id),
      evidence_id: evidenceRecords[0].evidence_id,
      summary,
      phoneNumber: analysis.phoneNumber || evidenceRecords[0].suspicious_phone_number || '',
      suspiciousUrl: analysis.suspiciousUrl || evidenceRecords[0].suspicious_url || '',
      transactionId: analysis.transactionId || evidenceRecords[0].transaction_id || '',
      labels: analysis.combinedLabels,
      degradedAnalysisCount: analysis.degradedCount,
      processed_records: evidenceRecords.length,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/groq/analyze-for-report
// Accepts JSON body: { incident_id: number }
// Analyzes stored screenshots and saves image summary to report
router.post('/analyze-for-report', async (req, res, next) => {
  try {
    const { incident_id } = req.body;
    if (!incident_id) return res.status(400).json({ error: 'incident_id is required' });

    const evidenceRecords = await getStoredEvidenceRecords(incident_id);
    if (!evidenceRecords || evidenceRecords.length === 0) return res.status(404).json({ error: 'No evidence found for this incident' });

    // Fetch report
    const report = await Report.findOne({ incident_id: Number(incident_id) });
    if (!report) return res.status(404).json({ error: 'No report found for this incident' });

    const credentials = getAiCredentials();
    const analysis = await analyzeUploadedFiles(
      evidenceRecords.map((record) => ({ content: record.content, mimetype: detectMimeType(record) })),
      credentials
    );

    // Create a detailed prompt for Groq to analyze cyber attack context
    const promptText = `You are a cybersecurity expert analyzing evidence images from a reported cyber attack incident. 

Attack Type: ${report.attack_type}
Confidence Level: ${report.classification_confidence}%

Extracted Text from Evidence:
${analysis.aggregateText}

Detected Objects/Labels:
${analysis.combinedLabels.map((label) => label.description).join(', ')}

Based on the extracted evidence and detected elements, provide a detailed analysis including:
1. What type of cyber attack is indicated by the evidence?
2. Key artifacts or suspicious elements visible in the screenshots
3. Recommended actions for the user
4. Risk assessment based on the visual evidence
5. Any suspicious patterns or known attack signatures

Keep the response concise but informative for a cyber incident report.`;

    let imageSummary = '';

    try {
      imageSummary = await generateEvidenceSummary(
        {
          aggregateText: analysis.aggregateText,
          combinedLabels: analysis.combinedLabels,
          phoneNumber: analysis.phoneNumber,
          suspiciousUrl: analysis.suspiciousUrl,
          transactionId: analysis.transactionId,
          imageSummaries: [promptText],
        },
        credentials
      );
    } catch (groqErr) {
      console.error('Groq API error:', groqErr.message);
      // Fallback summary if Groq fails
      imageSummary = `Evidence Analysis:\n- Detected ${analysis.combinedLabels.length} key artifacts\n- Text extracted: ${analysis.aggregateText.substring(0, 200)}...\n- Incident Type: ${report.attack_type}\n- Classification Confidence: ${report.classification_confidence}%`;
    }

    // Save image summary to report
    report.image_summary = imageSummary;
    await report.save();

    console.log('Image summary saved to report for incident:', incident_id);

    return res.json({
      success: true,
      incident_id: report.incident_id,
      image_summary: imageSummary,
      detectedLabels: analysis.combinedLabels,
      screenshots_analyzed: evidenceRecords.length
    });
  } catch (err) {
    console.error('Error in analyze-for-report:', err);
    next(err);
  }
});

module.exports = router;
