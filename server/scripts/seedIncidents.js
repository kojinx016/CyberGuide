/*
  Seed script: reads ../..//cyber_incidents.json (project root) if present
  or generates 100 realistic incidents, then inserts them into MongoDB.

  Usage:
    cd server
    node scripts/seedIncidents.js
*/

require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const Incident = require('../models/Incident');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cyber-sentinel';
const DATA_FILE = path.join(__dirname, '..', '..', 'cyber_incidents.json');

function generateRandomDate(start = 2019, end = 2025) {
  const startDate = new Date(`${start}-01-01`).getTime();
  const endDate = new Date(`${end}-12-31`).getTime();
  const d = new Date(startDate + Math.random() * (endDate - startDate));
  // normalize to noon UTC to avoid timezone surprises
  d.setUTCHours(12, 0, 0, 0);
  return d.toISOString();
}

function randomPhone() {
  const prefixes = ['9', '8', '7', '6'];
  let p = prefixes[Math.floor(Math.random() * prefixes.length)];
  for (let i = 0; i < 9; i++) p += Math.floor(Math.random() * 10);
  return p;
}

function randomAmount() {
  // realistic amounts between 500 and 250000
  return Math.floor(Math.random() * 250000) + 500;
}

function generateDescriptions(name) {
  const templates = [
    `${name} received a phishing email asking to verify bank details; credentials were used to drain funds.`,
    `${name} clicked a malicious link which led to unauthorized transfers from their account.`,
    `${name} responded to an SMS about a parcel and shared OTP; later saw unauthorized payments.`,
    `${name} was tricked by a fake customer support call and shared sensitive info; money was taken.`,
    `${name} noticed multiple UPI transactions after installing a suspicious app that requested banking access.`,
  ];
  return templates[Math.floor(Math.random() * templates.length)];
}

function generateData(count = 100) {
  const names = [
    'Rahul Sharma','Priya Patel','Anil Kumar','Sunita Rao','Vikram Singh','Aisha Khan','John Doe','Maria Fernandes','Sanjay Gupta','Nisha Mehta',
    'Arjun Verma','Kavita Joshi','Deepak Nair','Rohit Reddy','Leena Menon','Mohammed Ali','Suresh Babu','Tanya Kapoor','Rita Das','Ishaan Bhatt',
    'Neha Sharma','Rakesh Jain','Pooja Lakhani','Kabir Khan','Shreya Iyer','Manish Shah','Divya Pillai','Anika Bose','Karan Jha','Bineet Malhotra',
    'Zoya Siddiqui','Aditya Chauhan','Renu Agarwal','Vivek Mishra','Komal Saini','Harish Nambiar','Lalit Bhardwaj','Meera Sethi','Gaurav Ahuja','Rashmi Desai',
    'Sahil Arora','Monica Bhatia','Amit Roy','Bhavana Iyer','Ritu Singh','Tarun Sharma','Pavan Kumar','Yash Jain','Neelima Varma','Kunal Bhattacharya',
    'Shyam Prasad','Payal Lamba','Ananya Ghosh','Siddharth Luthra','Maya Sharma','Prakash Rao','Sonal Deshmukh','Imran Sheikh','Farah Khan','Akash Zutshi',
    'Dipti Kaur','Raman Kapoor','Geeta Pillai','Nitin Sagar','Ridhima Soni','Rajesh Verma','Lata Kulkarni','Vijay Nair','Kriti Chawla','Samar Gupta',
    'Yasmin Farooqi','Hemant Bose','Jaya Menon','Chirag Bedi','Hema Srinivasan','Vikash Rawat','Seema Goyal','Aman Malhotra','Rhea Dutta','Nikhil Rao',
    'Pankaj Agarwal','Ritika Gupta','Milan Shah','Trisha Sen','Apoorva Sharma','Kartik Saini','Brijesh Patel','Shivani Khanna','Anuj Mehra','Rohini Deshpande'
  ];

  const data = [];
  for (let i = 1; i <= count; i++) {
    const name = names[(i - 1) % names.length];
    const incident = {
      incident_id: i,
      name,
      phone_number: randomPhone(),
      incident_date: generateRandomDate(),
      amount_involved: randomAmount(),
      description: generateDescriptions(name),
    };
    data.push(incident);
  }

  // ensure the sample provided by user is incident_id 1
  data[0] = {
    incident_id: 1,
    name: 'Rahul Sharma',
    phone_number: '9876543210',
    incident_date: '2021-03-14T00:00:00.000Z',
    amount_involved: 15000,
    description: "I received an email claiming to be from SBI asking me to update my KYC details. After entering my credentials, money was transferred from my account without my knowledge."
  };

  return data;
}

(async function main() {
  try {
    let data = null;
    if (fs.existsSync(DATA_FILE)) {
      console.log('Loading data from', DATA_FILE);
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      data = JSON.parse(raw);
      if (!Array.isArray(data)) throw new Error('Data file must contain a JSON array');
    } else {
      console.log('Data file not found: generating data and writing', DATA_FILE);
      data = generateData(100);
      fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
      console.log('Wrote', DATA_FILE);
    }

    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected:', MONGODB_URI);

    // Normalize dates and ensure unique incident_id
    const docs = data.map((d) => ({
      incident_id: d.incident_id,
      name: d.name,
      phone_number: d.phone_number,
      incident_date: new Date(d.incident_date),
      amount_involved: d.amount_involved,
      description: d.description,
    }));

    console.log('Clearing existing incidents collection...');
    await Incident.deleteMany({});
    const res = await Incident.insertMany(docs, { ordered: false });
    console.log(`Inserted ${res.length} incidents`);

    await mongoose.disconnect();
    console.log('Done.');
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
})();
