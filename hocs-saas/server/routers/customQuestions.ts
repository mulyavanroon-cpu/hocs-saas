import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { customQuestions, customResponses, organizations } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { writeAuditLog } from "../db";

async function requireEnterprise(orgId: number) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "DB unavailable" });
  const [org] = await db
    .select({ tier: organizations.subscriptionTier })
    .from(organizations)
    .where(eq(organizations.id, orgId));
  if (!org || !["enterprise", "enterprise_plus"].includes(org.tier ?? "")) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Custom questions require an Enterprise subscription.",
    });
  }
}

export const customQuestionsRouter = router({
  list: protectedProcedure
    .input(z.object({ orgId: z.number() }))
    .query(async ({ input }) => {
      await requireEnterprise(input.orgId);
      const db = await getDb();
      if (!db) return [];
      return db
        .select()
        .from(customQuestions)
        .where(and(eq(customQuestions.orgId, input.orgId), eq(customQuestions.isActive, true)));
    }),

  create: protectedProcedure
    .input(
      z.object({
        orgId: z.number(),
        text: z.string().min(5).max(500),
        type: z.enum(["likert5", "text", "yesno", "scale10"]).default("likert5"),
        section: z.string().default("G"),
        scoringWeight: z.number().min(0).max(5).default(1.0),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requireEnterprise(input.orgId);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "DB unavailable" });
      const [result] = await db.insert(customQuestions).values({
        orgId: input.orgId,
        text: input.text,
        type: input.type,
        section: input.section,
        scoringWeight: input.scoringWeight,
        isActive: true,
      });
      await writeAuditLog({
        orgId: input.orgId,
        actorId: ctx.user.id,
        actorName: ctx.user.name ?? "Unknown",
        action: "custom_question_created",
        detail: `Custom question created: "${input.text.slice(0, 60)}..."`,
        metadata: { questionType: input.type },
      });
      return { id: (result as any).insertId };
    }),

  delete: protectedProcedure
    .input(z.object({ orgId: z.number(), questionId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await requireEnterprise(input.orgId);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "DB unavailable" });
      // Soft delete — mark inactive
      await db
        .update(customQuestions)
        .set({ isActive: false })
        .where(
          and(eq(customQuestions.id, input.questionId), eq(customQuestions.orgId, input.orgId))
        );
      await writeAuditLog({
        orgId: input.orgId,
        actorId: ctx.user.id,
        actorName: ctx.user.name ?? "Unknown",
        action: "custom_question_deleted",
        detail: `Custom question #${input.questionId} deactivated.`,
        metadata: { questionId: input.questionId },
      });
      return { success: true };
    }),

  getResponses: protectedProcedure
    .input(z.object({ orgId: z.number(), assessmentId: z.number() }))
    .query(async ({ input }) => {
      await requireEnterprise(input.orgId);
      const db = await getDb();
      if (!db) return [];
      type CQ = typeof customQuestions.$inferSelect;
      type CR = typeof customResponses.$inferSelect;

      const questions: CQ[] = await db
        .select()
        .from(customQuestions)
        .where(and(eq(customQuestions.orgId, input.orgId), eq(customQuestions.isActive, true)));

      const allResponses: CR[] = await db
        .select()
        .from(customResponses)
        .where(
          and(
            eq(customResponses.orgId, input.orgId),
            eq(customResponses.assessmentId, input.assessmentId)
          )
        );

      // Aggregate per question
      return questions.map((q: CQ) => {
        const qResponses: CR[] = allResponses.filter((r: CR) => r.questionId === q.id);
        const numericValues: number[] = qResponses
          .map((r: CR) => parseFloat(r.value ?? ""))
          .filter((v: number) => !isNaN(v));
        const avg: number | null =
          numericValues.length > 0
            ? numericValues.reduce((a: number, b: number) => a + b, 0) / numericValues.length
            : null;
        const textValues: string[] = qResponses
          .filter((r: CR) => r.value !== null && r.value !== undefined && isNaN(parseFloat(r.value)))
          .map((r: CR) => r.value as string);
        return {
          question: q,
          responseCount: qResponses.length,
          averageScore: avg,
          textResponses: textValues,
        };
      });
    }),
});
