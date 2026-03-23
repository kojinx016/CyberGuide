const express = require('express');
const axios = require('axios');
const multer = require('multer');

const router = express.Router();
const upload = multer();
const Evidence = require('../models/Evidence');
const Report = require('../models/Report');

// POST /api/gemini/extract
// Accepts a single file in multipart/form-data under field 'file'
router.post('/extract', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file provided' });

    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'Server not configured with GOOGLE_API_KEY' });

    const content = req.file.buffer.toString('base64');

    const visionUrl = `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`;

    const resp = await axios.post(visionUrl, {
      requests: [
        {
          image: { content },
          features: [
            { type: 'TEXT_DETECTION', maxResults: 5 },
            { type: 'DOCUMENT_TEXT_DETECTION', maxResults: 5 },
            { type: 'LABEL_DETECTION', maxResults: 10 }
          ]
        }
      ]
    });

    const r = (resp.data && resp.data.responses && resp.data.responses[0]) || {};
    const text = (r.fullTextAnnotation && r.fullTextAnnotation.text) || (r.textAnnotations && r.textAnnotations[0] && r.textAnnotations[0].description) || '';
    const labels = (r.labelAnnotations || []).map(l => ({ description: l.description, score: l.score }));

    // Simple extraction heuristics from OCR text
    const phoneMatch = text.match(/(\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){6,14}\d/);
    const urlMatch = text.match(/https?:\/\/[^\s]+/i) || text.match(/www\.[^\s]+/i);
    const txnMatch = text.match(/(TXN|Txn|txn|Transaction|Ref|Ref:)[:\s-]*([A-Z0-9-]{6,40})/i) || text.match(/[A-Z0-9]{6,20}-?\d{3,}/i);

    const phoneNumber = phoneMatch ? phoneMatch[0] : '';
    const suspiciousUrl = urlMatch ? urlMatch[0] : '';
    const transactionId = txnMatch ? (txnMatch[2] || txnMatch[0]) : '';

    return res.json({ text, labels, phoneNumber, suspiciousUrl, transactionId });
  } catch (err) {
    next(err);
  }
});

// POST /api/gemini/analyze
// Accepts multiple files in multipart/form-data under field 'files'
router.post('/analyze', upload.array('files'), async (req, res, next) => {
  try {
    const files = req.files;
    if (!files || files.length === 0) return res.status(400).json({ error: 'No files provided' });

    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'Server not configured with GOOGLE_API_KEY' });

    // Run Vision OCR on each file and collect text
    const visionUrl = `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`;
    let aggregateText = '';
    let combinedLabels = [];
    for (const f of files) {
      const content = f.buffer.toString('base64');
      const resp = await axios.post(visionUrl, {
        requests: [
          {
            image: { content },
            features: [
              { type: 'TEXT_DETECTION', maxResults: 5 },
              { type: 'DOCUMENT_TEXT_DETECTION', maxResults: 5 },
              { type: 'LABEL_DETECTION', maxResults: 10 }
            ]
          }
        ]
      });

      const r = (resp.data && resp.data.responses && resp.data.responses[0]) || {};
      const text = (r.fullTextAnnotation && r.fullTextAnnotation.text) || (r.textAnnotations && r.textAnnotations[0] && r.textAnnotations[0].description) || '';
      const labels = (r.labelAnnotations || []).map(l => ({ description: l.description, score: l.score }));

      aggregateText += "\n" + text;
      combinedLabels = combinedLabels.concat(labels);
    }

    // Heuristic extraction
    const phoneMatch = aggregateText.match(/(\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){6,14}\d/);
    const urlMatch = aggregateText.match(/https?:\/\/[^\s]+/i) || aggregateText.match(/www\.[^\s]+/i);
    const txnMatch = aggregateText.match(/(TXN|Txn|txn|Transaction|Ref|Ref:)[:\s-]*([A-Z0-9-]{6,40})/i) || aggregateText.match(/[A-Z0-9]{6,20}-?\d{3,}/i);

    const phoneNumber = phoneMatch ? phoneMatch[0] : '';
    const suspiciousUrl = urlMatch ? urlMatch[0] : '';
    const transactionId = txnMatch ? (txnMatch[2] || txnMatch[0]) : '';

    // Compose a prompt for the Generative Language API to summarize findings
    const promptText = `You are an assistant that summarizes potential cyber attack evidence.\n\nDetected text:\n${aggregateText}\n\nDetected labels:\n${combinedLabels.map(l=>l.description).join(', ')}\n\nExtract any phone numbers, suspicious URLs, transaction IDs, likely attack type (phishing, scam, ransomware, etc.), and provide a concise summary and recommended next steps for an investigator.`;

    const genUrl = `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${apiKey}`;
    const genResp = await axios.post(genUrl, { contents: [{ parts: [{ text: promptText }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 512 } });

    const summary = (genResp.data && genResp.data.candidates && genResp.data.candidates[0] && genResp.data.candidates[0].content && genResp.data.candidates[0].content.parts && genResp.data.candidates[0].content.parts[0] && genResp.data.candidates[0].content.parts[0].text) || '';

    return res.json({ summary, phoneNumber, suspiciousUrl, transactionId, labels: combinedLabels });
  } catch (err) {
    next(err);
  }
});

// POST /api/gemini/process-evidence
// Accepts JSON body: { incident_id: number } and processes stored screenshots
router.post('/process-evidence', async (req, res, next) => {
  try {
    const { incident_id } = req.body;
    if (!incident_id) return res.status(400).json({ error: 'incident_id is required' });

    const evidence = await Evidence.findOne({ incident_id: Number(incident_id) });
    if (!evidence) return res.status(404).json({ error: 'No evidence found for this incident' });

    const screenshots = evidence.screenshots || [];
    if (screenshots.length === 0) return res.status(400).json({ error: 'No screenshots available in evidence' });

    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'Server not configured with GOOGLE_API_KEY' });

    const visionUrl = `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`;
    let aggregateText = '';
    let combinedLabels = [];

    for (const dataUrl of screenshots) {
      // dataUrl may be 'data:image/png;base64,AAA...'
      const comma = dataUrl.indexOf(',');
      const base64Content = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;

      const resp = await axios.post(visionUrl, {
        requests: [
          {
            image: { content: base64Content },
            features: [
              { type: 'TEXT_DETECTION', maxResults: 5 },
              { type: 'DOCUMENT_TEXT_DETECTION', maxResults: 5 },
              { type: 'LABEL_DETECTION', maxResults: 10 }
            ]
          }
        ]
      });

      const r = (resp.data && resp.data.responses && resp.data.responses[0]) || {};
      const text = (r.fullTextAnnotation && r.fullTextAnnotation.text) || (r.textAnnotations && r.textAnnotations[0] && r.textAnnotations[0].description) || '';
      const labels = (r.labelAnnotations || []).map(l => ({ description: l.description, score: l.score }));

      aggregateText += "\n" + text;
      combinedLabels = combinedLabels.concat(labels);
    }

    // Heuristic extraction
    const phoneMatch = aggregateText.match(/(\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){6,14}\d/);
    const urlMatch = aggregateText.match(/https?:\/\/[^\s]+/i) || aggregateText.match(/www\.[^\s]+/i);
    const txnMatch = aggregateText.match(/(TXN|Txn|txn|Transaction|Ref|Ref:)[:\s-]*([A-Z0-9-]{6,40})/i) || aggregateText.match(/[A-Z0-9]{6,20}-?\d{3,}/i);

    const phoneNumber = phoneMatch ? phoneMatch[0] : (evidence.suspicious_phone_number || '');
    const suspiciousUrl = urlMatch ? urlMatch[0] : (evidence.suspicious_url || '');
    const transactionId = txnMatch ? (txnMatch[2] || txnMatch[0]) : (evidence.transaction_id || '');

    // Compose prompt for generative API
    const promptText = `You are an assistant that summarizes potential cyber attack evidence.\n\nDetected text:\n${aggregateText}\n\nDetected labels:\n${combinedLabels.map(l=>l.description).join(', ')}\n\nExtract any phone numbers, suspicious URLs, transaction IDs, likely attack type (phishing, scam, ransomware, etc.), and provide a concise summary and recommended next steps for an investigator.`;

    const genUrl = `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${apiKey}`;
    const genResp = await axios.post(genUrl, { contents: [{ parts: [{ text: promptText }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 512 } });

    const summary = (genResp.data && genResp.data.candidates && genResp.data.candidates[0] && genResp.data.candidates[0].content && genResp.data.candidates[0].content.parts && genResp.data.candidates[0].content.parts[0] && genResp.data.candidates[0].content.parts[0].text) || '';

    // Save summary back to evidence
    evidence.analysis_summary = summary;
    await evidence.save();

    return res.json({
      incident_id: evidence.incident_id,
      evidence_id: evidence.evidence_id,
      summary,
      phoneNumber,
      suspiciousUrl,
      transactionId,
      labels: combinedLabels
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/gemini/analyze-for-report
// Accepts JSON body: { incident_id: number }
// Analyzes stored screenshots and saves image summary to report
router.post('/analyze-for-report', async (req, res, next) => {
  try {
    const { incident_id } = req.body;
    if (!incident_id) return res.status(400).json({ error: 'incident_id is required' });

    // Fetch evidence
    const evidence = await Evidence.findOne({ incident_id: Number(incident_id) });
    if (!evidence) return res.status(404).json({ error: 'No evidence found for this incident' });

    const screenshots = evidence.screenshots || [];
    if (screenshots.length === 0) return res.status(400).json({ error: 'No screenshots available in evidence' });

    // Fetch report
    const report = await Report.findOne({ incident_id: Number(incident_id) });
    if (!report) return res.status(404).json({ error: 'No report found for this incident' });

    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'Server not configured with GOOGLE_API_KEY' });

    // Process all screenshots through Vision API
    const visionUrl = `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`;
    let aggregateText = '';
    let combinedLabels = [];
    let imageDescriptions = [];

    for (const dataUrl of screenshots) {
      try {
        // Extract base64 from data URL
        const comma = dataUrl.indexOf(',');
        const base64Content = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;

        const resp = await axios.post(visionUrl, {
          requests: [
            {
              image: { content: base64Content },
              features: [
                { type: 'TEXT_DETECTION', maxResults: 5 },
                { type: 'DOCUMENT_TEXT_DETECTION', maxResults: 5 },
                { type: 'LABEL_DETECTION', maxResults: 10 },
                { type: 'SAFE_SEARCH_DETECTION', maxResults: 1 },
                { type: 'WEB_DETECTION', maxResults: 5 }
              ]
            }
          ]
        });

        const r = (resp.data && resp.data.responses && resp.data.responses[0]) || {};
        const text = (r.fullTextAnnotation && r.fullTextAnnotation.text) || (r.textAnnotations && r.textAnnotations[0] && r.textAnnotations[0].description) || '';
        const labels = (r.labelAnnotations || []).map(l => l.description);
        const webResults = (r.webDetection && r.webDetection.webEntities && r.webDetection.webEntities.map(e => e.description)) || [];

        aggregateText += '\n--- Screenshot Analysis ---\n' + text;
        combinedLabels = combinedLabels.concat(labels);
        imageDescriptions.push({
          text: text.substring(0, 200),
          labels: labels.slice(0, 5),
          webMatches: webResults.slice(0, 3)
        });
      } catch (err) {
        console.error('Error processing screenshot:', err.message);
      }
    }

    // Create a detailed prompt for Gemini API to analyze cyber attack context
    const promptText = `You are a cybersecurity expert analyzing evidence images from a reported cyber attack incident. 

Attack Type: ${report.attack_type}
Confidence Level: ${report.classification_confidence}%

Extracted Text from Evidence:
${aggregateText}

Detected Objects/Labels:
${combinedLabels.join(', ')}

Based on the extracted evidence and detected elements, provide a detailed analysis including:
1. What type of cyber attack is indicated by the evidence?
2. Key artifacts or suspicious elements visible in the screenshots
3. Recommended actions for the user
4. Risk assessment based on the visual evidence
5. Any suspicious patterns or known attack signatures

Keep the response concise but informative for a cyber incident report.`;

    // Call Gemini API (using generative language API)
    const genUrl = `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${apiKey}`;
    let imageSummary = '';

    try {
      const genResp = await axios.post(genUrl, {
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1024,
          topP: 0.8
        }
      });

      imageSummary = (genResp.data && genResp.data.candidates && genResp.data.candidates[0] && genResp.data.candidates[0].content && genResp.data.candidates[0].content.parts && genResp.data.candidates[0].content.parts[0] && genResp.data.candidates[0].content.parts[0].text) || 'Unable to generate summary';
    } catch (geminiErr) {
      console.error('Gemini API error:', geminiErr.message);
      // Fallback summary if Gemini fails
      imageSummary = `Evidence Analysis:\n- Detected ${combinedLabels.length} key artifacts\n- Text extracted: ${aggregateText.substring(0, 200)}...\n- Incident Type: ${report.attack_type}\n- Classification Confidence: ${report.classification_confidence}%`;
    }

    // Save image summary to report
    report.image_summary = imageSummary;
    await report.save();

    console.log('Image summary saved to report for incident:', incident_id);

    return res.json({
      success: true,
      incident_id: report.incident_id,
      image_summary: imageSummary,
      detectedLabels: combinedLabels,
      screenshots_analyzed: screenshots.length
    });
  } catch (err) {
    console.error('Error in analyze-for-report:', err);
    next(err);
  }
});

module.exports = router;
