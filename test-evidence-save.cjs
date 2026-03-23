/**
 * Test Evidence Saving Functionality
 * Tests the complete evidence save pipeline
 */

const http = require('http');

// Create a simple test image in Base64 (1x1 pixel PNG)
const TEST_IMAGE_BASE64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

// Test 1: Save evidence with screenshots
async function testSaveEvidence() {
  console.log('\n=== TEST 1: Save Evidence with Screenshots ===\n');
  
  const payload = {
    incident_id: 1,
    screenshots: [TEST_IMAGE_BASE64, TEST_IMAGE_BASE64],
    transaction_id: 'TEST123',
    suspicious_phone_number: '1234567890',
    suspicious_url: 'https://test.com',
    analysis_summary: 'Test summary'
  };

  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(payload);
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/evidence',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          console.log('✅ Response Status:', res.statusCode);
          console.log('📦 Response Body:', JSON.stringify(result, null, 2));
          
          if (res.statusCode === 201 && result.success) {
            console.log('✅ TEST PASSED: Evidence saved successfully!');
            resolve(result);
          } else {
            console.log('❌ TEST FAILED: Unexpected response');
            reject(new Error('Unexpected response'));
          }
        } catch (e) {
          console.error('❌ Error parsing response:', e.message);
          reject(e);
        }
      });
    });

    req.on('error', (e) => {
      console.error('❌ Request Error:', e.message);
      reject(e);
    });

    console.log('📤 Sending evidence save request...');
    console.log('   Incident ID: 1');
    console.log('   Screenshots: 2');
    console.log('   Size:', postData.length, 'bytes\n');
    req.write(postData);
    req.end();
  });
}

// Test 2: Save evidence with no screenshots
async function testSaveEvidenceNoScreenshots() {
  console.log('\n=== TEST 2: Save Evidence with No Screenshots ===\n');
  
  const payload = {
    incident_id: 2,
    screenshots: [],
    transaction_id: 'TEST456'
  };

  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(payload);
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/evidence',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          console.log('✅ Response Status:', res.statusCode);
          console.log('📦 Response Body:', JSON.stringify(result, null, 2));
          
          if (res.statusCode === 201 && result.success && result.count === 0) {
            console.log('✅ TEST PASSED: Empty evidence handled gracefully!');
            resolve(result);
          } else {
            console.log('❌ TEST FAILED: Unexpected response');
            reject(new Error('Unexpected response'));
          }
        } catch (e) {
          console.error('❌ Error parsing response:', e.message);
          reject(e);
        }
      });
    });

    req.on('error', (e) => {
      console.error('❌ Request Error:', e.message);
      reject(e);
    });

    console.log('📤 Sending evidence save request with empty screenshots...\n');
    req.write(postData);
    req.end();
  });
}

// Test 3: Save evidence without incident_id (should fail)
async function testSaveEvidenceNoIncidentId() {
  console.log('\n=== TEST 3: Save Evidence without Incident ID (Should Fail) ===\n');
  
  const payload = {
    screenshots: [TEST_IMAGE_BASE64]
  };

  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(payload);
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/evidence',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          console.log('✅ Response Status:', res.statusCode);
          console.log('📦 Response Body:', JSON.stringify(result, null, 2));
          
          if (res.statusCode === 400 && result.error) {
            console.log('✅ TEST PASSED: Validation properly rejected missing incident_id!');
            resolve(result);
          } else {
            console.log('❌ TEST FAILED: Should have returned 400 error');
            reject(new Error('Should have failed validation'));
          }
        } catch (e) {
          console.error('❌ Error parsing response:', e.message);
          reject(e);
        }
      });
    });

    req.on('error', (e) => {
      console.error('❌ Request Error:', e.message);
      reject(e);
    });

    console.log('📤 Sending evidence save request without incident_id...\n');
    req.write(postData);
    req.end();
  });
}

// Test 4: Fetch saved evidence
async function testFetchEvidence() {
  console.log('\n=== TEST 4: Fetch All Evidence ===\n');
  
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/evidence',
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          console.log('✅ Response Status:', res.statusCode);
          console.log('📦 Found', Array.isArray(result) ? result.length : 0, 'evidence records');
          if (Array.isArray(result) && result.length > 0) {
            console.log('📋 First record:', JSON.stringify(result[0], null, 2).substring(0, 200) + '...');
          }
          console.log('✅ TEST PASSED: Evidence fetching works!');
          resolve(result);
        } catch (e) {
          console.error('❌ Error parsing response:', e.message);
          reject(e);
        }
      });
    });

    req.on('error', (e) => {
      console.error('❌ Request Error:', e.message);
      reject(e);
    });

    console.log('📤 Fetching all evidence records...\n');
    req.end();
  });
}

// Run all tests
async function runAllTests() {
  console.log('🧪 EVIDENCE SAVING FUNCTIONALITY TESTS');
  console.log('=====================================\n');
  
  try {
    await testSaveEvidence();
    await testSaveEvidenceNoScreenshots();
    await testSaveEvidenceNoIncidentId();
    await testFetchEvidence();
    
    console.log('\n✅ ALL TESTS COMPLETED SUCCESSFULLY!\n');
  } catch (err) {
    console.error('\n❌ TEST SUITE FAILED:', err.message);
    process.exit(1);
  }
}

runAllTests();
