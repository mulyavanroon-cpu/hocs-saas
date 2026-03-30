/**
 * Test all four PDF generators with dummy data.
 * Run with: npx tsx scripts/test-all-pdfs.ts
 */
import { generateBoardReportPdf, generateEvidencePackPdf, generateIso42001GapAnalysisPdf } from "../server/pdfGenerator";
import { generateFriaPdf } from "../server/friaPdfGenerator";
import fs from "fs";

const dummyOrg = { id: 1, name: "Acme Corp", sector: "Healthcare", country: "Belgium" };
const dummyAssessment = { id: 1, title: "Q1 2026 Assessment", responseCount: 42, completedAt: new Date() };

// Board Report dummy data
const boardData = {
  org: dummyOrg,
  assessment: dummyAssessment,
  generatedAt: new Date(),
  overallScore: 187,
  maturityLevel: "Advancing",
  dimensionSummary: [
    { label: "AI Literacy", score: 38, classification: "Advancing", peerMedian: 32, delta: 6 },
    { label: "Human Oversight", score: 41, classification: "Leading", peerMedian: 35, delta: 6 },
    { label: "Risk Awareness", score: 29, classification: "Developing", peerMedian: 31, delta: -2 },
    { label: "Governance", score: 35, classification: "Advancing", peerMedian: 30, delta: 5 },
    { label: "Accountability", score: 44, classification: "Leading", peerMedian: 36, delta: 8 },
  ],
  topFindings: [
    { dimension: "Risk Awareness", score: 29, classification: "Developing", priority: "High Priority" },
    { dimension: "AI Literacy", score: 38, classification: "Advancing", priority: "Medium Priority" },
  ],
  riskPatterns: { patterns: [{ type: "Oversight Gap", severity: "high" }, { type: "Literacy Deficit", severity: "medium" }] },
  articleReadiness: [
    { article: "Article 4", title: "AI Literacy", readiness: "green" },
    { article: "Article 9", title: "Risk Management", readiness: "amber" },
    { article: "Article 13", title: "Transparency", readiness: "red" },
  ],
  upcomingMilestones: [],
  benchmarkContext: { industry: "Healthcare", sizeBand: "Large" },
};

// Evidence Pack dummy data
const packData = {
  org: dummyOrg,
  assessment: dummyAssessment,
  refNumber: "EP-2026-001",
  generatedAt: new Date(),
  overallScore: 187,
  maturityLevel: "Advancing",
  dimensionSummary: boardData.dimensionSummary,
  articleReadiness: boardData.articleReadiness,
  evidenceItems: [
    { article: "Article 4", title: "AI Literacy Programme", status: "compliant", evidence: "Training records Q1 2026" },
    { article: "Article 9", title: "Risk Management System", status: "partial", evidence: "Draft risk register" },
  ],
};

// ISO 42001 dummy data
const isoData = {
  org: dummyOrg,
  assessment: dummyAssessment,
  generatedAt: new Date(),
  overallScore: 187,
  maturityLevel: "Advancing",
  gapItems: [
    { clause: "4.1", title: "Context of the organisation", status: "compliant", gap: null, recommendation: null },
    { clause: "5.2", title: "AI policy", status: "partial", gap: "Policy not formally approved", recommendation: "Obtain board sign-off" },
    { clause: "6.1", title: "Risk assessment", status: "gap", gap: "No formal AI risk register", recommendation: "Implement risk register" },
  ],
};

// FRIA dummy data
const friaData = {
  id: 1, orgId: 1, systemName: "Automated HR Screening Tool",
  systemDescription: "AI system for screening job applications",
  systemPurpose: "Reduce manual screening time by 60%",
  deploymentContext: "Internal HR department",
  riskCategory: "employment", status: "completed",
  affectedPersons: "Job applicants, current employees",
  vulnerableGroups: "Applicants with disabilities",
  estimatedAffected: "500 per year",
  impactDignity: "low", impactPrivacy: "medium", impactNonDiscrimination: "high",
  impactFairTrial: "none", impactFreedom: "none", impactDataProtection: "medium",
  overallRiskLevel: "medium",
  humanOversightMeasures: "All rejections reviewed by HR manager before communication",
  mitigationMeasures: "Bias testing quarterly, explainability module enabled",
  residualRisk: "Low residual risk after mitigations",
  dpoConsulted: true, dpoName: "Jane Smith", dpoEmail: "dpo@acmecorp.com",
  approvedBy: "CEO", approvalDate: Math.floor(Date.now() / 1000),
  createdAt: Math.floor(Date.now() / 1000), updatedAt: Math.floor(Date.now() / 1000),
  createdBy: 1,
};

let allPassed = true;

try {
  const boardPdf = await generateBoardReportPdf(boardData);
  fs.writeFileSync("/tmp/test-board-report.pdf", boardPdf);
  console.log(`✓ Board Report: ${boardPdf.length.toLocaleString()} bytes → /tmp/test-board-report.pdf`);
} catch (e: any) { console.error(`✗ Board Report FAILED: ${e.message}`); allPassed = false; }

try {
  const packPdf = await generateEvidencePackPdf(packData);
  fs.writeFileSync("/tmp/test-evidence-pack.pdf", packPdf);
  console.log(`✓ Evidence Pack: ${packPdf.length.toLocaleString()} bytes → /tmp/test-evidence-pack.pdf`);
} catch (e: any) { console.error(`✗ Evidence Pack FAILED: ${e.message}`); allPassed = false; }

try {
  const isoPdf = await generateIso42001GapAnalysisPdf(isoData);
  fs.writeFileSync("/tmp/test-iso-gap.pdf", isoPdf);
  console.log(`✓ ISO 42001 Gap Analysis: ${isoPdf.length.toLocaleString()} bytes → /tmp/test-iso-gap.pdf`);
} catch (e: any) { console.error(`✗ ISO 42001 Gap Analysis FAILED: ${e.message}`); allPassed = false; }

try {
  const friaPdf = await generateFriaPdf(friaData as any);
  fs.writeFileSync("/tmp/test-fria.pdf", friaPdf);
  console.log(`✓ FRIA: ${friaPdf.length.toLocaleString()} bytes → /tmp/test-fria.pdf`);
} catch (e: any) { console.error(`✗ FRIA FAILED: ${e.message}`); allPassed = false; }

console.log(allPassed ? "\n✓ All PDFs generated successfully" : "\n✗ Some PDFs failed");
process.exit(allPassed ? 0 : 1);
