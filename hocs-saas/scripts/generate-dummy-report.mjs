/**
 * Generates a dummy HOCS Board Report PDF for design preview purposes.
 * Run with: node scripts/generate-dummy-report.mjs
 */
import { createRequire } from "module";
import { writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// We call the compiled JS via ts-node/tsx
import { execSync } from "child_process";

const script = `
import { generateBoardReportPdf } from "./server/pdfGenerator.ts";
import { writeFileSync } from "fs";

const dummyData = {
  org: { name: "Acme Financial Services plc" },
  assessment: {
    title: "Q1 2026 AI Literacy Assessment",
    responseCount: 47,
    completedAt: new Date("2026-03-01"),
  },
  generatedAt: new Date("2026-03-07"),
  overallScore: 182,
  maturityLevel: "Developing",
  dimensions: [
    { name: "Conscious Ownership",      score: 38, maxScore: 50, percentage: 76, level: "Developing" },
    { name: "Critical Engagement",      score: 42, maxScore: 50, percentage: 84, level: "Advancing"  },
    { name: "Psychological Safety",     score: 35, maxScore: 50, percentage: 70, level: "Developing" },
    { name: "Growth Orientation",       score: 34, maxScore: 50, percentage: 68, level: "Developing" },
    { name: "Adaptive Flexibility",     score: 33, maxScore: 50, percentage: 66, level: "Emerging"   },
  ],
  topStrengths: [
    "Strong critical engagement with AI outputs — staff regularly question and verify AI-generated content.",
    "High conscious ownership scores indicate clear accountability structures for AI decisions.",
    "Psychological safety scores above sector benchmark, supporting open dialogue about AI risks.",
  ],
  keyRisks: [
    "Adaptive flexibility scores indicate limited capacity to respond to rapid AI regulatory changes.",
    "Growth orientation variance across departments suggests uneven AI literacy investment.",
    "Emerging-level scores in two dimensions create compliance exposure under EU AI Act Article 4.",
  ],
  recommendations: [
    {
      priority: "High",
      title: "Targeted AI literacy upskilling for operational teams",
      description: "Deploy structured AI literacy modules for the 23% of respondents scoring below the Developing threshold on Adaptive Flexibility. Focus on practical AI risk identification and escalation protocols aligned with your AI Act obligations.",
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
      title: "Conduct a Fundamental Rights Impact Assessment for high-risk AI systems",
      description: "Three AI systems identified in scope for EU AI Act Article 27 obligations. Initiate FRIA processes using the HOCS platform to document human oversight evidence before the regulatory deadline.",
    },
  ],
  complianceStatus: {
    euAiActArticle4: "Partial — targeted upskilling required for two departments",
    iso42001: "Gap analysis recommended — estimated 68% conformity readiness",
    gdpr: "Compliant — data governance controls in place",
    dora: "In progress — AI risk register being established",
  },
  nextSteps: [
    "Schedule follow-up HOCS pulse survey in 90 days to track improvement trajectory.",
    "Present board report findings to Risk & Compliance Committee by 31 March 2026.",
    "Commission FRIA for Customer Credit Scoring AI system (highest risk priority).",
    "Enrol 12 identified staff in HOCS-recommended AI literacy development pathway.",
  ],
};

const pdfBuffer = generateBoardReportPdf(dummyData);
writeFileSync("/tmp/alma-dummy-board-report.pdf", pdfBuffer);
console.log("PDF generated: /tmp/alma-dummy-board-report.pdf (" + pdfBuffer.length + " bytes)");
`;

writeFileSync(join(__dirname, "_dummy_report_gen.ts"), script);

try {
  execSync(`cd /home/ubuntu/hocs-saas && npx tsx scripts/_dummy_report_gen.ts`, { stdio: "inherit" });
} finally {
  // cleanup
  try { execSync(`rm -f /home/ubuntu/hocs-saas/scripts/_dummy_report_gen.ts`); } catch {}
}
