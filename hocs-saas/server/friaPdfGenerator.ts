/**
 * FRIA PDF Generator
 * Generates a formatted Fundamental Rights Impact Assessment PDF
 * suitable for submission to Data Protection Officers or national competent authorities.
 *
 * EU AI Act Article 27 — Deployer obligation
 */
import PDFDocument from "pdfkit";
import fs from "fs";
import type { FriaAssessment } from "../drizzle/schema";

// ─── Asset path ───────────────────────────────────────────────────────────────
// Use absolute path to avoid __dirname issues in ESM context
const HOCS_LOGO_PATH = "/logos/hocs_wordmark_transparent_dark.svg";
function logoExists(): boolean {
  try { return fs.existsSync(HOCS_LOGO_PATH); } catch { return false; }
}

// ─── Brand colours ────────────────────────────────────────────────────────────
const NAVY = "#0F2B3C";
const CORAL = "#E8734A";
const TEAL = "#1A7A6D";
const LIGHT_BG = "#F7F8FA";
const TEXT_DARK = "#1A2B3C";
const TEXT_MUTED = "#6B7280";
const WHITE = "#FFFFFF";
const AMBER = "#D97706";
const RED = "#DC2626";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(ts: number | null | undefined): string {
  if (!ts) return "Not specified";
  return new Date(ts * 1000).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatDateNow(): string {
  return new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function riskColour(level: string | null): string {
  if (!level) return TEXT_MUTED;
  const l = level.toLowerCase();
  if (l === "acceptable") return TEAL;
  if (l === "low") return "#2A9D8F";
  if (l === "medium") return AMBER;
  return RED;
}

function impactColour(level: string | null): string {
  if (!level) return TEXT_MUTED;
  const l = level.toLowerCase();
  if (l === "none") return TEAL;
  if (l === "low") return "#2A9D8F";
  if (l === "medium") return AMBER;
  if (l === "high") return "#E8734A";
  if (l === "very_high") return RED;
  return TEXT_MUTED;
}

function impactLabel(level: string | null): string {
  if (!level) return "Not assessed";
  const map: Record<string, string> = {
    none: "None",
    low: "Low",
    medium: "Medium",
    high: "High",
    very_high: "Very High",
  };
  return map[level] ?? level;
}

function riskCategoryLabel(cat: string): string {
  const map: Record<string, string> = {
    biometric: "Biometric identification and categorisation",
    critical_infrastructure: "Critical infrastructure management",
    education: "Education and vocational training",
    employment: "Employment, workers management and access to self-employment",
    essential_services: "Access to essential private services and public services",
    law_enforcement: "Law enforcement",
    migration: "Migration, asylum and border control",
    justice: "Administration of justice and democratic processes",
    clinical_decision: "Clinical decision support (Healthcare)",
    other_high_risk: "Other high-risk use case",
  };
  return map[cat] ?? cat;
}

function statusLabel(status: string): string {
  const map: Record<string, string> = {
    draft: "Draft",
    in_review: "In Review",
    completed: "Completed",
  };
  return map[status] ?? status;
}

// ─── Layout helpers ───────────────────────────────────────────────────────────
function drawPageHeader(doc: PDFKit.PDFDocument, title: string, subtitle: string) {
  doc.rect(0, 0, doc.page.width, 72).fill(NAVY);
  doc.fillColor(WHITE).fontSize(16).font("Helvetica-Bold").text(title, 40, 20, { lineBreak: false });
  doc.fillColor(CORAL).fontSize(9).font("Helvetica").text(subtitle, 40, 44, { lineBreak: false });
  doc.rect(0, 72, doc.page.width, 3).fill(CORAL);
  doc.moveDown(0);
}

function sectionHeading(doc: PDFKit.PDFDocument, text: string) {
  const y = doc.y + 10;
  doc.rect(40, y, doc.page.width - 80, 22).fill(LIGHT_BG);
  doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold").text(text, 48, y + 6);
  doc.y = y + 28;
}

function labelValue(doc: PDFKit.PDFDocument, label: string, value: string | null | undefined, colour?: string) {
  const x = 48;
  const labelW = 160;
  const valueX = x + labelW;
  const valueW = doc.page.width - 80 - labelW;
  const y = doc.y;

  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica").text(label, x, y, { width: labelW, lineBreak: false });
  doc.fillColor(colour ?? TEXT_DARK).fontSize(8).font("Helvetica").text(value || "Not provided", valueX, y, { width: valueW });
  doc.moveDown(0.3);
}

function paragraph(doc: PDFKit.PDFDocument, text: string | null | undefined) {
  if (!text) {
    doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica-Oblique").text("Not provided", 48, doc.y, { width: doc.page.width - 96 });
  } else {
    doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica").text(text, 48, doc.y, { width: doc.page.width - 96 });
  }
  doc.moveDown(0.4);
}

function impactRow(doc: PDFKit.PDFDocument, right: string, level: string | null) {
  const x = 48;
  const y = doc.y;
  const labelW = 220;
  const badgeX = x + labelW + 8;

  doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica").text(right, x, y, { width: labelW, lineBreak: false });
  const label = impactLabel(level);
  const colour = impactColour(level);
  doc.fillColor(colour).fontSize(8).font("Helvetica-Bold").text(label, badgeX, y, { lineBreak: false });
  doc.moveDown(0.35);
}

const TRAC_LOGO_PATH = "/home/ubuntu/webdev-static-assets/TRAC_Horizontal_Dark.png";

function drawFooter(doc: PDFKit.PDFDocument, pageNum: number) {
  const origBottom = doc.page.margins.bottom;
  doc.page.margins.bottom = 0;
  const fY = doc.page.height - 32;
  // Navy footer bar
  doc.rect(0, fY, doc.page.width, 32).fill(NAVY);
  // TRAC logo on left
  try {
    if (fs.existsSync(TRAC_LOGO_PATH)) {
      doc.image(TRAC_LOGO_PATH, 40, fY + 6, { height: 18 });
    } else {
      doc.fillColor(CORAL).fontSize(7).font("Helvetica-Bold")
        .text("The Responsible AI Center", 40, fY + 11, { lineBreak: false });
    }
  } catch { /* skip */ }
  // Centre: report title + page
  doc.fillColor(WHITE).fontSize(6.5).font("Helvetica")
    .text(
      `HOCS — Fundamental Rights Impact Assessment  |  EU AI Act Article 27  |  Page ${pageNum}`,
      0, fY + 11,
      { width: doc.page.width, align: "center", lineBreak: false }
    );
  // Right: CONFIDENTIAL
  doc.fillColor(CORAL).fontSize(6.5).font("Helvetica-Bold")
    .text("CONFIDENTIAL", doc.page.width - 120, fY + 11, { width: 80, align: "right", lineBreak: false });
  doc.page.margins.bottom = origBottom;
}

// ─── Table of Contents page ─────────────────────────────────────────────────────────────
const TOC_SECTIONS = [
  { num: "1", title: "AI System Overview" },
  { num: "2", title: "Affected Persons and Groups" },
  { num: "3", title: "Fundamental Rights Impact Assessment" },
  { num: "4", title: "Human Oversight Measures" },
  { num: "5", title: "Mitigation Measures and Residual Risk" },
  { num: "6", title: "Review and Approval" },
];

function drawTocPage(
  doc: PDFKit.PDFDocument,
  fria: FriaAssessment,
  sectionPages: number[]
) {
  const W = doc.page.width;
  const H = doc.page.height;

  // Top band
  doc.rect(0, 0, W, 72).fill(NAVY);
  doc.rect(0, 72, W, 3).fill(CORAL);
  doc.fillColor(WHITE).fontSize(22).font("Helvetica-Bold").text("HOCS", 48, 20, { lineBreak: false });
  doc.fillColor(CORAL).fontSize(9).font("Helvetica").text("FUNDAMENTAL RIGHTS IMPACT ASSESSMENT", 48, 46, { lineBreak: false });

  // Document info block
  const infoY = 90;
  doc.fillColor(NAVY).fontSize(13).font("Helvetica-Bold").text("Table of Contents", 48, infoY);
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica").text(`${fria.systemName ?? "Unnamed System"}  |  ${fria.status === "completed" ? "Approved & Completed" : fria.status === "in_review" ? "Under Review" : "Draft"}`, 48, infoY + 20);

  doc.rect(48, infoY + 34, W - 96, 1).fill("#E5E7EB");

  // ToC entries
  let rowY = infoY + 48;
  const rowH = 32;

  TOC_SECTIONS.forEach((section, i) => {
    const pageNum = sectionPages[i] ?? "—";
    if (i % 2 === 0) {
      doc.rect(48, rowY - 4, W - 96, rowH).fill(LIGHT_BG);
    }
    // Section number badge
    doc.rect(48, rowY, 24, 20).fill(NAVY);
    doc.fillColor(WHITE).fontSize(9).font("Helvetica-Bold").text(section.num, 48, rowY + 5, { width: 24, align: "center" });
    // Section title
    doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica-Bold").text(section.title, 80, rowY + 5, { width: W - 96 - 80 - 40, lineBreak: false });
    // Dot leaders
    const titleEnd = 80 + doc.widthOfString(section.title);
    const pageNumX = W - 48 - 20;
    let dotX = titleEnd + 8;
    doc.fillColor("#D1D5DB").fontSize(8).font("Helvetica");
    while (dotX < pageNumX - 8) {
      doc.text(".", dotX, rowY + 6, { lineBreak: false });
      dotX += 5;
    }
    // Page number
    doc.fillColor(CORAL).fontSize(9).font("Helvetica-Bold").text(String(pageNum), pageNumX, rowY + 5, { width: 20, align: "right" });
    rowY += rowH;
  });

  // Regulatory note box
  const noteY = rowY + 24;
  doc.rect(48, noteY, W - 96, 56).fill("#EFF6FF");
  doc.rect(48, noteY, 3, 56).fill(NAVY);
  doc.fillColor("#1E40AF").fontSize(8).font("Helvetica-Bold").text("Regulatory Context", 60, noteY + 8);
  doc.fillColor("#1E40AF").fontSize(7.5).font("Helvetica").text(
    "This Fundamental Rights Impact Assessment fulfils the obligation under EU AI Act Article 27 for deployers of high-risk AI systems listed in Annex III. It must be made available to national competent authorities on request and reviewed by your Data Protection Officer prior to deployment.",
    60, noteY + 22,
    { width: W - 96 - 20 }
  );

  // Footer
  doc.rect(0, H - 40, W, 1).fill("#E5E7EB");
  doc.fillColor(TEXT_MUTED).fontSize(7).font("Helvetica")
    .text(`HOCS — Fundamental Rights Impact Assessment  |  Generated ${formatDateNow()}  |  CONFIDENTIAL  |  Page 2`, 48, H - 30, { width: W - 96, align: "center" });
}

// ─── Cover page ─────────────────────────────────────────────────────────────
function drawCoverPage(doc: PDFKit.PDFDocument, fria: FriaAssessment) {
  const W = doc.page.width;
  const H = doc.page.height;
  const M = 48; // margin
  const CW = W - M * 2; // content width

  // ── HOCS Logo — top left ────────────────────────────────────────────────────
  if (logoExists()) {
    doc.image(HOCS_LOGO_PATH, M, 28, { height: 56 });
  } else {
    doc.fillColor(NAVY).fontSize(20).font("Helvetica-Bold").text("HOCS", M, 36, { lineBreak: false });
    doc.fillColor(TEAL).fontSize(7).font("Helvetica").text("AI LITERACY MINDSET ASSESSMENT", M, 58);
  }

  // ── Mid-page divider block — ~52% down ──────────────────────────────────────
  const dividerY = H * 0.50;

  // Coral rule
  doc.moveTo(M, dividerY).lineTo(W - M, dividerY)
     .strokeColor(CORAL).lineWidth(1).stroke();

  // Document type label (coral caps, letter-spaced)
  doc.fillColor(CORAL).fontSize(8).font("Helvetica-Bold")
     .text("FUNDAMENTAL RIGHTS IMPACT ASSESSMENT", M, dividerY + 10, { width: CW, characterSpacing: 1.5 });

  // EU AI Act sub-label
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
     .text("EU AI Act — Article 27  |  Deployer Obligation", M, dividerY + 26, { width: CW });

  // System name (main title)
  const sysName = fria.systemName || "Unnamed System";
  const sysNameFontSize = sysName.length > 50 ? 18 : sysName.length > 30 ? 22 : 26;
  doc.fillColor(NAVY).fontSize(sysNameFontSize).font("Helvetica-Bold")
     .text(sysName, M, dividerY + 44, { width: CW, lineGap: 4 });

  // Status badge (coloured pill)
  const statusColour = fria.status === "completed" ? TEAL : fria.status === "in_review" ? AMBER : TEXT_MUTED;
  const statusText = fria.status === "completed" ? "APPROVED & COMPLETED" : fria.status === "in_review" ? "UNDER REVIEW" : "DRAFT";
  const badgeY = dividerY + 44 + doc.heightOfString(sysName, { width: CW }) + 12;
  doc.rect(M, badgeY, 150, 20).fill(statusColour);
  doc.fillColor(WHITE).fontSize(8).font("Helvetica-Bold")
     .text(statusText, M, badgeY + 5, { width: 150, align: "center" });

  // Key metadata table — positioned below the status badge
  const tableTop = badgeY + 32;
  const col1 = M;
  const col2 = M + 172;
  const col3 = M + 332;
  const rowH = 36;

  // Row backgrounds
  doc.rect(col1, tableTop, W - 96, rowH).fill(LIGHT_BG);
  doc.rect(col1, tableTop + rowH, W - 96, rowH).fill(WHITE);
  doc.rect(col1, tableTop + rowH * 2, W - 96, rowH).fill(LIGHT_BG);

  // Row 1: Created / Updated
  doc.fillColor(TEXT_MUTED).fontSize(7).font("Helvetica").text("CREATED", col1 + 8, tableTop + 6);
  doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica-Bold").text(formatDate(fria.createdAt), col1 + 8, tableTop + 16);
  doc.fillColor(TEXT_MUTED).fontSize(7).font("Helvetica").text("LAST UPDATED", col2, tableTop + 6);
  doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica-Bold").text(formatDate(fria.updatedAt), col2, tableTop + 16);
  if (fria.status === "completed" && fria.approvedAt) {
    doc.fillColor(TEXT_MUTED).fontSize(7).font("Helvetica").text("APPROVED ON", col3, tableTop + 6);
    doc.fillColor(TEAL).fontSize(8).font("Helvetica-Bold").text(formatDate(fria.approvedAt), col3, tableTop + 16);
  }

  // Row 2: Reviewer / Approver
  doc.fillColor(TEXT_MUTED).fontSize(7).font("Helvetica").text("REVIEWED BY", col1 + 8, tableTop + rowH + 6);
  doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica-Bold").text(fria.reviewedBy || "Not assigned", col1 + 8, tableTop + rowH + 16);
  doc.fillColor(TEXT_MUTED).fontSize(7).font("Helvetica").text("APPROVED BY", col2, tableTop + rowH + 6);
  doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica-Bold").text(fria.approvedBy || "Not assigned", col2, tableTop + rowH + 16);
  doc.fillColor(TEXT_MUTED).fontSize(7).font("Helvetica").text("NEXT REVIEW", col3, tableTop + rowH + 6);
  doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica-Bold").text(fria.nextReviewDate ? formatDate(fria.nextReviewDate) : "Not scheduled", col3, tableTop + rowH + 16);

  // Row 3: Risk category
  doc.fillColor(TEXT_MUTED).fontSize(7).font("Helvetica").text("EU AI ACT RISK CATEGORY", col1 + 8, tableTop + rowH * 2 + 6);
  doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica-Bold").text(riskCategoryLabel(fria.riskCategory), col1 + 8, tableTop + rowH * 2 + 16, { width: W - 96 - 16 });

  // HOCS Oversight Score box (if present)
  if (fria.hocsOversightScore !== null && fria.hocsOversightScore !== undefined) {
    const scoreBoxY = tableTop + rowH * 3 + 20;
    doc.rect(col1, scoreBoxY, W - 96, 60).fill("#F0FDF4");
    doc.rect(col1, scoreBoxY, 4, 60).fill(TEAL);
    doc.fillColor(TEAL).fontSize(9).font("Helvetica-Bold").text("HOCS Human Oversight Evidence Score", col1 + 16, scoreBoxY + 8);
    doc.fillColor(TEXT_DARK).fontSize(28).font("Helvetica-Bold").text(`${fria.hocsOversightScore}`, W - 96, scoreBoxY + 12, { lineBreak: false });
    doc.fillColor(TEXT_MUTED).fontSize(7).font("Helvetica").text("/100", W - 68, scoreBoxY + 22, { lineBreak: false });
    doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica").text(
      "Composite score derived from HOCS's Conscious Ownership and Critical Engagement dimensions. Provides structured, scored evidence that human oversight of this AI system is operationally embedded — required for EU AI Act Article 27 compliance.",
      col1 + 16, scoreBoxY + 26,
      { width: W - 96 - 80 }
    );
  }

  // Regulatory frameworks strip
  const frameworkY = H - 120;
  doc.rect(0, frameworkY, W, 1).fill("#E5E7EB");
  doc.fillColor(TEXT_MUTED).fontSize(7).font("Helvetica").text("REGULATORY ALIGNMENT", 48, frameworkY + 10);
  const frameworks = ["EU AI Act Art. 27", "ISO/IEC 42001:2023", "GDPR Art. 35", "EU Charter of Fundamental Rights"];
  let fx = 48;
  frameworks.forEach((f) => {
    const fw = doc.widthOfString(f) + 16;
    doc.rect(fx, frameworkY + 22, fw, 16).fill(LIGHT_BG);
    doc.rect(fx, frameworkY + 22, 2, 16).fill(CORAL);
    doc.fillColor(TEXT_DARK).fontSize(7).font("Helvetica-Bold").text(f, fx + 6, frameworkY + 27);
    fx += fw + 8;
  });

  // Bottom metadata block (TRAC template style)
  const metaY = H - 110;
  doc.moveTo(M, metaY).lineTo(W - M, metaY)
     .strokeColor("#E5E7EB").lineWidth(0.5).stroke();
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
     .text(`Prepared by The Responsible AI Center for ${fria.systemName || "your organisation"}`, M, metaY + 10)
     .text(`Date: ${formatDateNow()}`, M, metaY + 24)
     .text("Powered by HOCS — Human Oversight Capacity System", M, metaY + 38);
  doc.fillColor(CORAL).fontSize(8).font("Helvetica-Bold")
     .text("C O N F I D E N T I A L", M, metaY + 54, { characterSpacing: 1.5 });
}

// ─── Main export ──────────────────────────────────────────────────────────────
export async function generateFriaPdf(fria: FriaAssessment): Promise<Buffer> {
  const statusLabel_ = statusLabel(fria.status);
  // Build a rich keyword string for DocuSign / Adobe Acrobat Document Properties.
  // PDFKit's DocumentInfo only supports the standard PDF fields (Title, Author, Subject,
  // Keywords, Creator, Producer, CreationDate, ModDate). Custom metadata is embedded
  // as a structured string in the Keywords field and in the Subject field so it is
  // visible in Adobe Acrobat > File > Properties > Description and in DocuSign.
  const signatureStatus = fria.status === "completed"
    ? "Approved — ready for digital signature"
    : "Draft — not yet approved";
  const metaKeywords = [
    "EU AI Act",
    "Article 27",
    "FRIA",
    "Fundamental Rights Impact Assessment",
    fria.riskCategory ?? "high-risk AI",
    `System: ${fria.systemName}`,
    `Reviewed by: ${fria.reviewedBy ?? "Pending"}`,
    `Approved by: ${fria.approvedBy ?? "Pending"}`,
    `Status: ${statusLabel_}`,
    `Signature status: ${signatureStatus}`,
    `Generated: ${new Date().toISOString()}`,
  ].join("; ");

  const doc = new PDFDocument({
    margin: 40,
    size: "A4",
    bufferPages: true,
    info: {
      Title: `Fundamental Rights Impact Assessment — ${fria.systemName}`,
      Author: fria.reviewedBy ?? "HOCS Platform",
      Subject: `EU AI Act Article 27 FRIA — ${fria.systemName} — ${statusLabel_}`,
      Keywords: metaKeywords,
      Creator: "HOCS — Human Oversight Capacity System Platform",
      Producer: "HOCS FRIA Generator v1.0",
    },
  });
  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));

  // ── Page 1: Cover Page ────────────────────────────────────────────────────────────
  drawCoverPage(doc, fria);

  // ── Page 2: Table of Contents (placeholder — filled in after all pages rendered) ──
  doc.addPage();
  const tocPageIndex = doc.bufferedPageRange().start + doc.bufferedPageRange().count - 1;

  // ── Page 3+: Main content ─────────────────────────────────────────────────────────
  doc.addPage();

  // Track which page each section starts on (1-indexed for display)
  const sectionPages: number[] = [];
  function markSection() {
    const range = doc.bufferedPageRange();
    sectionPages.push(range.start + range.count); // current page (1-indexed display = index + 1)
  }

  // Page header for subsequent pages
  drawPageHeader(
    doc,
    "Fundamental Rights Impact Assessment",
    `EU AI Act Article 27  |  ${fria.systemName}`
  );

  doc.y = 90;

  // Regulatory context note
  doc.rect(40, doc.y, doc.page.width - 80, 44).fill("#EFF6FF");
  const noteY = doc.y + 6;
  doc.fillColor("#1E40AF").fontSize(7.5).font("Helvetica-Bold").text("EU AI Act — Article 27 Obligation", 48, noteY);
  doc.fillColor("#1E40AF").fontSize(7.5).font("Helvetica").text(
    "Organisations deploying high-risk AI systems listed in Annex III must conduct a FRIA prior to deployment and make it available to national competent authorities on request. This document was generated by HOCS and must be reviewed and approved by your Data Protection Officer and legal counsel before submission.",
    48, noteY + 12,
    { width: doc.page.width - 96 }
  );
  doc.y = doc.y + 50;
  doc.moveDown(0.5);

  // ── Section 1: System Overview ────────────────────────────────────────────
  markSection();
  sectionHeading(doc, "1. AI System Overview");
  labelValue(doc, "System Name", fria.systemName);
  labelValue(doc, "EU AI Act Risk Category", riskCategoryLabel(fria.riskCategory));
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica").text("System Description", 48, doc.y);
  doc.moveDown(0.2);
  paragraph(doc, fria.systemDescription);
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica").text("Deployment Context", 48, doc.y);
  doc.moveDown(0.2);
  paragraph(doc, fria.deploymentContext);

  // ── Section 2: Affected Persons ─────────────────────────────────────────────
  sectionHeading(doc, "2. Affected Persons and Groups");
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica").text("Affected Groups", 48, doc.y);
  doc.moveDown(0.2);
  paragraph(doc, fria.affectedGroups);
  labelValue(doc, "Geographic Scope", fria.geographicScope);
  labelValue(doc, "Estimated Affected Persons", fria.estimatedAffectedPersons);

  // ── Section 3: Rights Impact Assessment ────────────────────────────────────
  markSection();
  sectionHeading(doc, "3. Fundamental Rights Impact Assessment");

  const rights = [
    { label: "Right to Privacy and Data Protection (Art. 7 & 8 EU Charter)", level: fria.impactOnPrivacy },
    { label: "Right to Non-Discrimination (Art. 21 EU Charter)", level: fria.impactOnNonDiscrimination },
    { label: "Right to Human Dignity (Art. 1 EU Charter)", level: fria.impactOnHumanDignity },
    { label: "Freedom of Expression and Information (Art. 11 EU Charter)", level: fria.impactOnFreedomOfExpression },
    { label: "Right to Access Essential Services (Art. 34–36 EU Charter)", level: fria.impactOnAccessToServices },
  ];

  // Header row
  const tableY = doc.y;
  doc.rect(40, tableY, doc.page.width - 80, 16).fill(NAVY);
  doc.fillColor(WHITE).fontSize(7.5).font("Helvetica-Bold")
    .text("Fundamental Right", 48, tableY + 4, { width: 220, lineBreak: false });
  doc.fillColor(WHITE).fontSize(7.5).font("Helvetica-Bold")
    .text("Impact Level", 48 + 228, tableY + 4, { lineBreak: false });
  doc.y = tableY + 20;

  rights.forEach((r, i) => {
    if (i % 2 === 0) {
      doc.rect(40, doc.y - 2, doc.page.width - 80, 16).fill("#F9FAFB");
    }
    impactRow(doc, r.label, r.level);
  });

  doc.moveDown(0.4);
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica").text("Impact Narrative", 48, doc.y);
  doc.moveDown(0.2);
  paragraph(doc, fria.impactNarrative);

   // ── Section 4: Human Oversight ──────────────────────────────────────────
  markSection();
  sectionHeading(doc, "4. Human Oversight Measures");
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica").text("Oversight Measures", 48, doc.y);
  doc.moveDown(0.2);
  paragraph(doc, fria.humanOversightMeasures);
  labelValue(doc, "Oversight Responsible Role", fria.oversightResponsibleRole);

  if (fria.hocsOversightScore !== null && fria.hocsOversightScore !== undefined) {
    doc.moveDown(0.3);
    doc.rect(40, doc.y, doc.page.width - 80, 36).fill("#F0FDF4");
    const hocsY = doc.y + 6;
    doc.fillColor(TEAL).fontSize(8).font("Helvetica-Bold").text("HOCS Oversight Evidence Score", 48, hocsY);
    doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica").text(
      `Composite score derived from HOCS's Conscious Ownership and Critical Engagement dimensions: ${fria.hocsOversightScore}/100. This structured, practitioner-assessed score provides evidence that human oversight of the AI system is operationally embedded, not merely stated in policy.`,
      48, hocsY + 12,
      { width: doc.page.width - 96 }
    );
    doc.y = doc.y + 42;
  }

  // ── Section 5: Mitigation and Residual Risk ─────────────────────────────────
  markSection();
  sectionHeading(doc, "5. Mitigation Measures and Residual Risk");
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica").text("Mitigation Measures", 48, doc.y);
  doc.moveDown(0.2);
  paragraph(doc, fria.mitigationMeasures);

  if (fria.residualRiskLevel) {
    const rColour = riskColour(fria.residualRiskLevel);
    labelValue(doc, "Residual Risk Level", fria.residualRiskLevel.toUpperCase(), rColour);
  } else {
    labelValue(doc, "Residual Risk Level", "Not assessed");
  }

  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica").text("Residual Risk Justification", 48, doc.y);
  doc.moveDown(0.2);
  paragraph(doc, fria.residualRiskJustification);

  // ── Section 6: Review and Approval ───────────────────────────────────────
  markSection();
  sectionHeading(doc, "6. Review and Approval");
  labelValue(doc, "Reviewed By", fria.reviewedBy);
  labelValue(doc, "Approved By", fria.approvedBy);
  labelValue(doc, "Next Review Date", fria.nextReviewDate ? formatDate(fria.nextReviewDate) : "Not scheduled");
  labelValue(doc, "Assessment Status", statusLabel(fria.status));

  // Signature block
  doc.moveDown(1);
  const sigY = doc.y;
  doc.rect(40, sigY, (doc.page.width - 96) / 2 - 8, 40).stroke("#D1D5DB");
  doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica").text("Reviewed by (signature)", 48, sigY + 4);
  doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica").text(fria.reviewedBy || "________________________", 48, sigY + 16);
  doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica").text("Date: ________________________", 48, sigY + 28);

  const sig2X = 40 + (doc.page.width - 96) / 2 + 8;
  doc.rect(sig2X, sigY, (doc.page.width - 96) / 2 - 8, 40).stroke("#D1D5DB");
  doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica").text("Approved by (signature)", sig2X + 8, sigY + 4);
  doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica").text(fria.approvedBy || "________________________", sig2X + 8, sigY + 16);
  doc.fillColor(TEXT_MUTED).fontSize(7.5).font("Helvetica").text("Date: ________________________", sig2X + 8, sigY + 28);

  doc.y = sigY + 48;
  doc.moveDown(1);

  // Disclaimer
  doc.rect(40, doc.y, doc.page.width - 80, 32).fill("#FEF9C3");
  const discY = doc.y + 6;
  doc.fillColor("#854D0E").fontSize(7).font("Helvetica-Bold").text("Important Notice", 48, discY);
  doc.fillColor("#854D0E").fontSize(7).font("Helvetica").text(
    "This FRIA was generated using the HOCS platform and does not constitute legal advice. It must be reviewed and signed off by your Data Protection Officer and legal counsel before submission to a national competent authority. HOCS is a governance readiness tool, not a legal compliance service.",
    48, discY + 10,
    { width: doc.page.width - 96 }
  );

  // ── Footers on all pages + fill in ToC ───────────────────────────────────────────────
  const range = doc.bufferedPageRange();

  // Fill in the ToC page now that we know all section page numbers
  doc.switchToPage(tocPageIndex);
  drawTocPage(doc, fria, sectionPages);

  // Add footers to all pages (skip cover page 0 and toc page which have custom footers)
  for (let i = range.start; i < range.start + range.count; i++) {
    if (i === range.start) continue; // cover page has its own footer
    if (i === tocPageIndex) continue; // ToC page has its own footer
    doc.switchToPage(i);
    drawFooter(doc, i + 1);
  }

  // Finalise — must call end() AFTER all switchToPage operations
  return new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.end();
  });
}
