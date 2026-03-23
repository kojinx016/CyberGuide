require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const incidentsRouter = require('./routes/incidents');
const geminiRouter = require('./routes/gemini');
const evidenceRouter = require('./routes/evidence');
const nlpRouter = require('./routes/nlp');
const riskAssessmentRouter = require('./routes/riskAssessment');
const reportsRouter = require('./routes/reports');
const preventionRouter = require('./routes/prevention');
const authRouter = require('./routes/auth');

const app = express();
app.use(cors());
// Increase payload size limit to handle Base64 encoded images
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cyber-sentinel';

console.log('Initializing MongoDB connection...');
console.log('Database URI:', MONGODB_URI.split('@')[1] || 'local');

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => {
    console.log('✅ MongoDB connected successfully');
    console.log('Database:', mongoose.connection.name);
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('Running in offline mode - database operations may not work');
  });

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRouter);
app.use('/api/incidents', incidentsRouter);
app.use('/api/evidence', evidenceRouter);
app.use('/api/nlp', nlpRouter);
app.use('/api/risk-assessment', riskAssessmentRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/gemini', geminiRouter);
app.use('/api/prevention', preventionRouter);

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err && err.stack ? err.stack : err);
  const safeMessage = process.env.NODE_ENV === 'production' ? 'Internal Server Error' : (err && err.message ? err.message : 'Internal Server Error');
  res.status(500).json({ error: safeMessage });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});