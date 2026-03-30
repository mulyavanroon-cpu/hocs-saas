/**
 * What's New — HOCS Platform Changelog
 *
 * A lightweight, human-readable record of significant platform updates.
 * Helps returning users discover new capabilities without needing a guided tour.
 * Accessible from the landing page footer and the Community dashboard sidebar.
 */

import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { BRAND_COLORS, BRAND_ASSETS } from "@shared/brand";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Brain,
  FileText,
  Globe,
  MessageSquare,
  Shield,
  Sparkles,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";

// ── Changelog entries ─────────────────────────────────────────────────────────

type EntryTag =
  | "New Feature"
  | "Improvement"
  | "Compliance"
  | "Content"
  | "Advisory";

interface ChangelogEntry {
  date: string;
  version: string;
  title: string;
  summary: string;
  tag: EntryTag;
  icon: React.ReactNode;
  items: string[];
}

const TAG_STYLES: Record<EntryTag, { bg: string; text: string; border: string }> = {
  "New Feature": {
    bg: BRAND_COLORS.tealFull + "15",
    text: BRAND_COLORS.tealFull,
    border: BRAND_COLORS.tealFull + "40",
  },
  Improvement: {
    bg: "#3B82F615",
    text: "#2563EB",
    border: "#3B82F640",
  },
  Compliance: {
    bg: BRAND_COLORS.coral + "15",
    text: BRAND_COLORS.coral,
    border: BRAND_COLORS.coral + "40",
  },
  Content: {
    bg: "#8B5CF615",
    text: "#7C3AED",
    border: "#8B5CF640",
  },
  Advisory: {
    bg: "#F59E0B15",
    text: "#D97706",
    border: "#F59E0B40",
  },
};

// ── Unread tracking helpers ──────────────────────────────────────────────────
const CHANGELOG_SEEN_KEY = "hocs_changelog_seen_version";
export const CHANGELOG_ENTRIES_COUNT = 22; // total entries — update when adding new ones
export const LATEST_CHANGELOG_VERSION = "v5.76";

/** Returns the number of entries the user hasn't seen yet. */
export function getUnreadChangelogCount(): number {
  try {
    const seen = localStorage.getItem(CHANGELOG_SEEN_KEY);
    if (!seen) return CHANGELOG_ENTRIES_COUNT;
    const seenIdx = CHANGELOG_VERSIONS.indexOf(seen);
    if (seenIdx === -1) return CHANGELOG_ENTRIES_COUNT;
    return seenIdx; // entries before the seen version are unread
  } catch {
    return 0;
  }
}

/** Marks all changelog entries as read by storing the latest version. */
export function markChangelogRead(): void {
  try {
    localStorage.setItem(CHANGELOG_SEEN_KEY, LATEST_CHANGELOG_VERSION);
  } catch {
    // localStorage unavailable — silently ignore
  }
}

// Version list in display order (newest first) — used for unread count calculation
const CHANGELOG_VERSIONS = [
  "v5.76", "v5.75", "v5.74", "v5.73", "v5.72", "v5.70", "v5.69", "v5.68", "v5.67",
  "v5.44", "v5.43", "v5.42", "v5.41", "v5.40",
  "v5.35", "v5.30", "v5.25", "v5.20", "v5.10", "v5.00",
];

export const ENTRIES: ChangelogEntry[] = [
  {
    date: "March 2026",
    version: "v5.76",
    title: "Token Rotation, Digest Send History, and Unsubscribe Confirmation Email",
    summary:
      "Three refinements to the email automation layer: unsubscribe tokens are now automatically rotated whenever a member re-enables regulatory alerts, ensuring every digest email carries a fresh 30-day link; a send history log records every digest send (cron and manual) in the database and surfaces the last 20 entries in the Platform Admin Digest Preview tab; and a branded confirmation email is sent after a successful opt-out, with a one-click re-subscribe button to prevent accidental unsubscribes.",
    tag: "Improvement",
    icon: <Bell className="w-4 h-4" />,
    items: [
      "Unsubscribe token rotation — when a member re-enables regulatory alerts via Notification Preferences, a fresh 30-day token is generated automatically so the next digest email contains a valid unsubscribe link.",
      "Digest send history log — every digest send (scheduled or manual) is recorded in a new digest_sends table with timestamp, trigger type, lookback window, recipient count, and update count.",
      "Send History table added to the Digest Preview tab in Platform Admin — shows the last 20 sends with Scheduled/Manual badges, auto-refreshes after each manual send.",
      "Unsubscribe confirmation email — members receive a branded confirmation email after opting out, with a one-click \u2018Re-enable regulatory digest\u2019 button linking to their notification preferences.",
      "getOrgMemberByUnsubscribeToken now joins the users table to return email and display name for confirmation email personalisation.",
    ],
  },
  {
    date: "March 2026",
    version: "v5.75",
    title: "Digest Preview, Nudge Deduplication, and One-Click Unsubscribe",
    summary:
      "Three quality-of-life improvements to the email automation layer: a live digest preview tab in Platform Admin renders the full HTML email in a sandboxed iframe before any send; the 7-day invite nudge is now idempotent — each invite is stamped after a successful nudge and will never receive a duplicate; and every weekly digest now includes a per-recipient one-click unsubscribe link backed by a 30-day expiring token.",
    tag: "Improvement",
    icon: <Bell className="w-4 h-4" />,
    items: [
      "Digest Preview tab added to Platform Admin — renders the full HTML email template with real feed data in a sandboxed iframe. No email is sent during preview.",
      "Configurable lookback window (1–90 days) on both the preview and the manual send trigger.",
      "\u2018Send this digest\u2019 shortcut button appears directly in the preview panel after a successful render, eliminating the need to switch tabs.",
      "Invite nudge deduplication — nudgeSentAt timestamp added to platform_invites; the daily cron skips any invite that has already been nudged.",
      "One-click unsubscribe — each digest email footer now contains a per-recipient token link. Clicking it immediately opts the member out of regulatory alerts without requiring a login.",
      "Unsubscribe tokens expire after 30 days; expired links show a clear message with a direct link to profile settings.",
    ],
  },
  {
    date: "March 2026",
    version: "v5.74",
    title: "Weekly Regulatory Digest, Invite Nudge, and Notification Delivery",
    summary:
      "Three automation improvements ship in this release: a weekly regulatory intelligence digest email sent every Monday to members who have opted in to regulatory alerts; an automated 7-day follow-up nudge to pending platform invitees who have not yet accepted; and a manual digest trigger in the Platform Admin panel for out-of-cycle sends.",
    tag: "New Feature",
    icon: <Bell className="w-4 h-4" />,
    items: [
      "Weekly regulatory digest email — sent every Monday at 08:00 UTC to all opted-in members, summarising new EU AI Act and governance updates from the past 7 days.",
      "Digest respects the regulatory alerts notification preference — members who have opted out are automatically excluded.",
      "7-day invite nudge — pending platform invitees who have not accepted within 7 days receive a branded reminder email with their original invite link.",
      "Platform Admin panel gains a manual \u2018Send Regulatory Digest\u2019 trigger for testing and out-of-cycle sends.",
      "All cron jobs log to the server console for observability.",
    ],
  },
  {
    date: "March 2026",
    version: "v5.73",
    title: "Notification Preferences Wired to Email Dispatch",
    summary:
      "Pulse survey reminder emails now respect each member's notification preferences. Members who have opted out of pulse reminders will no longer receive the scheduled reminder emails. A helper layer has also been added for future regulatory digest emails, ready to be wired when that feature ships.",
    tag: "Improvement",
    icon: <Bell className="w-4 h-4" />,
    items: [
      "Pulse reminder cron now filters recipients by their individual notification preferences before sending.",
      "Members with pulse reminders disabled are silently excluded — no bounce, no error.",
      "Default behaviour preserved: members with no preferences set continue to receive all emails.",
      "Regulatory alerts filter helper added to the data layer, ready for the upcoming regulatory digest email.",
    ],
  },
  {
    date: "March 2026",
    version: "v5.72",
    title: "User Profile, Notification Preferences, and What's New Badge",
    summary:
      "Users can now manage their personal account from a dedicated profile page — updating their display name, reviewing account details, and controlling which email notifications they receive. A live unread badge on the What's New sidebar item ensures new releases are never missed.",
    tag: "Improvement",
    icon: <Bell className="w-4 h-4" />,
    items: [
      "User Profile page added — accessible from the user dropdown in the sidebar (My profile).",
      "Display name editing with live sidebar update on save.",
      "Notification preferences card — toggle pulse survey reminders and regulatory update alerts per organisation.",
      "Last signed-in timestamp shown on the account details card.",
      "What's New sidebar item now shows a numeric unread badge; clears automatically on visit.",
    ],
  },
  {
    date: "March 2026",
    version: "v5.70",
    title: "Welcome Tour for Invited Users and Seamless Invite Acceptance",
    summary:
      "Users who join the platform via an invitation now receive a 6-step guided welcome tour on their first dashboard visit, introducing the key features of the platform. The invite acceptance flow has been made seamless — after signing in via OAuth, users are automatically returned to the invite page and their invitation is accepted without any extra steps.",
    tag: "New Feature",
    icon: <Sparkles className="w-4 h-4" />,
    items: [
      "6-step Welcome Tour added — covers Dashboard, Assessment, Action Plans, Reports, and Support.",
      "Tour fires automatically on first dashboard visit after accepting an invitation.",
      "Replay Tour option added to the user dropdown menu for revisiting the tour at any time.",
      "OAuth return flow updated — invite token is preserved across sign-in so acceptance is automatic.",
    ],
  },
  {
    date: "March 2026",
    version: "v5.69",
    title: "Accept-Invite Page, Admin Assignment, and Platform Admin Reorganisation",
    summary:
      "Platform administrators can now promote or demote any registered user to admin role directly from the Platform Admin panel. The invite acceptance flow has a dedicated landing page, and the Platform Admin menu has been reorganised into four logical groups for easier navigation.",
    tag: "Improvement",
    icon: <Shield className="w-4 h-4" />,
    items: [
      "Users & Admins tab added to Platform Admin — promote or demote users to admin role with a confirmation dialog.",
      "Accept-invite landing page added at /accept-invite — validates the token and presents a branded welcome screen.",
      "Platform Admin menu reorganised into four groups: Client Management, Users & Access, Engagement, and Platform Config.",
      "Nightly cron job added to automatically mark expired platform invitations.",
    ],
  },
  {
    date: "March 2026",
    version: "v5.68",
    title: "Bulk User Invitations from Platform Admin",
    summary:
      "Platform administrators can now invite users to the platform in bulk directly from the Platform Admin panel — by pasting a list of email addresses or uploading a CSV file. Each invitee receives a branded onboarding email with a personalised welcome message.",
    tag: "New Feature",
    icon: <UserPlus className="w-4 h-4" />,
    items: [
      "Invites tab added to Platform Admin with paste-in and CSV/TXT file upload support.",
      "Optional personal note field — included in the onboarding email sent to each invitee.",
      "Invite history table shows status (pending / accepted / expired) with resend and delete actions.",
      "Duplicate email addresses are automatically skipped to prevent double-sending.",
    ],
  },
  {
    date: "March 2026",
    version: "v5.67",
    title: "Platform Admin Access via Admin Role",
    summary:
      "The Platform Admin panel is now accessible to any user with the admin role, not just the Manus OAuth owner account. This means platform administrators who sign in with email and password can access all admin features without requiring a separate OAuth account.",
    tag: "Improvement",
    icon: <Shield className="w-4 h-4" />,
    items: [
      "Platform Admin panel visibility switched from owner-ID check to admin role check.",
      "All Platform Admin tRPC procedures updated to use role-based access control.",
      "Email/password admin accounts now have full access to Organisations, Support, Demo Data, Email Setup, and Subscribers tabs.",
    ],
  },
  {
    date: "March 2026",
    version: "v5.44",
    title: "Advisory Services Catalogue — Risk Pattern History",
    summary:
      "The Advisory Services Catalogue now includes a longitudinal risk pattern history view, showing which governance risk patterns have been detected across all of your organisation's assessments over time — and which advisory services each pattern indicates.",
    tag: "Advisory",
    icon: <Zap className="w-4 h-4" />,
    items: [
      "Risk Pattern History section added to the Advisory Catalogue page, grouped by assessment.",
      "Each detected pattern shows severity, affected respondent count, and the specific advisory services it triggers.",
      "Owner notifications are now sent immediately when an advisory enquiry is submitted through the platform.",
    ],
  },
  {
    date: "March 2026",
    version: "v5.43",
    title: "Advisory Intelligence — Contextual Callouts and Dashboard Widget",
    summary:
      "HOCS now surfaces advisory recommendations directly where they're most relevant: on the Assessment Results page when a risk pattern is detected, and as a persistent widget on the main Dashboard.",
    tag: "New Feature",
    icon: <Brain className="w-4 h-4" />,
    items: [
      "Contextual Advisory Callout added to Assessment Results — appears automatically when a risk pattern is detected, showing the most relevant advisory service(s) and the specific trigger rationale.",
      "Recommended Advisory Services widget added to the Dashboard — shows which services are currently indicated based on your latest assessment scores.",
      "Both callouts link directly to the Advisory Catalogue and open the enquiry modal.",
    ],
  },
  {
    date: "March 2026",
    version: "v5.42",
    title: "Advisory Services Catalogue, Community Forum, and Learning Pathway Content",
    summary:
      "Three significant additions: a full Advisory Services Catalogue mapping every service to the HOCS risk patterns that trigger it; a seeded Community Forum with starter discussion threads; and fully developed content for the first Learning Pathway.",
    tag: "New Feature",
    icon: <Users className="w-4 h-4" />,
    items: [
      "Advisory Services Catalogue launched at /advisory — six services across four value stages (Identification, Quantification, Realisation, Sustainment), each with trigger conditions, deliverables, and duration.",
      "Community Forum seeded with five starter discussion threads covering Article 4 documentation, automation bias, ISO 42001 preparation, board reporting, and pulse survey cadence.",
      "Learning Pathway module renderer rebuilt to display full structured content blocks, including amber-accented reflection prompts.",
      "\"EU AI Act Readiness for Governance Professionals\" pathway now has complete module content across all five modules.",
    ],
  },
  {
    date: "March 2026",
    version: "v5.41",
    title: "EU AI Act Article 50 Badge and ISO 42001 Copy Corrections",
    summary:
      "The landing page now accurately reflects HOCS's compliance positioning. ISO 42001 copy has been corrected throughout to remove any suggestion of a certification pathway — HOCS supports gap analysis and evidence generation, not certification itself.",
    tag: "Compliance",
    icon: <Shield className="w-4 h-4" />,
    items: [
      "\"EU AI Act Art. 50 Compliant\" trust badge added to the hero section alongside existing Article 4, ISO 42001, and GDPR badges.",
      "ISO 42001 feature card, FAQ, and How It Works step updated to accurately describe HOCS's role: generating gap analysis evidence for Clauses 6.2, 7.3, and 8.4.",
      "Hero subheading rewritten to be specific about HOCS's scope: psychometric readiness measurement for AI governance, not generic AI literacy training.",
      "First Learning Pathway seeded: \"EU AI Act Readiness for Governance Professionals\" (5 modules, ≈120 minutes).",
    ],
  },
  {
    date: "February 2026",
    version: "v5.40",
    title: "Community Hub — Learning Pathways and Best Practice Library",
    summary:
      "The Community section of the platform now includes structured Learning Pathways and a curated Best Practice Library — giving governance professionals a structured route from HOCS scores to practical capability development.",
    tag: "Content",
    icon: <BookOpen className="w-4 h-4" />,
    items: [
      "Learning Pathways feature launched — structured multi-module courses aligned to HOCS dimensions and regulatory obligations.",
      "Best Practice Library added — curated resources covering EU AI Act compliance, ISO 42001 preparation, and AI governance frameworks.",
      "Community Forum launched — peer discussion space for AI governance practitioners.",
      "Progress tracking added for Learning Pathway modules.",
    ],
  },
  {
    date: "February 2026",
    version: "v5.35",
    title: "AI Transparency Statement — EU AI Act Article 50",
    summary:
      "HOCS now includes a built-in AI Transparency Statement to support EU AI Act Article 50 obligations. Any organisation deploying AI systems within scope of the Act is required to disclose that use to affected individuals — this feature supports that obligation across all platform tiers.",
    tag: "Compliance",
    icon: <FileText className="w-4 h-4" />,
    items: [
      "AI Transparency Statement page launched at /ai-transparency.",
      "Automated generation of Article 50-compliant disclosure documentation.",
      "Downloadable PDF output suitable for sharing with employees, customers, or regulators.",
      "Mapped to the organisation's active AI systems and HOCS risk profile.",
    ],
  },
  {
    date: "January 2026",
    version: "v5.30",
    title: "GRC Integration and API Keys",
    summary:
      "Enterprise tier organisations can now integrate HOCS with their existing GRC, ITSM, and compliance platforms via webhooks and API keys — keeping governance records current without manual data transfer.",
    tag: "New Feature",
    icon: <Zap className="w-4 h-4" />,
    items: [
      "Webhook integration launched — push HOCS events (assessment completion, risk pattern detection, action plan creation) to external platforms.",
      "API key management added — generate and revoke API keys for programmatic access.",
      "GRC Integration dashboard page added with connection status and event log.",
      "Webhook event filtering — choose which event types trigger notifications to each endpoint.",
    ],
  },
  {
    date: "January 2026",
    version: "v5.25",
    title: "Regulatory Intelligence Feed",
    summary:
      "HOCS now monitors the EU AI Office and key regulatory sources, surfacing updates that are relevant to your organisation's HOCS dimension scores and risk profile — so you know which regulatory developments matter most to your governance gaps.",
    tag: "New Feature",
    icon: <Globe className="w-4 h-4" />,
    items: [
      "Regulatory Intelligence page launched — curated feed of EU AI Act and ISO 42001 updates.",
      "Updates mapped to HOCS dimensions — each item shows which dimension scores it affects.",
      "Bookmark and filter by relevance, jurisdiction, and regulatory body.",
      "Primary source: EU AI Office (digital-strategy.ec.europa.eu/en/policies/ai-office).",
    ],
  },
  {
    date: "December 2025",
    version: "v5.20",
    title: "Automatically Generated Action Plans and Pulse Surveys",
    summary:
      "Two major capability additions: automatically generated action plans that translate HOCS scores into prioritised, context-specific interventions; and Pulse Surveys for monitoring leading indicators between full assessments.",
    tag: "New Feature",
    icon: <Sparkles className="w-4 h-4" />,
    items: [
      "Automatically generated action plans launched — contextualised recommendations generated from dimension scores, risk patterns, and regulatory obligations.",
      "Pulse Survey feature launched — short targeted check-ins (5–8 minutes) to monitor governance health between full assessments.",
      "Automated pulse scheduling — set recurring pulse cadences (weekly, fortnightly, monthly).",
      "Action plan tracking — mark items as in progress or complete, with progress visible on the Dashboard.",
    ],
  },
  {
    date: "November 2025",
    version: "v5.10",
    title: "Risk Pattern Detection and ISO 42001 Alignment",
    summary:
      "HOCS now automatically identifies five critical AI governance risk patterns from assessment data, and generates ISO/IEC 42001:2023 gap analysis evidence for the clauses most relevant to human-dimension governance.",
    tag: "Compliance",
    icon: <Shield className="w-4 h-4" />,
    items: [
      "Risk pattern detection launched — five patterns identified: Silent Automation, Diffused Passivity, Frozen Governance, Lonely Vigilance, and Confident Blindness.",
      "ISO 42001 Alignment page launched — gap analysis evidence for Clauses 6.2, 7.3, and 8.4.",
      "Risk patterns surfaced on Assessment Results and Dashboard with severity ratings and affected dimension breakdown.",
      "Each risk pattern linked to specific intervention recommendations.",
    ],
  },
  {
    date: "October 2025",
    version: "v5.00",
    title: "HOCS Platform Launch",
    summary:
      "HOCS — the Human Oversight Capacity System — launched as a SaaS platform, bringing structured AI governance readiness measurement to organisations navigating the EU AI Act and ISO/IEC 42001:2023.",
    tag: "New Feature",
    icon: <Brain className="w-4 h-4" />,
    items: [
      "50-item practitioner assessment across five dimensions: Psychological Safety, Critical Engagement, Conscious Ownership, Growth Orientation, and Adaptive Flexibility.",
      "Organisation-level scoring with dimensional breakdown and executive summary PDF.",
      "EU AI Act Article 4 evidence generation — documented proof of AI literacy assessment.",
      "Multi-respondent assessment with anonymised aggregation.",
      "Invitation-based respondent management.",
    ],
  },
];

// ── Entry component ───────────────────────────────────────────────────────────

function ChangelogEntry({ entry }: { entry: ChangelogEntry }) {
  const tagStyle = TAG_STYLES[entry.tag];
  return (
    <div className="flex gap-6 md:gap-10">
      {/* Timeline */}
      <div className="flex flex-col items-center">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
          style={{ background: BRAND_COLORS.navyDark, color: "white" }}
        >
          {entry.icon}
        </div>
        <div className="w-px flex-1 mt-2" style={{ background: "#E2E8F0" }} />
      </div>

      {/* Content */}
      <div className="pb-12 flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="text-xs text-muted-foreground">{entry.date}</span>
          <span className="text-xs text-muted-foreground">·</span>
          <span
            className="text-xs font-mono font-semibold"
            style={{ color: BRAND_COLORS.navyDark + "80" }}
          >
            {entry.version}
          </span>
          <Badge
            className="text-[10px] font-semibold"
            style={{
              background: tagStyle.bg,
              color: tagStyle.text,
              border: `1px solid ${tagStyle.border}`,
            }}
          >
            {entry.tag}
          </Badge>
        </div>
        <h2
          className="text-lg font-display font-semibold mb-2 leading-snug"
          style={{ color: BRAND_COLORS.navyDark }}
        >
          {entry.title}
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          {entry.summary}
        </p>
        <ul className="space-y-1.5">
          {entry.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span
                className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                style={{ background: BRAND_COLORS.tealFull }}
              />
              <span className="text-sm text-muted-foreground leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function Changelog() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  // Mark all entries as read when the user visits this page
  useEffect(() => {
    markChangelogRead();
  }, []);
  const subscribe = trpc.changelog.subscribe.useMutation({
    onSuccess: (data) => {
      if (data.alreadySubscribed) {
        toast.info("You're already subscribed to platform updates.");
      } else {
        toast.success("Subscribed! You'll be notified when new updates are published.");
        setSubscribed(true);
      }
      setEmail("");
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="min-h-screen" style={{ background: "#F8F9FA" }}>
      {/* ── Navbar ─────────────────────────────────────────────────────────── */}
      <nav
        className="sticky top-0 z-50 border-b"
        style={{ background: BRAND_COLORS.navyDark, borderColor: "rgba(255,255,255,0.08)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <img
              src={BRAND_ASSETS.hocsWordmarkTransparentDark}
              alt="HOCS"
              className="h-7 w-auto"
            />
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-sm transition-colors hover:opacity-80"
              style={{ color: BRAND_COLORS.textMuted }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to home
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* ── Header ─────────────────────────────────────────────────────────── */}
        <div className="mb-14">
          <Badge
            className="mb-4 text-xs"
            style={{
              background: BRAND_COLORS.tealFull + "15",
              color: BRAND_COLORS.tealFull,
              border: `1px solid ${BRAND_COLORS.tealFull}40`,
            }}
          >
            What's New
          </Badge>
          <h1
            className="text-4xl font-display font-bold mb-4 leading-tight"
            style={{ color: BRAND_COLORS.navyDark }}
          >
            Platform Updates
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            A record of significant changes to the HOCS platform — new features, compliance additions,
            content releases, and improvements. Updated with each release.
          </p>
        </div>

        {/* ── Tag legend ─────────────────────────────────────────────────────── */}
        <div className="flex flex-wrap gap-2 mb-12">
          {(Object.keys(TAG_STYLES) as EntryTag[]).map((tag) => {
            const s = TAG_STYLES[tag];
            return (
              <span
                key={tag}
                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}
              >
                {tag}
              </span>
            );
          })}
        </div>

        {/* ── Timeline ───────────────────────────────────────────────────────── */}
        <div>
          {ENTRIES.map((entry, i) => (
            <ChangelogEntry key={i} entry={entry} />
          ))}
        </div>

        {/* ── Email capture ─────────────────────────────────────────────────────────────── */}
        <div
          className="rounded-xl border p-6 mt-4 mb-4"
          style={{ background: "white", borderColor: BRAND_COLORS.tealFull + "30" }}
        >
          <p className="text-sm font-semibold mb-1" style={{ color: BRAND_COLORS.navyDark }}>
            Get notified when new updates are published
          </p>
          <p className="text-xs text-muted-foreground mb-4">
            Enter your email address and we'll send you a brief note each time a significant platform update is released.
            No marketing — just release notes.
          </p>
          {subscribed ? (
            <p className="text-sm font-medium" style={{ color: BRAND_COLORS.tealFull }}>
              ✓ You're subscribed. We'll be in touch with the next release.
            </p>
          ) : (
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (email) subscribe.mutate({ email, source: "changelog" });
              }}
            >
              <Input
                type="email"
                required
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 text-sm"
              />
              <Button
                type="submit"
                size="sm"
                disabled={subscribe.isPending}
                style={{ background: BRAND_COLORS.tealFull, color: "white" }}
              >
                {subscribe.isPending ? "Subscribing..." : "Notify me"}
              </Button>
            </form>
          )}
        </div>

        {/* ── Footer CTA ────────────────────────────────────────────────────────────────── */}  <div
          className="rounded-2xl p-8 text-center mt-4"
          style={{ background: BRAND_COLORS.navyDark }}
        >
          <p
            className="text-sm font-semibold mb-2"
            style={{ color: BRAND_COLORS.textLight }}
          >
            Questions about a recent update?
          </p>
          <p className="text-xs mb-5" style={{ color: BRAND_COLORS.textMuted }}>
            Contact The Responsible AI Center at{" "}
            <a
              href="mailto:info@theraicenter.org"
              className="underline hover:opacity-80"
              style={{ color: BRAND_COLORS.coral }}
            >
              info@theraicenter.org
            </a>
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              size="sm"
              style={{ background: BRAND_COLORS.coral, color: "white" }}
              asChild
            >
              <Link href="/">Back to Home</Link>
            </Button>
            <Button
              size="sm"
              variant="outline"
              style={{
                borderColor: "rgba(255,255,255,0.3)",
                color: BRAND_COLORS.textLight,
                background: "transparent",
              }}
              asChild
            >
              <Link href="/tiers">View Platform Tiers</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
