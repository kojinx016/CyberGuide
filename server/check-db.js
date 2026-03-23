const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cyber-sentinel';

async function checkDatabase() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('DB_CONNECTED=SUCCESS');

    // Check incidents collection
    const Incident = require('./models/Incident');
    const incidents = await Incident.find().lean();
    console.log(`INCIDENTS_COUNT=${incidents.length}`);

    // Check evidence collection
    const Evidence = require('./models/Evidence');
    const evidence = await Evidence.find().lean();
    console.log(`EVIDENCE_COUNT=${evidence.length}`);

    // Check reports collection
    const Report = require('./models/Report');
    const reports = await Report.find().lean();
    console.log(`REPORTS_COUNT=${reports.length}`);

    if (incidents.length > 0) {
      console.log(`FIRST_INCIDENT_ID=${incidents[0].incident_id}`);
      console.log(`FIRST_INCIDENT_NAME=${incidents[0].name}`);
    }

    if (evidence.length > 0) {
      console.log(`FIRST_EVIDENCE_ID=${evidence[0].evidence_id}`);
    }

    console.log('STATUS=OK');
    process.exit(0);
  } catch (err) {
    console.error('ERROR=' + err.message);
    process.exit(1);
  }
}

checkDatabase();
