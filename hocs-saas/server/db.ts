import { eq, and, desc, sql, inArray, gte, lte, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pkg from "pg";
const { Pool } = pkg;
import {
  InsertUser,
  users,
  organizations,
  orgMembers,
  assessments,
  responses,
  dimensionScores,
  assessmentResults,
  riskPatterns,
  actionPlans,
  pulseSurveys,
  invitations,
  benchmarkData,
  regulatoryUpdates,
  narrativeInsights,
  orgAuditLog,
  reportDownloads,
  platformAuditLog,
  supportTickets,
  scheduledReports,
  webhooks,
  pulseSchedules,
  apiKeys,
  InsertApiKey,
  demoRequests,
  communityPosts,
  communityReplies,
  communityReactions,
  bestPracticeItems,
  learningModules,
  learningPathways,
  userLearningProgress,
  InsertBestPracticeItem,
  InsertLearningModule,
  InsertLearningPathway,
  aiGenerationLog,
  newsletterSubscribers,
  regulatorySubscribers,
  friaAssessments,
  FriaAssessment,
  InsertFriaAssessment,
  platformInvites,
  digestSends,
  DigestSend,
  InsertDigestSend,
} from "../drizzle/schema";
import { ENV } from "./_core/env";
let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } }));
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};

  const textFields = ["name", "email", "loginMethod"] as const;
  textFields.forEach((field) => {
    const value = user[field];
    if (value === undefined) return;
    const normalised = value ?? null;
    values[field] = normalised;
    updateSet[field] = normalised;
  });

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }

  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result[0];
}

// ─── Organizations ────────────────────────────────────────────────────────────────────────────────────

export async function createOrganization(data: {
  name: string;
  industry?: string;
  sizeBand?: string;
  subscriptionTier?: string;
  primaryContactEmail?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(organizations).values(data as any);
  return result[0];
}

export async function getOrganizationById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(organizations).where(eq(organizations.id, id)).limit(1);
  return result[0];
}

export async function getUserOrganizations(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select({
      org: organizations,
      member: orgMembers,
    })
    .from(orgMembers)
    .innerJoin(organizations, eq(orgMembers.orgId, organizations.id))
    .where(eq(orgMembers.userId, userId));
  return result;
}

export async function addOrgMember(orgId: number, userId: number, orgRole: "admin" | "manager" | "respondent") {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.insert(orgMembers).values({ orgId, userId, orgRole });
}

export async function getOrgMembers(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ member: orgMembers, user: users })
    .from(orgMembers)
    .innerJoin(users, eq(orgMembers.userId, users.id))
    .where(eq(orgMembers.orgId, orgId));
}

export async function removeOrgMember(orgId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db
    .delete(orgMembers)
    .where(and(eq(orgMembers.orgId, orgId), eq(orgMembers.userId, userId)));
  return { success: true };
}

export async function updateMemberRole(
  orgId: number,
  userId: number,
  newRole: "admin" | "manager" | "respondent"
) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db
    .update(orgMembers)
    .set({ orgRole: newRole })
    .where(and(eq(orgMembers.orgId, orgId), eq(orgMembers.userId, userId)));
  return { success: true };
}

export async function getUserOrgRole(userId: number, orgId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(orgMembers)
    .where(and(eq(orgMembers.userId, userId), eq(orgMembers.orgId, orgId)))
    .limit(1);
  return result[0]?.orgRole ?? null;
}

// ─── Assessments ──────────────────────────────────────────────────────────────

export async function createAssessment(data: {
  orgId: number;
  title: string;
  type?: "full" | "pulse" | "event_triggered";
  targetCount?: number;
  createdBy: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(assessments).values(data as any);
  return { id: Number((result as any)[0]?.insertId ?? 0) };
}

export async function getOrgAssessments(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(assessments)
    .where(eq(assessments.orgId, orgId))
    .orderBy(desc(assessments.createdAt));
}

export async function getAssessmentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(assessments).where(eq(assessments.id, id)).limit(1);
  return result[0];
}

export async function updateAssessmentStatus(
  id: number,
  status: "draft" | "active" | "closed" | "archived"
) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(assessments).set({ status, deployDate: status === "active" ? new Date() : undefined }).where(eq(assessments.id, id));
}

export async function incrementResponseCount(assessmentId: number) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(assessments)
    .set({ responseCount: sql`${assessments.responseCount} + 1` })
    .where(eq(assessments.id, assessmentId));
}

// ─── Responses ────────────────────────────────────────────────────────────────

export async function upsertResponse(data: {
  assessmentId: number;
  orgId: number;
  respondentId: string;
  primaryRole?: string;
  function?: string;
  industry?: string;
  orgSize?: string;
  aiUsageLevel?: string;
  aiGovernanceFramework?: string;
  sectionB?: unknown;
  sectionC?: unknown;
  sectionD?: unknown;
  sectionE?: unknown;
  sectionF?: unknown;
  sectionG?: unknown;
  status?: "in_progress" | "completed" | "abandoned";
  currentSection?: string;
  completionTimeSeconds?: number;
  socialDesirabilityFlag?: boolean;
  attentionCheckFailed?: boolean;
  completedAt?: Date;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");

  const existing = await db
    .select()
    .from(responses)
    .where(
      and(
        eq(responses.assessmentId, data.assessmentId),
        eq(responses.respondentId, data.respondentId)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(responses)
      .set({ ...data, lastSavedAt: new Date() } as any)
      .where(eq(responses.id, existing[0].id));
    return existing[0].id;
  } else {
    const result = await db.insert(responses).values({ ...data, lastSavedAt: new Date() } as any);
    return Number((result as any)[0]?.insertId ?? 0);
  }
}

export async function getResponseByRespondentId(assessmentId: number, respondentId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(responses)
    .where(and(eq(responses.assessmentId, assessmentId), eq(responses.respondentId, respondentId)))
    .limit(1);
  return result[0];
}

export async function getAssessmentResponses(assessmentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(responses)
    .where(and(eq(responses.assessmentId, assessmentId), eq(responses.status, "completed")));
}

// ─── Dimension Scores ─────────────────────────────────────────────────────────

export async function saveDimensionScores(
  assessmentId: number,
  orgId: number,
  scores: Array<{
    dimension: string;
    attitudeScore: number;
    behaviourScore: number;
    compositeScore: number;
    classification: string;
    itemMeans: unknown;
    benchmarkPercentile?: number;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");

  // Delete existing scores for this assessment
  await db.delete(dimensionScores).where(eq(dimensionScores.assessmentId, assessmentId));

  // Insert new scores
  for (const score of scores) {
    await db.insert(dimensionScores).values({
      assessmentId,
      orgId,
      ...score,
    } as any);
  }
}

export async function getDimensionScores(assessmentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(dimensionScores)
    .where(eq(dimensionScores.assessmentId, assessmentId));
}

// ─── Assessment Results ───────────────────────────────────────────────────────

export async function saveAssessmentResult(data: {
  assessmentId: number;
  orgId: number;
  overallScore: number;
  maturityLevel: string;
  psychologicalSafetyScore?: number;
  growthOrientationScore?: number;
  adaptiveFlexibilityScore?: number;
  consciousOwnershipScore?: number;
  criticalEngagementScore?: number;
  responseCount: number;
  completionRate?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db
    .insert(assessmentResults)
    .values(data as any)
    .onDuplicateKeyUpdate({ set: { ...data, calculatedAt: new Date() } as any });
}

export async function getAssessmentResult(assessmentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(assessmentResults)
    .where(eq(assessmentResults.assessmentId, assessmentId))
    .limit(1);
  return result[0];
}

export async function getOrgAssessmentHistory(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ result: assessmentResults, assessment: assessments })
    .from(assessmentResults)
    .innerJoin(assessments, eq(assessmentResults.assessmentId, assessments.id))
    .where(eq(assessmentResults.orgId, orgId))
    .orderBy(desc(assessmentResults.calculatedAt));
}

// ─── Risk Patterns ────────────────────────────────────────────────────────────

export async function saveRiskPatterns(
  assessmentId: number,
  orgId: number,
  patterns: Array<{
    patternType: string;
    severity: string;
    affectedDimensions: unknown;
    affectedPopulationCount?: number;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(riskPatterns).where(eq(riskPatterns.assessmentId, assessmentId));
  for (const p of patterns) {
    await db.insert(riskPatterns).values({ assessmentId, orgId, ...p } as any);
  }
}

export async function getRiskPatterns(assessmentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(riskPatterns).where(eq(riskPatterns.assessmentId, assessmentId));
}

export async function getOrgRiskPatternHistory(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  // Join risk_patterns with assessments to get the assessment title and date
  return db
    .select({
      id: riskPatterns.id,
      assessmentId: riskPatterns.assessmentId,
      orgId: riskPatterns.orgId,
      patternType: riskPatterns.patternType,
      severity: riskPatterns.severity,
      affectedDimensions: riskPatterns.affectedDimensions,
      affectedPopulationCount: riskPatterns.affectedPopulationCount,
      detectedAt: riskPatterns.detectedAt,
      assessmentTitle: assessments.title,
      assessmentStatus: assessments.status,
    })
    .from(riskPatterns)
    .innerJoin(assessments, eq(riskPatterns.assessmentId, assessments.id))
    .where(eq(riskPatterns.orgId, orgId))
    .orderBy(desc(riskPatterns.detectedAt));
}

// ─── Action Plans ─────────────────────────────────────────────────────────────

export async function createActionPlan(data: {
  orgId: number;
  assessmentId?: number;
  title: string;
  dimension?: string;
  interventionType?: string;
  description?: string;
  priority?: string;
  owner?: string;
  dueDate?: Date;
  euAiActArticle?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(actionPlans).values(data as any);
  return Number((result as any)[0]?.insertId ?? 0);
}

export async function getOrgActionPlans(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(actionPlans)
    .where(eq(actionPlans.orgId, orgId))
    .orderBy(desc(actionPlans.createdAt));
}

export async function updateActionPlan(
  id: number,
  data: Partial<{
    status: string;
    progressPct: number;
    owner: string;
    dueDate: Date;
    priority: string;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(actionPlans).set(data as any).where(eq(actionPlans.id, id));
}

// ─── Pulse Surveys ────────────────────────────────────────────────────────────

export async function createPulseSurvey(data: {
  orgId: number;
  parentAssessmentId?: number;
  cadence?: string;
  scheduledDate?: Date;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(pulseSurveys).values(data as any);
  return Number((result as any)[0]?.insertId ?? 0);
}

export async function getOrgPulseSurveys(orgId: number) {
  const db = await getDb();
  if (!db) return [];

  const rows = await db
    .select({
      id: pulseSurveys.id,
      orgId: pulseSurveys.orgId,
      parentAssessmentId: pulseSurveys.parentAssessmentId,
      assessmentId: pulseSurveys.assessmentId,
      cadence: pulseSurveys.cadence,
      status: pulseSurveys.status,
      scheduledDate: pulseSurveys.scheduledDate,
      regressionAlertSent: pulseSurveys.regressionAlertSent,
      createdAt: pulseSurveys.createdAt,
      // Assessment fields
      title: assessments.title,
      responseCount: assessments.responseCount,
      // Result fields
      overallScore: assessmentResults.overallScore,
      maturityLevel: assessmentResults.maturityLevel,
      psychologicalSafetyScore: assessmentResults.psychologicalSafetyScore,
      growthOrientationScore: assessmentResults.growthOrientationScore,
      adaptiveFlexibilityScore: assessmentResults.adaptiveFlexibilityScore,
      consciousOwnershipScore: assessmentResults.consciousOwnershipScore,
      criticalEngagementScore: assessmentResults.criticalEngagementScore,
    })
    .from(pulseSurveys)
    .leftJoin(assessments, eq(assessments.id, pulseSurveys.assessmentId))
    .leftJoin(assessmentResults, eq(assessmentResults.assessmentId, pulseSurveys.assessmentId))
    .where(eq(pulseSurveys.orgId, orgId))
    .orderBy(desc(pulseSurveys.createdAt));

  // Enrich with prevResult for trend calculation (rows are desc, so next index = previous pulse)
  return rows.map((row, idx) => {
    const prev = rows[idx + 1];
    const result = row.overallScore != null ? {
      overallScore: row.overallScore,
      maturityLevel: row.maturityLevel,
      psychologicalSafetyScore: row.psychologicalSafetyScore,
      growthOrientationScore: row.growthOrientationScore,
      adaptiveFlexibilityScore: row.adaptiveFlexibilityScore,
      consciousOwnershipScore: row.consciousOwnershipScore,
      criticalEngagementScore: row.criticalEngagementScore,
    } : null;
    const prevResult = prev?.overallScore != null ? { overallScore: prev.overallScore } : null;
    return {
      id: row.id,
      orgId: row.orgId,
      parentAssessmentId: row.parentAssessmentId,
      assessmentId: row.assessmentId,
      cadence: row.cadence,
      status: row.status,
      scheduledDate: row.scheduledDate,
      regressionAlertSent: row.regressionAlertSent,
      createdAt: row.createdAt,
      title: row.title ?? `Pulse Survey ${row.id}`,
      responseCount: row.responseCount ?? 0,
      result,
      prevResult,
    };
  });
}

// ─── Invitations ──────────────────────────────────────────────────────────────

export async function createInvitation(data: {
  orgId: number;
  assessmentId?: number;
  email: string;
  token: string;
  orgRole?: string;
  expiresAt: Date;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.insert(invitations).values(data as any);
}

export async function getInvitationByToken(token: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(invitations)
    .where(eq(invitations.token, token))
    .limit(1);
  return result[0];
}

export async function acceptInvitation(token: string) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(invitations).set({ status: "accepted" }).where(eq(invitations.token, token));
}

export async function getOrgInvitations(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(invitations)
    .where(eq(invitations.orgId, orgId))
    .orderBy(desc(invitations.createdAt));
}

export async function markExpiredInvitations(): Promise<{ orgId: number; email: string }[]> {
  const db = await getDb();
  if (!db) return [];
  // Find all pending invitations whose expiry has passed
  const expired = await db
    .select({ id: invitations.id, orgId: invitations.orgId, email: invitations.email })
    .from(invitations)
    .where(and(eq(invitations.status, "pending"), lte(invitations.expiresAt, new Date())));
  if (expired.length === 0) return [];
  // Bulk-update their status to 'expired'
  const ids = expired.map((r) => r.id);
  await db.update(invitations).set({ status: "expired" }).where(inArray(invitations.id, ids));
  return expired.map((r) => ({ orgId: r.orgId, email: r.email }));
}

// ─── Benchmarks ───────────────────────────────────────────────────────────────

export async function getBenchmarkData(industry: string, sizeBand: string) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(benchmarkData)
    .where(and(eq(benchmarkData.industry, industry), eq(benchmarkData.sizeBand, sizeBand)));
}

export async function getAllBenchmarks() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(benchmarkData);
}

export async function getAvailableBenchmarkOptions() {
  const db = await getDb();
  if (!db) return [];
  // Return distinct industry + sizeBand combinations that have data
  const rows = await db
    .select({
      industry: benchmarkData.industry,
      sizeBand: benchmarkData.sizeBand,
      sampleSize: benchmarkData.sampleSize,
    })
    .from(benchmarkData)
    .where(eq(benchmarkData.dimension, "overall"));
  return rows;
}

// ─── Regulatory Updates ───────────────────────────────────────────────────────

export async function getRegulatorUpdates() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(regulatoryUpdates)
    .orderBy(desc(regulatoryUpdates.publishedDate));
}

/**
 * Returns regulatory updates published in the last N days (default 7), ordered newest first.
 * Used by the weekly regulatory digest cron job.
 */
export async function getRecentRegulatoryUpdates(days = 7) {
  const db = await getDb();
  if (!db) return [];
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return db
    .select()
    .from(regulatoryUpdates)
    .where(gte(regulatoryUpdates.publishedDate, since))
    .orderBy(desc(regulatoryUpdates.publishedDate));
}

export async function upsertRegulatoryUpdate(data: {
  externalId: string;
  publishedDate: Date;
  title: string;
  summary?: string;
  url?: string;
  tags?: string[];
  relevance?: "critical" | "important" | "monitor";
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db
    .insert(regulatoryUpdates)
    .values(data as any)
    .onDuplicateKeyUpdate({ set: { title: data.title, summary: data.summary } });
}

// ─── Narrative Insights ───────────────────────────────────────────────────────

export async function getNarrativeInsight(assessmentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(narrativeInsights)
    .where(eq(narrativeInsights.assessmentId, assessmentId))
    .limit(1);
  return result[0];
}

export async function upsertNarrativeInsight(data: {
  assessmentId: number;
  orgId: number;
  overallNarrative?: string;
  dimensionNarratives?: Record<string, string>;
  sectionGThemes?: unknown;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db
    .insert(narrativeInsights)
    .values(data as any)
    .onDuplicateKeyUpdate({
      set: {
        overallNarrative: data.overallNarrative,
        dimensionNarratives: data.dimensionNarratives as any,
        sectionGThemes: data.sectionGThemes as any,
        generatedAt: new Date(),
      },
    });
}

// ─── Trend data (multi-assessment score history) ──────────────────────────────

export async function getOrgScoreTrend(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  // Join assessments with their results to get a timeline of scores
  const rows = await db
    .select({
      assessmentId: assessmentResults.assessmentId,
      assessmentTitle: assessments.title,
      assessmentType: assessments.type,
      closedAt: assessments.closeDate,
      overallScore: assessmentResults.overallScore,
      maturityLevel: assessmentResults.maturityLevel,
      psychologicalSafetyScore: assessmentResults.psychologicalSafetyScore,
      growthOrientationScore: assessmentResults.growthOrientationScore,
      adaptiveFlexibilityScore: assessmentResults.adaptiveFlexibilityScore,
      consciousOwnershipScore: assessmentResults.consciousOwnershipScore,
      criticalEngagementScore: assessmentResults.criticalEngagementScore,
      calculatedAt: assessmentResults.calculatedAt,
    })
    .from(assessmentResults)
    .innerJoin(assessments, eq(assessments.id, assessmentResults.assessmentId))
    .where(eq(assessmentResults.orgId, orgId))
    .orderBy(assessmentResults.calculatedAt);
  return rows;
}

// ─── Audit Log ────────────────────────────────────────────────────────────────

export async function writeAuditLog(entry: {
  orgId: number;
  actorId: number;
  actorName?: string | null;
  targetUserId?: number | null;
  targetUserName?: string | null;
  action: "member_added" | "member_removed" | "role_changed" | "invitation_sent" | "invitation_accepted" | "invitation_expired" | "assessment_created" | "assessment_launched" | "assessment_closed" | "assessment_viewed" | "report_downloaded" | "data_exported" | "user_login" | "user_logout" | "org_settings_updated" | "custom_question_created" | "custom_question_deleted" | "business_unit_created" | "business_unit_deleted" | "pulse_scheduled" | "pulse_completed" | "api_key_created" | "api_key_revoked" | "fria_submitted" | "fria_reviewed" | "fria_approved";
  detail?: string | null;
  metadata?: Record<string, unknown> | null;
}) {
  const db = await getDb();
  if (!db) return;
  await db.insert(orgAuditLog).values({
    orgId: entry.orgId,
    actorId: entry.actorId,
    actorName: entry.actorName ?? null,
    targetUserId: entry.targetUserId ?? null,
    targetUserName: entry.targetUserName ?? null,
    action: entry.action,
    detail: entry.detail ?? null,
    metadata: entry.metadata ?? null,
  });
}

export async function getAuditLog(
  orgId: number,
  limit = 500,
  dateFrom?: Date,
  dateTo?: Date,
  actions?: string[],
) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [eq(orgAuditLog.orgId, orgId)];
  if (dateFrom) conditions.push(gte(orgAuditLog.createdAt, dateFrom));
  if (dateTo) {
    // Include the full end day by advancing to midnight of the next day
    const endOfDay = new Date(dateTo);
    endOfDay.setDate(endOfDay.getDate() + 1);
    conditions.push(lte(orgAuditLog.createdAt, endOfDay));
  }
  if (actions && actions.length > 0) {
    conditions.push(inArray(orgAuditLog.action, actions as any));
  }
  return db
    .select()
    .from(orgAuditLog)
    .where(and(...conditions))
    .orderBy(desc(orgAuditLog.createdAt))
    .limit(limit);
}

// ─── Report Downloads ─────────────────────────────────────────────────────────

export async function recordReportDownload(data: {
  orgId: number;
  assessmentId: number;
  reportType: "article4" | "board" | "evidence_pack";
  downloadedBy: number;
}) {
  const db = await getDb();
  if (!db) return;
  await db.insert(reportDownloads).values(data);
}

export async function getUndownloadedReportCount(orgId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  // Closed assessments that have results
  const closedWithResults = await db
    .select({ assessmentId: assessmentResults.assessmentId })
    .from(assessmentResults)
    .innerJoin(assessments, eq(assessmentResults.assessmentId, assessments.id))
    .where(and(eq(assessments.orgId, orgId), eq(assessments.status, "closed")));

  if (closedWithResults.length === 0) return 0;

  const assessmentIds = closedWithResults.map((r) => r.assessmentId);
  const downloaded = await db
    .select({ assessmentId: reportDownloads.assessmentId })
    .from(reportDownloads)
    .where(eq(reportDownloads.orgId, orgId));

  const downloadedIds = new Set(downloaded.map((d) => d.assessmentId));
  return assessmentIds.filter((id) => !downloadedIds.has(id)).length;
}

// --- Pulse Auto-Scheduler Helper -----------------------------------------------

export async function getAutoSchedulePulses() {
  const db = await getDb();
  if (!db) return [];
  // Return completed pulses that have autoSchedule=true and no subsequent scheduled pulse
  const completedPulses = await db
    .select()
    .from(pulseSurveys)
    .where(and(eq(pulseSurveys.status, "completed"), eq(pulseSurveys.autoSchedule, true)));

  const result = [];
  for (const pulse of completedPulses) {
    // Check if a future pulse already exists for this org/parent
    const existing = await db
      .select({ id: pulseSurveys.id })
      .from(pulseSurveys)
      .where(
        and(
          eq(pulseSurveys.orgId, pulse.orgId),
          eq(pulseSurveys.status, "scheduled"),
          eq(pulseSurveys.parentAssessmentId, pulse.parentAssessmentId ?? 0)
        )
      )
      .limit(1);
    if (existing.length === 0) {
      result.push(pulse);
    }
  }
  return result;
}

// ─── Platform Admin Audit Log ─────────────────────────────────────────────────
export async function writePlatformAuditLog(entry: {
  actorOpenId: string;
  actorName: string;
  orgId: number;
  orgName: string;
  action: string;
  fromTier?: string | null;
  toTier: string;
  note?: string | null;
}): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.insert(platformAuditLog).values({
    actorOpenId: entry.actorOpenId,
    actorName: entry.actorName,
    orgId: entry.orgId,
    orgName: entry.orgName,
    action: entry.action,
    fromTier: entry.fromTier ?? null,
    toTier: entry.toTier,
    note: entry.note ?? null,
  });
}

export async function getPlatformAuditLog(limit = 200) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(platformAuditLog)
    .orderBy(desc(platformAuditLog.createdAt))
    .limit(limit);
}

// ─── Support Tickets ──────────────────────────────────────────────────────────

export async function writeSupportTicket(data: {
  orgId?: number | null;
  userId?: number | null;
  name: string;
  email: string;
  subject: string;
  message: string;
  tier?: string;
}): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(supportTickets).values({
    orgId: data.orgId ?? null,
    userId: data.userId ?? null,
    name: data.name,
    email: data.email,
    subject: data.subject,
    message: data.message,
    tier: data.tier ?? "starter",
  } as any);
  return Number((result as any)[0]?.insertId ?? 0);
}

export async function getSupportTickets(opts?: { limit?: number }) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(supportTickets)
    .orderBy(desc(supportTickets.createdAt))
    .limit(opts?.limit ?? 200);
}

export async function updateSupportTicketStatus(
  id: number,
  status: "open" | "in_progress" | "resolved" | "closed"
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db
    .update(supportTickets)
    .set({
      resolvedAt: status === "resolved" || status === "closed" ? new Date() : null,
    } as any)
    .where(eq(supportTickets.id, id));
}

// ─── Onboarding Checklist ─────────────────────────────────────────────────────

export async function dismissOnboarding(orgId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db
    .update(organizations)
    .set({ onboardingDismissed: 1 } as any)
    .where(eq(organizations.id, orgId));
}

export async function getOnboardingStatus(orgId: number) {
  const db = await getDb();
  if (!db) return null;
  const org = await getOrganizationById(orgId);
  if (!org) return null;
  const members = await db
    .select({ id: orgMembers.id })
    .from(orgMembers)
    .where(eq(orgMembers.orgId, orgId));
  const memberCount = members.length;
  const assessmentRows = await db
    .select({ id: assessments.id, status: assessments.status })
    .from(assessments)
    .where(eq(assessments.orgId, orgId));
  const assessmentCount = assessmentRows.length;
  let hasResults = false;
  for (const a of assessmentRows) {
    const result = await getAssessmentResult(a.id);
    if (result) { hasResults = true; break; }
  }
  const plans = await db
    .select({ id: actionPlans.id })
    .from(actionPlans)
    .where(eq(actionPlans.orgId, orgId));
  const actionPlanCount = plans.length;
  return {
    dismissed: (org as any).onboardingDismissed === 1,
    steps: {
      orgCreated: true,
      teamInvited: memberCount > 1,
      assessmentRun: assessmentCount > 0,
      resultsReviewed: hasResults,
      actionPlanCreated: actionPlanCount > 0,
    },
  };
}

// ─── Enterprise Auth & Access ─────────────────────────────────────────────────────

export async function getEnterpriseAuthConfig(orgId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select({
      ssoEnabled: organizations.ssoEnabled,
      ssoProvider: organizations.ssoProvider,
      ssoEntityId: organizations.ssoEntityId,
      ssoSsoUrl: organizations.ssoSsoUrl,
      ssoCertificate: organizations.ssoCertificate,
      scimEnabled: organizations.scimEnabled,
      scimToken: organizations.scimToken,
      rbacModel: organizations.rbacModel,
      customRoles: organizations.customRoles,
    })
    .from(organizations)
    .where(eq(organizations.id, orgId))
    .limit(1);
  return result[0] ?? null;
}

export async function updateEnterpriseAuthConfig(
  orgId: number,
  data: {
    ssoEnabled?: number;
    ssoProvider?: string | null;
    ssoEntityId?: string | null;
    ssoSsoUrl?: string | null;
    ssoCertificate?: string | null;
    scimEnabled?: number;
    scimToken?: string | null;
    rbacModel?: string;
    customRoles?: unknown;
  }
) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(organizations).set(data as any).where(eq(organizations.id, orgId));
}

export async function generateScimToken(orgId: number): Promise<string> {
  const { randomBytes } = await import("crypto");
  const token = `scim_${randomBytes(32).toString("hex")}`;
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(organizations).set({ scimToken: token } as any).where(eq(organizations.id, orgId));
  return token;
}

// ─── Scheduled Reports ────────────────────────────────────────────────────────
export async function getScheduledReports(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(scheduledReports).where(eq(scheduledReports.orgId, orgId)).orderBy(desc(scheduledReports.createdAt));
}
export async function createScheduledReport(data: {
  orgId: number; createdByUserId: number; reportType: string; title: string;
  cadence: "weekly" | "monthly" | "quarterly" | "biannual"; recipients: string[];
  includeModules?: string[];
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const nextRunAt = calcNextRun(data.cadence);
  await db.insert(scheduledReports).values({ ...data, nextRunAt, isActive: 1 });
}
export async function toggleScheduledReport(id: number, orgId: number, isActive: boolean) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(scheduledReports).set({ isActive: isActive ? 1 : 0 }).where(and(eq(scheduledReports.id, id), eq(scheduledReports.orgId, orgId)));
}
export async function deleteScheduledReport(id: number, orgId: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(scheduledReports).where(and(eq(scheduledReports.id, id), eq(scheduledReports.orgId, orgId)));
}
function calcNextRun(cadence: string): Date {
  const d = new Date();
  if (cadence === "weekly") d.setDate(d.getDate() + 7);
  else if (cadence === "monthly") d.setMonth(d.getMonth() + 1);
  else if (cadence === "quarterly") d.setMonth(d.getMonth() + 3);
  else if (cadence === "biannual") d.setMonth(d.getMonth() + 6);
  return d;
}

// ─── Webhooks ─────────────────────────────────────────────────────────────────
export async function getWebhooks(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(webhooks).where(eq(webhooks.orgId, orgId)).orderBy(desc(webhooks.createdAt));
}
export async function createWebhook(data: { orgId: number; name: string; url: string; secret?: string; events: string[] }) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.insert(webhooks).values({ ...data, isActive: 1, failureCount: 0 });
}
export async function toggleWebhook(id: number, orgId: number, isActive: boolean) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(webhooks).set({ isActive: isActive ? 1 : 0 }).where(and(eq(webhooks.id, id), eq(webhooks.orgId, orgId)));
}
export async function deleteWebhook(id: number, orgId: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(webhooks).where(and(eq(webhooks.id, id), eq(webhooks.orgId, orgId)));
}
// ─── Pulse Schedules ──────────────────────────────────────────────────────────
export async function getPulseSchedule(orgId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(pulseSchedules).where(eq(pulseSchedules.orgId, orgId)).limit(1);
  return rows[0] ?? null;
}

export async function upsertPulseSchedule(data: {
  orgId: number;
  createdByUserId: number;
  cadence: "monthly" | "quarterly" | "biannual";
  recipientEmails: string[];
  reminderDaysBefore: number;
  enabled: boolean;
}) {
  const db = await getDb();
  if (!db) return;
  const cadenceDays: Record<string, number> = { monthly: 30, quarterly: 91, biannual: 182 };
  const days = cadenceDays[data.cadence] ?? 91;
  const nextRunAt = new Date();
  nextRunAt.setDate(nextRunAt.getDate() + days);

  const existing = await getPulseSchedule(data.orgId);
  if (existing) {
    await db.update(pulseSchedules)
      .set({
        cadence: data.cadence,
        recipientEmails: data.recipientEmails,
        reminderDaysBefore: data.reminderDaysBefore,
        enabled: data.enabled ? 1 : 0,
        nextRunAt,
      })
      .where(eq(pulseSchedules.orgId, data.orgId));
  } else {
    await db.insert(pulseSchedules).values({
      orgId: data.orgId,
      createdByUserId: data.createdByUserId,
      cadence: data.cadence,
      recipientEmails: data.recipientEmails,
      reminderDaysBefore: data.reminderDaysBefore,
      enabled: data.enabled ? 1 : 0,
      nextRunAt,
    });
  }
  return nextRunAt;
}

export async function getDuePulseSchedules() {
  const db = await getDb();
  if (!db) return [];
  const now = new Date();
  const rows = await db
    .select({
      id: pulseSchedules.id,
      orgId: pulseSchedules.orgId,
      cadence: pulseSchedules.cadence,
      recipientEmails: pulseSchedules.recipientEmails,
      nextRunAt: pulseSchedules.nextRunAt,
      orgName: organizations.name,
    })
    .from(pulseSchedules)
    .innerJoin(organizations, eq(pulseSchedules.orgId, organizations.id))
    .where(eq(pulseSchedules.enabled, 1));
  // Only return schedules whose nextRunAt is in the past or within the next 24 hours
  return rows.filter((r) => {
    if (!r.nextRunAt) return false;
    const diff = new Date(r.nextRunAt).getTime() - now.getTime();
    return diff <= 24 * 60 * 60 * 1000; // due within 24 h
  });
}

export async function updatePulseScheduleNextRun(id: number) {
  const db = await getDb();
  if (!db) return;
  const row = await db.select().from(pulseSchedules).where(eq(pulseSchedules.id, id)).limit(1);
  if (!row[0]) return;
  const cadenceDays: Record<string, number> = { monthly: 30, quarterly: 91, biannual: 182 };
  const days = cadenceDays[row[0].cadence] ?? 91;
  const nextRunAt = new Date();
  nextRunAt.setDate(nextRunAt.getDate() + days);
  await db.update(pulseSchedules)
    .set({ lastRunAt: new Date(), nextRunAt })
    .where(eq(pulseSchedules.id, id));
}

export async function markPulseScheduleRun(orgId: number) {
  const db = await getDb();
  if (!db) return;
  const schedule = await getPulseSchedule(orgId);
  if (!schedule) return;
  const cadenceDays: Record<string, number> = { monthly: 30, quarterly: 91, biannual: 182 };
  const days = cadenceDays[schedule.cadence] ?? 91;
  const nextRunAt = new Date();
  nextRunAt.setDate(nextRunAt.getDate() + days);
  await db.update(pulseSchedules)
    .set({ lastRunAt: new Date(), nextRunAt })
    .where(eq(pulseSchedules.orgId, orgId));
}

/** Manually override the nextRunAt date of a pulse schedule. */
export async function updatePulseScheduleNextRunDate(orgId: number, nextRunAt: Date) {
  const db = await getDb();
  if (!db) return;
  await db.update(pulseSchedules)
    .set({ nextRunAt })
    .where(eq(pulseSchedules.orgId, orgId));
}

/** Toggle the enabled flag of a pulse schedule without changing any other settings. */
export async function togglePulseScheduleEnabled(orgId: number, enabled: boolean) {
  const db = await getDb();
  if (!db) return;
  await db.update(pulseSchedules)
    .set({ enabled: enabled ? 1 : 0 })
    .where(eq(pulseSchedules.orgId, orgId));
}

// ─── Scheduled Report Cron Helpers ───────────────────────────────────────────

export async function getActiveScheduledReports() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(scheduledReports)
    .where(eq(scheduledReports.isActive, 1));
}

export async function markScheduledReportRun(id: number) {
  const db = await getDb();
  if (!db) return;
  const report = await db.select().from(scheduledReports).where(eq(scheduledReports.id, id)).limit(1);
  if (!report[0]) return;
  const cadenceDays: Record<string, number> = { weekly: 7, monthly: 30, quarterly: 91, biannual: 182 };
  const days = cadenceDays[report[0].cadence] ?? 91;
  const nextRunAt = new Date();
  nextRunAt.setDate(nextRunAt.getDate() + days);
  await db.update(scheduledReports)
    .set({ lastRunAt: new Date(), nextRunAt })
    .where(eq(scheduledReports.id, id));
}

// ─── Webhook Dispatch Helpers ─────────────────────────────────────────────────

export async function getActiveWebhooksForEvent(orgId: number, event: string) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(webhooks)
    .where(eq(webhooks.orgId, orgId));
  return rows.filter((w) => {
    const events = Array.isArray(w.events)
      ? w.events
      : (typeof w.events === "string" ? JSON.parse(w.events as string) : []);
    return w.isActive === 1 && (events.includes(event) || events.includes("*"));
  });
}

export async function markWebhookTriggered(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(webhooks)
    .set({ lastTriggeredAt: new Date() })
    .where(eq(webhooks.id, id));
}

export async function incrementWebhookFailure(id: number) {
  const db = await getDb();
  if (!db) return;
  const row = await db.select().from(webhooks).where(eq(webhooks.id, id)).limit(1);
  if (!row[0]) return;
  const newCount = (row[0].failureCount ?? 0) + 1;
  await db.update(webhooks)
    .set({ failureCount: newCount, isActive: newCount >= 5 ? 0 : 1 })
    .where(eq(webhooks.id, id));
}

// ─── API Keys ─────────────────────────────────────────────────────────────────

export async function createApiKey(data: InsertApiKey) {
  const db = await getDb();
  if (!db) return null;
  await db.insert(apiKeys).values(data);
  const rows = await db.select().from(apiKeys)
    .where(eq(apiKeys.keyHash, data.keyHash)).limit(1);
  return rows[0] ?? null;
}

export async function listApiKeys(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(apiKeys)
    .where(eq(apiKeys.orgId, orgId))
    .orderBy(apiKeys.createdAt);
}

export async function revokeApiKey(id: number, orgId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(apiKeys)
    .set({ revokedAt: new Date() })
    .where(and(eq(apiKeys.id, id), eq(apiKeys.orgId, orgId)));
}

export async function getApiKeyByHash(keyHash: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(apiKeys)
    .where(and(eq(apiKeys.keyHash, keyHash), isNull(apiKeys.revokedAt)))
    .limit(1);
  return rows[0] ?? null;
}

export async function touchApiKeyLastUsed(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(apiKeys).set({ lastUsedAt: new Date() }).where(eq(apiKeys.id, id));
}


// ─── Demo Requests ─────────────────────────────────────────────────────────────

export async function createDemoRequest(data: {
  name: string;
  email: string;
  organisation?: string;
  role?: string;
  message?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(demoRequests).values({
    ...data,
    createdAt: Date.now(),
  } as any);
  return Number((result as any)[0]?.insertId ?? 0);
}

export async function listDemoRequests() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(demoRequests).orderBy(desc(demoRequests.createdAt));
}

export async function updateDemoRequestStatus(
  id: number,
  status: "new" | "contacted" | "qualified" | "closed"
) {
  const db = await getDb();
  if (!db) return;
  await db.update(demoRequests).set({ status }).where(eq(demoRequests.id, id));
}

// ─── Community and Peer Learning (3.4.3) ─────────────────────────────────────

// Import new schema tables (already imported at top via schema)
// communityPosts, communityReplies, communityReactions,
// bestPracticeItems, learningModules, learningPathways, userLearningProgress

// ── Forum ─────────────────────────────────────────────────────────────────────

export async function createCommunityPost(data: {
  authorToken: string;
  authorIndustry?: string;
  authorSizeBand?: string;
  dimension?: string;
  title: string;
  body: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const now = Math.floor(Date.now() / 1000);
  const result = await db.insert(communityPosts).values({
    ...data,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  } as any);
  return Number((result as any)[0]?.insertId ?? 0);
}

export async function listCommunityPosts(filters: {
  dimension?: string;
  status?: "pending" | "approved" | "rejected";
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [];
  if (filters.dimension) conditions.push(eq(communityPosts.dimension, filters.dimension));
  if (filters.status) conditions.push(eq(communityPosts.status, filters.status));
  const query = db
    .select()
    .from(communityPosts)
    .orderBy(desc(communityPosts.createdAt))
    .limit(filters.limit ?? 20)
    .offset(filters.offset ?? 0);
  if (conditions.length > 0) {
    return query.where(and(...conditions));
  }
  return query;
}

export async function getCommunityPostById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(communityPosts).where(eq(communityPosts.id, id)).limit(1);
  return result[0];
}

export async function moderateCommunityPost(
  id: number,
  status: "approved" | "rejected",
  moderatorNote?: string
) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db
    .update(communityPosts)
    .set({ status, moderatorNote: moderatorNote ?? null, moderatedAt: Math.floor(Date.now() / 1000) } as any)
    .where(eq(communityPosts.id, id));
}

export async function createCommunityReply(data: {
  postId: number;
  authorToken: string;
  authorIndustry?: string;
  authorSizeBand?: string;
  body: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(communityReplies).values({
    ...data,
    status: "pending",
    createdAt: Math.floor(Date.now() / 1000),
  } as any);
  return Number((result as any)[0]?.insertId ?? 0);
}

export async function listCommunityReplies(postId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(communityReplies)
    .where(and(eq(communityReplies.postId, postId), eq(communityReplies.status, "approved")))
    .orderBy(communityReplies.createdAt);
}

export async function upsertCommunityReaction(data: {
  postId?: number;
  replyId?: number;
  authorToken: string;
  type: "helpful" | "insightful";
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  // Check if reaction already exists (idempotent)
  const conditions = [eq(communityReactions.authorToken, data.authorToken), eq(communityReactions.type, data.type)];
  if (data.postId) conditions.push(eq(communityReactions.postId, data.postId));
  if (data.replyId) conditions.push(eq(communityReactions.replyId, data.replyId));
  const existing = await db.select().from(communityReactions).where(and(...conditions)).limit(1);
  if (existing.length > 0) return; // Already reacted
  await db.insert(communityReactions).values({
    ...data,
    createdAt: Math.floor(Date.now() / 1000),
  } as any);
}

export async function getReactionCounts(postId: number) {
  const db = await getDb();
  if (!db) return { helpful: 0, insightful: 0 };
  const rows = await db
    .select({ type: communityReactions.type, count: sql<number>`COUNT(*)` })
    .from(communityReactions)
    .where(eq(communityReactions.postId, postId))
    .groupBy(communityReactions.type);
  const counts = { helpful: 0, insightful: 0 };
  for (const row of rows) {
    if (row.type === "helpful") counts.helpful = Number(row.count);
    if (row.type === "insightful") counts.insightful = Number(row.count);
  }
  return counts;
}

// ── Best Practice Library ─────────────────────────────────────────────────────

export async function listBestPracticeItems(filters: {
  dimension?: string;
  category?: string;
  industry?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [sql`${bestPracticeItems.publishedAt} IS NOT NULL`];
  if (filters.dimension) conditions.push(eq(bestPracticeItems.dimension, filters.dimension));
  if (filters.category) conditions.push(eq(bestPracticeItems.category, filters.category as any));
  if (filters.industry) conditions.push(eq(bestPracticeItems.industry, filters.industry));
  if (filters.search) {
    const term = `%${filters.search}%`;
    conditions.push(sql`(${bestPracticeItems.title} LIKE ${term} OR ${bestPracticeItems.summary} LIKE ${term} OR ${bestPracticeItems.tags} LIKE ${term})`);
  }
  return db
    .select()
    .from(bestPracticeItems)
    .where(and(...conditions))
    .orderBy(desc(bestPracticeItems.publishedAt))
    .limit(filters.limit ?? 20)
    .offset(filters.offset ?? 0);
}

export async function getBestPracticeItemById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(bestPracticeItems).where(eq(bestPracticeItems.id, id)).limit(1);
  return result[0];
}

export async function createBestPracticeItem(data: InsertBestPracticeItem) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const now = Math.floor(Date.now() / 1000);
  const result = await db.insert(bestPracticeItems).values({
    ...data,
    createdAt: now,
    updatedAt: now,
  } as any);
  return Number((result as any)[0]?.insertId ?? 0);
}

export async function updateBestPracticeItem(id: number, data: Partial<InsertBestPracticeItem>) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(bestPracticeItems).set({ ...data, updatedAt: Math.floor(Date.now() / 1000) } as any).where(eq(bestPracticeItems.id, id));
}

// ── Learning Pathways ─────────────────────────────────────────────────────────

export async function listPublishedLearningPathways() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(learningPathways)
    .where(sql`${learningPathways.publishedAt} IS NOT NULL`)
    .orderBy(learningPathways.id);
}

export async function getLearningPathwayById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(learningPathways).where(eq(learningPathways.id, id)).limit(1);
  return result[0];
}

export async function getLearningModulesByIds(ids: number[]) {
  const db = await getDb();
  if (!db) return [];
  if (ids.length === 0) return [];
  return db.select().from(learningModules).where(inArray(learningModules.id, ids));
}

export async function getLearningModuleById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(learningModules).where(eq(learningModules.id, id)).limit(1);
  return result[0];
}

export async function getUserLearningProgress(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(userLearningProgress).where(eq(userLearningProgress.userId, userId));
}

export async function markModuleComplete(userId: number, moduleId: number, pathwayId?: number, score?: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  // Idempotent: only insert if not already completed
  const existing = await db
    .select()
    .from(userLearningProgress)
    .where(and(eq(userLearningProgress.userId, userId), eq(userLearningProgress.moduleId, moduleId)))
    .limit(1);
  if (existing.length > 0) return existing[0].id;
  const result = await db.insert(userLearningProgress).values({
    userId,
    moduleId,
    pathwayId: pathwayId ?? null,
    completedAt: Math.floor(Date.now() / 1000),
    score: score ?? null,
  } as any);
  return Number((result as any)[0]?.insertId ?? 0);
}

export async function createLearningModule(data: InsertLearningModule) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(learningModules).values({
    ...data,
    createdAt: Math.floor(Date.now() / 1000),
  } as any);
  return Number((result as any)[0]?.insertId ?? 0);
}

export async function createLearningPathway(data: InsertLearningPathway) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(learningPathways).values({
    ...data,
    createdAt: Math.floor(Date.now() / 1000),
  } as any);
  return Number((result as any)[0]?.insertId ?? 0);
}

export async function listAllLearningModules() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(learningModules).orderBy(learningModules.sortOrder, learningModules.id);
}

/** List only published learning modules (publishedAt IS NOT NULL). */
export async function listAllPublishedModules() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(learningModules)
    .where(sql`${learningModules.publishedAt} IS NOT NULL`)
    .orderBy(learningModules.sortOrder, learningModules.id);
}

// ─── AI Generation Audit Log (EU AI Act Art. 50) ──────────────────────────────


/** Log an AI generation event. No personal data — only orgId, feature, and token estimates. */
export async function logAIGeneration(data: {
  feature: string;
  orgId: number | null;
  modelHint?: string;
  promptTokenEstimate?: number;
  outputTokenEstimate?: number;
}) {
  try {
    const db = await getDb();
    if (!db) return null;
    const result = await db.insert(aiGenerationLog).values({
      feature: data.feature,
      orgId: data.orgId,
      modelHint: data.modelHint ?? "gpai",
      promptTokenEstimate: data.promptTokenEstimate ?? null,
      outputTokenEstimate: data.outputTokenEstimate ?? null,
      wasDownloaded: 0,
      humanReviewAcknowledged: 0,
    } as any);
    return Number((result as any)[0]?.insertId ?? 0);
  } catch {
    // Non-fatal — audit log failure must never break the main flow
    return null;
  }
}

/** Mark an AI generation log entry as downloaded. */
export async function markAIGenerationDownloaded(id: number) {
  try {
    const db = await getDb();
    if (!db) return;
    await db.update(aiGenerationLog).set({ wasDownloaded: 1 } as any).where(eq(aiGenerationLog.id, id));
  } catch { /* non-fatal */ }
}

/** Mark an AI generation log entry as human-review-acknowledged. */
export async function markAIGenerationAcknowledged(id: number) {
  try {
    const db = await getDb();
    if (!db) return;
    await db.update(aiGenerationLog).set({
      humanReviewAcknowledged: 1,
      acknowledgedAt: Math.floor(Date.now() / 1000),
    } as any).where(eq(aiGenerationLog.id, id));
  } catch { /* non-fatal */ }
}

/** List AI generation log entries for a given org, newest first. Paginated. */
export async function listAIGenerationLogs(orgId: number, limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(aiGenerationLog)
    .where(eq(aiGenerationLog.orgId, orgId))
    .orderBy(desc(aiGenerationLog.createdAt))
    .limit(limit)
    .offset(offset);
}

/** List all AI generation log entries (platform admin only), newest first. */
export async function listAllAIGenerationLogs(limit = 200, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(aiGenerationLog)
    .orderBy(desc(aiGenerationLog.createdAt))
    .limit(limit)
    .offset(offset);
}

/** Count AI generation events grouped by feature for a given org. */
export async function countAIGenerationByFeature(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      feature: aiGenerationLog.feature,
      count: sql<number>`COUNT(*)`,
      downloads: sql<number>`SUM(${aiGenerationLog.wasDownloaded})`,
      acknowledged: sql<number>`SUM(${aiGenerationLog.humanReviewAcknowledged})`,
    })
    .from(aiGenerationLog)
    .where(eq(aiGenerationLog.orgId, orgId))
    .groupBy(aiGenerationLog.feature)
    .orderBy(sql`COUNT(*) DESC`);
}

/** Subscribe an email to platform update notifications (changelog page). */
export async function subscribeToNewsletter(email: string, source = "changelog") {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  try {
    await db.insert(newsletterSubscribers).values({
      email: email.trim().toLowerCase(),
      source,
      createdAt: Math.floor(Date.now() / 1000),
    });
    return { success: true, alreadySubscribed: false };
  } catch (err: unknown) {
    // Duplicate email — treat as success (idempotent)
    if (err && typeof err === "object" && "code" in err && (err as { code: string }).code === "ER_DUP_ENTRY") {
      return { success: true, alreadySubscribed: true };
    }
    throw err;
  }
}

/** Retrieve all newsletter subscribers for the admin view. */
export async function getNewsletterSubscribers() {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  return db
    .select({
      id: newsletterSubscribers.id,
      email: newsletterSubscribers.email,
      source: newsletterSubscribers.source,
      createdAt: newsletterSubscribers.createdAt,
    })
    .from(newsletterSubscribers)
    .orderBy(sql`${newsletterSubscribers.createdAt} DESC`);
}

// ─── FRIA Assessments ─────────────────────────────────────────────────────────

export async function createFriaAssessment(data: {
  orgId: number;
  createdBy: number;
  systemName: string;
  riskCategory: string;
  systemDescription?: string;
  deploymentContext?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(friaAssessments).values({
    ...data,
    status: "draft",
  } as any);
  return { id: Number((result as any)[0]?.insertId ?? 0) };
}

export async function getOrgFriaAssessments(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(friaAssessments)
    .where(eq(friaAssessments.orgId, orgId))
    .orderBy(sql`${friaAssessments.createdAt} DESC`);
}

export async function getFriaAssessmentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(friaAssessments)
    .where(eq(friaAssessments.id, id))
    .limit(1);
  return result[0];
}

export async function updateFriaAssessment(id: number, data: Partial<FriaAssessment>) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db
    .update(friaAssessments)
    .set({ ...data, updatedAt: Math.floor(Date.now() / 1000) } as any)
    .where(eq(friaAssessments.id, id));
  return { success: true };
}

export async function deleteFriaAssessment(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(friaAssessments).where(eq(friaAssessments.id, id));
  return { success: true };
}

/** Return FRIA status counts for the dashboard widget. */
export async function getFriaStats(orgId: number): Promise<{
  draft: number;
  inReview: number;
  completed: number;
  total: number;
  recentSystemName: string | null;
}> {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const rows = await db
    .select({
      status: friaAssessments.status,
      systemName: friaAssessments.systemName,
      createdAt: friaAssessments.createdAt,
    })
    .from(friaAssessments)
    .where(eq(friaAssessments.orgId, orgId))
    .orderBy(sql`${friaAssessments.createdAt} DESC`);

  let draft = 0, inReview = 0, completed = 0;
  for (const r of rows) {
    if (r.status === "draft") draft++;
    else if (r.status === "in_review") inReview++;
    else if (r.status === "completed") completed++;
  }
  return {
    draft,
    inReview,
    completed,
    total: rows.length,
    recentSystemName: rows[0]?.systemName ?? null,
  };
}

// -- User profile --

/** Update the display name for a user. */
export async function updateUserName(userId: number, name: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(users).set({ name }).where(eq(users.id, userId));
}

// -- Notification Preferences --
export async function getNotificationPrefs(userId: number, orgId: number): Promise<{ pulseReminders: boolean; regulatoryAlerts: boolean }> {
  const db = await getDb();
  const defaultPrefs = { pulseReminders: true, regulatoryAlerts: true };
  if (!db) return defaultPrefs;
  const result = await db
    .select({ notificationPrefs: orgMembers.notificationPrefs })
    .from(orgMembers)
    .where(and(eq(orgMembers.userId, userId), eq(orgMembers.orgId, orgId)))
    .limit(1);
  if (!result[0]?.notificationPrefs) return defaultPrefs;
  try {
    return { ...defaultPrefs, ...JSON.parse(result[0].notificationPrefs) };
  } catch {
    return defaultPrefs;
  }
}

export async function updateNotificationPrefs(
  userId: number,
  orgId: number,
  prefs: { pulseReminders: boolean; regulatoryAlerts: boolean },
  opts?: { rotateUnsubscribeToken?: boolean }
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error('DB unavailable');
  if (opts?.rotateUnsubscribeToken || prefs.regulatoryAlerts) {
    // Rotate the unsubscribe token whenever regulatory alerts are (re-)enabled
    const { randomBytes } = await import('crypto');
    const token = randomBytes(32).toString('hex');
    const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000;
    await db
      .update(orgMembers)
      .set({ notificationPrefs: JSON.stringify(prefs), unsubscribeToken: token, unsubscribeTokenExpiresAt: expiresAt })
      .where(and(eq(orgMembers.userId, userId), eq(orgMembers.orgId, orgId)));
  } else {
    await db
      .update(orgMembers)
      .set({ notificationPrefs: JSON.stringify(prefs) })
      .where(and(eq(orgMembers.userId, userId), eq(orgMembers.orgId, orgId)));
  }
}

// -- Notification preference filters --
/** Returns emails of org members who have pulse reminders enabled (default: true if no prefs set). */
export async function getOrgMembersWithPulseRemindersEnabled(orgId: number): Promise<string[]> {
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .select({ email: users.email, notificationPrefs: orgMembers.notificationPrefs })
    .from(orgMembers)
    .innerJoin(users, eq(orgMembers.userId, users.id))
    .where(eq(orgMembers.orgId, orgId));
  return rows
    .filter((r) => {
      if (!r.notificationPrefs) return true; // default: enabled
      try {
        const prefs = JSON.parse(r.notificationPrefs);
        return prefs.pulseReminders !== false;
      } catch {
        return true;
      }
    })
    .map((r) => r.email)
    .filter((e): e is string => !!e);
}

/** Returns emails of org members who have regulatory alerts enabled (default: true if no prefs set). */
export async function getOrgMembersWithRegulatoryAlertsEnabled(orgId: number): Promise<string[]> {
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .select({ email: users.email, notificationPrefs: orgMembers.notificationPrefs })
    .from(orgMembers)
    .innerJoin(users, eq(orgMembers.userId, users.id))
    .where(eq(orgMembers.orgId, orgId));
  return rows
    .filter((r) => {
      if (!r.notificationPrefs) return true; // default: enabled
      try {
        const prefs = JSON.parse(r.notificationPrefs);
        return prefs.regulatoryAlerts !== false;
      } catch {
        return true;
      }
    })
    .map((r) => r.email)
    .filter((e): e is string => !!e);
}

// ─── Platform Invite Nudge ────────────────────────────────────────────────────

/**
 * Returns pending platform invites that were sent exactly 7 days ago (±12 hours)
 * and have not yet been accepted. Used by the 7-day invite nudge cron job.
 */
export async function getPendingInvitesNeedingNudge() {
  const db = await getDb();
  if (!db) return [];
  // Window: sent between 6.5 and 7.5 days ago
  const windowStart = new Date(Date.now() - 7.5 * 24 * 60 * 60 * 1000);
  const windowEnd = new Date(Date.now() - 6.5 * 24 * 60 * 60 * 1000);
  const rows = await db
    .select()
    .from(platformInvites)
    .where(
      and(
        eq(platformInvites.status, "pending"),
        gte(platformInvites.sentAt, windowStart),
        lte(platformInvites.sentAt, windowEnd),
        isNull(platformInvites.nudgeSentAt) // only nudge once
      )
    );
  return rows;
}

/**
 * Marks a platform invite as nudged by setting nudgeSentAt to now.
 * Prevents the daily cron from sending duplicate nudge emails.
 */
export async function markInviteNudgeSent(inviteId: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db
    .update(platformInvites)
    .set({ nudgeSentAt: new Date() })
    .where(eq(platformInvites.id, inviteId));
}

// ─── Unsubscribe Token (regulatory digest one-click opt-out) ─────────────────

/**
 * Generates (or regenerates) a unique unsubscribe token for a specific org member.
 * Returns the token string so it can be embedded in the digest email.
 */
/** 30-day TTL for unsubscribe tokens (milliseconds) */
const UNSUBSCRIBE_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export async function generateUnsubscribeToken(userId: number, orgId: number): Promise<string> {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const { randomBytes } = await import("crypto");
  const token = randomBytes(32).toString("hex");
  const expiresAt = Date.now() + UNSUBSCRIBE_TOKEN_TTL_MS;
  await db
    .update(orgMembers)
    .set({ unsubscribeToken: token, unsubscribeTokenExpiresAt: expiresAt })
    .where(and(eq(orgMembers.userId, userId), eq(orgMembers.orgId, orgId)));
  return token;
}

/**
 * Looks up an org member by their unsubscribe token.
 * Returns the userId and orgId if found, or null if the token is invalid.
 */
export async function getOrgMemberByUnsubscribeToken(
  token: string
): Promise<{ userId: number; orgId: number; expired: boolean; email: string; name: string | null } | null> {
  const db = await getDb();
  if (!db) return null;
  const rows = await db
    .select({
      userId: orgMembers.userId,
      orgId: orgMembers.orgId,
      unsubscribeTokenExpiresAt: orgMembers.unsubscribeTokenExpiresAt,
      email: users.email,
      name: users.name,
    })
    .from(orgMembers)
    .innerJoin(users, eq(orgMembers.userId, users.id))
    .where(eq(orgMembers.unsubscribeToken, token))
    .limit(1);
  if (!rows[0]) return null;
  const expired = rows[0].unsubscribeTokenExpiresAt != null && rows[0].unsubscribeTokenExpiresAt < Date.now();
  return { userId: rows[0].userId, orgId: rows[0].orgId, expired, email: rows[0].email ?? "", name: rows[0].name ?? null };
}

/**
 * Rotates the unsubscribe token for a member (e.g. after re-subscribing).
 * Generates a fresh token with a new 30-day expiry.
 */
export async function rotateUnsubscribeToken(userId: number, orgId: number): Promise<string> {
  return generateUnsubscribeToken(userId, orgId);
}

// ─── Digest Send History ──────────────────────────────────────────────────────

/**
 * Records a digest send event in the digest_sends table.
 */
export async function logDigestSend(
  opts: Omit<InsertDigestSend, "id">
): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.insert(digestSends).values({ ...opts, sentAt: opts.sentAt ?? Date.now() });
}

/**
 * Returns the most recent digest send records (up to 20).
 */
export async function getDigestSendHistory(limit = 20): Promise<DigestSend[]> {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(digestSends)
    .orderBy(desc(digestSends.sentAt))
    .limit(limit);
}

/**
 * Returns live platform-wide stats for the public landing page metrics strip.
 * Counts active organisations and completed assessments; static values for
 * instrument items, dimensions, sectors, and frameworks are returned as constants.
 */
export async function getPlatformStats(): Promise<{
  orgCount: number;
  assessmentCount: number;
  itemCount: number;
  dimensionCount: number;
  sectorCount: number;
  frameworkCount: number;
}> {
  const db = await getDb();
  // Static instrument constants
  const STATIC = { itemCount: 50, dimensionCount: 5, sectorCount: 3, frameworkCount: 6 };
  if (!db) return { orgCount: 0, assessmentCount: 0, ...STATIC };
  try {
    const [orgRow] = await db.select({ count: sql<number>`count(*)` }).from(organizations);
    const [assessRow] = await db.select({ count: sql<number>`count(*)` }).from(assessments);
    return {
      orgCount: Number(orgRow?.count ?? 0),
      assessmentCount: Number(assessRow?.count ?? 0),
      ...STATIC,
    };
  } catch {
    return { orgCount: 0, assessmentCount: 0, ...STATIC };
  }
}

// ─── Regulatory Update Subscribers ───────────────────────────────────────────

const REGULATORY_CONSENT_TEXT =
  "I agree to receive regulatory update digests from The Responsible AI Center about EU AI Act and Digital Omnibus developments. I can unsubscribe at any time. Data processed under GDPR Article 6(1)(a).";

/** Subscribe an email to regulatory update digests. Records explicit GDPR consent. */
export async function subscribeToRegulatoryUpdates(email: string) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  try {
    await db.insert(regulatorySubscribers).values({
      email: email.trim().toLowerCase(),
      consentGivenAt: Date.now(),
      consentSource: "regulatory_updates_page",
      consentText: REGULATORY_CONSENT_TEXT,
    });
    return { success: true, alreadySubscribed: false };
  } catch (err: unknown) {
    if (err && typeof err === "object" && "code" in err && (err as { code: string }).code === "ER_DUP_ENTRY") {
      return { success: true, alreadySubscribed: true };
    }
    throw err;
  }
}

/** Unsubscribe an email from regulatory update digests. */
export async function unsubscribeFromRegulatoryUpdates(email: string) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  await db
    .update(regulatorySubscribers)
    .set({ unsubscribedAt: Date.now() })
    .where(eq(regulatorySubscribers.email, email.trim().toLowerCase()));
  return { success: true };
}
