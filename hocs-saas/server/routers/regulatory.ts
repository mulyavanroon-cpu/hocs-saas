import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import {
  getRegulatorUpdates,
  upsertRegulatoryUpdate,
  getAssessmentResult,
  getDimensionScores,
  getUserOrgRole,
} from "../db";
import {
  EU_AI_ACT_MILESTONES,
  ARTICLE_MAPPINGS,
  REGULATORY_UPDATES,
  getMilestoneStatus,
  getDaysUntil,
} from "../../shared/euAiAct";
import { DIMENSION_META } from "../../shared/hocsInstrument";
import { syncRegulatoryFromNotion, createRegulatoryNotionDatabase } from "../notionSync";
import { fetchEuAiActLiveFeed } from "../euAiOfficeFeed";

export const regulatoryRouter = router({
  // Get all milestones with computed status
  getMilestones: publicProcedure.query(() => {
    return EU_AI_ACT_MILESTONES.map((m) => ({
      ...m,
      status: getMilestoneStatus(m.applicationDate),
      daysUntil: getDaysUntil(m.applicationDate),
    }));
  }),

  // Get article-to-HOCS mapping with org's live scores overlaid
  getArticleMapping: protectedProcedure
    .input(z.object({ assessmentId: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      let scores: Record<string, number> = {};

      if (input.assessmentId) {
        const dimScores = await getDimensionScores(input.assessmentId);
        for (const ds of dimScores) {
          scores[ds.dimension] = ds.compositeScore;
        }
      }

      return ARTICLE_MAPPINGS.map((mapping) => {
        const dimensionDetails = mapping.dimensions.map((dim) => {
          const meta = DIMENSION_META[dim];
          const score = scores[dim];
          let readiness: "green" | "amber" | "red" | "no_data" = "no_data";
          if (score !== undefined) {
            if (score >= 37.5) readiness = "green"; // 75% of 50
            else if (score >= 30) readiness = "amber"; // 60% of 50
            else readiness = "red";
          }
          return {
            dimension: dim,
            label: meta?.label ?? dim,
            category: meta?.category ?? "structural_mediator",
            score: score ?? null,
            readiness,
          };
        });

        // Overall readiness for this article
        const scoredDims = dimensionDetails.filter((d) => d.score !== null);
        let articleReadiness: "green" | "amber" | "red" | "no_data" = "no_data";
        if (scoredDims.length > 0) {
          const allGreen = scoredDims.every((d) => d.readiness === "green");
          const anyRed = scoredDims.some((d) => d.readiness === "red");
          articleReadiness = allGreen ? "green" : anyRed ? "red" : "amber";
        }

        return {
          ...mapping,
          dimensionDetails,
          articleReadiness,
        };
      });
    }),

  // Get curated regulatory update feed
  getUpdates: publicProcedure.query(async () => {
    // Try DB first; fall back to static data
    try {
      const dbUpdates = await getRegulatorUpdates();
      if (dbUpdates.length > 0) return dbUpdates;
    } catch {
      // DB unavailable
    }
    // Return static curated updates
    return REGULATORY_UPDATES.map((u, i) => ({
      id: i + 1,
      externalId: u.id,
      publishedDate: new Date(u.date),
      title: u.title,
      summary: u.summary,
      url: u.url,
      tags: u.tags,
      relevance: u.relevance,
      createdAt: new Date(u.date),
    }));
  }),

  // Seed static updates to DB (admin only)
  seedUpdates: protectedProcedure.mutation(async ({ ctx }) => {
    if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
    for (const u of REGULATORY_UPDATES) {
      await upsertRegulatoryUpdate({
        externalId: u.id,
        publishedDate: new Date(u.date),
        title: u.title,
        summary: u.summary,
        url: u.url,
        tags: u.tags,
        relevance: u.relevance,
      });
    }
    return { seeded: REGULATORY_UPDATES.length };
  }),

  /**
   * Fetch live EU AI Act updates from the EU AI Act Tracker RSS feed.
   * Results are cached server-side for 1 hour.
   * Public procedure — no auth required.
   */
  getLiveFeed: publicProcedure.query(async () => {
    return fetchEuAiActLiveFeed();
  }),

  /**
   * Sync regulatory updates from a Notion database.
   * Admin-only. Requires NOTION_API_KEY and NOTION_REGULATORY_DB_ID secrets.
   */
  syncFromNotion: protectedProcedure
    .input(
      z.object({
        databaseId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      const result = await syncRegulatoryFromNotion(input.databaseId);
      return result;
    }),

  /**
   * Scaffold a new Notion database for regulatory updates.
   * Admin-only. Returns the new database ID and URL.
   */
  createNotionDatabase: protectedProcedure
    .input(
      z.object({
        parentPageId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      const db = await createRegulatoryNotionDatabase(input.parentPageId);
      return db;
    }),

  /**
   * Check Notion integration status (whether secrets are configured).
   */
  getNotionStatus: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
    return {
      hasApiKey: !!process.env.NOTION_API_KEY,
      hasDatabaseId: !!process.env.NOTION_REGULATORY_DB_ID,
      databaseId: process.env.NOTION_REGULATORY_DB_ID ?? null,
    };
  }),
});
