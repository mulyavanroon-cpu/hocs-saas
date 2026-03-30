/**
 * PDF generation helpers for HOCS Board Report and Compliance Evidence Pack
 * Uses PDFKit for server-side PDF rendering
 */
import PDFDocument from "pdfkit";
import fs from "fs";

// ─── Brand colours ────────────────────────────────────────────────────────────
const NAVY = "#0F2B3C";
const CORAL = "#E8734A";
const TEAL = "#1A7A6D";
const LIGHT_BG = "#F7F8FA";
const TEXT_DARK = "#1A2B3C";
const TEXT_MUTED = "#6B7280";
const WHITE = "#FFFFFF";

// ─── Asset paths ─────────────────────────────────────────────────────────────
const ASSETS = "/home/ubuntu/webdev-static-assets";
// HOCS logo: large 1080×219 version for PDF cover pages (dark bg, white wordmark)
const HOCS_LOGO_LIGHT = `${ASSETS}/hocs_wordmark_transparent_light.svg`;
// TRAC horizontal logo for PDF footers (dark bg, white wordmark)
const TRAC_LOGO_LIGHT = `${ASSETS}/TRAC_Horizontal_Dark.png`;
const HOCS_LOGO_DARK  = `${ASSETS}/hocs_wordmark_transparent_dark.svg`;
const TRAC_LOGO_DARK  = `${ASSETS}/TRAC_Horizontal_Dark.png`;
function assetExists(p: string): boolean { try { return fs.existsSync(p); } catch { return false; } }

// ─── Helpers ──────────────────────────────────────────────────────────────────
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
  if (r === "gap") return "Gap";
  if (r === "red") return "Gap";
  return "Not Assessed";
}

// ─── Page header ──────────────────────────────────────────────────────────────
function drawPageHeader(doc: PDFKit.PDFDocument, title: string, subtitle: string) {
  // Navy banner
  doc.rect(0, 0, doc.page.width, 72).fill(NAVY);
  doc.fillColor(WHITE).fontSize(18).font("Helvetica-Bold").text(title, 40, 22, { lineBreak: false });
  doc.fillColor(CORAL).fontSize(9).font("Helvetica").text(subtitle, 40, 46, { lineBreak: false });
  // Coral accent bar
  doc.rect(0, 72, doc.page.width, 3).fill(CORAL);
  doc.moveDown(0);
}

// ─── Section heading ──────────────────────────────────────────────────────────
function sectionHeading(doc: PDFKit.PDFDocument, text: string) {
  const y = doc.y + 12;
  doc.rect(40, y, doc.page.width - 80, 24).fill(LIGHT_BG);
  doc.fillColor(NAVY).fontSize(10).font("Helvetica-Bold").text(text, 48, y + 7);
  doc.moveDown(0.2);
}

// ─── Score bar ────────────────────────────────────────────────────────────────
function scoreBar(doc: PDFKit.PDFDocument, label: string, score: number, maxScore: number, classification: string) {
  const x = 48;
  const barX = 200;
  const barW = 260;
  const barH = 10;
  const y = doc.y;

  doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica").text(label, x, y + 2, { width: 148 });
  // Background track
  doc.rect(barX, y + 1, barW, barH).fill("#E5E7EB");
  // Filled portion
  const filled = Math.min(score / maxScore, 1) * barW;
  const colour = score / maxScore >= 0.75 ? TEAL : score / maxScore >= 0.6 ? "#F59E0B" : CORAL;
  doc.rect(barX, y + 1, filled, barH).fill(colour);
  // Score label
  doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica-Bold").text(`${score.toFixed(1)} / ${maxScore}`, barX + barW + 8, y + 2, { lineBreak: false });
  doc.fillColor(TEXT_MUTED).fontSize(7).font("Helvetica").text(classification, barX + barW + 8, y + 12, { lineBreak: false });
  doc.moveDown(1.0);
}

// ─── Score bar with peer median delta column ──────────────────────────────────
function scoreBarWithDelta(
  doc: PDFKit.PDFDocument,
  label: string,
  score: number,
  maxScore: number,
  classification: string,
  peerMedian: number | null,
  delta: number | null
) {
  const x = 48;
  const barX = 180;
  const barW = 220;
  const barH = 10;
  const y = doc.y;

  // Label
  doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica").text(label, x, y + 2, { width: 128 });
  // Background track
  doc.rect(barX, y + 1, barW, barH).fill("#E5E7EB");
  // Filled portion
  const filled = Math.min(score / maxScore, 1) * barW;
  const colour = score / maxScore >= 0.75 ? TEAL : score / maxScore >= 0.6 ? "#F59E0B" : CORAL;
  doc.rect(barX, y + 1, filled, barH).fill(colour);
  // Peer median tick on the bar
  if (peerMedian !== null) {
    const medX = barX + Math.min(peerMedian / maxScore, 1) * barW;
    doc.rect(medX - 1, y, 2, barH + 2).fill("#6B7280");
  }
  // Score label
  const scoreX = barX + barW + 6;
  doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica-Bold")
    .text(`${score.toFixed(1)}`, scoreX, y + 2, { lineBreak: false });
  // Delta vs peer median
  if (delta !== null) {
    const deltaColour = delta >= 0 ? TEAL : CORAL;
    const deltaText = delta >= 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1);
    doc.fillColor(deltaColour).fontSize(7.5).font("Helvetica-Bold")
      .text(deltaText, scoreX + 28, y + 2, { lineBreak: false });
    doc.fillColor(TEXT_MUTED).fontSize(6.5).font("Helvetica")
      .text("vs peer", scoreX + 28, y + 11, { lineBreak: false });
  }
  doc.fillColor(TEXT_MUTED).fontSize(6.5).font("Helvetica")
    .text(classification, scoreX, y + 12, { lineBreak: false });
  doc.moveDown(1.1);
}

// ─── Board Report PDF ─────────────────────────────────────────────────────────
export function generateBoardReportPdf(data: any): Promise<Buffer> {
  const doc = new PDFDocument({ size: "A4", margin: 40, bufferPages: true });
  const chunks: Buffer[] = [];
  doc.on("data", (chunk) => chunks.push(chunk));

  // ── Cover page (TRAC template design) ────────────────────────────────────
  const W = doc.page.width;
  const H = doc.page.height;
  const M = 48;
  const CW = W - M * 2;

  // HOCS logo — top left
  if (assetExists(HOCS_LOGO_LIGHT)) {
    doc.image(HOCS_LOGO_LIGHT, M, 28, { height: 56 });
  } else {
    doc.fillColor(NAVY).fontSize(20).font("Helvetica-Bold").text("HOCS", M, 36, { lineBreak: false });
    doc.fillColor(TEAL).fontSize(7).font("Helvetica").text("AI LITERACY MINDSET ASSESSMENT", M, 58);
  }

  // Mid-page divider block
  const divY = H * 0.50;
  doc.moveTo(M, divY).lineTo(W - M, divY).strokeColor(CORAL).lineWidth(1).stroke();

  // Document type label
  doc.fillColor(CORAL).fontSize(8).font("Helvetica-Bold")
     .text("AI GOVERNANCE BOARD REPORT", M, divY + 10, { width: CW, characterSpacing: 1.5 });
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
     .text("Quarterly AI Literacy & Compliance Review", M, divY + 26, { width: CW });

  // Main title
  doc.fillColor(NAVY).fontSize(26).font("Helvetica-Bold")
     .text(data.org?.name ?? "Organisation", M, divY + 44, { width: CW, lineGap: 4 });

  // Subtitle
  doc.fillColor(TEXT_MUTED).fontSize(11).font("Helvetica")
     .text(`Assessment: ${data.assessment?.title ?? "N/A"}  ·  Respondents: ${data.assessment?.responseCount ?? 0}`, M, divY + 82, { width: CW });

  // Bottom metadata block
  const metaY = H - 110;
  doc.moveTo(M, metaY).lineTo(W - M, metaY).strokeColor("#E5E7EB").lineWidth(0.5).stroke();
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
     .text(`Prepared by The Responsible AI Center for ${data.org?.name ?? "your organisation"}`, M, metaY + 10)
     .text(`Date: ${formatDate(data.generatedAt)}`, M, metaY + 24)
     .text("Powered by HOCS — Human Oversight Capacity System", M, metaY + 38);
  doc.fillColor(CORAL).fontSize(8).font("Helvetica-Bold")
     .text("C O N F I D E N T I A L", M, metaY + 54, { characterSpacing: 1.5 });

  // Overall score box — start on new page
  doc.addPage();
  doc.y = 60;
  const boxY = doc.y;
  doc.rect(120, boxY, doc.page.width - 240, 80).fill(LIGHT_BG);
  doc.fillColor(TEXT_MUTED).fontSize(9).font("Helvetica").text("OVERALL READINESS SCORE", 0, boxY + 10, { align: "center" });
  doc.fillColor(maturityColour(data.maturityLevel)).fontSize(36).font("Helvetica-Bold").text(String(data.overallScore ?? 0), 0, boxY + 22, { align: "center" });
  doc.fillColor(TEXT_MUTED).fontSize(9).font("Helvetica").text(`Maturity Level: ${data.maturityLevel ?? "N/A"}  (scale 50–250)`, 0, boxY + 62, { align: "center" });
  doc.moveDown(4);

   // -- Dimension Scores --
  sectionHeading(doc, "Dimension Readiness Summary");
  doc.moveDown(0.4);

  // Column header row
  const hasBenchmark = (data.dimensionSummary ?? []).some((d: any) => d.peerMedian !== null);
  if (hasBenchmark && data.benchmarkContext) {
    doc.fillColor(TEXT_MUTED).fontSize(7).font("Helvetica")
      .text(`Score bar  |│| = peer median (${data.benchmarkContext.industry}, ${data.benchmarkContext.sizeBand})  |  Delta column: vs peer median`,
        180, doc.y, { width: 360 });
    doc.moveDown(0.4);
  }

  (data.dimensionSummary ?? []).forEach((d: any) => {
    if (hasBenchmark) {
      scoreBarWithDelta(doc, d.label, d.score, 50, d.classification, d.peerMedian ?? null, d.delta ?? null);
    } else {
      scoreBar(doc, d.label, d.score, 50, d.classification);
    }
  });

  // -- Dimension Scores --
  sectionHeading(doc, "Priority Findings");
  doc.moveDown(0.5);
  (data.topFindings ?? []).forEach((f: any, i: number) => {
    doc.fillColor(CORAL).fontSize(9).font("Helvetica-Bold").text(`${i + 1}. ${f.dimension}`, 48, doc.y);
    doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica").text(`Score: ${f.score?.toFixed(1)} — ${f.classification}  |  ${f.priority}`, 48, doc.y);
    doc.moveDown(0.6);
  });

  // -- Dimension Scores --
  if ((data.riskPatterns?.patterns ?? []).length > 0) {
    sectionHeading(doc, "Risk Patterns Detected");
    doc.moveDown(0.5);
    (data.riskPatterns.patterns ?? []).forEach((p: any) => {
      const colour = p.severity === "critical" ? "#DC2626" : p.severity === "high" ? "#D97706" : "#6B7280";
      doc.fillColor(colour).fontSize(8).font("Helvetica-Bold").text(`• ${p.type}`, 48, doc.y, { lineBreak: false });
      doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica").text(`  [${p.severity}]`, { lineBreak: false });
      doc.moveDown(0.5);
    });
  }

  // -- Dimension Scores --
  doc.addPage();
  drawPageHeader(doc, "HOCS Board Report", "EU AI Act Article Readiness");
  doc.y = 100;
  sectionHeading(doc, "EU AI Act Article Readiness");
  doc.moveDown(0.5);
  (data.articleReadiness ?? []).forEach((a: any) => {
    const colour = readinessColour(a.readiness);
    const label = readinessLabel(a.readiness);
    doc.fillColor(colour).fontSize(9).font("Helvetica-Bold").text(`${a.article}`, 48, doc.y, { width: 80, lineBreak: false });
    doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica").text(a.title, 130, doc.y, { width: 280, lineBreak: false });
    doc.fillColor(colour).fontSize(9).font("Helvetica-Bold").text(label, 420, doc.y, { lineBreak: false });
    doc.moveDown(0.8);
  });

  // -- Dimension Scores --
  if ((data.upcomingMilestones ?? []).length > 0) {
    sectionHeading(doc, "Upcoming EU AI Act Milestones");
    doc.moveDown(0.5);
    (data.upcomingMilestones ?? []).forEach((m: any) => {
      doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold").text(`${m.label}`, 48, doc.y);
      doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica").text(`${formatDate(m.applicationDate)}  (${m.daysUntil} days)  — ${m.description}`, 48, doc.y);
      doc.moveDown(0.6);
    });
  }

  // -- AI Insights Section --
  if (data.narrativeInsight) {
    doc.addPage();
    drawPageHeader(doc, "HOCS Board Report", "AI-Generated Insights");
    doc.y = 100;
    sectionHeading(doc, "AI-Generated Insights");
    doc.moveDown(0.3);
    doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica-Oblique")
      .text("The following narrative was generated by HOCS\'s AI analysis engine based on assessment responses. It is intended to support — not replace — human judgement.",
        48, doc.y, { width: doc.page.width - 96 });
    doc.moveDown(0.6);
    const ni = data.narrativeInsight;
    if (ni.executiveSummary) {
      doc.fillColor(NAVY).fontSize(10).font("Helvetica-Bold").text("Executive Summary", 48, doc.y);
      doc.moveDown(0.3);
      doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica").text(ni.executiveSummary, 48, doc.y, { width: doc.page.width - 96 });
      doc.moveDown(0.8);
    }
    if (ni.keyStrengths && ni.keyStrengths.length > 0) {
      doc.fillColor(NAVY).fontSize(10).font("Helvetica-Bold").text("Key Strengths", 48, doc.y);
      doc.moveDown(0.3);
      (ni.keyStrengths as string[]).forEach((s) => {
        doc.fillColor("#16A34A").fontSize(9).font("Helvetica-Bold").text("✓", 48, doc.y, { width: 15, lineBreak: false });
        doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica").text(s, 65, doc.y, { width: doc.page.width - 113 });
        doc.moveDown(0.4);
      });
      doc.moveDown(0.4);
    }
    if (ni.criticalGaps && ni.criticalGaps.length > 0) {
      doc.fillColor(NAVY).fontSize(10).font("Helvetica-Bold").text("Critical Gaps", 48, doc.y);
      doc.moveDown(0.3);
      (ni.criticalGaps as string[]).forEach((g) => {
        doc.fillColor(CORAL).fontSize(9).font("Helvetica-Bold").text("!", 48, doc.y, { width: 15, lineBreak: false });
        doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica").text(g, 65, doc.y, { width: doc.page.width - 113 });
        doc.moveDown(0.4);
      });
      doc.moveDown(0.4);
    }
    if (ni.immediateActions && ni.immediateActions.length > 0) {
      doc.fillColor(NAVY).fontSize(10).font("Helvetica-Bold").text("Immediate Actions Recommended", 48, doc.y);
      doc.moveDown(0.3);
      (ni.immediateActions as string[]).forEach((a, idx) => {
        doc.fillColor(CORAL).fontSize(9).font("Helvetica-Bold").text(`${idx + 1}.`, 48, doc.y, { width: 20, lineBreak: false });
        doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica").text(a, 70, doc.y, { width: doc.page.width - 118 });
        doc.moveDown(0.4);
      });
      doc.moveDown(0.4);
    }
    if (ni.boardNarrative) {
      doc.fillColor(NAVY).fontSize(10).font("Helvetica-Bold").text("Board Narrative", 48, doc.y);
      doc.moveDown(0.3);
      doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica").text(ni.boardNarrative, 48, doc.y, { width: doc.page.width - 96 });
      doc.moveDown(0.8);
    }
    if (ni.regulatoryRisk) {
      doc.fillColor(NAVY).fontSize(10).font("Helvetica-Bold").text("Regulatory Risk Assessment", 48, doc.y);
      doc.moveDown(0.3);
      doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica").text(ni.regulatoryRisk, 48, doc.y, { width: doc.page.width - 96 });
      doc.moveDown(0.8);
    }
    if (ni.sixMonthPriorities && ni.sixMonthPriorities.length > 0) {
      doc.fillColor(NAVY).fontSize(10).font("Helvetica-Bold").text("Six-Month Priorities", 48, doc.y);
      doc.moveDown(0.3);
      (ni.sixMonthPriorities as string[]).forEach((p, idx) => {
        doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold").text(`${idx + 1}.`, 48, doc.y, { width: 20, lineBreak: false });
        doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica").text(p, 70, doc.y, { width: doc.page.width - 118 });
        doc.moveDown(0.4);
      });
    }
  }

  // -- Action Plans Section --
  if ((data.actionPlans ?? []).length > 0) {
    doc.addPage();
    drawPageHeader(doc, "HOCS Board Report", "Action Plan");
    doc.y = 100;
    sectionHeading(doc, "Recommended Action Plan");
    doc.moveDown(0.5);
    (data.actionPlans as any[]).slice(0, 12).forEach((ap: any, idx: number) => {
      const statusColour = ap.status === "completed" ? "#16A34A" : ap.status === "in_progress" ? "#D97706" : TEXT_MUTED;
      doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold").text(`${idx + 1}. ${ap.title ?? ap.action ?? "Action"}`, 48, doc.y, { width: doc.page.width - 96 });
      if (ap.description) {
        doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica").text(ap.description, 60, doc.y, { width: doc.page.width - 108 });
      }
      doc.fillColor(statusColour).fontSize(7).font("Helvetica-Bold")
        .text(`Status: ${(ap.status ?? "pending").replace("_", " ").toUpperCase()}${ap.priority ? "  |  Priority: " + ap.priority.toUpperCase() : ""}`, 60, doc.y);
      doc.moveDown(0.6);
    });
  }

  // -- Footer loop --
  const pageCount = (doc as any).bufferedPageRange().count;
  for (let i = 0; i < pageCount; i++) {
    doc.switchToPage(i);
    const origBottomBR = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc.rect(0, doc.page.height - 30, doc.page.width, 30).fill(NAVY);
    doc.fillColor(WHITE).fontSize(7).font("Helvetica")
      .text(`HOCS Board Report  |  The Responsible AI Center  |  info@theraicenter.org  |  Page ${i + 1} of ${pageCount}`,
        40, doc.page.height - 20, { lineBreak: false, align: "center" });
    doc.page.margins.bottom = origBottomBR;
  }

  return new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.end();
  });
}

// ─── Compliance Evidence Pack PDF ─────────────────────────────────────────────
export function generateEvidencePackPdf(data: any): Promise<Buffer> {
  const doc = new PDFDocument({ size: "A4", margin: 40, bufferPages: true });
  const chunks: Buffer[] = [];
  doc.on("data", (chunk) => chunks.push(chunk));

  // ── Cover page (TRAC template design) ────────────────────────────────────
  const W2 = doc.page.width;
  const H2 = doc.page.height;
  const M2 = 48;
  const CW2 = W2 - M2 * 2;

  // HOCS logo — top left
  if (assetExists(HOCS_LOGO_LIGHT)) {
    doc.image(HOCS_LOGO_LIGHT, M2, 28, { height: 56 });
  } else {
    doc.fillColor(NAVY).fontSize(20).font("Helvetica-Bold").text("HOCS", M2, 36, { lineBreak: false });
    doc.fillColor(TEAL).fontSize(7).font("Helvetica").text("AI LITERACY MINDSET ASSESSMENT", M2, 58);
  }

  // Mid-page divider
  const divY2 = H2 * 0.50;
  doc.moveTo(M2, divY2).lineTo(W2 - M2, divY2).strokeColor(CORAL).lineWidth(1).stroke();

  // Document type label
  doc.fillColor(CORAL).fontSize(8).font("Helvetica-Bold")
     .text("COMPLIANCE EVIDENCE PACK", M2, divY2 + 10, { width: CW2, characterSpacing: 1.5 });
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
     .text("EU AI Act Article 4 — AI Literacy Obligation", M2, divY2 + 26, { width: CW2 });

  // Main title
  doc.fillColor(NAVY).fontSize(26).font("Helvetica-Bold")
     .text(data.org?.name ?? "Organisation", M2, divY2 + 44, { width: CW2, lineGap: 4 });

  // Subtitle
  doc.fillColor(TEXT_MUTED).fontSize(11).font("Helvetica")
     .text(`Reference: ${data.refNumber ?? "N/A"}`, M2, divY2 + 82, { width: CW2 });

  // Bottom metadata block
  const metaY2 = H2 - 110;
  doc.moveTo(M2, metaY2).lineTo(W2 - M2, metaY2).strokeColor("#E5E7EB").lineWidth(0.5).stroke();
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
     .text(`Prepared by The Responsible AI Center for ${data.org?.name ?? "your organisation"}`, M2, metaY2 + 10)
     .text(`Date: ${formatDate(data.generatedAt)}`, M2, metaY2 + 24)
     .text("Powered by HOCS — Human Oversight Capacity System", M2, metaY2 + 38);
  doc.fillColor(CORAL).fontSize(8).font("Helvetica-Bold")
     .text("C O N F I D E N T I A L", M2, metaY2 + 54, { characterSpacing: 1.5 });

  // Score summary box — start on new page
  doc.addPage();
  doc.y = 60;
  const boxY = doc.y;
  doc.rect(120, boxY, doc.page.width - 240, 80).fill(LIGHT_BG);
  doc.fillColor(TEXT_MUTED).fontSize(9).font("Helvetica").text("OVERALL READINESS SCORE", 0, boxY + 10, { align: "center" });
  doc.fillColor(maturityColour(data.maturityLevel)).fontSize(36).font("Helvetica-Bold").text(String(data.overallScore ?? 0), 0, boxY + 22, { align: "center" });
  doc.fillColor(TEXT_MUTED).fontSize(9).font("Helvetica").text(`Maturity Level: ${data.maturityLevel ?? "N/A"}  (scale 50–250)`, 0, boxY + 62, { align: "center" });
  doc.moveDown(4);

  // -- Dimension Scores --
  sectionHeading(doc, "Formal Declaration of Compliance Assessment");
  doc.moveDown(0.5);
  const decl = data.declaration ?? {};
  doc.fillColor(TEXT_DARK).fontSize(8.5).font("Helvetica").text(decl.declarationText ?? "", 48, doc.y, { width: doc.page.width - 96, lineBreak: true, align: "justify" });
  doc.moveDown(1);
  doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica-Bold").text(`Signatory: ${decl.declarantName ?? "N/A"}`, 48, doc.y);
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica").text(`Title: ${decl.declarantTitle ?? "N/A"}  |  Date: ${formatDate(decl.declarationDate)}`, 48, doc.y);
  doc.moveDown(1);

  // -- Dimension Scores --
  sectionHeading(doc, "Dimension Scores");
  doc.moveDown(0.4);

  const epHasBenchmark = (data.dimensionExport ?? []).some((d: any) => d.peerMedian !== null);
  if (epHasBenchmark && data.benchmarkContext) {
    doc.fillColor(TEXT_MUTED).fontSize(7).font("Helvetica")
      .text(`Score bar  |│| = peer median (${data.benchmarkContext.industry}, ${data.benchmarkContext.sizeBand})  |  Delta column: vs peer median`,
        180, doc.y, { width: 360 });
    doc.moveDown(0.4);
  }

  (data.dimensionExport ?? []).forEach((d: any) => {
    if (epHasBenchmark) {
      scoreBarWithDelta(doc, d.label, d.compositeScore, 50, d.classification, d.peerMedian ?? null, d.delta ?? null);
    } else {
      scoreBar(doc, d.label, d.compositeScore, 50, d.classification);
    }
  });// ── Article Compliance ──────────────────────────────────────────────────────
  doc.addPage();
  drawPageHeader(doc, "HOCS Compliance Evidence Pack", "Article Compliance Status");
  doc.y = 100;
  sectionHeading(doc, "EU AI Act Article Compliance");
  doc.moveDown(0.5);
  (data.articleCompliance ?? []).forEach((a: any) => {
    const colour = readinessColour(a.status);
    const label = readinessLabel(a.status);
    doc.fillColor(colour).fontSize(9).font("Helvetica-Bold").text(`${a.article}`, 48, doc.y, { width: 80, lineBreak: false });
    doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica").text(a.title, 130, doc.y, { width: 240, lineBreak: false });
    doc.fillColor(colour).fontSize(9).font("Helvetica-Bold").text(label, 380, doc.y, { width: 80, lineBreak: false });
    if (a.avgScore !== null) {
      doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica").text(`${a.avgScore?.toFixed(1)}/50`, 460, doc.y, { lineBreak: false });
    }
    doc.moveDown(0.4);
    doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica").text(`Obligation: ${a.obligation ?? "N/A"}`, 130, doc.y, { width: 360 });
    doc.moveDown(0.8);
  });

  // -- Dimension Scores --
  if ((data.activeActionPlans ?? []).length > 0) {
    sectionHeading(doc, "Active Remediation Action Plans");
    doc.moveDown(0.5);
    (data.activeActionPlans ?? []).forEach((ap: any) => {
      const statusColour = ap.status === "completed" ? "#16A34A" : ap.status === "in_progress" ? TEAL : TEXT_MUTED;
      doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold").text(ap.title, 48, doc.y, { width: 300, lineBreak: false });
      doc.fillColor(statusColour).fontSize(8).font("Helvetica").text(ap.status?.replace("_", " "), 360, doc.y, { lineBreak: false });
      doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica").text(`${ap.dimension ?? ""}  |  ${ap.euAiActArticle ?? ""}  |  Due: ${formatDate(ap.dueDate)}  |  Progress: ${ap.progressPct ?? 0}%`, 48, doc.y + 12, { width: 400 });
      doc.moveDown(1.2);
    });
  }

  // -- Dimension Scores --
  doc.addPage();
  drawPageHeader(doc, "HOCS Compliance Evidence Pack", "Assessment Methodology");
  doc.y = 100;
  sectionHeading(doc, "Assessment Methodology");
  doc.moveDown(0.5);
  const meth = data.methodology ?? {};
  const methItems = [
    ["Instrument", meth.instrument],
    ["Developer", meth.developer],
    ["Contact", meth.contact],
    ["Dimensions", String(meth.dimensions ?? 5)],
    ["Items per Dimension", String(meth.itemsPerDimension ?? 10)],
    ["Scoring Method", meth.scoringMethod],
    ["Overall Score Range", meth.overallRange],
    ["k-Anonymity Enforced", meth.kAnonymityEnforced ? "Yes" : "No"],
    ["Minimum Respondents", String(meth.minimumRespondents ?? 5)],
  ];
  methItems.forEach(([key, val]) => {
    doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold").text(`${key}:`, 48, doc.y, { width: 160, lineBreak: false });
    doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica").text(val ?? "N/A", 215, doc.y, { width: 300 });
    doc.moveDown(0.7);
  });

  // -- Dimension Scores --
  const pageCount = (doc as any).bufferedPageRange().count;
  for (let i = 0; i < pageCount; i++) {
    doc.switchToPage(i);
    const origBottom2 = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc.rect(0, doc.page.height - 30, doc.page.width, 30).fill(NAVY);
    doc.fillColor(WHITE).fontSize(7).font("Helvetica")
      .text(`HOCS Compliance Evidence Pack  |  The Responsible AI Center  |  info@theraicenter.org  |  Page ${i + 1} of ${pageCount}`,
        40, doc.page.height - 20, { lineBreak: false, align: "center" });
    doc.page.margins.bottom = origBottom2;
  }

  return new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.end();
  });
}

// ─── ISO 42001 Gap Analysis PDF ───────────────────────────────────────────────
export function generateIso42001GapAnalysisPdf(data: any): Promise<Buffer> {
  // ── Local asset paths — use module-level constants (correct file names) ────

  const doc = new PDFDocument({ size: "A4", margin: 0, bufferPages: true });
  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));

  // ── Cover page ──────────────────────────────────────────────────────────────
  // ── Cover page (TRAC template design) ────────────────────────────────────
  const W3 = doc.page.width;
  const H3 = doc.page.height;
  const M3 = 48;
  const CW3 = W3 - M3 * 2;

  // HOCS logo — top left
  try {
    doc.image(HOCS_LOGO_LIGHT, M3, 28, { height: 56 });
  } catch {
    doc.fillColor(NAVY).fontSize(20).font("Helvetica-Bold").text("HOCS", M3, 36, { lineBreak: false });
    doc.fillColor(TEAL).fontSize(7).font("Helvetica").text("AI LITERACY MINDSET ASSESSMENT", M3, 58);
  }

  // Mid-page divider
  const divY3 = H3 * 0.50;
  doc.moveTo(M3, divY3).lineTo(W3 - M3, divY3).strokeColor(CORAL).lineWidth(1).stroke();

  // Document type label
  doc.fillColor(CORAL).fontSize(8).font("Helvetica-Bold")
     .text("ISO/IEC 42001:2023 GAP ANALYSIS REPORT", M3, divY3 + 10, { width: CW3, characterSpacing: 1.5 });
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
     .text("AI Management System Conformity Assessment", M3, divY3 + 26, { width: CW3 });

  // Main title
  doc.fillColor(NAVY).fontSize(26).font("Helvetica-Bold")
     .text(data.orgName ?? "Organisation", M3, divY3 + 44, { width: CW3, lineGap: 4 });

  // Conformity readiness badge
  const readinessPct = Math.round(data.overallReadiness ?? 0);
  const readinessColourCover = readinessPct >= 80 ? "#16A34A" : readinessPct >= 60 ? "#D97706" : CORAL;
  const badgeY3 = divY3 + 44 + 36;
  doc.rect(M3, badgeY3, 200, 22).fill(readinessColourCover);
  doc.fillColor(WHITE).fontSize(9).font("Helvetica-Bold")
     .text(`${readinessPct}% Conformity Readiness`, M3, badgeY3 + 6, { width: 200, align: "center" });

  // Bottom metadata block
  const metaY3 = H3 - 110;
  doc.moveTo(M3, metaY3).lineTo(W3 - M3, metaY3).strokeColor("#E5E7EB").lineWidth(0.5).stroke();
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
     .text(`Prepared by The Responsible AI Center for ${data.orgName ?? "your organisation"}`, M3, metaY3 + 10)
     .text(`Date: ${data.generatedAt ?? formatDate(new Date())}`, M3, metaY3 + 24)
     .text("Powered by HOCS — Human Oversight Capacity System", M3, metaY3 + 38);
  doc.fillColor(CORAL).fontSize(8).font("Helvetica-Bold")
     .text("C O N F I D E N T I A L", M3, metaY3 + 54, { characterSpacing: 1.5 });

  // ── Executive Summary ────────────────────────────────────────────────────────
  doc.addPage();
  drawPageHeader(doc, "ISO 42001 Gap Analysis", `${data.orgName ?? "Organisation"} — Executive Summary`);
  doc.y = 100;
  const dims = data.dimensions ?? [];
  const metCount = dims.filter((d: any) => d.status === "met").length;
  const partialCount = dims.filter((d: any) => d.status === "partial").length;
  const gapCount = dims.filter((d: any) => d.status === "gap").length;

  sectionHeading(doc, "Overall Conformity Readiness");
  doc.moveDown(0.5);
  [
    ["Dimensions assessed", String(dims.length)],
    ["Thresholds met", `${metCount} of ${dims.length}`],
    ["Partial conformity", String(partialCount)],
    ["Gaps requiring action", String(gapCount)],
    ["Overall readiness", `${readinessPct}%`],
  ].forEach(([key, val]) => {
    doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold").text(`${key}:`, 48, doc.y, { width: 200, lineBreak: false });
    doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica").text(val, 255, doc.y, { width: 200 });
    doc.moveDown(0.6);
  });

  doc.moveDown(0.5);
  sectionHeading(doc, "Dimension Score vs Conformity Threshold");
  doc.moveDown(0.5);
  doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica-Bold").text("Dimension", 48, doc.y, { width: 148, lineBreak: false });
  doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica-Bold").text("Score", 200, doc.y, { width: 50, lineBreak: false });
  doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica-Bold").text("Threshold", 255, doc.y, { width: 60, lineBreak: false });
  doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica-Bold").text("Gap", 320, doc.y, { width: 50, lineBreak: false });
  doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica-Bold").text("Status", 375, doc.y, { width: 80 });
  doc.moveDown(0.8);
  dims.forEach((d: any) => {
    const sc = d.status === "met" ? "#16A34A" : d.status === "partial" ? "#D97706" : CORAL;
    const sl = d.status === "met" ? "Met" : d.status === "partial" ? "Partial" : "Gap";
    const gapVal = d.gap <= 0 ? `+${Math.abs(d.gap).toFixed(1)}` : `-${d.gap.toFixed(1)}`;
    const gc = d.gap <= 0 ? "#16A34A" : d.gap < 5 ? "#D97706" : CORAL;
    doc.fillColor(TEXT_DARK).fontSize(8.5).font("Helvetica").text(d.label, 48, doc.y, { width: 148, lineBreak: false });
    doc.fillColor(TEXT_DARK).fontSize(8.5).font("Helvetica-Bold").text(`${d.score?.toFixed(1)}/50`, 200, doc.y, { width: 50, lineBreak: false });
    doc.fillColor(TEXT_MUTED).fontSize(8.5).font("Helvetica").text(`${d.threshold}/50`, 255, doc.y, { width: 60, lineBreak: false });
    doc.fillColor(gc).fontSize(8.5).font("Helvetica-Bold").text(gapVal, 320, doc.y, { width: 50, lineBreak: false });
    doc.fillColor(sc).fontSize(8.5).font("Helvetica-Bold").text(sl, 375, doc.y, { width: 80 });
    doc.moveDown(0.85);
  });

  // ── Dimension Detail ─────────────────────────────────────────────────────────
  doc.addPage();
  drawPageHeader(doc, "ISO 42001 Gap Analysis", "Dimension Detail & Recommendations");
  doc.y = 100;
  dims.forEach((d: any, i: number) => {
    if (i > 0 && doc.y > 620) { doc.addPage(); doc.y = 48; }
    const sc = d.status === "met" ? "#16A34A" : d.status === "partial" ? "#D97706" : CORAL;
    const sl = d.status === "met" ? "Threshold Met" : d.status === "partial" ? "Partial" : "Gap";
    const headY = doc.y;
    doc.rect(40, headY, doc.page.width - 80, 22).fill(LIGHT_BG);
    doc.fillColor(NAVY).fontSize(9.5).font("Helvetica-Bold").text(d.label, 48, headY + 6, { width: 280, lineBreak: false });
    doc.fillColor(sc).fontSize(8.5).font("Helvetica-Bold").text(sl, 340, headY + 7, { lineBreak: false });
    doc.y = headY + 26;
    const barX = 200; const barW = 220; const barH = 10; const barY = doc.y;
    doc.fillColor(TEXT_DARK).fontSize(8.5).font("Helvetica").text(`Score: ${d.score?.toFixed(1)}/50  (threshold: ${d.threshold}/50)`, 48, barY + 1, { width: 148 });
    doc.rect(barX, barY + 1, barW, barH).fill("#E5E7EB");
    doc.rect(barX, barY + 1, Math.min((d.score ?? 0) / 50, 1) * barW, barH).fill(sc);
    doc.rect(barX + (d.threshold / 50) * barW - 1, barY, 2, barH + 2).fill(NAVY);
    doc.moveDown(1.2);
    if ((d.primaryClauses ?? []).length > 0) {
      doc.fillColor(TEAL).fontSize(7.5).font("Helvetica-Bold").text(`ISO 42001: ${d.primaryClauses.join(", ")}`, 48, doc.y, { width: 460 });
      doc.moveDown(0.4);
    }
    if ((d.euAiActArticles ?? []).length > 0) {
      doc.fillColor(CORAL).fontSize(7.5).font("Helvetica-Bold").text(`EU AI Act: ${d.euAiActArticles.join(", ")}`, 48, doc.y, { width: 460 });
      doc.moveDown(0.4);
    }
    if (d.topRecommendation) {
      doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica").text(`Recommended action: ${d.topRecommendation}`, 48, doc.y, { width: 460 });
    }
    doc.moveDown(1.2);
  });

  // ── Conformity Pathway ───────────────────────────────────────────────────────
  doc.addPage();
  drawPageHeader(doc, "ISO 42001 Gap Analysis", "Conformity Pathway to Certification");
  doc.y = 100;
  sectionHeading(doc, "Six-Stage Pathway to ISO 42001 Certification");
  doc.moveDown(0.5);
  (data.conformityPathway ?? []).forEach((step: any) => {
    const sy = doc.y;
    doc.circle(60, sy + 8, 10).fill(TEAL);
    doc.fillColor(WHITE).fontSize(9).font("Helvetica-Bold").text(String(step.stage), 55, sy + 3, { lineBreak: false });
    doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold").text(step.title, 80, sy, { width: 380 });
    doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica").text(`Deliverable: ${step.deliverable}`, 80, doc.y, { width: 380 });
    doc.moveDown(1.0);
  });

  // ── Footer on all pages ──────────────────────────────────────────────────────
  const pageCount = (doc as any).bufferedPageRange().count;
  for (let i = 0; i < pageCount; i++) {
    doc.switchToPage(i);
    if (i === 0) continue; // Cover page has its own footer
    const origBottomISO = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;

    // Footer bar
    doc.rect(0, doc.page.height - 36, doc.page.width, 36).fill(NAVY);

    // TRAC horizontal logo on left
    try {
      doc.image(TRAC_LOGO_LIGHT, 40, doc.page.height - 30, { height: 20 });
    } catch {
      doc.fillColor(CORAL).fontSize(7).font("Helvetica-Bold")
        .text("The Responsible AI Center", 40, doc.page.height - 22, { lineBreak: false });
    }

    // Centre: report title
    doc.fillColor(TEXT_MUTED).fontSize(6.5).font("Helvetica")
      .text("HOCS ISO/IEC 42001:2023 Gap Analysis  |  Confidential",
        0, doc.page.height - 22, { align: "center", width: doc.page.width });

    // Right: page number
    doc.fillColor(WHITE).fontSize(7).font("Helvetica-Bold")
      .text(`${i + 1} / ${pageCount}`,
        doc.page.width - 80, doc.page.height - 22, { width: 60, align: "right" });

    // Add HOCS icon to top-right of every page header
    try {
      doc.image(HOCS_LOGO_LIGHT, doc.page.width - 100, 14, { height: 40 });
    } catch {
      // Silently skip if image unavailable
    }
    doc.page.margins.bottom = origBottomISO;
  }
  return new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.end();
  });
}
