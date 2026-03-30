/**
 * demoSeeder.ts — Owner-only demo data seeder.
 *
 * Creates a realistic "HOCS Demo Organisation" with:
 *  - 8 respondents across 3 roles and 3 functions
 *  - 3 completed assessments (baseline, 3-month, 6-month) showing score improvement
 *  - 2 pulse surveys with dimension-level scores
 *  - Action plans with mixed completion status
 *  - Narrative insights and risk patterns
 *
 * The seeder is idempotent: calling seedDemoOrg when a demo org already exists
 * resets it (deletes all data, then re-seeds).
 */
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import { ENV } from "../_core/env";
import { getDb } from "../db";
import {
  organizations,
  orgMembers,
  users,
  assessments,
  responses,
  dimensionScores,
  assessmentResults,
  riskPatterns,
  actionPlans,
  pulseSurveys,
  narrativeInsights,
} from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

// ─── Admin-only middleware ────────────────────────────────────────────
const ownerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Platform admin access required." });
  }
  return next({ ctx });
});

// ─── Demo data constants ──────────────────────────────────────────────────────
const DEMO_ORG_NAME = "HOCS Demo Organisation";
const DEMO_ORG_MARKER = "__HOCS_DEMO__"; // stored in primaryContactEmail to identify demo org

const DIMENSIONS = [
  "psychological_safety",
  "growth_orientation",
  "adaptive_flexibility",
  "conscious_ownership",
  "critical_engagement",
] as const;

type Dimension = (typeof DIMENSIONS)[number];

// Realistic score progressions across 3 assessments (10–50 scale per dimension)
const BASELINE_SCORES: Record<Dimension, number> = {
  psychological_safety: 28.4,
  growth_orientation: 31.2,
  adaptive_flexibility: 26.8,
  conscious_ownership: 29.5,
  critical_engagement: 24.1,
};

const MIDPOINT_SCORES: Record<Dimension, number> = {
  psychological_safety: 33.7,
  growth_orientation: 35.8,
  adaptive_flexibility: 31.4,
  conscious_ownership: 34.2,
  critical_engagement: 29.6,
};

const CURRENT_SCORES: Record<Dimension, number> = {
  psychological_safety: 38.9,
  growth_orientation: 40.1,
  adaptive_flexibility: 36.7,
  conscious_ownership: 38.4,
  critical_engagement: 35.2,
};

// Pulse survey scores (between baseline and midpoint, and between midpoint and current)
const PULSE1_SCORES: Record<Dimension, number> = {
  psychological_safety: 31.2,
  growth_orientation: 33.5,
  adaptive_flexibility: 29.1,
  conscious_ownership: 31.8,
  critical_engagement: 27.3,
};

const PULSE2_SCORES: Record<Dimension, number> = {
  psychological_safety: 36.4,
  growth_orientation: 38.2,
  adaptive_flexibility: 34.0,
  conscious_ownership: 36.5,
  critical_engagement: 32.8,
};

function overallScore(scores: Record<Dimension, number>): number {
  return Object.values(scores).reduce((a, b) => a + b, 0);
}

function maturityLevel(overall: number): "developing" | "emerging" | "established" | "optimised" {
  if (overall >= 200) return "optimised";
  if (overall >= 160) return "established";
  if (overall >= 120) return "developing";
  return "emerging";
}

function buildSectionScores(scores: Record<Dimension, number>) {
  // Generate plausible item-level scores for each section (14 items per section)
  return Object.fromEntries(
    DIMENSIONS.map((dim, i) => {
      const base = scores[dim];
      const items = Array.from({ length: 14 }, (_, j) => {
        const variance = (((i * 7 + j * 3) % 5) - 2) * 0.3;
        return Math.max(1, Math.min(5, Math.round(((base / 50) * 4 + 1 + variance) * 10) / 10));
      });
      return [dim, items];
    })
  );
}

function buildResponseSectionData(scores: Record<Dimension, number>, respondentIdx: number) {
  // Each respondent gets slightly varied scores around the mean
  const variance = (respondentIdx % 3 - 1) * 1.5;
  const adjScores = Object.fromEntries(
    DIMENSIONS.map((d) => [d, Math.max(10, Math.min(50, scores[d] + variance))])
  ) as Record<Dimension, number>;

  function sectionItems(dim: Dimension, count = 14) {
    const base = adjScores[dim] / 50;
    return Array.from({ length: count }, (_, j) => {
      const v = (((respondentIdx * 5 + j * 7) % 5) - 2) * 0.2;
      return Math.max(1, Math.min(5, Math.round((base * 4 + 1 + v) * 10) / 10));
    });
  }

  return {
    sectionB: sectionItems("psychological_safety"),
    sectionC: sectionItems("growth_orientation"),
    sectionD: sectionItems("adaptive_flexibility"),
    sectionE: sectionItems("conscious_ownership"),
    sectionF: sectionItems("critical_engagement"),
    sectionG: [
      "Our team regularly discusses AI risks in sprint retrospectives.",
      "Leadership has been supportive of human oversight development initiatives.",
      "We need clearer guidelines on when to escalate AI-related concerns.",
    ].slice(0, respondentIdx % 3 + 1),
  };
}

const DEMO_RESPONDENTS = [
  { role: "senior_leader", fn: "technology", aiUsage: "advanced_user" },
  { role: "senior_leader", fn: "operations", aiUsage: "regular_user" },
  { role: "manager", fn: "technology", aiUsage: "advanced_user" },
  { role: "manager", fn: "data_analytics", aiUsage: "advanced_user" },
  { role: "manager", fn: "operations", aiUsage: "regular_user" },
  { role: "individual_contributor", fn: "technology", aiUsage: "regular_user" },
  { role: "individual_contributor", fn: "data_analytics", aiUsage: "occasional_user" },
  { role: "individual_contributor", fn: "operations", aiUsage: "occasional_user" },
];

// ─── Router ───────────────────────────────────────────────────────────────────
export const demoSeederRouter = router({
  /**
   * Check if a demo org already exists and return its basic stats.
   */
  getDemoStatus: ownerProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const [demoOrg] = await db
      .select()
      .from(organizations)
      .where(eq(organizations.primaryContactEmail, DEMO_ORG_MARKER))
      .limit(1);

    if (!demoOrg) return { exists: false, orgId: null, orgName: null };

    // Count assessments
    const orgAssessments = await db
      .select({ id: assessments.id })
      .from(assessments)
      .where(eq(assessments.orgId, demoOrg.id));

    const orgPulses = await db
      .select({ id: pulseSurveys.id })
      .from(pulseSurveys)
      .where(eq(pulseSurveys.orgId, demoOrg.id));

    return {
      exists: true,
      orgId: demoOrg.id,
      orgName: demoOrg.name,
      assessmentCount: orgAssessments.length,
      pulseCount: orgPulses.length,
    };
  }),

  /**
   * Seed a full demo organisation with realistic data.
   * Idempotent: resets existing demo org if one exists.
   */
  seedDemoOrg: ownerProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    // ── Step 1: Reset existing demo org if present ──────────────────────────
    const [existingOrg] = await db
      .select()
      .from(organizations)
      .where(eq(organizations.primaryContactEmail, DEMO_ORG_MARKER))
      .limit(1);

    if (existingOrg) {
      // Delete all child data first (FK order)
      await db.delete(narrativeInsights).where(eq(narrativeInsights.orgId, existingOrg.id));
      await db.delete(riskPatterns).where(eq(riskPatterns.orgId, existingOrg.id));
      await db.delete(actionPlans).where(eq(actionPlans.orgId, existingOrg.id));
      await db.delete(dimensionScores).where(eq(dimensionScores.orgId, existingOrg.id));
      await db.delete(assessmentResults).where(eq(assessmentResults.orgId, existingOrg.id));
      await db.delete(responses).where(eq(responses.orgId, existingOrg.id));
      await db.delete(pulseSurveys).where(eq(pulseSurveys.orgId, existingOrg.id));
      await db.delete(assessments).where(eq(assessments.orgId, existingOrg.id));
      await db.delete(orgMembers).where(eq(orgMembers.orgId, existingOrg.id));
      await db.delete(organizations).where(eq(organizations.id, existingOrg.id));
    }

    // ── Step 2: Create demo org ──────────────────────────────────────────────
    const insertResult = await db.insert(organizations).values({
      name: DEMO_ORG_NAME,
      industry: "technology",
      sizeBand: "500_2000",
      subscriptionTier: "enterprise",
      primaryContactEmail: DEMO_ORG_MARKER,
      createdAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000), // 6 months ago
    });
    // Reliably extract the new org ID — the driver may return it as insertId on the
    // result object directly or as the first element of an array.
    let orgId: number = Number((insertResult as any)?.insertId ?? (insertResult as any)?.[0]?.insertId ?? 0);
    if (!orgId) {
      // Fallback: query back the row we just inserted by its unique marker
      const [inserted] = await db
        .select({ id: organizations.id })
        .from(organizations)
        .where(eq(organizations.primaryContactEmail, DEMO_ORG_MARKER))
        .limit(1);
      if (!inserted) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create demo organisation." });
      orgId = inserted.id;
    }

    // ── Step 3: Create owner as org member ──────────────────────────────────
    const [ownerUser] = await db
      .select()
      .from(users)
      .where(eq(users.openId, ctx.user.openId))
      .limit(1);

    if (ownerUser) {
      await db.insert(orgMembers).values({
        orgId,
        userId: ownerUser.id,
        orgRole: "admin",
        createdAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000),
      });
    }

    // ── Step 4: Create 3 assessments ────────────────────────────────────────
    const now = Date.now();
    const SIX_MONTHS = 180 * 24 * 60 * 60 * 1000;
    const THREE_MONTHS = 90 * 24 * 60 * 60 * 1000;

    const assessmentDefs = [
      {
        title: "HOCS Baseline Assessment — Q1 2025",
        scores: BASELINE_SCORES,
        createdOffset: -SIX_MONTHS,
        closedOffset: -SIX_MONTHS + 14 * 24 * 60 * 60 * 1000,
      },
      {
        title: "HOCS Progress Assessment — Q2 2025",
        scores: MIDPOINT_SCORES,
        createdOffset: -THREE_MONTHS,
        closedOffset: -THREE_MONTHS + 14 * 24 * 60 * 60 * 1000,
      },
      {
        title: "HOCS Current Assessment — Q3 2025",
        scores: CURRENT_SCORES,
        createdOffset: -30 * 24 * 60 * 60 * 1000,
        closedOffset: -14 * 24 * 60 * 60 * 1000,
      },
    ];

    const createdAssessmentIds: number[] = [];

    for (const def of assessmentDefs) {
      const createdAt = new Date(now + def.createdOffset);
      const closeDate = new Date(now + def.closedOffset);

      const aInsertResult = await db.insert(assessments).values({
        orgId,
        title: def.title,
        status: "closed",
        responseCount: DEMO_RESPONDENTS.length,
        targetCount: DEMO_RESPONDENTS.length,
        createdBy: ownerUser?.id ?? 1,
        deployDate: createdAt,
        closeDate,
        createdAt,
        updatedAt: closeDate,
      });
      let assessmentId: number = Number((aInsertResult as any)?.insertId ?? (aInsertResult as any)?.[0]?.insertId ?? 0);
      if (!assessmentId) {
        const [lastA] = await db
          .select({ id: assessments.id })
          .from(assessments)
          .where(and(eq(assessments.orgId, orgId), eq(assessments.title, def.title)))
          .limit(1);
        if (!lastA) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: `Failed to create assessment: ${def.title}` });
        assessmentId = lastA.id;
      }
      createdAssessmentIds.push(assessmentId);

      // ── Step 5: Create responses for each respondent ──────────────────────
      for (let i = 0; i < DEMO_RESPONDENTS.length; i++) {
        const respondent = DEMO_RESPONDENTS[i];
        const sectionData = buildResponseSectionData(def.scores, i);
        const completedAt = new Date(createdAt.getTime() + (i + 1) * 24 * 60 * 60 * 1000);

        await db.insert(responses).values({
          assessmentId,
          orgId,
          respondentId: `demo-${assessmentId}-r${i}`,
          primaryRole: respondent.role,
          function: respondent.fn,
          industry: "technology",
          orgSize: "medium_enterprise",
          aiUsageLevel: respondent.aiUsage,
          aiGovernanceFramework: i < 4 ? "yes" : "no",
          sectionB: sectionData.sectionB,
          sectionC: sectionData.sectionC,
          sectionD: sectionData.sectionD,
          sectionE: sectionData.sectionE,
          sectionF: sectionData.sectionF,
          sectionG: sectionData.sectionG,
          status: "completed",
          currentSection: "G",
          completionTimeSeconds: 900 + i * 120,
          socialDesirabilityFlag: false,
          attentionCheckFailed: false,
          startedAt: createdAt,
          completedAt,
          lastSavedAt: completedAt,
        });
      }

      // ── Step 6: Create dimension scores ───────────────────────────────────
      const itemMeans = buildSectionScores(def.scores);
      for (const dim of DIMENSIONS) {
        const score = def.scores[dim];
        const attitudeScore = score * 0.8;
        const behaviourScore = score * 0.2;
        const classification: "high_vulnerability" | "moderate_vulnerability" | "low_vulnerability" =
          score < 25 ? "high_vulnerability" : score < 35 ? "moderate_vulnerability" : "low_vulnerability";
        await db.insert(dimensionScores).values({
          assessmentId,
          orgId,
          dimension: dim,
          attitudeScore,
          behaviourScore,
          compositeScore: score,
          classification,
          itemMeans: itemMeans[dim],
          benchmarkPercentile: Math.round(40 + (score / 50) * 40),
          createdAt: closeDate,
        });
      }

      // ── Step 7: Create assessment result ──────────────────────────────────
      const overall = overallScore(def.scores);
      await db.insert(assessmentResults).values({
        assessmentId,
        orgId,
        overallScore: overall,
        maturityLevel: maturityLevel(overall),
        psychologicalSafetyScore: def.scores.psychological_safety,
        growthOrientationScore: def.scores.growth_orientation,
        adaptiveFlexibilityScore: def.scores.adaptive_flexibility,
        consciousOwnershipScore: def.scores.conscious_ownership,
        criticalEngagementScore: def.scores.critical_engagement,
        responseCount: DEMO_RESPONDENTS.length,
        completionRate: 1.0,
        calculatedAt: closeDate,
      });

      // ── Step 8: Create risk patterns ──────────────────────────────────────
      if (def === assessmentDefs[0]) {
        // Baseline has the most risk patterns
        await db.insert(riskPatterns).values({
          assessmentId,
          orgId,
          patternType: "lonely_vigilance",
          severity: "high",
          affectedDimensions: ["critical_engagement"],
          affectedPopulationCount: 8,
          detectedAt: closeDate,
        });
        await db.insert(riskPatterns).values({
          assessmentId,
          orgId,
          patternType: "diffused_passivity",
          severity: "moderate",
          affectedDimensions: ["psychological_safety"],
          affectedPopulationCount: 5,
          detectedAt: closeDate,
        });
      } else if (def === assessmentDefs[1]) {
        await db.insert(riskPatterns).values({
          assessmentId,
          orgId,
          patternType: "frozen_governance",
          severity: "moderate",
          affectedDimensions: ["adaptive_flexibility"],
          affectedPopulationCount: 5,
          detectedAt: closeDate,
        });
      }

      // ── Step 9: Create narrative insights ─────────────────────────────────
      await db.insert(narrativeInsights).values({
        assessmentId,
        orgId,
        overallNarrative: `This ${def.title.includes("Baseline") ? "baseline" : def.title.includes("Progress") ? "progress" : "current"} assessment reveals ${overall < 150 ? "significant opportunities for growth across all five HOCS dimensions. The organisation is in the early stages of building a responsible AI culture, with particular attention needed on Critical Engagement and Adaptive Flexibility." : overall < 190 ? "meaningful progress since the baseline, with all five dimensions showing improvement. The organisation is developing a more robust AI governance culture, though Critical Engagement and Adaptive Flexibility remain areas for continued focus." : "strong AI literacy and governance culture across the organisation. The workforce demonstrates high levels of Psychological Safety, Growth Orientation, and Conscious Ownership, with Critical Engagement showing the most significant improvement from baseline."}`,
        dimensionNarratives: Object.fromEntries(
          DIMENSIONS.map((d) => [
            d,
            `${d.replace(/_/g, " ")} score of ${def.scores[d].toFixed(1)} reflects ${def.scores[d] >= 35 ? "strong" : def.scores[d] >= 28 ? "developing" : "emerging"} capability in this area.`,
          ])
        ),
        sectionGThemes: [
          {
            dimension: "psychological_safety",
            themes: [
              {
                theme: "Leadership support for AI transparency",
                quotes: ["Leadership has been supportive of human oversight development initiatives."],
              },
            ],
          },
          {
            dimension: "critical_engagement",
            themes: [
              {
                theme: "Need for clearer escalation guidelines",
                quotes: ["We need clearer guidelines on when to escalate AI-related concerns."],
              },
            ],
          },
        ],
        generatedAt: new Date(closeDate.getTime() + 60 * 60 * 1000),
      });
    }

    // ── Step 10: Create pulse surveys ────────────────────────────────────────
    const baselineAssessmentId = createdAssessmentIds[0];
    const midpointAssessmentId = createdAssessmentIds[1];

    const pulseDefs = [
      {
        scores: PULSE1_SCORES,
        scheduledDate: new Date(now - 150 * 24 * 60 * 60 * 1000),
        status: "completed" as const,
        parentId: baselineAssessmentId,
        linkedAssessmentId: midpointAssessmentId,
      },
      {
        scores: PULSE2_SCORES,
        scheduledDate: new Date(now - 60 * 24 * 60 * 60 * 1000),
        status: "completed" as const,
        parentId: midpointAssessmentId,
        linkedAssessmentId: createdAssessmentIds[2],
      },
    ];

    for (const pd of pulseDefs) {
      await db.insert(pulseSurveys).values({
        orgId,
        parentAssessmentId: pd.parentId,
        assessmentId: pd.linkedAssessmentId,
        cadence: "quarterly",
        status: pd.status,
        scheduledDate: pd.scheduledDate,
        autoSchedule: true,
        regressionAlertSent: false,
        createdAt: pd.scheduledDate,
      });
    }

    // ── Step 11: Create action plans ─────────────────────────────────────────
    const actionPlanDefs = [
      {
        title: "Human Oversight Learning Path — All Staff",
        dimension: "growth_orientation",
        status: "completed",
        priority: "high",
        interventionType: "learning_development",
        description:
          "Deploy a structured 6-module human oversight development programme covering AI fundamentals, responsible use, and governance principles. Target completion: all 8 team members.",
        owner: "Head of Learning & Development",
        progressPct: 100,
        euAiActArticle: "Article 4",
        daysOffset: -150,
      },
      {
        title: "Psychological Safety Workshop Series",
        dimension: "psychological_safety",
        status: "completed",
        priority: "high",
        interventionType: "culture_change",
        description:
          "Three facilitated workshops to build team norms around speaking up about AI risks and uncertainties. Focus on creating safe spaces for questioning AI outputs.",
        owner: "Head of People & Culture",
        progressPct: 100,
        euAiActArticle: "Article 9",
        daysOffset: -120,
      },
      {
        title: "AI Governance Framework Documentation",
        dimension: "conscious_ownership",
        status: "in_progress",
        priority: "high",
        interventionType: "process_design",
        description:
          "Develop and publish internal AI governance guidelines covering decision-making authority, escalation pathways, and accountability structures for AI-assisted decisions.",
        owner: "Chief Technology Officer",
        progressPct: 65,
        euAiActArticle: "Article 9",
        daysOffset: -90,
      },
      {
        title: "Critical AI Review Process Implementation",
        dimension: "critical_engagement",
        status: "in_progress",
        priority: "high",
        interventionType: "process_design",
        description:
          "Implement a structured review process for AI outputs in high-stakes decisions. Include mandatory human oversight checkpoints and documentation requirements.",
        owner: "Head of Risk & Compliance",
        progressPct: 40,
        euAiActArticle: "Article 14",
        daysOffset: -60,
      },
      {
        title: "Adaptive Change Management Programme",
        dimension: "adaptive_flexibility",
        status: "not_started",
        priority: "medium",
        interventionType: "change_management",
        description:
          "Design and deliver a change management programme to build organisational resilience and adaptability in the face of rapid AI evolution. Include scenario planning exercises.",
        owner: "Head of Transformation",
        progressPct: 0,
        euAiActArticle: "Article 26",
        daysOffset: 30,
      },
      {
        title: "AI Ethics Committee Establishment",
        dimension: "critical_engagement",
        status: "not_started",
        priority: "medium",
        interventionType: "governance",
        description:
          "Establish a cross-functional AI Ethics Committee with representation from Technology, Legal, HR, and Operations. Define terms of reference and meeting cadence.",
        owner: "Chief Executive Officer",
        progressPct: 0,
        euAiActArticle: "Article 9",
        daysOffset: 60,
      },
    ];

    for (const ap of actionPlanDefs) {
      const createdAt = new Date(now + ap.daysOffset * 24 * 60 * 60 * 1000);
      const dueDate = new Date(now + (ap.daysOffset + 90) * 24 * 60 * 60 * 1000);
      await db.insert(actionPlans).values({
        assessmentId: createdAssessmentIds[0],
        title: ap.title,
        dimension: ap.dimension as "psychological_safety" | "growth_orientation" | "adaptive_flexibility" | "conscious_ownership" | "critical_engagement",
        status: ap.status as "not_started" | "in_progress" | "completed" | "cancelled",
        priority: ap.priority as "high" | "medium" | "low",
        interventionType: ap.interventionType,
        description: ap.description,
        owner: ap.owner,
        dueDate,
        progressPct: ap.progressPct,
        euAiActArticle: ap.euAiActArticle,
        createdAt,
        updatedAt: createdAt,
        orgId,
      });
    }

    return {
      success: true,
      orgId,
      orgName: DEMO_ORG_NAME,
      assessmentCount: createdAssessmentIds.length,
      pulseCount: pulseDefs.length,
      actionPlanCount: actionPlanDefs.length,
      respondentCount: DEMO_RESPONDENTS.length,
    };
  }),

  /**
   * Delete all demo data (the demo org and all its child records).
   */
  resetDemoOrg: ownerProcedure.mutation(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const [demoOrg] = await db
      .select()
      .from(organizations)
      .where(eq(organizations.primaryContactEmail, DEMO_ORG_MARKER))
      .limit(1);

    if (!demoOrg) return { success: true, message: "No demo org found — nothing to reset." };

    await db.delete(narrativeInsights).where(eq(narrativeInsights.orgId, demoOrg.id));
    await db.delete(riskPatterns).where(eq(riskPatterns.orgId, demoOrg.id));
    await db.delete(actionPlans).where(eq(actionPlans.orgId, demoOrg.id));
    await db.delete(dimensionScores).where(eq(dimensionScores.orgId, demoOrg.id));
    await db.delete(assessmentResults).where(eq(assessmentResults.orgId, demoOrg.id));
    await db.delete(responses).where(eq(responses.orgId, demoOrg.id));
    await db.delete(pulseSurveys).where(eq(pulseSurveys.orgId, demoOrg.id));
    await db.delete(assessments).where(eq(assessments.orgId, demoOrg.id));
    await db.delete(orgMembers).where(eq(orgMembers.orgId, demoOrg.id));
    await db.delete(organizations).where(eq(organizations.id, demoOrg.id));

    return { success: true, message: "Demo organisation and all associated data have been deleted." };
  }),
});
