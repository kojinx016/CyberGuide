require('dotenv').config();
const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI;
console.log('Connecting to:', uri.split('@')[1]);

mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('CONNECTED=TRUE');
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log('COLLECTIONS=' + collections.map(c => c.name).join(','));
    
    const Incident = require('./models/Incident');
    const count = await Incident.countDocuments();
    console.log('TOTAL_INCIDENTS=' + count);
    
    if (count > 0) {
      const incidents = await Incident.find().sort({ createdAt: -1 }).limit(1).lean();
      console.log('LATEST_ID=' + incidents[0].incident_id);
      console.log('LATEST_NAME=' + incidents[0].name);
      console.log('CREATED_AT=' + incidents[0].createdAt);
    }
    
    process.exit(0);
  })
  .catch(err => {
    console.log('ERROR=' + err.message);
    process.exit(1);
  });
