# DynamicRAG Response Structure - Frontend Developer Guide

## 📦 Response Format from `/api/prevention/generate-recommendations`

When your component makes a POST request to this endpoint, here's the exact response structure you'll receive:

---

## Complete Response Structure

```json
{
  "attack_type": "Ransomware Attack",
  "risk_level": "High",
  "risk_score": 75,
  "generated_at": "2024-12-19T10:30:00.000Z",
  "method": "dynamic_rag",  // or "dynamic_rag_with_ai_augmentation"
  
  "prevention_plan": {
    "immediate_response": {
      "title": "Do This NOW (First 24 hours)",
      "icon": "zap",
      "steps": [
        "ISOLATE affected systems from network immediately",
        "Disconnect from internet to prevent further compromise",
        "Take forensic snapshots of affected devices",
        "Notify your IT security team urgently",
        "Document the incident details thoroughly"
      ],
      "timeline": "URGENT - Next 24 hours"
    },
    
    "short_term_recovery": {
      "title": "Recovery (1-7 days)",
      "icon": "hammer",
      "steps": [
        "Restore systems from clean backups (prior to infection)",
        "Verify backup integrity before restoration",
        "Rebuild systems from known-good installation media",
        "Update all software and security patches",
        "Audit all system access logs"
      ],
      "timeline": "1-7 days"
    },
    
    "medium_term_hardening": {
      "title": "Hardening (1-4 weeks)",
      "icon": "shield",
      "steps": [
        "Maintain regular backup and disaster recovery plans",
        "Keep all software and systems patched",
        "Implement comprehensive logging and monitoring",
        "Schedule regular security audits",
        "Deploy endpoint detection and response (EDR)"
      ],
      "timeline": "1-4 weeks"
    },
    
    "long_term_prevention": {
      "title": "Long-Term Prevention (Ongoing)",
      "icon": "target",
      "steps": [
        "Continuous security training for employees",
        "Regular disaster recovery drills",
        "Maintain multi-factor authentication across systems",
        "Regular vulnerability scans and penetration testing",
        "Keep security standards up to date"
      ],
      "timeline": "Continuous improvement"
    },
    
    "local_resources": [
      "India Cyber Crime Coordination Centre (I4C) - Contact through registered FIR",
      "Local Police Cybercrime Cell - File official report if financial loss > ₹1 Lakh",
      "MEITY (Ministry of Electronics and IT) - For critical infrastructure incidents"
    ],
    
    "role_specific": [
      "Notify your business insurance provider",
      "Assess impact on customer data and notify if needed",
      "Review business continuity plans"
    ],
    
    "quick_wins": [
      "Change all passwords immediately",
      "Enable backup power sources (UPS)",
      "Test backup restoration procedures"
    ]
  },
  
  "context": {
    "impact_assessment": {
      "availability": 0.75,        // 0-1 scale, 75%
      "confidentiality": 0,        // 0%
      "integrity": 0,              // 0%
      "financial": 0.75,           // 75%
      "reputational": 0,           // 0%
      "summary": "This high-risk incident affects availability, financial"
    },
    
    "reporting_guidance": {
      "should_notify_authorities": true,
      "required_reporting": [
        "Financial: Contact your bank immediately",
        "Legal: Document all incident details for legal proceedings",
        "Law Enforcement: File FIR with local Cybercrime Cell"
      ],
      "recommended_actions": [
        "Report to India Cyber Crime Coordination Centre (I4C)",
        "File FIR with local Police Cybercrime Cell",
        "Contact FBI IC3 if international involvement",
        "Document all incident details and timeline",
        "Preserve evidence for law enforcement"
      ],
      "india_specific": true,
      "rti_applicable": true,
      "data_breach_notification_required": false
    },
    
    "user_guidance": {
      "role": "small_business",
      "location": "Mumbai",
      "context": [
        "Notify your business insurance provider",
        "Assess impact on customer data and notify if needed",
        "Review business continuity plans",
        "Consider reporting to local Police Cybercrime Cell",
        "Review MEITY guidelines for data security",
        "Check if RBI/regulatory reporting required"
      ]
    }
  },
  
  "all_steps_reference": [
    "ISOLATE affected systems from network immediately",
    "Disconnect from internet to prevent further compromise",
    "Take forensic snapshots of affected devices",
    "... (all 20+ steps flattened into single array for reference)"
  ],
  
  "ai_personalization": {
    // OPTIONAL - Only present if AI augmentation successful
    "local_resources": [...],
    "role_specific_advice": [...],
    "quick_wins": [...],
    "avoid_common_mistakes": [...],
    "timeline_estimate": "2-4 weeks for full recovery",
    "success_criteria": [...]
  }
}
```

---

## 🎨 Display Recommendations

### Layout Option 1: Tabbed Interface
```
Tabs: [IMMEDIATE] [RECOVERY] [HARDENING] [LONG-TERM]

IMMEDIATE tab shows:
- Title: "Do This NOW (First 24 hours)"
- Icon: ⚡ (zap)
- Timeline: "URGENT - Next 24 hours"
- Steps as numbered list (red/critical styling)
```

### Layout Option 2: Timeline/Vertical Timeline
```
Timeline View:
   ⚡ NOW (24 hours)
      ├─ Step 1: ISOLATE affected systems...
      ├─ Step 2: Disconnect from internet...
      └─ Step 3: Take forensic snapshots...
   
   🔨 RECOVERY (1-7 days)
      ├─ Step 1: Restore systems from backups...
      └─ Step 2: Verify backup integrity...
   
   🛡️ HARDENING (1-4 weeks)
      └─ Step 1: Maintain regular backup plans...
   
   🎯 ONGOING
      └─ Step 1: Continuous security training...
```

### Layout Option 3: Accordion (Collapsible)
```
▼ Do This NOW (First 24 hours) ⚡
  ├─ ISOLATE affected systems from network immediately
  ├─ Disconnect from internet to prevent further compromise
  ├─ Take forensic snapshots of affected devices
  └─ 5 total steps (show 3, "2 more...")

▶ Recovery (1-7 days) 🔨
  (collapsed - click to expand)

▶ Hardening (1-4 weeks) 🛡️
  (collapsed - click to expand)

▶ Long-Term Prevention (Ongoing) 🎯
  (collapsed - click to expand)
```

---

## 📊 Impact Assessment Display

### Visual Representation Option 1: Progress Bars
```
📊 IMPACT ASSESSMENT

Availability:    ████████████████░░░░ 75%
Confidentiality: ░░░░░░░░░░░░░░░░░░░░  0%
Integrity:       ░░░░░░░░░░░░░░░░░░░░  0%
Financial:       ████████████████░░░░ 75%
Reputational:    ░░░░░░░░░░░░░░░░░░░░  0%

Summary: This high-risk incident affects availability and financial systems
```

### Visual Representation Option 2: Color-Coded
```
🔴 Availability:    75% (Critical)
🟢 Confidentiality:  0% (Safe)
🟢 Integrity:        0% (Safe)
🔴 Financial:       75% (Critical)
🟢 Reputational:     0% (Safe)
```

### Visual Representation Option 3: Five-Point Star
```
        Availability
             •
            / \
    Confidentiality---Integrity
            \ /
             •
        Financial

(Plot points on star - larger = more impact)
```

---

## 💬 Role-Specific Guidance Display

Based on `user_guidance.role` and `user_guidance.context`:

### For Individual
```
👤 YOUR PERSONALIZED GUIDANCE:
• As an individual, prioritize personal financial security
• Monitor credit reports for fraud
• Consider identity theft protection services
• Document all incident details for your records
```

### For Small Business
```
🏢 YOUR BUSINESS GUIDANCE:
• Notify your business insurance provider immediately
• Assess impact on customer data and notify if needed
• Review business continuity plans
• Contact local Police Cybercrime Cell for official report
```

### For Enterprise
```
🏛️ ENTERPRISE INCIDENT RESPONSE:
• Activate incident response team immediately
• Brief board/executive leadership on status
• Engage external cybersecurity incident responders
• Coordinate with legal and PR teams
• Consider securities law notification requirements
```

---

## 🚨 Reporting Guidance Display

### Info Box: What You Need to Do
```
⚖️ REPORTING & COMPLIANCE REQUIREMENTS:

IMMEDIATE (Next 24 hours):
✓ Contact your bank/financial institution
✓ Document all incident details
✓ File FIR with local Cybercrime Cell (for crimes > ₹1L)

RESOURCES:
📞 India Cyber Crime Coordination Centre (I4C)
📞 Local Police Cybercrime Cell
📞 MEITY (Ministry of Electronics & IT)

LEGAL:
Consider consulting a lawyer about:
• Data protection act compliance
• Insurance claims notification
• Customer notification requirements
```

---

## 🎯 Component Implementation Example

```typescript
// Using the response structure
interface PreventionPlan {
  immediate_response: TimeframedActions;
  short_term_recovery: TimeframedActions;
  medium_term_hardening: TimeframedActions;
  long_term_prevention: TimeframedActions;
  local_resources?: string[];
  role_specific?: string[];
  quick_wins?: string[];
}

interface TimeframedActions {
  title: string;
  icon: string;
  steps: string[];
  timeline: string;
}

// In component:
const renderPreventionPlan = (plan: PreventionPlan) => {
  return (
    <div className="prevention-plan">
      {/* Immediate - highest priority, always visible */}
      <ActionSection 
        title={plan.immediate_response.title}
        icon={plan.immediate_response.icon}
        steps={plan.immediate_response.steps}
        timeline={plan.immediate_response.timeline}
        priority="critical"
      />
      
      {/* Recovery - medium priority */}
      <ActionSection 
        title={plan.short_term_recovery.title}
        icon={plan.short_term_recovery.icon}
        steps={plan.short_term_recovery.steps}
        timeline={plan.short_term_recovery.timeline}
        priority="high"
      />
      
      {/* Hardening & Long-term - collapsible */}
      <Accordion>
        <AccordionItem title={plan.medium_term_hardening.title}>
          <StepsList steps={plan.medium_term_hardening.steps} />
        </AccordionItem>
        <AccordionItem title={plan.long_term_prevention.title}>
          <StepsList steps={plan.long_term_prevention.steps} />
        </AccordionItem>
      </Accordion>
      
      {/* Impact & Reporting */}
      <ImpactAssessment impacts={context.impact_assessment} />
      <ReportingGuidance reporting={context.reporting_guidance} />
      <UserGuidance user={context.user_guidance} />
    </div>
  );
};
```

---

## ✅ Data Validation Checklist

When receiving response, verify:

- [ ] `attack_type` exists and matches RiskClassifier types
- [ ] `risk_score` is 0-100
- [ ] `prevention_plan` has 4 timeframe objects
- [ ] Each timeframe has `title`, `icon`, `steps`, `timeline`
- [ ] `steps` array is not empty
- [ ] `impact_assessment` values are 0-1 (normalized)
- [ ] `impact_assessment.summary` explains the impact
- [ ] `user_guidance.context` is array of strings
- [ ] `reporting_guidance.recommended_actions` has items (or empty array)

---

## 🔄 Handling Different Response Methods

If `method === "dynamic_rag_with_ai_augmentation"`:
- Additional `ai_personalization` object will be present
- Can use this to enhance display with AI-generated local resources
- Fallback gracefully if this object is missing

If `method === "dynamic_rag"`:
- Core prevention steps are generated by pattern-based model
- No AI personalization included
- Display as-is without expecting `ai_personalization`

---

## 📌 Important Notes

1. **Always display immediate_response prominently** - These are critical first steps
2. **Impact assessment should be visible but not overwhelming** - Use subtle colors/styling
3. **Reporting guidance is legal/compliance - make it prominent** - Users need to know who to contact
4. **Role-specific guidance adds context** - Show it near other actions so users feel understood
5. **Local resources (India focus) - make them easy to copy/share** - Users will need to contact authorities

---

**Last Updated:** 2024-12-19  
**For:** Frontend developers integrating DynamicRAG responses  
**Contact:** Refer to NEXT_STEPS.md for backend questions
