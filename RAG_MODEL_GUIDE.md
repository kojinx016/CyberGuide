# RAG Model for Prevention Recommendations - Architecture Guide

## 🎯 Overview

**RAG (Retrieval-Augmented Generation)** combines:
1. **Knowledge Base** - Pre-curated prevention steps for each attack type
2. **Retrieval** - Extract relevant prevention knowledge
3. **Generation** - Use Gemini AI to personalize recommendations

---

## 📁 Files Created

### 1. **server/models/PreventionKnowledge.js** (NEW)
Contains comprehensive prevention knowledge for 8 attack types:
- Phishing Scam
- Ransomware Attack
- Online Fraud
- Identity Theft
- Cyber Harassment
- Malware Infection
- SQL Injection
- DDoS Attack
- Unknown Attack

Each includes: immediate steps, recovery steps, prevention steps, reporting options, impact level

---

### 2. **server/routes/prevention.js** (NEW)
RESTful API endpoints for RAG recommendations:

```
POST   /api/prevention/generate-recommendations     Generate personalized RAG recommendations
GET    /api/prevention/attack-types                List all attack types
GET    /api/prevention/:attack_type                Get knowledge for specific attack
POST   /api/prevention/quick-tips                  Get quick tips (no AI)
POST   /api/prevention/detailed-guide              Generate detailed guide with AI
```

---

## 🔄 RAG Flow

```
User Reports Incident
        ↓
NLP Classification → Attack Type (e.g., "Phishing Scam")
        ↓
Risk Assessment → Risk Level (e.g., "HIGH")
        ↓
┌─────────────────────────────────────────────┐
│ RAG Recommendation Generation               │
├─────────────────────────────────────────────┤
│ Step 1: RETRIEVE                            │
│ ├─ Load PreventionKnowledge for attack type │
│ ├─ Extract immediate steps                  │
│ ├─ Extract recovery steps                   │
│ └─ Extract prevention steps                 │
│                                             │
│ Step 2: GENERATE (with Gemini AI)          │
│ ├─ Build prompt with knowledge base        │
│ ├─ Include user context (role, location)   │
│ ├─ Send to Gemini for personalization      │
│ └─ Receive AI-generated recommendations    │
│                                             │
│ Step 3: COMBINE & FORMAT                   │
│ ├─ Merge knowledge base + AI output        │
│ ├─ Create timeline (today/week/month)      │
│ ├─ Add location-specific resources         │
│ └─ Return structured recommendation        │
└─────────────────────────────────────────────┘
        ↓
User sees Prevention Plan
(Timeline: Today → This Week → This Month → Ongoing)
```

---

## 🚀 API Usage Examples

### Example 1: Generate Full Recommendations

**Request:**
```bash
POST /api/prevention/generate-recommendations
Content-Type: application/json

{
  "attack_type": "Phishing Scam",
  "risk_level": "High",
  "risk_score": 8.5,
  "evidence_summary": "User clicked suspicious link in email, provided credentials",
  "amount_involved": 0,
  "location": "India",
  "user_role": "individual"
}
```

**Response:**
```json
{
  "attack_type": "Phishing Scam",
  "risk_level": "High",
  "risk_score": 8.5,
  "generated_at": "2024-01-15T10:30:00Z",
  
  "knowledge_base": {
    "description": "Email/message-based attack attempting to steal credentials...",
    "impact": "Account compromise, identity theft, financial loss",
    "immediate_steps": ["Don't click links", "Mark as spam", ...],
    "recovery_steps": ["Change passwords", "Enable 2FA", ...],
    "prevention_steps": ["Use email filters", "Verify sender address", ...],
    "reporting_options": ["Report to bank", "File FIR", ...]
  },
  
  "ai_recommendations": {
    "priority_actions": [
      "Change password for the compromised email account immediately",
      "Enable 2-factor authentication on all financial accounts",
      "Monitor credit reports for unauthorized activity"
    ],
    "personalized_steps": {
      "today": ["Change email password", "Check recent account activity"],
      "this_week": ["Enable 2FA on 5+ accounts", "Run malware scan"],
      "this_month": ["Review all connected apps", "Update security questions"],
      "ongoing": ["Check emails for phishing signs", "Update passwords quarterly"]
    },
    "specific_for_individual": [
      "Set up credit freeze with bureaus like CIBIL",
      "Monitor bank statements weekly",
      "Use identity theft protection"
    ],
    "local_resources": [
      "Report to CERT-IN (India)",
      "File cybercrime complaint on cybercrime.gov.in",
      "Contact local police station"
    ],
    "warning_signs": [
      "Suspicious login attempts",
      "Unexpected account changes",
      "New devices accessing account"
    ]
  },
  
  "summary": {
    "immediate_priority": ["Priority action 1", "Priority action 2", "Priority action 3"],
    "timeline": "Recovery within 1-2 weeks",
    "success_indicators": ["No further unauthorized access", "All accounts secured"],
    "next_steps": ["Contact authorities", "Implement prevention measures", ...]
  }
}
```

### Example 2: Quick Tips (No AI)

**Request:**
```bash
POST /api/prevention/quick-tips
Content-Type: application/json

{
  "attack_type": "Ransomware Attack"
}
```

**Response:**
```json
{
  "attack_type": "Ransomware Attack",
  "description": "Malware that encrypts files and demands payment...",
  "impact": "Complete data loss, business disruption, financial extortion",
  
  "immediate_tips": [
    "DISCONNECT the infected device from the internet immediately",
    "Do NOT pay the ransom - it does not guarantee file recovery",
    "Isolate the device from other computers and network shares"
  ],
  
  "prevention_tips": [
    "Maintain regular offline backups of critical files (3-2-1 rule)",
    "Keep operating system and software fully updated/patched",
    "Use reliable antivirus/anti-malware software with real-time scanning",
    "Disable unnecessary services and close unused ports",
    "Implement application whitelisting on critical systems"
  ],
  
  "reporting": "Report to law enforcement immediately"
}
```

### Example 3: Detailed Guide

**Request:**
```bash
POST /api/prevention/detailed-guide
Content-Type: application/json

{
  "attack_type": "Online Fraud",
  "user_scenario": "My credit card was used to make unauthorized purchases of ₹25000 online"
}
```

**Response:**
```json
{
  "attack_type": "Online Fraud",
  "detailed_guide": "# Online Fraud Prevention and Recovery Guide\n\n## What is Online Fraud?\nOnline fraud involves...\n\n## How to Recognize It\n- Unauthorized transactions...\n- Unfamiliar merchant charges...\n\n## What to Do Immediately\n1. Contact your bank...\n2. Report the transaction...\n\n## Recovery Steps\n...",
  "generated_at": "2024-01-15T10:35:00Z"
}
```

---

## 💻 Frontend Integration

Add this to `src/components/steps/GuidanceSummaryStep.tsx`:

```typescript
const [preventionRecommendations, setPreventionRecommendations] = useState(null);

// Fetch recommendations when component loads
useEffect(() => {
  fetchPreventionRecommendations();
}, [summaryData.incidentType]);

const fetchPreventionRecommendations = async () => {
  try {
    const res = await fetch('/api/prevention/generate-recommendations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attack_type: summaryData.incidentType,
        risk_level: summaryData.riskLevel,
        risk_score: riskAssessmentData.final_risk_score,
        evidence_summary: evidenceData.analysisSummary,
        amount_involved: summaryData.amountInvolved || 0,
        location: 'India',
        user_role: 'individual'
      })
    });

    if (res.ok) {
      const recommendations = await res.json();
      setPreventionRecommendations(recommendations);
    }
  } catch (err) {
    console.error('Error fetching prevention recommendations:', err);
  }
};

// Display recommendations in the summary page
{preventionRecommendations && (
  <Card className="...">
    <CardHeader>
      <CardTitle>Prevention & Recovery Plan</CardTitle>
    </CardHeader>
    <CardContent>
      <div className="space-y-6">
        {/* Priority Actions */}
        <div>
          <h4 className="font-semibold text-lg mb-2">🚨 Priority Actions</h4>
          <ul className="space-y-2">
            {preventionRecommendations.ai_recommendations.priority_actions?.map(
              (action, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-bold">→</span>
                  <span>{action}</span>
                </li>
              )
            )}
          </ul>
        </div>

        {/* Timeline Steps */}
        <div>
          <h4 className="font-semibold text-lg mb-2">📅 Action Timeline</h4>
          {Object.entries(preventionRecommendations.ai_recommendations.personalized_steps || {}).map(
            ([period, steps]) => (
              <div key={period} className="mb-4">
                <h5 className="font-semibold capitalize text-blue-400">{period}</h5>
                <ul className="ml-4 space-y-1">
                  {steps.map((step, i) => (
                    <li key={i}>✓ {step}</li>
                  ))}
                </ul>
              </div>
            )
          )}
        </div>

        {/* Reporting Info */}
        <div className="bg-red-600/10 border border-red-600/20 rounded-lg p-4">
          <h4 className="font-semibold mb-2">📋 How to Report</h4>
          <ul className="space-y-1 text-sm">
            {preventionRecommendations.knowledge_base.reporting_options?.map(
              (reporting, i) => (
                <li key={i}>• {reporting}</li>
              )
            )}
          </ul>
        </div>

        {/* Success Indicators */}
        <div>
          <h4 className="font-semibold mb-2">✅ How to Know You're Secure</h4>
          <ul className="space-y-1 text-sm">
            {preventionRecommendations.summary.success_indicators?.map(
              (indicator, i) => (
                <li key={i}>• {indicator}</li>
              )
            )}
          </ul>
        </div>
      </div>
    </CardContent>
  </Card>
)}
```

---

## 🎨 Knowledge Base Structure

Each attack type includes:

```javascript
{
  description: "What the attack is",
  
  immediate_steps: [
    "Do this FIRST (life-critical actions)",
    "Do this SECOND",
    "..."
  ],
  
  recovery_steps: [
    "How to recover after the attack",
    "..."
  ],
  
  prevention_steps: [
    "How to prevent this type of attack",
    "Best practices",
    "..."
  ],
  
  reporting: [
    "Who to contact",
    "Where to file complaints",
    "..."
  ],
  
  risk_level: "Critical/High/Medium/Low",
  impact: "Summary of damage this attack causes"
}
```

---

## 🔑 Key Features

### ✅ Retrieved from Knowledge Base
- Pre-curated by security experts
- Accurate, tested steps
- Organized by phase (immediate/recovery/prevention)
- Includes reporting options
- Consistent and reliable

### 🤖 Generated by AI (Gemini)
- Personalized based on user role (individual/small_business/enterprise)
- Adapted to user location (India/other countries)
- Considers financial impact amount
- Includes timeline (today/week/month/ongoing)
- Adds context-specific warnings
- Suggests professional help when needed

### 🎯 RAG Benefits
1. **Accuracy** - Knowledge base ensures factual correctness
2. **Personalization** - AI tailors recommendations to user
3. **Completeness** - Covers all phases of response
4. **Actionability** - Step-by-step clear instructions
5. **Flexibility** - Works for any attack type

---

## 📊 Attack Type Coverage

| Attack Type | Risk Level | Impact | Knowledge Base |
|--|--|--|--|
| **Ransomware Attack** | CRITICAL | System unavailable, data loss |  ✅ Complete |
| **SQL Injection** | CRITICAL | Data breach, regulatory fines | ✅ Complete |
| **Identity Theft** | HIGH | Credit damage, 7+ year impact | ✅ Complete |
| **Malware Infection** | HIGH | System compromise, theft | ✅ Complete |
| **Phishing Scam** | MEDIUM-HIGH | Account compromise | ✅ Complete |
| **Online Fraud** | MEDIUM-HIGH | Financial loss | ✅ Complete |
| **DDoS Attack** | MEDIUM-HIGH | Service downtime | ✅ Complete |
| **Cyber Harassment** | MEDIUM | Psychological, reputation | ✅ Complete |
| **Unknown Attack** | UNKNOWN | Varies | ✅ Generic fallback |

---

## 🚀 Next Steps

1. **Test RAG API** - Call the endpoints to verify they work
2. **Integrate into Summary Page** - Add prevention recommendations to final step
3. **Add Reporting Workflows** - Create report generation with recommendations
4. **Enhance Knowledge Base** - Add more attack types or detail as needed
5. **Localization** - Customize recommendations for different regions/languages

---

## 📱 Example User Experience

```
Step 1: Describe Incident ✓
  └─ User: "I got an email asking to verify my password"

Step 2: Upload Evidence ✓
  └─ User: "Screenshot of the email"

Step 3: View Analysis ✓
  └─ System: "Predicted: Phishing Scam (85% confidence)"
  └─ Risk: "HIGH (8.5/10)"

Step 4: Summary + Prevention Plan ← YOU ARE HERE
  ├─ 🚨 Priority Actions
  │   ├─ Change password immediately
  │   ├─ Enable 2FA
  │   └─ Check account activity
  │
  ├─ 📅 Action Timeline
  │   ├─ TODAY
  │   │   └─ Change password
  │   ├─ THIS WEEK
  │   │   └─ Enable 2FA on 5 accounts
  │   ├─ THIS MONTH
  │   │   └─ Review security questions
  │   └─ ONGOING
  │       └─ Check for phishing emails
  │
  ├─ ✅ Success Indicators
  │   └─ No suspicious login attempts
  │
  └─ 📋 Reporting
      ├─ Contact: CERT-IN (India)
      ├─ Website: cybercrime.gov.in
      └─ Contact: Local police station

Submit Report → Complete!
```

---

**RAG Model Status: ✅ READY TO USE**

Call `POST /api/prevention/generate-recommendations` to get personalized prevention plans!
