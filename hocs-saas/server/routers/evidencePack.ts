import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import {
  getAssessmentById,
  getAssessmentResult,
  getDimensionScores,
  getRiskPatterns,
  getOrgActionPlans,
  getOrganizationById,
  getBenchmarkData,
  getUserOrgRole,
} from "../db";
import { DIMENSION_META } from "../../shared/hocsInstrument";
import { ARTICLE_MAPPINGS, EU_AI_ACT_MILESTONES, getMilestoneStatus } from "../../shared/euAiAct";

export const evidencePackRouter = router({
  generate: protectedProcedure
    .input(
      z.object({
        assessmentId: z.number(),
        orgId: z.number(),
        declarantName: z.string().optional(),
        declarantTitle: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Privacy rule 5.3: Dimension_Score and Risk_Pattern visible to matching org_id and role ≥ Manager
      const role = await getUserOrgRole(ctx.user.id, input.orgId);
      if (!role) throw new TRPCError({ code: "FORBIDDEN", message: "Not a member of this organisation." });
      const roleOrder = { respondent: 0, manager: 1, admin: 2 };
      if (roleOrder[role] < roleOrder["manager"]) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Manager or above required to generate evidence packs." });
      }

      const [assessment, result, dimScores, patterns, actionPlans, org] = await Promise.all([
        getAssessmentById(input.assessmentId),
        getAssessmentResult(input.assessmentId),
        getDimensionScores(input.assessmentId),
        getRiskPatterns(input.assessmentId),
        getOrgActionPlans(input.orgId),
        getOrganizationById(input.orgId),
      ]);

      if (!assessment || !result) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Assessment results not available." });
      }

      const generatedAt = new Date();
      const refNumber = `HOCS-EP-${assessment.id}-${generatedAt.getFullYear()}${String(generatedAt.getMonth() + 1).padStart(2, "0")}`;

      // Article compliance status
      const articleCompliance = ARTICLE_MAPPINGS.map((mapping) => {
        const scores = mapping.dimensions.map((dim) => {
          const ds = dimScores.find((d) => d.dimension === dim);
          return ds ? ds.compositeScore : null;
        });
        const validScores = scores.filter((s): s is number => s !== null);
        const avgScore = validScores.length > 0 ? validScores.reduce((a, b) => a + b, 0) / validScores.length : null;
        let status: "compliant" | "partial" | "gap" | "not_assessed" = "not_assessed";
        if (avgScore !== null) {
          if (avgScore >= 37.5) status = "compliant";
          else if (avgScore >= 30) status = "partial";
          else status = "gap";
        }
        return {
          article: mapping.article,
          title: mapping.title,
          obligation: mapping.obligation,
          status,
          avgScore,
          penalty: mapping.penalty,
          dimensions: mapping.dimensions.map((dim) => {
            const ds = dimScores.find((d) => d.dimension === dim);
            const meta = DIMENSION_META[dim];
            return {
              dimension: dim,
              label: meta?.label ?? dim,
              score: ds?.compositeScore ?? null,
              classification: ds?.classification ?? null,
            };
          }),
        };
      });

      // Active action plans mapped to articles
      const activeActionPlans = actionPlans
        .filter((ap) => ap.status !== "cancelled")
        .map((ap) => ({
          title: ap.title,
          dimension: ap.dimension,
          euAiActArticle: ap.euAiActArticle,
          status: ap.status,
          priority: ap.priority,
          owner: ap.owner,
          dueDate: ap.dueDate,
          progressPct: ap.progressPct,
        }));

      // Fetch benchmark data for peer median delta in PDF
      const benchmarks = org?.industry && org?.sizeBand
        ? await getBenchmarkData(org.industry, org.sizeBand)
        : [];
      const bmByDim: Record<string, any> = Object.fromEntries(
        benchmarks.map((b: any) => [b.dimension, b])
      );

      // Score export per dimension — include peer median and delta
      const dimensionExport = dimScores.map((ds) => {
        const meta = DIMENSION_META[ds.dimension as keyof typeof DIMENSION_META];
        const bm = bmByDim[ds.dimension];
        const peerMedian = bm ? (bm.p50 ?? bm.median ?? null) : null;
        const delta = peerMedian !== null ? ds.compositeScore - peerMedian : null;
        return {
          dimension: ds.dimension,
          label: meta?.label ?? ds.dimension,
          category: meta?.category,
          compositeScore: ds.compositeScore,
          attitudeScore: ds.attitudeScore,
          behaviourScore: ds.behaviourScore,
          classification: ds.classification,
          euAiActArticles: meta?.euAiActArticles ?? [],
          peerMedian,
          delta,
        };
      });

      // Formal declaration
      const declaration = {
        refNumber,
        orgName: org?.name ?? "Organisation",
        assessmentTitle: assessment.title,
        assessmentDate: assessment.closeDate ?? assessment.createdAt,
        respondentCount: result.responseCount,
        overallScore: result.overallScore,
        maturityLevel: result.maturityLevel,
        declarantName: input.declarantName ?? ctx.user.name ?? "Authorised Signatory",
        declarantTitle: input.declarantTitle ?? "Chief AI Officer / Governance Lead",
        declarationDate: generatedAt,
        declarationText: `I hereby declare that ${org?.name ?? "the organisation"} has conducted a systematic Human Oversight Capacity System in accordance with the HOCS (Human Oversight Capacity System) instrument v2.0, developed by The Responsible AI Center. This assessment was conducted to demonstrate compliance with Articles 4 (AI literacy), 14 (human oversight of high-risk AI), and 26 (deployer obligations) of Regulation (EU) 2024/1689 (EU AI Act) and to inform risk management obligations under Article 9. The assessment methodology, results, and remediation actions documented in this evidence pack are accurate and complete to the best of my knowledge.`,
      };

      return {
        refNumber,
        generatedAt: generatedAt.toISOString(),
        org: {
          name: org?.name,
          industry: org?.industry,
          sizeBand: org?.sizeBand,
        },
        assessment: {
          id: assessment.id,
          title: assessment.title,
          type: assessment.type,
          deployDate: assessment.deployDate,
          closeDate: assessment.closeDate,
          responseCount: result.responseCount,
          completionRate: result.completionRate,
        },
        overallScore: result.overallScore,
        maturityLevel: result.maturityLevel,
        dimensionExport,
        articleCompliance,
        riskPatterns: patterns.map((p) => ({
          type: p.patternType,
          severity: p.severity,
          affectedDimensions: p.affectedDimensions,
        })),
        activeActionPlans,
        declaration,
        methodology: {
          instrument: "HOCS — Human Oversight Capacity System v2.0",
          developer: "The Responsible AI Center",
          contact: "info@theraicenter.org",
          dimensions: 5,
          itemsPerDimension: 10,
          scoringMethod: "60% attitude items (Likert 1–5) + 40% behavioural frequency items, normalised to 10–50 per dimension",
          overallRange: "50–250",
          maturityLevels: ["Developing (50–110)", "Emerging (111–170)", "Established (171–210)", "Optimised (211–250)"],
          kAnonymityEnforced: true,
          minimumRespondents: 5,
        },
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
