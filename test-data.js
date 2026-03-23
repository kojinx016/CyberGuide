const http = require('http');

const testIncidents = [
  {
    name: "Rajesh Kumar",
    phone_number: "9876543210",
    incident_date: "2025-01-15T10:30:00Z",
    amount_involved: 5000,
    description: "Received a phishing email asking to verify bank details. I clicked the link and entered my credentials. Later, I noticed unauthorized transactions of Rs 5000 from my account."
  },
  {
    name: "Priya Singh",
    phone_number: "8765432109",
    incident_date: "2025-01-20T14:45:00Z",
    amount_involved: 12500,
    description: "Got a fake SMS about a package delivery and was asked to verify OTP. I shared the OTP thinking it was legitimate. Within hours, Rs 12500 was deducted from my account through UPI."
  },
  {
    name: "Amit Patel",
    phone_number: "7654321098",
    incident_date: "2025-02-01T09:15:00Z",
    amount_involved: 25000,
    description: "Received a call from someone claiming to be from my bank asking for verification. They convinced me to share my account details. Rs 25000 was transferred without my knowledge."
  },
  {
    name: "Neha Gupta",
    phone_number: "9123456789",
    incident_date: "2025-02-03T16:20:00Z",
    amount_involved: 8500,
    description: "Downloaded a shopping app that asked for banking permissions. Few days later, I noticed multiple unauthorized transactions. Total loss: Rs 8500"
  },
  {
    name: "Vikram Sharma",
    phone_number: "8912345678",
    incident_date: "2025-02-04T11:00:00Z",
    amount_involved: 15000,
    description: "Clicked on a suspicious link in a WhatsApp message about winning a prize. It led to a fake login page where I entered my credentials. Rs 15000 was stolen from my account."
  },
  {
    name: "Sneha Desai",
    phone_number: "7891234567",
    incident_date: "2025-02-05T13:30:00Z",
    amount_involved: 3200,
    description: "Received an email about password reset from my email provider. I verified it was a phishing attempt but by then Rs 3200 was transferred from my account."
  }
];

function sendRequest(incident, index) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(incident);

    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/incidents',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(responseData);
          console.log(`✓ Incident ${index + 1}: ${incident.name} - ID: ${parsed.incident_id || parsed._id}`);
          resolve(parsed);
        } catch (e) {
          console.log(`✓ Incident ${index + 1}: ${incident.name} - Saved`);
          resolve(responseData);
        }
      });
    });

    req.on('error', (error) => {
      console.error(`✗ Error with incident ${index + 1}:`, error.message);
      reject(error);
    });

    req.write(data);
    req.end();
  });
}

async function loadTestData() {
  console.log('🚀 Loading test incidents...\n');
  
  try {
    for (let i = 0; i < testIncidents.length; i++) {
      await sendRequest(testIncidents[i], i);
      // Small delay between requests
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    console.log('\n✅ All test data loaded successfully!');
    console.log('📊 Open http://localhost:5174/admin to view the incidents in the admin dashboard');
  } catch (error) {
    console.error('Error loading test data:', error);
    process.exit(1);
  }
}

loadTestData();
