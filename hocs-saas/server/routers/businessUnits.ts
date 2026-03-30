import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { businessUnits, organizations, assessments, assessmentResults } from "../../drizzle/schema";
import { eq, and, isNull } from "drizzle-orm";
import { writeAuditLog, getUserOrgRole } from "../db";

async function requireEnterpriseAdmin(userId: number, orgId: number) {
  const role = await getUserOrgRole(userId, orgId);
  if (!role || !["admin", "manager"].includes(role)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin or Manager access required." });
  }
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "DB unavailable" });
  const [org] = await db
    .select({ tier: organizations.subscriptionTier })
    .from(organizations)
    .where(eq(organizations.id, orgId));
  if (!org || !["enterprise", "enterprise_plus"].includes(org.tier ?? "")) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Multi-region / Business Unit support requires an Enterprise subscription.",
    });
  }
}

export const businessUnitsRouter = router({
  list: protectedProcedure
    .input(z.object({ orgId: z.number() }))
    .query(async ({ ctx, input }) => {
      await requireEnterpriseAdmin(ctx.user.id, input.orgId);
      const db = await getDb();
      if (!db) return [];
      return db
        .select()
        .from(businessUnits)
        .where(eq(businessUnits.orgId, input.orgId));
    }),

  create: protectedProcedure
    .input(
      z.object({
        orgId: z.number(),
        name: z.string().min(2).max(255),
        region: z.string().max(128).optional(),
        parentUnitId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requireEnterpriseAdmin(ctx.user.id, input.orgId);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "DB unavailable" });
      const [result] = await db.insert(businessUnits).values({
        orgId: input.orgId,
        name: input.name,
        region: input.region ?? null,
        parentUnitId: input.parentUnitId ?? null,
      });
      await writeAuditLog({
        orgId: input.orgId,
        actorId: ctx.user.id,
        actorName: ctx.user.name ?? "Unknown",
        action: "business_unit_created",
        detail: `Business unit "${input.name}" created${input.region ? ` (${input.region})` : ""}.`,
        metadata: { name: input.name, region: input.region },
      });
      return { id: (result as any).insertId };
    }),

  delete: protectedProcedure
    .input(z.object({ orgId: z.number(), unitId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await requireEnterpriseAdmin(ctx.user.id, input.orgId);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "DB unavailable" });
      await db
        .delete(businessUnits)
        .where(and(eq(businessUnits.id, input.unitId), eq(businessUnits.orgId, input.orgId)));
      await writeAuditLog({
        orgId: input.orgId,
        actorId: ctx.user.id,
        actorName: ctx.user.name ?? "Unknown",
        action: "business_unit_deleted",
        detail: `Business unit #${input.unitId} deleted.`,
        metadata: { unitId: input.unitId },
      });
      return { success: true };
    }),

  // Consolidated group-level reporting: aggregate assessment results across all BUs
  groupReport: protectedProcedure
    .input(z.object({ orgId: z.number() }))
    .query(async ({ ctx, input }) => {
      await requireEnterpriseAdmin(ctx.user.id, input.orgId);
      const db = await getDb();
      if (!db) return { units: [], aggregated: null };

      const units = await db
        .select()
        .from(businessUnits)
        .where(eq(businessUnits.orgId, input.orgId));

      // Get all assessments for this org with results
      const orgAssessments = await db
        .select({
          id: assessments.id,
          title: assessments.title,
          status: assessments.status,
          language: assessments.language,
        })
        .from(assessments)
        .where(and(eq(assessments.orgId, input.orgId), eq(assessments.status, "closed")));

      const assessmentIds = orgAssessments.map((a) => a.id);
      if (assessmentIds.length === 0) return { units, aggregated: null };

      const results = await db
        .select()
        .from(assessmentResults)
        .where(eq(assessmentResults.orgId, input.orgId));

      // Aggregate scores across all assessments
      const scores = results.map((r) => r.overallScore).filter((s) => s !== null) as number[];
      const aggregated =
        scores.length > 0
          ? {
              assessmentCount: results.length,
              averageOverallScore: scores.reduce((a, b) => a + b, 0) / scores.length,
              minScore: Math.min(...scores),
              maxScore: Math.max(...scores),
              avgPsychologicalSafety:
                avg(results.map((r) => r.psychologicalSafetyScore).filter(notNull)),
              avgGrowthOrientation:
                avg(results.map((r) => r.growthOrientationScore).filter(notNull)),
              avgAdaptiveFlexibility:
                avg(results.map((r) => r.adaptiveFlexibilityScore).filter(notNull)),
              avgConsciousOwnership:
                avg(results.map((r) => r.consciousOwnershipScore).filter(notNull)),
              avgCriticalEngagement:
                avg(results.map((r) => r.criticalEngagementScore).filter(notNull)),
            }
          : null;

      return { units, aggregated, assessments: orgAssessments };
    }),
});

function notNull<T>(v: T | null | undefined): v is T {
  return v !== null && v !== undefined;
}

function avg(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}
