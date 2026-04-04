import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { X, Clock, User, Phone, MapPin, AlertTriangle, FileText, Download, Image as ImageIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

interface IncidentDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  incident: any;
}

export function IncidentDetailModal({ open, onOpenChange, incident }: IncidentDetailModalProps) {
  const [evidence, setEvidence] = useState<any>(null);
  const [report, setReport] = useState<any>(null);
  const [loadingEvidence, setLoadingEvidence] = useState(false);

  useEffect(() => {
    if (open && incident?.id) {
      // Extract incident_id from complaint ID (e.g., "CYB-1" -> "1")
      const incidentId = incident.id.replace('CYB-', '');
      fetchEvidence(incidentId);
      fetchReport(incidentId);
    } else if (!open) {
      setEvidence(null);
      setReport(null);
    }
  }, [open, incident?.id]);

  const fetchEvidence = async (incidentId: string) => {
    try {
      setLoadingEvidence(true);
      const res = await fetch(`/api/evidence/incident/${incidentId}`);
      if (res.ok) {
        const data = await res.json();
        setEvidence(data && data.length > 0 ? data[0] : null);
      }
    } catch (err) {
      console.error('Error fetching evidence:', err);
    } finally {
      setLoadingEvidence(false);
    }
  };

  const fetchReport = async (incidentId: string) => {
    try {
      const res = await fetch(`/api/reports/${incidentId}`);
      if (res.ok) {
        const data = await res.json();
        setReport(Array.isArray(data) && data.length > 0 ? data[0] : null);
      }
    } catch (err) {
      console.error('Error fetching report:', err);
    }
  };

  if (!incident) return null;

  const riskStyles = {
    low: "risk-badge-low",
    medium: "risk-badge-medium",
    high: "risk-badge-high",
  };

  const getRiskColor = (level: string) => {
    const normalized = level?.toLowerCase() || 'medium';
    return riskStyles[normalized as keyof typeof riskStyles] || 'risk-badge-medium';
  };

  const formatDate = (date: string | Date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-screen max-w-2xl overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl">Incident Details</DialogTitle>
              <p className="mt-2 text-sm text-muted-foreground">
                ID: <span className="font-mono font-semibold">{incident.id}</span>
              </p>
            </div>
            <DialogClose>
              <X className="h-4 w-4" />
            </DialogClose>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Summary Section */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Crime Type
              </p>
              <p className="mt-2 text-lg font-semibold">{incident.crimeType}</p>
            </div>

            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Risk Level
              </p>
              <div className="mt-2">
                <Badge className={cn("capitalize", getRiskColor(incident.riskLevel))}>
                  {incident.riskLevel}
                </Badge>
              </div>
            </div>

            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Risk Score
              </p>
              <p className="mt-2 text-lg font-semibold">
                {incident.riskScore !== undefined ? `${incident.riskScore}/100` : 'N/A'}
              </p>
            </div>

            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Classification Confidence
              </p>
              <p className="mt-2 text-lg font-semibold">
                {incident.classificationConfidence !== undefined ? `${incident.classificationConfidence}%` : 'N/A'}
              </p>
            </div>

            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Evidence Status
              </p>
              <div className="mt-2">
                <Badge 
                  variant={incident.evidenceComplete ? "default" : "secondary"}
                  className={incident.evidenceComplete ? "bg-success/20 text-success" : ""}
                >
                  {incident.evidenceComplete ? "Complete" : "Incomplete"}
                </Badge>
              </div>
            </div>
          </div>

          {report?.pdf_path && (
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">Stored PDF Report Available</p>
                  <p className="text-xs text-muted-foreground">
                    {report.pdf_generated_at ? `Generated ${formatDate(report.pdf_generated_at)}` : 'Saved report copy available'}
                  </p>
                </div>
                <Button asChild variant="outline" size="sm">
                  <a href={report.pdf_path} target="_blank" rel="noopener noreferrer">
                    <Download className="mr-2 h-4 w-4" />
                    Open PDF
                  </a>
                </Button>
              </div>
            </div>
          )}

          {/* Personal Information */}
          <div className="space-y-3 border-t pt-6">
            <h3 className="font-semibold">Personal Information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                <User className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Name</p>
                  <p className="font-semibold">{incident.submitterName || 'N/A'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                <Phone className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="font-semibold">{incident.submitterPhone || 'N/A'}</p>
                </div>
              </div>

              {incident.submitterLocation && (
                <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3 sm:col-span-2">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Location</p>
                    <p className="font-semibold">{incident.submitterLocation}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Incident Details */}
          <div className="space-y-3 border-t pt-6">
            <h3 className="font-semibold">Incident Information</h3>
            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Incident Description
              </p>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">
                {incident.description || 'No description provided'}
              </p>
            </div>

            {incident.amountInvolved && (
              <div className="rounded-lg bg-muted/50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Amount Involved
                </p>
                <p className="mt-2 text-lg font-semibold">₹{Number(incident.amountInvolved).toLocaleString('en-IN')}</p>
              </div>
            )}
          </div>

          {/* Evidence Details */}
          {incident.evidenceDetails && (
            <div className="space-y-3 border-t pt-6">
              <h3 className="font-semibold">Evidence Details</h3>
              <div className="rounded-lg bg-muted/50 p-4">
                <p className="whitespace-pre-wrap text-sm">
                  {incident.evidenceDetails}
                </p>
              </div>
            </div>
          )}

          {/* Uploaded Evidence Files */}
          <div className="space-y-3 border-t pt-6">
            <h3 className="font-semibold">Uploaded Evidence</h3>
            {loadingEvidence ? (
              <div className="rounded-lg bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">Loading evidence...</p>
              </div>
            ) : evidence ? (
              <div className="space-y-4">
                {/* Screenshots */}
                {evidence.screenshots && evidence.screenshots.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-semibold flex items-center gap-2">
                      <ImageIcon className="h-4 w-4" />
                      Screenshots ({evidence.screenshots.length})
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {evidence.screenshots.map((screenshot: string, index: number) => (
                        <div key={index} className="rounded-lg overflow-hidden bg-muted/30 border">
                          {screenshot.startsWith('data:image') ? (
                            <img 
                              src={screenshot} 
                              alt={`Screenshot ${index + 1}`}
                              className="w-full h-auto max-h-64 object-cover cursor-pointer hover:opacity-80 transition-opacity"
                              onClick={() => {
                                // Open full image in new tab
                                const link = document.createElement('a');
                                link.href = screenshot;
                                link.target = '_blank';
                                link.click();
                              }}
                            />
                          ) : (
                            <div className="p-4 flex items-center justify-center text-muted-foreground">
                              <FileText className="h-8 w-8" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Transaction ID */}
                {evidence.transaction_id && (
                  <div className="rounded-lg bg-muted/50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Transaction ID
                    </p>
                    <p className="mt-2 font-mono text-sm break-all">{evidence.transaction_id}</p>
                  </div>
                )}

                {/* Phone Number */}
                {evidence.suspicious_phone_number && (
                  <div className="rounded-lg bg-muted/50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Suspicious Phone
                    </p>
                    <p className="mt-2 text-sm">{evidence.suspicious_phone_number}</p>
                  </div>
                )}

                {/* Suspicious URL */}
                {evidence.suspicious_url && (
                  <div className="rounded-lg bg-muted/50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Suspicious URL
                    </p>
                    <p className="mt-2 text-sm break-all text-blue-400">
                      <a href={evidence.suspicious_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {evidence.suspicious_url}
                      </a>
                    </p>
                  </div>
                )}

                {/* Analysis Summary */}
                {evidence.analysis_summary && (
                  <div className="rounded-lg bg-muted/50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Analysis Summary
                    </p>
                    <p className="mt-3 whitespace-pre-wrap text-sm">{evidence.analysis_summary}</p>
                  </div>
                )}

                {report?.image_summary && (
                  <div className="rounded-lg bg-muted/50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Report Image Summary
                    </p>
                    <p className="mt-3 whitespace-pre-wrap text-sm">{report.image_summary}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-lg bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">No evidence files uploaded for this incident.</p>
              </div>
            )}
          </div>

          {/* Timeline */}
          <div className="space-y-3 border-t pt-6">
            <h3 className="font-semibold">Timeline</h3>
            <div className="space-y-3">
              <div className="flex gap-3 rounded-lg bg-muted/50 p-3">
                <Clock className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Submitted On</p>
                  <p className="text-sm font-semibold">
                    {formatDate(incident.submissionDate)}
                  </p>
                </div>
              </div>

              {incident.incidentDate && (
                <div className="flex gap-3 rounded-lg bg-muted/50 p-3">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Incident Date</p>
                    <p className="text-sm font-semibold">
                      {formatDate(incident.incidentDate)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Risk Assessment Details */}
          {incident.assessmentDetails && (
            <div className="space-y-3 border-t pt-6">
              <h3 className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-5 w-5" />
                Risk Assessment
              </h3>
              <div className="rounded-lg bg-muted/50 p-4">
                <p className="whitespace-pre-wrap text-sm">
                  {incident.assessmentDetails}
                </p>
              </div>
            </div>
          )}

          {/* Prevention Measures */}
          {incident.preventionMeasures && (
            <div className="space-y-3 border-t pt-6">
              <h3 className="font-semibold">Recommended Prevention Measures</h3>
              <div className="rounded-lg bg-muted/50 p-4">
                <p className="whitespace-pre-wrap text-sm">
                  {incident.preventionMeasures}
                </p>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
