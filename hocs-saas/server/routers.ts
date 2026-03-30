import { z } from "zod";
import { nanoid } from "nanoid";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { notifyOwner } from "./_core/notification";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import {
  createOrganization,
  getOrganizationById,
  getUserOrganizations,
  addOrgMember,
  getOrgMembers,
  getUserOrgRole,
  removeOrgMember,
  updateMemberRole,
  writeAuditLog,
  getAuditLog,
  markExpiredInvitations,
  createAssessment,
  getOrgAssessments,
  getAssessmentById,
  updateAssessmentStatus,
  incrementResponseCount,
  upsertResponse,
  getResponseByRespondentId,
  getAssessmentResponses,
  saveDimensionScores,
  getDimensionScores,
  saveAssessmentResult,
  getAssessmentResult,
  getOrgAssessmentHistory,
  saveRiskPatterns,
  getRiskPatterns,
  createActionPlan,
  getOrgActionPlans,
  updateActionPlan,
  createPulseSurvey,
  getOrgPulseSurveys,
  createInvitation,
  getInvitationByToken,
  acceptInvitation,
  getOrgInvitations,
  getBenchmarkData,
  getAllBenchmarks,
  getAvailableBenchmarkOptions,
  upsertUser,
  getUserByOpenId,
  getUserById,
  updateUserName,
  recordReportDownload,
  getUndownloadedReportCount,
  dismissOnboarding,
  getOnboardingStatus,
  getEnterpriseAuthConfig,
  updateEnterpriseAuthConfig,
  generateScimToken,
  getScheduledReports,
  createScheduledReport,
  toggleScheduledReport,
  deleteScheduledReport,
  getWebhooks,
  createWebhook,
  toggleWebhook,
  deleteWebhook,
  getPulseSchedule,
  upsertPulseSchedule,
  togglePulseScheduleEnabled,
  updatePulseScheduleNextRunDate,
  createApiKey,
  listApiKeys,
  revokeApiKey,
  createDemoRequest,
  listDemoRequests,
  updateDemoRequestStatus,
  getOrgRiskPatternHistory,
  logAIGeneration,
  listAllAIGenerationLogs,
  listAIGenerationLogs,
  countAIGenerationByFeature,
  markAIGenerationDownloaded,
  markAIGenerationAcknowledged,
  subscribeToNewsletter,
  subscribeToRegulatoryUpdates,
  createFriaAssessment,
  getOrgFriaAssessments,
  getFriaAssessmentById,
  updateFriaAssessment,
  deleteFriaAssessment,
  getFriaStats,
  getNotificationPrefs,
  updateNotificationPrefs,
  getOrgMemberByUnsubscribeToken,
  updateNotificationPrefs as _updateNotificationPrefs,
  getPlatformStats,
} from "./db";
import {
  scoreDimension,
  calculateOverallScore,
  detectRiskPatterns,
  getTopRecommendations,
  ACTION_LIBRARY,
} from "../shared/scoring";
import { DIMENSIONS, HOCS_INSTRUMENT, PULSE_ITEMS } from "../shared/hocsInstrument";
import { sendInvitationEmail, sendRoleChangeEmail, sendWelcomeEmail, sendDemoRequestNotification, sendFriaReviewerNotification, sendFriaCompletionNotification, buildPulseReminderHtml, sendUnsubscribeConfirmationEmail } from "./email";
import { regulatoryRouter } from "./routers/regulatory";
import { insightsRouter } from "./routers/insights";
import { boardReportRouter } from "./routers/boardReport";
import { evidencePackRouter } from "./routers/evidencePack";
import { discoveryRouter } from "./routers/discovery";
import { customQuestionsRouter } from "./routers/customQuestions";
import { businessUnitsRouter } from "./routers/businessUnits";
import { translationHandoffRouter } from "./routers/translationHandoff";
import { iso42001GapAnalysisRouter } from "./routers/iso42001GapAnalysis";
import { platformAdminRouter } from "./routers/platformAdmin";
import { demoSeederRouter } from "./routers/demoSeeder";
import { communityRouter } from "./routers/community";
import { reportsRouter } from "./routers/reports";
import { dispatchWebhookEvent } from "./webhookDispatcher";
import { supportRouter } from "./routers/support";

/// ─── Helper: tier checks ────────────────────────────────────────────────────
function isEnterpriseTier(tier: string | null | undefined): boolean {
  return tier === "enterprise" || tier === "enterprise_plus";
}

// ─── Helper: require org membership ──────────────────────────────────────────
async function requireOrgAccess(
  userId: number,
  orgId: number,
  minRole: "respondent" | "manager" | "admin" = "respondent"
) {
  const role = await getUserOrgRole(userId, orgId);
  if (!role) throw new TRPCError({ code: "FORBIDDEN", message: "Not a member of this organisation." });
  const roleOrder = { respondent: 0, manager: 1, admin: 2 };
  if (roleOrder[role] < roleOrder[minRole]) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Insufficient permissions." });
  }
  return role;
}

// ─── Scoring helper ───────────────────────────────────────────────────────────

function computeScores(completedResponses: any[]) {
  // Aggregate all responses into dimension scores
  const dimData: Record<string, { attitude: Record<string, number[]>; behaviour: Record<string, number[]> }> = {};

  for (const dim of DIMENSIONS) {
    dimData[dim] = { attitude: {}, behaviour: {} };
  }

  for (const resp of completedResponses) {
    const sections = {
      psychological_safety: resp.sectionB,
      growth_orientation: resp.sectionC,
      adaptive_flexibility: resp.sectionD,
      conscious_ownership: resp.sectionE,
      critical_engagement: resp.sectionF,
    };

    for (const [dim, sectionData] of Object.entries(sections)) {
      if (!sectionData) continue;
      const data = typeof sectionData === "string" ? JSON.parse(sectionData) : sectionData;
      for (const [itemId, value] of Object.entries(data as Record<string, number>)) {
        const isAttitude = !itemId.match(/1[1-4]$/); // items ending in 11-14 are behavioural
        if (isAttitude) {
          if (!dimData[dim].attitude[itemId]) dimData[dim].attitude[itemId] = [];
          dimData[dim].attitude[itemId].push(value as number);
        } else {
          if (!dimData[dim].behaviour[itemId]) dimData[dim].behaviour[itemId] = [];
          dimData[dim].behaviour[itemId].push(value as number);
        }
      }
    }
  }

  // Calculate mean per item, then score per dimension
  const dimensionScoreResults: Record<string, any> = {};
  const allMeans: Record<string, number> = {};

  for (const dim of DIMENSIONS) {
    const attitudeMeans: Record<string, number> = {};
    const behaviourMeans: Record<string, number> = {};

    for (const [itemId, values] of Object.entries(dimData[dim].attitude)) {
      attitudeMeans[itemId] = values.reduce((s, v) => s + v, 0) / values.length;
      allMeans[itemId] = attitudeMeans[itemId];
    }
    for (const [itemId, values] of Object.entries(dimData[dim].behaviour)) {
      behaviourMeans[itemId] = values.reduce((s, v) => s + v, 0) / values.length;
      allMeans[itemId] = behaviourMeans[itemId];
    }

    dimensionScoreResults[dim] = scoreDimension(dim as any, attitudeMeans, behaviourMeans);
  }

  const overall = calculateOverallScore(dimensionScoreResults as any, allMeans);
  const riskPatternsDetected = detectRiskPatterns(dimensionScoreResults as any);

  return { dimensionScoreResults, overall, riskPatternsDetected };
}

// ─── Routers ──────────────────────────────────────────────────────────────────

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    updateProfile: protectedProcedure
      .input(z.object({ name: z.string().min(1).max(100).trim() }))
      .mutation(async ({ ctx, input }) => {
        await updateUserName(ctx.user.id, input.name);
        return { success: true, name: input.name };
      }),
    getNotificationPrefs: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId);
        return getNotificationPrefs(ctx.user.id, input.orgId);
      }),
    updateNotificationPrefs: protectedProcedure
      .input(z.object({
        orgId: z.number(),
        pulseReminders: z.boolean(),
        regulatoryAlerts: z.boolean(),
      }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId);
        await updateNotificationPrefs(ctx.user.id, input.orgId, {
          pulseReminders: input.pulseReminders,
          regulatoryAlerts: input.regulatoryAlerts,
        });
        return { success: true };
      }),

    /**
     * One-click unsubscribe from regulatory digest emails.
     * Validates the token, sets regulatoryAlerts=false on the matching org member.
     * Public procedure — no auth required (token acts as the credential).
     */
    unsubscribeRegulatoryAlerts: publicProcedure
      .input(z.object({ token: z.string().min(1) }))
      .mutation(async ({ input }) => {
        const member = await getOrgMemberByUnsubscribeToken(input.token);
        if (!member) {
          throw new TRPCError({ code: "NOT_FOUND", message: "This unsubscribe link is invalid. It may have already been used or does not exist." });
        }
        if (member.expired) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "EXPIRED" });
        }
        // Fetch current prefs and preserve pulseReminders
        const currentPrefs = await getNotificationPrefs(member.userId, member.orgId);
        await updateNotificationPrefs(member.userId, member.orgId, {
          pulseReminders: currentPrefs.pulseReminders,
          regulatoryAlerts: false,
        });
        // Send confirmation email with one-click re-subscribe link
        const resubscribeUrl = `${process.env.VITE_OAUTH_PORTAL_URL ? "https://hocs.theraicenter.org" : "https://hocs.theraicenter.org"}/profile?tab=notifications`;
        sendUnsubscribeConfirmationEmail({
          toEmail: member.email,
          toName: member.name ?? null,
          resubscribeUrl,
        }).catch((err: unknown) => console.error("[auth] Unsubscribe confirmation email failed:", err));
        return { success: true };
      }),
  }),

  // ─── Organizations ──────────────────────────────────────────────────────────

  org: router({
    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(2),
          industry: z.string().optional(),
          sizeBand: z.string().optional(),
          subscriptionTier: z.string().optional(),
          primaryContactEmail: z.string().email().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await createOrganization(input);
        // Get the org just created
        const orgs = await getUserOrganizations(ctx.user.id);
        // Find the new one (most recent)
        const allOrgs = await getUserOrganizations(ctx.user.id);
        // We need to get the new org id - use a workaround
        const db = await import("./db").then((m) => m.getDb());
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const { organizations: orgsTable } = await import("../drizzle/schema");
        const { desc } = await import("drizzle-orm");
        const newOrg = await db
          .select()
          .from(orgsTable)
          .orderBy(desc(orgsTable.createdAt))
          .limit(1);
        if (newOrg[0]) {
          await addOrgMember(newOrg[0].id, ctx.user.id, "admin");
          // Fire-and-forget welcome email to the org creator
          if (ctx.user.email) {
            sendWelcomeEmail({
              orgName: newOrg[0].name,
              toEmail: ctx.user.email,
              toName: ctx.user.name ?? ctx.user.email,
              dashboardUrl: `https://hocs.theraicenter.org/dashboard/${newOrg[0].id}`,
            }).catch((e) => console.error("[Email] Welcome fire-and-forget error:", e));
          }
        }
        return newOrg[0];
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserOrganizations(ctx.user.id);
    }),

    get: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        const role = await requireOrgAccess(ctx.user.id, input.orgId, "respondent");
        const org = await getOrganizationById(input.orgId);
        if (!org) return undefined;
        // Privacy rule 5.3: primaryContactEmail and enterprise auth config are
        // restricted to manager+ only. Respondents receive only the public-safe subset.
        if (role === "respondent") {
          const { primaryContactEmail, ssoEnabled, ssoProvider, ssoEntityId, ssoSsoUrl, ssoCertificate, scimEnabled, scimToken, customRoles, ...publicFields } = org;
          return publicFields as typeof org;
        }
        return org;
      }),

    members: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        return getOrgMembers(input.orgId);
      }),

    myRole: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        return getUserOrgRole(ctx.user.id, input.orgId);
      }),

    removeMember: protectedProcedure
      .input(z.object({ orgId: z.number(), userId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        // Only admins can remove members
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        // Prevent self-removal
        if (ctx.user.id === input.userId) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot remove yourself from the organisation." });
        }
        // Fetch target user details for audit log
        const members = await getOrgMembers(input.orgId);
        const target = members.find((m) => m.member.userId === input.userId);
        const result = await removeOrgMember(input.orgId, input.userId);
        // Write audit log entry (non-fatal)
        writeAuditLog({
          orgId: input.orgId,
          actorId: ctx.user.id,
          actorName: ctx.user.name ?? undefined,
          targetUserId: input.userId,
          targetUserName: target?.user?.name ?? undefined,
          action: "member_removed",
          detail: `${ctx.user.name ?? "An admin"} removed ${target?.user?.name ?? "a member"} from the organisation.`,
          metadata: { removedUserEmail: target?.user?.email },
        }).catch((err) => console.error("[AuditLog] Write failed:", err));
        return result;
      }),

    auditLog: protectedProcedure
      .input(z.object({
        orgId: z.number(),
        limit: z.number().min(1).max(500).optional(),
        dateFrom: z.string().optional(),
        dateTo: z.string().optional(),
        actions: z.array(z.string()).optional(), // e.g. ["role_changed", "member_removed"]
      }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        const dateFrom = input.dateFrom ? new Date(input.dateFrom) : undefined;
        const dateTo = input.dateTo ? new Date(input.dateTo) : undefined;
        return getAuditLog(input.orgId, input.limit ?? 500, dateFrom, dateTo, input.actions);
      }),

    updateMemberRole: protectedProcedure
      .input(z.object({
        orgId: z.number(),
        userId: z.number(),
        newRole: z.enum(["admin", "manager", "respondent"]),
        origin: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Only admins can change roles
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        // Prevent changing your own role
        if (ctx.user.id === input.userId) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot change your own role." });
        }
        // Fetch the member's current role and user details before updating
        const org = await getOrganizationById(input.orgId);
        const members = await getOrgMembers(input.orgId);
        const target = members.find((m) => m.member.userId === input.userId);
        const oldRole = target?.member.orgRole ?? "respondent";
        const targetUser = target?.user;

        // Perform the role update
        const result = await updateMemberRole(input.orgId, input.userId, input.newRole);

        // Write audit log entry (non-fatal)
        writeAuditLog({
          orgId: input.orgId,
          actorId: ctx.user.id,
          actorName: ctx.user.name ?? undefined,
          targetUserId: input.userId,
          targetUserName: targetUser?.name ?? undefined,
          action: "role_changed",
          detail: `${ctx.user.name ?? "An admin"} changed ${targetUser?.name ?? "a member"}'s role from ${oldRole} to ${input.newRole}.`,
          metadata: { oldRole, newRole: input.newRole },
        }).catch((err) => console.error("[AuditLog] Write failed:", err));

        // Send notification email (non-fatal — role change is already committed)
        if (targetUser?.email) {
          const dashboardUrl = input.origin
            ? `${input.origin}/dashboard/${input.orgId}`
            : `https://hocs.theraicenter.org/dashboard/${input.orgId}`;
          sendRoleChangeEmail({
            to: targetUser.email,
            memberName: targetUser.name ?? targetUser.email,
            orgName: org?.name ?? "your organisation",
            oldRole,
            newRole: input.newRole,
            changedByName: ctx.user.name ?? "an administrator",
            dashboardUrl,
          }).catch((err) => console.error("[Email] Role-change email failed:", err));
        }

        return result;
      }),

    // ─── v5.16 Onboarding Checklist ──────────────────────────────────────────
    onboardingStatus: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "respondent");
        return getOnboardingStatus(input.orgId);
      }),

    dismissOnboarding: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        await dismissOnboarding(input.orgId);
        return { success: true };
      }),

    // ── Enterprise Auth & Access ──────────────────────────────────────────────
    getEnterpriseAuth: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        const org = await getOrganizationById(input.orgId);
        if (!isEnterpriseTier(org?.subscriptionTier)) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Enterprise tier required" });
        }
        return getEnterpriseAuthConfig(input.orgId);
      }),

    updateSsoConfig: protectedProcedure
      .input(z.object({
        orgId: z.number(),
        ssoEnabled: z.boolean(),
        ssoProvider: z.enum(["azure_ad", "okta", "onelogin", "google_workspace"]).nullable().optional(),
        ssoEntityId: z.string().max(512).nullable().optional(),
        ssoSsoUrl: z.string().url().max(512).nullable().optional(),
        ssoCertificate: z.string().nullable().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        const org = await getOrganizationById(input.orgId);
        if (!isEnterpriseTier(org?.subscriptionTier)) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Enterprise tier required" });
        }
        await updateEnterpriseAuthConfig(input.orgId, {
          ssoEnabled: input.ssoEnabled ? 1 : 0,
          ssoProvider: input.ssoProvider ?? null,
          ssoEntityId: input.ssoEntityId ?? null,
          ssoSsoUrl: input.ssoSsoUrl ?? null,
          ssoCertificate: input.ssoCertificate ?? null,
        });
        await writeAuditLog({ orgId: input.orgId, actorId: ctx.user.id, action: "org_settings_updated", detail: `SSO config updated: enabled=${input.ssoEnabled}, provider=${input.ssoProvider}` });
        return { success: true };
      }),

    updateRbacModel: protectedProcedure
      .input(z.object({
        orgId: z.number(),
        rbacModel: z.enum(["standard", "enterprise"]),
        customRoles: z.array(z.object({
          id: z.string(),
          name: z.string(),
          description: z.string().optional(),
          permissions: z.array(z.string()),
        })).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        const org = await getOrganizationById(input.orgId);
        if (!isEnterpriseTier(org?.subscriptionTier)) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Enterprise tier required" });
        }
        await updateEnterpriseAuthConfig(input.orgId, {
          rbacModel: input.rbacModel,
          customRoles: input.customRoles ?? null,
        });
        await writeAuditLog({ orgId: input.orgId, actorId: ctx.user.id, action: "org_settings_updated", detail: `RBAC model updated: ${input.rbacModel}` });
        return { success: true };
      }),

    rotateScimToken: protectedProcedure
      .input(z.object({ orgId: z.number(), enable: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        const org = await getOrganizationById(input.orgId);
        if (org?.subscriptionTier !== "enterprise_plus") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Enterprise+ tier required for SCIM 2.0" });
        }
        if (!input.enable) {
          await updateEnterpriseAuthConfig(input.orgId, { scimEnabled: 0, scimToken: null });
          return { token: null };
        }
        const token = await generateScimToken(input.orgId);
        await updateEnterpriseAuthConfig(input.orgId, { scimEnabled: 1 });
        await writeAuditLog({ orgId: input.orgId, actorId: ctx.user.id, action: "org_settings_updated", detail: "SCIM 2.0 token rotated" });
        return { token };
      }),
  }),

  // ─── Assessments ────────────────────────────────────────────────────────────

  assessment: router({
    create: protectedProcedure
      .input(
        z.object({
          orgId: z.number(),
          title: z.string().min(2),
          type: z.enum(["full", "pulse", "event_triggered"]).default("full"),
          targetCount: z.number().optional(),
          language: z.enum(["en", "de", "fr", "nl", "es", "it"]).default("en"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        return createAssessment({ ...input, createdBy: ctx.user.id });
      }),

    list: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        return getOrgAssessments(input.orgId);
      }),

    get: protectedProcedure
      .input(z.object({ assessmentId: z.number() }))
      .query(async ({ ctx, input }) => {
        const assessment = await getAssessmentById(input.assessmentId);
        if (!assessment) throw new TRPCError({ code: "NOT_FOUND" });
        await requireOrgAccess(ctx.user.id, assessment.orgId, "respondent");
        return assessment;
      }),

    activate: protectedProcedure
      .input(z.object({ assessmentId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const assessment = await getAssessmentById(input.assessmentId);
        if (!assessment) throw new TRPCError({ code: "NOT_FOUND" });
        await requireOrgAccess(ctx.user.id, assessment.orgId, "admin");
        await updateAssessmentStatus(input.assessmentId, "active");
        return { success: true };
      }),

    close: protectedProcedure
      .input(z.object({ assessmentId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const assessment = await getAssessmentById(input.assessmentId);
        if (!assessment) throw new TRPCError({ code: "NOT_FOUND" });
        await requireOrgAccess(ctx.user.id, assessment.orgId, "admin");
        await updateAssessmentStatus(input.assessmentId, "closed");
        return { success: true };
      }),

    // Get the full instrument for an assessment
    getInstrument: publicProcedure
      .input(z.object({ assessmentId: z.number(), respondentToken: z.string() }))
      .query(async ({ input }) => {
        const assessment = await getAssessmentById(input.assessmentId);
        if (!assessment || assessment.status !== "active") {
          throw new TRPCError({ code: "NOT_FOUND", message: "Assessment not found or not active." });
        }
        // Get partial save if exists
        const existing = await getResponseByRespondentId(input.assessmentId, input.respondentToken);
        return {
          assessment,
          instrument: HOCS_INSTRUMENT,
          partialSave: existing,
        };
      }),

    // Calculate scores for an assessment
    calculateScores: protectedProcedure
      .input(z.object({ assessmentId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const assessment = await getAssessmentById(input.assessmentId);
        if (!assessment) throw new TRPCError({ code: "NOT_FOUND" });
        await requireOrgAccess(ctx.user.id, assessment.orgId, "manager");

        const completedResponses = await getAssessmentResponses(input.assessmentId);
        if (completedResponses.length === 0) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "No completed responses yet." });
        }

        const { dimensionScoreResults, overall, riskPatternsDetected } = computeScores(completedResponses);

        // Save dimension scores
        const scoresToSave = DIMENSIONS.map((dim) => ({
          dimension: dim,
          attitudeScore: dimensionScoreResults[dim].attitudeScore,
          behaviourScore: dimensionScoreResults[dim].behaviourScore,
          compositeScore: dimensionScoreResults[dim].compositeScore,
          classification: dimensionScoreResults[dim].classification,
          itemMeans: dimensionScoreResults[dim].itemMeans,
        }));
        await saveDimensionScores(input.assessmentId, assessment.orgId, scoresToSave);

        // Save overall result
        await saveAssessmentResult({
          assessmentId: input.assessmentId,
          orgId: assessment.orgId,
          overallScore: overall.overallScore,
          maturityLevel: overall.maturityLevel,
          psychologicalSafetyScore: dimensionScoreResults.psychological_safety.compositeScore,
          growthOrientationScore: dimensionScoreResults.growth_orientation.compositeScore,
          adaptiveFlexibilityScore: dimensionScoreResults.adaptive_flexibility.compositeScore,
          consciousOwnershipScore: dimensionScoreResults.conscious_ownership.compositeScore,
          criticalEngagementScore: dimensionScoreResults.critical_engagement.compositeScore,
          responseCount: completedResponses.length,
          completionRate: completedResponses.length / (assessment.targetCount || completedResponses.length),
        });

        // Save risk patterns
        await saveRiskPatterns(
          input.assessmentId,
          assessment.orgId,
          riskPatternsDetected.map((p) => ({
            patternType: p.patternType,
            severity: p.severity,
            affectedDimensions: p.affectedDimensions,
            affectedPopulationCount: completedResponses.length,
          }))
        );

        // Fire-and-forget webhook for assessment.completed
        dispatchWebhookEvent(assessment.orgId, "assessment.completed", {
          assessmentId: input.assessmentId,
          orgId: assessment.orgId,
          responseCount: completedResponses.length,
          overallScore: overall.overallScore,
          maturityLevel: overall.maturityLevel,
        }).catch(() => {});

        return { success: true, responseCount: completedResponses.length };
      }),

    results: protectedProcedure
      .input(z.object({ assessmentId: z.number() }))
      .query(async ({ ctx, input }) => {
        const assessment = await getAssessmentById(input.assessmentId);
        if (!assessment) throw new TRPCError({ code: "NOT_FOUND" });
        await requireOrgAccess(ctx.user.id, assessment.orgId, "manager");

        const [result, dimScores, patterns] = await Promise.all([
          getAssessmentResult(input.assessmentId),
          getDimensionScores(input.assessmentId),
          getRiskPatterns(input.assessmentId),
        ]);
        // Privacy rule 5.3: suppress affected_population_count below k=5 threshold
        const K_ANON_THRESHOLD = 5;
        const sanitisedPatterns = patterns.map((p: any) => ({
          ...p,
          affectedPopulationCount:
            (p.affectedPopulationCount ?? 0) >= K_ANON_THRESHOLD
              ? p.affectedPopulationCount
              : null,
        }));
        return { assessment, result, dimensionScores: dimScores, riskPatterns: sanitisedPatterns };
      }),

    history: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        return getOrgAssessmentHistory(input.orgId);
      }),
  }),

  // ─── Responses (assessment taking) ─────────────────────────────────────────

  response: router({
    save: publicProcedure
      .input(
        z.object({
          assessmentId: z.number(),
          respondentToken: z.string(),
          orgId: z.number(),
          primaryRole: z.string().optional(),
          function: z.string().optional(),
          industry: z.string().optional(),
          orgSize: z.string().optional(),
          aiUsageLevel: z.string().optional(),
          aiGovernanceFramework: z.string().optional(),
          sectionB: z.record(z.string(), z.number()).optional(),
          sectionC: z.record(z.string(), z.number()).optional(),
          sectionD: z.record(z.string(), z.number()).optional(),
          sectionE: z.record(z.string(), z.number()).optional(),
          sectionF: z.record(z.string(), z.number()).optional(),
          sectionG: z.record(z.string(), z.string()).optional(),
          currentSection: z.string().optional(),
          status: z.enum(["in_progress", "completed", "abandoned"]).optional(),
          completionTimeSeconds: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const assessment = await getAssessmentById(input.assessmentId);
        if (!assessment || assessment.status !== "active") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Assessment not active." });
        }

        // Social desirability check
        let socialDesirabilityFlag = false;
        let attentionCheckFailed = false;

        if (input.status === "completed") {
          const allAttitude: number[] = [];
          for (const section of [input.sectionB, input.sectionC, input.sectionD, input.sectionE, input.sectionF]) {
            if (!section) continue;
            for (const [id, val] of Object.entries(section)) {
              if (!id.match(/1[1-4]$/)) allAttitude.push(val as number);
            }
          }
          socialDesirabilityFlag = allAttitude.length > 10 && allAttitude.every((v) => v >= 4);

          const attentionItems: Record<string, number> = {
            B4: (input.sectionB as any)?.B4 ?? 3,
            D6: (input.sectionD as any)?.D6 ?? 3,
            F8: (input.sectionF as any)?.F8 ?? 3,
          };
          attentionCheckFailed = Object.values(attentionItems).some((v) => v <= 1);
        }

        const id = await upsertResponse({
          assessmentId: input.assessmentId,
          orgId: input.orgId,
          respondentId: input.respondentToken,
          primaryRole: input.primaryRole,
          function: input.function,
          industry: input.industry,
          orgSize: input.orgSize,
          aiUsageLevel: input.aiUsageLevel,
          aiGovernanceFramework: input.aiGovernanceFramework,
          sectionB: input.sectionB,
          sectionC: input.sectionC,
          sectionD: input.sectionD,
          sectionE: input.sectionE,
          sectionF: input.sectionF,
          sectionG: input.sectionG,
          currentSection: input.currentSection,
          status: input.status,
          completionTimeSeconds: input.completionTimeSeconds,
          socialDesirabilityFlag,
          attentionCheckFailed,
          completedAt: input.status === "completed" ? new Date() : undefined,
        });

        if (input.status === "completed") {
          await incrementResponseCount(input.assessmentId);
        }

        return { id, success: true };
      }),

    getPartialSave: publicProcedure
      .input(z.object({ assessmentId: z.number(), respondentToken: z.string() }))
      .query(async ({ input }) => {
        const row = await getResponseByRespondentId(input.assessmentId, input.respondentToken);
        if (!row) return null;
        // Privacy rule 5.3: Responses are NEVER directly visible.
        // Return only the resume-state fields needed to restore progress —
        // never raw item_responses (sectionB–sectionF) or respondent_id.
        return {
          id: row.id,
          currentSection: row.currentSection,
          status: row.status,
          completedAt: row.completedAt,
          // Demographic fields are needed to pre-populate Section A on resume
          primaryRole: row.primaryRole,
          function: row.function,
          industry: row.industry,
          orgSize: row.orgSize,
          aiUsageLevel: row.aiUsageLevel,
          aiGovernanceFramework: row.aiGovernanceFramework,
        };
      }),

    getSegmentAnalysis: protectedProcedure
      .input(z.object({ assessmentId: z.number() }))
      .query(async ({ ctx, input }) => {
        const assessment = await getAssessmentById(input.assessmentId);
        if (!assessment) throw new TRPCError({ code: "NOT_FOUND" });
        await requireOrgAccess(ctx.user.id, assessment.orgId, "manager");

        const allResponses = await getAssessmentResponses(input.assessmentId);

        // Group by role, function, AI usage
        const byRole: Record<string, any[]> = {};
        const byFunction: Record<string, any[]> = {};
        const byAiUsage: Record<string, any[]> = {};

        for (const resp of allResponses) {
          const role = resp.primaryRole ?? "Unknown";
          const fn = resp.function ?? "Unknown";
          const aiUsage = resp.aiUsageLevel ?? "Unknown";

          if (!byRole[role]) byRole[role] = [];
          byRole[role].push(resp);
          if (!byFunction[fn]) byFunction[fn] = [];
          byFunction[fn].push(resp);
          if (!byAiUsage[aiUsage]) byAiUsage[aiUsage] = [];
          byAiUsage[aiUsage].push(resp);
        }

        // Only show segments with k >= 5 (k-anonymity)
        const K_THRESHOLD = 5;
        const computeSegmentScores = (segmentResponses: any[]) => {
          if (segmentResponses.length < K_THRESHOLD) return null;
          const { dimensionScoreResults, overall } = computeScores(segmentResponses);
          return {
            count: segmentResponses.length,
            overallScore: overall.overallScore,
            maturityLevel: overall.maturityLevel,
            dimensions: Object.fromEntries(
              DIMENSIONS.map((d) => [d, dimensionScoreResults[d].compositeScore])
            ),
          };
        };

        return {
          byRole: Object.fromEntries(
            Object.entries(byRole)
              .map(([k, v]) => [k, computeSegmentScores(v)])
              .filter(([, v]) => v !== null)
          ),
          byFunction: Object.fromEntries(
            Object.entries(byFunction)
              .map(([k, v]) => [k, computeSegmentScores(v)])
              .filter(([, v]) => v !== null)
          ),
          byAiUsage: Object.fromEntries(
            Object.entries(byAiUsage)
              .map(([k, v]) => [k, computeSegmentScores(v)])
              .filter(([, v]) => v !== null)
          ),
          totalResponses: allResponses.length,
        };
      }),
  }),

  // ─── Dashboard ──────────────────────────────────────────────────────────────

  dashboard: router({
    overview: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        const org = await getOrganizationById(input.orgId);
        const assessmentList = await getOrgAssessments(input.orgId);

        // Get most recent closed/active assessment with results
        let latestResult = null;
        let latestDimScores: any[] = [];
        let latestPatterns: any[] = [];
        let latestAssessment = null;

        for (const a of assessmentList) {
          const result = await getAssessmentResult(a.id);
          if (result) {
            latestResult = result;
            latestAssessment = a;
            latestDimScores = await getDimensionScores(a.id);
            latestPatterns = await getRiskPatterns(a.id);
            break;
          }
        }

        // Benchmark data
        let benchmarks: any[] = [];
        if (org?.industry && org?.sizeBand) {
          benchmarks = await getBenchmarkData(org.industry, org.sizeBand);
        }

        return {
          org,
          latestAssessment,
          latestResult,
          dimensionScores: latestDimScores,
          riskPatterns: latestPatterns,
          assessmentCount: assessmentList.length,
          benchmarks,
        };
      }),

    recommendations: protectedProcedure
      .input(z.object({ assessmentId: z.number() }))
      .query(async ({ ctx, input }) => {
        const assessment = await getAssessmentById(input.assessmentId);
        if (!assessment) throw new TRPCError({ code: "NOT_FOUND" });
        await requireOrgAccess(ctx.user.id, assessment.orgId, "manager");

        const dimScores = await getDimensionScores(input.assessmentId);
        if (dimScores.length === 0) return { recommendations: [] };

        const dimScoreMap = Object.fromEntries(
          dimScores.map((s) => [
            s.dimension,
            {
              dimension: s.dimension as any,
              attitudeScore: s.attitudeScore,
              behaviourScore: s.behaviourScore,
              behaviourNormalized: s.behaviourScore,
              compositeScore: s.compositeScore,
              classification: s.classification as any,
              itemMeans: s.itemMeans as any,
            },
          ])
        );

        const topRecs = getTopRecommendations(dimScoreMap as any, 3);
        return { recommendations: topRecs, allActions: ACTION_LIBRARY };
      }),
  }),

  // ─── Action Plans ────────────────────────────────────────────────────────────

  actionPlan: router({
    create: protectedProcedure
      .input(
        z.object({
          orgId: z.number(),
          assessmentId: z.number().optional(),
          title: z.string().min(2),
          dimension: z.string().optional(),
          interventionType: z.string().optional(),
          description: z.string().optional(),
          priority: z.enum(["high", "medium", "low"]).optional(),
          owner: z.string().optional(),
          dueDate: z.string().optional(),
          euAiActArticle: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        const id = await createActionPlan({
          ...input,
          dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
        });
        return { id };
      }),

    list: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        return getOrgActionPlans(input.orgId);
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          orgId: z.number(),
          status: z.string().optional(),
          progressPct: z.number().min(0).max(100).optional(),
          owner: z.string().optional(),
          dueDate: z.string().optional(),
          priority: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        await updateActionPlan(input.id, {
          ...input,
          dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
        } as any);
        // Fire-and-forget webhook for action_plan.updated
        if (input.status) {
          dispatchWebhookEvent(input.orgId, "action_plan.updated", {
            actionPlanId: input.id,
            orgId: input.orgId,
            newStatus: input.status,
            progressPct: input.progressPct,
            updatedBy: ctx.user.name ?? "Unknown",
          }).catch(() => {});
        }
        return { success: true };
      }),
  }),

  // ─── Pulse Surveys ───────────────────────────────────────────────────────────

  pulse: router({
    create: protectedProcedure
      .input(
        z.object({
          orgId: z.number(),
          parentAssessmentId: z.number().optional(),
          cadence: z.enum(["monthly", "quarterly", "biannual"]).optional(),
          scheduledDate: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        const id = await createPulseSurvey({
          ...input,
          scheduledDate: input.scheduledDate ? new Date(input.scheduledDate) : undefined,
        });
        return { id };
      }),

    list: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        return getOrgPulseSurveys(input.orgId);
      }),

    getItems: publicProcedure.query(() => PULSE_ITEMS),
    getSchedule: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        return getPulseSchedule(input.orgId);
      }),
    saveSchedule: protectedProcedure
      .input(
        z.object({
          orgId: z.number(),
          cadence: z.enum(["monthly", "quarterly", "biannual"]),
          recipientEmails: z.array(z.string().email()),
          reminderDaysBefore: z.number().min(1).max(30).default(7),
          enabled: z.boolean(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        const nextRunAt = await upsertPulseSchedule({
          orgId: input.orgId,
          createdByUserId: ctx.user.id,
          cadence: input.cadence,
          recipientEmails: input.recipientEmails,
          reminderDaysBefore: input.reminderDaysBefore,
          enabled: input.enabled,
        });
        writeAuditLog({
          orgId: input.orgId,
          actorId: ctx.user.id,
          actorName: ctx.user.name ?? undefined,
          action: "pulse_scheduled",
          detail: `Pulse schedule set to ${input.cadence} cadence.`,
        }).catch(() => {});
        return { success: true, nextRunAt };
      }),
    /** Toggle the enabled/paused state of a pulse schedule without changing other settings. */
    toggleSchedule: protectedProcedure
      .input(z.object({ orgId: z.number(), enabled: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        await togglePulseScheduleEnabled(input.orgId, input.enabled);
        writeAuditLog({
          orgId: input.orgId,
          actorId: ctx.user.id,
          actorName: ctx.user.name ?? undefined,
          action: "pulse_scheduled",
          detail: input.enabled ? "Pulse schedule resumed." : "Pulse schedule paused.",
        }).catch(() => {});
        return { success: true, enabled: input.enabled };
      }),
    /** Manually override the next reminder date without changing cadence or other settings. */
    setNextRunDate: protectedProcedure
      .input(z.object({ orgId: z.number(), nextRunAt: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        const nextRunAt = new Date(input.nextRunAt);
        if (isNaN(nextRunAt.getTime())) throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid date." });
        await updatePulseScheduleNextRunDate(input.orgId, nextRunAt);
        writeAuditLog({
          orgId: input.orgId,
          actorId: ctx.user.id,
          actorName: ctx.user.name ?? undefined,
          action: "pulse_scheduled",
          detail: `Pulse next reminder manually set to ${nextRunAt.toLocaleDateString("en-GB")}.`,
        }).catch(() => {});
        return { success: true, nextRunAt: nextRunAt.getTime() };
      }),

    /** Return the HTML of the pulse reminder email for preview purposes. */
    previewReminderEmail: protectedProcedure
      .input(
        z.object({
          orgId: z.number(),
          cadence: z.enum(["monthly", "quarterly", "biannual"]),
          daysUntilDue: z.number().min(1).max(30).default(7),
          orgName: z.string().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        const org = await getOrganizationById(input.orgId);
        const html = buildPulseReminderHtml({
          orgName: input.orgName ?? org?.name ?? "Your Organisation",
          toEmail: ctx.user.email ?? "",
          cadence: input.cadence,
          daysUntilDue: input.daysUntilDue,
          dashboardUrl: `https://hocs.theraicenter.org/dashboard/${input.orgId}/pulse`,
        });
        return { html };
      }),
  }),

  // ─── Invitations ────────────────────────────────────────────────────────────────────────────────────

  invitation: router({
    create: protectedProcedure
      .input(
        z.object({
          orgId: z.number(),
          assessmentId: z.number().optional(),
          email: z.string().email(),
          orgRole: z.enum(["admin", "manager", "respondent"]).default("respondent"),
          origin: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        const token = nanoid(32);
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
        await createInvitation({
          orgId: input.orgId,
          assessmentId: input.assessmentId,
          email: input.email,
          token,
          orgRole: input.orgRole,
          expiresAt,
        });
        const inviteUrl = `${input.origin}/invite/${token}`;

        // Fetch org name and assessment title for the email
        const org = await getOrganizationById(input.orgId);
        let assessmentTitle = "HOCS Assessment";
        if (input.assessmentId) {
          const assessment = await getAssessmentById(input.assessmentId);
          if (assessment?.title) assessmentTitle = assessment.title;
        }

        // Send invitation email (non-blocking — log errors but don't fail the mutation)
        sendInvitationEmail({
          to: input.email,
          orgName: org?.name ?? "Your Organisation",
          assessmentTitle,
          inviteUrl,
          expiresAt,
          inviterName: ctx.user.name ?? undefined,
        }).catch((err) => console.error("[Email] Failed to send invitation:", err));

        // Audit log — non-fatal
        writeAuditLog({
          orgId: input.orgId,
          actorId: ctx.user.id,
          actorName: ctx.user.name ?? undefined,
          action: "invitation_sent",
          detail: `${ctx.user.name ?? "An admin"} sent an invitation to ${input.email} with role ${input.orgRole}.`,
          metadata: { email: input.email, orgRole: input.orgRole },
        }).catch(() => {});

        return { token, inviteUrl, expiresAt, emailQueued: true };
      }),

    // Bulk invite: send multiple invitations at once
    sendBulk: protectedProcedure
      .input(
        z.object({
          orgId: z.number(),
          assessmentId: z.number().optional(),
          emails: z.array(z.string().email()).min(1).max(100),
          orgRole: z.enum(["admin", "manager", "respondent"]).default("respondent"),
          origin: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");

        const org = await getOrganizationById(input.orgId);
        let assessmentTitle = "HOCS Assessment";
        if (input.assessmentId) {
          const assessment = await getAssessmentById(input.assessmentId);
          if (assessment?.title) assessmentTitle = assessment.title;
        }

        const results: { email: string; token: string; inviteUrl: string; emailQueued: boolean }[] = [];

        for (const email of input.emails) {
          const token = nanoid(32);
          const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
          await createInvitation({
            orgId: input.orgId,
            assessmentId: input.assessmentId,
            email,
            token,
            orgRole: input.orgRole,
            expiresAt,
          });
          const inviteUrl = `${input.origin}/invite/${token}`;

          // Fire-and-forget email
          sendInvitationEmail({
            to: email,
            orgName: org?.name ?? "Your Organisation",
            assessmentTitle,
            inviteUrl,
            expiresAt,
            inviterName: ctx.user.name ?? undefined,
          }).catch((err) => console.error("[Email] Bulk send error for", email, err));

          // Audit log per email — non-fatal
          writeAuditLog({
            orgId: input.orgId,
            actorId: ctx.user.id,
            actorName: ctx.user.name ?? undefined,
            action: "invitation_sent",
            detail: `${ctx.user.name ?? "An admin"} sent an invitation to ${email} with role ${input.orgRole}.`,
            metadata: { email, orgRole: input.orgRole, bulk: true },
          }).catch(() => {});

          results.push({ email, token, inviteUrl, emailQueued: true });
        }

        return { sent: results.length, results };
      }),

    list: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        return getOrgInvitations(input.orgId);
      }),

    accept: protectedProcedure
      .input(z.object({ token: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const invitation = await getInvitationByToken(input.token);
        if (!invitation) throw new TRPCError({ code: "NOT_FOUND", message: "Invitation not found." });
        if (invitation.status !== "pending") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Invitation already used or expired." });
        }
        if (new Date() > invitation.expiresAt) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Invitation has expired." });
        }

        await addOrgMember(invitation.orgId, ctx.user.id, invitation.orgRole);
        await acceptInvitation(input.token);

        // Update user email if not set
        const user = await getUserByOpenId(ctx.user.openId);
        if (user && !user.email && invitation.email) {
          await upsertUser({ ...user, email: invitation.email });
        }

        // Audit log — non-fatal
        writeAuditLog({
          orgId: invitation.orgId,
          actorId: ctx.user.id,
          actorName: ctx.user.name ?? undefined,
          targetUserName: invitation.email,
          action: "invitation_accepted",
          detail: `${ctx.user.name ?? invitation.email} accepted an invitation and joined the organisation as ${invitation.orgRole}.`,
          metadata: { email: invitation.email, orgRole: invitation.orgRole },
        }).catch(() => {});

        return { success: true, orgId: invitation.orgId, orgRole: invitation.orgRole };
      }),

    getByToken: publicProcedure
      .input(z.object({ token: z.string() }))
      .query(async ({ input }) => {
        const invitation = await getInvitationByToken(input.token);
        if (!invitation) throw new TRPCError({ code: "NOT_FOUND" });
        const org = await getOrganizationById(invitation.orgId);
        return { invitation, org };
      }),
  }),

  // ─── Benchmarks ──────────────────────────────────────────────────────────────

  benchmark: router({
    getForOrg: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        const org = await getOrganizationById(input.orgId);
        if (!org?.industry || !org?.sizeBand) return [];
        // Privacy rule 5.3: Benchmark_Data visible to all subscribed organisations (not starter)
        if (!org.subscriptionTier || org.subscriptionTier === "starter") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Benchmark data requires a Professional or Enterprise subscription." });
        }
        return getBenchmarkData(org.industry, org.sizeBand);
      }),

    getAll: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      return getAllBenchmarks();
    }),
    // Returns available industry/sizeBand options for the selector
    getOptions: protectedProcedure.query(async () => {
      return getAvailableBenchmarkOptions();
    }),
    // Fetch benchmark data for a specific industry + sizeBand (for the comparison widget)
    // Privacy rule 5.3: Benchmark_Data read-only, visible to all subscribed organisations
    getForIndustry: protectedProcedure
      .input(z.object({ industry: z.string(), sizeBand: z.string(), orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        const org = await getOrganizationById(input.orgId);
        if (!org || !org.subscriptionTier || org.subscriptionTier === "starter") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Benchmark data requires a Professional or Enterprise subscription." });
        }
        return getBenchmarkData(input.industry, input.sizeBand);
      }),
  }),

    // ─── Instrument ──────────────────────────────────────────────────────────────
  instrument: router({
    getFull: publicProcedure.query(() => HOCS_INSTRUMENT),
    getPulse: publicProcedure.query(() => PULSE_ITEMS),
  }),
  // ─── Reports ─────────────────────────────────────────────────────────────────
  report: router({
    generate: protectedProcedure
      .input(z.object({
        assessmentId: z.number(),
        reportType: z.enum(["executive_summary", "eu_ai_act", "full_analysis"]),
      }))
      .mutation(async ({ ctx, input }) => {
        const assessment = await getAssessmentById(input.assessmentId);
        if (!assessment) throw new TRPCError({ code: "NOT_FOUND" });
        await requireOrgAccess(ctx.user.id, assessment.orgId, "manager");
        const result = await getAssessmentResult(input.assessmentId);
        if (!result) throw new TRPCError({ code: "BAD_REQUEST", message: "No results available. Calculate scores first." });
        // Map report type to the real /api/pdf/ endpoint
        const endpointMap: Record<string, string> = {
          executive_summary: "executive-summary",
          eu_ai_act: "eu-ai-act-compliance",
          full_analysis: "full-analysis",
        };
        const endpoint = endpointMap[input.reportType];
        // The URL is relative — the frontend will open it with window.open() which
        // carries the session cookie automatically.
        const url = `/api/pdf/${endpoint}?assessmentId=${input.assessmentId}&orgId=${assessment.orgId}`;
        // Record the download
        await recordReportDownload({
          orgId: assessment.orgId,
          assessmentId: input.assessmentId,
          reportType: "article4",
          downloadedBy: ctx.user.id,
        });
        return { url, reportType: input.reportType };
      }),
    recordDownload: protectedProcedure
      .input(z.object({
        orgId: z.number(),
        assessmentId: z.number(),
        reportType: z.enum(["article4", "board", "evidence_pack"]),
      }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        await recordReportDownload({
          orgId: input.orgId,
          assessmentId: input.assessmentId,
          reportType: input.reportType,
          downloadedBy: ctx.user.id,
        });
        return { success: true };
      }),
    undownloadedCount: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId);
        const count = await getUndownloadedReportCount(input.orgId);
        return { count };
      }),
  }),

  // ─── v3.0 Feature Routers ───────────────────────────────────────────────────────────────────────
  regulatory: regulatoryRouter,
  insights: insightsRouter,
  boardReport: boardReportRouter,
  evidencePack: evidencePackRouter,
  discovery: discoveryRouter,
  // ─── v4.0 Enterprise Routers ──────────────────────────────────────────────────────────────────
  customQuestions: customQuestionsRouter,
  businessUnits: businessUnitsRouter,
  // ─── v5.0 Admin Utilities ──────────────────────────────────────────────────────────────────────
  translationHandoff: translationHandoffRouter,
  // ─── v5.4 ISO 42001 Gap Analysis ─────────────────────────────────────────────────────────────
  iso42001GapAnalysis: iso42001GapAnalysisRouter,
  // ─── v5.5 Platform Admin ──────────────────────────────────────────────────────────────────────
  platformAdmin: platformAdminRouter,
  // ─── v5.9 Demo Seeder ─────────────────────────────────────────────────────────────────────────
  demoSeeder: demoSeederRouter,
  // ─── v5.38 Community and Peer Learning ───────────────────────────────────────────────────────────
  community: communityRouter,
  // --- v5.11 Support Centre
  support: supportRouter,
  // ─── v5.64 PDF Email Delivery ──────────────────────────────────────────────────────────────────
  reports: reportsRouter,
  // ─── v5.22 Scheduled Reports ───────────────────────────────────────────────────────────────────
  scheduledReports: router({
    list: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        return getScheduledReports(input.orgId);
      }),
    create: protectedProcedure
      .input(z.object({
        orgId: z.number(),
        reportType: z.string(),
        title: z.string().min(1),
        cadence: z.enum(["weekly", "monthly", "quarterly", "biannual"]),
        recipients: z.array(z.string().email()).min(1),
        includeModules: z.array(z.string()).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        await createScheduledReport({ ...input, createdByUserId: ctx.user.id });
        return { success: true };
      }),
    toggle: protectedProcedure
      .input(z.object({ orgId: z.number(), id: z.number(), isActive: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        await toggleScheduledReport(input.id, input.orgId, input.isActive);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ orgId: z.number(), id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        await deleteScheduledReport(input.id, input.orgId);
        return { success: true };
      }),
  }),
  // ─── v5.23 Webhooks ────────────────────────────────────────────────────────────────────────────
  webhooks: router({
    list: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        return getWebhooks(input.orgId);
      }),
    create: protectedProcedure
      .input(z.object({
        orgId: z.number(),
        name: z.string().min(1),
        url: z.string().url(),
        secret: z.string().optional(),
        events: z.array(z.string()).min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        await createWebhook(input);
        return { success: true };
      }),
    toggle: protectedProcedure
      .input(z.object({ orgId: z.number(), id: z.number(), isActive: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        await toggleWebhook(input.id, input.orgId, input.isActive);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ orgId: z.number(), id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        await deleteWebhook(input.id, input.orgId);
        return { success: true };
      }),
  }),

  // ─── v5.30 API Keys (GRC Integration) ─────────────────────────────────────
  demo: router({
    request: publicProcedure
      .input(z.object({
        name: z.string().min(2).max(255),
        email: z.string().email(),
        organisation: z.string().max(255).optional(),
        role: z.string().max(255).optional(),
        message: z.string().max(2000).optional(),
      }))
      .mutation(async ({ input }) => {
        await createDemoRequest(input);
        // Fire-and-forget notification email
        sendDemoRequestNotification(input).catch((err) =>
          console.error("[Demo] Notification email failed:", err)
        );
        // Owner push notification — fire-and-forget
        notifyOwner({
          title: `New Advisory Enquiry: ${input.name}`,
          content: [
            `Name: ${input.name}`,
            `Email: ${input.email}`,
            input.organisation ? `Organisation: ${input.organisation}` : null,
            input.role ? `Role: ${input.role}` : null,
            input.message ? `\nMessage:\n${input.message}` : null,
          ].filter(Boolean).join("\n"),
        }).catch((err) => console.error("[Demo] Owner notification failed:", err));
        return { success: true };
      }),

    list: protectedProcedure
      .query(async ({ ctx }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        return listDemoRequests();
      }),

    updateStatus: protectedProcedure
      .input(z.object({ id: z.number(), status: z.enum(["new", "contacted", "qualified", "closed"]) }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        await updateDemoRequestStatus(input.id, input.status);
        return { success: true };
      }),
  }),

  apiKeys: router({
    list: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        const keys = await listApiKeys(input.orgId);
        // Never return the hash — return only safe fields
        return keys.map((k) => ({
          id: k.id,
          name: k.name,
          keyPrefix: k.keyPrefix,
          scopes: typeof k.scopes === "string" ? JSON.parse(k.scopes) : k.scopes,
          lastUsedAt: k.lastUsedAt,
          expiresAt: k.expiresAt,
          revokedAt: k.revokedAt,
          createdAt: k.createdAt,
        }));
      }),

    create: protectedProcedure
      .input(z.object({
        orgId: z.number(),
        name: z.string().min(1).max(100),
        scopes: z.array(z.enum(["read", "write", "admin"])).default(["read"]),
        expiresInDays: z.number().int().min(1).max(365).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const org = await getOrganizationById(input.orgId);
        if (!org) throw new TRPCError({ code: "NOT_FOUND" });
        if (!isEnterpriseTier(org.subscriptionTier)) {
          throw new TRPCError({ code: "FORBIDDEN", message: "API key management requires an Enterprise tier subscription." });
        }
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        const { createHash, randomBytes } = await import("crypto");
        // Generate a secure random key: hocs_<32 random hex chars>
        const rawKey = `hocs_${randomBytes(24).toString("hex")}`;
        const keyHash = createHash("sha256").update(rawKey).digest("hex");
        const keyPrefix = rawKey.slice(0, 12);
        const expiresAt = input.expiresInDays
          ? new Date(Date.now() + input.expiresInDays * 86400_000)
          : null;
        await createApiKey({
          orgId: input.orgId,
          name: input.name,
          keyHash,
          keyPrefix,
          scopes: JSON.stringify(input.scopes),
          expiresAt: expiresAt ?? undefined,
        });
        await writeAuditLog({
          orgId: input.orgId,
          actorId: ctx.user.id,
          actorName: ctx.user.name ?? undefined,
          action: "api_key_created",
          detail: `API key "${input.name}" created.`,
          metadata: { keyPrefix, scopes: input.scopes },
        }).catch(() => {});
        // Return the raw key ONCE — it cannot be retrieved again
        return { rawKey, keyPrefix, name: input.name };
      }),

    revoke: protectedProcedure
      .input(z.object({ orgId: z.number(), id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "admin");
        await revokeApiKey(input.id, input.orgId);
        await writeAuditLog({
          orgId: input.orgId,
          actorId: ctx.user.id,
          actorName: ctx.user.name ?? undefined,
          action: "api_key_revoked",
          detail: `API key id=${input.id} revoked.`,
          metadata: { keyId: input.id },
        }).catch(() => {});
        return { success: true };
      }),
  }),

  // ─── AI Generation Audit Log (EU AI Act Art. 50) ──────────────────────────
  aiAuditLog: router({
    /** Log an AI generation event from the frontend (fire-and-forget). */
    log: protectedProcedure
      .input(z.object({
        feature: z.string(),
        orgId: z.number(),
        promptTokenEstimate: z.number().optional(),
        outputTokenEstimate: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        const id = await logAIGeneration({
          feature: input.feature,
          orgId: input.orgId,
          promptTokenEstimate: input.promptTokenEstimate,
          outputTokenEstimate: input.outputTokenEstimate,
        });
        return { id };
      }),

    /** Mark a log entry as downloaded. */
    markDownloaded: protectedProcedure
      .input(z.object({ id: z.number(), orgId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        await markAIGenerationDownloaded(input.id);
        return { success: true };
      }),

    /** Mark a log entry as human-review-acknowledged. */
    acknowledge: protectedProcedure
      .input(z.object({ id: z.number(), orgId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        await markAIGenerationAcknowledged(input.id);
        return { success: true };
      }),

    /** Get AI generation stats for an org (feature breakdown). */
    stats: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        return countAIGenerationByFeature(input.orgId);
      }),

    /** List AI generation logs for an org (manager+). */
    list: protectedProcedure
      .input(z.object({ orgId: z.number(), limit: z.number().default(100), offset: z.number().default(0) }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        return listAIGenerationLogs(input.orgId, input.limit, input.offset);
      }),

    /** List all AI generation logs (platform admin only). */
    listAll: protectedProcedure
      .input(z.object({ limit: z.number().default(200), offset: z.number().default(0) }))
      .query(async ({ ctx }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        return listAllAIGenerationLogs(200, 0);
      }),
  }),

  // ─── Changelog ─────────────────────────────────────────────────────────────────────────────────────────
  changelog: router({
    /** Subscribe an email to platform update notifications. */
    subscribe: publicProcedure
      .input(z.object({ email: z.string().email(), source: z.string().optional() }))
      .mutation(async ({ input }) => {
        const result = await subscribeToNewsletter(input.email, input.source ?? "changelog");
        if (!result.alreadySubscribed) {
          await notifyOwner({
            title: "New platform update subscriber",
            content: `${input.email} subscribed to What's New notifications via ${input.source ?? "changelog"}.`,
          });
        }
        return result;
      }),
  }),

  // ─── Advisory ─────────────────────────────────────────────────────────────────────────────────────────
  advisory: router({
    /** Fetch all risk patterns detected across all assessments for an org, with assessment metadata. */
    riskPatternHistory: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        return getOrgRiskPatternHistory(input.orgId);
      }),
  }),

  // ─── FRIA ─────────────────────────────────────────────────────────────────────────────────────────────
  fria: router({
    /** List all FRIA assessments for an organisation. */
    list: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        return getOrgFriaAssessments(input.orgId);
      }),
    /** Get a single FRIA assessment by ID. */
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const fria = await getFriaAssessmentById(input.id);
        if (!fria) throw new TRPCError({ code: "NOT_FOUND" });
        await requireOrgAccess(ctx.user.id, fria.orgId, "manager");
        return fria;
      }),
    /** Create a new FRIA assessment (draft). */
    create: protectedProcedure
      .input(z.object({
        orgId: z.number(),
        systemName: z.string().min(1),
        riskCategory: z.string().min(1),
        systemDescription: z.string().optional(),
        deploymentContext: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        return createFriaAssessment({ ...input, createdBy: ctx.user.id });
      }),
    /** Update a FRIA assessment (any field). */
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["draft", "in_review", "completed"]).optional(),
        systemName: z.string().optional(),
        systemDescription: z.string().optional(),
        riskCategory: z.string().optional(),
        deploymentContext: z.string().optional(),
        affectedGroups: z.string().optional(),
        geographicScope: z.string().optional(),
        estimatedAffectedPersons: z.string().optional(),
        impactOnPrivacy: z.string().optional(),
        impactOnNonDiscrimination: z.string().optional(),
        impactOnHumanDignity: z.string().optional(),
        impactOnFreedomOfExpression: z.string().optional(),
        impactOnAccessToServices: z.string().optional(),
        impactNarrative: z.string().optional(),
        humanOversightMeasures: z.string().optional(),
        oversightResponsibleRole: z.string().optional(),
        hocsAssessmentId: z.number().optional(),
        hocsOversightScore: z.number().optional(),
        mitigationMeasures: z.string().optional(),
        residualRiskLevel: z.string().optional(),
        residualRiskJustification: z.string().optional(),
        reviewedBy: z.string().optional(),
        approvedBy: z.string().optional(),
        nextReviewDate: z.number().optional(),
        // Email addresses for reviewer/approver notifications (not persisted, used only for sending)
        reviewerEmail: z.string().email().optional(),
        approverEmail: z.string().email().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, reviewerEmail, approverEmail, ...data } = input;
        const fria = await getFriaAssessmentById(id);
        if (!fria) throw new TRPCError({ code: "NOT_FOUND" });
        await requireOrgAccess(ctx.user.id, fria.orgId, "manager");
        const result = await updateFriaAssessment(id, data as any);
        const systemLabel = fria.systemName || `FRIA #${id}`;
        // Log audit events and fire-and-forget owner notification when FRIA status changes
        if (data.status && data.status !== fria.status) {
          const systemLabel2 = data.systemName ?? fria.systemName ?? `FRIA #${id}`;
          if (data.status === "in_review") {
            writeAuditLog({
              orgId: fria.orgId,
              actorId: ctx.user.id,
              actorName: ctx.user.name ?? undefined,
              action: "fria_submitted",
              detail: `FRIA submitted for review: "${systemLabel2}". Reviewer: ${data.reviewedBy ?? fria.reviewedBy ?? "not assigned"}. Approver: ${data.approvedBy ?? fria.approvedBy ?? "not assigned"}.`,
              metadata: { friaId: id, systemName: systemLabel2, reviewedBy: data.reviewedBy ?? fria.reviewedBy, approvedBy: data.approvedBy ?? fria.approvedBy },
            }).catch(() => {});
            notifyOwner({
              title: `FRIA submitted for review: ${systemLabel}`,
              content: `A Fundamental Rights Impact Assessment for "${systemLabel}" has been submitted for review by ${ctx.user.name ?? ctx.user.email ?? "a team member"}. Please review it in the HOCS dashboard.`,
            }).catch((err) => console.error("[FRIA] Review notification failed:", err));
          } else if (data.status === "completed") {
            writeAuditLog({
              orgId: fria.orgId,
              actorId: ctx.user.id,
              actorName: ctx.user.name ?? undefined,
              action: "fria_approved",
              detail: `FRIA approved and completed: "${systemLabel2}". Approved by: ${ctx.user.name ?? ctx.user.email ?? "unknown"}.`,
              metadata: { friaId: id, systemName: systemLabel2, approvedBy: ctx.user.name ?? ctx.user.email },
            }).catch(() => {});
            notifyOwner({
              title: `FRIA approved and completed: ${systemLabel}`,
              content: `The Fundamental Rights Impact Assessment for "${systemLabel}" has been marked as completed by ${ctx.user.name ?? ctx.user.email ?? "a team member"}.`,
            }).catch((err) => console.error("[FRIA] Completion notification failed:", err));
            // Send confirmation email to the original submitter
            if (fria.createdBy) {
              getUserById(fria.createdBy).then((submitter) => {
                if (submitter?.email) {
                  const org = getOrganizationById(fria.orgId);
                  org.then((o) => {
                    const friaUrl = `${ctx.req?.headers?.origin ?? "https://hocs.theraicenter.org"}/dashboard/${fria.orgId}/fria`;
                    sendFriaCompletionNotification({
                      toEmail: submitter.email!,
                      submitterName: submitter.name ?? submitter.email!,
                      systemName: systemLabel,
                      orgName: o?.name ?? "Your Organisation",
                      approvedByName: ctx.user.name ?? ctx.user.email ?? undefined,
                      friaUrl,
                      completedAt: new Date().toISOString(),
                    }).catch((err) => console.error("[FRIA] Completion email failed:", err));
                  }).catch(() => {});
                }
              }).catch(() => {});
            }
          }
        }
        // Send reviewer/approver email notifications when status moves to in_review
        // or when reviewer/approver assignments change on an existing in_review FRIA
        const shouldNotify =
          (data.status === "in_review") ||
          (fria.status === "in_review" && (data.reviewedBy || data.approvedBy));
        if (shouldNotify) {
          const org = await getOrganizationById(fria.orgId);
          const orgName = org?.name ?? "Your Organisation";
          const friaUrl = `${ctx.req?.headers?.origin ?? "https://hocs.theraicenter.org"}/dashboard/${fria.orgId}/fria`;
          const submittedBy = ctx.user.name ?? ctx.user.email ?? "A team member";
          // Notify reviewer
          const reviewerName = data.reviewedBy ?? fria.reviewedBy;
          if (reviewerEmail && reviewerName) {
            sendFriaReviewerNotification({
              toEmail: reviewerEmail,
              reviewerName,
              submittedByName: submittedBy,
              systemName: systemLabel,
              orgName,
              friaUrl,
              isApprover: false,
            }).catch((err) => console.error("[FRIA] Reviewer email failed:", err));
          }
          // Notify approver
          const approverName = data.approvedBy ?? fria.approvedBy;
          if (approverEmail && approverName) {
            sendFriaReviewerNotification({
              toEmail: approverEmail,
              reviewerName: approverName,
              submittedByName: submittedBy,
              systemName: systemLabel,
              orgName,
              friaUrl,
              isApprover: true,
            }).catch((err) => console.error("[FRIA] Approver email failed:", err));
          }
        }
        return result;
      }),
    /** Delete a FRIA assessment. */
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const fria = await getFriaAssessmentById(input.id);
        if (!fria) throw new TRPCError({ code: "NOT_FOUND" });
        await requireOrgAccess(ctx.user.id, fria.orgId, "admin");
        return deleteFriaAssessment(input.id);
      }),
    /** List org members for FRIA reviewer/approver dropdowns. */
    getOrgMembersList: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        const members = await getOrgMembers(input.orgId);
        return members.map((m) => ({
          userId: m.member.userId,
          name: m.user.name ?? m.user.email ?? `User #${m.member.userId}`,
          email: m.user.email ?? "",
          role: m.member.orgRole,
        }));
      }),

    /** Get the latest HOCS dimension scores for an org to pre-populate the FRIA oversight score. */
    getLatestHocsScores: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        const assessmentList = await getOrgAssessments(input.orgId);
        for (const a of assessmentList) {
          const result = await getAssessmentResult(a.id);
          if (result) {
            const dimScores = await getDimensionScores(a.id);
            const co = dimScores.find((d: any) => d.dimension === "conscious_ownership");
            const ce = dimScores.find((d: any) => d.dimension === "critical_engagement");
            // compositeScore is already normalised 10-50; convert to 0-100 percentage
            const coScore = co ? Math.round(((co.compositeScore - 10) / 40) * 100) : null;
            const ceScore = ce ? Math.round(((ce.compositeScore - 10) / 40) * 100) : null;
            const composite = (coScore !== null && ceScore !== null)
              ? Math.round((coScore + ceScore) / 2)
              : (coScore ?? ceScore ?? null);
            return {
              assessmentId: a.id,
              assessmentTitle: a.title,
              consciousOwnership: coScore,
              criticalEngagement: ceScore,
              compositeOversightScore: composite,
            };
          }
        }
        return null;
      }),

    /** Get the FRIA-specific audit trail for an organisation (submitted, reviewed, approved events). */
    getAuditTrail: protectedProcedure
      .input(z.object({ orgId: z.number(), limit: z.number().min(1).max(200).default(50) }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "manager");
        return getAuditLog(input.orgId, input.limit, undefined, undefined, ["fria_submitted", "fria_reviewed", "fria_approved"]);
      }),

    /** Get FRIA status counts for the dashboard widget. */
    getStats: protectedProcedure
      .input(z.object({ orgId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.orgId, "respondent");
        return getFriaStats(input.orgId);
      }),
  }),

  // 250025002500 Regulatory Updates Subscribers 250025002500
  regulatorySubscribers: router({
    /** Subscribe an email to regulatory update digests. Records explicit GDPR consent. */
    subscribe: publicProcedure
      .input(z.object({ email: z.string().email() }))
      .mutation(async ({ input }) => {
        const result = await subscribeToRegulatoryUpdates(input.email);
        if (!result.alreadySubscribed) {
          await notifyOwner({
            title: "New regulatory updates subscriber",
            content: `${input.email} subscribed to regulatory update digests.`,
          });
        }
        return result;
      }),
  }),
  /** Public platform stats for the landing page metrics strip. */
  platform: router({
    stats: publicProcedure.query(() => getPlatformStats()),
  }),
});
export type AppRouter = typeof appRouter;

