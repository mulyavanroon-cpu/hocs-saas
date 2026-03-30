import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerSamlRoutes } from "../saml";
import { registerScimRoutes } from "../scim";
import { syncRegulatoryFromNotion } from "../notionSync";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { markExpiredInvitations, writeAuditLog, createPulseSurvey, getAutoSchedulePulses, getActiveScheduledReports, markScheduledReportRun, getDuePulseSchedules, updatePulseScheduleNextRun, getOrgMembersWithPulseRemindersEnabled, getOrgMembersWithRegulatoryAlertsEnabled, getRecentRegulatoryUpdates, getPendingInvitesNeedingNudge, markInviteNudgeSent, generateUnsubscribeToken, logDigestSend } from "../db";
import { sendPulseReminderEmail, sendRegulatoryDigestEmail, sendInviteNudgeEmail } from "../email";
import { generateBoardReportPdf, generateEvidencePackPdf } from "../pdfGenerator";
import { generateFriaPdf } from "../friaPdfGenerator";
import { generateExecutiveSummaryPdf, generateEuAiActCompliancePdf, generateFullAnalysisPdf } from "../advancedPdfGenerators";
import { getFriaAssessmentById } from "../db";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  registerSamlRoutes(app);
  registerScimRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  // ── PDF download endpoints ─────────────────────────────────────────────────

  // Board Report PDF
  app.get("/api/pdf/board-report", async (req: any, res: any) => {
    try {
      const ctx = await createContext({ req, res, info: {} as any });
      if (!ctx.user) { res.status(401).json({ error: "Unauthorised" }); return; }
      const assessmentId = parseInt(String(req.query.assessmentId));
      const orgId = parseInt(String(req.query.orgId));
      if (!assessmentId || !orgId) { res.status(400).json({ error: "assessmentId and orgId required" }); return; }
      const caller = appRouter.createCaller(ctx);
      const data = await (caller as any).boardReport.generate({ assessmentId, orgId });
      const pdfBuffer = await generateBoardReportPdf(data);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="HOCS-Board-Report-${orgId}-${assessmentId}.pdf"`);
      res.send(pdfBuffer);
    } catch (err: any) {
      console.error("[pdf/board-report] error:", err);
      res.status(500).json({ error: err.message ?? "PDF generation failed" });
    }
  });

  // Evidence Pack PDF
  app.get("/api/pdf/evidence-pack", async (req: any, res: any) => {
    try {
      const ctx = await createContext({ req, res, info: {} as any });
      if (!ctx.user) { res.status(401).json({ error: "Unauthorised" }); return; }
      const assessmentId = parseInt(String(req.query.assessmentId));
      const orgId = parseInt(String(req.query.orgId));
      if (!assessmentId || !orgId) { res.status(400).json({ error: "assessmentId and orgId required" }); return; }
      const caller = appRouter.createCaller(ctx);
      const data = await (caller as any).evidencePack.generate({ assessmentId, orgId });
      const pdfBuffer = await generateEvidencePackPdf(data);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="HOCS-Evidence-Pack-${orgId}-${assessmentId}.pdf"`);
      res.send(pdfBuffer);
    } catch (err: any) {
      console.error("[pdf/evidence-pack] error:", err);
      res.status(500).json({ error: err.message ?? "PDF generation failed" });
    }
  });
  // FRIA PDF
  app.get("/api/pdf/fria", async (req: any, res: any) => {
    try {
      const ctx = await createContext({ req, res, info: {} as any });
      if (!ctx.user) { res.status(401).json({ error: "Unauthorised" }); return; }
      const friaId = parseInt(String(req.query.friaId));
      if (!friaId) { res.status(400).json({ error: "friaId required" }); return; }
      const fria = await getFriaAssessmentById(friaId);
      if (!fria) { res.status(404).json({ error: "FRIA not found" }); return; }
      // Verify user has access to this org
      const caller = appRouter.createCaller(ctx);
      await (caller as any).fria.get({ id: friaId }); // throws if no access
      const pdfBuffer = await generateFriaPdf(fria);
      const safeName = fria.systemName.replace(/[^a-zA-Z0-9-_]/g, "-").slice(0, 60);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="HOCS-FRIA-${safeName}.pdf"`);
      res.send(pdfBuffer);
    } catch (err: any) {
      console.error("[pdf/fria] error:", err);
      res.status(500).json({ error: err.message ?? "PDF generation failed" });
    }
  });

  // Executive Summary PDF
  app.get("/api/pdf/executive-summary", async (req: any, res: any) => {
    try {
      const ctx = await createContext({ req, res, info: {} as any });
      if (!ctx.user) { res.status(401).json({ error: "Unauthorised" }); return; }
      const assessmentId = parseInt(String(req.query.assessmentId));
      const orgId = parseInt(String(req.query.orgId));
      if (!assessmentId || !orgId) { res.status(400).json({ error: "assessmentId and orgId required" }); return; }
      const caller = appRouter.createCaller(ctx);
      const [result, dimScores, patterns, actionPlans, narrative] = await Promise.all([
        (caller as any).insights.getResult({ assessmentId, orgId }).catch(() => null),
        (caller as any).insights.getDimensionSummary({ assessmentId, orgId }).catch(() => []),
        (caller as any).insights.getRiskPatterns({ assessmentId, orgId }).catch(() => null),
        (caller as any).org.getActionPlans({ orgId }).catch(() => []),
        (caller as any).insights.getNarrativeInsight({ assessmentId, orgId }).catch(() => null),
      ]);
      const org = await (caller as any).org.get({ orgId }).catch(() => ({ name: "Your Organisation" }));
      const assessment = await (caller as any).org.getAssessment({ assessmentId }).catch(() => null);
      const data = { org, assessment, result, dimensionSummary: dimScores, riskPatterns: patterns, actionPlans, narrativeInsight: narrative, overallScore: result?.overallScore, maturityLevel: result?.maturityLevel, generatedAt: new Date().toISOString() };
      const pdfBuffer = await generateExecutiveSummaryPdf(data);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="HOCS-Executive-Summary-${orgId}-${assessmentId}.pdf"`);
      res.send(pdfBuffer);
    } catch (err: any) {
      console.error("[pdf/executive-summary] error:", err);
      res.status(500).json({ error: err.message ?? "PDF generation failed" });
    }
  });

  // EU AI Act Compliance PDF
  app.get("/api/pdf/eu-ai-act-compliance", async (req: any, res: any) => {
    try {
      const ctx = await createContext({ req, res, info: {} as any });
      if (!ctx.user) { res.status(401).json({ error: "Unauthorised" }); return; }
      const assessmentId = parseInt(String(req.query.assessmentId));
      const orgId = parseInt(String(req.query.orgId));
      if (!assessmentId || !orgId) { res.status(400).json({ error: "assessmentId and orgId required" }); return; }
      const caller = appRouter.createCaller(ctx);
      const [result, dimScores, patterns, actionPlans, narrative, regulatory] = await Promise.all([
        (caller as any).insights.getResult({ assessmentId, orgId }).catch(() => null),
        (caller as any).insights.getDimensionSummary({ assessmentId, orgId }).catch(() => []),
        (caller as any).insights.getRiskPatterns({ assessmentId, orgId }).catch(() => null),
        (caller as any).org.getActionPlans({ orgId }).catch(() => []),
        (caller as any).insights.getNarrativeInsight({ assessmentId, orgId }).catch(() => null),
        (caller as any).regulatory.getArticleReadiness({ assessmentId, orgId }).catch(() => ({ articles: [] })),
      ]);
      const org = await (caller as any).org.get({ orgId }).catch(() => ({ name: "Your Organisation" }));
      const assessment = await (caller as any).org.getAssessment({ assessmentId }).catch(() => null);
      const data = { org, assessment, result, dimensionSummary: dimScores, riskPatterns: patterns, actionPlans, narrativeInsight: narrative, articleReadiness: regulatory?.articles ?? [], overallScore: result?.overallScore, maturityLevel: result?.maturityLevel, generatedAt: new Date().toISOString() };
      const pdfBuffer = await generateEuAiActCompliancePdf(data);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="HOCS-EU-AI-Act-Compliance-${orgId}-${assessmentId}.pdf"`);
      res.send(pdfBuffer);
    } catch (err: any) {
      console.error("[pdf/eu-ai-act-compliance] error:", err);
      res.status(500).json({ error: err.message ?? "PDF generation failed" });
    }
  });

  // Full Analysis PDF
  app.get("/api/pdf/full-analysis", async (req: any, res: any) => {
    try {
      const ctx = await createContext({ req, res, info: {} as any });
      if (!ctx.user) { res.status(401).json({ error: "Unauthorised" }); return; }
      const assessmentId = parseInt(String(req.query.assessmentId));
      const orgId = parseInt(String(req.query.orgId));
      if (!assessmentId || !orgId) { res.status(400).json({ error: "assessmentId and orgId required" }); return; }
      const caller = appRouter.createCaller(ctx);
      const [result, dimScores, patterns, actionPlans, narrative, regulatory, history] = await Promise.all([
        (caller as any).insights.getResult({ assessmentId, orgId }).catch(() => null),
        (caller as any).insights.getDimensionSummary({ assessmentId, orgId }).catch(() => []),
        (caller as any).insights.getRiskPatterns({ assessmentId, orgId }).catch(() => null),
        (caller as any).org.getActionPlans({ orgId }).catch(() => []),
        (caller as any).insights.getNarrativeInsight({ assessmentId, orgId }).catch(() => null),
        (caller as any).regulatory.getArticleReadiness({ assessmentId, orgId }).catch(() => ({ articles: [] })),
        (caller as any).insights.getTrend({ orgId }).catch(() => []),
      ]);
      const org = await (caller as any).org.get({ orgId }).catch(() => ({ name: "Your Organisation" }));
      const assessment = await (caller as any).org.getAssessment({ assessmentId }).catch(() => null);
      const data = { org, assessment, result, dimensionSummary: dimScores, riskPatterns: patterns, actionPlans, narrativeInsight: narrative, articleReadiness: regulatory?.articles ?? [], trendPoints: history, overallScore: result?.overallScore, maturityLevel: result?.maturityLevel, generatedAt: new Date().toISOString() };
      const pdfBuffer = await generateFullAnalysisPdf(data);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="HOCS-Full-Analysis-${orgId}-${assessmentId}.pdf"`);
      res.send(pdfBuffer);
    } catch (err: any) {
      console.error("[pdf/full-analysis] error:", err);
      res.status(500).json({ error: err.message ?? "PDF generation failed" });
    }
  });

  // ── SAML 2.0 SP Metadata XML endpoint ──────────────────────────────────────
  // Returns a standards-compliant SAML 2.0 Service Provider metadata document.
  // IdP administrators can download this and upload it directly to their IdP
  // (Azure AD, Okta, OneLogin, Google Workspace) to configure the HOCS SP.
  app.get("/api/saml/metadata", (_req: any, res: any) => {
    const baseUrl = "https://hocs.theraicenter.org";
    const entityId = `${baseUrl}/saml/metadata`;
    const acsUrl = `${baseUrl}/api/saml/acs`;
    const sloUrl = `${baseUrl}/api/saml/slo`;
    const validUntil = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      `<md:EntityDescriptor`,
      `  xmlns:md="urn:oasis:names:tc:SAML:2.0:metadata"`,
      `  entityID="${entityId}"`,
      `  validUntil="${validUntil}">`,
      `  <md:SPSSODescriptor`,
      `    AuthnRequestsSigned="false"`,
      `    WantAssertionsSigned="true"`,
      `    protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol">`,
      `    <md:NameIDFormat>urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress</md:NameIDFormat>`,
      `    <md:AssertionConsumerService`,
      `      Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST"`,
      `      Location="${acsUrl}"`,
      `      index="1"`,
      `      isDefault="true" />`,
      `    <md:SingleLogoutService`,
      `      Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect"`,
      `      Location="${sloUrl}" />`,
      `  </md:SPSSODescriptor>`,
      `  <md:Organization>`,
      `    <md:OrganizationName xml:lang="en">The Responsible AI Center</md:OrganizationName>`,
      `    <md:OrganizationDisplayName xml:lang="en">HOCS \u2014 Human Oversight Capacity System</md:OrganizationDisplayName>`,
      `    <md:OrganizationURL xml:lang="en">${baseUrl}</md:OrganizationURL>`,
      `  </md:Organization>`,
      `  <md:ContactPerson contactType="technical">`,
      `    <md:EmailAddress>info@theraicenter.org</md:EmailAddress>`,
      `  </md:ContactPerson>`,
      `</md:EntityDescriptor>`,
    ].join("\n");
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="hocs-saml-metadata.xml"');
    res.send(xml);
  });

  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);

// ─── Nightly cron: mark expired invitations ───────────────────────────────────
function scheduleNightlyExpiry() {
  const runExpiry = async () => {
    try {
      const expired = await markExpiredInvitations();
      for (const inv of expired) {
        await writeAuditLog({
          orgId: inv.orgId,
          actorId: 0,
          actorName: "System",
          action: "invitation_expired",
          detail: `Invitation to ${inv.email} expired without being accepted.`,
          metadata: { email: inv.email },
        }).catch(() => {});
      }
      if (expired.length > 0) {
        console.log(`[cron] Marked ${expired.length} invitation(s) as expired.`);
      }
    } catch (err) {
      console.error("[cron] expireInvitations error:", err);
    }
  };

  // Calculate ms until next midnight UTC
  const msUntilMidnight = () => {
    const now = new Date();
    const midnight = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
    return midnight.getTime() - now.getTime();
  };

  // Run once at next midnight, then every 24 h
  setTimeout(() => {
    runExpiry();
    setInterval(runExpiry, 24 * 60 * 60 * 1000);
  }, msUntilMidnight());

  console.log(`[cron] Invitation expiry job scheduled (next run in ${Math.round(msUntilMidnight() / 60000)} min).`);
}

scheduleNightlyExpiry();

// ─── Daily cron: auto-schedule next pulse surveys ─────────────────────────────
function schedulePulseAutoScheduler() {
  const runPulseScheduler = async () => {
    try {
      const pulses = await getAutoSchedulePulses();
      let scheduled = 0;
      for (const pulse of pulses) {
        if (!pulse.cadence || !pulse.orgId) continue;
        const cadenceDays: Record<string, number> = {
          monthly: 30,
          quarterly: 91,
          biannual: 182,
        };
        const days = cadenceDays[pulse.cadence] ?? 91;
        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + days);
        await createPulseSurvey({
          orgId: pulse.orgId,
          parentAssessmentId: pulse.parentAssessmentId ?? undefined,
          cadence: pulse.cadence,
          scheduledDate: nextDate,
        });
        await writeAuditLog({
          orgId: pulse.orgId,
          actorId: 0,
          actorName: "System",
          action: "pulse_scheduled",
          detail: `Auto-scheduled next ${pulse.cadence} pulse for ${nextDate.toISOString().slice(0, 10)}.`,
          metadata: { cadence: pulse.cadence, parentPulseId: pulse.id },
        }).catch(() => {});
        scheduled++;
      }
      if (scheduled > 0) {
        console.log(`[cron] Auto-scheduled ${scheduled} pulse survey(s).`);
      }
    } catch (err) {
      console.error("[cron] pulseAutoScheduler error:", err);
    }
  };
  const msUntil6am = () => {
    const now = new Date();
    const next6am = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 6));
    if (next6am.getTime() <= now.getTime()) next6am.setUTCDate(next6am.getUTCDate() + 1);
    return next6am.getTime() - now.getTime();
  };
  setTimeout(() => {
    runPulseScheduler();
    setInterval(runPulseScheduler, 24 * 60 * 60 * 1000);
  }, msUntil6am());
  console.log(`[cron] Pulse auto-scheduler scheduled (next run in ${Math.round(msUntil6am() / 60000)} min).`);
}
schedulePulseAutoScheduler();

// ─── Hourly cron: scheduled report delivery ───────────────────────────────────
function scheduleReportDelivery() {
  const runReportDelivery = async () => {
    try {
      const reports = await getActiveScheduledReports();
      const now = Date.now();
      let sent = 0;
      for (const report of reports) {
        const nextRun = report.nextRunAt ? new Date(report.nextRunAt).getTime() : 0;
        if (nextRun > now) continue; // not due yet
        // Generate and send the report email
        const { Resend } = await import("resend");
        const resend = new Resend(process.env.RESEND_API_KEY);
        const recipientList = Array.isArray(report.recipients)
          ? report.recipients
          : (typeof report.recipients === "string" ? JSON.parse(report.recipients as string) : []);
        if (recipientList.length > 0) {
          await resend.emails.send({
            from: "HOCS Platform <noreply@theraicenter.org>",
            to: recipientList,
            subject: `[HOCS] Scheduled Report: ${report.reportType} — ${new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}`,
            html: `<p>Your scheduled <strong>${report.reportType}</strong> report is ready.</p><p>Log in to your HOCS dashboard to download the latest report.</p><p style="color:#666;font-size:12px;">This is an automated delivery from the HOCS platform. To manage your scheduled reports, visit Settings → Advanced Reporting.</p>`,
          }).catch((err: unknown) => console.error("[cron] Report email send failed:", err));
        }
        await markScheduledReportRun(report.id);
        sent++;
      }
      if (sent > 0) console.log(`[cron] Sent ${sent} scheduled report(s).`);
    } catch (err) {
      console.error("[cron] scheduleReportDelivery error:", err);
    }
  };
  // Run every hour
  setInterval(runReportDelivery, 60 * 60 * 1000);
  // Also run once after 5 minutes on startup to catch any overdue reports
  setTimeout(runReportDelivery, 5 * 60 * 1000);
  console.log("[cron] Scheduled report delivery job started (runs hourly).");
}
scheduleReportDelivery();

// ─── Daily cron: pulse schedule reminders ────────────────────────────────────
function schedulePulseReminders() {
  const runPulseReminders = async () => {
    try {
      const dueSchedules = await getDuePulseSchedules();
      let sent = 0;
      for (const schedule of dueSchedules) {
        if (!schedule.orgId) continue;
        const allRecipients: string[] = Array.isArray(schedule.recipientEmails)
          ? schedule.recipientEmails
          : (typeof schedule.recipientEmails === "string" ? JSON.parse(schedule.recipientEmails as string) : []);
        if (allRecipients.length === 0) continue;
        // Filter to only members who have pulse reminders enabled in their notification preferences
        const enabledEmails = new Set(await getOrgMembersWithPulseRemindersEnabled(schedule.orgId));
        const recipients = allRecipients.filter((e: string) => enabledEmails.size === 0 || enabledEmails.has(e));
        if (recipients.length === 0) continue;
        const daysUntilDue = schedule.nextRunAt
          ? Math.max(0, Math.round((new Date(schedule.nextRunAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
          : 0;
        for (const email of recipients) {
          await sendPulseReminderEmail({
            toEmail: email,
            orgName: schedule.orgName ?? "Your Organisation",
            cadence: schedule.cadence,
            daysUntilDue,
            dashboardUrl: `https://hocs.theraicenter.org/dashboard/${schedule.orgId}/pulse-surveys`,
          }).catch((err: unknown) => console.error("[cron] Pulse reminder email failed:", err));
        }
        await updatePulseScheduleNextRun(schedule.id);
        sent++;
      }
      if (sent > 0) console.log(`[cron] Sent ${sent} pulse reminder(s).`);
    } catch (err) {
      console.error("[cron] pulseReminders error:", err);
    }
  };
  const msUntil8am = () => {
    const now = new Date();
    const next8am = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 8));
    if (next8am.getTime() <= now.getTime()) next8am.setUTCDate(next8am.getUTCDate() + 1);
    return next8am.getTime() - now.getTime();
  };
  setTimeout(() => {
    runPulseReminders();
    setInterval(runPulseReminders, 24 * 60 * 60 * 1000);
  }, msUntil8am());
  console.log(`[cron] Pulse reminder job scheduled (next run in ${Math.round(msUntil8am() / 60000)} min).`);
}
schedulePulseReminders();

// ─── Daily cron: Notion regulatory intelligence sync ─────────────────────────
function scheduleNotionSync() {
  if (!process.env.NOTION_API_KEY || !process.env.NOTION_REGULATORY_DB_ID) {
    console.log("[cron] Notion sync skipped — NOTION_API_KEY or NOTION_REGULATORY_DB_ID not configured.");
    return;
  }
  const runNotionSync = async () => {
    try {
      const result = await syncRegulatoryFromNotion();
      if (result.synced > 0 || result.errors.length > 0) {
        console.log(
          `[cron] Notion sync: ${result.synced} synced, ${result.skipped} skipped, ${result.errors.length} errors.`
        );
      }
    } catch (err) {
      console.error("[cron] Notion sync error:", err);
    }
  };
  // Run once at 7am UTC daily
  const msUntil7am = () => {
    const now = new Date();
    const next7am = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 7));
    if (next7am.getTime() <= now.getTime()) next7am.setUTCDate(next7am.getUTCDate() + 1);
    return next7am.getTime() - now.getTime();
  };
  setTimeout(() => {
    runNotionSync();
    setInterval(runNotionSync, 24 * 60 * 60 * 1000);
  }, msUntil7am());
  console.log(`[cron] Notion sync job scheduled (next run in ${Math.round(msUntil7am() / 60000)} min).`);
}
scheduleNotionSync();

// ─── Nightly cron: mark expired platform invites ───────────────────────────────────
function schedulePlatformInviteExpiry() {
  const runExpiry = async () => {
    try {
      const { getDb } = await import("../db");
      const db = await getDb();
      if (!db) return;
      const { sql } = await import("drizzle-orm");
      await db.execute(
        sql`UPDATE platform_invites SET status = 'expired' WHERE status = 'pending' AND expires_at < NOW()`
      );
      console.log("[cron] Platform invite expiry job ran.");
    } catch (err) {
      console.error("[cron] platformInviteExpiry error:", err);
    }
  };
  const msUntilMidnight = () => {
    const now = new Date();
    const midnight = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
    return midnight.getTime() - now.getTime();
  };
  setTimeout(() => {
    runExpiry();
    setInterval(runExpiry, 24 * 60 * 60 * 1000);
  }, msUntilMidnight());
  console.log(`[cron] Platform invite expiry job scheduled (next run in ${Math.round(msUntilMidnight() / 60000)} min).`);
}
schedulePlatformInviteExpiry();

// ─── Weekly cron: regulatory intelligence digest ─────────────────────────────
function scheduleWeeklyRegulatoryDigest() {
  const runDigest = async () => {
    try {
      const updates = await getRecentRegulatoryUpdates(7);
      if (updates.length === 0) {
        console.log("[cron] Regulatory digest: no updates this week — skipping.");
        return;
      }

      // Get all organisations and their members who have regulatory alerts enabled
      const { getDb } = await import("../db");
      const db = await getDb();
      if (!db) return;

      const { organizations, orgMembers, users } = await import("../../drizzle/schema");
      const { eq } = await import("drizzle-orm");

      const orgs = await db.select({ id: organizations.id, name: organizations.name }).from(organizations);
      const weekLabel = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
      const weekLabelFull = `Week of ${weekLabel}`;

      let sent = 0;
      for (const org of orgs) {
        const enabledEmails = await getOrgMembersWithRegulatoryAlertsEnabled(org.id);
        if (enabledEmails.length === 0) continue;

        // Get display names for recipients
        const members = await db
          .select({ email: users.email, name: users.name })
          .from(orgMembers)
          .innerJoin(users, eq(orgMembers.userId, users.id))
          .where(eq(orgMembers.orgId, org.id));

        const nameMap = new Map(members.map((m) => [m.email ?? "", m.name]));

        // Get userId for each enabled email so we can generate an unsubscribe token
        const memberRows = await db
          .select({ email: users.email, userId: orgMembers.userId })
          .from(orgMembers)
          .innerJoin(users, eq(orgMembers.userId, users.id))
          .where(eq(orgMembers.orgId, org.id));
        const userIdMap = new Map(memberRows.map((m) => [m.email ?? "", m.userId]));

        for (const email of enabledEmails) {
          const toName = nameMap.get(email) ?? null;
          const userId = userIdMap.get(email);
          // Generate a per-recipient unsubscribe token
          let unsubscribeUrl: string | undefined;
          if (userId) {
            try {
              const token = await generateUnsubscribeToken(userId, org.id);
              unsubscribeUrl = `https://hocs.theraicenter.org/unsubscribe?token=${token}`;
            } catch {
              // Non-fatal — digest still sends without unsubscribe link
            }
          }
          await sendRegulatoryDigestEmail({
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
            unsubscribeUrl,
          }).catch((err: unknown) => console.error("[cron] Regulatory digest email failed:", err));
          sent++;
        }
      }

      if (sent > 0) {
        console.log(`[cron] Sent ${sent} regulatory digest email(s) covering ${updates.length} update(s).`);
        await logDigestSend({
          triggeredBy: "cron",
          triggeredByUserId: null,
          lookbackDays: 7,
          recipientCount: sent,
          updateCount: updates.length,
          sentAt: Date.now(),
        }).catch((err: unknown) => console.error("[cron] Failed to log digest send:", err));
      }
    } catch (err) {
      console.error("[cron] weeklyRegulatoryDigest error:", err);
    }
  };

  // Run every Monday at 08:00 UTC
  const msUntilNextMonday8am = () => {
    const now = new Date();
    const day = now.getUTCDay(); // 0=Sun, 1=Mon, ..., 6=Sat
    const daysUntilMonday = day === 1 ? 7 : (8 - day) % 7 || 7;
    const nextMonday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysUntilMonday, 8));
    return nextMonday.getTime() - now.getTime();
  };

  setTimeout(() => {
    runDigest();
    setInterval(runDigest, 7 * 24 * 60 * 60 * 1000);
  }, msUntilNextMonday8am());

  console.log(`[cron] Weekly regulatory digest scheduled (next run in ${Math.round(msUntilNextMonday8am() / 60000)} min — next Monday 08:00 UTC).`);
}
scheduleWeeklyRegulatoryDigest();

// ─── Daily cron: 7-day invite nudge ──────────────────────────────────────────
function scheduleInviteNudge() {
  const runNudge = async () => {
    try {
      const pendingInvites = await getPendingInvitesNeedingNudge();
      if (pendingInvites.length === 0) return;

      let sent = 0;
      for (const invite of pendingInvites) {
        // Rebuild the invite URL using the token — we use the production domain as the base
        const inviteUrl = `https://hocs.theraicenter.org/accept-invite?token=${invite.token}`;
        const nudgeResult = await sendInviteNudgeEmail({
          toEmail: invite.email,
          inviteUrl,
          inviterName: invite.invitedByName ?? "The HOCS Team",
          expiresAt: new Date(invite.expiresAt),
        }).catch((err: unknown) => { console.error("[cron] Invite nudge email failed:", err); return { success: false }; });
        if (nudgeResult.success) {
          await markInviteNudgeSent(invite.id).catch(() => {});
          sent++;
        }
      }

      if (sent > 0) console.log(`[cron] Sent ${sent} invite nudge email(s).`);
    } catch (err) {
      console.error("[cron] inviteNudge error:", err);
    }
  };

  // Run daily at 09:00 UTC
  const msUntil9am = () => {
    const now = new Date();
    const next9am = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 9));
    if (next9am.getTime() <= now.getTime()) next9am.setUTCDate(next9am.getUTCDate() + 1);
    return next9am.getTime() - now.getTime();
  };

  setTimeout(() => {
    runNudge();
    setInterval(runNudge, 24 * 60 * 60 * 1000);
  }, msUntil9am());

  console.log(`[cron] Invite nudge job scheduled (next run in ${Math.round(msUntil9am() / 60000)} min — daily at 09:00 UTC).`);
}
scheduleInviteNudge();
