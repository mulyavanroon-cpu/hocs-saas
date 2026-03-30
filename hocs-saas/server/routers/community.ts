/**
 * Community and Peer Learning Router (3.4.3)
 *
 * Three sub-modules:
 * 1. Forum — anonymous peer benchmarking discussions, moderated before publication
 * 2. Library — curated best practice items (case studies, templates, frameworks, guides)
 * 3. Learning — structured pathways with completion tracking tied to HOCS dimensions
 *
 * Privacy architecture:
 * - authorToken = SHA-256(userId + communitySalt) — one-way, non-reversible
 * - No userId, orgId, org name, user name, or email is ever stored or returned in forum context
 * - Posts and replies are held in "pending" status until a platform admin approves them
 * - Only industry + sizeBand (from the user's org) are shown as contextual signals
 * - Learning progress is scoped strictly to the authenticated user (ctx.user.id)
 */

import { z } from "zod";
import { createHash } from "crypto";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../_core/trpc";
import { ENV } from "../_core/env";
import {
  createCommunityPost,
  listCommunityPosts,
  getCommunityPostById,
  moderateCommunityPost,
  createCommunityReply,
  listCommunityReplies,
  upsertCommunityReaction,
  getReactionCounts,
  listBestPracticeItems,
  getBestPracticeItemById,
  createBestPracticeItem,
  updateBestPracticeItem,
  listPublishedLearningPathways,
  getLearningPathwayById,
  getLearningModulesByIds,
  getLearningModuleById,
  getUserLearningProgress,
  markModuleComplete,
  createLearningModule,
  createLearningPathway,
  listAllLearningModules,
  listAllPublishedModules,
  getOrganizationById,
  getUserOrgRole,
} from "../db";

// ─── Privacy helpers ──────────────────────────────────────────────────────────

/**
 * Derives a one-way author token from a userId.
 * The token is deterministic (same user always gets the same token) but
 * non-reversible — it is impossible to recover the userId from the token.
 * The communitySalt (from env) prevents rainbow-table attacks.
 */
function deriveAuthorToken(userId: number): string {
  return createHash("sha256")
    .update(`${userId}:${ENV.communitySalt}`)
    .digest("hex");
}

/**
 * Checks whether a given authorToken belongs to the current user.
 * Used to allow users to identify their own posts (e.g. for edit/delete).
 */
function isOwnToken(userId: number, token: string): boolean {
  return deriveAuthorToken(userId) === token;
}

/**
 * Builds the anonymous author label shown to peers.
 * Format: "Governance Professional · [Industry] · [Size Band]"
 * Never includes org name, user name, or any identifying information.
 */
function buildAuthorLabel(industry?: string | null, sizeBand?: string | null): string {
  const parts = ["Governance Professional"];
  if (industry) parts.push(industry);
  if (sizeBand) {
    const sizeLabels: Record<string, string> = {
      micro: "Micro Organisation",
      small: "Small Organisation",
      medium: "Medium Organisation",
      large: "Large Organisation",
      enterprise: "Enterprise",
    };
    parts.push(sizeLabels[sizeBand] ?? sizeBand);
  }
  return parts.join(" · ");
}

// ─── Admin guard ──────────────────────────────────────────────────────────────

async function requirePlatformAdmin(userId: number, orgId: number) {
  const role = await getUserOrgRole(userId, orgId);
  if (role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Platform admin access required." });
  }
}

// ─── Router ───────────────────────────────────────────────────────────────────

export const communityRouter = router({

  // ── Forum ───────────────────────────────────────────────────────────────────

  /**
   * Create a new forum post.
   * The user's identity is anonymised before storage — only industry + sizeBand
   * from their organisation profile are stored as contextual signals.
   * All posts start in "pending" status and must be approved by a platform admin.
   */
  createPost: protectedProcedure
    .input(z.object({
      orgId: z.number(),
      dimension: z.string().optional(),
      title: z.string().min(10).max(200),
      body: z.string().min(20).max(5000),
    }))
    .mutation(async ({ ctx, input }) => {
      // Fetch org context for anonymous author label (industry + sizeBand only)
      const org = await getOrganizationById(input.orgId);
      const authorToken = deriveAuthorToken(ctx.user.id);

      const id = await createCommunityPost({
        authorToken,
        authorIndustry: org?.industry ?? undefined,
        authorSizeBand: org?.sizeBand ?? undefined,
        dimension: input.dimension,
        title: input.title,
        body: input.body,
      });

      return {
        id,
        message: "Your post has been submitted for moderation. It will appear once approved by our team.",
      };
    }),

  /**
   * List approved forum posts.
   * Returns anonymised author labels — never userId, orgId, or org name.
   */
  listPosts: protectedProcedure
    .input(z.object({
      dimension: z.string().optional(),
      limit: z.number().min(1).max(50).default(20),
      offset: z.number().min(0).default(0),
    }))
    .query(async ({ ctx, input }) => {
      const posts = await listCommunityPosts({
        dimension: input.dimension,
        status: "approved",
        limit: input.limit,
        offset: input.offset,
      });

      return posts.map((p) => ({
        id: p.id,
        dimension: p.dimension,
        title: p.title,
        body: p.body,
        authorLabel: buildAuthorLabel(p.authorIndustry, p.authorSizeBand),
        isOwnPost: isOwnToken(ctx.user.id, p.authorToken),
        createdAt: p.createdAt,
        // authorToken is NOT included in the response
      }));
    }),

  /**
   * Get a single approved post with its approved replies and reaction counts.
   */
  getPost: protectedProcedure
    .input(z.object({ postId: z.number() }))
    .query(async ({ ctx, input }) => {
      const post = await getCommunityPostById(input.postId);
      if (!post || post.status !== "approved") {
        throw new TRPCError({ code: "NOT_FOUND", message: "Post not found." });
      }

      const [replies, reactions] = await Promise.all([
        listCommunityReplies(input.postId),
        getReactionCounts(input.postId),
      ]);

      return {
        id: post.id,
        dimension: post.dimension,
        title: post.title,
        body: post.body,
        authorLabel: buildAuthorLabel(post.authorIndustry, post.authorSizeBand),
        isOwnPost: isOwnToken(ctx.user.id, post.authorToken),
        createdAt: post.createdAt,
        reactions,
        replies: replies.map((r) => ({
          id: r.id,
          body: r.body,
          authorLabel: buildAuthorLabel(r.authorIndustry, r.authorSizeBand),
          isOwnReply: isOwnToken(ctx.user.id, r.authorToken),
          createdAt: r.createdAt,
        })),
      };
    }),

  /**
   * Add a reply to an approved post.
   * Replies are also held in "pending" status until approved.
   */
  createReply: protectedProcedure
    .input(z.object({
      orgId: z.number(),
      postId: z.number(),
      body: z.string().min(10).max(2000),
    }))
    .mutation(async ({ ctx, input }) => {
      const post = await getCommunityPostById(input.postId);
      if (!post || post.status !== "approved") {
        throw new TRPCError({ code: "NOT_FOUND", message: "Post not found." });
      }

      const org = await getOrganizationById(input.orgId);
      const authorToken = deriveAuthorToken(ctx.user.id);

      const id = await createCommunityReply({
        postId: input.postId,
        authorToken,
        authorIndustry: org?.industry ?? undefined,
        authorSizeBand: org?.sizeBand ?? undefined,
        body: input.body,
      });

      return {
        id,
        message: "Your reply has been submitted for moderation.",
      };
    }),

  /**
   * React to a post (helpful / insightful). Idempotent — reacting twice is a no-op.
   */
  react: protectedProcedure
    .input(z.object({
      postId: z.number().optional(),
      replyId: z.number().optional(),
      type: z.enum(["helpful", "insightful"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const authorToken = deriveAuthorToken(ctx.user.id);
      await upsertCommunityReaction({
        postId: input.postId,
        replyId: input.replyId,
        authorToken,
        type: input.type,
      });
      return { success: true };
    }),

  /**
   * List posts pending moderation (platform admin only).
   */
  listPending: protectedProcedure
    .input(z.object({ orgId: z.number() }))
    .query(async ({ ctx, input }) => {
      await requirePlatformAdmin(ctx.user.id, input.orgId);
      const posts = await listCommunityPosts({ status: "pending", limit: 50 });
      return posts.map((p) => ({
        id: p.id,
        dimension: p.dimension,
        title: p.title,
        body: p.body,
        authorLabel: buildAuthorLabel(p.authorIndustry, p.authorSizeBand),
        createdAt: p.createdAt,
        // authorToken NOT included even for admins — moderation is content-based, not identity-based
      }));
    }),

  /**
   * Approve or reject a post (platform admin only).
   */
  moderatePost: protectedProcedure
    .input(z.object({
      orgId: z.number(),
      postId: z.number(),
      status: z.enum(["approved", "rejected"]),
      moderatorNote: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      await requirePlatformAdmin(ctx.user.id, input.orgId);
      await moderateCommunityPost(input.postId, input.status, input.moderatorNote);
      return { success: true };
    }),

  // ── Best Practice Library ────────────────────────────────────────────────────

  /**
   * List published best practice items. Supports filtering by dimension, category,
   * industry, and free-text search across title/summary/tags.
   */
  listLibrary: protectedProcedure
    .input(z.object({
      dimension: z.string().optional(),
      category: z.enum(["case_study", "template", "framework", "guide"]).optional(),
      industry: z.string().optional(),
      search: z.string().optional(),
      limit: z.number().min(1).max(50).default(20),
      offset: z.number().min(0).default(0),
    }))
    .query(async ({ input }) => {
      const items = await listBestPracticeItems({
        dimension: input.dimension,
        category: input.category,
        industry: input.industry,
        search: input.search,
        limit: input.limit,
        offset: input.offset,
      });

      // Return summary view — body is only returned in getLibraryItem
      return items.map((item) => ({
        id: item.id,
        title: item.title,
        summary: item.summary,
        dimension: item.dimension,
        category: item.category,
        industry: item.industry,
        sizeBand: item.sizeBand,
        tags: item.tags ? JSON.parse(item.tags) : [],
        authorLabel: item.authorLabel,
        publishedAt: item.publishedAt,
      }));
    }),

  /**
   * Get full detail of a single best practice item (including body content).
   */
  getLibraryItem: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const item = await getBestPracticeItemById(input.id);
      if (!item || !item.publishedAt) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Item not found." });
      }
      return {
        ...item,
        tags: item.tags ? JSON.parse(item.tags) : [],
      };
    }),

  /**
   * Create a best practice item (platform admin only).
   */
  createLibraryItem: protectedProcedure
    .input(z.object({
      orgId: z.number(),
      title: z.string().min(5).max(255),
      summary: z.string().min(10).max(500),
      body: z.string().min(20),
      dimension: z.string().optional(),
      category: z.enum(["case_study", "template", "framework", "guide"]).default("guide"),
      industry: z.string().optional(),
      sizeBand: z.string().optional(),
      tags: z.array(z.string()).default([]),
      authorLabel: z.string().optional(),
      publish: z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      await requirePlatformAdmin(ctx.user.id, input.orgId);
      const id = await createBestPracticeItem({
        title: input.title,
        summary: input.summary,
        body: input.body,
        dimension: input.dimension ?? null,
        category: input.category,
        industry: input.industry ?? null,
        sizeBand: input.sizeBand ?? null,
        tags: JSON.stringify(input.tags),
        authorLabel: input.authorLabel ?? null,
        publishedAt: input.publish ? Math.floor(Date.now() / 1000) : null,
      } as any);
      return { id };
    }),

  /**
   * Update a best practice item (platform admin only).
   */
  updateLibraryItem: protectedProcedure
    .input(z.object({
      orgId: z.number(),
      id: z.number(),
      title: z.string().min(5).max(255).optional(),
      summary: z.string().min(10).max(500).optional(),
      body: z.string().min(20).optional(),
      dimension: z.string().optional(),
      category: z.enum(["case_study", "template", "framework", "guide"]).optional(),
      industry: z.string().optional(),
      sizeBand: z.string().optional(),
      tags: z.array(z.string()).optional(),
      authorLabel: z.string().optional(),
      publish: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      await requirePlatformAdmin(ctx.user.id, input.orgId);
      const { orgId, id, tags, publish, ...rest } = input;
      await updateBestPracticeItem(id, {
        ...rest,
        tags: tags ? JSON.stringify(tags) : undefined,
        publishedAt: publish === true ? Math.floor(Date.now() / 1000) : publish === false ? null : undefined,
      } as any);
      return { success: true };
    }),

  // ── Learning Pathways ────────────────────────────────────────────────────────

  /**
   * List all published learning pathways with the current user's completion overlay.
   * Progress is strictly scoped to ctx.user.id — no cross-user data is returned.
   */
  listPathways: protectedProcedure
    .query(async ({ ctx }) => {
      const [pathways, progress] = await Promise.all([
        listPublishedLearningPathways(),
        getUserLearningProgress(ctx.user.id),
      ]);

      const completedModuleIds = new Set(progress.map((p) => p.moduleId));

      return pathways.map((pathway) => {
        const moduleIds: number[] = JSON.parse(pathway.moduleIds || "[]");
        const completedCount = moduleIds.filter((id) => completedModuleIds.has(id)).length;
        const totalCount = moduleIds.length;
        const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

        return {
          id: pathway.id,
          title: pathway.title,
          description: pathway.description,
          dimensions: JSON.parse(pathway.dimensions || "[]"),
          targetRole: pathway.targetRole,
          estimatedMinutes: pathway.estimatedMinutes,
          moduleCount: totalCount,
          completedCount,
          progressPct,
          isComplete: completedCount === totalCount && totalCount > 0,
          publishedAt: pathway.publishedAt,
        };
      });
    }),

  /**
   * Get a single pathway with its modules and the user's completion state per module.
   */
  getPathway: protectedProcedure
    .input(z.object({ pathwayId: z.number() }))
    .query(async ({ ctx, input }) => {
      const pathway = await getLearningPathwayById(input.pathwayId);
      if (!pathway || !pathway.publishedAt) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Pathway not found." });
      }

      const moduleIds: number[] = JSON.parse(pathway.moduleIds || "[]");
      const [modules, progress] = await Promise.all([
        getLearningModulesByIds(moduleIds),
        getUserLearningProgress(ctx.user.id),
      ]);

      const completedMap = new Map(progress.map((p) => [p.moduleId, p]));

      // Sort modules by the order defined in pathway.moduleIds
      const orderedModules = moduleIds
        .map((id) => modules.find((m) => m.id === id))
        .filter(Boolean)
        .map((m) => {
          const prog = completedMap.get(m!.id);
          return {
            id: m!.id,
            title: m!.title,
            description: m!.description,
            dimension: m!.dimension,
            estimatedMinutes: m!.estimatedMinutes,
            contentBlocks: JSON.parse(m!.contentBlocks || "[]"),
            sortOrder: m!.sortOrder,
            isComplete: !!prog,
            completedAt: prog?.completedAt ?? null,
            score: prog?.score ?? null,
          };
        });

      return {
        id: pathway.id,
        title: pathway.title,
        description: pathway.description,
        dimensions: JSON.parse(pathway.dimensions || "[]"),
        targetRole: pathway.targetRole,
        estimatedMinutes: pathway.estimatedMinutes,
        modules: orderedModules,
      };
    }),

  /**
   * Mark a learning module as complete for the current user.
   * Progress is recorded with a timestamp and optional quiz score.
   */
  completeModule: protectedProcedure
    .input(z.object({
      moduleId: z.number(),
      pathwayId: z.number().optional(),
      score: z.number().min(0).max(100).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify the module exists
      const module = await getLearningModuleById(input.moduleId);
      if (!module) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Module not found." });
      }

      const id = await markModuleComplete(
        ctx.user.id,
        input.moduleId,
        input.pathwayId,
        input.score
      );

      return { id, alreadyCompleted: id === 0 };
    }),

  /**
   * Get the current user's learning progress across all pathways.
   * Strictly scoped to ctx.user.id.
   */
  getProgress: protectedProcedure
    .query(async ({ ctx }) => {
      const progress = await getUserLearningProgress(ctx.user.id);
      return progress.map((p) => ({
        moduleId: p.moduleId,
        pathwayId: p.pathwayId,
        completedAt: p.completedAt,
        score: p.score,
        // userId is NOT included in the response
      }));
    }),

  /**
   * Create a learning module (platform admin only).
   */
  createModule: protectedProcedure
    .input(z.object({
      orgId: z.number(),
      title: z.string().min(5).max(255),
      description: z.string().min(10),
      dimension: z.string(),
      estimatedMinutes: z.number().min(1).max(480).default(15),
      contentBlocks: z.array(z.object({
        type: z.enum(["text", "video_url", "quiz", "resource_link"]),
        content: z.string(),
        title: z.string().optional(),
      })).default([]),
      sortOrder: z.number().default(0),
      publish: z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      await requirePlatformAdmin(ctx.user.id, input.orgId);
      const id = await createLearningModule({
        title: input.title,
        description: input.description,
        dimension: input.dimension,
        estimatedMinutes: input.estimatedMinutes,
        contentBlocks: JSON.stringify(input.contentBlocks),
        sortOrder: input.sortOrder,
        publishedAt: input.publish ? Math.floor(Date.now() / 1000) : null,
      } as any);
      return { id };
    }),

  /**
   * Create a learning pathway (platform admin only).
   */
  createPathway: protectedProcedure
    .input(z.object({
      orgId: z.number(),
      title: z.string().min(5).max(255),
      description: z.string().min(10),
      dimensions: z.array(z.string()),
      moduleIds: z.array(z.number()),
      targetRole: z.string().optional(),
      estimatedMinutes: z.number().min(1).max(2400).default(60),
      publish: z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      await requirePlatformAdmin(ctx.user.id, input.orgId);
      const id = await createLearningPathway({
        title: input.title,
        description: input.description,
        dimensions: JSON.stringify(input.dimensions),
        moduleIds: JSON.stringify(input.moduleIds),
        targetRole: input.targetRole ?? null,
        estimatedMinutes: input.estimatedMinutes,
        publishedAt: input.publish ? Math.floor(Date.now() / 1000) : null,
      } as any);
      return { id };
    }),

  /**
   * List all learning modules (for admin pathway builder).
   */
  listModules: protectedProcedure
    .input(z.object({ orgId: z.number() }))
    .query(async ({ ctx, input }) => {
      await requirePlatformAdmin(ctx.user.id, input.orgId);
      return listAllLearningModules();
    }),

  /**
   * Get per-dimension learning progress for the current user.
   * Returns completed and total module counts per HOCS dimension.
   * Used by AssessmentResults to show a learning progress indicator.
   * Privacy: only ctx.user.id's own progress is returned.
   */
  getDimensionProgress: protectedProcedure
    .query(async ({ ctx }) => {
      const [allModules, progress] = await Promise.all([
        listAllPublishedModules(),
        getUserLearningProgress(ctx.user.id),
      ]);
      const completedModuleIds = new Set(progress.map((p) => p.moduleId));
      const dimensionMap: Record<string, { total: number; completed: number }> = {};
      for (const mod of allModules) {
        if (!dimensionMap[mod.dimension]) {
          dimensionMap[mod.dimension] = { total: 0, completed: 0 };
        }
        dimensionMap[mod.dimension].total++;
        if (completedModuleIds.has(mod.id)) {
          dimensionMap[mod.dimension].completed++;
        }
      }
      return Object.entries(dimensionMap).map(([dimension, counts]) => ({
        dimension,
        total: counts.total,
        completed: counts.completed,
        progressPct: counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0,
      }));
    }),
});
