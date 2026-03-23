#!/usr/bin/env node
/**
 * Standalone backend server starter
 */

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const incidentsRouter = require('./server/routes/incidents');
const riskAssessmentsRouter = require('./server/routes/riskAssessments');
const geminiRouter = require('./server/routes/gemini');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cyber-sentinel';

console.log('[SERVER] Connecting to MongoDB:', MONGODB_URI);
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('[SERVER] ✓ MongoDB connected'))
  .catch((err) => {
    console.error('[SERVER] ✗ MongoDB connection error:', err.message);
    process.exit(1);
  });

app.get('/api/health', (req, res) => {
  console.log('[SERVER] GET /api/health');
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/incidents', incidentsRouter);
app.use('/api/risk-assessments', riskAssessmentsRouter);
app.use('/api/gemini', geminiRouter);

// Error handler with detailed logging
app.use((err, req, res, next) => {
  console.error('[SERVER] ✗ Unhandled error:', err && err.stack ? err.stack : err);
  const safeMessage = process.env.NODE_ENV === 'production' ? 'Internal Server Error' : (err && err.message ? err.message : 'Internal Server Error');
  res.status(500).json({ error: safeMessage });
});

app.listen(PORT, () => {
  console.log(`[SERVER] ✓ Server listening on port ${PORT}`);
  console.log(`[SERVER] ✓ Health check: http://localhost:${PORT}/api/health`);
});
