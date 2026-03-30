import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import {
  getAssessmentById,
  getAssessmentResult,
  getDimensionScores,
  getRiskPatterns,
  getOrgScoreTrend,
  getOrganizationById,
  getBenchmarkData,
  getUserOrgRole,
} from "../db";
import { DIMENSION_META } from "../../shared/hocsInstrument";
import { ARTICLE_MAPPINGS, EU_AI_ACT_MILESTONES, getMilestoneStatus, getDaysUntil } from "../../shared/euAiAct";

export const boardReportRouter = router({
  generate: protectedProcedure
    .input(
      z.object({
        assessmentId: z.number(),
        orgId: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Privacy rule 5.3: Dimension_Score and Risk_Pattern visible to matching org_id and role ≥ Manager
      const role = await getUserOrgRole(ctx.user.id, input.orgId);
      if (!role) throw new TRPCError({ code: "FORBIDDEN", message: "Not a member of this organisation." });
      const roleOrder = { respondent: 0, manager: 1, admin: 2 };
      if (roleOrder[role] < roleOrder["manager"]) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Manager or above required to generate board reports." });
      }

      const [assessment, result, dimScores, patterns, trend, org] = await Promise.all([
        getAssessmentById(input.assessmentId),
        getAssessmentResult(input.assessmentId),
        getDimensionScores(input.assessmentId),
        getRiskPatterns(input.assessmentId),
        getOrgScoreTrend(input.orgId),
        getOrganizationById(input.orgId),
      ]);

      if (!assessment || !result) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Assessment results not available." });
      }

      // Fetch benchmark data for the org's peer group (used for delta column in PDF)
      const benchmarks = org?.industry && org?.sizeBand
        ? await getBenchmarkData(org.industry, org.sizeBand)
        : [];
      const bmByDim: Record<string, any> = Object.fromEntries(
        benchmarks.map((b: any) => [b.dimension, b])
      );

      // Build dimension summary — include benchmark peer median and delta
      const dimensionSummary = dimScores.map((ds) => {
        const meta = DIMENSION_META[ds.dimension as keyof typeof DIMENSION_META];
        const bm = bmByDim[ds.dimension];
        const peerMedian = bm ? (bm.p50 ?? bm.median ?? null) : null;
        const delta = peerMedian !== null ? ds.compositeScore - peerMedian : null;
        return {
          dimension: ds.dimension,
          label: meta?.label ?? ds.dimension,
          category: meta?.category ?? "structural_mediator",
          score: ds.compositeScore,
          classification: ds.classification,
          euAiActArticles: meta?.euAiActArticles ?? [],
          peerMedian,
          delta,
        };
      });

      // Build article readiness
      const articleReadiness = ARTICLE_MAPPINGS.map((mapping) => {
        const scores = mapping.dimensions.map((dim) => {
          const ds = dimScores.find((d) => d.dimension === dim);
          return ds ? ds.compositeScore : null;
        });
        const validScores = scores.filter((s): s is number => s !== null);
        const avgScore = validScores.length > 0 ? validScores.reduce((a, b) => a + b, 0) / validScores.length : null;
        let readiness: "green" | "amber" | "red" | "no_data" = "no_data";
        if (avgScore !== null) {
          if (avgScore >= 37.5) readiness = "green";
          else if (avgScore >= 30) readiness = "amber";
          else readiness = "red";
        }
        return { article: mapping.article, title: mapping.title, readiness, avgScore };
      });

      // Upcoming milestones (next 2)
      const upcomingMilestones = EU_AI_ACT_MILESTONES
        .filter((m) => getMilestoneStatus(m.applicationDate) === "approaching")
        .slice(0, 2)
        .map((m) => ({
          ...m,
          daysUntil: getDaysUntil(m.applicationDate),
          status: getMilestoneStatus(m.applicationDate),
        }));

      // Trend data
      const trendPoints = trend.map((t) => ({
        date: t.calculatedAt,
        assessmentTitle: t.assessmentTitle,
        type: t.assessmentType,
        overallScore: t.overallScore,
        maturityLevel: t.maturityLevel,
        dimensions: {
          psychological_safety: t.psychologicalSafetyScore,
          growth_orientation: t.growthOrientationScore,
          adaptive_flexibility: t.adaptiveFlexibilityScore,
          conscious_ownership: t.consciousOwnershipScore,
          critical_engagement: t.criticalEngagementScore,
        },
      }));

      // Top 3 findings
      const sortedDims = [...dimensionSummary].sort((a, b) => a.score - b.score);
      const topFindings = sortedDims.slice(0, 3).map((d) => ({
        dimension: d.label,
        score: d.score,
        classification: d.classification,
        priority: d.score < 25 ? "Immediate action required" : d.score < 35 ? "Structured intervention needed" : "Monitoring recommended",
      }));

      // Recommended next steps
      const criticalPatterns = patterns.filter((p) => p.severity === "critical");
      const highPatterns = patterns.filter((p) => p.severity === "high");

      return {
        reportType: "board_quarterly",
        generatedAt: new Date().toISOString(),
        org: {
          id: org?.id,
          name: org?.name ?? "Your Organisation",
          industry: org?.industry,
          sizeBand: org?.sizeBand,
        },
        assessment: {
          id: assessment.id,
          title: assessment.title,
          type: assessment.type,
          responseCount: result.responseCount,
          completionRate: result.completionRate,
        },
        overallScore: result.overallScore,
        maturityLevel: result.maturityLevel,
        dimensionSummary,
        topFindings,
        riskPatterns: {
          critical: criticalPatterns.length,
          high: highPatterns.length,
          patterns: patterns.map((p) => ({
            type: p.patternType,
            severity: p.severity,
          })),
        },
        articleReadiness,
        upcomingMilestones,
        trendPoints,
        hasTrendData: trendPoints.length > 1,
        benchmarkContext: org?.industry && org?.sizeBand
          ? {
              industry: org.industry,
              sizeBand: org.sizeBand,
              sampleSize: bmByDim["overall"]?.sampleSize ?? 0,
            }
          : null,
      };
    }),
});
