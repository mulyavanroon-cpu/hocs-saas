/**
 * Generates a dummy HOCS Board Report PDF for design preview.
 * Run with: npx tsx scripts/gen-dummy-report.ts
 *
 * Note: PDFKit emits data asynchronously, so we wrap in a Promise.
 */
import PDFDocument from "pdfkit";
import { writeFileSync, existsSync } from "fs";

// ─── Brand colours (matching pdfGenerator.ts) ─────────────────────────────────
const NAVY       = "#0F2B3C";
const CORAL      = "#E8734A";
const TEAL       = "#1A7A6D";
const AMBER      = "#D97706";
const WHITE      = "#FFFFFF";
const LIGHT_BG   = "#F8FAFC";
const TEXT_DARK  = "#1E293B";
const TEXT_MUTED = "#64748B";

const HOCS_LOGO  = "/logos/hocs_wordmark_transparent_light.svg";

function formatDate(d: Date | null | undefined): string {
  if (!d) return "N/A";
  return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

function maturityColour(level: string): string {
  const map: Record<string, string> = {
    "Emerging": CORAL, "Developing": AMBER, "Advancing": TEAL,
    "Leading": "#16A34A", "Transforming": "#7C3AED",
  };
  return map[level] ?? TEXT_MUTED;
}

function sectionHeading(doc: PDFKit.PDFDocument, title: string) {
  const y = doc.y;
  doc.rect(40, y, doc.page.width - 80, 22).fill(NAVY);
  doc.fillColor(WHITE).fontSize(9).font("Helvetica-Bold")
     .text(title, 48, y + 6, { width: doc.page.width - 96 });
  doc.y = y + 30;
}

function drawPageHeader(doc: PDFKit.PDFDocument, left: string, right: string) {
  const W = doc.page.width;
  doc.rect(0, 0, W, 36).fill(LIGHT_BG);
  doc.moveTo(0, 36).lineTo(W, 36).strokeColor("#E2E8F0").lineWidth(1).stroke();
  doc.fillColor(NAVY).fontSize(8).font("Helvetica-Bold").text(left, 40, 13, { lineBreak: false });
  doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica").text(right, 0, 13, { align: "right", width: W - 40 });
}

async function generatePdf(): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 40, bufferPages: true });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Track page numbers for footer (skip cover page = page index 0)
    let currentPageIndex = 0;
    doc.on("pageAdded", () => {
      currentPageIndex++;
    });

    const W = doc.page.width;
    const H = doc.page.height;
    const M = 48;
    const CW = W - M * 2;

    // ── Cover page ─────────────────────────────────────────────────────────────
    // HOCS logo — top left
    if (existsSync(HOCS_LOGO)) {
      doc.image(HOCS_LOGO, M, 24, { height: 72 });
    } else {
      doc.fillColor(NAVY).fontSize(20).font("Helvetica-Bold").text("HOCS", M, 36, { lineBreak: false });
      doc.fillColor(TEAL).fontSize(7).font("Helvetica").text("AI LITERACY MINDSET ASSESSMENT", M, 58);
    }

    // Mid-page divider
    const divY = H * 0.50;
    doc.moveTo(M, divY).lineTo(W - M, divY).strokeColor(CORAL).lineWidth(1).stroke();

    // Document type label
    doc.fillColor(CORAL).fontSize(8).font("Helvetica-Bold")
       .text("AI GOVERNANCE BOARD REPORT", M, divY + 10, { width: CW, characterSpacing: 1.5 });
    doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
       .text("Quarterly AI Literacy & Compliance Review", M, divY + 26, { width: CW });

    // Main title
    doc.fillColor(NAVY).fontSize(26).font("Helvetica-Bold")
       .text("Acme Financial Services plc", M, divY + 44, { width: CW, lineGap: 4 });

    // Subtitle
    doc.fillColor(TEXT_MUTED).fontSize(11).font("Helvetica")
       .text("Assessment: Q1 2026 AI Literacy Assessment  ·  Respondents: 47", M, divY + 82, { width: CW });

    // Bottom metadata block
    const metaY = H - 110;
    doc.moveTo(M, metaY).lineTo(W - M, metaY).strokeColor("#E5E7EB").lineWidth(0.5).stroke();
    doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica")
       .text("Prepared by The Responsible AI Center for Acme Financial Services plc", M, metaY + 10)
       .text("Date: 7 March 2026", M, metaY + 24)
       .text("Powered by HOCS — Human Oversight Capacity System", M, metaY + 38);
    doc.fillColor(CORAL).fontSize(8).font("Helvetica-Bold")
       .text("C O N F I D E N T I A L", M, metaY + 54, { characterSpacing: 1.5 });

    // ── Page 2: Overall score ──────────────────────────────────────────────────
    doc.addPage();
    drawPageHeader(doc, "HOCS Board Report", "Acme Financial Services plc — Q1 2026");
    doc.y = 60;

    const boxY = doc.y;
    doc.rect(120, boxY, W - 240, 80).fill(LIGHT_BG);
    doc.fillColor(TEXT_MUTED).fontSize(9).font("Helvetica").text("OVERALL READINESS SCORE", 0, boxY + 10, { align: "center" });
    doc.fillColor(maturityColour("Developing")).fontSize(36).font("Helvetica-Bold").text("182", 0, boxY + 22, { align: "center" });
    doc.fillColor(TEXT_MUTED).fontSize(9).font("Helvetica").text("Maturity Level: Developing  (scale 50–250)", 0, boxY + 62, { align: "center" });
    doc.moveDown(4);

    // ── Dimension scores ───────────────────────────────────────────────────────
    sectionHeading(doc, "Dimension Readiness Summary");
    doc.moveDown(0.4);

    const dims = [
      { name: "Conscious Ownership",  score: 38, maxScore: 50, percentage: 76, level: "Developing" },
      { name: "Critical Engagement",  score: 42, maxScore: 50, percentage: 84, level: "Advancing"  },
      { name: "Psychological Safety", score: 35, maxScore: 50, percentage: 70, level: "Developing" },
      { name: "Growth Orientation",   score: 34, maxScore: 50, percentage: 68, level: "Developing" },
      { name: "Adaptive Flexibility", score: 33, maxScore: 50, percentage: 66, level: "Emerging"   },
    ];

    dims.forEach((d, i) => {
      const rowY = doc.y;
      if (i % 2 === 0) doc.rect(40, rowY - 4, W - 80, 28).fill(LIGHT_BG);
      // Bar ends at x=440, label sits at x=450 with 90pt width
      const BAR_START = 270;
      const BAR_END   = 440;
      const BAR_MAX_W = BAR_END - BAR_START;
      const barW = BAR_MAX_W * (d.percentage / 100);
      doc.fillColor(TEXT_DARK).fontSize(9).font("Helvetica-Bold").text(d.name, 48, rowY, { width: 160, lineBreak: false });
      doc.fillColor(TEXT_MUTED).fontSize(8).font("Helvetica").text(`${d.score}/${d.maxScore}`, 212, rowY, { width: 50, lineBreak: false });
      doc.rect(BAR_START, rowY + 2, BAR_MAX_W, 8).fill("#E2E8F0");
      doc.rect(BAR_START, rowY + 2, barW, 8).fill(maturityColour(d.level));
      doc.fillColor(maturityColour(d.level)).fontSize(8).font("Helvetica-Bold").text(d.level, 450, rowY, { width: 90, align: "right", lineBreak: false });
      doc.moveDown(1.2);
    });

    doc.moveDown(1);

    // ── Strengths ──────────────────────────────────────────────────────────────
    sectionHeading(doc, "Key Strengths");
    doc.moveDown(0.4);
    const strengths = [
      "Strong critical engagement with AI outputs — staff regularly question and verify AI-generated content.",
      "High conscious ownership scores indicate clear accountability structures for AI decisions.",
      "Psychological safety scores above sector benchmark, supporting open dialogue about AI risks.",
    ];
    strengths.forEach((s) => {
      doc.rect(40, doc.y - 2, 4, 14).fill(TEAL);
      doc.fillColor(TEXT_DARK).fontSize(8.5).font("Helvetica").text(s, 52, doc.y - 2, { width: W - 92 });
      doc.moveDown(0.8);
    });

    doc.moveDown(0.5);

    // ── Risks ─────────────────────────────────────────────────────────────────
    sectionHeading(doc, "Key Risks");
    doc.moveDown(0.4);
    const risks = [
      "Adaptive flexibility scores indicate limited capacity to respond to rapid AI regulatory changes.",
      "Growth orientation variance across departments suggests uneven AI literacy investment.",
      "Emerging-level scores in two dimensions create compliance exposure under EU AI Act Article 4.",
    ];
    risks.forEach((r) => {
      doc.rect(40, doc.y - 2, 4, 14).fill(CORAL);
      doc.fillColor(TEXT_DARK).fontSize(8.5).font("Helvetica").text(r, 52, doc.y - 2, { width: W - 92 });
      doc.moveDown(0.8);
    });

    // ── Page 3: Recommendations ────────────────────────────────────────────────
    doc.addPage();
    drawPageHeader(doc, "HOCS Board Report", "Acme Financial Services plc — Recommendations");
    doc.y = 60;

    sectionHeading(doc, "Strategic Recommendations");
    doc.moveDown(0.6);

    const recs = [
      {
        priority: "High",
        title: "Targeted AI literacy upskilling for operational teams",
        description: "Deploy structured AI literacy modules for the 23% of respondents scoring below the Developing threshold on Adaptive Flexibility. Focus on practical AI risk identification and escalation protocols aligned with EU AI Act obligations.",
      },
      {
        priority: "High",
        title: "Establish an AI Governance Working Group",
        description: "Formalise cross-functional oversight of AI systems. Assign named AI Literacy Champions per department to sustain momentum between assessment cycles and provide a reporting channel to the board.",
      },
      {
        priority: "Medium",
        title: "Integrate AI literacy into onboarding and CPD",
        description: "Embed HOCS-aligned competency frameworks into HR onboarding and continuing professional development programmes to ensure baseline literacy is maintained as headcount grows.",
      },
      {
        priority: "Medium",
        title: "Conduct Fundamental Rights Impact Assessments for high-risk AI systems",
        description: "Three AI systems identified in scope for EU AI Act Article 27 obligations. Initiate FRIA processes using the HOCS platform to document human oversight evidence before the regulatory deadline.",
      },
    ];

    recs.forEach((rec) => {
      const prioColour = rec.priority === "High" ? CORAL : AMBER;
      const recY = doc.y;
      const cardH = 58;
      doc.rect(40, recY, W - 80, cardH).fill(LIGHT_BG);
      doc.rect(40, recY, 3, cardH).fill(prioColour);
      doc.rect(48, recY + 8, 36, 13).fill(prioColour);
      doc.fillColor(WHITE).fontSize(7).font("Helvetica-Bold")
         .text(rec.priority.toUpperCase(), 48, recY + 12, { width: 36, align: "center", lineBreak: false });
      doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold")
         .text(rec.title, 92, recY + 8, { width: W - 140, lineBreak: false });
      doc.fillColor(TEXT_DARK).fontSize(8).font("Helvetica")
         .text(rec.description, 92, recY + 24, { width: W - 140 });
      doc.y = recY + cardH + 8;
    });

    // ── Page 4: Compliance + Next Steps ──────────────────────────────────────────
    doc.addPage();
    drawPageHeader(doc, "HOCS Board Report", "Acme Financial Services plc — Compliance & Next Steps");
    doc.y = 60;

    // ── Compliance status
    sectionHeading(doc, "Regulatory Compliance Status");
    doc.moveDown(0.4);

    const compliance = [
      ["EU AI Act Article 4", "Partial — targeted upskilling required for two departments"],
      ["ISO/IEC 42001:2023",  "Gap analysis recommended — estimated 68% conformity readiness"],
      ["GDPR",                "Compliant — data governance controls in place"],
      ["DORA",                "In progress — AI risk register being established"],
    ];

    compliance.forEach(([key, val], i) => {
      const rowY2 = doc.y;
      if (i % 2 === 0) doc.rect(40, rowY2 - 4, W - 80, 22).fill(LIGHT_BG);
      doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold").text(key, 48, rowY2, { width: 160, lineBreak: false });
      doc.fillColor(TEXT_DARK).fontSize(8.5).font("Helvetica").text(val, 215, rowY2, { width: W - 255 });
      doc.moveDown(1.2);
    });

    doc.moveDown(0.5);

    // ── Next steps ─────────────────────────────────────────────────────────────
    sectionHeading(doc, "Agreed Next Steps");
    doc.moveDown(0.4);

    const steps = [
      "Schedule follow-up HOCS pulse survey in 90 days to track improvement trajectory.",
      "Present board report findings to Risk & Compliance Committee by 31 March 2026.",
      "Commission FRIA for Customer Credit Scoring AI system (highest risk priority).",
      "Enrol 12 identified staff in HOCS-recommended AI literacy development pathway.",
    ];

    steps.forEach((step, i) => {
      const stepY = doc.y;
      doc.circle(52, stepY + 6, 8).fill(TEAL);
      doc.fillColor(WHITE).fontSize(8).font("Helvetica-Bold")
         .text(String(i + 1), 44, stepY + 2, { width: 16, align: "center", lineBreak: false });
      doc.fillColor(TEXT_DARK).fontSize(8.5).font("Helvetica")
         .text(step, 68, stepY, { width: W - 108 });
      doc.y = stepY + 22;
    });

    // ── Draw footers on all non-cover pages ──────────────────────────────────
    const range = (doc as any).bufferedPageRange();
    const totalPages = range.count;
    for (let i = 1; i < totalPages; i++) { // skip page 0 (cover)
      doc.switchToPage(i);
      // Temporarily remove bottom margin to prevent auto-page-add when drawing near page bottom
      const origBottom = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;
      doc.rect(0, H - 28, W, 28).fill(NAVY);
      const footerText = `HOCS Board Report  \u2022  The Responsible AI Center  \u2022  info@theraicenter.org  \u2022  Page ${i + 1} of ${totalPages}`;
      doc.fillColor(WHITE).fontSize(7).font("Helvetica")
         .text(footerText, 40, H - 18, { lineBreak: false, width: W - 80, align: "center" });
      doc.page.margins.bottom = origBottom;
    }

    doc.end();
  });
}

const buf = await generatePdf();
const outPath = "/tmp/hocs-dummy-board-report.pdf";
writeFileSync(outPath, buf);
console.log(`PDF generated: ${outPath} (${buf.length} bytes)`);
