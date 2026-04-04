type RiskLevel = "low" | "medium" | "high";

interface ReportEvidenceData {
  summary: string;
  transactionId: string;
  suspiciousPhoneNumber: string;
  suspiciousUrl: string;
  screenshotCount: number;
}

interface ReportSubjectData {
  incidentId?: number | null;
  name: string;
  phoneNumber: string;
  description: string;
  incidentType: string;
  riskLevel: RiskLevel;
  riskScore: number;
  classificationConfidence: number;
  evidenceComplete: boolean;
  incidentDate: string;
  amountInvolved: string;
  evidence: ReportEvidenceData;
}

interface ReportRecommendationsData {
  summary?: {
    immediate_priority?: string[];
    success_indicators?: string[];
  };
  ai_recommendations?: {
    personalized_steps?: {
      today?: string[];
      this_week?: string[];
      this_month?: string[];
      ongoing?: string[];
    };
    recovery_timeline?: string;
    warning_signs?: string[];
    professional_help?: {
      when_to_seek?: string;
      contact_info?: Record<string, string>;
    };
  };
  ai_personalization?: ReportRecommendationsData["ai_recommendations"];
  knowledge_base?: {
    immediate_steps?: string[];
    recovery_steps?: string[];
    prevention_steps?: string[];
  };
  prevention_plan?: {
    immediate_response?: { steps?: string[] };
    short_term_recovery?: { steps?: string[] };
    medium_term_hardening?: { steps?: string[] };
    long_term_prevention?: { steps?: string[] };
  };
}

interface GenerateIncidentReportPdfParams {
  report: ReportSubjectData;
  recommendations?: ReportRecommendationsData | null;
}

interface GeneratedIncidentReportPdf {
  blob: Blob;
  fileName: string;
}

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN_X = 16;
const MARGIN_Y = 18;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

const formatLabel = (value: string) => value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

const formatCurrency = (amount: string) => {
  const numericAmount = Number(String(amount).replace(/[^0-9.-]/g, ""));
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return "Not provided";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(numericAmount);
};

const formatDate = (value: string) => {
  if (!value) {
    return "Not provided";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const buildKnowledgeBase = (recommendations?: ReportRecommendationsData | null) => {
  if (recommendations?.knowledge_base) {
    return recommendations.knowledge_base;
  }

  return {
    immediate_steps: recommendations?.prevention_plan?.immediate_response?.steps || [],
    recovery_steps: recommendations?.prevention_plan?.short_term_recovery?.steps || [],
    prevention_steps: [
      ...(recommendations?.prevention_plan?.medium_term_hardening?.steps || []),
      ...(recommendations?.prevention_plan?.long_term_prevention?.steps || []),
    ],
  };
};

const buildAiRecommendations = (recommendations?: ReportRecommendationsData | null) => {
  return recommendations?.ai_recommendations || recommendations?.ai_personalization || {};
};

async function loadJsPdf() {
  const module = await import("jspdf");
  return module.jsPDF;
}

export async function createIncidentReportPdf({ report, recommendations }: GenerateIncidentReportPdfParams): Promise<GeneratedIncidentReportPdf> {
  const jsPDF = await loadJsPdf();
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const aiRecommendations = buildAiRecommendations(recommendations);
  const knowledgeBase = buildKnowledgeBase(recommendations);

  let currentY = MARGIN_Y;

  const ensureSpace = (requiredHeight: number) => {
    if (currentY + requiredHeight > PAGE_HEIGHT - MARGIN_Y) {
      doc.addPage();
      currentY = MARGIN_Y;
    }
  };

  const drawWrappedText = (text: string, fontSize = 11, indent = 0) => {
    const safeText = text?.trim() || "Not provided";
    doc.setFont("helvetica", "normal");
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(safeText, CONTENT_WIDTH - indent);
    const lineHeight = fontSize * 0.38 + 1.2;
    ensureSpace(lines.length * lineHeight + 1);
    doc.text(lines, MARGIN_X + indent, currentY);
    currentY += lines.length * lineHeight;
  };

  const drawSectionTitle = (title: string) => {
    ensureSpace(12);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(title, MARGIN_X, currentY);
    currentY += 4;
    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(0.5);
    doc.line(MARGIN_X, currentY, PAGE_WIDTH - MARGIN_X, currentY);
    currentY += 6;
  };

  const drawField = (label: string, value: string) => {
    ensureSpace(10);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(`${label}:`, MARGIN_X, currentY);
    doc.setFont("helvetica", "normal");
    const wrappedValue = doc.splitTextToSize(value || "Not provided", CONTENT_WIDTH - 32);
    doc.text(wrappedValue, MARGIN_X + 32, currentY);
    currentY += wrappedValue.length * 5 + 1;
  };

  const drawBullets = (items: string[] = []) => {
    if (!items.length) {
      drawWrappedText("Not available.", 10, 4);
      currentY += 1;
      return;
    }

    items.forEach((item) => {
      const bulletLines = doc.splitTextToSize(item, CONTENT_WIDTH - 8);
      const requiredHeight = bulletLines.length * 4.8 + 1;
      ensureSpace(requiredHeight);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10.5);
      doc.text("•", MARGIN_X + 1, currentY);
      doc.text(bulletLines, MARGIN_X + 5, currentY);
      currentY += requiredHeight;
    });
  };

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, PAGE_WIDTH, 30, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("CyberGuide Incident Report", MARGIN_X, 16);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.text(`Generated on ${new Date().toLocaleString("en-IN")}`, MARGIN_X, 23);
  doc.setTextColor(17, 24, 39);
  currentY = 40;

  drawSectionTitle("Report Overview");
  drawField("Incident ID", report.incidentId ? String(report.incidentId) : "Pending assignment");
  drawField("Incident Type", report.incidentType || "Unknown Attack");
  drawField("Risk Level", `${formatLabel(report.riskLevel)} (${report.riskScore}/100)`);
  drawField("Classification Confidence", `${report.classificationConfidence || 0}%`);
  drawField("Evidence Status", report.evidenceComplete ? "Complete" : "Incomplete");

  drawSectionTitle("Submitted By");
  drawField("Name", report.name);
  drawField("Phone Number", report.phoneNumber);
  drawField("Incident Date", formatDate(report.incidentDate));
  drawField("Amount Involved", formatCurrency(report.amountInvolved));

  drawSectionTitle("Incident Description");
  drawWrappedText(report.description);
  currentY += 3;

  drawSectionTitle("Evidence Summary");
  drawField("Uploaded Files", String(report.evidence.screenshotCount || 0));
  drawField("Transaction ID", report.evidence.transactionId || "Not provided");
  drawField("Suspicious Phone Number", report.evidence.suspiciousPhoneNumber || "Not provided");
  drawField("Suspicious URL", report.evidence.suspiciousUrl || "Not provided");
  drawWrappedText(report.evidence.summary || "No evidence analysis summary available.");
  currentY += 3;

  drawSectionTitle("Priority Actions");
  drawBullets(recommendations?.summary?.immediate_priority || []);
  currentY += 2;

  const personalizedSteps = aiRecommendations.personalized_steps || {};
  drawSectionTitle("Action Timeline");
  [
    ["Today", personalizedSteps.today || []],
    ["This Week", personalizedSteps.this_week || []],
    ["This Month", personalizedSteps.this_month || []],
    ["Ongoing", personalizedSteps.ongoing || []],
  ].forEach(([title, items]) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    ensureSpace(7);
    doc.text(String(title), MARGIN_X, currentY);
    currentY += 5;
    drawBullets(items as string[]);
    currentY += 1;
  });

  drawSectionTitle("Recovery And Prevention Guidance");
  [
    ["Immediate Steps", knowledgeBase.immediate_steps || []],
    ["Recovery Steps", knowledgeBase.recovery_steps || []],
    ["Long-Term Prevention", knowledgeBase.prevention_steps || []],
  ].forEach(([title, items]) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    ensureSpace(7);
    doc.text(String(title), MARGIN_X, currentY);
    currentY += 5;
    drawBullets(items as string[]);
    currentY += 1;
  });

  if (aiRecommendations.recovery_timeline) {
    drawSectionTitle("Recovery Timeline");
    drawWrappedText(aiRecommendations.recovery_timeline);
    currentY += 2;
  }

  if (aiRecommendations.warning_signs?.length) {
    drawSectionTitle("Warning Signs To Monitor");
    drawBullets(aiRecommendations.warning_signs);
    currentY += 2;
  }

  if (recommendations?.summary?.success_indicators?.length) {
    drawSectionTitle("Success Indicators");
    drawBullets(recommendations.summary.success_indicators);
    currentY += 2;
  }

  if (aiRecommendations.professional_help) {
    drawSectionTitle("Professional Help");
    if (aiRecommendations.professional_help.when_to_seek) {
      drawField("When To Seek Help", aiRecommendations.professional_help.when_to_seek);
    }

    const contacts = aiRecommendations.professional_help.contact_info || {};
    Object.entries(contacts).forEach(([key, value]) => {
      drawField(formatLabel(key), value);
    });
  }

  const slugBase = (report.incidentType || "incident-report")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "incident-report";
  const fileName = `${slugBase}-${report.incidentId || "summary"}.pdf`;
  return {
    blob: doc.output("blob"),
    fileName,
  };
}

export async function generateIncidentReportPdf(params: GenerateIncidentReportPdfParams) {
  const { blob, fileName } = await createIncidentReportPdf(params);
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(objectUrl);
  return { blob, fileName };
}