import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useRef } from "react";
import { 
  Lightbulb, 
  CheckCircle2, 
  ArrowRight,
  FileText,
  Shield,
  AlertTriangle,
  FileCheck,
  Phone,
  Building,
  Lock,
  Clock,
  AlertCircle,
  Zap,
  Target,
  Calendar,
  HelpCircle,
  Loader,
  Download
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createIncidentReportPdf, generateIncidentReportPdf } from "@/lib/reportPdf";

interface SummaryData {
  incidentType: string;
  riskLevel: "low" | "medium" | "high";
  evidenceComplete: boolean;
  incidentDate: string;
  amountInvolved: string;
}

interface GuidanceSummaryStepProps {
  summaryData: SummaryData;
  userRole?: 'user' | 'admin' | null;
  riskScore?: number;
  evidenceSummary?: string;
  reportData: {
    incidentId?: number | null;
    name: string;
    phoneNumber: string;
    description: string;
    classificationConfidence: number;
    evidence: {
      transactionId: string;
      suspiciousPhoneNumber: string;
      suspiciousUrl: string;
      screenshotCount: number;
    };
  };
}

export function GuidanceSummaryStep({ summaryData, userRole, riskScore = 5, evidenceSummary = '', reportData }: GuidanceSummaryStepProps) {
  const { incidentType, riskLevel, evidenceComplete, incidentDate, amountInvolved } = summaryData;
  const [preventionRecommendations, setPreventionRecommendations] = useState<any>(null);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);
  const [recommendationsError, setRecommendationsError] = useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [storingPdf, setStoringPdf] = useState(false);
  const storedPdfKeyRef = useRef<string | null>(null);

  // Fetch RAG-based prevention recommendations
  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setRecommendationsLoading(true);
        setRecommendationsError(null);

        console.log('[GuidanceSummaryStep] Fetching recommendations for:', incidentType);

        // Try the new integrated analysis endpoint first
        const response = await fetch('/api/prevention/generate-recommendations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            attack_type: incidentType,
            risk_level: riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1),
            risk_score: riskScore,
            evidence_summary: evidenceSummary,
            amount_involved: Number(amountInvolved) || 0,
            location: 'India',
            user_role: 'individual'
          })
        });

        console.log('[GuidanceSummaryStep] Response status:', response.status);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: response.statusText }));
          throw new Error(errorData.error || `HTTP ${response.status}`);
        }

        const data = await response.json();
        console.log('[GuidanceSummaryStep] Recommendations received:', data);
        setPreventionRecommendations(data);
      } catch (err) {
        console.error('[GuidanceSummaryStep] Error fetching recommendations:', err);
        setRecommendationsError(err instanceof Error ? err.message : 'Failed to load recommendations');
      } finally {
        setRecommendationsLoading(false);
      }
    };

    if (incidentType) {
      fetchRecommendations();
    }
  }, [incidentType, riskLevel, riskScore, evidenceSummary, amountInvolved]);

  const riskStyles = {
    low: "risk-badge-low",
    medium: "risk-badge-medium",
    high: "risk-badge-high",
  };

  // Get color classes based on user role
  const isAdmin = userRole === 'admin';
  const accentBorder = isAdmin ? 'border-purple-600/20' : 'border-blue-600/20';
  const accentBg = isAdmin ? 'bg-purple-600/5' : 'bg-blue-600/5';
  const accentBgLight = isAdmin ? 'bg-purple-600/10' : 'bg-blue-600/10';
  const accentBgLighter = isAdmin ? 'bg-purple-600/15' : 'bg-blue-600/15';
  const accentText = isAdmin ? 'text-purple-400' : 'text-blue-400';
  const accentTextMuted = isAdmin ? 'text-purple-400/80' : 'text-blue-400/80';
  const accentHover = isAdmin ? 'hover:bg-purple-600/15' : 'hover:bg-blue-600/15';
  const accentIconBg = isAdmin ? 'bg-purple-600/20' : 'bg-blue-600/20';
  const accentIconText = isAdmin ? 'text-purple-400/70' : 'text-blue-400/70';

  // Render loading state
  if (recommendationsLoading) {
    return (
      <div className="animate-fade-in space-y-6">
        <Card className={`card-elevated bg-slate-800/40 ${accentBorder}`}>
          <CardContent className="pt-8">
            <div className="flex flex-col items-center justify-center gap-4 py-12">
              <Loader className={`h-8 w-8 ${accentText} animate-spin`} />
              <div className="text-center">
                <p className="font-medium">Generating Prevention Recommendations</p>
                <p className="text-sm text-muted-foreground">AI is analyzing your incident and creating personalized guidance...</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Render error state
  if (recommendationsError) {
    return (
      <div className="animate-fade-in space-y-6">
        <Card className="card-elevated bg-slate-800/40 border-red-600/20">
          <CardContent className="pt-8">
            <div className="flex flex-col items-start gap-4 rounded-lg border border-red-600/30 bg-red-600/10 p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-400 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium text-red-400">Unable to Load Recommendations</p>
                  <p className="text-sm text-red-400/80">{recommendationsError}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const recommendations = preventionRecommendations?.summary?.immediate_priority || [];
  const aiRecs = preventionRecommendations?.ai_recommendations
    || preventionRecommendations?.ai_personalization
    || {};
  const knowledgeBase = preventionRecommendations?.knowledge_base || {
    immediate_steps: preventionRecommendations?.prevention_plan?.immediate_response?.steps || [],
    recovery_steps: preventionRecommendations?.prevention_plan?.short_term_recovery?.steps || [],
    prevention_steps: [
      ...(preventionRecommendations?.prevention_plan?.medium_term_hardening?.steps || []),
      ...(preventionRecommendations?.prevention_plan?.long_term_prevention?.steps || []),
    ],
  };

  const buildPdfPayload = () => ({
    report: {
      incidentId: reportData.incidentId,
      name: reportData.name,
      phoneNumber: reportData.phoneNumber,
      description: reportData.description,
      incidentType,
      riskLevel,
      riskScore,
      classificationConfidence: reportData.classificationConfidence,
      evidenceComplete,
      incidentDate,
      amountInvolved,
      evidence: {
        summary: evidenceSummary,
        transactionId: reportData.evidence.transactionId,
        suspiciousPhoneNumber: reportData.evidence.suspiciousPhoneNumber,
        suspiciousUrl: reportData.evidence.suspiciousUrl,
        screenshotCount: reportData.evidence.screenshotCount,
      },
    },
    recommendations: preventionRecommendations,
  });

  const storePdfOnServer = async () => {
    if (!reportData.incidentId) {
      return;
    }

    const storageKey = JSON.stringify({
      incidentId: reportData.incidentId,
      incidentType,
      riskLevel,
      riskScore,
      evidenceSummary,
      recommendationsReady: Boolean(preventionRecommendations) || Boolean(recommendationsError),
    });

    if (storedPdfKeyRef.current === storageKey) {
      return;
    }

    setStoringPdf(true);
    try {
      const { blob, fileName } = await createIncidentReportPdf(buildPdfPayload());
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result;
          if (typeof result === "string") {
            resolve(result.split(",")[1] || result);
            return;
          }
          reject(new Error("Failed to encode PDF for storage"));
        };
        reader.onerror = () => reject(reader.error || new Error("Failed to encode PDF for storage"));
        reader.readAsDataURL(blob);
      });

      const response = await fetch(`/api/reports/${reportData.incidentId}/pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pdf_base64: base64,
          file_name: fileName,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to store PDF: HTTP ${response.status}`);
      }

      storedPdfKeyRef.current = storageKey;
    } catch (error) {
      console.error("[GuidanceSummaryStep] Failed to store PDF copy:", error);
    } finally {
      setStoringPdf(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      setDownloadingPdf(true);
      await generateIncidentReportPdf(buildPdfPayload());
      await storePdfOnServer();
    } catch (error) {
      console.error("[GuidanceSummaryStep] Failed to generate PDF:", error);
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex justify-end">
        <Button
          onClick={handleDownloadPdf}
          disabled={downloadingPdf || recommendationsLoading || storingPdf}
          variant="outline"
          className={`${accentBorder} ${accentText} ${accentHover}`}
        >
          <Download className="mr-2 h-4 w-4" />
          {downloadingPdf ? "Preparing PDF..." : storingPdf ? "Saving PDF Copy..." : "Download PDF Report"}
        </Button>
      </div>

      {/* Header Info */}
      <div className={`rounded-lg border p-4 ${accentBorder} ${accentBg}`}>
        <div className="flex items-start gap-3">
          <CheckCircle2 className={`mt-0.5 h-5 w-5 ${accentText}`} />
          <div>
            <p className={`font-medium ${accentText}`}>Report Compilation Complete</p>
            <p className={`text-sm ${accentTextMuted}`}>
              Your incident report has been fully prepared with AI-powered prevention recommendations.
            </p>
          </div>
        </div>
      </div>

      {/* Immediate Priority Actions - RAG Generated */}
      {recommendations && recommendations.length > 0 && (
        <Card className={`card-elevated bg-slate-800/40 ${accentBorder}`}>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accentIconBg}`}>
                <Zap className={`h-5 w-5 ${accentText}`} />
              </div>
              <div>
                <CardTitle className="text-xl">🚨 Priority Actions (Do Now)</CardTitle>
                <CardDescription>
                  Critical steps to take immediately based on AI analysis
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Array.isArray(recommendations) && 
                recommendations.slice(0, 5).map((action, index) => (
                  <div
                    key={index}
                    className={`flex items-start gap-4 rounded-lg border p-4 transition-colors ${accentBorder} ${accentBgLight} ${accentHover}`}
                  >
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-semibold ${accentText}`}>
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium leading-relaxed">{action}</p>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Personalized Timeline Steps - RAG Generated */}
      {aiRecs?.personalized_steps && (
        <Card className={`card-elevated bg-slate-800/40 ${accentBorder}`}>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accentIconBg}`}>
                <Calendar className={`h-5 w-5 ${accentText}`} />
              </div>
              <div>
                <CardTitle className="text-xl">📅 Action Timeline</CardTitle>
                <CardDescription>
                  Structured steps organized by timeframe
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Today */}
              {aiRecs.personalized_steps?.today && aiRecs.personalized_steps.today.length > 0 && (
                <div className={`rounded-lg border p-4 ${accentBorder} ${accentBgLight}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className={`h-5 w-5 ${accentText}`} />
                    <h4 className="font-semibold">Today</h4>
                  </div>
                  <ul className="space-y-2 ml-7">
                    {aiRecs.personalized_steps.today.map((step, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className={`${accentText} font-bold`}>•</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* This Week */}
              {aiRecs.personalized_steps?.this_week && aiRecs.personalized_steps.this_week.length > 0 && (
                <div className={`rounded-lg border p-4 ${accentBorder} ${accentBgLight}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <Calendar className={`h-5 w-5 ${accentText}`} />
                    <h4 className="font-semibold">This Week</h4>
                  </div>
                  <ul className="space-y-2 ml-7">
                    {aiRecs.personalized_steps.this_week.map((step, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className={`${accentText} font-bold`}>•</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* This Month */}
              {aiRecs.personalized_steps?.this_month && aiRecs.personalized_steps.this_month.length > 0 && (
                <div className={`rounded-lg border p-4 ${accentBorder} ${accentBgLight}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <Calendar className={`h-5 w-5 ${accentText}`} />
                    <h4 className="font-semibold">This Month</h4>
                  </div>
                  <ul className="space-y-2 ml-7">
                    {aiRecs.personalized_steps.this_month.map((step, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className={`${accentText} font-bold`}>•</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Ongoing */}
              {aiRecs.personalized_steps?.ongoing && aiRecs.personalized_steps.ongoing.length > 0 && (
                <div className={`rounded-lg border p-4 ${accentBorder} ${accentBgLight}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb className={`h-5 w-5 ${accentText}`} />
                    <h4 className="font-semibold">Ongoing Practices</h4>
                  </div>
                  <ul className="space-y-2 ml-7">
                    {aiRecs.personalized_steps.ongoing.map((step, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className={`${accentText} font-bold`}>•</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Knowledge Base Steps - Structured Information */}
      {knowledgeBase && (
        <Card className={`card-elevated bg-slate-800/40 ${accentBorder}`}>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accentIconBg}`}>
                <Target className={`h-5 w-5 ${accentText}`} />
              </div>
              <div>
                <CardTitle className="text-xl">🎯 Recovery & Prevention Steps</CardTitle>
                <CardDescription>
                  Detailed guidance from our security knowledge base
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Immediate Steps */}
              {knowledgeBase.immediate_steps && knowledgeBase.immediate_steps.length > 0 && (
                <div className="rounded-lg border p-4 border-red-600/20 bg-red-600/10">
                  <h4 className="font-semibold mb-3 text-red-400">⚠️ Immediate Actions</h4>
                  <ol className="space-y-2 ml-5 list-decimal">
                    {knowledgeBase.immediate_steps.map((step, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground">{step}</li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Recovery Steps */}
              {knowledgeBase.recovery_steps && knowledgeBase.recovery_steps.length > 0 && (
                <div className="rounded-lg border p-4 border-blue-600/20 bg-blue-600/10">
                  <h4 className="font-semibold mb-3 text-blue-400">🔧 Recovery Steps</h4>
                  <ol className="space-y-2 ml-5 list-decimal">
                    {knowledgeBase.recovery_steps.map((step, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground">{step}</li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Prevention Steps */}
              {knowledgeBase.prevention_steps && knowledgeBase.prevention_steps.length > 0 && (
                <div className="rounded-lg border p-4 border-green-600/20 bg-green-600/10">
                  <h4 className="font-semibold mb-3 text-green-400">🛡️ Long-Term Prevention</h4>
                  <ol className="space-y-2 ml-5 list-decimal">
                    {knowledgeBase.prevention_steps.map((step, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground">{step}</li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recovery Timeline & Warning Signs - RAG Generated */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        {/* Recovery Timeline */}
        {aiRecs?.recovery_timeline && (
          <Card className={`card-elevated bg-slate-800/40 ${accentBorder}`}>
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accentIconBg}`}>
                  <Clock className={`h-5 w-5 ${accentText}`} />
                </div>
                <div>
                  <CardTitle className="text-lg">⏱️ Recovery Timeline</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className={`rounded-lg border p-4 ${accentBorder} ${accentBgLight}`}>
                <p className="text-sm leading-relaxed">{aiRecs.recovery_timeline}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Warning Signs */}
        {aiRecs?.warning_signs && aiRecs.warning_signs.length > 0 && (
          <Card className={`card-elevated bg-slate-800/40 ${accentBorder}`}>
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-600/20">
                  <AlertTriangle className="h-5 w-5 text-yellow-400" />
                </div>
                <div>
                  <CardTitle className="text-lg">⚠️ Warning Signs</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {aiRecs.warning_signs.map((sign, idx) => (
                  <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-yellow-400 font-bold mt-0.5">•</span>
                    <span>{sign}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Success Metrics */}
      {preventionRecommendations?.summary?.success_indicators && preventionRecommendations.summary.success_indicators.length > 0 && (
        <Card className="card-elevated bg-slate-800/40 border-green-600/20">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-600/20">
                <CheckCircle2 className="h-5 w-5 text-green-400" />
              </div>
              <div>
                <CardTitle className="text-xl">✅ Success Indicators</CardTitle>
                <CardDescription>
                  You'll know you've recovered when these are true
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {preventionRecommendations.summary.success_indicators.map((metric, idx) => (
                <div key={idx} className="flex items-start gap-3 rounded-lg border border-green-600/20 bg-green-600/10 p-3">
                  <CheckCircle2 className="h-5 w-5 text-green-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-muted-foreground">{metric}</p>
                </div>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Professional Help Contacts - RAG Generated */}
      {aiRecs?.professional_help && (
        <Card className={`card-elevated bg-slate-800/40 ${accentBorder}`}>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accentIconBg}`}>
                <HelpCircle className={`h-5 w-5 ${accentText}`} />
              </div>
              <div>
                <CardTitle className="text-xl">☎️ Professional Resources</CardTitle>
                <CardDescription>
                  When to seek expert help and how to reach them
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {aiRecs.professional_help.when_to_seek && (
                <div className={`rounded-lg border p-4 ${accentBorder} ${accentBgLight}`}>
                  <h4 className="font-semibold mb-2">When to Seek Professional Help</h4>
                  <p className="text-sm text-muted-foreground">{aiRecs.professional_help.when_to_seek}</p>
                </div>
              )}
              
              {aiRecs.professional_help.contact_info && (
                <div className="space-y-3">
                  {aiRecs.professional_help.contact_info.cyber_crime_authority && (
                    <div className={`rounded-lg border p-3 ${accentBorder} ${accentBgLight}`}>
                      <p className="font-medium text-sm mb-1">🚨 Cyber Crime Authority</p>
                      <p className="text-sm text-muted-foreground">{aiRecs.professional_help.contact_info.cyber_crime_authority}</p>
                    </div>
                  )}
                  {aiRecs.professional_help.contact_info.financial_fraud && (
                    <div className={`rounded-lg border p-3 ${accentBorder} ${accentBgLight}`}>
                      <p className="font-medium text-sm mb-1">💳 Financial Fraud</p>
                      <p className="text-sm text-muted-foreground">{aiRecs.professional_help.contact_info.financial_fraud}</p>
                    </div>
                  )}
                  {aiRecs.professional_help.contact_info.cyber_counselor && (
                    <div className={`rounded-lg border p-3 ${accentBorder} ${accentBgLight}`}>
                      <p className="font-medium text-sm mb-1">💬 Support Services</p>
                      <p className="text-sm text-muted-foreground">{aiRecs.professional_help.contact_info.cyber_counselor}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Report Summary */}
      <Card className={`card-elevated bg-slate-800/40 ${accentBorder}`}>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accentIconBg}`}>
              <FileCheck className={`h-5 w-5 ${accentText}`} />
            </div>
            <div>
              <CardTitle className="text-xl">Report Summary</CardTitle>
              <CardDescription>
                Overview of your incident report
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {/* Incident Type */}
            <div className={`flex items-center justify-between rounded-lg p-4 transition-all ${accentBgLight} ${accentHover}`}>
              <div className="flex items-center gap-3">
                <Shield className={`h-5 w-5 ${accentIconText}`} />
                <span className="text-sm font-medium">Incident Type</span>
              </div>
              <span className="font-semibold">{incidentType}</span>
            </div>

            {/* Risk Level */}
            <div className={`flex items-center justify-between rounded-lg p-4 transition-all ${accentBgLight} ${accentHover}`}>
              <div className="flex items-center gap-3">
                <AlertTriangle className={`h-5 w-5 ${accentIconText}`} />
                <span className="text-sm font-medium">Risk Level</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={cn("capitalize", riskStyles[riskLevel])}>
                  {riskLevel}
                </Badge>
                <span className="text-sm font-medium">({riskScore}/100)</span>
              </div>
            </div>

            {/* Evidence Status */}
            <div className={`flex items-center justify-between rounded-lg p-4 transition-all ${accentBgLight} ${accentHover}`}>
              <div className="flex items-center gap-3">
                <FileCheck className={`h-5 w-5 ${accentIconText}`} />
                <span className="text-sm font-medium">Evidence Status</span>
              </div>
              <Badge
                className={cn(
                  evidenceComplete
                    ? "bg-success/15 text-success border-success/30"
                    : "bg-warning/15 text-warning border-warning/30"
                )}
              >
                {evidenceComplete ? "Complete" : "Incomplete"}
              </Badge>
            </div>

            {/* Optional Fields */}
            {incidentDate && (
              <div className={`flex items-center justify-between rounded-lg p-4 transition-all ${accentBgLight} ${accentHover}`}>
                <div className="flex items-center gap-3">
                  <Calendar className={`h-5 w-5 ${accentIconText}`} />
                  <span className="text-sm font-medium">Date Reported</span>
                </div>
                <span className="text-sm">{new Date(incidentDate).toLocaleDateString()}</span>
              </div>
            )}

            {amountInvolved && (
              <div className={`flex items-center justify-between rounded-lg p-4 transition-all ${accentBgLight} ${accentHover}`}>
                <div className="flex items-center gap-3">
                  <Lock className={`h-5 w-5 ${accentIconText}`} />
                  <span className="text-sm font-medium">Amount Involved</span>
                </div>
                <span className="font-semibold">₹{Number(amountInvolved).toLocaleString('en-IN')}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Final CTA */}
      <div className={`rounded-lg border p-4 ${accentBorder} ${accentBg}`}>
        <div className="flex items-start gap-3">
          <CheckCircle2 className={`mt-0.5 h-5 w-5 ${accentText}`} />
          <div>
            <p className={`font-medium ${accentText}`}>Report Ready for Submission</p>
            <p className={`text-sm ${accentTextMuted}`}>
              Your comprehensive incident report with AI-generated prevention recommendations is ready. Download the PDF now or click "Finish" to complete submission.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
