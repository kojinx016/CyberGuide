import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { 
  Upload, 
  Image, 
  FileText, 
  Phone, 
  Link, 
  CreditCard,
  CheckCircle2,
  AlertCircle,
  X,
  Plus
} from "lucide-react";
import { cn } from "@/lib/utils";

interface EvidenceData {
  screenshots: string[];
  transactionId: string;
  phoneNumber: string;
  suspiciousUrl: string;
  analysisSummary: string;
}

interface EvidenceDetailsStepProps {
  data: EvidenceData;
  onChange: (data: EvidenceData) => void;
  onFilesChange?: (files: File[]) => void;
  userRole?: 'user' | 'admin' | null;
}

export function EvidenceDetailsStep({ data, onChange, onFilesChange, userRole }: EvidenceDetailsStepProps) {
  const [dragActive, setDragActive] = useState(false);
  const [localFiles, setLocalFiles] = useState<File[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);

  const hasEvidence = 
    data.screenshots.length > 0 || 
    data.transactionId.trim() !== "" || 
    data.phoneNumber.trim() !== "" || 
    data.suspiciousUrl.trim() !== "";

  const evidenceCount = [
    data.screenshots.length > 0,
    data.transactionId.trim() !== "",
    data.phoneNumber.trim() !== "",
    data.suspiciousUrl.trim() !== "",
  ].filter(Boolean).length;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const files = e.dataTransfer.files;
    handleFiles(files);
  };

  const inputRef = useRef<HTMLInputElement | null>(null);

  const addScreenshot = () => {
    inputRef.current?.click();
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const newNames: string[] = [];
    const newFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      newNames.push(file.name);
      newFiles.push(file);
    }
    setLocalFiles((prev) => [...prev, ...newFiles]);
    onChange({ ...data, screenshots: [...data.screenshots, ...newNames] });
    // Notify parent of file changes
    if (onFilesChange) {
      onFilesChange([...localFiles, ...newFiles]);
    }
  };

  const removeScreenshot = (index: number) => {
    const newScreenshots = data.screenshots.filter((_, i) => i !== index);
    const newFiles = localFiles.filter((_, i) => i !== index);
    setLocalFiles(newFiles);
    onChange({ ...data, screenshots: newScreenshots });
    // Notify parent of file changes
    if (onFilesChange) {
      onFilesChange(newFiles);
    }
  };

  const submitEvidence = async () => {
    if (localFiles.length === 0) return;
    setAnalyzing(true);
    setSummary(null);
    try {
      const form = new FormData();
      for (const f of localFiles) form.append('files', f);
      const resp = await fetch('/api/groq/analyze', { method: 'POST', body: form });
      if (!resp.ok) throw new Error('Analysis failed');
      const json = await resp.json();
      const nextSummary = json.summary || 'No summary returned';
      setSummary(nextSummary);

      // Populate fields if they were detected and empty
      onChange({
        ...data,
        analysisSummary: nextSummary,
        transactionId: data.transactionId || json.transactionId || data.transactionId,
        phoneNumber: data.phoneNumber || json.phoneNumber || data.phoneNumber,
        suspiciousUrl: data.suspiciousUrl || json.suspiciousUrl || data.suspiciousUrl,
      });
    } catch (err) {
      setSummary('Unable to analyze evidence at this time.');
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header Info */}
      <div className={`rounded-lg border p-4 ${userRole === 'user' ? 'border-blue-600/20 bg-blue-600/5' : userRole === 'admin' ? 'border-purple-600/20 bg-purple-600/5' : 'border-primary/20 bg-primary/5'}`}>
        <div className="flex items-start gap-3">
          <AlertCircle className={`mt-0.5 h-5 w-5 ${userRole === 'user' ? 'text-blue-400' : userRole === 'admin' ? 'text-purple-400' : 'text-primary'}`} />
          <div>
            <p className={`font-medium ${userRole === 'user' ? 'text-blue-400' : userRole === 'admin' ? 'text-purple-400' : 'text-primary'}`}>Evidence Helps Strengthen Your Case</p>
            <p className={`text-sm ${userRole === 'user' ? 'text-blue-300/70' : userRole === 'admin' ? 'text-purple-300/70' : 'text-primary/80'}`}>
              Supporting documentation and details make your report more credible and easier to investigate.
            </p>
          </div>
        </div>
      </div>

      {/* Evidence Status Banner */}
      <div
        className={cn(
          "flex items-center gap-3 rounded-lg border p-4",
          hasEvidence ? "evidence-status-complete border-success/30" : "evidence-status-incomplete border-warning/30"
        )}
      >
        {hasEvidence ? (
          <>
            <CheckCircle2 className="h-5 w-5" />
            <div>
              <p className="font-medium">Evidence Added ({evidenceCount} type{evidenceCount !== 1 ? 's' : ''})</p>
              <p className="text-sm opacity-80">
                You've provided supporting evidence for your report.
              </p>
            </div>
          </>
        ) : (
          <>
            <AlertCircle className="h-5 w-5" />
            <div>
              <p className="font-medium">No Evidence Added Yet</p>
              <p className="text-sm opacity-80">
                Adding evidence can help strengthen your report.
              </p>
            </div>
          </>
        )}
      </div>

      {/* Screenshot Upload */}
      <Card className={`card-elevated ${userRole === 'user' ? 'bg-slate-800/40 border-blue-600/20' : userRole === 'admin' ? 'bg-slate-800/40 border-purple-600/20' : 'bg-card'}`}>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${userRole === 'user' ? 'bg-blue-600/20' : userRole === 'admin' ? 'bg-purple-600/20' : 'bg-primary/10'}`}>
              <Image className={`h-5 w-5 ${userRole === 'user' ? 'text-blue-400' : userRole === 'admin' ? 'text-purple-400' : 'text-primary'}`} />
            </div>
            <div>
              <CardTitle className="text-lg">Screenshots & Documents</CardTitle>
              <CardDescription>
                Upload screenshots related to the incident
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            className={cn(
              "relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors",
              dragActive 
                ? userRole === 'user' 
                  ? 'border-blue-600 bg-blue-600/5' 
                  : userRole === 'admin'
                  ? 'border-purple-600 bg-purple-600/5'
                  : 'border-blue-600 bg-blue-600/5'
                : userRole === 'user'
                ? 'border-border hover:border-blue-600/50'
                : userRole === 'admin'
                ? 'border-border hover:border-purple-600/50'
                : 'border-border hover:border-blue-600/50'
            )}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="mb-1 text-sm font-medium">Drop files here or click to upload</p>
            <p className="text-xs text-muted-foreground">PNG, JPG, JPEG, WEBP up to 10MB each</p>
            <Button 
              type="button"
              variant="outline" 
              size="sm" 
              className="mt-4"
              onClick={addScreenshot}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Screenshot
            </Button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </div>

          {data.screenshots.length > 0 && (
            <div className="space-y-2">
              {data.screenshots.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-md border bg-muted/50 px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{file}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeScreenshot(index)}
                    className="h-6 w-6 p-0 hover:bg-destructive/10 hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {localFiles.length > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-md border bg-muted/40 p-3">
              <div>
                <p className="text-sm font-medium">Analyze uploaded evidence</p>
                <p className="text-xs text-muted-foreground">Run OCR and summary generation before moving to the next step.</p>
              </div>
              <Button type="button" variant="secondary" onClick={submitEvidence} disabled={analyzing}>
                {analyzing ? 'Analyzing...' : 'Analyze Evidence'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Additional Evidence Fields */}
      <Card className={`card-elevated ${userRole === 'user' ? 'bg-slate-800/40 border-blue-600/20' : userRole === 'admin' ? 'bg-slate-800/40 border-purple-600/20' : 'bg-slate-800/40 border-blue-600/20'}`}>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">Additional Details</CardTitle>
          <CardDescription>
            Provide any reference numbers, contacts, or links involved
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="transactionId" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              Transaction Reference ID(UPI/Bank Txn ID)
            </Label>
            <Input
              id="transactionId"
              placeholder="e.g., TXN-123456789"
              value={data.transactionId}
              onChange={(e) => onChange({ ...data, transactionId: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phoneNumber" className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              Suspicious Phone Number Involved
            </Label>
            <Input
              id="phoneNumber"
              placeholder="e.g., +91 6382314264"
              value={data.phoneNumber}
              onChange={(e) => onChange({ ...data, phoneNumber: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="url" className="flex items-center gap-2">
              <Link className="h-4 w-4 text-muted-foreground" />
              Suspicious URL
            </Label>
            <Input
              id="url"
              placeholder="e.g., https://suspicious-site.com"
              value={data.suspiciousUrl}
              onChange={(e) => onChange({ ...data, suspiciousUrl: e.target.value })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Information Note */}
      {(summary || data.analysisSummary) && (
        <Card className={`card-elevated ${userRole === 'user' ? 'bg-slate-800/40 border-blue-600/20' : userRole === 'admin' ? 'bg-slate-800/40 border-purple-600/20' : 'bg-slate-800/40 border-blue-600/20'}`}>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Evidence Analysis Summary</CardTitle>
            <CardDescription>Automated summary from the analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{summary || data.analysisSummary}</p>
          </CardContent>
        </Card>
      )}
      <div className={`rounded-lg border p-4 ${userRole === 'user' ? 'border-blue-600/20 bg-blue-600/5' : userRole === 'admin' ? 'border-purple-600/20 bg-purple-600/5' : 'border-blue-600/20 bg-blue-600/5'}`}>
        <h4 className="mb-2 flex items-center gap-2 font-medium">
          <AlertCircle className={`h-4 w-4 ${userRole === 'user' ? 'text-blue-400' : userRole === 'admin' ? 'text-purple-400' : 'text-blue-400'}`} />
          Why is evidence important?
        </h4>
        <p className="text-sm text-muted-foreground">
          Evidence such as screenshots, transaction records, and communication logs can help 
          investigators understand and verify your report. The more evidence you provide, the 
          more complete your case file will be.
        </p>
      </div>
    </div>
  );
}
