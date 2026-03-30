/**
 * ISO 42001 Gap Analysis router
 * Structures HOCS assessment data as an ISO/IEC 42001:2023 gap analysis report
 * and generates a downloadable PDF.
 */
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import {
  getDimensionScores,
  getAssessmentResult,
  getOrganizationById,
  getUserOrgRole,
} from "../db";
import { HOCS_ISO42001_MAPPING, CONFORMITY_PATHWAY } from "../../shared/iso42001Mapping";
import { generateIso42001GapAnalysisPdf } from "../pdfGenerator";

// ─── Helper: build gap analysis payload from HOCS scores ─────────────────────
function buildGapPayload(
  orgName: string,
  assessmentDate: string | null,
  scores: Record<string, number>
) {
  const dimensions = HOCS_ISO42001_MAPPING.map((mapping) => {
    const score = scores[mapping.dimension] ?? 0;
    const threshold = mapping.conformityThreshold.score;
    const gap = threshold - score; // positive = below threshold (gap), negative = above (met)
    const status: "met" | "partial" | "gap" =
      gap <= 0 ? "met" : gap <= 5 ? "partial" : "gap";

    const primaryClauses = mapping.iso42001Clauses
      .filter((c) => c.relevance === "primary")
      .map((c) => `Clause ${c.clause}`);

    const euAiActArticles = mapping.euAiActArticles.map((a) => a.article);

    // Top recommendation: first evidence artefact as a proxy action item
    const topRecommendation = mapping.evidenceArtefacts[0] ?? "";

    return {
      dimension: mapping.dimension,
      label: mapping.dimensionLabel,
      score,
      threshold,
      thresholdLabel: mapping.conformityThreshold.label,
      gap,
      status,
      primaryClauses,
      euAiActArticles,
      topRecommendation,
    };
  });

  const metCount = dimensions.filter((d) => d.status === "met").length;
  const overallReadiness = Math.round((metCount / dimensions.length) * 100);

  return {
    orgName,
    generatedAt: new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }),
    assessmentDate,
    overallReadiness,
    dimensions,
    conformityPathway: CONFORMITY_PATHWAY.map((s) => ({
      stage: s.stage,
      title: s.title,
      deliverable: s.deliverable,
    })),
  };
}

export const iso42001GapAnalysisRouter = router({
  /**
   * Returns the structured gap analysis data for display in the UI.
   * Requires an assessmentId to overlay real dimension scores.
   */
  getGapAnalysis: protectedProcedure
    .input(
      z.object({
        orgId: z.number(),
        assessmentId: z.number().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      // Privacy rule 5.3: Dimension_Score visible to matching org_id and role ≥ Manager
      const role = await getUserOrgRole(ctx.user.id, input.orgId);
      if (!role) throw new TRPCError({ code: "FORBIDDEN", message: "Not a member of this organisation." });
      const roleOrder = { respondent: 0, manager: 1, admin: 2 };
      if (roleOrder[role] < roleOrder["manager"]) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Manager or above required to access gap analysis." });
      }
      const org = await getOrganizationById(input.orgId);
      if (!org) throw new TRPCError({ code: "NOT_FOUND", message: "Organisation not found." });

      let scores: Record<string, number> = {};
      let assessmentDate: string | null = null;

      if (input.assessmentId) {
        const dimScores = await getDimensionScores(input.assessmentId);
        for (const ds of dimScores) {
          scores[ds.dimension] = ds.compositeScore;
        }
        const result = await getAssessmentResult(input.assessmentId);
        if (result?.calculatedAt) {
          assessmentDate = new Date(result.calculatedAt).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          });
        }
      }

      return buildGapPayload(org.name, assessmentDate, scores);
    }),

  /**
   * Generates and returns the ISO 42001 Gap Analysis PDF as a base64-encoded string.
   */
  downloadPdf: protectedProcedure
    .input(
      z.object({
        orgId: z.number(),
        assessmentId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Privacy rule 5.3: Dimension_Score visible to matching org_id and role ≥ Manager
      const role2 = await getUserOrgRole(ctx.user.id, input.orgId);
      if (!role2) throw new TRPCError({ code: "FORBIDDEN", message: "Not a member of this organisation." });
      const roleOrder2 = { respondent: 0, manager: 1, admin: 2 };
      if (roleOrder2[role2] < roleOrder2["manager"]) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Manager or above required to download gap analysis PDF." });
      }
      const org = await getOrganizationById(input.orgId);
      if (!org) throw new TRPCError({ code: "NOT_FOUND", message: "Organisation not found." });

      let scores: Record<string, number> = {};
      let assessmentDate: string | null = null;

      if (input.assessmentId) {
        const dimScores = await getDimensionScores(input.assessmentId);
        for (const ds of dimScores) {
          scores[ds.dimension] = ds.compositeScore;
        }
        const result = await getAssessmentResult(input.assessmentId);
        if (result?.calculatedAt) {
          assessmentDate = new Date(result.calculatedAt).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          });
        }
      }

      const payload = buildGapPayload(org.name, assessmentDate, scores);
      const pdfBuffer = await generateIso42001GapAnalysisPdf(payload);

      return {
        pdfBase64: pdfBuffer.toString("base64"),
        filename: `HOCS_ISO42001_Gap_Analysis_${org.name.replace(/\s+/g, "_")}.pdf`,
      };
    }),
});
