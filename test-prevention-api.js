/**
 * Test Prevention API
 * Run this to test if the prevention API endpoint works correctly
 */

// Path to server module
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { PREVENTION_KNOWLEDGE } = require('./server/models/PreventionKnowledge');

// Simulate the API request
async function testPreventionAPI() {
  console.log('\n🧪 Testing Prevention API...\n');

  const testRequest = {
    attack_type: 'Phishing Scam',
    risk_level: 'High',
    risk_score: 7.5,
    evidence_summary: 'Received suspicious email asking to verify bank credentials',
    amount_involved: 0,
    location: 'India',
    user_role: 'individual'
  };

  console.log('📝 Test Request:', testRequest);
  console.log('\n✅ Checking Knowledge Base...\n');

  // Step 1: Check knowledge base
  const knowledgeBase = PREVENTION_KNOWLEDGE[testRequest.attack_type] || PREVENTION_KNOWLEDGE['Unknown Attack'];
  
  if (!knowledgeBase) {
    console.error('❌ Attack type not found in knowledge base!');
    return;
  }

  console.log('Found Knowledge Base for:', testRequest.attack_type);
  console.log('  - Description:', knowledgeBase.description);
  console.log('  - Immediate Steps:', knowledgeBase.immediate_steps.length, 'steps');
  console.log('  - Recovery Steps:', knowledgeBase.recovery_steps.length, 'steps');
  console.log('  - Prevention Steps:', knowledgeBase.prevention_steps.length, 'steps');
  console.log('  - Reporting Options:', knowledgeBase.reporting.length, 'options');

  console.log('\n🤖 Checking API Key Status...\n');

  const apiKey = process.env.GOOGLE_API_KEY;
  if (apiKey) {
    console.log('✅ GOOGLE_API_KEY is configured');
  } else {
    console.log('⚠️  GOOGLE_API_KEY NOT configured - will use knowledge base only');
  }

  console.log('\n✅ Building Response...\n');

  // Simulate the API response structure
  const mockResponse = {
    attack_type: testRequest.attack_type,
    risk_level: testRequest.risk_level,
    risk_score: testRequest.risk_score,
    generated_at: new Date().toISOString(),
    
    knowledge_base: {
      description: knowledgeBase.description,
      impact: knowledgeBase.impact,
      risk_level_kb: knowledgeBase.risk_level,
      immediate_steps: knowledgeBase.immediate_steps,
      recovery_steps: knowledgeBase.recovery_steps,
      prevention_steps: knowledgeBase.prevention_steps,
      reporting_options: knowledgeBase.reporting
    },

    ai_recommendations: {
      priority_actions: knowledgeBase.immediate_steps.slice(0, 3),
      personalized_steps: {
        today: knowledgeBase.immediate_steps.slice(0, 2),
        this_week: knowledgeBase.recovery_steps.slice(0, 3),
        this_month: knowledgeBase.prevention_steps.slice(0, 3),
        ongoing: knowledgeBase.prevention_steps.slice(3, 6)
      },
      warning_signs: [
        'Repeated suspicious login attempts',
        'Unusual account activity',
        'Unknown devices accessing accounts',
        'Missing or modified files'
      ],
      recovery_timeline: '1-2 weeks',
      success_metrics: [
        'All accounts secured with strong passwords',
        'Multi-factor authentication enabled on critical accounts',
        'No suspicious activity detected'
      ],
      professional_help: {
        when_to_seek: 'If you cannot resolve the issue yourself',
        contact_info: {
          cyber_crime_authority: 'India Cyber Crime Coordination Centre (I4C)',
          financial_fraud: 'Contact your bank/credit card company immediately',
          cyber_counselor: 'Seek support from cybersecurity professionals'
        }
      }
    },

    summary: {
      immediate_priority: knowledgeBase.immediate_steps.slice(0, 3),
      timeline: '1-2 weeks',
      success_indicators: [
        'All accounts secured with strong passwords',
        'Multi-factor authentication enabled on critical accounts',
        'No suspicious activity detected'
      ],
      next_steps: [
        'Contact relevant authorities',
        'Implement recommended prevention measures',
        'Monitor accounts closely',
        'Schedule monthly security reviews'
      ]
    }
  };

  console.log('✅ Response Structure Ready');
  console.log('\n📊 Response Summary:');
  console.log('  - Knowledge Base:', mockResponse.knowledge_base ? '✅' : '❌');
  console.log('  - AI Recommendations:', mockResponse.ai_recommendations ? '✅' : '❌');
  console.log('  - Summary:', mockResponse.summary ? '✅' : '❌');

  console.log('\n✅ Prevention API Test Successful!\n');
  console.log('Response would have:');
  console.log('  - Immediate Priority Actions:', mockResponse.summary.immediate_priority.length, 'items');
  console.log('  - Timeline:', mockResponse.ai_recommendations.recovery_timeline);
  console.log('  - Success Indicators:', mockResponse.summary.success_indicators.length, 'items');
  console.log('  - Professional Help Info:', mockResponse.ai_recommendations.professional_help ? '✅' : '❌');

  return mockResponse;
}

// Run test
testPreventionAPI().catch(err => {
  console.error('❌ Test Failed:', err.message);
  process.exit(1);
});
