/**
 * pdfTheme.ts — Shared PDF design system for all HOCS platform documents.
 *
 * Based on the TRAC Document Template:
 *   - White background, clean sans-serif (Helvetica/Arial)
 *   - Navy primary (#0F2B3C), Coral accent (#E8734A), Teal tertiary (#1A7A6D)
 *   - Consistent cover page, running headers, and footers across all PDF types
 */
import type PDFDocument from "pdfkit";

// ─── Colour palette ───────────────────────────────────────────────────────────
export const PDF_COLORS = {
  navy:      "#0F2B3C",
  coral:     "#E8734A",
  teal:      "#1A7A6D",
  midGrey:   "#6B7280",
  lightGrey: "#D1D5DB",
  veryLight: "#F3F4F6",
  white:     "#FFFFFF",
  nearBlack: "#111827",
} as const;

// ─── Typography scale ─────────────────────────────────────────────────────────
export const PDF_FONTS = {
  regular:  "Helvetica",
  bold:     "Helvetica-Bold",
  oblique:  "Helvetica-Oblique",
} as const;

// ─── Page geometry ────────────────────────────────────────────────────────────
export const PDF_MARGIN = 50;          // left / right margin (points)
export const PDF_PAGE_WIDTH  = 595.28; // A4 width
export const PDF_PAGE_HEIGHT = 841.89; // A4 height
export const PDF_CONTENT_WIDTH = PDF_PAGE_WIDTH - PDF_MARGIN * 2;

// ─── Logo path ────────────────────────────────────────────────────────────────
// Use absolute path to avoid __dirname issues in ESM context
export const HOCS_LOGO_PATH = "/logos/hocs_wordmark_transparent_light.svg";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Draw the HOCS logo top-left on the current page. */
export function drawLogo(doc: InstanceType<typeof PDFDocument>, x = PDF_MARGIN, y = 30, height = 36): void {
  try {
    // Logo is 360×160 px → aspect ratio 2.25 : 1
    const w = height * (360 / 160);
    doc.image(HOCS_LOGO_PATH, x, y, { width: w, height });
  } catch {
    // Fallback text logo if image fails to load
    doc.font(PDF_FONTS.bold).fontSize(14).fillColor(PDF_COLORS.navy)
       .text("HOCS", x, y + 8);
    doc.font(PDF_FONTS.regular).fontSize(7).fillColor(PDF_COLORS.teal)
       .text("AI LITERACY MINDSET ASSESSMENT", x, y + 24);
  }
}

/**
 * Draw the standard cover page.
 * @param doc        PDFKit document (must be on a blank page)
 * @param docType    Short label shown in coral caps above the title (e.g. "FRIA REPORT")
 * @param title      Main document title (bold navy)
 * @param subtitle   Subtitle / description (grey)
 * @param orgName    Organisation name
 * @param date       Date string (e.g. "March 2026")
 * @param confidential  Whether to show the CONFIDENTIAL label
 */
export function drawCoverPage(
  doc: InstanceType<typeof PDFDocument>,
  opts: {
    docType: string;
    title: string;
    subtitle?: string;
    orgName: string;
    date: string;
    confidential?: boolean;
  }
): void {
  const { docType, title, subtitle, orgName, date, confidential = true } = opts;

  // Logo — top left
  drawLogo(doc, PDF_MARGIN, 36);

  // Mid-page divider block — positioned at ~55% down
  const dividerY = PDF_PAGE_HEIGHT * 0.52;

  // Coral rule
  doc.moveTo(PDF_MARGIN, dividerY)
     .lineTo(PDF_PAGE_WIDTH - PDF_MARGIN, dividerY)
     .strokeColor(PDF_COLORS.coral).lineWidth(1).stroke();

  // Document type label
  doc.font(PDF_FONTS.bold).fontSize(8)
     .fillColor(PDF_COLORS.coral)
     .text(docType.toUpperCase(), PDF_MARGIN, dividerY + 10, {
       characterSpacing: 2,
       width: PDF_CONTENT_WIDTH,
     });

  // Main title
  doc.font(PDF_FONTS.bold).fontSize(26)
     .fillColor(PDF_COLORS.navy)
     .text(title, PDF_MARGIN, dividerY + 28, {
       width: PDF_CONTENT_WIDTH,
       lineGap: 4,
     });

  // Subtitle
  if (subtitle) {
    doc.fontSize(26);
    const titleHeight = doc.heightOfString(title, { width: PDF_CONTENT_WIDTH });
    doc.font(PDF_FONTS.regular).fontSize(12)
       .fillColor(PDF_COLORS.midGrey)
       .text(subtitle, PDF_MARGIN, dividerY + 28 + titleHeight + 8, {
         width: PDF_CONTENT_WIDTH,
       });
  }

  // Bottom-left metadata block
  const metaY = PDF_PAGE_HEIGHT - 130;
  doc.font(PDF_FONTS.regular).fontSize(9)
     .fillColor(PDF_COLORS.midGrey)
     .text(`Prepared by The Responsible AI Center for ${orgName}`, PDF_MARGIN, metaY)
     .text(`Date: ${date}`, PDF_MARGIN, metaY + 14)
     .text("Powered by HOCS — Human Oversight Capacity System", PDF_MARGIN, metaY + 28);

  if (confidential) {
    doc.font(PDF_FONTS.bold).fontSize(8)
       .fillColor(PDF_COLORS.coral)
       .text("C O N F I D E N T I A L", PDF_MARGIN, metaY + 46, {
         characterSpacing: 1.5,
       });
  }
}

/**
 * Draw the running page header (body pages only, not cover).
 * @param doc       PDFKit document
 * @param orgName   Organisation name (left side)
 * @param docTitle  Document title (right side)
 */
export function drawPageHeader(
  doc: InstanceType<typeof PDFDocument>,
  orgName: string,
  docTitle: string
): void {
  const y = 22;
  doc.font(PDF_FONTS.regular).fontSize(8).fillColor(PDF_COLORS.midGrey);
  doc.text(orgName, PDF_MARGIN, y, { continued: true, width: PDF_CONTENT_WIDTH / 2 });
  doc.text(docTitle, PDF_MARGIN + PDF_CONTENT_WIDTH / 2, y, {
    width: PDF_CONTENT_WIDTH / 2,
    align: "right",
  });
  // Thin rule below header
  doc.moveTo(PDF_MARGIN, y + 12)
     .lineTo(PDF_PAGE_WIDTH - PDF_MARGIN, y + 12)
     .strokeColor(PDF_COLORS.lightGrey).lineWidth(0.5).stroke();
}

/**
 * Draw the page footer with "Confidential · Page N" pattern.
 * @param doc        PDFKit document
 * @param pageNum    Current page number (1-based)
 * @param totalPages Total page count (pass 0 to omit)
 */
export function drawPageFooter(
  doc: InstanceType<typeof PDFDocument>,
  pageNum: number,
  totalPages = 0
): void {
  const y = PDF_PAGE_HEIGHT - 30;
  // Thin rule above footer
  doc.moveTo(PDF_MARGIN, y - 6)
     .lineTo(PDF_PAGE_WIDTH - PDF_MARGIN, y - 6)
     .strokeColor(PDF_COLORS.lightGrey).lineWidth(0.5).stroke();

  doc.font(PDF_FONTS.regular).fontSize(8).fillColor(PDF_COLORS.midGrey);
  doc.text("Confidential", PDF_MARGIN, y, { continued: true });
  const pageLabel = totalPages > 0
    ? `Page ${pageNum} of ${totalPages}`
    : `Page ${pageNum}`;
  doc.text(pageLabel, PDF_MARGIN, y, {
    width: PDF_CONTENT_WIDTH,
    align: "right",
  });
}

/**
 * Draw an H1 section heading (large bold navy).
 * Returns the Y position after the heading.
 */
export function drawH1(
  doc: InstanceType<typeof PDFDocument>,
  text: string,
  y?: number
): number {
  if (y !== undefined) doc.y = y;
  doc.font(PDF_FONTS.bold).fontSize(18).fillColor(PDF_COLORS.navy)
     .text(text, PDF_MARGIN, doc.y, { width: PDF_CONTENT_WIDTH });
  doc.moveDown(0.4);
  return doc.y;
}

/**
 * Draw an H2 sub-section heading (medium bold navy).
 */
export function drawH2(
  doc: InstanceType<typeof PDFDocument>,
  text: string
): number {
  doc.moveDown(0.5);
  doc.font(PDF_FONTS.bold).fontSize(13).fillColor(PDF_COLORS.navy)
     .text(text, PDF_MARGIN, doc.y, { width: PDF_CONTENT_WIDTH });
  doc.moveDown(0.3);
  return doc.y;
}

/**
 * Draw an H3 third-level heading (bold teal).
 */
export function drawH3(
  doc: InstanceType<typeof PDFDocument>,
  text: string
): number {
  doc.moveDown(0.4);
  doc.font(PDF_FONTS.bold).fontSize(11).fillColor(PDF_COLORS.teal)
     .text(text, PDF_MARGIN, doc.y, { width: PDF_CONTENT_WIDTH });
  doc.moveDown(0.2);
  return doc.y;
}

/**
 * Draw standard body text (10pt near-black).
 */
export function drawBody(
  doc: InstanceType<typeof PDFDocument>,
  text: string,
  opts: { indent?: number; lineGap?: number } = {}
): number {
  const x = PDF_MARGIN + (opts.indent ?? 0);
  const w = PDF_CONTENT_WIDTH - (opts.indent ?? 0);
  doc.font(PDF_FONTS.regular).fontSize(10).fillColor(PDF_COLORS.nearBlack)
     .text(text, x, doc.y, { width: w, lineGap: opts.lineGap ?? 2 });
  doc.moveDown(0.3);
  return doc.y;
}

/**
 * Draw a bullet list item.
 */
export function drawBullet(
  doc: InstanceType<typeof PDFDocument>,
  text: string
): void {
  const indent = 18;
  const bulletX = PDF_MARGIN + 6;
  const textX = PDF_MARGIN + indent;
  const y = doc.y;
  doc.font(PDF_FONTS.regular).fontSize(10).fillColor(PDF_COLORS.nearBlack)
     .text("•", bulletX, y, { width: 10, lineBreak: false });
  doc.text(text, textX, y, { width: PDF_CONTENT_WIDTH - indent, lineGap: 2 });
  doc.moveDown(0.2);
}

/**
 * Draw a "KEY INSIGHT" callout box with coral border.
 */
export function drawCallout(
  doc: InstanceType<typeof PDFDocument>,
  label: string,
  body: string
): void {
  doc.moveDown(0.5);
  const startY = doc.y;
  const labelHeight = 16;
  doc.fontSize(10);
  const bodyHeight = doc.heightOfString(body, { width: PDF_CONTENT_WIDTH - 24 });
  const boxHeight = labelHeight + bodyHeight + 20;

  // Box background + border
  doc.rect(PDF_MARGIN, startY, PDF_CONTENT_WIDTH, boxHeight)
     .fillAndStroke(PDF_COLORS.veryLight, PDF_COLORS.coral);

  // Left accent bar
  doc.rect(PDF_MARGIN, startY, 3, boxHeight)
     .fill(PDF_COLORS.coral);

  // Label
  doc.font(PDF_FONTS.bold).fontSize(8).fillColor(PDF_COLORS.coral)
     .text(label.toUpperCase(), PDF_MARGIN + 12, startY + 8, {
       characterSpacing: 1.5,
       width: PDF_CONTENT_WIDTH - 24,
     });

  // Body
  doc.font(PDF_FONTS.regular).fontSize(10).fillColor(PDF_COLORS.nearBlack)
     .text(body, PDF_MARGIN + 12, startY + labelHeight + 6, {
       width: PDF_CONTENT_WIDTH - 24,
       lineGap: 2,
     });

  doc.y = startY + boxHeight + 8;
  doc.moveDown(0.3);
}

/**
 * Draw a simple data table.
 * @param headers  Array of column header strings
 * @param rows     Array of row arrays (strings)
 * @param colWidths  Optional array of column widths (must sum to PDF_CONTENT_WIDTH)
 */
export function drawTable(
  doc: InstanceType<typeof PDFDocument>,
  headers: string[],
  rows: string[][],
  colWidths?: number[]
): void {
  doc.moveDown(0.5);
  const cols = headers.length;
  const widths = colWidths ?? headers.map(() => PDF_CONTENT_WIDTH / cols);
  const rowH = 20;
  const headerH = 22;
  let x = PDF_MARGIN;
  let y = doc.y;

  // Header row
  headers.forEach((h, i) => {
    doc.rect(x, y, widths[i], headerH).fill(PDF_COLORS.navy);
    doc.font(PDF_FONTS.bold).fontSize(9).fillColor(PDF_COLORS.white)
       .text(h, x + 6, y + 6, { width: widths[i] - 12, lineBreak: false });
    x += widths[i];
  });
  y += headerH;

  // Data rows
  rows.forEach((row, ri) => {
    x = PDF_MARGIN;
    const bgColor = ri % 2 === 0 ? PDF_COLORS.white : PDF_COLORS.veryLight;
    row.forEach((cell, ci) => {
      doc.rect(x, y, widths[ci], rowH)
         .fillAndStroke(bgColor, PDF_COLORS.lightGrey);
  doc.font(PDF_FONTS.regular).fontSize(9).fillColor(PDF_COLORS.nearBlack)
         .text(cell, x + 6, y + 5, { width: widths[ci] - 12, lineBreak: false });
      x += widths[ci];
    });
    y += rowH;
  });

  doc.y = y + 8;
  doc.moveDown(0.3);
}

/**
 * Draw a labelled key-value pair (e.g. "Status: Completed").
 */
export function drawKV(
  doc: InstanceType<typeof PDFDocument>,
  label: string,
  value: string,
  opts: { labelColor?: string; valueColor?: string } = {}
): void {
  doc.font(PDF_FONTS.bold).fontSize(9)
     .fillColor(opts.labelColor ?? PDF_COLORS.navy)
     .text(`${label}: `, PDF_MARGIN, doc.y, { continued: true, width: PDF_CONTENT_WIDTH });
  doc.font(PDF_FONTS.regular).fontSize(9)
     .fillColor(opts.valueColor ?? PDF_COLORS.nearBlack)
     .text(value, { lineGap: 2 });
  doc.moveDown(0.2);
}

/** Format a Unix timestamp (seconds) as "DD Month YYYY". */
export function formatPdfDate(ts: number | null | undefined): string {
  if (!ts) return "—";
  return new Date(ts * 1000).toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric",
  });
}

/** Return today's date as "Month YYYY" string. */
export function todayMonthYear(): string {
  return new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}
