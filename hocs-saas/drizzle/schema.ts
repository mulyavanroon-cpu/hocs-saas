import {
  integer,
  bigint,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
  real,
  boolean,
  json,
  smallint,
} from "drizzle-orm/pg-core";

// ─── Users ────────────────────────────────────────────────────────────────────

export const users = pgTable("users", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: text().default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Organizations ────────────────────────────────────────────────────────────

export const organizations = pgTable("organizations", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  industry: text(),
  sizeBand: text(),
  subscriptionTier: text()
    .default("starter")
    .notNull(),
  primaryContactEmail: varchar("primaryContactEmail", { length: 320 }),
  logoUrl: text("logoUrl"),
  onboardingDismissed: tinyinteger("onboardingDismissed").default(0).notNull(),
  // ── Enterprise Auth & Access ──────────────────────────────────────────────
  ssoEnabled: tinyinteger("ssoEnabled").default(0).notNull(),
  ssoProvider: varchar("ssoProvider", { length: 64 }),
  ssoEntityId: varchar("ssoEntityId", { length: 512 }),
  ssoSsoUrl: varchar("ssoSsoUrl", { length: 512 }),
  ssoCertificate: text("ssoCertificate"),
  scimEnabled: tinyinteger("scimEnabled").default(0).notNull(),
  scimToken: varchar("scimToken", { length: 256 }),
  rbacModel: varchar("rbacModel", { length: 32 }).default("standard").notNull(),
  customRoles: json("customRoles"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Organization = typeof organizations.$inferSelect;

// ─── Organization Members ─────────────────────────────────────────────────────

export const orgMembers = pgTable("org_members", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  orgId: integer("orgId").notNull(),
  userId: integer("userId").notNull(),
  orgRole: text().default("respondent").notNull(),
  // JSON: { pulseReminders: boolean, regulatoryAlerts: boolean }
  notificationPrefs: text("notificationPrefs").default('{"pulseReminders":true,"regulatoryAlerts":true}'),
  unsubscribeToken: varchar("unsubscribe_token", { length: 64 }), // one-click unsubscribe token for regulatory digest emails
  unsubscribeTokenExpiresAt: biginteger("unsubscribe_token_expires_at", { mode: "number" }), // Unix ms expiry for the unsubscribe token
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type OrgMember = typeof orgMembers.$inferSelect;

// ─── Invitations ──────────────────────────────────────────────────────────────

export const invitations = pgTable("invitations", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  orgId: integer("orgId").notNull(),
  assessmentId: integer("assessmentId"),
  email: varchar("email", { length: 320 }).notNull(),
  token: varchar("token", { length: 128 }).notNull().unique(),
  orgRole: text().default("respondent").notNull(),
  status: text().default("pending").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Invitation = typeof invitations.$inferSelect;

// ─── Assessments ──────────────────────────────────────────────────────────────

export const assessments = pgTable("assessments", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  orgId: integer("orgId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  type: text().default("full").notNull(),
  language: text().default("en").notNull(),
  status: text().default("draft").notNull(),
  deployDate: timestamp("deployDate"),
  closeDate: timestamp("closeDate"),
  responseCount: integer("responseCount").default(0).notNull(),
  targetCount: integer("targetCount").default(0).notNull(),
  createdBy: integer("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Assessment = typeof assessments.$inferSelect;

// ─── Responses ────────────────────────────────────────────────────────────────

export const responses = pgTable("responses", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  assessmentId: integer("assessmentId").notNull(),
  orgId: integer("orgId").notNull(),
  respondentId: varchar("respondentId", { length: 128 }).notNull(), // anonymized token
  // Section A context
  primaryRole: varchar("primaryRole", { length: 64 }),
  function: varchar("function", { length: 64 }),
  industry: varchar("industry", { length: 64 }),
  orgSize: varchar("orgSize", { length: 64 }),
  aiUsageLevel: varchar("aiUsageLevel", { length: 64 }),
  aiGovernanceFramework: varchar("aiGovernanceFramework", { length: 64 }),
  // Scores per section stored as JSON arrays of item responses
  sectionB: json("sectionB"), // [b1..b14] attitude + behavioral
  sectionC: json("sectionC"),
  sectionD: json("sectionD"),
  sectionE: json("sectionE"),
  sectionF: json("sectionF"),
  sectionG: json("sectionG"), // free text answers
  // Completion tracking
  status: text().default("in_progress").notNull(),
  currentSection: varchar("currentSection", { length: 8 }).default("A"),
  completionTimeSeconds: integer("completionTimeSeconds"),
  socialDesirabilityFlag: boolean("socialDesirabilityFlag").default(false),
  attentionCheckFailed: boolean("attentionCheckFailed").default(false),
  startedAt: timestamp("startedAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
  lastSavedAt: timestamp("lastSavedAt").defaultNow().notNull(),
});

export type Response = typeof responses.$inferSelect;

// ─── Dimension Scores ─────────────────────────────────────────────────────────

export const dimensionScores = pgTable("dimension_scores", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  assessmentId: integer("assessmentId").notNull(),
  orgId: integer("orgId").notNull(),
  dimension: text().notNull(),
  attitudeScore: real("attitudeScore").notNull(), // 10-50 from attitude items
  behaviourScore: real("behaviourScore").notNull(), // 0-12 from behavioural items
  compositeScore: real("compositeScore").notNull(), // 60% attitude + 40% behaviour, normalized 10-50
  classification: text().notNull(),
  itemMeans: json("itemMeans"), // mean per item for bar chart
  benchmarkPercentile: real("benchmarkPercentile"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type DimensionScore = typeof dimensionScores.$inferSelect;

// ─── Assessment Results (org-level aggregate) ─────────────────────────────────

export const assessmentResults = pgTable("assessment_results", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  assessmentId: integer("assessmentId").notNull().unique(),
  orgId: integer("orgId").notNull(),
  overallScore: real("overallScore").notNull(), // 50-250
  maturityLevel: text().notNull(),
  psychologicalSafetyScore: real("psychologicalSafetyScore"),
  growthOrientationScore: real("growthOrientationScore"),
  adaptiveFlexibilityScore: real("adaptiveFlexibilityScore"),
  consciousOwnershipScore: real("consciousOwnershipScore"),
  criticalEngagementScore: real("criticalEngagementScore"),
  responseCount: integer("responseCount").notNull(),
  completionRate: real("completionRate"),
  calculatedAt: timestamp("calculatedAt").defaultNow().notNull(),
});

export type AssessmentResult = typeof assessmentResults.$inferSelect;

// ─── Risk Patterns ────────────────────────────────────────────────────────────

export const riskPatterns = pgTable("risk_patterns", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  assessmentId: integer("assessmentId").notNull(),
  orgId: integer("orgId").notNull(),
  patternType: text().notNull(),
  severity: text().notNull(),
  affectedDimensions: json("affectedDimensions"), // array of dimension names
  affectedPopulationCount: integer("affectedPopulationCount"),
  detectedAt: timestamp("detectedAt").defaultNow().notNull(),
});

export type RiskPattern = typeof riskPatterns.$inferSelect;

// ─── Action Plans ─────────────────────────────────────────────────────────────

export const actionPlans = pgTable("action_plans", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  orgId: integer("orgId").notNull(),
  assessmentId: integer("assessmentId"),
  title: varchar("title", { length: 255 }).notNull(),
  dimension: text(),
  interventionType: varchar("interventionType", { length: 128 }),
  description: text("description"),
  priority: text().default("medium"),
  status: text().default("not_started"),
  owner: varchar("owner", { length: 255 }),
  dueDate: timestamp("dueDate"),
  progressPct: tinyinteger("progressPct").default(0),
  euAiActArticle: varchar("euAiActArticle", { length: 32 }), // e.g. "Article 4"
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type ActionPlan = typeof actionPlans.$inferSelect;

// ─── Pulse Surveys ────────────────────────────────────────────────────────────

export const pulseSurveys = pgTable("pulse_surveys", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  orgId: integer("orgId").notNull(),
  parentAssessmentId: integer("parentAssessmentId"), // the full assessment this tracks
  assessmentId: integer("assessmentId"), // the pulse assessment record
  cadence: text().default("quarterly"),
  status: text().default("scheduled"),
  scheduledDate: timestamp("scheduledDate"),
  autoSchedule: boolean("autoSchedule").default(false), // auto-create next pulse on completion
  regressionAlertSent: boolean("regressionAlertSent").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PulseSurvey = typeof pulseSurveys.$inferSelect;

// ─── Benchmark Data ───────────────────────────────────────────────────────────

export const benchmarkData = pgTable("benchmark_data", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  industry: varchar("industry", { length: 64 }).notNull(),
  sizeBand: varchar("sizeBand", { length: 64 }).notNull(),
  dimension: text().notNull(),
  mean: real("mean").notNull(),
  median: real("median").notNull(),
  stdDev: real("stdDev").notNull(),
  p25: real("p25"),
  p50: real("p50"),
  p75: real("p75"),
  p90: real("p90"),
  sampleSize: integer("sampleSize").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type BenchmarkData = typeof benchmarkData.$inferSelect;

// ─── Notifications / Reminders ────────────────────────────────────────────────

export const reminderLog = pgTable("reminder_log", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  assessmentId: integer("assessmentId").notNull(),
  respondentId: varchar("respondentId", { length: 128 }).notNull(),
  email: varchar("email", { length: 320 }),
  reminderDay: tinyinteger("reminderDay"), // 3 or 5
  sentAt: timestamp("sentAt").defaultNow().notNull(),
});

// ─── Regulatory Updates (curated EU AI Act feed) ──────────────────────────────

export const regulatoryUpdates = pgTable("regulatory_updates", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  externalId: varchar("externalId", { length: 64 }).unique(),
  publishedDate: timestamp("publishedDate").notNull(),
  title: varchar("title", { length: 512 }).notNull(),
  summary: text("summary"),
  url: text("url"),
  tags: json("tags"), // string[]
  relevance: text().default("monitor").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type RegulatoryUpdate = typeof regulatoryUpdates.$inferSelect;

// ─── Narrative Insights (LLM-generated per assessment) ───────────────────────

export const narrativeInsights = pgTable("narrative_insights", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  assessmentId: integer("assessmentId").notNull().unique(),
  orgId: integer("orgId").notNull(),
  overallNarrative: text("overallNarrative"),
  dimensionNarratives: json("dimensionNarratives"), // Record<Dimension, string>
  sectionGThemes: json("sectionGThemes"), // { dimension: string, themes: {theme: string, quotes: string[]}[] }[]
  generatedAt: timestamp("generatedAt").defaultNow().notNull(),
});

export type NarrativeInsight = typeof narrativeInsights.$inferSelect;

// ─── Organisation Audit Log ───────────────────────────────────────────────────
export const orgAuditLog = pgTable("org_audit_log", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  orgId: integer("orgId").notNull(),
  actorId: integer("actorId").notNull(),          // user who performed the action
  actorName: varchar("actorName", { length: 255 }),
  targetUserId: integer("targetUserId"),           // user the action was performed on
  targetUserName: varchar("targetUserName", { length: 255 }),
  action: text().notNull(),
  detail: text("detail"),                      // human-readable description
  metadata: json("metadata"),                  // { oldRole, newRole, inviteEmail, etc. }
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type OrgAuditLogEntry = typeof orgAuditLog.$inferSelect;

// ─── Report Downloads ─────────────────────────────────────────────────────────
export const reportDownloads = pgTable("report_downloads", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  orgId: integer("orgId").notNull(),
  assessmentId: integer("assessmentId").notNull(),
  reportType: text().notNull(),
  downloadedBy: integer("downloadedBy").notNull(),
  downloadedAt: timestamp("downloadedAt").defaultNow().notNull(),
});
export type ReportDownload = typeof reportDownloads.$inferSelect;

// ─── Custom Questions (Enterprise) ───────────────────────────────────────────
export const customQuestions = pgTable("custom_questions", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  orgId: integer("orgId").notNull(),
  text: text("text").notNull(),
  type: text().default("likert5").notNull(),
  section: varchar("section", { length: 8 }).default("G"), // shown after which section
  scoringWeight: real("scoringWeight").default(1.0), // relative weight in custom score
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type CustomQuestion = typeof customQuestions.$inferSelect;

export const customResponses = pgTable("custom_responses", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  assessmentId: integer("assessmentId").notNull(),
  orgId: integer("orgId").notNull(),
  questionId: integer("questionId").notNull(),
  respondentId: varchar("respondentId", { length: 128 }).notNull(),
  value: text("value"), // numeric or text depending on question type
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type CustomResponse = typeof customResponses.$inferSelect;

// ─── Business Units (Enterprise) ─────────────────────────────────────────────
export const businessUnits = pgTable("business_units", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  orgId: integer("orgId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  region: varchar("region", { length: 128 }),
  parentUnitId: integer("parentUnitId"), // null = top-level BU
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});
export type BusinessUnit = typeof businessUnits.$inferSelect;

// ─── Platform Admin Audit Log ─────────────────────────────────────────────────
// Records every tier change made by the platform owner via the Platform Admin panel.
export const platformAuditLog = pgTable("platform_audit_log", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  actorOpenId: varchar("actorOpenId", { length: 128 }).notNull(),
  actorName: varchar("actorName", { length: 255 }).notNull(),
  orgId: integer("orgId").notNull(),
  orgName: varchar("orgName", { length: 255 }).notNull(),
  action: varchar("action", { length: 64 }).notNull(), // e.g. "tier_change"
  fromTier: varchar("fromTier", { length: 32 }),
  toTier: varchar("toTier", { length: 32 }).notNull(),
  note: text("note"), // optional free-text reason
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type PlatformAuditLogEntry = typeof platformAuditLog.$inferSelect;

// ─── Support Tickets ──────────────────────────────────────────────────────────
// Stores contact form submissions from the Support Centre page.
export const supportTickets = pgTable("support_tickets", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  orgId: integer("orgId"), // null for unauthenticated submissions
  userId: integer("userId"), // null for unauthenticated submissions
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  subject: varchar("subject", { length: 500 }).notNull(),
  message: text("message").notNull(),
  tier: varchar("tier", { length: 32 }).default("starter").notNull(),
  status: text().default("open").notNull(),
  resolvedAt: timestamp("resolvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});
export type SupportTicket = typeof supportTickets.$inferSelect;

// ─── Scheduled Reports ────────────────────────────────────────────────────────
export const scheduledReports = pgTable("scheduled_reports", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  orgId: integer("orgId").notNull(),
  createdByUserId: integer("createdByUserId").notNull(),
  reportType: varchar("reportType", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  cadence: text().notNull().default("quarterly"),
  recipients: json("recipients").$type<string[]>().notNull(),
  includeModules: json("includeModules").$type<string[]>(),
  lastRunAt: timestamp("lastRunAt"),
  nextRunAt: timestamp("nextRunAt"),
  isActive: tinyinteger("isActive").notNull().default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});
export type ScheduledReport = typeof scheduledReports.$inferSelect;

// ─── Webhooks ─────────────────────────────────────────────────────────────────
export const webhooks = pgTable("webhooks", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  orgId: integer("orgId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  url: varchar("url", { length: 1024 }).notNull(),
  secret: varchar("secret", { length: 255 }),
  events: json("events").$type<string[]>().notNull(),
  isActive: tinyinteger("isActive").notNull().default(1),
  lastTriggeredAt: timestamp("lastTriggeredAt"),
  failureCount: integer("failureCount").notNull().default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});
export type Webhook = typeof webhooks.$inferSelect;

// ─── Pulse Schedules ──────────────────────────────────────────────────────────
export const pulseSchedules = pgTable("pulse_schedules", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  orgId: integer("orgId").notNull(),
  createdByUserId: integer("createdByUserId").notNull(),
  cadence: text().notNull().default("quarterly"),
  recipientEmails: json("recipientEmails").$type<string[]>().notNull(),
  reminderDaysBefore: integer("reminderDaysBefore").notNull().default(7),
  enabled: tinyinteger("enabled").notNull().default(1),
  nextRunAt: timestamp("nextRunAt"),
  lastRunAt: timestamp("lastRunAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});
export type PulseSchedule = typeof pulseSchedules.$inferSelect;

// ─── API Keys (GRC Integration) ───────────────────────────────────────────────
export const apiKeys = pgTable("api_keys", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  orgId: integer("orgId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  keyHash: varchar("keyHash", { length: 64 }).notNull().unique(),
  keyPrefix: varchar("keyPrefix", { length: 12 }).notNull(),
  scopes: varchar("scopes", { length: 512 }).notNull().default('["read"]'),
  lastUsedAt: timestamp("lastUsedAt"),
  expiresAt: timestamp("expiresAt"),
  revokedAt: timestamp("revokedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = typeof apiKeys.$inferInsert;

// ─── Demo Requests ─────────────────────────────────────────────────────────────
export const demoRequests = pgTable("demo_requests", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  organisation: varchar("organisation", { length: 255 }),
  role: varchar("role", { length: 255 }),
  message: text("message"),
  status: text().notNull().default("new"),
  createdAt: integer("created_at").notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
});
export type DemoRequest = typeof demoRequests.$inferSelect;
export type InsertDemoRequest = typeof demoRequests.$inferInsert;

// ─── Community and Peer Learning (3.4.3) ─────────────────────────────────────

/**
 * community_posts
 * Privacy: authorToken is SHA-256(userId + COMMUNITY_SALT) — one-way, non-reversible.
 * No org name, user name, or email is stored. Only industry + sizeBand from org profile.
 */
export const communityPosts = pgTable("community_posts", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  // Anonymised author identity — never the userId itself
  authorToken: varchar("author_token", { length: 64 }).notNull(),
  // Contextual signals shown to peers (no org name)
  authorIndustry: varchar("author_industry", { length: 100 }),
  authorSizeBand: varchar("author_size_band", { length: 50 }),
  // Content
  dimension: varchar("dimension", { length: 100 }),
  title: varchar("title", { length: 255 }).notNull(),
  body: text("body").notNull(),
  // Moderation: posts are hidden until approved
  status: text().notNull().default("pending"),
  moderatorNote: text("moderator_note"),
  moderatedAt: integer("moderated_at"),
  createdAt: integer("created_at").notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
  updatedAt: integer("updated_at").notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
});
export type CommunityPost = typeof communityPosts.$inferSelect;
export type InsertCommunityPost = typeof communityPosts.$inferInsert;

export const communityReplies = pgTable("community_replies", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  postId: integer("post_id").notNull(),
  authorToken: varchar("author_token", { length: 64 }).notNull(),
  authorIndustry: varchar("author_industry", { length: 100 }),
  authorSizeBand: varchar("author_size_band", { length: 50 }),
  body: text("body").notNull(),
  status: text().notNull().default("pending"),
  createdAt: integer("created_at").notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
});
export type CommunityReply = typeof communityReplies.$inferSelect;
export type InsertCommunityReply = typeof communityReplies.$inferInsert;

export const communityReactions = pgTable("community_reactions", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  postId: integer("post_id"),
  replyId: integer("reply_id"),
  authorToken: varchar("author_token", { length: 64 }).notNull(),
  type: text().notNull(),
  createdAt: integer("created_at").notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
});
export type CommunityReaction = typeof communityReactions.$inferSelect;

/**
 * best_practice_items
 * Curated library of anonymised case studies, intervention templates, and governance frameworks.
 * authorLabel is a human-readable anonymised label (e.g. "Financial Services · Large Organisation").
 */
export const bestPracticeItems = pgTable("best_practice_items", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: varchar("title", { length: 255 }).notNull(),
  summary: text("summary").notNull(),
  body: text("body").notNull(),
  dimension: varchar("dimension", { length: 100 }),
  category: text().notNull().default("guide"),
  industry: varchar("industry", { length: 100 }),
  sizeBand: varchar("size_band", { length: 50 }),
  tags: text("tags"), // JSON array stored as text
  authorLabel: varchar("author_label", { length: 255 }), // e.g. "Financial Services · Large Organisation"
  publishedAt: integer("published_at"),
  createdAt: integer("created_at").notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
  updatedAt: integer("updated_at").notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
});
export type BestPracticeItem = typeof bestPracticeItems.$inferSelect;
export type InsertBestPracticeItem = typeof bestPracticeItems.$inferInsert;

/**
 * learning_modules
 * Individual learning units aligned to HOCS dimensions.
 * contentBlocks is a JSON array of {type, content} blocks (text, video_url, quiz).
 */
export const learningModules = pgTable("learning_modules", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  dimension: varchar("dimension", { length: 100 }).notNull(),
  estimatedMinutes: integer("estimated_minutes").notNull().default(15),
  contentBlocks: text("content_blocks").notNull().default("[]"), // JSON
  sortOrder: integer("sort_order").notNull().default(0),
  publishedAt: integer("published_at"),
  createdAt: integer("created_at").notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
});
export type LearningModule = typeof learningModules.$inferSelect;
export type InsertLearningModule = typeof learningModules.$inferInsert;

/**
 * learning_pathways
 * Structured sequences of modules aligned to one or more HOCS dimensions.
 * moduleIds is a JSON array of ordered module IDs.
 */
export const learningPathways = pgTable("learning_pathways", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  dimensions: text("dimensions").notNull().default("[]"), // JSON array of dimension keys
  moduleIds: text("module_ids").notNull().default("[]"), // JSON array of ordered module IDs
  targetRole: varchar("target_role", { length: 100 }), // optional: individual_contributor, manager, etc.
  estimatedMinutes: integer("estimated_minutes").notNull().default(60),
  publishedAt: integer("published_at"),
  createdAt: integer("created_at").notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
});
export type LearningPathway = typeof learningPathways.$inferSelect;
export type InsertLearningPathway = typeof learningPathways.$inferInsert;

/**
 * user_learning_progress
 * Tracks which modules each user has completed.
 * Privacy: userId is the internal user ID — only visible to the user themselves and platform admins.
 */
export const userLearningProgress = pgTable("user_learning_progress", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").notNull(),
  moduleId: integer("module_id").notNull(),
  pathwayId: integer("pathway_id"),
  completedAt: integer("completed_at").notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
  score: integer("score"), // optional quiz score 0–100
});
export type UserLearningProgress = typeof userLearningProgress.$inferSelect;
export type InsertUserLearningProgress = typeof userLearningProgress.$inferInsert;

/**
 * ai_generation_log
 * Article 50 EU AI Act compliance — audit trail for all AI-generated content.
 * Privacy: orgId stored (not userId) to avoid individual-level tracking.
 * Retention: minimum 12 months per EU AI Act Code of Practice Commitment 4.
 */
export const aiGenerationLog = pgTable("ai_generation_log", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  feature: varchar("feature", { length: 100 }).notNull(), // e.g. "narrative_insights", "board_report"
  orgId: integer("org_id").notNull(),
  modelHint: varchar("model_hint", { length: 100 }).notNull().default("gpai"), // GPAI model type
  promptTokenEstimate: integer("prompt_token_estimate"), // approximate, not exact
  outputTokenEstimate: integer("output_token_estimate"),
  wasDownloaded: tinyinteger("was_downloaded").notNull().default(0), // 1 if user downloaded the output
  humanReviewAcknowledged: tinyinteger("human_review_acknowledged").notNull().default(0), // 1 if user confirmed review
  acknowledgedAt: integer("acknowledged_at"), // timestamp of acknowledgement
  createdAt: integer("created_at").notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
});
export type AIGenerationLog = typeof aiGenerationLog.$inferSelect;
export type InsertAIGenerationLog = typeof aiGenerationLog.$inferInsert;

/**
 * newsletter_subscribers
 * Stores email addresses of users who opt in to platform update notifications
 * from the What's New changelog page.
 */
export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  source: varchar("source", { length: 100 }).notNull().default("changelog"),
  createdAt: integer("created_at").notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
});
export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type InsertNewsletterSubscriber = typeof newsletterSubscribers.$inferInsert;

/**
 * fria_assessments
 * Article 27 EU AI Act — Fundamental Rights Impact Assessment.
 * Stores structured FRIA records for high-risk AI systems.
 * Required for deployers of high-risk AI systems under EU AI Act Article 27.
 */
export const friaAssessments = pgTable("fria_assessments", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  orgId: integer("org_id").notNull(),
  createdBy: integer("created_by").notNull(),
  status: varchar("status", { length: 50 }).notNull().default("draft"),
  systemName: varchar("system_name", { length: 255 }).notNull(),
  systemDescription: text("system_description"),
  riskCategory: varchar("risk_category", { length: 100 }).notNull(),
  deploymentContext: text("deployment_context"),
  affectedGroups: text("affected_groups"),
  geographicScope: varchar("geographic_scope", { length: 255 }),
  estimatedAffectedPersons: varchar("estimated_affected_persons", { length: 100 }),
  impactOnPrivacy: varchar("impact_on_privacy", { length: 50 }),
  impactOnNonDiscrimination: varchar("impact_on_non_discrimination", { length: 50 }),
  impactOnHumanDignity: varchar("impact_on_human_dignity", { length: 50 }),
  impactOnFreedomOfExpression: varchar("impact_on_freedom_of_expression", { length: 50 }),
  impactOnAccessToServices: varchar("impact_on_access_to_services", { length: 50 }),
  impactNarrative: text("impact_narrative"),
  humanOversightMeasures: text("human_oversight_measures"),
  oversightResponsibleRole: varchar("oversight_responsible_role", { length: 255 }),
  almaAssessmentId: integer("alma_assessment_id"),
  almaOversightScore: integer("alma_oversight_score"),
  mitigationMeasures: text("mitigation_measures"),
  residualRiskLevel: varchar("residual_risk_level", { length: 50 }),
  residualRiskJustification: text("residual_risk_justification"),
  reviewedBy: varchar("reviewed_by", { length: 255 }),
  reviewedAt: integer("reviewed_at"),
  approvedBy: varchar("approved_by", { length: 255 }),
  approvedAt: integer("approved_at"),
  nextReviewDate: integer("next_review_date"),
  createdAt: integer("created_at").notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
  updatedAt: integer("updated_at").notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
});
export type FriaAssessment = typeof friaAssessments.$inferSelect;
export type InsertFriaAssessment = typeof friaAssessments.$inferInsert;

// ─── Platform Invites ────────────────────────────────────────────────────────────────────────────────
export const platformInvites = pgTable("platform_invites", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  email: varchar("email", { length: 320 }).notNull(),
  token: varchar("token", { length: 64 }).notNull().unique(),
  status: text().default("pending").notNull(),
  invitedByUserId: integer("invited_by_user_id").notNull(),
  invitedByName: varchar("invited_by_name", { length: 255 }),
  personalNote: text("personal_note"),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
  acceptedAt: timestamp("accepted_at"),
  expiresAt: timestamp("expires_at").notNull(),
  nudgeSentAt: timestamp("nudge_sent_at"), // set after 7-day nudge email is sent; prevents duplicate nudges
});
export type PlatformInvite = typeof platformInvites.$inferSelect;
export type InsertPlatformInvite = typeof platformInvites.$inferInsert;

// ─── Digest Send History ──────────────────────────────────────────────────────

export const digestSends = pgTable("digest_sends", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  triggeredBy: text().default("cron").notNull(),
  triggeredByUserId: integer("triggered_by_user_id"), // null for cron-triggered sends
  lookbackDays: integer("lookback_days").notNull(),
  recipientCount: integer("recipient_count").notNull(),
  updateCount: integer("update_count").notNull(),
  sentAt: biginteger("sent_at", { mode: "number" }).notNull(), // Unix ms
});
export type DigestSend = typeof digestSends.$inferSelect;
export type InsertDigestSend = typeof digestSends.$inferInsert;

// ─── Regulatory Update Subscribers ───────────────────────────────────────────
// Stores email addresses of users who opted in to receive regulatory update
// digests from the /regulatory-updates page. Consent is recorded explicitly
// per GDPR Article 7 requirements (Belgian law).
export const regulatorySubscribers = pgTable("regulatory_subscribers", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  consentGivenAt: biginteger("consent_given_at", { mode: "number" }).notNull(), // Unix ms — GDPR Art. 7 consent record
  consentSource: varchar("consent_source", { length: 128 }).default("regulatory_updates_page").notNull(),
  consentText: text("consent_text").notNull(), // exact text shown to user at time of consent
  unsubscribedAt: biginteger("unsubscribed_at", { mode: "number" }), // null = active subscriber
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type RegulatorySubscriber = typeof regulatorySubscribers.$inferSelect;
export type InsertRegulatorySubscriber = typeof regulatorySubscribers.$inferInsert;
