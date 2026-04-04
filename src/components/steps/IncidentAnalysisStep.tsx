import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  AlertTriangle, 
  FileCheck, 
  Info,
  CheckCircle2,
  AlertCircle,
  Lightbulb
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalysisData {
  category: string;
  riskLevel: "low" | "medium" | "high";
  evidenceComplete: boolean;
  confidence: number;
}

interface RiskAssessmentData {
  final_risk_level: "Low" | "Medium" | "High";
  final_risk_score: number;
  classification_confidence: number;
  attack_type: string;
  evidence_present: boolean;
}

interface IncidentAnalysisStepProps {
  analysisData: AnalysisData;
  riskAssessmentData?: RiskAssessmentData;
  userRole?: 'user' | 'admin' | null;
}

export function IncidentAnalysisStep({ analysisData, riskAssessmentData, userRole }: IncidentAnalysisStepProps) {
  const { category, riskLevel, evidenceComplete, confidence } = analysisData;

  // Use risk assessment data if available, otherwise fall back to analysis data
  const normalizedRiskLevel = riskAssessmentData?.final_risk_level?.toLowerCase() as "low" | "medium" | "high" | undefined;
  const finalRiskLevel = normalizedRiskLevel ?? riskLevel;
  const finalRiskScore = riskAssessmentData?.final_risk_score ?? 50;
  const classificationConfidence = riskAssessmentData?.classification_confidence ?? confidence;
  const attackType = riskAssessmentData?.attack_type ?? category;

  const riskConfig = {
    low: {
      label: "Low Risk",
      description: "This incident shows characteristics of a lower-risk situation.",
      className: "risk-badge-low",
      icon: Shield,
    },
    medium: {
      label: "Medium Risk",
      description: "This incident shows some concerning patterns that warrant attention.",
      className: "risk-badge-medium",
      icon: AlertTriangle,
    },
    high: {
      label: "High Risk",
      description: "This incident shows significant concerning patterns. Please review guidance carefully.",
      className: "risk-badge-high",
      icon: AlertTriangle,
    },
  };

  const risk = riskConfig[finalRiskLevel];
  const RiskIcon = risk.icon;

  return (
    <div className="animate-fade-in space-y-6">
      <div className={`rounded-lg border p-4 ${userRole === 'user' ? 'border-blue-600/20 bg-blue-600/5' : userRole === 'admin' ? 'border-purple-600/20 bg-purple-600/5' : 'border-primary/20 bg-primary/5'}`}>
        <div className="flex items-start gap-3">
          <Info className={`mt-0.5 h-5 w-5 ${userRole === 'user' ? 'text-blue-400' : userRole === 'admin' ? 'text-purple-400' : 'text-primary'}`} />
          <div>
            <p className={`font-medium ${userRole === 'user' ? 'text-blue-400' : userRole === 'admin' ? 'text-purple-400' : 'text-primary'}`}>Analysis Complete</p>
            <p className={`text-sm ${userRole === 'user' ? 'text-blue-300/70' : userRole === 'admin' ? 'text-purple-300/70' : 'text-primary/80'}`}>
              Based on the information you provided, we've analyzed your report. 
              Please review the results below.
            </p>
          </div>
        </div>
      </div>

      {/* Category Detection */}
      <Card className={`card-elevated ${userRole === 'user' ? 'bg-slate-800/40 border-blue-600/20' : userRole === 'admin' ? 'bg-slate-800/40 border-purple-600/20' : 'bg-card'}`}>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${userRole === 'user' ? 'bg-blue-600/20' : userRole === 'admin' ? 'bg-purple-600/20' : 'bg-primary/10'}`}>
              <Shield className={`h-5 w-5 ${userRole === 'user' ? 'text-blue-400' : userRole === 'admin' ? 'text-purple-400' : 'text-primary'}`} />
            </div>
            <div>
              <CardTitle className="text-lg">Incident Category</CardTitle>
              <CardDescription>
                The type of cyber crime detected
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-4">
            <div>
              <p className="text-lg font-semibold">{attackType}</p>
              <p className="text-sm text-muted-foreground">
                Identified based on your description and evidence
              </p>
            </div>
            <Badge variant="secondary" className="text-xs">
              {classificationConfidence}% confidence
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Risk Assessment */}
      <Card className={`card-elevated ${userRole === 'user' ? 'bg-slate-800/40 border-blue-600/20' : userRole === 'admin' ? 'bg-slate-800/40 border-purple-600/20' : 'bg-slate-800/40 border-blue-600/20'}`}>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${userRole === 'user' ? 'bg-blue-600/20' : userRole === 'admin' ? 'bg-purple-600/20' : 'bg-primary/10'}`}>
              <AlertTriangle className={`h-5 w-5 ${userRole === 'user' ? 'text-blue-400' : userRole === 'admin' ? 'text-purple-400' : 'text-primary'}`} />
            </div>
            <div>
              <CardTitle className="text-lg">Risk Assessment</CardTitle>
              <CardDescription>
                The severity level of this incident
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className={`flex items-center gap-4 rounded-lg border p-4 ${userRole === 'user' ? 'bg-blue-600/10 border-blue-600/20' : userRole === 'admin' ? 'bg-purple-600/10 border-purple-600/20' : 'bg-muted/30'}`}>
            <div className={cn("flex h-12 w-12 items-center justify-center rounded-full", risk.className)}>
              <RiskIcon className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <div className="mb-1 flex items-center gap-2">
                <span className="text-lg font-semibold">{risk.label}</span>
                <Badge className={risk.className}>{finalRiskLevel.toUpperCase()}</Badge>
                <Badge variant="outline" className="ml-2">Score: {finalRiskScore}/100</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{risk.description}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Evidence Status */}
      <Card className={`card-elevated ${userRole === 'user' ? 'bg-slate-800/40 border-blue-600/20' : userRole === 'admin' ? 'bg-slate-800/40 border-purple-600/20' : 'bg-slate-800/40 border-blue-600/20'}`}>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${userRole === 'user' ? 'bg-blue-600/20' : userRole === 'admin' ? 'bg-purple-600/20' : 'bg-primary/10'}`}>
              <FileCheck className={`h-5 w-5 ${userRole === 'user' ? 'text-blue-400' : userRole === 'admin' ? 'text-purple-400' : 'text-primary'}`} />
            </div>
            <div>
              <CardTitle className="text-lg">Evidence Status</CardTitle>
              <CardDescription>
                The completeness of your supporting documentation
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div
            className={cn(
              "flex items-center gap-4 rounded-lg border p-4",
              (riskAssessmentData?.evidence_present || evidenceComplete) ? "bg-success/5 border-success/30" : "bg-warning/5 border-warning/30"
            )}
          >
            {(riskAssessmentData?.evidence_present || evidenceComplete) ? (
              <>
                <CheckCircle2 className="h-10 w-10 text-success" />
                <div>
                  <p className="font-semibold text-success">Evidence Complete</p>
                  <p className="text-sm text-muted-foreground">
                    You've provided sufficient evidence to support your report.
                  </p>
                </div>
              </>
            ) : (
              <>
                <AlertCircle className="h-10 w-10 text-warning" />
                <div>
                  <p className="font-semibold text-warning">Additional Evidence Recommended</p>
                  <p className="text-sm text-muted-foreground">
                    Consider providing more documentation to strengthen your case.
                  </p>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card className={`card-elevated ${userRole === 'user' ? 'bg-slate-800/40 border-blue-600/20' : userRole === 'admin' ? 'bg-slate-800/40 border-purple-600/20' : 'bg-slate-800/40 border-blue-600/20'}`}>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${userRole === 'user' ? 'bg-blue-600/20' : userRole === 'admin' ? 'bg-purple-600/20' : 'bg-primary/10'}`}>
              <Lightbulb className={`h-5 w-5 ${userRole === 'user' ? 'text-blue-400' : userRole === 'admin' ? 'text-purple-400' : 'text-primary'}`} />
            </div>
            <div>
              <CardTitle className="text-lg">What You Should Do</CardTitle>
              <CardDescription>
                Immediate actions to take based on this analysis
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
              <span className="text-sm">Secure all your accounts with strong, unique passwords</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
              <span className="text-sm">Enable two-factor authentication where available</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
              <span className="text-sm">Monitor your financial accounts for unauthorized activity</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
              <span className="text-sm">Consider placing a fraud alert on your credit file</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
