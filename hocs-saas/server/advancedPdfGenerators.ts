/**
 * HOCS Advanced PDF Generators
 * Executive Summary, EU AI Act Compliance, and Full Analysis reports
 * All use PDFKit with async Promise wrappers.
 */
import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

// ─── Brand constants ──────────────────────────────────────────────────────────
const ASSETS = "/home/ubuntu/webdev-static-assets";
const HOCS_LOGO_DARK  = `${ASSETS}/hocs_wordmark_transparent_dark.svg`;
const HOCS_LOGO_LIGHT = `${ASSETS}/hocs_wordmark_transparent_light.svg`; // same logo on dark bg
const TRAC_LOGO_DARK  = `${ASSETS}/TRAC_Horizontal_Dark.png`;

const NAVY    = "#0F2B3C";
const TEAL    = "#0D7377";
const CORAL   = "#E05A4E";
const WHITE   = "#FFFFFF";
const LIGHT_BG = "#F0F4F8";
const TEXT_DARK = "#1A2B3C";
const TEXT_MUTED = "#6B7280";
const PAGE_W  = 595.28; // A4 width in points
const M       = 40;     // left/right margin

function assetExists(p: string): boolean { try { return fs.existsSync(p); } catch { return false; } }

function formatDate(d: Date | string | null | undefined): string {
  if (!d) return "N/A";
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

function maturityColour(level: string | null): string {
  if (!level) return TEXT_MUTED;
  const l = level.toLowerCase();
  if (l.includes("optimised")) return TEAL;
  if (l.includes("established")) return "#2A9D8F";
  if (l.includes("emerging")) return "#F59E0B";
  return CORAL;
}

function readinessColour(r: string): string {
  if (r === "green" || r === "compliant") return "#16A34A";
  if (r === "amber" || r === "partial") return "#D97706";
  return "#DC2626";
}

function readinessLabel(r: string): string {
  if (r === "green" || r === "compliant") return "Compliant";
  if (r === "amber" || r === "partial") return "Partial";
  if (r === "gap" || r === "red") return "Gap";
  return "Not Assessed";
}

// ─── Shared helpers ───────────────────────────────────────────────────────────

function drawCoverPage(
  doc: PDFKit.PDFDocument,
  title: string,
  subtitle: string,
  orgName: string,
  generatedAt: string,
  reportLabel: string
) {
  // Full navy cover
  doc.rect(0, 0, PAGE_W, doc.page.height).fill(NAVY);
  // HOCS logo top-left
  if (assetExists(HOCS_LOGO_DARK)) {
    doc.image(HOCS_LOGO_DARK, M, 36, { height: 44 });
  } else {
    doc.fillColor(WHITE).fontSize(18).font("Helvetica-Bold").text("HOCS", M, 44);
  }
  // Coral accent line
  doc.rect(M, 100, PAGE_W - M * 2, 3).fill(CORAL);
  // Report type badge
  doc.fillColor(CORAL).fontSize(9).font("Helvetica-Bold")
    .text(reportLabel.toUpperCase(), M, 118, { characterSpacing: 1.5 });
  // Title
  doc.fillColor(WHITE).fontSize(28).font("Helvetica-Bold")
    .text(title, M, 140, { width: PAGE_W - M * 2, lineBreak: true });
  // Subtitle
  doc.fillColor("#A8C4D4").fontSize(13).font("Helvetica")
    .text(subtitle, M, doc.y + 8, { width: PAGE_W - M * 2 });
  // Divider
  doc.rect(M, doc.y + 20, PAGE_W - M * 2, 1).fill("#1E4A6A");
  // Org + date block
  const metaY = doc.y + 32;
  doc.fillColor(WHITE).fontSize(11).font("Helvetica-Bold").text(orgName, M, metaY);
  doc.fillColor("#A8C4D4").fontSize(9).font("Helvetica")
    .text(`Generated: ${formatDate(generatedAt)}`, M, metaY + 18)
    .text("Powered by HOCS — Human Oversight Capacity System", M, metaY + 32);
  doc.fillColor(CORAL).fontSize(8).font("Helvetica-Bold")
    .text("C O N F I D E N T I A L", M, metaY + 50, { characterSpacing: 1.5 });
  // TRAC logo bottom-left
  if (assetExists(TRAC_LOGO_DARK)) {
    doc.image(TRAC_LOGO_DARK, M, doc.page.height - 56, { height: 32 });
  }
  doc.fillColor("#A8C4D4").fontSize(7).font("Helvetica")
    .text("The Responsible AI Center  ·  info@theraicenter.org  ·  www.theraicenter.org", M, doc.page.height - 20);
}

function drawPageHeader(doc: PDFKit.PDFDocument, title: string, subtitle: string) {
  doc.rect(0, 0, PAGE_W, 68).fill(NAVY);
  if (assetExists(HOCS_LOGO_DARK)) {
    doc.image(HOCS_LOGO_DARK, M, 14, { height: 36 });
  }
  // Title starts at x=170 to clear the logo (logo ~36px tall, aspect ~3:1 = ~108px wide + 40px margin = 148px)
  doc.fillColor(WHITE).fontSize(13).font("Helvetica-Bold").text(title, 170, 16, { lineBreak: false });
  doc.fillColor(CORAL).fontSize(8).font("Helvetica").text(subtitle, 170, 36, { lineBreak: false });
  doc.rect(0, 68, PAGE_W, 3).fill(CORAL);
  doc.y = 90;
}

function drawFooter(doc: PDFKit.PDFDocument, pageNum: number, totalPages: number, reportTitle: string) {
  doc.rect(0, doc.page.height - 28, PAGE_W, 28).fill(NAVY);
  if (assetExists(TRAC_LOGO_DARK)) {
    doc.image(TRAC_LOGO_DARK, M, doc.page.height - 24, { height: 18 });
  }
  doc.fillColor(WHITE).fontSize(7).font("Helvetica")
    .text(
      `${reportTitle}  |  The Responsible AI Center  |  info@theraicenter.org  |  Page ${pageNum} of ${totalPages}`,
      0, doc.page.height - 18,
      { align: "center", lineBreak: false }
    );
}

function sectionHeading(doc: PDFKit.PDFDocument, text: string) {
  const y = doc.y + 10;
  doc.rect(M, y, PAGE_W - M * 2, 22).fill(LIGHT_BG);
  doc.fillColor(NAVY).fontSize(10).font("Helvetica-Bold").text(text, M + 8, y + 6);
  doc.y = y + 30;
}

function scoreBar(doc: PDFKit.PDFDocument, label: string, score: number, maxScore: number, classification: string) {
  const barX = 200;
  const barW = 240;
  const barH = 10;
  const y = doc.y;
  doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica").text(label, M + 8, y + 2, { width: 148 });
  doc.rect(barX, y + 1, barW, barH).fill("#E5E7EB");
  const filled = Math.min(score / maxScore, 1) * barW;
  const colour = score / maxScore >= 0.75 ? TEAL : score / maxScore >= 0.6 ? "#F59E0B" : CORAL;
  doc.rect(barX, y + 1, filled, barH).fill(colour);
  doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica-Bold")
    .text(`${score.toFixed(1)} / ${maxScore}`, barX + barW + 8, y + 2, { lineBreak: false });
  doc.fillColor(TEXT_MUTED).fontSize(7).font("Helvetica")
    .text(classification, barX + barW + 8, y + 12, { lineBreak: false });
  doc.y = y + 22;
}

// Track current header info for new pages
let _currentHeaderTitle = "";
let _currentHeaderSubtitle = "";
function ensureSpace(doc: PDFKit.PDFDocument, needed: number) {
  if (doc.y + needed > doc.page.height - 60) {
    doc.addPage();
    drawPageHeader(doc, _currentHeaderTitle, _currentHeaderSubtitle);
  }
}

// ─── Executive Summary PDF ────────────────────────────────────────────────────
export function generateExecutiveSummaryPdf(data: any): Promise<Buffer> {
  const chunks: Buffer[] = [];
  const doc = new PDFDocument({ size: "A4", bufferPages: true, autoFirstPage: false, margins: { top: 0, bottom: 0, left: 0, right: 0 } });
  doc.on("data", (c) => chunks.push(c));

  // Cover page
  doc.addPage();
  drawCoverPage(doc, "Executive Summary", "AI Governance Readiness — Human Oversight Capacity", data.org?.name ?? "Your Organisation", data.generatedAt, "Executive Summary");

  // Page 2: Overview
  doc.addPage();
  _currentHeaderTitle = "Executive Summary"; _currentHeaderSubtitle = "AI Governance Readiness Overview";
  drawPageHeader(doc, "Executive Summary", "AI Governance Readiness Overview");

  // Score box
  const boxY = doc.y;
  doc.rect(M + 60, boxY, PAGE_W - M * 2 - 120, 72).fill(LIGHT_BG);
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
    .text("OVERALL HUMAN OVERSIGHT CAPACITY SCORE", 0, boxY + 8, { align: "center" });
  doc.fillColor(maturityColour(data.maturityLevel)).fontSize(34).font("Helvetica-Bold")
    .text(String(data.overallScore ?? 0), 0, boxY + 20, { align: "center" });
  doc.fillColor(TEXT_MUTED).fontSize(9).font("Helvetica")
    .text(`Maturity Level: ${(data.maturityLevel ?? "N/A").replace(/_/g, " ")}  (scale 50–250)`, 0, boxY + 56, { align: "center" });
  doc.y = boxY + 82;

  // AI Narrative Insights
  if (data.narrativeInsight?.overallNarrative) {
    sectionHeading(doc, "AI Governance Narrative");
    doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica")
      .text(data.narrativeInsight.overallNarrative, M + 8, doc.y, { width: PAGE_W - M * 2 - 16, align: "justify" });
    doc.y += 10;
    // AI-generated disclosure
    doc.fillColor(CORAL).fontSize(7).font("Helvetica-Oblique")
      .text("AI-generated narrative — EU AI Act Article 50 disclosure: this content was produced by an AI system and has been reviewed by a qualified professional.", M + 8, doc.y, { width: PAGE_W - M * 2 - 16 });
    doc.y += 10;
  }

  // Dimension scores
  sectionHeading(doc, "Dimension Readiness Summary");
  (data.dimensionSummary ?? []).forEach((d: any) => {
    ensureSpace(doc, 24);
    scoreBar(doc, d.label, d.score, 50, d.classification);
    // Per-dimension narrative if available
    const dimNarrative = data.narrativeInsight?.dimensionNarratives?.[d.dimension];
    if (dimNarrative) {
      doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica-Oblique")
        .text(dimNarrative, M + 16, doc.y, { width: PAGE_W - M * 2 - 24 });
      doc.y += 8;
    }
  });

  // Top findings
  if ((data.topFindings ?? []).length > 0) {
    ensureSpace(doc, 60);
    sectionHeading(doc, "Priority Findings");
    (data.topFindings ?? []).forEach((f: any, i: number) => {
      ensureSpace(doc, 36);
      doc.fillColor(CORAL).fontSize(9).font("Helvetica-Bold")
        .text(`${i + 1}. ${f.dimension}`, M + 8, doc.y);
      doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica")
        .text(`Score: ${f.score?.toFixed(1)} — ${f.classification?.replace(/_/g, " ")}  |  ${f.priority}`, M + 8, doc.y);
      doc.y += 8;
    });
  }

  // Section G themes (qualitative insights)
  const themes = data.narrativeInsight?.sectionGThemes;
  if (themes && Array.isArray(themes) && themes.length > 0) {
    ensureSpace(doc, 80);
    sectionHeading(doc, "Qualitative Themes — Respondent Feedback");
    themes.forEach((t: any) => {
      ensureSpace(doc, 36);
      const sentimentColour = t.sentiment === "positive" ? TEAL : t.sentiment === "concern" ? CORAL : TEXT_MUTED;
      doc.fillColor(sentimentColour).fontSize(9).font("Helvetica-Bold")
        .text(`• ${t.theme}`, M + 8, doc.y);
      doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica")
        .text(t.description, M + 20, doc.y, { width: PAGE_W - M * 2 - 28 });
      doc.y += 6;
    });
  }

  // Risk patterns
  if ((data.riskPatterns?.patterns ?? []).length > 0) {
    ensureSpace(doc, 60);
    sectionHeading(doc, "Risk Patterns Detected");
    (data.riskPatterns.patterns ?? []).forEach((p: any) => {
      ensureSpace(doc, 22);
      const colour = p.severity === "critical" ? "#DC2626" : p.severity === "high" ? "#D97706" : TEXT_MUTED;
      doc.fillColor(colour).fontSize(8).font("Helvetica-Bold")
        .text(`• ${p.type}  [${p.severity}]`, M + 8, doc.y, { width: PAGE_W - M * 2 - 16 });
      doc.y += 4;
    });
  }

  // Recommended next steps
  if ((data.topFindings ?? []).length > 0) {
    ensureSpace(doc, 80);
    sectionHeading(doc, "Recommended Next Steps");
    const steps = [
      "Prioritise structured interventions for the lowest-scoring dimensions identified above.",
      "Establish a cross-functional AI governance working group with clear ownership.",
      "Review and update your AI use policy to reflect current EU AI Act obligations.",
      "Schedule a follow-up HOCS assessment in 90 days to track progress.",
    ];
    steps.forEach((s, i) => {
      ensureSpace(doc, 22);
      doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold").text(`${i + 1}.`, M + 8, doc.y, { lineBreak: false });
      doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica").text(s, M + 24, doc.y, { width: PAGE_W - M * 2 - 32 });
      doc.y += 6;
    });
  }

  // Footers
  const pageCount = (doc as any).bufferedPageRange().count;
  for (let i = 0; i < pageCount; i++) {
    doc.switchToPage(i);
    const origBottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    if (i > 0) drawFooter(doc, i, pageCount - 1, "HOCS Executive Summary");
    doc.page.margins.bottom = origBottom;
  }

  return new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.end();
  });
}

// ─── EU AI Act Compliance Report PDF ─────────────────────────────────────────
export function generateEuAiActCompliancePdf(data: any): Promise<Buffer> {
  const chunks: Buffer[] = [];
  const doc = new PDFDocument({ size: "A4", bufferPages: true, autoFirstPage: false, margins: { top: 0, bottom: 0, left: 0, right: 0 } });
  doc.on("data", (c) => chunks.push(c));

  // Cover
  doc.addPage();
  drawCoverPage(doc, "EU AI Act Compliance Report", "Article Readiness Assessment — Human Oversight Obligations", data.org?.name ?? "Your Organisation", data.generatedAt, "EU AI Act Compliance");

  // Page 2: Article readiness overview
  doc.addPage();
  _currentHeaderTitle = "EU AI Act Compliance Report"; _currentHeaderSubtitle = "Article Readiness — Human Oversight Obligations";
  drawPageHeader(doc, "EU AI Act Compliance Report", "Article Readiness — Human Oversight Obligations");

  // Score summary
  const boxY = doc.y;
  doc.rect(M + 60, boxY, PAGE_W - M * 2 - 120, 60).fill(LIGHT_BG);
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
    .text("OVERALL READINESS SCORE", 0, boxY + 8, { align: "center" });
  doc.fillColor(maturityColour(data.maturityLevel)).fontSize(28).font("Helvetica-Bold")
    .text(String(data.overallScore ?? 0), 0, boxY + 18, { align: "center" });
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
    .text(`${(data.maturityLevel ?? "N/A").replace(/_/g, " ")}  |  ${data.assessment?.responseCount ?? 0} respondents`, 0, boxY + 46, { align: "center" });
  doc.y = boxY + 70;

  // Article readiness table
  sectionHeading(doc, "EU AI Act Article Readiness");
  // Header row
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica-Bold")
    .text("Article", M + 8, doc.y, { width: 70, lineBreak: false })
    .text("Title", M + 80, doc.y, { width: 280, lineBreak: false })
    .text("Status", M + 365, doc.y, { width: 80, lineBreak: false });
  doc.y += 16;
  doc.rect(M, doc.y, PAGE_W - M * 2, 1).fill("#E5E7EB");
  doc.y += 6;

  (data.articleReadiness ?? []).forEach((a: any) => {
    ensureSpace(doc, 28);
    const colour = readinessColour(a.readiness);
    const label = readinessLabel(a.readiness);
    // Status dot
    doc.circle(M + 8 + 4, doc.y + 6, 4).fill(colour);
    doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold")
      .text(a.article, M + 18, doc.y, { width: 68, lineBreak: false });
    doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica")
      .text(a.title, M + 88, doc.y, { width: 270, lineBreak: false });
    doc.fillColor(colour).fontSize(9).font("Helvetica-Bold")
      .text(label, M + 365, doc.y, { width: 80, lineBreak: false });
    doc.y += 20;
    doc.rect(M, doc.y, PAGE_W - M * 2, 0.5).fill("#F3F4F6");
    doc.y += 4;
  });

  // Compliance narrative
  if (data.narrativeInsight?.overallNarrative) {
    ensureSpace(doc, 100);
    sectionHeading(doc, "Governance Posture — AI Insights");
    doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica")
      .text(data.narrativeInsight.overallNarrative, M + 8, doc.y, { width: PAGE_W - M * 2 - 16, align: "justify" });
    doc.y += 8;
    doc.fillColor(CORAL).fontSize(7).font("Helvetica-Oblique")
      .text("AI-generated narrative — EU AI Act Article 50 disclosure: this content was produced by an AI system and has been reviewed by a qualified professional.", M + 8, doc.y, { width: PAGE_W - M * 2 - 16 });
    doc.y += 10;
  }

  // Dimension scores mapped to articles
  ensureSpace(doc, 80);
  sectionHeading(doc, "Dimension Scores — Article Mapping");
  (data.dimensionSummary ?? []).forEach((d: any) => {
    ensureSpace(doc, 28);
    scoreBar(doc, d.label, d.score, 50, d.classification);
    if (d.euAiActArticles?.length > 0) {
      doc.fillColor(TEXT_MUTED).fontSize(7).font("Helvetica")
        .text(`Relevant articles: ${d.euAiActArticles.join(", ")}`, M + 16, doc.y, { width: PAGE_W - M * 2 - 24 });
      doc.y += 8;
    }
  });

  // Risk patterns
  if ((data.riskPatterns?.patterns ?? []).length > 0) {
    ensureSpace(doc, 60);
    sectionHeading(doc, "Compliance Risk Patterns");
    (data.riskPatterns.patterns ?? []).forEach((p: any) => {
      ensureSpace(doc, 22);
      const colour = p.severity === "critical" ? "#DC2626" : p.severity === "high" ? "#D97706" : TEXT_MUTED;
      doc.fillColor(colour).fontSize(8).font("Helvetica-Bold")
        .text(`• ${p.type}  [${p.severity}]`, M + 8, doc.y, { width: PAGE_W - M * 2 - 16 });
      doc.y += 4;
    });
  }

  // Upcoming milestones
  if ((data.upcomingMilestones ?? []).length > 0) {
    ensureSpace(doc, 80);
    sectionHeading(doc, "Upcoming EU AI Act Milestones");
    (data.upcomingMilestones ?? []).forEach((m: any) => {
      ensureSpace(doc, 36);
      doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold").text(m.label, M + 8, doc.y);
      doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
        .text(`${formatDate(m.applicationDate)}  (${m.daysUntil} days)  — ${m.description}`, M + 8, doc.y, { width: PAGE_W - M * 2 - 16 });
      doc.y += 8;
    });
    doc.fillColor(CORAL).fontSize(7.5).font("Helvetica-Oblique")
      .text("Note: Dates are indicative and subject to change pending the EU Digital Omnibus proposal.", M + 8, doc.y, { width: PAGE_W - M * 2 - 16 });
    doc.y += 10;
  }

  // Action plans
  if ((data.actionPlans ?? []).length > 0) {
    ensureSpace(doc, 80);
    sectionHeading(doc, "Active Compliance Action Plans");
    (data.actionPlans ?? []).slice(0, 8).forEach((ap: any) => {
      ensureSpace(doc, 44);
      const statusColour = ap.status === "completed" ? TEAL : ap.status === "in_progress" ? "#F59E0B" : TEXT_MUTED;
      doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold").text(ap.title, M + 8, doc.y, { width: PAGE_W - M * 2 - 80, lineBreak: false });
      doc.fillColor(statusColour).fontSize(8).font("Helvetica-Bold")
        .text(ap.status?.replace(/_/g, " ") ?? "", M + PAGE_W - M * 2 - 70, doc.y, { width: 70, align: "right", lineBreak: false });
      doc.y += 14;
      if (ap.description) {
        doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
          .text(ap.description, M + 16, doc.y, { width: PAGE_W - M * 2 - 24 });
        doc.y += 6;
      }
      if (ap.euAiActArticle) {
        doc.fillColor(TEAL).fontSize(7.5).font("Helvetica-Bold")
          .text(`EU AI Act: ${ap.euAiActArticle}`, M + 16, doc.y);
        doc.y += 6;
      }
    });
  }

  // Footers
  const pageCount = (doc as any).bufferedPageRange().count;
  for (let i = 0; i < pageCount; i++) {
    doc.switchToPage(i);
    const origBottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    if (i > 0) drawFooter(doc, i, pageCount - 1, "HOCS EU AI Act Compliance Report");
    doc.page.margins.bottom = origBottom;
  }

  return new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.end();
  });
}

// ─── Full Analysis Report PDF ─────────────────────────────────────────────────
export function generateFullAnalysisPdf(data: any): Promise<Buffer> {
  const chunks: Buffer[] = [];
  const doc = new PDFDocument({ size: "A4", bufferPages: true, autoFirstPage: false, margins: { top: 0, bottom: 0, left: 0, right: 0 } });
  doc.on("data", (c) => chunks.push(c));

  // Cover
  doc.addPage();
  drawCoverPage(doc, "Full Analysis Report", "Comprehensive AI Governance Readiness Assessment", data.org?.name ?? "Your Organisation", data.generatedAt, "Full Analysis");

  // Page 2: Executive overview
  doc.addPage();
  _currentHeaderTitle = "Full Analysis Report"; _currentHeaderSubtitle = "Executive Overview";
  drawPageHeader(doc, "Full Analysis Report", "Executive Overview");

  // Score box
  const boxY = doc.y;
  doc.rect(M + 40, boxY, PAGE_W - M * 2 - 80, 80).fill(LIGHT_BG);
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
    .text("OVERALL HUMAN OVERSIGHT CAPACITY SCORE", 0, boxY + 8, { align: "center" });
  doc.fillColor(maturityColour(data.maturityLevel)).fontSize(36).font("Helvetica-Bold")
    .text(String(data.overallScore ?? 0), 0, boxY + 20, { align: "center" });
  doc.fillColor(TEXT_MUTED).fontSize(9).font("Helvetica")
    .text(`Maturity Level: ${(data.maturityLevel ?? "N/A").replace(/_/g, " ")}  (scale 50–250)`, 0, boxY + 58, { align: "center" });
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
    .text(`Assessment: ${data.assessment?.title ?? "N/A"}  |  Respondents: ${data.assessment?.responseCount ?? 0}  |  Completion: ${data.assessment?.completionRate ?? 0}%`, 0, boxY + 70, { align: "center" });
  doc.y = boxY + 90;

  // AI Narrative
  if (data.narrativeInsight?.overallNarrative) {
    sectionHeading(doc, "AI Governance Narrative — Overall Posture");
    doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica")
      .text(data.narrativeInsight.overallNarrative, M + 8, doc.y, { width: PAGE_W - M * 2 - 16, align: "justify" });
    doc.y += 8;
    doc.fillColor(CORAL).fontSize(7).font("Helvetica-Oblique")
      .text("AI-generated narrative — EU AI Act Article 50 disclosure: this content was produced by an AI system and has been reviewed by a qualified professional.", M + 8, doc.y, { width: PAGE_W - M * 2 - 16 });
    doc.y += 10;
  }

  // Dimension scores with per-dimension narratives
  sectionHeading(doc, "Dimension Readiness — Detailed Scores");
  (data.dimensionSummary ?? []).forEach((d: any) => {
    ensureSpace(doc, 50);
    scoreBar(doc, d.label, d.score, 50, d.classification);
    const dimNarrative = data.narrativeInsight?.dimensionNarratives?.[d.dimension];
    if (dimNarrative) {
      doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica-Oblique")
        .text(dimNarrative, M + 16, doc.y, { width: PAGE_W - M * 2 - 24 });
      doc.y += 8;
    }
    if (d.euAiActArticles?.length > 0) {
      doc.fillColor(TEAL).fontSize(7).font("Helvetica-Bold")
        .text(`Relevant EU AI Act articles: ${d.euAiActArticles.join(", ")}`, M + 16, doc.y);
      doc.y += 8;
    }
    if (d.peerMedian !== null && d.delta !== null) {
      const deltaColour = d.delta >= 0 ? TEAL : CORAL;
      const deltaText = d.delta >= 0 ? `+${d.delta.toFixed(1)}` : d.delta.toFixed(1);
      doc.fillColor(deltaColour).fontSize(7.5).font("Helvetica-Bold")
        .text(`Peer comparison: ${deltaText} vs sector median (${data.benchmarkContext?.industry ?? "all sectors"})`, M + 16, doc.y);
      doc.y += 8;
    }
  });

  // Risk patterns
  if ((data.riskPatterns?.patterns ?? []).length > 0) {
    ensureSpace(doc, 60);
    sectionHeading(doc, "Risk Patterns Detected");
    (data.riskPatterns.patterns ?? []).forEach((p: any) => {
      ensureSpace(doc, 22);
      const colour = p.severity === "critical" ? "#DC2626" : p.severity === "high" ? "#D97706" : TEXT_MUTED;
      doc.fillColor(colour).fontSize(8).font("Helvetica-Bold")
        .text(`• ${p.type}  [${p.severity}]`, M + 8, doc.y, { width: PAGE_W - M * 2 - 16 });
      doc.y += 4;
    });
  }

  // Article readiness
  ensureSpace(doc, 80);
  sectionHeading(doc, "EU AI Act Article Readiness");
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica-Bold")
    .text("Article", M + 8, doc.y, { width: 70, lineBreak: false })
    .text("Title", M + 80, doc.y, { width: 270, lineBreak: false })
    .text("Status", M + 355, doc.y, { width: 80, lineBreak: false });
  doc.y += 16;
  (data.articleReadiness ?? []).forEach((a: any) => {
    ensureSpace(doc, 26);
    const colour = readinessColour(a.readiness);
    doc.circle(M + 8 + 4, doc.y + 6, 4).fill(colour);
    doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold")
      .text(a.article, M + 18, doc.y, { width: 60, lineBreak: false });
    doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica")
      .text(a.title, M + 80, doc.y, { width: 268, lineBreak: false });
    doc.fillColor(colour).fontSize(9).font("Helvetica-Bold")
      .text(readinessLabel(a.readiness), M + 355, doc.y, { width: 80, lineBreak: false });
    doc.y += 20;
  });

  // Qualitative themes
  const themes = data.narrativeInsight?.sectionGThemes;
  if (themes && Array.isArray(themes) && themes.length > 0) {
    ensureSpace(doc, 80);
    sectionHeading(doc, "Qualitative Themes — Respondent Feedback");
    themes.forEach((t: any) => {
      ensureSpace(doc, 36);
      const sentimentColour = t.sentiment === "positive" ? TEAL : t.sentiment === "concern" ? CORAL : TEXT_MUTED;
      doc.fillColor(sentimentColour).fontSize(9).font("Helvetica-Bold")
        .text(`• ${t.theme}`, M + 8, doc.y);
      doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica")
        .text(t.description, M + 20, doc.y, { width: PAGE_W - M * 2 - 28 });
      doc.y += 6;
    });
  }

  // Trend data
  if ((data.trendPoints ?? []).length > 1) {
    ensureSpace(doc, 80);
    sectionHeading(doc, "Score Trend — Historical Comparison");
    doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica-Bold")
      .text("Date", M + 8, doc.y, { width: 100, lineBreak: false })
      .text("Assessment", M + 110, doc.y, { width: 180, lineBreak: false })
      .text("Score", M + 295, doc.y, { width: 60, lineBreak: false })
      .text("Maturity", M + 360, doc.y, { width: 100, lineBreak: false });
    doc.y += 16;
    (data.trendPoints ?? []).forEach((t: any) => {
      ensureSpace(doc, 22);
      doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica")
        .text(formatDate(t.date), M + 8, doc.y, { width: 98, lineBreak: false })
        .text(t.assessmentTitle ?? "—", M + 110, doc.y, { width: 178, lineBreak: false })
        .text(String(t.overallScore ?? "—"), M + 295, doc.y, { width: 58, lineBreak: false })
        .text((t.maturityLevel ?? "—").replace(/_/g, " "), M + 360, doc.y, { width: 100, lineBreak: false });
      doc.y += 18;
    });
  }

  // Action plans
  if ((data.actionPlans ?? []).length > 0) {
    ensureSpace(doc, 80);
    sectionHeading(doc, "Action Plans & Interventions");
    (data.actionPlans ?? []).forEach((ap: any) => {
      ensureSpace(doc, 50);
      const statusColour = ap.status === "completed" ? TEAL : ap.status === "in_progress" ? "#F59E0B" : TEXT_MUTED;
      const priorityColour = ap.priority === "high" ? CORAL : ap.priority === "medium" ? "#F59E0B" : TEXT_MUTED;
      doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold")
        .text(ap.title, M + 8, doc.y, { width: PAGE_W - M * 2 - 100, lineBreak: false });
      doc.fillColor(statusColour).fontSize(8).font("Helvetica-Bold")
        .text(ap.status?.replace(/_/g, " ") ?? "", M + PAGE_W - M * 2 - 88, doc.y, { width: 88, align: "right", lineBreak: false });
      doc.y += 14;
      if (ap.description) {
        doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica")
          .text(ap.description, M + 16, doc.y, { width: PAGE_W - M * 2 - 24 });
        doc.y += 6;
      }
      const meta: string[] = [];
      if (ap.owner) meta.push(`Owner: ${ap.owner}`);
      if (ap.dueDate) meta.push(`Due: ${formatDate(ap.dueDate)}`);
      if (ap.progressPct != null) meta.push(`Progress: ${ap.progressPct}%`);
      if (ap.euAiActArticle) meta.push(`EU AI Act: ${ap.euAiActArticle}`);
      if (meta.length > 0) {
        doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica")
          .text(meta.join("  |  "), M + 16, doc.y, { width: PAGE_W - M * 2 - 24 });
        doc.y += 6;
      }
      doc.fillColor(priorityColour).fontSize(7).font("Helvetica-Bold")
        .text(`Priority: ${ap.priority ?? "medium"}`, M + 16, doc.y);
      doc.y += 8;
      doc.rect(M, doc.y, PAGE_W - M * 2, 0.5).fill("#E5E7EB");
      doc.y += 6;
    });
  }

  // Upcoming milestones
  if ((data.upcomingMilestones ?? []).length > 0) {
    ensureSpace(doc, 80);
    sectionHeading(doc, "Upcoming EU AI Act Milestones");
    (data.upcomingMilestones ?? []).forEach((m: any) => {
      ensureSpace(doc, 36);
      doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold").text(m.label, M + 8, doc.y);
      doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
        .text(`${formatDate(m.applicationDate)}  (${m.daysUntil} days)  — ${m.description}`, M + 8, doc.y, { width: PAGE_W - M * 2 - 16 });
      doc.y += 8;
    });
    doc.fillColor(CORAL).fontSize(7.5).font("Helvetica-Oblique")
      .text("Note: Dates are indicative and subject to change pending the EU Digital Omnibus proposal.", M + 8, doc.y, { width: PAGE_W - M * 2 - 16 });
    doc.y += 10;
  }

  // Footers
  const pageCount = (doc as any).bufferedPageRange().count;
  for (let i = 0; i < pageCount; i++) {
    doc.switchToPage(i);
    const origBottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    if (i > 0) drawFooter(doc, i, pageCount - 1, "HOCS Full Analysis Report");
    doc.page.margins.bottom = origBottom;
  }

  return new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.end();
  });
}
