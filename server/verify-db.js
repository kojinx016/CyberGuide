require('dotenv').config();
const mongoose = require('mongoose');

async function testDB() {
  try {
    console.log('Connecting to:', process.env.MONGODB_URI);
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB: CONNECTED');

    const Incident = require('./models/Incident');
    const Evidence = require('./models/Evidence');
    const Report = require('./models/Report');

    const incCount = await Incident.countDocuments();
    const evCount = await Evidence.countDocuments();
    const repCount = await Report.countDocuments();

    console.log(`Incidents: ${incCount}`);
    console.log(`Evidence: ${evCount}`);
    console.log(`Reports: ${repCount}`);

    // Get latest incident
    if (incCount > 0) {
      const latest = await Incident.findOne().sort({ createdAt: -1 }).lean();
      console.log(`\nLatest incident ID: ${latest.incident_id}`);
      console.log(`Name: ${latest.name}`);
      console.log(`Phone: ${latest.phone_number}`);
      console.log(`Created: ${latest.createdAt}`);
    }

    await mongoose.connection.close();
    console.log('\n✅ Database check complete');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

testDB();
