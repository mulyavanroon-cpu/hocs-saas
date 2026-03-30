/**
 * Platform Admin router — admin-only procedures for managing organisations.
 *
 * Access is restricted to users with the admin role.
 * This allows the TRAC team to lock/unlock subscription tiers for any client org
 * without needing direct database access.
 */
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import { ENV } from "../_core/env";
import { getDb, writePlatformAuditLog, getPlatformAuditLog, getNewsletterSubscribers, getRecentRegulatoryUpdates, getOrgMembersWithRegulatoryAlertsEnabled, logDigestSend, getDigestSendHistory } from "../db";
import { sendTierChangeNotification, sendPlatformInviteEmail, sendRegulatoryDigestEmail } from "../email";
import { dispatchWebhookEvent } from "../webhookDispatcher";
import { organizations, orgMembers, users, platformInvites } from "../../drizzle/schema";
import { eq, desc, count, inArray } from "drizzle-orm";
import { randomBytes } from "crypto";

// ─── Middleware: require admin role ──────────────────────────────────────────
const ownerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Platform admin access required.",
    });
  }
  return next({ ctx });
});

// ─── Subscription tier enum ───────────────────────────────────────────────────
const SUBSCRIPTION_TIERS = ["starter", "professional", "enterprise", "enterprise_plus"] as const;
type SubscriptionTier = (typeof SUBSCRIPTION_TIERS)[number];

const TIER_LABELS: Record<SubscriptionTier, string> = {
  starter: "Starter",
  professional: "Professional",
  enterprise: "Enterprise",
  enterprise_plus: "Enterprise+",
};

const TIER_FEATURES: Record<SubscriptionTier, string[]> = {
  starter: ["Up to 5 assessments", "Basic reporting", "5 HOCS dimensions"],
  professional: [
    "Unlimited assessments",
    "Board Report PDF",
    "Evidence Pack PDF",
    "Regulatory Intelligence",
    "Audit Log",
    "Benchmarking",
  ],
  enterprise: [
    "All Professional features",
    "Custom Questions",
    "Business Units",
    "ISO 42001 Gap Analysis PDF",
    "Discovery Service",
    "AI Insights",
  ],
  enterprise_plus: [
    "All Enterprise features",
    "Dedicated support",
    "Custom SLA",
    "White-label options",
    "API access",
  ],
};

export const platformAdminRouter = router({
  /**
   * List all organisations with member count, assessment count, and current tier.
   */
  listOrgs: ownerProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const orgs = await db
      .select({
        id: organizations.id,
        name: organizations.name,
        industry: organizations.industry,
        sizeBand: organizations.sizeBand,
        subscriptionTier: organizations.subscriptionTier,
        primaryContactEmail: organizations.primaryContactEmail,
        createdAt: organizations.createdAt,
      })
      .from(organizations)
      .orderBy(desc(organizations.createdAt));

    // Get member counts per org
    const memberCounts = await db
      .select({
        orgId: orgMembers.orgId,
        memberCount: count(orgMembers.userId),
      })
      .from(orgMembers)
      .groupBy(orgMembers.orgId);

    const memberCountMap: Record<number, number> = {};
    for (const mc of memberCounts) {
      memberCountMap[mc.orgId] = mc.memberCount;
    }

    return orgs.map((org) => ({
      ...org,
      memberCount: memberCountMap[org.id] ?? 0,
      tierLabel: TIER_LABELS[org.subscriptionTier as SubscriptionTier] ?? org.subscriptionTier,
      tierFeatures: TIER_FEATURES[org.subscriptionTier as SubscriptionTier] ?? [],
    }));
  }),

  /**
   * Get a single organisation's full details for the admin panel.
   */
  getOrg: ownerProcedure
    .input(z.object({ orgId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [org] = await db
        .select()
        .from(organizations)
        .where(eq(organizations.id, input.orgId))
        .limit(1);

      if (!org) throw new TRPCError({ code: "NOT_FOUND", message: "Organisation not found." });

      // Get members with user details
      const members = await db
        .select({
          userId: orgMembers.userId,
          orgRole: orgMembers.orgRole,
          joinedAt: orgMembers.createdAt,
          name: users.name,
          email: users.email,
        })
        .from(orgMembers)
        .innerJoin(users, eq(orgMembers.userId, users.id))
        .where(eq(orgMembers.orgId, input.orgId));

      return {
        ...org,
        tierLabel: TIER_LABELS[org.subscriptionTier as SubscriptionTier] ?? org.subscriptionTier,
        tierFeatures: TIER_FEATURES[org.subscriptionTier as SubscriptionTier] ?? [],
        members,
      };
    }),

  /**
   * Update an organisation's subscription tier.
   * This is the primary mechanism for locking/unlocking features per client.
   */
  updateTier: ownerProcedure
    .input(
      z.object({
        orgId: z.number(),
        tier: z.enum(SUBSCRIPTION_TIERS),
        reason: z.string().optional(), // Optional note for audit purposes
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Verify org exists
      const [org] = await db
        .select({ id: organizations.id, name: organizations.name, subscriptionTier: organizations.subscriptionTier })
        .from(organizations)
        .where(eq(organizations.id, input.orgId))
        .limit(1);

      if (!org) throw new TRPCError({ code: "NOT_FOUND", message: "Organisation not found." });

      const previousTier = org.subscriptionTier;

      // Update the tier
      await db
        .update(organizations)
        .set({ subscriptionTier: input.tier })
        .where(eq(organizations.id, input.orgId));

      console.log(
        `[PlatformAdmin] Tier updated: org=${org.name} (${input.orgId}) | ${previousTier} → ${input.tier} | by=${ctx.user.name} | reason=${input.reason ?? "none"}`
      );

      // Write to the platform audit log
      await writePlatformAuditLog({
        actorOpenId: ctx.user.openId,
        actorName: ctx.user.name ?? "Platform Owner",
        orgId: input.orgId,
        orgName: org.name,
        action: "tier_change",
        fromTier: previousTier,
        toTier: input.tier,
        note: input.reason ?? null,
      });

      // Fire-and-forget webhook dispatch for tier.changed event
      dispatchWebhookEvent(input.orgId, "tier.changed", {
        orgId: input.orgId,
        orgName: org.name,
        previousTier,
        newTier: input.tier,
        changedBy: ctx.user.name ?? "Platform Owner",
      }).catch(() => {});

      // Fire-and-forget email notification to info@theraicenter.org
      sendTierChangeNotification({
        orgName: org.name,
        orgId: input.orgId,
        fromTier: previousTier,
        toTier: input.tier,
        actorName: ctx.user.name ?? "Platform Owner",
        reason: input.reason ?? null,
        changedAt: new Date(),
        adminUrl: `${ENV.oAuthServerUrl ? "https://" + ENV.oAuthServerUrl.replace(/^https?:\/\//, "") : "https://hocs.theraicenter.org"}/dashboard/platform-admin`,
      }).catch((err) =>
        console.error("[PlatformAdmin] Tier-change email failed (non-fatal):", err)
      );

      return {
        success: true,
        orgId: input.orgId,
        orgName: org.name,
        previousTier,
        newTier: input.tier,
        newTierLabel: TIER_LABELS[input.tier],
        newTierFeatures: TIER_FEATURES[input.tier],
      };
    }),

  /**
   * Update an organisation's primary contact email.
   */
  updateContactEmail: ownerProcedure
    .input(
      z.object({
        orgId: z.number(),
        email: z.string().email(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await db
        .update(organizations)
        .set({ primaryContactEmail: input.email })
        .where(eq(organizations.id, input.orgId));

      return { success: true };
    }),

  /**
   * Retrieve the platform audit log (most recent first).
   * Shows all tier changes made by the platform owner.
   */
  getAuditLog: ownerProcedure
    .input(z.object({ limit: z.number().min(1).max(500).default(200) }))
    .query(async ({ input }) => {
      return getPlatformAuditLog(input.limit);
    }),

  /**
   * Returns the tier feature matrix for display in the admin panel.
   */
  getTierMatrix: ownerProcedure.query(() => {
    return SUBSCRIPTION_TIERS.map((tier) => ({
      tier,
      label: TIER_LABELS[tier],
      features: TIER_FEATURES[tier],
    }));
  }),

  /**
   * Retrieve all newsletter/changelog subscribers for the admin view.
   */
  getNewsletterSubscribers: ownerProcedure.query(async () => {
    return getNewsletterSubscribers();
  }),

  // ─── Platform Invites ─────────────────────────────────────────────────────

  /**
   * Send platform invitations to a list of email addresses.
   * Deduplicates against existing pending invites.
   */
  sendInvites: ownerProcedure
    .input(
      z.object({
        emails: z.array(z.string().email()).min(1).max(500),
        personalNote: z.string().max(500).optional(),
        origin: z.string().url(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

      // Deduplicate: skip emails that already have any invite record
      const existing = await db
        .select({ email: platformInvites.email })
        .from(platformInvites)
        .where(inArray(platformInvites.email, input.emails));
      const existingEmails = new Set(existing.map((r: { email: string }) => r.email.toLowerCase()));

      const toSend = input.emails.filter((e) => !existingEmails.has(e.toLowerCase()));
      if (toSend.length === 0) {
        return { sent: 0, skipped: input.emails.length, errors: [] };
      }

      let sent = 0;
      const errors: string[] = [];

      for (const email of toSend) {
        const token = randomBytes(32).toString("hex");
        const inviteUrl = `${input.origin}/accept-invite?token=${token}`;
        try {
          await db.insert(platformInvites).values({
            email,
            token,
            status: "pending",
            invitedByUserId: ctx.user.id,
            invitedByName: ctx.user.name ?? ctx.user.email ?? "The HOCS Team",
            personalNote: input.personalNote ?? null,
            expiresAt,
          });
          const result = await sendPlatformInviteEmail({
            toEmail: email,
            inviteUrl,
            inviterName: ctx.user.name ?? "The HOCS Team",
            personalNote: input.personalNote,
            expiresAt,
          });
          if (result.success) {
            sent++;
          } else {
            errors.push(`${email}: ${result.error}`);
          }
        } catch (err) {
          errors.push(`${email}: ${err instanceof Error ? err.message : String(err)}`);
        }
      }

      return { sent, skipped: existingEmails.size, errors };
    }),

  /**
   * List all platform invites (most recent first).
   */
  listInvites: ownerProcedure
    .input(z.object({ limit: z.number().min(1).max(500).default(200) }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      return db
        .select()
        .from(platformInvites)
        .orderBy(desc(platformInvites.sentAt))
        .limit(input.limit);
    }),

  /**
   * Resend a platform invite by ID (resets token and expiry).
   */
  resendInvite: ownerProcedure
    .input(z.object({ inviteId: z.number(), origin: z.string().url() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [invite] = await db
        .select()
        .from(platformInvites)
        .where(eq(platformInvites.id, input.inviteId))
        .limit(1);
      if (!invite) throw new TRPCError({ code: "NOT_FOUND", message: "Invite not found." });

      const token = randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      const inviteUrl = `${input.origin}/accept-invite?token=${token}`;

      await db
        .update(platformInvites)
        .set({ token, status: "pending", expiresAt, sentAt: new Date() })
        .where(eq(platformInvites.id, input.inviteId));

      const result = await sendPlatformInviteEmail({
        toEmail: invite.email,
        inviteUrl,
        inviterName: ctx.user.name ?? "The HOCS Team",
        personalNote: invite.personalNote,
        expiresAt,
      });

      if (!result.success) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: result.error ?? "Failed to send email." });
      }
      return { success: true };
    }),

  /**
   * Delete a platform invite by ID.
   */
  deleteInvite: ownerProcedure
    .input(z.object({ inviteId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      await db.delete(platformInvites).where(eq(platformInvites.id, input.inviteId));
      return { success: true };
    }),

  // ─── Accept-Invite (public-facing) ──────────────────────────────────────────────

  /**
   * Validate a platform invite token (used by the /accept-invite page).
   * Returns invite details if valid, or a reason if not.
   */
  validateInviteToken: protectedProcedure
    .input(z.object({ token: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { valid: false as const, reason: "Service unavailable." };
      const [invite] = await db
        .select()
        .from(platformInvites)
        .where(eq(platformInvites.token, input.token))
        .limit(1);
      if (!invite) return { valid: false as const, reason: "This invitation link is invalid or has already been used." };
      if (invite.status === "accepted") return { valid: false as const, reason: "This invitation has already been accepted." };
      if (invite.status === "expired" || invite.expiresAt < new Date()) return { valid: false as const, reason: "This invitation has expired. Please ask the platform admin to resend it." };
      return {
        valid: true as const,
        email: invite.email,
        inviterName: invite.invitedByName,
        personalNote: invite.personalNote,
        expiresAt: invite.expiresAt,
      };
    }),

  /**
   * Accept a platform invite token (marks as accepted, requires auth).
   */
  acceptInviteToken: protectedProcedure
    .input(z.object({ token: z.string() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [invite] = await db
        .select()
        .from(platformInvites)
        .where(eq(platformInvites.token, input.token))
        .limit(1);
      if (!invite) throw new TRPCError({ code: "NOT_FOUND", message: "Invitation not found." });
      if (invite.status !== "pending") throw new TRPCError({ code: "BAD_REQUEST", message: "This invitation is no longer valid." });
      await db
        .update(platformInvites)
        .set({ status: "accepted", acceptedAt: new Date() })
        .where(eq(platformInvites.id, invite.id));
      return { success: true };
    }),

  // ─── User Management ────────────────────────────────────────────────────────────────

  /**
   * List all registered users with their platform roles.
   */
  listUsers: ownerProcedure
    .input(z.object({ search: z.string().optional(), limit: z.number().default(200) }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      const allUsers = await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
          loginMethod: users.loginMethod,
          createdAt: users.createdAt,
          lastSignedIn: users.lastSignedIn,
        })
        .from(users)
        .orderBy(desc(users.createdAt))
        .limit(input.limit);
      if (input.search) {
        const q = input.search.toLowerCase();
        return allUsers.filter(
          (u) => u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
        );
      }
      return allUsers;
    }),

  /**
   * Manually trigger the weekly regulatory digest email for all opted-in members.
   * Useful for testing and for sending an out-of-cycle digest.
   */
  sendRegulatoryDigest: ownerProcedure
    .input(z.object({ days: z.number().min(1).max(90).default(7) }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const updates = await getRecentRegulatoryUpdates(input.days);
      if (updates.length === 0) {
        return { sent: 0, skipped: 0, reason: "No regulatory updates found in the specified period." };
      }

      const orgs = await db
        .select({ id: organizations.id, name: organizations.name })
        .from(organizations);

      const weekLabel = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
      const weekLabelFull = `Week of ${weekLabel}`;

      let sent = 0;
      let skipped = 0;

      for (const org of orgs) {
        const enabledEmails = await getOrgMembersWithRegulatoryAlertsEnabled(org.id);
        if (enabledEmails.length === 0) { skipped++; continue; }

        const members = await db
          .select({ email: users.email, name: users.name })
          .from(orgMembers)
          .innerJoin(users, eq(orgMembers.userId, users.id))
          .where(eq(orgMembers.orgId, org.id));

        const nameMap = new Map(members.map((m) => [m.email ?? "", m.name]));

        for (const email of enabledEmails) {
          const toName = nameMap.get(email) ?? null;
          const result = await sendRegulatoryDigestEmail({
            toEmail: email,
            toName,
            weekLabel: weekLabelFull,
            items: updates.map((u) => ({
              title: u.title,
              summary: u.summary ?? null,
              url: u.url ?? null,
              relevance: u.relevance as "critical" | "important" | "monitor",
              publishedDate: new Date(u.publishedDate),
            })),
            dashboardUrl: `https://hocs.theraicenter.org/dashboard/${org.id}/regulatory`,
          });
          if (result.success) sent++;
        }
      }

      if (sent > 0) {
        await logDigestSend({
          triggeredBy: "manual",
          triggeredByUserId: null,
          lookbackDays: input.days,
          recipientCount: sent,
          updateCount: updates.length,
          sentAt: Date.now(),
        }).catch(() => {/* non-fatal */});
      }

      return { sent, skipped, updates: updates.length };
    }),

  /**
   * Returns the last 20 digest send records for the send history table.
   */
  getDigestSendHistory: ownerProcedure
    .query(async () => {
      const rows = await getDigestSendHistory(20);
      return rows.map((r) => ({
        id: r.id,
        triggeredBy: r.triggeredBy,
        lookbackDays: r.lookbackDays,
        recipientCount: r.recipientCount,
        updateCount: r.updateCount,
        sentAt: r.sentAt,
      }));
    }),

  /**
   * Preview the regulatory digest email HTML for a given lookback window.
   * Returns the rendered HTML string so the admin can review it in a modal
   * before triggering a live send.
   */
  previewRegulatoryDigest: ownerProcedure
    .input(z.object({ days: z.number().min(1).max(90).default(7) }))
    .query(async ({ input }) => {
      const updates = await getRecentRegulatoryUpdates(input.days);
      const weekLabel = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
      const weekLabelFull = `Week of ${weekLabel}`;

      // Build a representative preview using a placeholder recipient
      const { buildRegulatoryDigestHtmlForPreview } = await import("../email");
      const html = buildRegulatoryDigestHtmlForPreview({
        toEmail: "preview@theraicenter.org",
        toName: "Preview Recipient",
        weekLabel: weekLabelFull,
        items: updates.map((u) => ({
          title: u.title,
          summary: u.summary ?? null,
          url: u.url ?? null,
          relevance: u.relevance as "critical" | "important" | "monitor",
          publishedDate: new Date(u.publishedDate),
        })),
        dashboardUrl: "https://hocs.theraicenter.org/dashboard/1/regulatory",
        unsubscribeUrl: "https://hocs.theraicenter.org/unsubscribe?token=preview-token",
      });

      return { html, updateCount: updates.length, weekLabel: weekLabelFull };
    }),

  /**
   * Promote or demote a user's platform role.
   * Prevents self-demotion to avoid accidental lockout.
   */
  setUserRole: ownerProcedure
    .input(z.object({ userId: z.number(), role: z.enum(["user", "admin"]) }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      if (input.userId === ctx.user.id && input.role !== "admin") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot remove your own admin role." });
      }
      const [target] = await db.select({ id: users.id, name: users.name }).from(users).where(eq(users.id, input.userId)).limit(1);
      if (!target) throw new TRPCError({ code: "NOT_FOUND", message: "User not found." });
      await db.update(users).set({ role: input.role }).where(eq(users.id, input.userId));
      return { success: true, userId: input.userId, role: input.role, name: target.name };
    }),
});
