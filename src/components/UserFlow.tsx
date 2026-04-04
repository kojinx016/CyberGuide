import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StepIndicator } from "./StepIndicator";
import { IncidentDescriptionStep } from "./steps/IncidentDescriptionStep";
import { EvidenceDetailsStep } from "./steps/EvidenceDetailsStep";
import { IncidentAnalysisStep } from "./steps/IncidentAnalysisStep";
import { GuidanceSummaryStep } from "./steps/GuidanceSummaryStep";
import { ArrowLeft, ArrowRight, Check, ChevronDown, FileText, LogOut, Shield, UserCircle2 } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const steps = [
  { id: 1, title: "Describe Incident", description: "Tell us what happened" },
  { id: 2, title: "Add Evidence", description: "Upload supporting files" },
  { id: 3, title: "View Analysis", description: "Review findings" },
  { id: 4, title: "Summary", description: "Final steps" },
];

interface UserFlowProps {
  mode?: 'landing' | 'user-report';
}

export function UserFlow({ mode = 'landing' }: UserFlowProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, logout, user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [incidentId, setIncidentId] = useState<number | null>(null);
  const [screenshotFiles, setScreenshotFiles] = useState<File[]>([]);
  // Always show intro on first page load
  const [showIntro, setShowIntro] = useState(() => {
    if (mode === 'user-report') {
      return false;
    }
    // Only skip intro if explicitly told to, otherwise always show it
    const state = location.state as { skipIntro?: boolean } | null;
    return !state?.skipIntro;
  });
  const [introFading, setIntroFading] = useState(false);
  const [userRole, setUserRole] = useState<'user' | 'admin' | null>(mode === 'user-report' ? 'user' : null);

  // Skip intro when coming back from admin dashboard
  useEffect(() => {
    console.log('[CyberGuide] UserFlow mounted. showIntro =', showIntro);
    const state = location.state as { skipIntro?: boolean; role?: 'user' | 'admin' } | null;
    if (mode === 'user-report') {
      setShowIntro(false);
      setUserRole('user');
      return;
    }
    if (state?.skipIntro) {
      console.log('[CyberGuide] skipIntro flag found, hiding intro');
      setShowIntro(false);
    }
    if (state?.role) {
      setUserRole(state.role);
    }
  }, [location, mode, showIntro]);

  // Theme colors based on role
  const getThemeColors = () => {
    if (userRole === 'user') {
      return {
        primary: 'blue',
        bg: 'bg-blue-600',
        bgHover: 'bg-blue-700',
        bgLight: 'bg-blue-500/10',
        border: 'border-blue-500',
        text: 'text-blue-400',
        accent: 'from-blue-400 to-cyan-400',
        shadow: 'shadow-blue-500/20',
      };
    } else if (userRole === 'admin') {
      return {
        primary: 'purple',
        bg: 'bg-purple-600',
        bgHover: 'bg-purple-700',
        bgLight: 'bg-purple-500/10',
        border: 'border-purple-500',
        text: 'text-purple-400',
        accent: 'from-purple-400 to-pink-400',
        shadow: 'shadow-purple-500/20',
      };
    }
    return {
      primary: 'blue',
      bg: 'bg-blue-600',
      bgHover: 'bg-blue-700',
      bgLight: 'bg-blue-500/10',
      border: 'border-blue-500',
      text: 'text-blue-400',
      accent: 'from-blue-400 to-cyan-400',
      shadow: 'shadow-blue-500/20',
    };
  };

  const theme = getThemeColors();
  
  // Step 1 data
  const [incidentData, setIncidentData] = useState({
    name: "",
    phoneNumber: "",
    description: "",
    incidentDate: "",
    amountInvolved: "",
  });

  // Step 2 data
  const [evidenceData, setEvidenceData] = useState({
    screenshots: [] as string[],
    transactionId: "",
    phoneNumber: "",
    suspiciousUrl: "",
    analysisSummary: "",
  });

  // NLP Classification data
  const [classificationData, setClassificationData] = useState({
    attack_type: "Unknown Attack",
    classification_confidence: 0,
    keywords_found: [] as string[],
    quality_score: 0,
    is_unknown: true,
  });

  // Final Risk Assessment data
  const [riskAssessmentData, setRiskAssessmentData] = useState<{
    final_risk_level: "Low" | "Medium" | "High";
    final_risk_score: number;
    classification_confidence: number;
    attack_type: string;
    evidence_present: boolean;
  }>({
    final_risk_level: "Medium",
    final_risk_score: 50,
    classification_confidence: 0,
    attack_type: "Unknown Attack",
    evidence_present: false,
  });


  // Computed analysis data (would come from backend in real app)
  const calculateRiskScore = () => {
    let score = classificationData.classification_confidence ?? 0;
    if (evidenceData.screenshots.length > 0) score += 10;
    if (evidenceData.transactionId) score += 5;
    if (evidenceData.suspiciousUrl) score += 10;
    if (incidentData.amountInvolved && Number(incidentData.amountInvolved) > 10000) score += 15;
    return Math.min(100, score);
  };

  const analysisData = {
    category: classificationData.attack_type,
    riskLevel: (calculateRiskScore() >= 70 ? "high" : calculateRiskScore() >= 40 ? "medium" : "low") as "low" | "medium" | "high",
    riskScore: calculateRiskScore(),
    classificationConfidence: classificationData.classification_confidence,
    evidenceComplete: evidenceData.screenshots.length > 0 || 
                      evidenceData.transactionId !== "" || 
                      evidenceData.phoneNumber !== "" ||
                      evidenceData.suspiciousUrl !== "",
    confidence: classificationData.classification_confidence,
  };

  const effectiveIncidentType = riskAssessmentData.attack_type || analysisData.category;
  const effectiveRiskLevel = (riskAssessmentData.final_risk_level?.toLowerCase() as "low" | "medium" | "high" | undefined) || analysisData.riskLevel;
  const effectiveRiskScore = riskAssessmentData.final_risk_score ?? analysisData.riskScore;
  const effectiveEvidenceComplete = riskAssessmentData.evidence_present ?? analysisData.evidenceComplete;

  const summaryData = {
    incidentType: effectiveIncidentType,
    riskLevel: effectiveRiskLevel,
    evidenceComplete: effectiveEvidenceComplete,
    incidentDate: incidentData.incidentDate,
    amountInvolved: incidentData.amountInvolved,
  };

  const summaryReady = (() => {
    const phoneDigits = (incidentData.phoneNumber || '').replace(/\D/g, '');
    return (
      incidentData.name.trim().length >= 2 &&
      phoneDigits.length >= 8 &&
      incidentData.description.trim().length >= 20
    );
  })();

  const canProceed = () => {
    if (currentStep === 1) {
      const phoneDigits = (incidentData.phoneNumber || '').replace(/\D/g, '');
      return (
        incidentData.name.trim().length >= 2 &&
        phoneDigits.length >= 8 &&
        incidentData.description.trim().length >= 20
      );
    }
    return true;
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const classifyIncident = async (description: string) => {
    try {
      console.log('Classifying incident description...');
      const res = await fetch('/api/nlp/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description }),
      });

      if (!res.ok) {
        let errMsg = 'Classification failed';
        try {
          const body = await res.json();
          errMsg = body && body.error ? body.error : JSON.stringify(body);
        } catch (e) {
          try { errMsg = await res.text(); } catch {};
        }
        throw new Error(errMsg);
      }

      const classification = await res.json();
      console.log('Classification result:', classification);
      setClassificationData({
        attack_type: classification.attack_type,
        classification_confidence: classification.classification_confidence || 0,
        keywords_found: classification.keywords_found || [],
        quality_score: classification.quality_score || 0,
        is_unknown: classification.is_unknown || false,
      });

      if (classification.is_unknown || classification.is_vague) {
        toast({
          title: 'Unable to Classify',
          description: classification.reason || 'Please provide more details about the incident',
          variant: 'destructive'
        });
      } else {
        toast({
          title: 'Classification Complete',
          description: `Detected: ${classification.attack_type} (${classification.classification_confidence}% confidence)`,
        });
      }

      // Return classification for caller
      return classification;
    } catch (err) {
      console.error('Error classifying incident:', err);
      toast({ 
        title: 'Classification Error', 
        description: String(err?.message || err),
        variant: 'destructive'
      });
      return null;
    }
  };

  const calculateRiskAssessment = async (createdIncidentId: number) => {
    try {
      console.log('Calculating risk assessment for incident:', createdIncidentId);
      
      const res = await fetch('/api/risk-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ incident_id: createdIncidentId }),
      });

      if (!res.ok) {
        let errMsg = 'Risk assessment failed';
        try {
          const body = await res.json();
          errMsg = body && body.error ? body.error : JSON.stringify(body);
        } catch (e) {
          try { errMsg = await res.text(); } catch {};
        }
        throw new Error(errMsg);
      }

      const assessment = await res.json();
      console.log('Risk assessment result:', assessment);
      
      setRiskAssessmentData({
        final_risk_level: assessment.final_risk_level,
        final_risk_score: assessment.final_risk_score,
        classification_confidence: assessment.classification_confidence,
        attack_type: assessment.attack_type ?? assessment.crime_type,
        evidence_present: assessment.evidence_present,
      });

      toast({
        title: 'Risk Assessment Complete',
        description: `Risk Level: ${assessment.final_risk_level} (Score: ${assessment.final_risk_score}/100)`,
      });
    } catch (err) {
      console.error('Error calculating risk assessment:', err);
      toast({ 
        title: 'Risk Assessment Error', 
        description: String(err?.message || err),
        variant: 'destructive'
      });
    }
  };

  const hasEvidence = 
    evidenceData.screenshots.length > 0 || 
    evidenceData.transactionId.trim() !== "" || 
    evidenceData.phoneNumber.trim() !== "" ||
    evidenceData.suspiciousUrl.trim() !== "";

  // Remove auto-hide intro - only hide when Get Started is clicked
  useEffect(() => {
    // Intro stays visible until user clicks Get Started button
  }, []);

  const handleSkipIntro = () => {
    console.log('[CyberGuide] Skipping intro, showing role selection...');
    setIntroFading(true);
    setTimeout(() => setShowIntro(false), 300);
  };

  const handleContinueAsUser = () => {
    if (isAuthenticated) {
      navigate('/report');
      return;
    }

    navigate('/login', {
      state: {
        redirectTo: '/report',
      },
    });
  };

  const handleLogout = () => {
    logout();
    setUserRole(null);
    setCurrentStep(1);
    setIncidentId(null);
    setShowIntro(mode === 'landing');
    navigate('/');
  };

  const handleOpenSummary = () => {
    if (!summaryReady) {
      toast({
        title: 'Summary unavailable',
        description: 'Complete the incident details first to generate a meaningful summary.',
        variant: 'destructive',
      });
      return;
    }

    setCurrentStep(4);
  };

  const saveEvidence = async (createdIncidentId: number) => {
    try {
      // Only save if there are actual files to save
      if (screenshotFiles.length === 0) {
        console.log('No screenshot files to save, skipping evidence save...');
        return;
      }

      // Convert and compress screenshot files to Base64
      const screenshotData: string[] = [];
      for (const file of screenshotFiles) {
        try {
          // For image files, compress them
          if (file.type.startsWith('image/')) {
            const compressedBase64 = await compressImage(file);
            screenshotData.push(compressedBase64);
          } else {
            // For other files (PDFs, etc.), just convert to Base64
            const base64 = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as string);
              reader.onerror = reject;
              reader.readAsDataURL(file);
            });
            screenshotData.push(base64);
          }
        } catch (err) {
          console.error(`Error converting file ${file.name} to Base64:`, err);
        }
      }

      // If all conversions failed, skip
      if (screenshotData.length === 0) {
        console.log('Failed to convert any files to Base64, skipping evidence save...');
        toast({
          title: 'Conversion Error',
          description: 'Failed to convert files. Please try uploading again.',
          variant: 'destructive',
        });
        return;
      }

      const evidencePayload = {
        incident_id: createdIncidentId,
        screenshots: screenshotData,
        transaction_id: evidenceData.transactionId,
        suspicious_phone_number: evidenceData.phoneNumber,
        suspicious_url: evidenceData.suspiciousUrl,
        analysis_summary: evidenceData.analysisSummary || '',
      };

      console.log('📤 Saving evidence with payload. Screenshot count:', screenshotData.length, 'Total size:', JSON.stringify(evidencePayload).length, 'bytes');

      const res = await fetch('/api/evidence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(evidencePayload),
      });

      if (!res.ok) {
        let errMsg = 'Failed to save evidence';
        try {
          const body = await res.json();
          errMsg = body && body.error ? body.error : JSON.stringify(body);
        } catch (e) {
          try { errMsg = await res.text(); } catch {};
        }
        console.error('Evidence save failed with status', res.status, ':', errMsg);
        throw new Error(errMsg);
      }

      const savedEvidence = await res.json();
      console.log('✅ Evidence saved successfully with ID:', savedEvidence.evidence_id, 'Count:', savedEvidence.count);
      
      if (savedEvidence.count > 0) {
        toast({
          title: 'Evidence Saved!',
          description: `${savedEvidence.count} screenshot(s) have been saved for incident ${createdIncidentId}`,
        });
      }

      // Ask server to process evidence screenshots via Groq
      try {
        const groqResp = await fetch('/api/groq/process-evidence', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ incident_id: createdIncidentId }),
        });

        if (groqResp.ok) {
          const groqBody = await groqResp.json();
          console.log('Evidence processed by Groq:', groqBody);
          // store summary locally for UI
          setEvidenceData(prev => ({ ...prev, analysisSummary: groqBody.summary || '' }));
          toast({ title: 'Evidence Analyzed', description: 'Evidence summary generated.' });
        } else {
          console.warn('Groq evidence processing failed');
        }
      } catch (e) {
        console.error('Error calling groq process-evidence:', e);
      }

      // Analyze images and save summary to report
      try {
        const reportResp = await fetch('/api/groq/analyze-for-report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ incident_id: createdIncidentId }),
        });

        if (reportResp.ok) {
          const reportBody = await reportResp.json();
          console.log('Image summary saved to report:', reportBody);
          toast({ 
            title: 'Image Analysis Complete', 
            description: 'Cyber attack analysis from images saved to report.' 
          });
        } else {
          console.warn('Image analysis for report failed');
        }
      } catch (e) {
        console.error('Error calling analyze-for-report:', e);
      }

      // Now calculate the final risk assessment
      await calculateRiskAssessment(createdIncidentId);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.error('❌ Error saving evidence:', errorMsg);
      console.error('Full error object:', err);
      toast({ 
        title: 'Evidence Save Error', 
        description: errorMsg || 'Failed to save evidence. Please check the console for details.',
        variant: 'destructive'
      });
    }
  };

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Reduce dimensions if too large (max 1200px)
          const maxDim = 1200;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Could not get canvas context'));
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          
          // Compress with quality 0.7 (70%)
          const compressed = canvas.toDataURL(file.type, 0.7);
          console.log(`Compressed ${file.name}: original size would be large, compressed to ~${Math.round(compressed.length / 1024)}KB`);
          resolve(compressed);
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = event.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };

  const handleNext = async () => {
    // Save evidence if on step 2 before moving to step 3
    if (currentStep === 2 && incidentId) {
      setSubmitting(true);
      try {
        await saveEvidence(incidentId);
      } finally {
        setSubmitting(false);
      }
    }
    
    // Calculate risk assessment even if no evidence
    if (currentStep === 2 && incidentId && !hasEvidence) {
      setSubmitting(true);
      try {
        await calculateRiskAssessment(incidentId);
      } finally {
        setSubmitting(false);
      }
    }
    
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        name: incidentData.name,
        phone_number: incidentData.phoneNumber,
        incident_date: incidentData.incidentDate || new Date().toISOString(),
        amount_involved: Number(String(incidentData.amountInvolved).replace(/[^0-9.-]/g, '')) || 0,
        description: incidentData.description,
        risk_score: analysisData.riskScore,
        evidence_status: analysisData.evidenceComplete ? 'complete' : 'incomplete',
      };

      console.log('📝 Submitting incident for server-side classification and persistence');

      const res = await fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      let created = null;
      if (!res.ok) {
        let errMsg = 'Submission failed';
        try {
          const body = await res.json();
          errMsg = body && body.error ? body.error : JSON.stringify(body);
        } catch (e) {
          try { errMsg = await res.text(); } catch {};
        }
        throw new Error(errMsg);
      } else {
        created = await res.json();
      }

      const createdIncidentId = created.incident_id || created._id;
      setIncidentId(createdIncidentId);

      setClassificationData({
        attack_type: created.crime_type || 'Unknown Attack',
        classification_confidence: created.classification_confidence || 0,
        keywords_found: [],
        quality_score: created.classification_confidence || 0,
        is_unknown: !created.crime_type || created.crime_type === 'Unknown Attack',
      });

      toast({
        title: 'Incident Saved!',
        description: `Saved as ${created.crime_type || 'Unknown Attack'} with ${created.classification_confidence || 0}% confidence (ID: ${createdIncidentId}).`,
      });

      // Create a report record with classification details
      try {
        const reportPayload = {
          incident_id: createdIncidentId,
          attack_type: created.crime_type || 'Unknown Attack',
          classification_confidence: created.classification_confidence || 0,
        };

        const rep = await fetch('/api/reports', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(reportPayload),
        });

        if (rep.ok) {
          const repBody = await rep.json();
          console.log('Report created:', repBody);
        } else {
          console.warn('Failed to create report');
        }
      } catch (e) {
        console.error('Error creating report:', e);
      }

      // Move to next step (Add Evidence)
      setCurrentStep(2);
    } catch (err) {
      console.error(err);
      toast({ title: 'Submission Error', description: String(err?.message || err) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinish = async () => {
    setSubmitting(true);
    try {
      // If we haven't saved the incident yet (shouldn't happen normally), do it now
      let createdIncidentId = incidentId;
      
      if (!createdIncidentId) {
        const payload = {
          name: incidentData.name,
          phone_number: incidentData.phoneNumber,
          incident_date: incidentData.incidentDate || new Date().toISOString(),
          amount_involved: Number(String(incidentData.amountInvolved).replace(/[^0-9.-]/g, '')) || 0,
          description: incidentData.description,
          crime_type: analysisData.category,
          risk_level: analysisData.riskLevel.charAt(0).toUpperCase() + analysisData.riskLevel.slice(1),
          risk_score: analysisData.riskScore,
          evidence_status: analysisData.evidenceComplete ? 'complete' : 'incomplete',
        };

        const res = await fetch('/api/incidents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        let created = null;
        if (!res.ok) {
          let errMsg = 'Submission failed';
          try {
            const body = await res.json();
            errMsg = body && body.error ? body.error : JSON.stringify(body);
          } catch (e) {
            try { errMsg = await res.text(); } catch {};
          }
          throw new Error(errMsg);
        } else {
          created = await res.json();
        }

        createdIncidentId = created.incident_id || created._id;
        setIncidentId(createdIncidentId);
      }

      // Save evidence if any
      await saveEvidence(createdIncidentId);

      toast({
        title: 'Report Submitted',
        description: `Your incident report has been submitted (ID: ${createdIncidentId}).`,
      });

      // Reset flow or navigate after submission
      setTimeout(() => {
        setCurrentStep(1);
        setIncidentId(null);
        setIncidentData({ name: '', phoneNumber: '', description: '', incidentDate: '', amountInvolved: '' });
        setEvidenceData({ screenshots: [], transactionId: '', phoneNumber: '', suspiciousUrl: '', analysisSummary: '' });
      }, 800);
    } catch (err) {
      console.error(err);
      toast({ title: 'Submission Error', description: String(err?.message || err) });
    } finally {
      setSubmitting(false);
    }
  }; 

  // Note: Admin users now stay in the same workflow with a back button instead of redirecting
  // useEffect(() => {
  //   if (userRole === 'admin') {
  //     navigate('/admin');
  //   }
  // }, [userRole, navigate]);

  return (
    <div className="min-h-screen bg-background">
      {/* Intro Section */}
      {showIntro && (
        <div className={`fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/95 backdrop-blur-sm ${introFading ? 'fade-out' : 'fade-in'}`}>
          <div className="text-center space-y-6 px-4">
            {/* Animated Icon */}
            <div className="intro-icon">
              <Shield className="mx-auto h-24 w-24 text-blue-500 drop-shadow-lg" />
            </div>
            
            {/* Animated Title */}
            <h1 className="intro-title mb-6 text-6xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Welcome to CyberGuide
            </h1>
            
            {/* Animated Message */}
            <p className="intro-message mx-auto max-w-2xl text-lg text-gray-200">
              "Making cyber crime reporting smarter, clearer, and safer."
            </p>
            
            {/* Animated Button */}
            <div className="intro-button pt-4">
              <Button 
                onClick={handleSkipIntro}
                className="gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-6 text-lg shadow-lg hover:shadow-xl transition-all"
              >
                Get Started
                <ArrowRight className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className={`border-b transition-colors duration-300 ${userRole === 'user' ? 'border-blue-600' : userRole === 'admin' ? 'border-purple-600' : 'border-slate-800'} ${userRole ? 'bg-gradient-to-r from-slate-900 to-slate-800' : 'bg-gradient-to-r from-slate-950 to-slate-900'}`}>
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className={`h-10 w-10 rounded-lg transition-all duration-300 ${userRole === 'user' ? 'ring-2 ring-blue-400' : userRole === 'admin' ? 'ring-2 ring-purple-400' : ''}`}>
              <img src="/logo.png" alt="CyberGuide Logo" className="h-10 w-10 rounded-lg" />
            </div>
            <div>
              <h1 className={`text-xl font-semibold transition-colors duration-300 ${
                userRole === 'user' ? 'bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent' :
                userRole === 'admin' ? 'bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent' :
                'text-white'
              }`}>CyberGuide</h1>
              <p className="text-xs text-muted-foreground">Incident Reporting System</p>
            </div>
          </div>
          {userRole === 'admin' && !showIntro && (
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate("/admin-login")}
                className={`${userRole === 'admin' ? 'border-purple-600/50 text-purple-400 hover:bg-purple-600/10' : ''}`}
              >
                <Shield className="mr-2 h-4 w-4" />
                Go to Admin Panel
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setUserRole(null)}
                className={`${userRole === 'admin' ? 'border-purple-600/50 text-purple-400 hover:bg-purple-600/10' : ''}`}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            </div>
          )}
          {userRole === 'user' && !showIntro && (
            <div className="flex items-center gap-2">
              {isAuthenticated && user && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="hidden sm:flex items-center gap-3 rounded-md border border-blue-600/40 bg-blue-600/10 px-3 py-1.5 text-left transition-colors hover:bg-blue-600/15">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-blue-300">
                          {user.fullName || user.username || user.email}
                        </p>
                        <p className="truncate text-xs text-slate-400">{user.email}</p>
                      </div>
                      <ChevronDown className="h-4 w-4 shrink-0 text-blue-300" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 border-blue-900/50 bg-slate-900 text-slate-100">
                    <DropdownMenuLabel className="text-slate-200">My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-slate-800" />
                    <DropdownMenuItem onClick={() => navigate('/dashboard')} className="cursor-pointer focus:bg-slate-800 focus:text-blue-300">
                      <UserCircle2 className="mr-2 h-4 w-4" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled={!summaryReady} onClick={handleOpenSummary} className="cursor-pointer focus:bg-slate-800 focus:text-blue-300 data-[disabled]:cursor-not-allowed">
                      <FileText className="mr-2 h-4 w-4" />
                      {summaryReady ? 'Summary' : 'Summary (complete details first)'}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-slate-800" />
                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-400 focus:bg-slate-800 focus:text-red-300">
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => mode === 'user-report' ? navigate('/') : setUserRole(null)}
                className={`${userRole === 'user' ? 'border-blue-600/50 text-blue-400 hover:bg-blue-600/10' : ''}`}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* User/Admin Selection */}
      {!showIntro && !userRole && (
        <div className="min-h-[calc(100vh-120px)] flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
          <div className="w-full max-w-4xl px-4">
            <div className="space-y-8">
              {/* Title */}
              <div className="text-center space-y-3">
                <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  Select Your Role
                </h2>
                <p className="text-gray-300 text-lg">
                  Choose how you want to proceed
                </p>
              </div>

              {/* Role Selection Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
                {/* User Card */}
                <div
                  onClick={handleContinueAsUser}
                  className="group cursor-pointer"
                >
                  <div className="h-full rounded-xl border border-gray-700 bg-slate-800/50 p-8 transition-all duration-300 hover:border-blue-500 hover:bg-slate-800/80 hover:shadow-lg hover:shadow-blue-500/20">
                    <div className="space-y-4">
                      <div className="inline-flex rounded-lg bg-blue-500/20 p-3">
                        <Shield className="h-8 w-8 text-blue-400" />
                      </div>
                      <h3 className="text-2xl font-bold text-white">User</h3>
                      <p className="text-gray-300">
                        Report a cyber incident, get AI-powered analysis, and track your case
                      </p>
                      <ul className="space-y-2 text-sm text-gray-400 pt-4">
                        <li className="flex gap-2">
                          <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>Report cyber incidents</span>
                        </li>
                        <li className="flex gap-2">
                          <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>AI-powered classification</span>
                        </li>
                        <li className="flex gap-2">
                          <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>Risk assessment</span>
                        </li>
                        <li className="flex gap-2">
                          <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>Evidence upload & analysis</span>
                        </li>
                      </ul>
                      <Button className="w-full mt-6 bg-blue-600 hover:bg-blue-700 gap-2">
                        Continue as User
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Admin Card */}
                <div
                  className="group cursor-pointer"
                >
                  <div className="h-full rounded-xl border border-gray-700 bg-slate-800/50 p-8 transition-all duration-300 hover:border-purple-500 hover:bg-slate-800/80 hover:shadow-lg hover:shadow-purple-500/20">
                    <div className="space-y-4">
                      <div className="inline-flex rounded-lg bg-purple-500/20 p-3">
                        <Shield className="h-8 w-8 text-purple-400" />
                      </div>
                      <h3 className="text-2xl font-bold text-white">Admin</h3>
                      <p className="text-gray-300">
                        Manage incidents, monitor trends, and oversee cyber threat intelligence
                      </p>
                      <ul className="space-y-2 text-sm text-gray-400 pt-4">
                        <li className="flex gap-2">
                          <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>View all incidents</span>
                        </li>
                        <li className="flex gap-2">
                          <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>Analytics dashboard</span>
                        </li>
                        <li className="flex gap-2">
                          <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>Risk monitoring</span>
                        </li>
                        <li className="flex gap-2">
                          <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>Threat intelligence</span>
                        </li>
                      </ul>
                      <Button className="w-full mt-6 bg-purple-600 hover:bg-purple-700 gap-2" onClick={() => navigate('/admin-login')}>
                        Go to Admin Panel
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Form Content - Only show after role is selected */}
      {!showIntro && userRole && (
      <main className={`min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 transition-all duration-500`}>
      <div className="container mx-auto px-4 py-8">
        {/* Step Indicator */}
        <div className="mb-8">
          <StepIndicator steps={steps} currentStep={currentStep} userRole={userRole} />
        </div>

        {/* Step Content */}
        <div className="mx-auto max-w-3xl">
          {currentStep === 1 && (
            <IncidentDescriptionStep 
              data={incidentData} 
              onChange={setIncidentData}
              userRole={userRole}
            />
          )}
          {currentStep === 2 && (
            <EvidenceDetailsStep 
              data={evidenceData} 
              onChange={setEvidenceData}
              onFilesChange={setScreenshotFiles}
              userRole={userRole}
            />
          )}
          {currentStep === 3 && (
            <IncidentAnalysisStep 
              analysisData={analysisData} 
              riskAssessmentData={riskAssessmentData}
              userRole={userRole}
            />
          )}
          {currentStep === 4 && (
            <GuidanceSummaryStep 
              summaryData={summaryData} 
              userRole={userRole}
              riskScore={effectiveRiskScore}
              evidenceSummary={evidenceData.analysisSummary || incidentData.description}
              reportData={{
                incidentId,
                name: incidentData.name,
                phoneNumber: incidentData.phoneNumber,
                description: incidentData.description,
                classificationConfidence: riskAssessmentData.classification_confidence || classificationData.classification_confidence,
                evidence: {
                  transactionId: evidenceData.transactionId,
                  suspiciousPhoneNumber: evidenceData.phoneNumber,
                  suspiciousUrl: evidenceData.suspiciousUrl,
                  screenshotCount: screenshotFiles.length,
                },
              }}
            />
          )}

          {/* Navigation Buttons */}
          <div className="mt-8 flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 1}
              className={`gap-2 ${
                userRole === 'user' ? 'border-blue-600 text-blue-400 hover:bg-blue-600/10' :
                userRole === 'admin' ? 'border-purple-600 text-purple-400 hover:bg-purple-600/10' :
                ''
              }`}
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>

            {currentStep === 1 ? (
              <Button 
                onClick={handleSubmit} 
                disabled={!canProceed() || submitting}
                className={`gap-2 ${
                  userRole === 'user' ? 'bg-blue-600 hover:bg-blue-700' :
                  userRole === 'admin' ? 'bg-purple-600 hover:bg-purple-700' :
                  'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                <Check className="h-4 w-4" />
                {submitting ? 'Submitting...' : 'Submit'}
              </Button>
            ) : currentStep === 2 ? (
              <Button
                onClick={handleNext}
                disabled={submitting}
                className={`gap-2 ${
                  userRole === 'user' ? 'bg-blue-600 hover:bg-blue-700' :
                  userRole === 'admin' ? 'bg-purple-600 hover:bg-purple-700' :
                  'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {hasEvidence ? (
                  <>
                    <Check className="h-4 w-4" />
                    {submitting ? 'Saving Evidence...' : 'Submit Evidence'}
                  </>
                ) : (
                  <>
                    {submitting ? 'Processing...' : 'Next without Evidence'}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            ) : currentStep < 4 ? (
              <Button
                onClick={handleNext}
                disabled={!canProceed()}
                className={`gap-2 ${
                  userRole === 'user' ? 'bg-blue-600 hover:bg-blue-700' :
                  userRole === 'admin' ? 'bg-purple-600 hover:bg-purple-700' :
                  'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={handleFinish} className={`gap-2 ${
                userRole === 'user' ? 'bg-blue-600 hover:bg-blue-700' :
                userRole === 'admin' ? 'bg-purple-600 hover:bg-purple-700' :
                'bg-blue-600 hover:bg-blue-700'
              }`} disabled={submitting}>
                <Check className="h-4 w-4" />
                {submitting ? 'Submitting...' : 'Finish'}
              </Button>
            )}
          </div>
        </div>
      </div>
      </main>
      )}
    </div>
  );
}
