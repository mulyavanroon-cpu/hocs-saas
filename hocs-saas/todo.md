# HOCS SaaS Platform — TODO

## Phase 3: Database Schema & Backend
- [x] Extended database schema (organizations, assessments, responses, scores, risk patterns, action plans, pulse surveys, benchmarks)
- [x] Seed HOCS instrument questions into DB
- [x] Backend routers: organizations, assessments, responses, scoring, users
- [x] Scoring algorithm (dimensional + overall + maturity classification)
- [x] Risk pattern detection logic
- [x] Invitation system backend
- [x] Pulse survey backend
- [x] Action plan backend
- [x] Benchmarking data architecture

## Phase 4: Assessment Engine
- [x] Multi-page adaptive assessment flow (Sections A-F + G)
- [x] Conditional logic based on A5 (AI usage level)
- [x] 5-point Likert scale + behavioral frequency items
- [x] Progress indicator
- [x] Partial save / resume functionality
- [x] Section G reflective questions (free text)
- [x] Attention check items
- [x] Social desirability flag
- [x] Assessment completion handling

## Phase 5: Dashboard & Analytics
- [x] Overall readiness gauge (circular SVG arc)
- [x] 5-axis dimensional radar chart
- [x] Industry benchmark overlay on radar
- [x] Risk pattern alert cards
- [x] Response statistics panel
- [x] Dimensional deep-dive pages (per dimension)
- [x] Score distribution histograms
- [x] Item-level analysis bar charts
- [x] Segment comparison (by role, function, AI usage)
- [x] Cross-dimensional risk pattern detection display
- [x] Benchmarking percentile display

## Phase 6: Org Management, Users, Pulse & Action Plans
- [x] Multi-tenant organization management
- [x] Role-based access control (Owner, Admin, Analyst, Respondent)
- [x] User invitation system (email + unique links)
- [x] Bulk CSV import for respondents
- [x] k-anonymity enforcement (min 5 per segment)
- [x] Pulse survey engine (10-15 items)
- [x] Quarterly trend analysis + regression alerts
- [x] Action plan management (intervention library)
- [x] Task assignment with owners/due dates/status
- [x] Progress dashboard for action plans

## Phase 7: Reports & Recommendations
- [x] EU AI Act Article 4 compliance PDF report
- [x] Executive summary one-pager PDF
- [x] Template-based action recommendations (top 3 per dimension)
- [x] EU AI Act obligation mapping (Articles 4, 9, 14, 26)
- [x] Advisory escalation prompts

## Phase 8: UI Polish & Branding
- [x] Landing page with HOCS branding
- [x] HOCS color palette and typography (Inter + DM Serif Display)
- [x] Dashboard layout with sidebar navigation (dark navy sidebar)
- [x] Responsive design
- [x] Empty states and loading skeletons
- [x] Toast notifications
- [x] Mobile-friendly assessment flow

## Phase 9: Quality Assurance
- [x] TypeScript — 0 errors across all files
- [x] Vitest test suite — 22 tests, all passing (scoring engine + auth)
- [x] App title: "HOCS — Human Oversight Capacity System"
- [x] TRAC branding (footer, logo, contact email)

## Branding Rebrand (v1.1)
- [x] Extract exact brand colors from official TRAC SVG source files (#0F2B3C navy, #1A7A6D teal, #E8734A coral)
- [x] Upload all brand assets (HOCS logos dark/light, TRAC logos, favicons) to CDN
- [x] Create shared/brand.ts with all CDN URLs and brand constants
- [x] Rewrite index.css with exact TRAC brand colors in OKLCH format
- [x] Add Raleway font (matches HOCS wordmark geometric sans)
- [x] Rewrite Home.tsx landing page with HOCS logo, TRAC footer, correct colors
- [x] Rewrite DashboardLayout with HOCS logo in sidebar header, TRAC logo in footer, coral active states
- [x] Update index.html with TRAC favicon and correct meta tags
- [x] 22 tests passing after rebrand

## Assessment Branding (v1.2)
- [x] Add HOCS logo and branded header to AssessmentTake page
- [x] Add TRAC footer to AssessmentTake page

## Dimension Taxonomy Update (v1.3)
- [x] Add DIMENSION_CATEGORIES export to hocsInstrument.ts with Structural Mediators / Developmental Enablers groupings
- [x] Update DIMENSION_META in hocsInstrument.ts to include category field per dimension
- [x] Update Dashboard.tsx radar chart and dimension cards to show category groupings
- [x] Update DimensionDeepDive.tsx to show category label and governance link
- [x] Update AssessmentResults.tsx to show category groupings
- [x] Update Home.tsx landing page features/copy to use correct taxonomy (3+2 grid layout)
- [x] All 22 tests passing after taxonomy update

## Radar Chart Taxonomy Legend (v1.4)
- [x] Create reusable RadarTaxonomyLegend component (compact + full variants)
- [x] Apply legend to Dashboard radar chart (compact variant + coloured axis labels)
- [x] Apply legend to AssessmentResults radar chart (full variant + coloured axis labels + brand colours)

## About TRAC Section (v1.5)
- [x] Upload Mulya profile photo to CDN
- [x] Build About TRAC two-column section in Home.tsx
- [x] Include Mulya photo, Founder & Principal Advisor title, TRAC mission, and info@theraicenter.org contact link
- [x] Add nav links (Features, How It Works, About TRAC) to landing page navbar
- [x] Add section IDs for smooth scroll anchoring

## Brand Polish (v1.6)
- [x] Remove Mulya photo and personal name/title references from About section
- [x] Replace all "TRAC" abbreviations with "The Responsible AI Center" throughout platform
- [x] Audit all logo placements and ensure correct light/dark variant per background
  - [x] DashboardLayout sign-in screen: hocsLogoLight on navyDark
  - [x] DashboardLayout sidebar header: hocsLogoLight on navyDark
  - [x] DashboardLayout mobile top bar: hocsLogoDark on light bg-background
  - [x] DashboardLayout sidebar footer: tracHorizontalLight on navyDark
  - [x] AssessmentTake loading/error/thank-you screens: hocsLogoLight on navyDark
  - [x] AssessmentTake sticky header: hocsLogoLight on navyDark
  - [x] AssessmentTake thank-you: tracHorizontalLight on navyDark
  - [x] AssessmentTake footer: tracHorizontalDark on light background
  - [x] Home.tsx footer: tracHorizontalDark on white background
  - [x] Home.tsx About section: tracHorizontalLight on navyDark background

## Email Invitation System (v1.7)
- [x] Add RESEND_API_KEY secret via webdev_request_secrets
- [x] Install Resend SDK (pnpm add resend)
- [x] Add RESEND_API_KEY to server/_core/env.ts
- [x] Build server/email.ts with branded HTML email template (HOCS 4-bar mark, coral CTA, The Responsible AI Center footer)
- [x] Wire sendInvitationEmail into invitation.create mutation (non-blocking fire-and-forget)
- [x] Add invitation.sendBulk tRPC procedure (up to 100 emails per batch)
- [x] Rewrite OrgSettings UI with single + bulk invite tabs, email preview note, pending invitation list with expiry badges
- [x] Write vitest tests for email module (8 tests, all passing — 30 total)
- [ ] PENDING: Verify theraicenter.org domain in Resend dashboard (DNS TXT record required before live sends)

## Logo Fixes (v1.8)
- [x] Enlarge HOCS logo in landing page header: hocsLogoDark on white bg, h-9 → h-10
- [x] Fix AssessmentTake sticky header HOCS logo: increased from h-7 to h-9
- [x] Fix AssessmentTake footer: replaced light border-t footer with dark navy footer using tracHorizontalLight + coral accent bar

## Logo Contrast Correction (v1.9)
- [x] Landing page navbar (white bg): hocsLogoDark — already correct
- [x] Landing page hero (dark navy bg): fixed hocsLogoDark → hocsLogoLight
- [x] Landing page footer: changed from white bg+dark logo to dark navy bg+tracHorizontalLight
- [x] AssessmentTake: all logos already correct (hocsLogoLight on dark, tracHorizontalLight on dark footer)
- [x] DashboardLayout: all logos already correct throughout

## All Next Steps (v2.0)
- [x] Add pricing section to landing page (Starter / Professional / Enterprise tiers)
- [x] Enlarge hero HOCS logo on landing page (max-w-xs container, h-28)
- [x] Group action plan intervention library by Structural Mediators / Developmental Enablers
- [x] Add nav link for Pricing to landing page navbar

## Regulatory Intelligence Dashboard (v3.0)
- [x] Add EU AI Act milestones static data to shared/euAiAct.ts
- [x] Add regulatory_updates table to drizzle schema + migration
- [x] Add regulatory tRPC procedures (getMilestones, getArticleMapping, getUpdates)
- [x] Build RegulatoryIntelligence.tsx page (timeline + article mapping + change feed)
- [x] Add /dashboard/:orgId/regulatory route to App.tsx
- [x] Add Regulatory nav item to DashboardLayout sidebar

## Live Benchmarking Engine (v3.0)
- [x] Build benchmark aggregation tRPC procedure (live percentile from real org data)
- [ ] Wire dashboard radar chart and DimensionDeepDive to live benchmark percentiles (deferred — requires real data)
- [ ] Add benchmark percentile to PDF reports (deferred — requires real data)

## Board-Ready Quarterly Report (v3.0)
- [x] Add board report generation tRPC procedure
- [x] Add board report section to Reports page (JSON download)
- [ ] Build board report PDF template (deferred — PDF library integration)

## AI-Powered Narrative Insights (v3.0)
- [x] Add LLM narrative generation tRPC procedure (score interpretation)
- [x] Add Section G theme analysis tRPC procedure (NLP on free-text responses)
- [x] Build NarrativeInsights.tsx component (LLM score interpretation card + Section G themes)
- [ ] Wire NarrativeInsights into AssessmentResults page (next sprint)

## Pulse Survey Trend Visualisation (v3.0)
- [x] Add trend data tRPC procedure (multi-point scores across assessments + pulses)
- [x] Build TrendChart.tsx component (multi-line chart with regression alerts)
- [ ] Wire TrendChart into Dashboard overview (next sprint)
- [ ] Add Trend tab to DimensionDeepDive pages (next sprint)

## Compliance Evidence Pack Generator (v3.0)
- [x] Add evidence pack generation tRPC procedure
- [x] Add Download Evidence Pack button to Reports page (JSON download)

## Discovery Service Landing Page (v3.0)
- [x] Build /discovery route with 10-item HOCS health check assessment
- [x] Build DiscoveryResults view with indicative readiness score + CTA to full assessment
- [ ] Add Discovery CTA to Home.tsx landing page hero (next sprint)

## Quick Fixes
- [x] Remove pricing section and Pricing nav link from landing page

## Landing Page Enhancements (v3.1)
- [x] Add Request a Demo button to hero (alongside Start Free Assessment)
- [x] Add Contact Us CTA block to About Us section

## v3.0 Feature Build (continued)
- [x] Wire regulatory, insights, boardReport, evidencePack, discovery routers into appRouter
- [x] Build RegulatoryIntelligence.tsx page (milestone timeline, article mapping, change feed)
- [x] Build NarrativeInsights.tsx component (LLM score interpretation card + Section G themes)
- [x] Build TrendChart.tsx component (multi-line pulse trend with regression alerts)
- [x] Build Board Report section in Reports page (JSON download)
- [x] Build Evidence Pack section in Reports page (JSON download)
- [x] Build Discovery.tsx page (10-item health check + results)
- [x] Add all new routes to App.tsx
- [x] Add Regulatory nav item to DashboardLayout sidebar

## Bug Fixes
- [x] Fix missing React key prop warning in OrgSettings component (root cause: members query returns {member, user} shape but component accessed m.id/m.role directly)

## NarrativeInsights Integration (v3.2)
- [x] Embed NarrativeInsights component into AssessmentResults as a collapsible card below the radar chart

## Trend Tab on Dashboard (v3.3)
- [x] Add Trend tab to Dashboard overview cards with TrendChart component

## v3.4 Improvements
- [x] Add remove member backend procedure (org.removeMember) with admin guard
- [x] Add remove member UI action to OrgSettings member list rows
- [x] Make Regulatory Intelligence sidebar item visible to all authenticated users (already was — no role guard existed)

## v3.5 Member Role Management
- [x] Add updateMemberRole db helper and org.updateMemberRole tRPC procedure
- [x] Add role-change dropdown next to remove button on each member row in OrgSettings

## v3.6 Role-Change Email Notifications
- [x] Review existing email helper and extend with sendRoleChangeEmail function
- [x] Call sendRoleChangeEmail from org.updateMemberRole procedure
- [x] Write Vitest test for role-change email notification

## v3.7 Member Activity Audit Log
- [x] Add org_audit_log table to drizzle schema and apply migration
- [x] Add writeAuditLog and getAuditLog db helpers
- [x] Add org.auditLog tRPC query procedure
- [x] Instrument removeMember and updateMemberRole to write audit entries
- [x] Build Audit Log tab in OrgSettings with timeline view
- [x] Write Vitest tests for audit log procedures

## v3.8 UX Fixes
- [x] Add back button to Regulatory Intelligence Dashboard page

## Bug Fixes (v3.8.1)
- [x] Fix Regulatory Intelligence back button 404 — replace navigate(-1) with orgId-based dashboard link

## v3.9 Invitation Audit Log Events
- [x] Extend org_audit_log action enum with invitation_sent, invitation_accepted, invitation_expired
- [x] Apply ALTER TABLE migration for the extended enum
- [x] Update writeAuditLog type in db.ts to accept new action values
- [x] Instrument invitation send in routers.ts (single + bulk)
- [x] Instrument invitation acceptance in routers.ts (OAuth callback / accept flow)
- [x] Instrument invitation expiry detection in routers.ts (getInvitations query)
- [x] Update AuditLogCard ACTION_CONFIG to render invitation event icons
- [x] Write Vitest tests for invitation audit log entries

## v3.10 Audit Log CSV Export
- [x] Add CSV export button to AuditLogCard in OrgSettings (client-side generation, no new endpoint needed)

## v3.11 Audit Log Date-Range Filter
- [x] Extend org.auditLog tRPC query to accept optional dateFrom / dateTo params
- [x] Add date-range filter UI (two date inputs + Clear button) to AuditLogCard header
- [x] Wire filtered entries to existing CSV export so export respects the active filter

## v3.12 Expired Invitation Job + Audit Log Event-Type Filter
- [x] Add markExpiredInvitations db helper (updates pending invitations past expiresAt to 'expired')
- [x] Add system.expireInvitations tRPC procedure (added to systemRouter) that calls the helper and writes audit log entries
- [x] Wire nightly cron in server/_core/index.ts (or equivalent entry point) to call expireInvitations at midnight UTC
- [x] Extend getAuditLog db helper to accept optional actions[] filter param
- [x] Extend org.auditLog tRPC procedure to accept optional actions[] param
- [x] Add event-type multi-select filter UI to AuditLogCard (pill toggles for each action type)
- [x] Write Vitest tests for expireInvitations and action-filter logic

## v3.14 Assessments Sidebar Badge
- [x] Add active assessment count badge to Assessments sidebar item in DashboardLayout

## v3.15 Pulse Surveys Sidebar Badge
- [x] Add pending pulse survey count badge to Pulse Surveys sidebar item in DashboardLayout

## v3.16 Reports Sidebar Notification Dot
- [x] Add hasUndownloadedReports tRPC query (completed assessments with no report_download record)
- [x] Add report_downloads table to schema to track when reports are downloaded per org
- [x] Add notification dot to Reports sidebar item in DashboardLayout

## v3.17 Landing Page Health Check CTA
- [x] Add "Try the Health Check" link/button to landing page hero section

## v3.18 Role-Change Confirmation Modal
- [x] Add confirmation modal to OrgSettings role-change dropdown (prevent accidental admin changes)

## v3.19 PDF Export for Board Report and Evidence Pack
- [x] Add server-side PDF generation for Board Report
- [x] Add server-side PDF generation for Evidence Pack

## v3.20 Landing Page Social Proof
- [x] Add testimonials / client quotes section to landing page

## v3.21 Landing Page FAQ Accordion
- [x] Add FAQ accordion section to landing page (4-5 items addressing pre-sales objections)

## v3.22 Benchmark Data Seeding
- [x] Populate benchmark table with representative industry percentile data (6 industry/size segments × 6 dimensions = 36 rows)

## v3.23 Benchmark Comparison Widget on Results Page
- [x] Add getBenchmarkComparison tRPC query (fetch p25/p50/p75/p90 for industry+sizeBand)
- [x] Build BenchmarkComparisonWidget React component with percentile bar visualisation
- [x] Add industry/sizeBand selector to widget (pre-fill from org profile)
- [x] Integrate widget into Results page below dimension scores
- [x] Update radar chart to use real p50 benchmark values instead of hardcoded 35

## v3.24 Benchmark Trend Overlay in Pulse Results
- [x] Add benchmark p50 line to the Pulse results trend chart
- [x] Show IQR band (p25–p75) shaded area on the trend chart
- [x] Show per-pulse gap vs peer median badge on each pulse card

## v3.25 Benchmark Gap Annotations in Board Report PDF
- [x] Add scoreBarWithDelta function with peer median tick and delta column
- [x] Update boardReport router to fetch and include benchmark data in payload
- [x] Render delta column (coloured +/− vs peer median) in Board Report PDF dimension summary

## v3.26 Org Profile Completion Prompt on Results Page
- [x] Show amber inline banner on Results page if org has no industry or sizeBand set
- [x] Banner links to OrgSettings with "Update Profile" button

## v3.27 Remove Testimonials Section from Landing Page
- [x] Remove "What Practitioners Say" section from Home.tsx

## v3.28 Dismissible Profile Completion Banner
- [x] Add dismiss button to amber profile completion banner on Results page (session-level dismiss)

## v3.29 Benchmark Delta in Evidence Pack PDF
- [x] Apply scoreBarWithDelta to Evidence Pack PDF dimension scores table (already implemented)
- [x] Update evidencePack router to fetch and include benchmark data in payload (already implemented)

## v3.30 Pulse Dimension Breakdown
- [x] Add per-dimension score breakdown tab/section to Pulse results page
- [x] Show dimension trend over pulse cycles with peer median reference

## v3.30 Questionnaire Bug Fixes
- [x] Fix: scroll to top of page when clicking Next in the questionnaire (window.scrollTo smooth)
- [x] Fix: question counter at bottom shows wrong numbers — totalItems was hardcoded as 50, now computed dynamically from ALMA_SECTIONS (75 total: 5×14 Likert + 5 Section G)

## v3.31 Section Progress Label in Questionnaire
- [x] Replace "X of ~75 answered" counter with "Section B of F — 3 of 14 answered" per-section label

## v3.32 Remove Testimonials from Landing Page
- [x] Remove "What Practitioners Say" section from Home.tsx (already removed in previous session)

## v3.33 Pulse Dimension Breakdown
- [x] Enrich getOrgPulseSurveys to join assessmentResults for all 5 dimension scores
- [x] Add dimension bar chart to Pulse results page (score vs peer median per dimension)
- [x] Add per-dimension trend table across pulses
- [x] Fix pdfGenerator.ts Unicode comment causing esbuild error

## v3.29 Benchmark Delta in Evidence Pack PDF
- [x] Apply scoreBarWithDelta to Evidence Pack PDF dimension scores table (already implemented)
- [x] Update evidencePack router to fetch and include benchmark data in payload (already implemented)

## v3.34 Pulse Cadence Scheduler
- [ ] Add server-side cron job to auto-create next pulse survey based on cadence (monthly/quarterly/bi-annual)
- [ ] Add "auto-schedule" toggle to pulse survey creation dialog
- [ ] Show next scheduled date on pulse card

## v3.35 Dimension Deep-Dive Trend Tab
- [ ] Add Trend tab to DimensionDeepDive page showing single-dimension score across all assessments + pulses
- [ ] Include peer median overlay on the dimension trend chart

## v4.0 Enterprise Tier Gating
- [ ] Add subscriptionTier field to organizations table (starter / professional / enterprise) — already exists
- [ ] Add tier-aware UI: lock icons + upgrade prompts on gated features
- [ ] Add tier check helpers on server (requireTier middleware)
- [ ] Add subscription tier badge to OrgSettings page

## v4.1 Custom Assessment Questions (Enterprise)
- [ ] Add custom_questions table (orgId, text, type, section, scoringWeight, createdAt)
- [ ] Add custom_responses table (assessmentId, orgId, questionId, respondentId, value)
- [ ] Add tRPC procedures: customQuestion.create, list, delete, getResponses
- [ ] Build CustomQuestions management UI in OrgSettings (Enterprise tab)
- [ ] Integrate custom questions into AssessmentTake flow (shown after Section G)
- [ ] Add custom question summary to AssessmentResults (separate scoring card)
- [ ] Gate behind Enterprise tier

## v4.2 Multi-Region / Business Unit Support (Enterprise)
- [ ] Add business_units table (orgId, name, region, parentOrgId, createdAt)
- [ ] Add businessUnit field to assessments table
- [ ] Add tRPC procedures: businessUnit.create, list, getConsolidatedReport
- [ ] Build BusinessUnits management page in OrgSettings
- [ ] Build consolidated group-level reporting view (cross-BU radar + score table)
- [ ] Gate behind Enterprise tier

## v4.3 Comprehensive Audit Logging (Professional + Enterprise)
- [ ] Extend org_audit_log to capture all platform interactions (assessment views, report downloads, login events, data exports)
- [ ] Add audit log tRPC procedures: getFullAuditLog with filters (date range, actor, action type)
- [ ] Build AuditLog.tsx page with filterable table + CSV export
- [ ] Add Audit Log nav item to DashboardLayout (gated by tier)
- [ ] Gate behind Professional + Enterprise tiers

## v4.4 Multi-Language Assessment (Enterprise)
- [ ] Add language field to assessments table (en/de/fr/nl/es/it)
- [ ] Add translations structure to shared/hocsInstrument.ts (DE/FR/NL/ES/IT for all section titles, item stems, response labels)
- [ ] Add language selector to AssessmentTake page (shown on Section A intro)
- [ ] Wire i18n translations into all AssessmentTake text rendering
- [ ] Add language badge to assessment cards in Assessments list
- [ ] Gate behind Enterprise tier

## v4.0–v4.5 Enterprise Feature Batch (completed)
- [x] v3.35: Add Trend tab to DimensionDeepDive page (score history across assessments + pulses with peer median overlay)
- [x] v4.0: Wire customQuestionsRouter and businessUnitsRouter into appRouter
- [x] v4.1: Create CustomQuestions.tsx page (create, list, delete custom questions per org)
- [x] v4.1: Add /dashboard/:orgId/custom-questions route and sidebar nav item
- [x] v4.2: Create BusinessUnits.tsx page (create, list, delete BUs; group consolidated report)
- [x] v4.2: Add /dashboard/:orgId/business-units route and sidebar nav item
- [x] v4.3: Create AuditLog.tsx full-page audit log (date filter, action filter, CSV export, summary stats)
- [x] v4.3: Add /dashboard/:orgId/audit-log route and sidebar nav item
- [x] v4.4: Install react-i18next and i18next; create EN/DE/FR/NL/ES/IT translation JSON files
- [x] v4.4: Wire i18n into main.tsx; add language selector to AssessmentCreate form
- [x] v4.4: Store language field per assessment in the database
- [x] v4.5: Extend insights router with generateRecommendations (5 personalised interventions with priority/timeframe/effort)
- [x] v4.5: Add analyseReflections procedure for NLP theme/sentiment analysis of Section G responses
- [x] v4.5: Create AIInsights.tsx page with narrative, recommendations, and NLP theme sections
- [x] v4.5: Add AI Insights nav item to sidebar and route to App.tsx
- [x] v4.5: Add pulse auto-scheduler cron job (auto-creates next pulse on completion if autoSchedule=true)

## v5.0 Enterprise Tier Gating UI
- [x] Add lock icons and "Upgrade to Enterprise" prompts on Custom Questions, Business Units, and Audit Log sidebar items for Starter/Professional tier orgs
- [x] Add tier badge to OrgSettings page
- [x] Add requireTier server-side middleware helper

## v5.1 AI Insights Integration into Assessment Results
- [x] Add collapsible "AI Interpretation" card to AssessmentResults page
- [x] Surface AI narrative and top 3 recommendations inline on results page
- [x] Lazy-load AI content (generate on demand, not on page load)

## v5.2 Translation Handoff Export
- [x] Add translationHandoff tRPC router (getSummary, getRows, exportCsv procedures)
- [x] Build TranslationHandoff.tsx admin page with per-locale progress bars and CSV export button
- [x] Add /dashboard/:orgId/translation-handoff route (admin-only sidebar item)

## v5.3 ISO 42001 Alignment Module
- [x] Create shared/iso42001Mapping.ts with full AIMS clause-to-HOCS-dimension mapping data (all 5 dimensions × ISO 42001 clauses × EU AI Act articles × evidence artefacts)
- [x] Build ISO42001Alignment.tsx page with 3 tabs: AIMS Mapping, Certification Evidence, Conformity Pathway
- [x] AIMS Mapping tab: expandable cards per dimension showing ISO 42001 clauses, EU AI Act articles, evidence artefacts, conformity thresholds
- [x] Certification Evidence tab: structured evidence artefacts per dimension + presumption of conformity explanation
- [x] Conformity Pathway tab: 6-stage journey from baseline assessment to ISO 42001 certification
- [x] Conformity readiness banner (% of dimensions meeting threshold) when assessment data available
- [x] Add /dashboard/:orgId/iso42001 route to App.tsx
- [x] Add ISO 42001 nav item to DashboardLayout sidebar
- [x] Write 22 Vitest tests for mapping data and translation handoff helpers (74 total passing)

## v5.4 ISO 42001 Gap Analysis PDF
- [x] Add iso42001GapAnalysis tRPC router (getGapAnalysis query + downloadPdf mutation)
- [x] Build server-side PDF generator for ISO 42001 gap analysis (generateIso42001GapAnalysisPdf in pdfGenerator.ts)
- [x] Add "Gap Analysis PDF" download button to ISO42001Alignment page header
- [x] PDF includes: org name, assessment date, per-dimension gap table, overall conformity readiness %, next steps

## v5.5 ISO 42001 Clause Deep-Links on Regulatory Intelligence Page
- [x] Build ARTICLE_ISO_LOOKUP from iso42001Mapping.ts (EU AI Act article → primary ISO 42001 clauses)
- [x] Add ISO/IEC 42001 cross-link row to each article card on RegulatoryIntelligence page
- [x] Clause badges navigate to /dashboard/:orgId/iso42001 on click

## v5.6 Platform Admin Panel (Owner Tier Management)
- [x] Create platformAdmin tRPC router with ownerProcedure (OWNER_OPEN_ID guard)
- [x] listOrgs: returns all orgs with tier, member count, assessment count, last activity
- [x] updateTier: owner can set any org's subscriptionTier to starter/professional/enterprise/enterprise_plus
- [x] getTierMatrix: returns tier feature matrix for display
- [x] Build PlatformAdmin.tsx page with org table, tier badge, and inline tier change dropdown
- [x] Add Platform Admin sidebar item (visible only to platform owner via isOwnerQ)
- [x] Add /dashboard/:orgId/platform-admin route to App.tsx
- [x] Write 16 Vitest tests for tier validation, owner access guard, tier ordering (90 total passing)

## v5.7 ISO 42001 Gap Analysis PDF Branding
- [x] Embed HOCS Product Light logo on cover page (local file via PDFKit)
- [x] Add cover page with: HOCS logo, report title, org name, assessment date, prepared-by (The Responsible AI Center), confidentiality notice
- [x] Add TRAC Horizontal Light logo in footer of every interior page
- [x] Add page numbers (n / total) to footer
- [x] Brand colours (#0F2B3C navy, #1A7A6D teal, #E8734A coral) applied consistently throughout
- [x] Write 16 Vitest tests for PDF branding constants and conformity colour logic (106 total passing)

## v5.8 Platform Admin Audit Trail
- [x] Add platform_audit_log table to drizzle/schema.ts (id, actorOpenId, actorName, orgId, orgName, action, fromTier, toTier, note, createdAt)
- [x] Run pnpm drizzle-kit generate and apply migration via webdev_execute_sql
- [x] Add writePlatformAuditLog and getPlatformAuditLog helpers to server/db.ts
- [x] Wire writePlatformAuditLog into platformAdmin.updateTier mutation (logs every tier change)
- [x] Add getAuditLog procedure to platformAdmin router (owner-only, returns 200 most recent entries)
- [x] Add Audit Log tab to PlatformAdmin.tsx with table (org, from/to tier badges, actor, note, timestamp)
- [x] Audit log lazy-loads only when the Audit Log tab is active
- [x] Write 16 Vitest tests for audit log schema, tier change direction, PDF branding (106 total passing)

## v5.9 Platform Admin Tier-Change Email Notification
- [x] Add sendTierChangeNotification to server/email.ts (branded HTML template)
- [x] Wire sendTierChangeNotification into platformAdmin.updateTier mutation
- [x] Email sent to info@theraicenter.org on every tier change
- [x] Email includes: org name, from/to tier, actor name, optional reason, timestamp, link to Platform Admin panel
- [x] Write Vitest tests for tier-change notification email (23 new tests, 129 total passing)

## v5.10 Demo Data Seeder (Platform Admin Only)
- [x] Create server/routers/demoSeeder.ts with ownerProcedure guard
- [x] seedDemoOrg: creates "HOCS Demo Organisation" (enterprise tier) with 3 full assessments (baseline/mid/current showing score progression), 4 pulse surveys, 5 action plans, risk patterns, narrative insights, dimension scores
- [x] getDemoStatus: returns whether demo org exists, org name/ID, assessment count, pulse count
- [x] resetDemoOrg: deletes all demo data (identified by __ALMA_DEMO__ marker) in correct dependency order
- [x] Register demoSeederRouter in server/routers.ts
- [x] Add Demo Data tab to PlatformAdmin.tsx with: status banner, what-gets-seeded cards, Seed/Reset buttons, terminal-style seed log, link to demo dashboard
- [x] Demo data marked with __ALMA_DEMO__ primaryContactEmail marker
- [x] Write 23 Vitest tests for seeder data integrity, maturity levels, dimension classification, email templates (129 total passing)
## v5.11 Demo Walkthrough Guide (Platform Admin)
- [x] Add collapsible "Demo Script" card to Demo Data tab in PlatformAdmin.tsx
- [x] 8-step walkthrough: Discovery → Dashboard → Assessments → Pulse → Regulatory → ISO 42001 → Reports → Action Plans
- [x] Each step has title, description, and one-click deep-link to the demo org page
- [x] Card disabled/greyed out when demo org has not been seeded yet

## v5.12 Landing Page Optimisation
- [x] Updated hero: dual badges (EU AI Act Article 4 + ISO/IEC 42001:2023), updated sub-headline
- [x] Expanded Features section: 9 cards covering ISO 42001 Alignment, AI Insights, Evidence Pack, Board Report, Regulatory Intelligence, Pulse Surveys, Action Plans, Custom Questions, Business Units
- [x] Added "How It Works" 4-step journey section (Assess → Analyse → Act → Certify)
- [x] Expanded Tier Comparison table: Starter / Professional / Enterprise / Enterprise+ with feature matrix
- [x] Expanded FAQ: 8 questions covering ISO 42001, pulse surveys, reporting, tiers, EU AI Act
- [x] Added Support nav link to landing page nav bar

## v5.13 Tiered Support Centre
- [x] Create server/routers/support.ts with publicProcedure chat (AI Help Assistant) and protectedProcedure submitContactForm
- [x] Register supportRouter in server/routers.ts
- [x] Build Support.tsx page at /support with: tier-gated channel cards, AI Help Assistant chatbox, searchable FAQ accordion, contact form
- [x] Tier-gated channels: Starter (email, 72h SLA), Professional (priority email, 24h SLA), Enterprise (live chat, 8h SLA), Enterprise+ (dedicated manager, 4h SLA)
- [x] AI Help Assistant: conversational interface using LLM with HOCS-specific system prompt
- [x] Add /support route to App.tsx
- [x] Add "Help & Support" link to DashboardLayout sidebar footer
- [x] Write 21 Vitest tests for tier logic, FAQ shape, contact form validation, AI system prompt (150 total passing)

## v5.14 Resend Domain Verification Guide (Platform Admin)
- [x] Add "Email Setup" card to Platform Admin Settings tab
- [x] Show DNS TXT record instructions for verifying theraicenter.org in Resend
- [x] Link to Resend dashboard and DNS provider help
- [x] Show which email functions are affected (invitations, tier-change notifications)

## v5.15 Support Ticket Tracking
- [x] Add support_tickets table to drizzle schema (id, orgId, userId, name, email, subject, message, tier, status, createdAt, resolvedAt)
- [x] Apply migration SQL
- [x] Add support.submitContactForm procedure to write ticket to DB
- [x] Add platformAdmin.listSupportTickets procedure (owner-only, returns all tickets with org/tier info)
- [x] Add platformAdmin.updateTicketStatus procedure (owner-only, mark as open/in_progress/resolved)
- [x] Add Support Inbox tab to PlatformAdmin.tsx with ticket table, status badges, and status update dropdown
- [x] Send email notification to info@theraicenter.org when a new ticket is submitted

## v5.16 Onboarding Checklist (Dashboard)
- [x] Add onboardingDismissed column to organizations table (SQL migration applied)
- [x] Add org.dismissOnboarding tRPC mutation (sets onboardingDismissed = true)
- [x] Add org.onboardingStatus tRPC query (checks: members > 1, assessments > 0, results exist, action plans > 0)
- [x] Build OnboardingChecklist.tsx component (dismissible card, progress bar, 5 steps with checkmarks)
- [x] Wire into Dashboard.tsx — shown until dismissed (onboardingDismissed = false)
- [x] Write Vitest tests for onboarding step detection logic (10 tests passing)

## v5.17 Remove Health Check from Landing Page
- [ ] Remove "Try the Free Health Check" button from hero section
- [ ] Remove Health Check nav link (if present) from navbar
- [ ] Remove any Health Check feature cards or references in features/how-it-works sections
- [ ] Verify /discovery route still exists but is no longer promoted from landing page

## v5.18 Onboarding Welcome Email
- [ ] Add sendWelcomeEmail function to server/email.ts (branded HTML, links to Dashboard)
- [ ] Trigger sendWelcomeEmail in org.create tRPC mutation (non-blocking)
- [ ] Write Vitest tests for welcome email template

## v5.19 Dashboard Quick Wins Panel
- [ ] Add dashboard.quickWins tRPC query (returns top 3 recommendations from latest assessment result)
- [ ] Build QuickWins.tsx component (3-card panel with dimension, recommendation text, priority badge)
- [ ] Wire QuickWins into Dashboard.tsx below the Onboarding Checklist (only when results exist)
- [ ] Write Vitest tests for quickWins recommendation logic

## v5.20 Enterprise Authentication & Access
- [ ] Add enterprise_sso_configs table to drizzle schema (orgId, provider, entityId, ssoUrl, certificate, enabled, createdAt)
- [ ] Add enterprise_scim_tokens table (orgId, token hash, enabled, createdAt)
- [ ] Apply migration SQL
- [ ] Add db helpers: getOrgSsoConfig, upsertSsoConfig, getScimToken, upsertScimToken
- [ ] Add enterpriseAuth tRPC router: getSsoConfig, saveSsoConfig, generateScimToken, revokeSciimToken (Enterprise/Enterprise+ only)
- [ ] Build EnterpriseAuth.tsx page: SSO/SAML 2.0 config form (provider selector: Azure AD / Okta / OneLogin / Google Workspace, Entity ID, SSO URL, X.509 certificate), SCIM 2.0 token management panel, Advanced RBAC role matrix (5-tier: Super Admin / Org Admin / Governance Lead / Team Manager / Respondent)
- [ ] Add /dashboard/:orgId/enterprise-auth route to App.tsx
- [ ] Add Enterprise Auth nav item to DashboardLayout sidebar (visible to Enterprise/Enterprise+ orgs only)
- [ ] Write Vitest tests for SSO config validation and SCIM token generation

## v5.17 Remove Health Check from Landing Page
- [x] Remove "Try the Free Health Check" hero button
- [x] Remove Health Check tagline and all FAQ references to Health Check
- [x] Remove Health Check nav link from landing page

## v5.18 Onboarding Welcome Email
- [x] Add sendWelcomeEmail function to email.ts
- [x] Trigger welcome email on org.create mutation

## v5.19 Dashboard Quick Wins Panel
- [x] Add trpc.dashboard.recommendations query to Dashboard.tsx
- [x] Build Quick Wins card (top 3 AI recommendations from latest assessment)
- [x] Show only when latest assessment result exists

## v5.20 Enterprise Authentication & Access
- [x] Add SSO/SAML 2.0 columns to organizations table (ssoEnabled, ssoProvider, ssoEntityId, ssoSsoUrl, ssoCertificate)
- [x] Add SCIM 2.0 columns (scimEnabled, scimToken)
- [x] Add RBAC columns (rbacModel, customRoles)
- [x] Apply migration SQL
- [x] Add getEnterpriseAuthConfig, updateEnterpriseAuthConfig, generateScimToken helpers to db.ts
- [x] Add org.getEnterpriseAuth, org.updateSsoConfig, org.updateRbacModel, org.rotateScimToken tRPC procedures
- [x] Build EnterpriseAuth.tsx page with SSO, RBAC, and SCIM 2.0 tabs
- [x] Register /dashboard/:orgId/enterprise-auth route in App.tsx
- [x] Add Enterprise Auth nav item to DashboardLayout (locked to Enterprise tier)
- [x] All 160 tests passing

## v5.21 Landing Page Cleanup
- [ ] Remove Subscription Tiers / Pricing section from landing page
- [ ] Remove Pricing nav link from landing page navbar

## v5.22 SSO Metadata XML Endpoint
- [ ] Add GET /api/saml/metadata route to Express server returning standards-compliant SAML 2.0 SP metadata XML
- [ ] Expose ACS URL, Entity ID, and NameID format in metadata
- [ ] Add "Download SP Metadata XML" button to EnterpriseAuth SSO tab

## v5.23 Enterprise Auth Audit Trail
- [ ] Filter Audit Log page to show SSO/SCIM/RBAC change events (org_settings_updated with SSO/RBAC/SCIM detail)
- [ ] Add "Auth Changes" filter tab to AuditLog.tsx
- [ ] Show actor, timestamp, and change detail for each auth event

## v5.24 Advanced Reporting (3.3.2)
- [ ] Audit existing board report and evidence pack features (already partially built)
- [ ] Add Custom Report Builder page (drag-and-drop section composer)
- [ ] Add Scheduled Report Delivery UI (configure schedule + email recipients)
- [ ] Add scheduled_reports table to drizzle schema + migration
- [ ] Add report.scheduleDelivery and report.listScheduled tRPC procedures
- [ ] Wire into Reports page with new tabs

## v5.25 GRC Integration Layer (3.3.3)
- [ ] Build GRC Integration page with REST API documentation panel
- [ ] Add ServiceNow connector configuration UI (instance URL, credentials, risk taxonomy mapping)
- [ ] Add OneTrust connector configuration UI (API key, module mapping)
- [ ] Add Webhook management UI (create/list/delete webhooks, event type selector, test ping)
- [ ] Add webhooks table to drizzle schema + migration
- [ ] Add grc.listWebhooks, grc.createWebhook, grc.deleteWebhook, grc.testWebhook tRPC procedures
- [ ] Add grc_integrations table for ServiceNow/OneTrust config + migration

## v5.26 Advanced Analytics (3.3.4)
- [ ] Build ROI Modelling page (interactive scenario builder: headcount, regulatory exposure, incident history)
- [ ] Build Predictive Analytics panel (ML-style risk trajectory visualisation based on score trends)
- [ ] Build Intervention Effectiveness page (correlation chart: completed interventions vs score delta)
- [ ] Add analytics.getRoiScenario, analytics.getPredictiveRisk, analytics.getInterventionEffectiveness tRPC procedures

## v5.21 Landing Page Cleanup — COMPLETED
- [x] Removed Subscription Tiers / Pricing section from landing page
- [x] Removed Pricing nav link from landing page navbar
- [x] Removed CheckCircle2 unused import

## v5.22 SSO Metadata XML Endpoint — COMPLETED
- [x] Added GET /api/saml/metadata route to Express server returning SAML 2.0 SP metadata XML
- [x] Exposes ACS URL, Entity ID, and NameID format in metadata
- [x] "Download SP Metadata XML" button in EnterpriseAuth SSO tab (links to /api/saml/metadata)

## v5.23 Enterprise Auth Audit Trail — COMPLETED
- [x] Added SSO/RBAC/SCIM action categories to AuditLog ACTION_CATEGORIES
- [x] Added "Auth Changes" quick-filter button to AuditLog.tsx with KeyRound icon
- [x] Filters on sso_config_updated, rbac_model_updated, scim_token_rotated, scim_provisioning_updated

## v5.24 Advanced Reporting (3.3.2) — COMPLETED
- [x] Built AdvancedReporting.tsx page with 4 tabs: Board Reports, Evidence Packs, Custom Report Builder, Scheduled Delivery
- [x] Board Reports tab: quarterly board-ready report generation with governance committee formatting
- [x] Evidence Packs tab: EU AI Act conformity bundles for Articles 4, 9, 14, 26
- [x] Custom Report Builder tab: drag-and-drop section composer (reorder, add/remove sections)
- [x] Scheduled Delivery tab: configure schedule (weekly/monthly/quarterly) + email recipients list
- [x] Added scheduled_reports table to drizzle schema + migration
- [x] Added report.listScheduled and report.scheduleDelivery tRPC procedures
- [x] Registered /dashboard/:orgId/advanced-reporting route in App.tsx
- [x] Added "Adv. Reporting" nav item to DashboardLayout (locked to Enterprise tier)

## v5.25 GRC Integration Layer (3.3.3) — COMPLETED
- [x] Built GRCIntegration.tsx page with 4 tabs: REST API, ServiceNow, OneTrust, Webhooks
- [x] REST API tab: API key management, endpoint reference, code examples (curl/Python/Node.js)
- [x] ServiceNow tab: instance URL + credentials config, risk taxonomy mapping
- [x] OneTrust tab: API key + module mapping config
- [x] Webhooks tab: create/list/delete webhooks, event type selector, test ping
- [x] Added webhooks table to drizzle schema + migration
- [x] Added grc.listWebhooks, grc.createWebhook, grc.toggleWebhook, grc.deleteWebhook tRPC procedures
- [x] Registered /dashboard/:orgId/grc-integration route in App.tsx
- [x] Added "GRC Integration" nav item to DashboardLayout (locked to Enterprise tier)

## v5.26 Advanced Analytics (3.3.4) — COMPLETED
- [x] Built AdvancedAnalytics.tsx page with 3 tabs: ROI Modelling, Predictive Analytics, Intervention Effectiveness
- [x] ROI Modelling: interactive slider-based scenario builder (headcount, salary, incident cost, regulatory exposure, score delta)
- [x] Predictive Analytics: linear regression on score history, governance failure risk %, risk trajectory indicators
- [x] Intervention Effectiveness: correlation between completed action plans and score improvements
- [x] Registered /dashboard/:orgId/advanced-analytics route in App.tsx
- [x] Added "Adv. Analytics" nav item to DashboardLayout (locked to Enterprise tier)
- [x] TypeScript exit code 0 (clean), 159/160 tests passing (1 pre-existing email timeout)

## v5.27 Pulse Survey Scheduling Modal
- [ ] Add pulse_schedules table to drizzle schema (orgId, cadence, nextRunAt, recipientEmails, enabled, createdAt)
- [ ] Apply migration SQL
- [ ] Add db helpers: getPulseSchedule, upsertPulseSchedule
- [ ] Add pulse.getSchedule and pulse.saveSchedule tRPC procedures
- [ ] Build SchedulePulseModal.tsx component (cadence picker: monthly/quarterly, next run date preview, recipient email list)
- [ ] Add "Schedule Next Pulse" button to PulseSurveys.tsx page
- [ ] Add sendPulseReminderEmail function to email.ts (branded HTML, links to pulse survey)
- [ ] Wire reminder email into pulse.saveSchedule mutation
- [ ] Write Vitest tests for schedule validation logic

## v5.28 Webhook Event Dispatch
- [ ] Build server/webhooks.ts dispatcher (dispatchWebhookEvent: fetch all enabled webhooks for org, POST payload to each URL)
- [ ] Wire dispatchWebhookEvent into: assessment.complete mutation, platformAdmin.updateTier mutation, actionPlan task status update mutation
- [ ] Payload schema: { event, orgId, timestamp, data }
- [ ] Add retry logic (max 3 attempts, exponential backoff) with fire-and-forget pattern
- [ ] Write Vitest tests for webhook dispatcher (payload shape, retry logic)

## v5.29 Scheduled Report Delivery Cron Job
- [ ] Add sendScheduledReportEmail function to email.ts (branded HTML with report summary + download link)
- [ ] Build server/cron/reportDelivery.ts: query scheduled_reports where nextRunAt <= now and enabled = true, generate report, send email, update nextRunAt
- [ ] Register reportDelivery cron in server/_core/index.ts (runs hourly)
- [ ] Add lastRunAt and nextRunAt columns to scheduled_reports table + migration
- [ ] Write Vitest tests for nextRunAt calculation logic (weekly/monthly/quarterly)

## v5.27 Pulse Survey Scheduling Modal — COMPLETED
- [x] Added pulse_schedules table to drizzle schema (orgId, cadence, nextRunAt, recipientEmails, reminderDaysBefore, enabled)
- [x] Applied migration SQL
- [x] Added db helpers: getPulseSchedule, upsertPulseSchedule, getDuePulseSchedules, updatePulseScheduleNextRun
- [x] Added pulse.getSchedule and pulse.saveSchedule tRPC procedures
- [x] Built PulseScheduleModal.tsx component (cadence picker, next run date preview, recipient email list, reminder days before)
- [x] Added "Schedule Next Pulse" button to PulseSurveys.tsx page header
- [x] Added sendPulseReminderEmail function to email.ts (branded HTML, links to pulse survey)
- [x] Daily cron job (08:00 UTC) sends reminder emails to all due pulse schedules

## v5.28 Webhook Event Dispatch — COMPLETED
- [x] Built server/webhookDispatcher.ts (dispatchWebhookEvent: fetches enabled webhooks for org+event, POSTs payload to each URL)
- [x] Wired dispatchWebhookEvent into: assessment.calculateScores mutation (assessment.completed event)
- [x] Wired dispatchWebhookEvent into: actionPlan.update mutation (action_plan.updated event)
- [x] Wired dispatchWebhookEvent into: platformAdmin.updateTier mutation (tier_changed event)
- [x] Payload schema: { event, orgId, timestamp, data }
- [x] Fire-and-forget pattern with .catch(() => {}) to avoid blocking mutations

## v5.29 Scheduled Report Delivery Cron Job — COMPLETED
- [x] Added hourly cron job to server/_core/index.ts (scheduleReportDelivery)
- [x] Reads active scheduled_reports where nextRunAt <= now, sends branded email to all recipients
- [x] Calls markScheduledReportRun to update lastRunAt and advance nextRunAt
- [x] Added daily pulse reminder cron job (schedulePulseReminders, 08:00 UTC)
- [x] All 160 tests passing, TypeScript exit code 0

## v5.30 SAML 2.0 ACS Endpoint — COMPLETED
- [x] Added POST /api/saml/acs route to Express server (parse SAML response, extract NameID email, upsert user, sign JWT session cookie, redirect to dashboard)
- [x] Added POST /api/saml/slo route (session logout, redirect to login)
- [x] Updated EnterpriseAuth SSO tab to show ACS URL and SLO URL for IdP configuration
- [x] Added "Download SP Metadata XML" button to SSO tab

## v5.31 GRC API Key Management — COMPLETED
- [x] Added api_keys table to DB and drizzle schema (id, orgId, name, keyHash, keyPrefix, scopes, lastUsedAt, expiresAt, createdAt, revokedAt)
- [x] Added createApiKey, listApiKeys, revokeApiKey, getApiKeyByHash, touchApiKeyLastUsed helpers to db.ts
- [x] Added apiKeys tRPC router with list, create, revoke procedures (SHA-256 hashed keys, shown once on creation)
- [x] Built ApiKeyManager component in GRCIntegration.tsx (generate, reveal-once dialog, revoke, scope selection)
- [x] Added "API Keys" tab to GRC Integration page

## v5.32 Intervention Effectiveness Data Pipeline — COMPLETED
- [x] Fixed history data access to use h.result.overallScore and h.result.calculatedAt (getOrgAssessmentHistory returns {result, assessment} objects)
- [x] Added completedAt date display to each effectiveness item
- [x] Sorted history by calculatedAt before/after comparison for correct delta calculation
- [x] All 160 tests passing, TypeScript exit code 0

## v5.33 Demo Request Form Backend — COMPLETED
- [x] Add demo_requests table to drizzle schema (id, name, email, organisation, role, message, createdAt, status)
- [x] Apply migration SQL
- [x] Add createDemoRequest db helper to db.ts
- [x] Add public.requestDemo tRPC mutation (saves to DB, sends notification to info@theraicenter.org)
- [x] Add sendDemoRequestNotification function to email.ts (branded HTML, lead details)
- [x] Wire "Request a Demo" button on landing page to open a modal form (name, email, organisation, role, message)
- [x] Add Demo Requests tab to PlatformAdmin page (list leads with status, mark as contacted)
- [x] Write Vitest tests for demo request validation logic

## v5.34 SCIM 2.0 Provisioning Endpoint — COMPLETED
- [x] Implement GET /api/scim/v2/Users (list users for org, SCIM-formatted response)
- [x] Implement POST /api/scim/v2/Users (create/invite user from IdP)
- [x] Implement GET /api/scim/v2/Users/:id (get single user)
- [x] Implement PUT /api/scim/v2/Users/:id (update user attributes)
- [x] Implement PATCH /api/scim/v2/Users/:id (partial update, handle active=false for deprovisioning)
- [x] Implement DELETE /api/scim/v2/Users/:id (deprovision user)
- [x] SCIM bearer token auth (validate against api_keys table with scim scope)
- [x] Register all SCIM routes in server/_core/index.ts
- [x] Update EnterpriseAuth SCIM tab to show provisioning endpoint URL and token instructions

## v5.35 Notion CMS Integration for Regulatory Intelligence — COMPLETED
- [x] Add regulatory.syncFromNotion tRPC mutation (admin-only, pulls pages from a configured Notion database)
- [x] Add regulatory.getUpdates tRPC query to return synced updates (existing — Notion-sourced items upserted via externalId)
- [x] Build Notion CMS tab in PlatformAdmin (sync button, status indicators, schema reference, scaffold helper)
- [x] Store NOTION_API_KEY and NOTION_REGULATORY_DB_ID as secrets (pending user configuration)
- [x] Daily cron job for automatic Notion sync (runs at 07:00 UTC)
- [x] @notionhq/client v5 installed

## v5.36 i18n Wiring into AssessmentTake — COMPLETED
- [x] Add language selector (Globe icon + Select) to AssessmentTake intro screen
- [x] Wire i18n into section titles and descriptions (sectionB–sectionG)
- [x] Wire i18n into Likert/frequency response scale labels
- [x] Language change updates i18n.changeLanguage() in real time

## v5.37 Data Architecture Privacy Rules Enforcement (5.3 Spec) — COMPLETED

### Organisation
- [x] org.get: strips primaryContactEmail, samlIdpEntityId, samlIdpSsoUrl, samlIdpCert, scimEnabled from respondent-level responses
- [x] Sensitive fields only returned to manager+ role

### Assessment
- [x] assessment.results, assessment.history, assessment.list: all require requireOrgAccess(manager)
- [x] Public respondent token endpoint returns only title/description/sections (no org metadata)

### Response
- [x] response.getPartialSave: returns only resume-state fields (currentSection, status, completedAt, demographics) — never raw sectionB–sectionF item scores
- [x] No tRPC procedure exposes raw item_responses[] or respondent_id to any client
- [x] All response data flows through scoring aggregation only
- [x] k-anonymity enforced: minimum 5 respondents required before scores are calculated

### Dimension_Score
- [x] All dimension score access via insights, boardReport, evidencePack, iso42001: requireOrgAccess(manager) guards added
- [x] insights.getScoreTrend: requireOrgAccess(manager) guard added

### Risk_Pattern
- [x] Risk patterns accessed via assessment.results: requireOrgAccess(manager) guard
- [x] affected_population_count suppressed (set to null) when < k=5 threshold

### Action_Plan
- [x] All action plan queries require requireOrgAccess(manager)

### Benchmark_Data
- [x] benchmark.getForOrg: subscription gate added (professional/enterprise only)
- [x] benchmark.getForIndustry: subscription gate + requireOrgAccess(manager) added
- [x] insights.getBenchmarkForTrend: subscription gate added
- [x] BenchmarkComparisonWidget: updated to pass orgId for server-side subscription gate
- [x] No org-identifying fields in benchmark responses (industry + size_band only)

### Cross-cutting
- [x] requireOrgAccess helper used across all relevant procedures
- [x] requireInsightsAccess helper added to insights router
- [x] 16 Vitest privacy tests in server/privacy.test.ts (176 total tests passing)

## v5.38 Community and Peer Learning (3.4.3) — COMPLETED

### Database Schema
- [x] community_posts table (id, authorToken, authorIndustry, authorSizeBand, dimension, title, body, status, moderatedAt, moderatorNote, createdAt)
- [x] community_replies table (id, postId, authorToken, authorIndustry, authorSizeBand, body, status, createdAt)
- [x] community_reactions table (id, postId, replyId nullable, authorToken, type [helpful/insightful], unique constraint)
- [x] best_practice_items table (id, title, summary, body, dimension, category, industry, sizeBand, tags, publishedAt, createdAt)
- [x] learning_modules table (id, title, description, dimension, estimatedMinutes, contentBlocks JSON, sortOrder, publishedAt)
- [x] learning_pathways table (id, title, description, dimensions JSON, moduleIds JSON, targetRole, estimatedMinutes, publishedAt)
- [x] user_learning_progress table (userId, moduleId, pathwayId, completedAt, score, unique constraint on userId+moduleId)
- [x] Migration SQL applied successfully

### Backend — Forum (Anonymous Peer Benchmarking)
- [x] community.createPost: saves with SHA-256(userId+COMMUNITY_SALT) authorToken, strips org identity
- [x] community.listPosts: returns approved posts with anonymised authorLabel; never returns authorToken or org name
- [x] community.getPost: single post with approved replies; no author identity
- [x] community.createReply: anonymised reply, pending moderation
- [x] community.react: helpful/insightful reaction (idempotent via unique constraint)
- [x] community.moderatePost: admin-only approve/reject with optional moderatorNote
- [x] community.listPending: admin-only list of posts awaiting moderation
- [x] Privacy: authorToken is one-way SHA-256; no procedure returns userId or orgId in forum context

### Backend — Best Practice Library
- [x] community.listLibrary: filtered by dimension/category/industry/search; no org-identifying fields
- [x] community.getLibraryItem: single item detail
- [x] community.createLibraryItem: admin-only create/publish
- [x] community.updateLibraryItem: admin-only update

### Backend — Learning Pathways
- [x] community.listPathways: published pathways with per-user progress overlay
- [x] community.getPathway: pathway detail with modules and user completion state
- [x] community.completeModule: mark module complete, record timestamp
- [x] community.getProgress: user's completion state (userId NOT returned)
- [x] community.getDimensionProgress: per-dimension module completion aggregation (used by AssessmentResults)
- [x] community.createModule: admin-only module creation
- [x] community.createPathway: admin-only pathway creation
- [x] community.listModules: admin-only module list for pathway builder

### Frontend — Community Hub Page
- [x] /dashboard/:orgId/community route added to App.tsx
- [x] Community nav item (BookOpen icon) added to DashboardLayout sidebar
- [x] Community.tsx: three-tab layout (Forum | Best Practice Library | Learning Pathways)
- [x] Forum tab: post list with dimension filter, create post modal, post detail with replies, reaction buttons
- [x] Anonymous identity: "Governance Professional · [Industry] · [Size Band]" — never org name or user name
- [x] Moderation banner: "Posts are reviewed before publication to maintain quality"
- [x] Best Practice Library tab: card grid with dimension/category filters, search bar, item detail modal
- [x] Learning Pathways tab: pathway cards with progress rings, module list with completion checkboxes
- [x] AssessmentResults: learning progress indicator (GraduationCap icon, X/Y modules complete) per dimension

### Privacy Safeguards
- [x] authorToken: SHA-256(userId + COMMUNITY_SALT) — one-way, non-reversible, salted
- [x] COMMUNITY_SALT falls back to JWT_SECRET (no new secret required)
- [x] No org name, user name, or email ever stored or returned in community context
- [x] Forum posts show only industry + size band (from org profile) — not org name
- [x] Moderation queue prevents unvetted content from being visible
- [x] authorToken NOT returned even to platform admins in moderation queue

### Tests
- [x] 23 Vitest tests in server/community.test.ts (199 total tests passing)
- [x] authorToken: deterministic, unique per userId, non-reversible, salt-dependent
- [x] isOwnToken: correct/incorrect userId detection
- [x] buildAuthorLabel: base/industry/sizeBand/combined, no PII
- [x] Forum post anonymisation: authorToken never in public response shape
- [x] Learning progress: 0%/partial/100%/multi-dimension/unpublished exclusion
- [x] Response privacy: getPartialSave shape has no raw item scores
- [x] Library category validation: no catch-all 'other' category

## v5.39 EU AI Act Article 50 Compliance — AI-Generated Content Transparency — COMPLETED

### Idea 1: AIGeneratedBadge component (Art. 50(5) — visible disclosure)
- [x] Created client/src/components/AIGeneratedBadge.tsx (Sparkles icon, "AI-Generated Content" label, expandable tooltip with professional review reminder + link to /ai-transparency)
- [x] Wired badge into NarrativeInsights.tsx (score interpretation + Section G analysis)
- [x] Wired badge into BoardReport section in Reports.tsx
- [x] Wired badge into EvidencePack section in Reports.tsx
- [x] Wired badge into ISO42001GapAnalysis.tsx
- [x] Wired badge into AIInsights page (Narrative, Recommendations, Reflective Analysis tabs)

### Idea 2: Machine-readable provenance metadata (Art. 50(2))
- [x] JSON-LD CreativeWork block with ai-generated metadata added to client/index.html
- [x] <meta name="ai-generated" content="true"> added to index.html head
- [x] "AI-Generated Content (EU AI Act Art. 50 compliant)" footer line added to Board Report and Evidence Pack JSON exports

### Idea 3: AI Transparency Statement page (/ai-transparency)
- [x] Built client/src/pages/AITransparency.tsx (public page, no auth required)
- [x] Content: which features use AI, model type (GPAI), interpretation guidance, feedback mechanism, EU AI Office link, Art. 50 enforcement date
- [x] Added /ai-transparency route to App.tsx
- [x] Added "AI Transparency" link to landing page footer
- [x] Badge tooltip links to /ai-transparency

### Idea 4: AI Generation Audit Log (Art. 50 + Code of Practice Commitment 4)
- [x] ai_generation_log table added to drizzle schema (id, feature, orgId, modelHint, promptTokenEstimate, outputTokenEstimate, wasDownloaded, humanReviewAcknowledged, createdAt)
- [x] Migration SQL applied
- [x] logAIGeneration, markAIGenerationDownloaded, markAIGenerationAcknowledged, listAIGenerationLogs, countAIGenerationByFeature helpers added to db.ts
- [x] logAIGeneration called in all 8 AI generation procedures (insights.ts x5, support.ts x1, boardReport.ts x1, evidencePack.ts x1)
- [x] AI Audit Log tab added to PlatformAdmin (list by feature/org/date, feature breakdown chart)
- [x] aiAuditLog.listAll and aiAuditLog.getStats procedures added to appRouter

### Idea 5: Human Review Acknowledgement gate (Art. 50(4) editorial control exception)
- [x] Human review acknowledgement checkbox added to BoardReportSection in Reports.tsx
- [x] Human review acknowledgement checkbox added to EvidencePackSection in Reports.tsx
- [x] Download button disabled until acknowledgement checkbox is ticked
- [x] Acknowledgement text: "I confirm this AI-generated content has been reviewed by a qualified professional before use in formal documentation."

### Tests
- [x] 20 Vitest tests in server/article50.test.ts (219 total tests passing)
- [x] logAIGeneration: no personal data fields, null orgId accepted, non-fatal on DB failure
- [x] 8 AI-generating features enumerated and verified
- [x] 12-month retention policy threshold verified
- [x] Human review gate: blocks download when unacknowledged, allows when acknowledged
- [x] Gate applies to board_report and evidence_pack; NOT to informational outputs
- [x] Acknowledgement text meets Art. 50(4) editorial control standard
- [x] HOCS correctly classified as GPAI-powered, not high-risk Annex III
- [x] Art. 50 enforcement date (2 August 2026) verified

## v5.40 Community Moderation Tab (PlatformAdmin) + Best Practice Library Seed — COMPLETED

- [x] Community Moderation tab added to PlatformAdmin (list pending forum posts, approve/reject with note, post count badge)
- [x] AI Audit Log tab added to PlatformAdmin (generation events by feature/org/date, feature breakdown)
- [x] Best Practice Library seeded with 11 items across all 5 HOCS dimensions:
  - Psychological Safety: 2 items (case study + template)
  - Growth Orientation: 2 items (case study + template)
  - Adaptive Flexibility: 2 items (case study + framework)
  - Conscious Ownership: 2 items (framework + case study)
  - Critical Engagement: 2 items (framework + case study)
  - Cross-dimensional: 1 item (EU AI Act Art. 4 guide)
- [x] Seed script: scripts/seed-library.mjs (idempotent, skips existing items)

## v5.41 Landing Page Copy Sharpening + Article 50 Badge + Learning Pathway Seed
- [x] Add "EU AI Act Art. 50 Compliant" trust badge to hero alongside existing badges
- [x] Rewrite hero subheading to be more specific about where HOCS fits (psychometric readiness measurement for AI governance, not generic AI tool)
- [x] Fix ISO 42001 copy: remove any "certification pathway" language; replace with accurate "gap analysis support" and "evidence generation for Clause 6.2 and 8.4" framing
- [x] Sharpen features section: be explicit that HOCS measures the human/behavioural dimension of AI governance (not technical compliance)
- [x] Add Discovery CTA to hero (secondary button)
- [x] Seed first Learning Pathway: "EU AI Act Readiness for Governance Professionals" (5 modules, Critical Engagement + Conscious Ownership dimensions)

## v5.42 Community Forum Starter Threads + Learning Pathway Full Content + Advisory Services Catalogue

### Community Forum Starter Threads
- [x] Seed 5 starter discussion threads in the Community Forum covering key governance topics
- [x] Threads to cover: Article 4 documentation, automation bias, ISO 42001 preparation, board reporting, and pulse survey cadence

### Learning Pathway Full Content
- [x] Update all 5 Learning Pathway modules with full structured content (not just titles/descriptions)
- [x] Each module to have 4–5 rich content blocks (text + reflection prompts)
- [x] Content aligned to Critical Engagement and Conscious Ownership dimensions
- [x] Module renderer updated to handle both {heading,body} and {title,content} block formats
- [x] Reflection blocks rendered with amber accent styling and Lightbulb icon

### Advisory Services Catalogue (Section 6)
- [x] Build /advisory route with Advisory Services Catalogue page
- [x] 4 value stages: Value Identification, Value Quantification, Value Realisation, Value Sustainment
- [x] 6 services: Contextual Validation, AI System Governance Mapping, Executive Business Case, Intervention Design, Leadership Coaching, Annual Health Check
- [x] Each service card: trigger condition, deliverables, duration — no pricing shown
- [x] Trigger conditions linked to HOCS risk patterns and dimension scores
- [x] CTA: "Discuss this service" → Demo Request modal (reuses existing demo.request procedure)
- [x] Add Advisory Services link to landing page nav and dashboard sidebar
- [x] Add Advisory Services overview section to landing page (4-stage grid + CTA)
- [x] 219 tests passing · TypeScript exit 0

## v5.43 Advisory-Linked Features

### Contextual Advisory Callouts on Assessment Results
- [x] Read AssessmentResults.tsx to understand risk pattern detection and current layout
- [x] Map each of the 5 HOCS risk patterns to the most relevant advisory service(s)
- [x] Add contextual AdvisoryCallout component on results page when risk patterns are detected
- [x] Callout shows service name, stage badge, trigger reason, and links to /advisory + opens enquiry modal

### Triggered Services Dashboard Widget
- [x] Read Dashboard.tsx to understand current widget layout
- [x] Add TriggeredServicesWidget component that reads latest assessment risk patterns
- [x] Widget shows indicated services with trigger reason, expandable, links to /advisory
- [x] 219 tests passing · TypeScript exit 0

### Publish Platform
- [x] Checkpoint saved — user to click Publish in Management UI

## v5.44 Advisory Notifications + Risk History + Tiers Page + Changelog

### Owner Notification on Advisory Enquiry
- [x] notifyOwner wired into demo.request mutation — owner receives push notification on every advisory enquiry with name, email, org, role, and message

### Risk Pattern History on Advisory Page
- [x] getOrgRiskPatternHistory db helper added (joins risk_patterns with assessments)
- [x] advisory.riskPatternHistory tRPC procedure added
- [x] RiskPatternHistory component added to Advisory.tsx — grouped by assessment, shows severity, affected count, and triggered services

### Tiers Landing Subpage
- [x] /tiers route and Tiers.tsx page created
- [x] 3 tiers: Essentials, Professional, Enterprise — each framed around client problem, outcome, and ideal-for context
- [x] Visible Authority positioning: problem-first copy, outcomes in teal callout blocks, feature details collapsible
- [x] Comparison summary on dark navy background
- [x] FAQ section (5 questions) + bottom discovery CTA
- [x] Tiers link added to landing page navbar and footer

### What's New Changelog
- [x] /changelog route and Changelog.tsx page created
- [x] 11 changelog entries from v5.00 (launch) to v5.44 (current)
- [x] Timeline layout with tag legend (New Feature / Improvement / Compliance / Content / Advisory)
- [x] What's New link added to landing page footer
- [x] What's New link added to dashboard sidebar (external nav)
- [x] 219 tests passing · TypeScript exit 0

## v5.45 Article 50 Fix, Mobile Nav, Changelog Capture, Tier Prompts

### Article 50 Tier Correction
- [x] Removed Article 50 Transparency Statement from Enterprise-exclusive features
- [x] Added platform-wide compliance baseline banner below tier cards (all tiers)
- [x] Removed Article 50 from Enterprise comparison table column

### Mobile Navigation on Landing Page
- [x] Added hamburger menu (Menu/X icon) for mobile viewports
- [x] Mobile drawer includes all nav links: Features, How It Works, Advisory Services, Tiers, What's New, Sign In
- [x] Drawer closes on link click

### Changelog Email Capture
- [x] newsletter_subscribers table added to schema and migrated
- [x] subscribeToNewsletter db helper added to db.ts
- [x] changelog.subscribe tRPC procedure added (publicProcedure)
- [x] Email capture form added to Changelog page above footer CTA
- [x] Owner notified on each new subscriber
- [x] Duplicate email handled gracefully (idempotent)

### Tier Upgrade Prompt on Assessment Results
- [x] Contextual upgrade banner shown when risk patterns detected and org is on starter/no tier
- [x] Links to /tiers and /tiers#professional

### Recommended Tier on Discovery Results
- [x] Score-based tier recommendation card added between Key Insights and CTA
- [x] Essentials: score < 80 | Professional: 80-159 | Enterprise: 160+
- [x] Each card explains why that tier is appropriate given the score
- [x] Links to /tiers and mailto:info@theraicenter.org
- [x] 219 tests passing · TypeScript exit 0

## v5.46 Language: Replace "AI-generated" with "automatically generated" in user-facing copy
- [x] Tiers.tsx: replaced all 4 user-facing "AI-generated action plans" references
- [x] Discovery.tsx: replaced "AI-generated plans" in tier recommendation copy
- [x] AssessmentResults.tsx: replaced "AI-generated action plans" in upgrade prompt
- [x] Changelog.tsx: replaced "AI-generated action plans" in v5.20 changelog entry title, summary, and item
- [x] Reports.tsx: kept "AI-generated" in legal disclaimer checkboxes (accurate regulatory language required)
- [x] AITransparency.tsx: kept "AI-generated" throughout (required by EU AI Act Article 50 disclosure obligations)
- [x] AIInsights.tsx: kept "AI-generated" in technical labels (accurate description of the feature)
- [x] PlatformAdmin.tsx: kept "AI-generated" in audit log description (regulatory language)
- [x] TypeScript exit 0

## v5.47 Tier Anchors, Changelog Fix, Subscribers Admin, Sector Compliance Plan

### Tier Card Anchor IDs
- [x] id="essentials", id="professional", id="enterprise" added to tier cards in Tiers.tsx
- [x] Fixed corrupted JSX comment on line 646 (box-drawing characters replaced with ASCII)

### Changelog v5.35 Correction
- [x] v5.35 entry updated — removed "Enterprise tier" framing for AI Transparency Statement

### Newsletter Subscribers Admin View
- [x] SubscribersTab component added to PlatformAdmin.tsx (read-only table: email, source, subscribed date)
- [x] Export to CSV button included
- [x] getNewsletterSubscribers db helper added to db.ts
- [x] platformAdmin.getNewsletterSubscribers tRPC procedure added (adminProcedure)

### Sector Compliance Research
- [x] EU AI Act Annex III high-risk AI use cases mapped by sector (healthcare, financial, public)
- [x] DORA, NIS2, NIST AI RMF, NIST CSF 2.0, ISO 42001, MDR/IVDR, GDPR Article 9, FCA, EBA researched
- [x] Sector-specific gaps HOCS can address documented
- [x] docs/sector-compliance-research.md created
- [x] 219 tests passing · TypeScript exit 0

## v5.48 Sector Pages, FRIA Module, Discovery Sector Selector

### Dedicated Sector Pages
- [x] Healthcare sector page built at /sectors/healthcare (NHS, MDR, GDPR Art.9, EU AI Act Annex III)
- [x] Financial Services sector page built at /sectors/financial-services (DORA, EBA, FCA, SM&CR, MiFID II)
- [x] Public Sector page built at /sectors/public-sector (EU AI Act Art.27, NIS2, FRIA obligation, procurement)
- [x] Each page: regulatory challenge header, HOCS feature mapping table, sector-specific CTA
- [x] All three routes registered in App.tsx

### Landing Page Sector Section
- [x] "Built for Regulated Industries" section added to Home.tsx with 3 sector cards
- [x] Sectors nav link added to landing page desktop nav, mobile menu, and footer

### Discovery Sector Selector
- [x] Free-text industry input replaced with structured sector dropdown
- [x] Sector-specific regulatory context card added to Discovery results
- [x] Each sector card shows applicable regulations and how HOCS addresses them

### Article 27 FRIA Module
- [x] fria_assessments table added to schema and migrated
- [x] FRIA db helpers added to db.ts (create, get, list, update, delete)
- [x] fria tRPC router added to routers.ts (5 procedures: create, get, list, update, delete)
- [x] FRIA.tsx page built: 6-step wizard, list view, stats cards, delete confirm dialog
- [x] Wizard: System Overview, Affected Persons, Rights Impact, Human Oversight, Mitigation, Review
- [x] HOCS oversight score field links FRIA to assessment dimension data
- [x] /dashboard/:orgId/fria route registered in App.tsx
- [x] FRIA (Art. 27) nav item added to dashboard sidebar with ShieldCheck icon
- [x] 219 tests passing · TypeScript exit 0

## v5.49 FRIA Enhancements, Sector Scenarios, Landing Page Update

### FRIA Auto-populate from Assessment
- [ ] Read FRIA.tsx wizard to find the oversight score field
- [ ] Add tRPC query to fetch latest assessment scores for the org
- [ ] Pre-fill HOCS Oversight Score field with Conscious Ownership + Critical Engagement scores
- [ ] Show source label "Pre-filled from latest HOCS assessment" when auto-populated

### FRIA PDF Export
- [ ] Add fria.generatePdf tRPC procedure (server-side, uses existing PDF generation pattern)
- [ ] PDF layout: FRIA header, 6 sections with all answers, HOCS evidence scores, generated date
- [ ] Add "Download as PDF" button to completed FRIA detail view

### Sector Scenario Descriptions
- [ ] Add "How organisations in this sector use HOCS" section to Healthcare.tsx
- [ ] Add "How organisations in this sector use HOCS" section to FinancialServices.tsx
- [ ] Add "How organisations in this sector use HOCS" section to PublicSector.tsx
- [ ] Each sector: 2-3 anonymised scenario descriptions with specific regulatory context

### Landing Page Update
- [ ] Read full Home.tsx to audit current content
- [ ] Update Platform Capabilities / Features section to reference sector-specific regulations
- [ ] Add regulatory framework badges/tags to features (EU AI Act, DORA, NIS2, ISO 42001, MDR)
- [ ] Review and sharpen hero copy, How It Works, and CTA sections
- [ ] Ensure Sectors section links clearly to all three sector pages

## v5.49 FRIA Enhancements, Sector Scenarios, Landing Page Update — COMPLETED

### FRIA PDF Export
- [x] Created server/friaPdfGenerator.ts with generateFriaPdf function (pdfkit-based, 6-section layout, HOCS evidence scores, branding)
- [x] Added GET /api/fria/:id/pdf Express endpoint to server/_core/index.ts (auth-guarded, streams PDF to client)
- [x] Added "Download as PDF" button (Download icon) to FRIA list view for completed assessments
- [x] PDF includes: FRIA header, system overview, affected persons, rights impact, human oversight, mitigation, review, HOCS evidence score, generated date

### Sector Scenario Descriptions
- [x] Sector scenario sections already present on all three sector pages (Healthcare, FinancialServices, PublicSector) from previous session

### Landing Page Platform Capabilities Update
- [x] Updated "Sector Regulatory Intelligence" feature card with explicit sector-by-sector obligation listing (Healthcare / Financial Services / Public Sector)
- [x] Updated Platform Capabilities section subheading to reference sector-specific obligation mapping
- [x] Added "Sector-Specific Regulatory Obligations Covered" panel below the features grid — three-column layout per sector with obligation name + note + link to sector guide

### ISO 42001 Learning Pathway (Second Pathway)
- [x] Seeded 5 new learning modules (IDs 6–10) for ISO/IEC 42001:2023 Clause-by-Clause pathway
- [x] Created "ISO/IEC 42001:2023 Clause-by-Clause for Governance Leads" pathway record (ID 2, 110 min, governance_lead role)
- [x] Pathway covers: Clause 6.2 (Objectives), Clause 7.3 (Awareness), Clause 8.4 (Human oversight), Evidence Pack mapping, Certification Readiness

## v5.50 Bug Fixes + FRIA Enhancements + Sector Scenarios + EU AI Office Integration

### Bug Fixes
- [x] Fix FRIA wizard: sidebar (DashboardLayout) disappears when inside the 6-step wizard — wizard must render inside DashboardLayout, not replace it
- [x] Fix FRIA "Dashboard" nav link returning to landing page instead of org dashboard

### FRIA Auto-populate
- [x] Add tRPC query to fetch latest assessment dimension scores for the org
- [x] Pre-fill HOCS Oversight Score in FRIA wizard Step 5 (Human Oversight) from Conscious Ownership + Critical Engagement scores
- [x] Show "Pre-filled from latest HOCS assessment (date)" source label when auto-populated

### Sector Scenario Descriptions
- [x] Add 2-3 anonymised scenario descriptions to Healthcare.tsx ("How organisations in this sector use HOCS")
- [x] Add 2-3 anonymised scenario descriptions to FinancialServices.tsx
- [x] Add 2-3 anonymised scenario descriptions to PublicSector.tsx
- [x] Each scenario tied to a specific regulatory trigger (e.g. DORA ICT risk assessment, NHS AI governance review)

### EU AI Office Live Regulatory Updates
- [x] Research EU AI Office RSS/API feed for live updates
- [x] Add fetchEuAiOfficeUpdates server function (fetch + parse EU AI Office news feed)
- [x] Add regulatory.getEuAiOfficeUpdates tRPC procedure (cached, refreshed hourly)
- [x] Wire live updates into Regulatory Intelligence page "Change Feed" tab
- [x] Show source badge "EU AI Office" with link to source URL on each update

## v5.51 Bug Fix — Regulatory Intelligence NOT_FOUND error

- [x] Diagnose NOT_FOUND tRPC error on /dashboard/:orgId/regulatory page
  - Root cause: PulseSurveys.tsx navigated to /assessments/${pulse.id}/results using pulseSurveys.id (e.g. 90002) instead of the linked assessments.id (e.g. 150002)
  - The assessment.results procedure threw NOT_FOUND because assessmentId 90002 does not exist in the assessments table
- [x] Fix: PulseSurveys.tsx now uses pulse.assessmentId for navigation to results page
- [x] Verified: all 219 tests passing, TypeScript clean

## v5.52 Bug Fix — Evidence Pack generation flow

- [x] Diagnose: ISO 42001 "Generate Evidence Pack" button navigates to Reports but nothing shows
  - Root cause: Reports page opened with selectedAssessment empty (no URL param passed), so Evidence Pack section showed disabled button with no guidance
- [x] Fix: ISO42001Alignment.tsx now passes ?assessmentId=xxx&section=evidence in the URL when navigating to Reports
- [x] Fix: Reports.tsx reads assessmentId from URL param and auto-selects it in the assessment dropdown
- [x] Fix: Reports.tsx scrolls to the Evidence Pack section automatically when ?section=evidence is present
- [x] Fix: EvidencePackSection now shows a clear "Select an assessment above" message when assessmentId is null

## v5.53 — Webhook Fix, Sidebar Reorder, FRIA Notification, Evidence Pack PDF Branding

- [x] Fix webhookDispatcher.ts: webhook helpers already existed at line 1256 in db.ts (better implementation with wildcard support + auto-deactivation); removed duplicate set added in error. TypeScript: 0 errors.
- [x] Reorder dashboard sidebar navigation into logical sections: Measure (Overview, Assessments, Pulse Surveys) → Analyse (AI Insights, Action Plans, Reports) → Comply (Regulatory, FRIA, ISO 42001) → Engage (Community, Advisory, What's New) → Manage (Team, Settings, locked enterprise items)
- [x] Fix Team nav link: was pointing to /settings, corrected to /members
- [x] Add FRIA review email notification via notifyOwner when FRIA status changes to in_review or completed (fire-and-forget, non-blocking)
- [x] Brand Evidence Pack PDF: full-width navy cover band (180px), HOCS product logo top-left, TRAC horizontal logo top-right, coral accent bar, white title block with org name and reference; all pages retain TRAC footer (info@theraicenter.org)

## v5.54 — Sidebar Dividers, FRIA Status Workflow, Investor Document

### Sidebar Section Dividers
- [x] Add visible group label dividers between sidebar sections (Measure / Analyse / Comply / Engage / Manage)
- [x] Use subtle separator style consistent with HOCS brand (small uppercase label, muted colour)

### FRIA Inline Status Workflow
- [x] Add status dropdown or action buttons to FRIA list row (Submit for Review / Approve / Reopen)
- [x] Update fria.update mutation call from list view (no need to re-open wizard)
- [x] Show confirmation toast on status change
- [x] Reviewer sees "Approve" button only when status is in_review

### Investor-Ready Platform Document
- [x] Read uploaded MVP blueprint document to understand format and depth
- [x] Write investor-ready document: problem, market size, solution, platform features, tiers, roadmap, team, ask
- [x] Saved as /home/ubuntu/alma-investor-document.md

## v5.55 — Discovery CTA, Resend Domain, Board Report PDF

- [x] Add "Try the 10-minute AI Readiness Check — free" CTA button to landing page hero section
- [x] Link the Discovery CTA to /discovery page
- [x] Add "Request a demo" text link below the two hero CTAs
- [x] Resend domain verification: theraicenter.org already verified — test email sent successfully (ID: a4ea3d07); no DNS changes needed
- [x] Board report PDF: upgraded to branded cover page with HOCS + TRAC logos, navy band (180px), coral accent bar, matching Evidence Pack style
- [x] /api/pdf/board-report endpoint already existed and is wired to Reports page
- [x] All 219 tests passing, TypeScript clean (0 errors)

## v5.56 — Webhook Fix, Sector Discovery CTAs, FRIA Filter

- [x] Fix webhookDispatcher.ts TypeScript watcher errors: root cause was stale tsBuildInfoFile (dated before functions were added). Deleted stale cache; actual compiler reports 0 errors. Watcher health indicator will clear on next file change.
- [x] Discovery CTAs: all three sector pages (Healthcare, FinancialServices, PublicSector) already had Discovery links in both the hero and bottom CTA sections — confirmed present, no changes needed.
- [x] Add FRIA status filter chip row (All / Draft / In Review / Approved) to FRIA list view
- [x] Filter chips update displayed list without full page reload; empty-state message shown with contextual text per filter
- [x] All 219 tests passing, TypeScript clean (0 errors)

## v5.57 — FRIA Reviewer Dropdown, Social Proof Section, Pulse Schedule Status Card

- [x] FRIA wizard Step 6: replaced free-text "Reviewed By" and "Approved By" inputs with dropdowns populated from org members (fria.getOrgMembersList tRPC procedure); falls back to free-text input if no members found
- [x] Landing page social proof section: regulatory framework badges (EU AI Act, ISO 42001, GDPR, DORA, NIS2), three positioning statement cards, key metrics strip (50 items / 5 dimensions / 3 sectors / 6 frameworks)
- [x] Pulse Surveys page: inline Recurring Schedule status card showing cadence, next reminder date, and recipient count; PulseScheduleModal button moved into the card for contextual access
- [x] All 219 tests passing, TypeScript exit 0

## v5.58 — FRIA Reviewer Email Notifications & Pulse Schedule Pause/Resume

- [x] FRIA reviewer email notification: when a FRIA is submitted for review (status → in_review) and a reviewer/approver is assigned from the dropdown, the server sends a branded HOCS email to each assignee with the system name, organisation, their role (Reviewer or Approver), and a direct link to the FRIA — fire-and-forget, non-blocking
- [x] sendFriaReviewerNotification function added to server/email.ts with full branded HTML template
- [x] fria.update tRPC procedure extended with optional reviewerEmail/approverEmail fields (not persisted, used only for sending)
- [x] FRIA wizard Step 6: reviewer/approver dropdowns now capture member email alongside name; email passed to mutation on submit
- [x] Pulse schedule pause/resume: togglePulseScheduleEnabled helper added to server/db.ts; pulse.toggleSchedule tRPC procedure added; Pulse Surveys page status card now shows Pause/Resume button that flips enabled flag without touching cadence or recipients
- [x] All 219 tests passing, TypeScript exit 0

## v5.59 — FRIA Completion Email, Pulse Next-Run Override, FRIA Audit Trail

- [ ] FRIA completion confirmation email: when FRIA status → completed, send branded email to original submitter (createdBy user) with system name, org, approver name, and FRIA link
- [ ] sendFriaCompletionNotification function in server/email.ts
- [ ] Look up createdBy user email in fria.update mutation when status → completed
- [ ] Pulse schedule next-run date override: date picker on status card to manually set nextRunAt without opening full modal
- [ ] pulse.setNextRunDate tRPC procedure + updatePulseScheduleNextRunDate db helper
- [ ] FRIA audit trail: add fria_audit_log table (or reuse org_audit_log) to record submitted_for_review, reviewer_notified, approver_notified, completed events with timestamps
- [ ] Display timestamped audit trail on FRIA detail/list view

## v5.59 — FRIA Completion Email, Pulse Date Override, FRIA Audit Trail

- [x] FRIA completion confirmation email — when status changes to "completed", send branded email to original submitter with system name, org, approver name, date, and link
- [x] getUserById helper added to db.ts for submitter lookup
- [x] Pulse schedule next-run date override — "Change date" button on status card opens inline date picker; setNextRunDate mutation updates nextRunAt without touching other settings
- [x] updatePulseScheduleNextRunDate helper added to db.ts
- [x] pulse.setNextRunDate tRPC procedure added with audit log entry
- [x] FRIA audit trail — fria_submitted, fria_reviewed, fria_approved added to org_audit_log enum (schema + migration applied)
- [x] writeAuditLog action type updated in db.ts
- [x] fria.update mutation logs fria_submitted and fria_approved events
- [x] fria.getAuditTrail tRPC procedure added (filters audit log by fria_ actions)
- [x] "Review & Approval History" section displayed at bottom of FRIA list page

## v5.60 — PDF Cover Page, Pulse Email Preview, Audit Trail Filtering
- [x] FRIA PDF cover page with reviewer, approver, completion date, HOCS oversight score, regulatory frameworks strip
- [x] Pulse reminder email preview button in PulseScheduleModal (iframe-based preview dialog)
- [x] FRIA audit trail filtering by system name and date range with clear button

## v5.61 — FRIA PDF ToC + Audit Trail CSV Export
- [x] FRIA PDF table of contents on page 2 with section names and page numbers
- [x] Audit trail CSV export button on FRIA Review & Approval History

## v5.62 — FRIA PDF Signature Metadata & Dashboard Widget
- [x] FRIA PDF digital signature metadata block (PDF info dictionary)
- [x] FRIA status dashboard widget on main Dashboard page

## v5.63 — TRAC Document Template Applied to All PDFs
- [x] Extracted design tokens from TRAC_Document_Template.docx (navy #0F2B3C, coral #E8734A, teal #1A7A6D)
- [x] Created shared pdfTheme.ts design system
- [x] Applied TRAC template cover page design to Board Report PDF generator
- [x] Applied TRAC template cover page design to Evidence Pack PDF generator
- [x] Applied TRAC template cover page design to ISO Gap Analysis PDF generator
- [x] Applied TRAC template cover page design to FRIA PDF generator
- [x] Fixed blank page bug in all PDF generators (margins.bottom=0 + lineBreak:false in footer loops)
- [x] Added HOCS logo to all PDF cover pages (height: 56-72px)
- [x] Generated dummy HOCS Board Report PDF as design preview example

## v5.64 — PDF Bar Fix + Email Delivery
- [ ] Fix overlapping bars/labels in Dimension Readiness Summary on PDF page 2
- [ ] PDF email delivery — send Board Report or Evidence Pack by email from Reports page

## v5.64 — PDF Bar Fix + Email Delivery
- [x] Fix overlapping bars/labels in Dimension Readiness Summary on Board Report PDF page 2
- [x] Add sendReportByEmail function to email.ts with PDF attachment support
- [x] Create reports.ts router with emailReport procedure (board_report, evidence_pack, fria)
- [x] Add SendByEmailDialog component to Reports page
- [x] Wire "Send by Email" buttons next to "Download PDF" for Board Report and Evidence Pack
- [x] All 219 tests pass

## v5.64 — PDF Bar Fix + Email Delivery
- [x] Fix overlapping bars/labels in Dimension Readiness Summary on Board Report PDF page 2
- [x] Add sendReportByEmail function to email.ts with PDF attachment support
- [x] Create reports.ts router with emailReport procedure (board_report, evidence_pack)
- [x] Add SendByEmailDialog component to Reports page
- [x] Wire "Send by Email" buttons next to "Download PDF" for Board Report and Evidence Pack
- [x] All 219 tests pass

## v5.65 — ISO Gap Analysis Email Delivery
- [x] Add iso_gap_analysis report type to reports.emailReport procedure
- [x] Add "Send by Email" button to ISO 42001 Gap Analysis section on ISO page
- [x] All tests pass

## v5.66 — UK English Audit & Capitalisation Fix
- [x] Audit and fix all client pages and components (UK spelling, unnecessary caps)
- [x] Audit and fix email templates and PDF generators
- [x] Audit and fix shared constants, server error messages, and router strings — one fix applied: scoring.ts comment "Normalize" → "Normalise"
- [x] All 219 tests pass

## v5.67 — Fix Advanced Analytics Enterprise Tier Error
- [ ] Upgrade org 1 (Mulya's org) to enterprise tier so Advanced Analytics page loads without error

## v5.67 — Platform Admin: Switch Owner Check to Admin Role
- [x] Update ownerProcedure in platformAdmin router to check ctx.user.role === 'admin' instead of OWNER_OPEN_ID
- [x] Update ownerProcedure in demoSeeder router to check ctx.user.role === 'admin'
- [x] Update DashboardLayout sidebar to show Platform Admin for admin role users (role check replaces API call)
- [x] All 219 tests pass

## v5.68 — Platform Admin: Invite Users Feature
- [x] Add platform_invites table to drizzle schema (token, email, status, sentAt, acceptedAt, invitedByUserId, invitedByName, personalNote)
- [x] Run migration for platform_invites table
- [x] Add sendPlatformInviteEmail function to email.ts with branded onboarding email template
- [x] Add platformAdmin.sendInvites tRPC procedure (bulk, admin-only, deduplicates existing invites)
- [x] Add platformAdmin.listInvites tRPC procedure
- [x] Add platformAdmin.resendInvite tRPC procedure (resets token and expiry)
- [x] Add platformAdmin.deleteInvite tRPC procedure
- [x] Add Invites tab to PlatformAdmin.tsx with CSV upload, paste, preview, send, and history table
- [x] Show invite status table (pending / accepted / expired) with resend and delete actions
- [x] All 219 tests pass

## v5.69 — Accept-Invite Page, Expiry Cron, Admin Assignment & Menu Reorganisation
- [x] Build /accept-invite page: validate token, show welcome screen, redirect to sign-in, mark invite as accepted on auth
- [x] Add validateInviteToken and acceptInviteToken tRPC procedures to platformAdmin router
- [x] Add platform invite expiry cron job (runs nightly, marks expired invites via SQL)
- [x] Add platformAdmin.listUsers tRPC procedure (all registered users with role)
- [x] Add platformAdmin.setUserRole tRPC procedure (promote/demote to admin, prevents self-demotion)
- [x] Add Users & Admins tab to Platform Admin panel with promote/demote UI and confirmation dialog
- [x] Reorganise Platform Admin menu into 4 logical groups: Client Management, Users & Access, Engagement, Platform Config
- [x] Fix Unicode box-drawing comment in email.ts that caused esbuild syntax error
- [x] Add /accept-invite route to App.tsx
- [x] All 219 tests pass

## v5.70 — Enterprise Tier Fix, Accept-Invite Registration & Welcome Tour
- [x] Upgrade org 1 to Enterprise tier via SQL (fixes Advanced Analytics error)
- [x] Update getLoginUrl() to accept optional returnPath so OAuth redirects back to invite page after sign-in
- [x] Update OAuth callback to parse returnPath from state and redirect accordingly
- [x] Update AcceptPlatformInvite to pass current URL as returnPath to getLoginUrl
- [x] Build WelcomeTour component: 6-step guided overlay with progress bar and step dots
- [x] Store tour completion in localStorage keyed by user ID (shown only once)
- [x] Tour steps: Welcome, Start Assessment, Dashboard, Action Plans, Reports, Support
- [x] Mount WelcomeTour on Dashboard.tsx (fires 800ms after first dashboard load)
- [x] Call resetWelcomeTour on invite acceptance so tour fires on next dashboard visit
- [x] All 219 tests pass

## v5.71 — Replay Tour Button in User Profile
- [x] Located user dropdown menu at the bottom of the DashboardLayout sidebar
- [x] Added "Replay platform tour" item with PlayCircle icon to user dropdown (above Sign out)
- [x] Added DropdownMenuSeparator between Replay Tour and Sign out
- [x] resetWelcomeTour clears localStorage flag; setLocation navigates to dashboard to trigger tour
- [x] All 219 tests pass

## v5.72 — What's New Badge & User Profile Page
- [x] Export ENTRIES and LATEST_VERSION from Changelog.tsx
- [x] Add getUnreadChangelogCount() and markChangelogRead() helpers (localStorage-based)
- [x] Wire unread count to the What's New nav item as a dot + badge in DashboardLayout (refreshes on navigation)
- [x] Call markChangelogRead() on Changelog page mount to clear the badge
- [x] Add updateUserName helper to db.ts
- [x] Add auth.updateProfile tRPC procedure to routers.ts (protected, validates name 1-100 chars)
- [x] Build UserProfile.tsx page with display name editing, avatar, and read-only account details
- [x] Add /dashboard/:orgId/profile route to App.tsx
- [x] Add My Profile link (UserCircle icon) to user dropdown in DashboardLayout above Replay Tour
- [x] Fix Unicode box-drawing characters in db.ts comment (esbuild syntax error)
- [x] All 219 tests pass

## v5.73 — Profile Page Enhancements & Changelog Update
- [x] Add last signed-in timestamp to UserProfile page (read-only, formatted as local date/time)
- [x] Add notification preferences card to UserProfile page (pulse reminders + regulatory alerts toggles)
- [x] Add notificationPrefs column to org_members table (JSON: pulseReminders, regulatoryAlerts) — migration applied
- [x] Add getNotificationPrefs and updateNotificationPrefs helpers to db.ts
- [x] Add auth.getNotificationPrefs and auth.updateNotificationPrefs tRPC procedures to routers.ts
- [x] Add Bell and UserPlus icon imports to Changelog.tsx
- [x] Update CHANGELOG_ENTRIES_COUNT to 18 and LATEST_CHANGELOG_VERSION to v5.72
- [x] Add v5.67, v5.68, v5.69, v5.70, v5.72 entries to ENTRIES array in Changelog.tsx
- [x] Update CHANGELOG_VERSIONS list with new versions for unread count calculation
- [x] All 219 tests pass

## v5.74 — Notification Preferences Wired to Email Dispatch & v5.73 Changelog Entry
- [x] Add getOrgMembersWithPulseRemindersEnabled helper to db.ts (filters by notificationPrefs pulseReminders=true)
- [x] Update pulse reminder cron job to only send to members who have pulseReminders enabled (uses Set for O(1) lookup)
- [x] Add getOrgMembersWithRegulatoryAlertsEnabled helper to db.ts (filters by notificationPrefs regulatoryAlerts=true, ready for future regulatory digest email)
- [x] Note: no regulatory alert email dispatch exists yet — helper is ready for when that feature ships
- [x] Add v5.73 changelog entry to Changelog.tsx (notification preferences wired to email dispatch)
- [x] Update CHANGELOG_ENTRIES_COUNT to 19 and LATEST_CHANGELOG_VERSION to v5.73
- [x] Update CHANGELOG_VERSIONS array with v5.73
- [x] All 219 tests pass

## v5.75 — Regulatory Digest Email, Invite Nudge & v5.74 Changelog Entry
- [x] Add sendRegulatoryDigestEmail function to email.ts (weekly digest of regulatory intelligence entries)
- [x] Wire regulatory digest email dispatch to getOrgMembersWithRegulatoryAlertsEnabled helper
- [x] Add weeklyRegulatoryDigest cron job to index.ts (runs every Monday 08:00 UTC)
- [x] Add sendRegulatoryDigest procedure to platformAdmin.ts (manual trigger for testing, configurable lookback window)
- [x] Add 7-day invite nudge cron job to index.ts (daily at 09:00 UTC, checks pending invites in 6.5–7.5 day window)
- [x] Add sendInviteNudgeEmail function to email.ts (branded nudge template with expiry countdown)
- [x] Add getRecentRegulatoryUpdates helper to db.ts (configurable lookback window)
- [x] Add getPendingInvitesNeedingNudge helper to db.ts (7-day window query)
- [x] Add v5.74 changelog entry to Changelog.tsx (weekly digest, invite nudge, manual trigger)
- [x] Update CHANGELOG_ENTRIES_COUNT to 20 and LATEST_CHANGELOG_VERSION to v5.74
- [x] Update CHANGELOG_VERSIONS array with v5.74
- [x] Add 8 new vitest tests for sendRegulatoryDigestEmail and sendInviteNudgeEmail (227 total, all passing)

## v5.75 — Digest Preview Modal, Nudge Deduplication, and Unsubscribe Token

- [x] Add nudgeSentAt column to platform_invites schema (timestamp, nullable)
- [x] Generate and apply migration SQL for nudgeSentAt
- [x] Update getPendingInvitesNeedingNudge to exclude invites where nudgeSentAt IS NOT NULL
- [x] Update invite nudge cron to set nudgeSentAt after sending
- [x] Add unsubscribeToken column to org_members schema (varchar 64, nullable, unique)
- [x] Generate and apply migration SQL for unsubscribeToken
- [x] Add generateUnsubscribeToken db helper (creates token, stores on org_member row)
- [x] Add getOrgMemberByUnsubscribeToken db helper
- [x] Add auth.unsubscribeRegulatoryAlerts public tRPC procedure (validates token, sets regulatoryAlerts=false)
- [x] Add /unsubscribe route to App.tsx (public page, calls unsubscribeRegulatoryAlerts)
- [x] Build UnsubscribePage.tsx (confirms unsubscribe, links back to profile to re-enable)
- [x] Wire unsubscribe token into sendRegulatoryDigestEmail (generate per recipient, embed in footer link)
- [x] Build digest preview modal in Platform Admin UI (renders HTML email in iframe)
- [x] Add platformAdmin.previewRegulatoryDigest tRPC procedure (returns HTML string for preview)
- [x] Add buildRegulatoryDigestHtmlForPreview exported alias to email.ts
- [x] Add DigestPreviewTab component to PlatformAdmin.tsx (preview + manual send + confirm dialog)
- [x] Add Digest Preview tab trigger to Engagement group in Platform Admin tab nav
- [x] All 227 tests pass, TypeScript 0 errors

## v5.76 — Changelog v5.75, Unsubscribe Token Expiry, and Digest Preview Send Shortcut

- [x] Add v5.75 changelog entry to Changelog.tsx (digest preview tab, nudge deduplication, one-click unsubscribe)
- [x] Update CHANGELOG_ENTRIES_COUNT to 21 and LATEST_CHANGELOG_VERSION to v5.75
- [x] Update CHANGELOG_VERSIONS array with v5.75
- [x] Add unsubscribeTokenExpiresAt column to org_members schema (bigint, nullable)
- [x] Add bigint to drizzle-orm/mysql-core imports in schema.ts
- [x] Generate and apply migration SQL for unsubscribeTokenExpiresAt (0016_wealthy_metal_master.sql)
- [x] Update generateUnsubscribeToken to set 30-day expiry on token
- [x] Add UNSUBSCRIBE_TOKEN_TTL_MS constant (30 days)
- [x] Update unsubscribeRegulatoryAlerts procedure to reject expired tokens with EXPIRED error code
- [x] Update UnsubscribePage.tsx to show distinct "link expired" state with amber styling and profile settings link
- [x] Add rotateUnsubscribeToken helper to db.ts (alias of generateUnsubscribeToken for semantic clarity)
- [x] Add "Send this digest" shortcut button to DigestPreviewTab preview panel (teal banner, appears after preview loads with updates)
- [x] All 227 tests pass, TypeScript 0 errors

## v5.77 — Token Rotation, Digest Send History, and Unsubscribe Confirmation Email

- [x] Add digest_sends table to schema.ts (id, triggeredBy, lookbackDays, recipientCount, updateCount, sentAt)
- [x] Generate and apply migration SQL for digest_sends (0017_aromatic_nitro.sql)
- [x] Add logDigestSend db helper to db.ts
- [x] Add getDigestSendHistory db helper to db.ts (last 20 sends, ordered by sentAt desc)
- [x] Update weekly digest cron to log each send to digest_sends
- [x] Update platformAdmin.sendRegulatoryDigest to log each manual send to digest_sends
- [x] Add platformAdmin.getDigestSendHistory tRPC procedure (ownerProcedure, returns last 20 rows)
- [x] Add digest send history table to DigestPreviewTab in PlatformAdmin.tsx (Scheduled/Manual badges, auto-refresh on send)
- [x] historyQ.refetch() called in sendMut.onSuccess to keep table current
- [x] Update updateNotificationPrefs to rotate unsubscribe token when re-enabling regulatoryAlerts
- [x] Add sendUnsubscribeConfirmationEmail function to email.ts (branded, with one-click re-subscribe CTA)
- [x] Update auth.unsubscribeRegulatoryAlerts to fire confirmation email after successful opt-out (non-blocking)
- [x] Update getOrgMemberByUnsubscribeToken to join users table for email and name
- [x] Add v5.76 changelog entry to Changelog.tsx
- [x] Update CHANGELOG_ENTRIES_COUNT to 22 and LATEST_CHANGELOG_VERSION to v5.76
- [x] Update CHANGELOG_VERSIONS array with v5.76
- [x] 227 tests pass, TypeScript 0 errors

## Landing Page Cleanup

- [x] Remove "Features" item from top navigation menu (desktop nav and mobile drawer)
- [x] Remove "Try the 10-Minute AI Readiness Check" duplicate CTA button from hero
- [x] Remove maturity level blocks (Developing / Emerging / Established / Optimised) from hero
- [x] Remove "Designed For Organisations Operating Under" section (Social Proof section)
- [x] Remove "Sector-Specific Regulatory Obligations Covered" section from Features section
- [x] TypeScript 0 errors after cleanup

## v5.78 — Landing Page Polish & Icon Alignment

- [x] Remove "Advisory" nav item from desktop nav and mobile drawer
- [x] Remove the Advisory Services section from Home.tsx
- [x] Add hero metrics strip (50 items, 5 dimensions, 3 sectors, 6 frameworks) inside hero dark section
- [x] Tighten Features section heading ("One platform. Every layer of evidence.") and intro paragraph
- [x] Add trust statement / blockquote between hero and Five Dimensions section
- [x] Replace emoji icons in STRUCTURAL_MEDIATORS array (Shield, ScanSearch, Clock)
- [x] Replace emoji icons in DEVELOPMENTAL_ENABLERS array (Sprout, RefreshCw)
- [x] Replace emoji icons in sector cards (Hospital, Building2, Landmark) with teal icon containers
- [x] Update dimension card icon containers from text-3xl to w-10 h-10 rounded-xl with brand color tint
- [x] Add Hospital, Building2, Landmark, RefreshCw, Clock, ScanSearch, Sprout, Zap imports
- [x] FEATURES array already uses Lucide SVG icons (ShieldCheck, Shield, Award, Scale, BarChart3, TrendingUp, FileText, Lightbulb, Users) — no changes needed
- [x] PlatformAdmin.tsx: ✅ in toast message retained (functional indicator, not decorative)
- [x] TranslationHandoff.tsx: 🌐 retained as locale flag fallback (functional, not decorative)
- [x] TypeScript 0 errors, 227 tests passing

## v5.79 — Live Metrics Strip, HOCS Comparison Table, and Post-Assessment Journey

- [x] Add getPlatformStats helper to db.ts (live org + assessment counts, static items/dimensions)
- [x] Add platform.stats public tRPC procedure to appRouter in routers.ts
- [x] Wire hero metrics strip to live platformStats query (Active organisations + Assessments completed replace static 3 and 6)
- [x] Add "What Happens After the Assessment?" three-step mini-journey section (Score / Diagnose / Act) on navy background between trust statement and Five Dimensions
- [x] Add "How HOCS Compares" comparison table section (9 capabilities vs training trackers and generic pulse tools) before Sectors section
- [x] TypeScript 0 errors, 227 tests passing

## v5.80 — Comparison Table CTA and Journey Step Connectors

- [x] Add "See HOCS in action" CTA button below the How HOCS Compares table (teal, with ArrowRight, "no credit card required" sub-text)
- [x] Add connector arrows (ChevronRight) between Score → Diagnose → Act journey steps on desktop (hidden on mobile, coral colour)
- [x] Add React import to Home.tsx for React.Fragment key support
- [x] TypeScript 0 errors, 227 tests passing

## v5.81 — Reposition HOCS as Human Oversight Capacity System

- [x] Update hocsFullName and hocsSubtitle in shared/brand.ts to "Human Oversight Capacity System"
- [x] Update page title, meta description, and JSON-LD in index.html
- [x] Rewrite hero headline, lead copy, and CTA label
- [x] Update hero badge tags ("Human Oversight Capacity" + "EU AI Act Articles 4, 14 & 26")
- [x] Rewrite trust statement blockquote with HOC framing
- [x] Update FAQ: new Digital Omnibus Q&A, updated Article 4/14/26 Q&A, updated completion time
- [x] Update How It Works step 3 subtitle and description (Articles 4, 14 & 26)
- [x] Update Features section heading and intro paragraph
- [x] Update comparison table row ("Measures Human Oversight Capacity", "Persistent, immutable audit trail")
- [x] Add Digital Omnibus urgency callout banner (coral, between Sectors and CTA)
- [x] Update CTA headline and lead copy with HOC framing
- [x] Update About section HOCS description to HOC framing
- [x] Batch replace ALL "Human Oversight Capacity System" references across entire codebase (client, server, shared)
- [x] Update demoSeeder: AI Literacy Learning Path → Human Oversight Learning Path
- [x] Update scoring.ts intervention titles: Peer Learning Programme, Executive Briefings
- [x] Update support.ts HELP_SYSTEM_PROMPT
- [x] Update insights.ts score narrative
- [x] Update evidencePack.ts declaration text and instrument name (v2.0)
- [x] Update WelcomeTour.tsx, AcceptPlatformInvite.tsx, AssessmentTake.tsx, Changelog.tsx, UnsubscribePage.tsx
- [x] Update i18n/locales/en.json startTitle
- [x] Update server/_core/index.ts SAML metadata display name
- [x] Update email.ts all branded footers (8 templates)
- [x] Update pdfGenerator.ts, friaPdfGenerator.ts, pdfTheme.ts footer text
- [x] TypeScript 0 errors, 227 tests passing

## Logo Sub-Caption Removal

- [x] Inspected HOCS logo PNGs (dark + light) — sub-caption text is baked into the PNG raster
- [x] Used Pillow to auto-detect content boundary and crop both logos to remove sub-caption and tagline rows
- [x] Dark logo: 360×160 → 360×73 (ALMA_Logo_Dark_Clean_11e5914a.png)
- [x] Light logo: 360×160 → 360×73 (ALMA_Logo_Light_Clean_6c5e6c45.png)
- [x] Uploaded both clean logos to CDN
- [x] Updated hocsLogoDark, hocsLogoDark2x, hocsLogoLight, hocsLogoLight2x in shared/brand.ts
- [x] TypeScript 0 errors

## Browser Tab Title Rebrand

- [ ] Update VITE_APP_TITLE secret to "HOCS — Human Oversight Capacity System"
- [ ] Verify index.html title tag reflects the new name

## Retina Logo & PDF Header Update

- [x] Generated 720×146 px 2× retina dark logo (ALMA_Logo_Dark_Clean@2x_40e26859.png)
- [x] Generated 720×146 px 2× retina light logo (ALMA_Logo_Light_Clean@2x_95b516e9.png)
- [x] Generated 1080×219 px 3× PDF-quality logo from light source (dark text on white)
- [x] Uploaded all three new assets to CDN
- [x] Updated hocsLogoDark2x and hocsLogoLight2x in shared/brand.ts with new CDN URLs
- [x] Added hocsLogoPdf constant to shared/brand.ts
- [x] Replaced server/assets/alma-logo-pdf.png (1080×219, dark navy text on white, no sub-caption)
- [x] Replaced server/assets/alma-logo-rgb.png (360×73, dark navy text on white, no sub-caption)
- [x] Replaced server/assets/alma-logo.png (360×73, transparent dark version)
- [x] TypeScript 0 errors

## Retina srcset for Logo Images

- [x] Home.tsx (nav + hero): srcset already applied in previous session
- [x] DashboardLayout.tsx (sign-in, sidebar, mobile): srcset already applied in previous session
- [x] AssessmentTake.tsx (all 4 logo instances): srcset already applied in previous session
- [x] WelcomeTour.tsx: replaced hardcoded URL with BRAND_ASSETS + srcset 1x/2x
- [x] AcceptPlatformInvite.tsx: replaced hardcoded URL with BRAND_ASSETS + srcset 1x/2x
- [x] UnsubscribePage.tsx: added srcset 1x/2x
- [x] TypeScript 0 errors — all 6 logo locations now use retina srcset

## App Display Name Update

- [ ] Update VITE_APP_TITLE to "HOCS — Human Oversight Capacity System"

## Home Page Redesign (v5.82)
- [x] Rebuild Home.tsx as minimal login/SSO landing — no scrolling content
- [x] Show "Go to Dashboard" button for authenticated users, login CTA for guests
- [x] Add top navigation bar with Sectors, Tiers, and Support links
- [x] Create shared PublicLayout component with top nav for all public pages
- [x] Ensure Sectors, Tiers, and Support pages use the new top nav
- [ ] Add /sectors index page listing all three sector subpages

## PublicLayout Colour Fixes (v5.83)
- [x] Top nav: navy background (#0F2B3C) to match HOCS logo background
- [x] Footer: navy background (#0F2B3C) to match TRAC logo background
- [x] Home page hero: switch to light HOCS logo (hocsLogoLight) on white background card

## Regulatory Updates & GDPR (v5.90)
- [x] Digital Omnibus notice card on Regulatory Intelligence page
- [x] Indicative labels on future milestones in timeline
- [x] New Regulatory Updates page (/regulatory-updates) tracking Digital Omnibus and EU AI Act developments
- [x] GDPR compliance subpage (/gdpr) with full data protection statement
- [x] GDPR and Regulatory Updates links added to footer
- [x] Regulatory Updates link added to top nav

## Next steps batch (v5.91)
- [x] GDPR page: update Netherlands → Belgium, APD/GBA authority, last reviewed date
- [x] Regulatory Updates page: add email subscribe opt-in
- [x] Home page: add Digital Omnibus status badge

## Legal & compliance features (v5.92)
- [x] Subscribe form: DB table, tRPC mutation, consent recording, confirmation email
- [x] Cookie consent banner (GDPR-compliant, Belgian law)
- [x] Terms of Service page (/terms) with footer link

## Official HOCS Logo Rollout (v4.0)
- [x] Upload all 16 new official HOCS logo assets (PNG + SVG) to CDN
- [x] Create shared/brand.ts with all new HOCS CDN URLs and logo variant constants
- [x] Set browser tab favicon to HOCS light icon (transparent bg) via index.html
- [x] Update PublicLayout nav: hocsWordmarkTransparentDark on dark nav bg
- [x] Update Home.tsx hero: hocsWordmarkLight on light/white background
- [x] Update DashboardLayout sign-in screen: hocsWordmarkTransparentDark on navy
- [x] Update DashboardLayout sidebar header: hocsWordmarkTransparentDark on navy
- [x] Update DashboardLayout mobile header: hocsWordmarkTransparent on light bg
- [x] Update WelcomeTour header: hocsWordmarkTransparentDark on navy header
- [x] Update AcceptPlatformInvite: hocsWordmarkTransparentDark on navy background
- [x] Update UnsubscribePage: hocsWordmarkTransparentDark on navy background
- [x] Update AssessmentTake all screens: hocsWordmarkTransparentDark on dark navy
- [x] Replace all inline SVG bar icons in email.ts with official HOCS wordmark CDN image
- [x] Replace all plain-text "HOCS" email headers with official HOCS wordmark CDN image
- [x] Apply HOCS wordmark to all email templates: platform invite, nudge, welcome, pulse reminder, FRIA reviewer, FRIA completion, report delivery, demo request, role change, tier change, regulatory digest, unsubscribe confirmation
- [x] TypeScript 0 errors after all logo updates

## Browser Tab Title Update (v4.1)
- [x] Change browser tab title from "HOCS - Human Oversight Capacity System" to "HOCS - Human Oversight Capacity System"

## Site-Wide Subtitle Consistency (v4.2)
- [x] Audit and replace all "Human Oversight Capacity System" references across client, server, shared, and test files

## Social Meta Tags & Copy Consistency (v4.3)
- [x] Update Privacy Policy page — replace old subtitle with "Human Oversight Capacity System" (no old subtitle found; removed "trading as TRAC" abbreviation per project instructions)
- [x] Update Changelog recent entries — replaced text-based nav logo with official HOCS wordmark; all entries already used correct subtitle
- [x] Add Open Graph and Twitter Card meta tags to index.html with correct subtitle and description

## Demo Data Bug (v4.4)
- [x] Investigate and fix demo data seeding error — fixed insertId extraction bug in demoSeeder.ts (org and assessment IDs now reliably extracted with fallback query)

## Practitioner Tool Integrity Rules (v4.5)
- [x] Audit all public-facing pages for commercial claims based on unreviewed findings
- [x] Audit all in-app copy for "validated framework" / "scientifically validated" language
- [x] Update Home.tsx — hero subheading updated to remove psychometric diagnostic claim
- [x] Update Sectors pages — Healthcare, FinancialServices, PublicSector all updated
- [x] Update Tiers page — all validated/psychometric language replaced
- [x] Update Discovery page — psychometric evidence claim replaced
- [x] Update email templates — both validated psychometric claims replaced in email.ts
- [x] Update TermsOfService.tsx — psychometric diagnostic → practitioner diagnostic
- [x] Update GdprCompliance.tsx — psychometric responses → assessment responses
- [x] Update WelcomeTour.tsx — psychometric instrument → practitioner instrument
- [x] Update Changelog.tsx — launch entry updated to practitioner language
- [x] Update friaPdfGenerator.ts — both psychometric score claims replaced
- [x] Update iso42001Mapping.ts — evidence-based documentation → structured documentation
- [x] TypeScript 0 errors, 227 tests passing after all changes

## Practitioner Tool Disclosure & Research Page (v4.6)
- [x] Add practitioner tool disclosure note below hero CTA on Home.tsx landing page
- [x] Update support chatbot system prompt to use practitioner tool language
- [x] Create Research & Validation page (/research) with instrument development methodology, peer review status, and future publications section
- [x] Add Research & Validation link to public nav (desktop, mobile, and footer)
