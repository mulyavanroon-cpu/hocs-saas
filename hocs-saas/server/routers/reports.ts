/**
 * server/routers/reports.ts
 * Procedures for PDF report email delivery.
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import { getUserOrgRole, getOrganizationById, getFriaAssessmentById } from "../db";
import { generateBoardReportPdf, generateEvidencePackPdf, generateIso42001GapAnalysisPdf } from "../pdfGenerator";
import { generateFriaPdf } from "../friaPdfGenerator";
import { sendReportByEmail } from "../email";

export const reportsRouter = router({
  /**
   * Generate a PDF report server-side and send it to a specified email address.
   * Supports: board_report, evidence_pack, fria, iso_gap_analysis
   */
  emailReport: protectedProcedure
    .input(
      z.object({
        reportType: z.enum(["board_report", "evidence_pack", "fria", "iso_gap_analysis"]),
        orgId: z.number(),
        assessmentId: z.number().optional(),
        friaId: z.number().optional(),
        toEmail: z.string().email(),
        toName: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify user has access to this org
      const role = await getUserOrgRole(ctx.user.id, input.orgId);
      if (!role) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not a member of this organisation." });
      }
      const roleOrder: Record<string, number> = { respondent: 0, manager: 1, admin: 2 };
      if (roleOrder[role] < roleOrder["manager"]) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Manager or above required to send reports." });
      }

      const org = await getOrganizationById(input.orgId);
      if (!org) throw new TRPCError({ code: "NOT_FOUND", message: "Organisation not found." });

      const senderName = ctx.user.name ?? ctx.user.email ?? "HOCS Platform";

      let pdfBuffer: Buffer;
      let filename: string;
      let reportTitle: string;

      if (input.reportType === "board_report") {
        if (!input.assessmentId) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "assessmentId required for board_report." });
        }
        // Dynamically import the appRouter to avoid circular deps
        const { appRouter } = await import("../routers");
        const caller = appRouter.createCaller(ctx);
        const data = await (caller as any).boardReport.generate({
          assessmentId: input.assessmentId,
          orgId: input.orgId,
        });
        pdfBuffer = await generateBoardReportPdf(data);
        filename = `HOCS-Board-Report-${org.name.replace(/\s+/g, "-")}.pdf`;
        reportTitle = "AI Governance Board Report";

      } else if (input.reportType === "evidence_pack") {
        if (!input.assessmentId) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "assessmentId required for evidence_pack." });
        }
        const { appRouter } = await import("../routers");
        const caller = appRouter.createCaller(ctx);
        const data = await (caller as any).evidencePack.generate({
          assessmentId: input.assessmentId,
          orgId: input.orgId,
        });
        pdfBuffer = await generateEvidencePackPdf(data);
        filename = `HOCS-Evidence-Pack-${org.name.replace(/\s+/g, "-")}.pdf`;
        reportTitle = "Compliance Evidence Pack";

      } else if (input.reportType === "iso_gap_analysis") {
        if (!input.assessmentId) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "assessmentId required for iso_gap_analysis." });
        }
        const { appRouter: appRouterIso } = await import("../routers");
        const callerIso = appRouterIso.createCaller(ctx);
        const isoData = await (callerIso as any).iso42001GapAnalysis.getGapAnalysis({
          assessmentId: input.assessmentId,
          orgId: input.orgId,
        });
        pdfBuffer = await generateIso42001GapAnalysisPdf(isoData);
        filename = `HOCS-ISO42001-Gap-Analysis-${org.name.replace(/\s+/g, "-")}.pdf`;
        reportTitle = "ISO 42001 Gap Analysis";

      } else if (input.reportType === "fria") {
        if (!input.friaId) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "friaId required for fria." });
        }
        const fria = await getFriaAssessmentById(input.friaId);
        if (!fria) throw new TRPCError({ code: "NOT_FOUND", message: "FRIA not found." });
        // Verify FRIA belongs to this org
        if (fria.orgId !== input.orgId) {
          throw new TRPCError({ code: "FORBIDDEN", message: "FRIA does not belong to this organisation." });
        }
        pdfBuffer = await generateFriaPdf(fria);
        const safeName = fria.systemName.replace(/[^a-zA-Z0-9-_]/g, "-").slice(0, 60);
        filename = `HOCS-FRIA-${safeName}.pdf`;
        reportTitle = `FRIA: ${fria.systemName}`;

      } else {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Unsupported report type." });
      }

      const result = await sendReportByEmail({
        toEmail: input.toEmail,
        toName: input.toName,
        orgName: org.name,
        reportType: input.reportType,
        reportTitle,
        pdfBuffer,
        filename,
        senderName,
      });

      if (!result.success) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: result.error ?? "Failed to send report email.",
        });
      }

      return { success: true, messageId: result.messageId };
    }),
});
