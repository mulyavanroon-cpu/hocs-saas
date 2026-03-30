/**
 * server/email.ts
 * Resend-backed email helper for HOCS.
 * All outbound emails use the branded HOCS/The Responsible AI Center template.
 */

import { Resend } from "resend";
import { ENV } from "./_core/env";

// ─── Client (lazily initialised) ─────────────────────────────────────────────

let _resend: Resend | null = null;

function getResend(): Resend {
  if (!_resend) {
    if (!ENV.resendApiKey) {
      throw new Error("[Email] RESEND_API_KEY is not set.");
    }
    _resend = new Resend(ENV.resendApiKey);
  }
  return _resend;
}

// ─── Brand constants (inline — no shared import needed in server context) ─────

const NAVY = "#0F2B3C";
const TEAL = "#1A7A6D";
const CORAL = "#E8734A";
const LIGHT_TEXT = "#FFFFFF";
const MUTED_TEXT = "#94A3B8";
const BODY_BG = "#F4F6F8";
const CARD_BG = "#FFFFFF";

// ─── Official HOCS CDN Assets ─────────────────────────────────────────────────
// hocsWordmarkTransparentDark: bars + white "HOCS" text, transparent bg — for dark navy email headers
// hocsWordmarkTransparent: bars + navy "HOCS" text, transparent bg — for light/white email sections
const HOCS_WORDMARK_DARK_CDN = "/logos/hocs_wordmark_transparent_dark.svg";

/** Reusable HOCS wordmark <img> for dark navy email headers (width auto, height 36px) */
const HOCS_HEADER_IMG = `<img src="${HOCS_WORDMARK_DARK_CDN}" alt="HOCS" width="120" height="auto" style="display:block;height:36px;width:auto;border:0;" />`;

/** Compact HOCS wordmark for footers (height 24px) */
const HOCS_FOOTER_IMG = `<img src="${HOCS_WORDMARK_DARK_CDN}" alt="HOCS" width="80" height="auto" style="display:block;height:24px;width:auto;border:0;margin:0 auto 8px;" />`;

const FROM_ADDRESS = "HOCS by The Responsible AI Center <noreply@theraicenter.org>";
const REPLY_TO = "info@theraicenter.org";

// ─── HTML template builder ────────────────────────────────────────────────────

function buildInvitationHtml(opts: {
  orgName: string;
  assessmentTitle: string;
  inviteUrl: string;
  expiresAt: Date;
  inviterName?: string;
}): string {
  const { orgName, assessmentTitle, inviteUrl, expiresAt, inviterName } = opts;
  const expiryStr = expiresAt.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>You've been invited to complete the HOCS Assessment</title>
</head>
<body style="margin:0;padding:0;background:${BODY_BG};font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">

  <!-- Outer wrapper -->
  <table width="100%" cellpadding="0" cellspacing="0" style="background:${BODY_BG};padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- Header: dark navy with official HOCS wordmark -->
          <tr>
            <td style="background:${NAVY};border-radius:12px 12px 0 0;padding:28px 40px;text-align:center;">
              <div style="margin-bottom:10px;">${HOCS_HEADER_IMG}</div>
              <p style="margin:0;font-size:11px;font-weight:600;letter-spacing:2px;color:${MUTED_TEXT};text-transform:uppercase;">Human Oversight Capacity System</p>
              <p style="margin:4px 0 0;font-size:11px;color:${MUTED_TEXT};">People govern AI. We make sure they can.</p>
            </td>
          </tr>

          <!-- Body card -->
          <tr>
            <td style="background:${CARD_BG};padding:40px;border-left:1px solid #E2E8F0;border-right:1px solid #E2E8F0;">

              <h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:${NAVY};line-height:1.3;">
                You've been invited to complete an assessment
              </h1>
              <p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.6;">
                ${inviterName ? `<strong>${inviterName}</strong> from ` : ""}<strong>${orgName}</strong> has invited you to participate in the <strong>HOCS Human Oversight Capacity System</strong>${assessmentTitle !== "HOCS Assessment" ? ` — <em>${assessmentTitle}</em>` : ""}.
              </p>

              <!-- Info box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#F0FDF9;border:1px solid #A7F3D0;border-radius:8px;margin-bottom:28px;">
                <tr>
                  <td style="padding:16px 20px;">
                    <p style="margin:0 0 6px;font-size:13px;font-weight:600;color:${TEAL};">About this assessment</p>
                    <ul style="margin:0;padding-left:18px;font-size:13px;color:#374151;line-height:1.8;">
                      <li>50 questions across 5 dimensions</li>
                      <li>Takes approximately 15 minutes</li>
                      <li>Your responses are fully confidential and anonymised</li>
                      <li>EU AI Act Article 4 compliant</li>
                    </ul>
                  </td>
                </tr>
              </table>

              <!-- CTA button -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                <tr>
                  <td align="center">
                    <a href="${inviteUrl}"
                       style="display:inline-block;background:${CORAL};color:${LIGHT_TEXT};font-size:16px;font-weight:700;text-decoration:none;padding:14px 40px;border-radius:8px;letter-spacing:0.3px;">
                      Start Assessment &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Fallback link -->
              <p style="margin:0 0 24px;font-size:12px;color:#94A3B8;text-align:center;word-break:break-all;">
                If the button doesn't work, copy this link into your browser:<br/>
                <a href="${inviteUrl}" style="color:${TEAL};">${inviteUrl}</a>
              </p>

              <!-- Expiry notice -->
              <p style="margin:0;font-size:12px;color:#94A3B8;text-align:center;">
                This invitation link expires on <strong>${expiryStr}</strong>.
              </p>

            </td>
          </tr>

          <!-- Footer: dark navy with The Responsible AI Center branding -->
          <tr>
            <td style="background:${NAVY};border-radius:0 0 12px 12px;padding:24px 40px;text-align:center;">
              <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:${MUTED_TEXT};letter-spacing:1px;text-transform:uppercase;">The Responsible AI Center</p>
              <p style="margin:0;font-size:11px;color:${MUTED_TEXT};">
                Questions? Contact us at
                <a href="mailto:info@theraicenter.org" style="color:${TEAL};text-decoration:none;">info@theraicenter.org</a>
              </p>
              <div style="margin-top:16px;height:3px;background:linear-gradient(90deg,${TEAL},${CORAL});border-radius:2px;"></div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>`;
}

function buildInvitationText(opts: {
  orgName: string;
  assessmentTitle: string;
  inviteUrl: string;
  expiresAt: Date;
  inviterName?: string;
}): string {
  const { orgName, assessmentTitle, inviteUrl, expiresAt, inviterName } = opts;
  const expiryStr = expiresAt.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return `You've been invited to complete the HOCS Human Oversight Capacity System

${inviterName ? `${inviterName} from ` : ""}${orgName} has invited you to participate in the HOCS Human Oversight Capacity System${assessmentTitle !== "HOCS Assessment" ? ` — ${assessmentTitle}` : ""}.

About this assessment:
- 50 questions across 5 dimensions
- Takes approximately 15 minutes
- Your responses are fully confidential and anonymised
- EU AI Act Article 4 compliant

Start your assessment here:
${inviteUrl}

This invitation expires on ${expiryStr}.

Questions? Contact us at info@theraicenter.org

—
The Responsible AI Center
People govern AI. We make sure they can.
`;
}

// ─── Public API ───────────────────────────────────────────────────────────────

export interface SendInvitationEmailOpts {
  to: string;
  orgName: string;
  assessmentTitle: string;
  inviteUrl: string;
  expiresAt: Date;
  inviterName?: string;
}

export interface SendInvitationEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Send a single branded invitation email via Resend.
 * Returns { success: true, messageId } on success, or { success: false, error } on failure.
 */
export async function sendInvitationEmail(
  opts: SendInvitationEmailOpts
): Promise<SendInvitationEmailResult> {
  const { to, orgName, assessmentTitle, inviteUrl, expiresAt, inviterName } = opts;

  try {
    const resend = getResend();
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS,
      replyTo: REPLY_TO,
      to: [to],
      subject: `You've been invited to complete the HOCS Assessment — ${orgName}`,
      html: buildInvitationHtml({ orgName, assessmentTitle, inviteUrl, expiresAt, inviterName }),
      text: buildInvitationText({ orgName, assessmentTitle, inviteUrl, expiresAt, inviterName }),
    });

    if (error) {
      console.error("[Email] Resend error:", error);
      return { success: false, error: error.message };
    }

    return { success: true, messageId: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Email] Unexpected error:", message);
    return { success: false, error: message };
  }
}

// ─── Role-change email ───────────────────────────────────────────────────────

const ROLE_LABELS: Record<string, string> = {
  admin: "Admin",
  manager: "Manager",
  respondent: "Respondent",
};

const ROLE_DESCRIPTIONS: Record<string, string> = {
  admin: "Full access: manage members, create assessments, view all results, and generate reports.",
  manager: "Create and manage assessments, view results and analytics, and generate reports.",
  respondent: "Complete assessments only — cannot view aggregate results or analytics.",
};

function buildRoleChangeHtml(opts: {
  memberName: string;
  orgName: string;
  oldRole: string;
  newRole: string;
  changedByName: string;
  dashboardUrl: string;
}): string {
  const { memberName, orgName, oldRole, newRole, changedByName, dashboardUrl } = opts;
  const newRoleLabel = ROLE_LABELS[newRole] ?? newRole;
  const oldRoleLabel = ROLE_LABELS[oldRole] ?? oldRole;
  const newRoleDesc = ROLE_DESCRIPTIONS[newRole] ?? "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your HOCS role has been updated</title>
</head>
<body style="margin:0;padding:0;background:${BODY_BG};font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:${BODY_BG};padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:${NAVY};border-radius:12px 12px 0 0;padding:28px 40px;text-align:center;">
              <div style="margin-bottom:10px;">${HOCS_HEADER_IMG}</div>
              <p style="margin:0;font-size:11px;font-weight:600;letter-spacing:2px;color:${MUTED_TEXT};text-transform:uppercase;">Human Oversight Capacity System</p>
              <p style="margin:4px 0 0;font-size:11px;color:${MUTED_TEXT};">People govern AI. We make sure they can.</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="background:${CARD_BG};padding:40px;border-left:1px solid #E2E8F0;border-right:1px solid #E2E8F0;">
              <h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:${NAVY};line-height:1.3;">Your role has been updated</h1>
              <p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.6;">
                Hi <strong>${memberName}</strong>, your role in <strong>${orgName}</strong> on the HOCS platform has been changed by <strong>${changedByName}</strong>.
              </p>

              <!-- Role change box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;margin-bottom:28px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="width:50%;padding-right:12px;">
                          <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:${MUTED_TEXT};text-transform:uppercase;letter-spacing:1px;">Previous Role</p>
                          <p style="margin:0;font-size:15px;font-weight:600;color:#64748B;">${oldRoleLabel}</p>
                        </td>
                        <td style="width:10%;text-align:center;">
                          <p style="margin:0;font-size:20px;color:${CORAL};">&#8594;</p>
                        </td>
                        <td style="width:50%;padding-left:12px;">
                          <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:${TEAL};text-transform:uppercase;letter-spacing:1px;">New Role</p>
                          <p style="margin:0;font-size:15px;font-weight:700;color:${TEAL};">${newRoleLabel}</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Role description -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#F0FDF9;border:1px solid #A7F3D0;border-radius:8px;margin-bottom:28px;">
                <tr>
                  <td style="padding:16px 20px;">
                    <p style="margin:0 0 4px;font-size:13px;font-weight:600;color:${TEAL};">What this means for you</p>
                    <p style="margin:0;font-size:13px;color:#374151;line-height:1.7;">${newRoleDesc}</p>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                <tr>
                  <td align="center">
                    <a href="${dashboardUrl}"
                       style="display:inline-block;background:${CORAL};color:${LIGHT_TEXT};font-size:16px;font-weight:700;text-decoration:none;padding:14px 40px;border-radius:8px;letter-spacing:0.3px;">
                      Go to Dashboard &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0;font-size:12px;color:#94A3B8;text-align:center;">
                If you believe this change was made in error, please contact your organisation administrator or reach us at
                <a href="mailto:info@theraicenter.org" style="color:${TEAL};">info@theraicenter.org</a>.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:${NAVY};border-radius:0 0 12px 12px;padding:24px 40px;text-align:center;">
              <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:${MUTED_TEXT};letter-spacing:1px;text-transform:uppercase;">The Responsible AI Center</p>
              <p style="margin:0;font-size:11px;color:${MUTED_TEXT};">
                Questions? Contact us at
                <a href="mailto:info@theraicenter.org" style="color:${TEAL};text-decoration:none;">info@theraicenter.org</a>
              </p>
              <div style="margin-top:16px;height:3px;background:linear-gradient(90deg,${TEAL},${CORAL});border-radius:2px;"></div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildRoleChangeText(opts: {
  memberName: string;
  orgName: string;
  oldRole: string;
  newRole: string;
  changedByName: string;
  dashboardUrl: string;
}): string {
  const { memberName, orgName, oldRole, newRole, changedByName, dashboardUrl } = opts;
  const newRoleLabel = ROLE_LABELS[newRole] ?? newRole;
  const oldRoleLabel = ROLE_LABELS[oldRole] ?? oldRole;
  const newRoleDesc = ROLE_DESCRIPTIONS[newRole] ?? "";
  return `Your HOCS role has been updated

Hi ${memberName},

Your role in ${orgName} on the HOCS platform has been changed by ${changedByName}.

Previous role: ${oldRoleLabel}
New role: ${newRoleLabel}

What this means for you:
${newRoleDesc}

Go to your dashboard:
${dashboardUrl}

If you believe this change was made in error, please contact your organisation administrator or reach us at info@theraicenter.org.

—
The Responsible AI Center
People govern AI. We make sure they can.
`;
}

export interface SendRoleChangeEmailOpts {
  to: string;
  memberName: string;
  orgName: string;
  oldRole: string;
  newRole: string;
  changedByName: string;
  dashboardUrl: string;
}

export interface SendRoleChangeEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Send a branded role-change notification email via Resend.
 * Returns { success: true, messageId } on success, or { success: false, error } on failure.
 * Failures are non-fatal — the role change itself should not be rolled back if email delivery fails.
 */
export async function sendRoleChangeEmail(
  opts: SendRoleChangeEmailOpts
): Promise<SendRoleChangeEmailResult> {
  const { to, memberName, orgName, oldRole, newRole, changedByName, dashboardUrl } = opts;
  try {
    const resend = getResend();
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS,
      replyTo: REPLY_TO,
      to: [to],
      subject: `Your HOCS role in ${orgName} has been updated`,
      html: buildRoleChangeHtml({ memberName, orgName, oldRole, newRole, changedByName, dashboardUrl }),
      text: buildRoleChangeText({ memberName, orgName, oldRole, newRole, changedByName, dashboardUrl }),
    });
    if (error) {
      console.error("[Email] Role-change Resend error:", error);
      return { success: false, error: error.message };
    }
    return { success: true, messageId: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Email] Role-change unexpected error:", message);
    return { success: false, error: message };
  }
}

/**
 * Validate that the Resend API key is configured and reachable.
 * Used in tests and health checks.
 */
export async function validateResendConnection(): Promise<{ valid: boolean; error?: string }> {
  if (!ENV.resendApiKey) {
    return { valid: false, error: "RESEND_API_KEY is not set" };
  }
  try {
    const resend = getResend();
    // List domains is a lightweight read-only call that confirms the key is valid
    const { error } = await resend.domains.list();
    if (error) return { valid: false, error: error.message };
    return { valid: true };
  } catch (err: unknown) {
    return { valid: false, error: err instanceof Error ? err.message : String(err) };
  }
}

// ─── Tier-Change Notification (Platform Admin → info@theraicenter.org) ────────

function buildTierChangeHtml(opts: {
  orgName: string;
  orgId: number;
  fromTier: string | null;
  toTier: string;
  actorName: string;
  reason: string | null;
  changedAt: Date;
  adminUrl: string;
}): string {
  const { orgName, orgId, fromTier, toTier, actorName, reason, changedAt, adminUrl } = opts;

  const TIER_LABELS: Record<string, string> = {
    starter: "Starter",
    professional: "Professional",
    enterprise: "Enterprise",
    enterprise_plus: "Enterprise+",
  };

  const TIER_COLOURS: Record<string, string> = {
    starter: "#6B7280",
    professional: "#1D4ED8",
    enterprise: "#15803D",
    enterprise_plus: "#7E22CE",
  };

  const fromLabel = fromTier ? (TIER_LABELS[fromTier] ?? fromTier) : "—";
  const toLabel = TIER_LABELS[toTier] ?? toTier;
  const toColour = TIER_COLOURS[toTier] ?? TEAL;

  const isUpgrade =
    ["starter", "professional", "enterprise", "enterprise_plus"].indexOf(toTier) >
    ["starter", "professional", "enterprise", "enterprise_plus"].indexOf(fromTier ?? "");

  const directionLabel = isUpgrade ? "⬆ Upgrade" : "⬇ Downgrade";
  const directionColour = isUpgrade ? "#15803D" : "#D97706";

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tier Change Notification</title></head>
<body style="margin:0;padding:0;background:${BODY_BG};font-family:Inter,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:${BODY_BG};padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- Header -->
        <tr>
          <td style="background:${NAVY};border-radius:12px 12px 0 0;padding:28px 32px;text-align:center;">
            <div style="margin-bottom:10px;">${HOCS_HEADER_IMG}</div>
            <div style="font-size:13px;font-weight:700;letter-spacing:0.12em;color:${CORAL};text-transform:uppercase;margin-bottom:4px;">Platform Admin</div>
            <div style="font-size:20px;font-weight:700;color:${LIGHT_TEXT};">Subscription Tier Changed</div>
          </td>
        </tr>

        <!-- Direction badge -->
        <tr>
          <td style="background:${CARD_BG};padding:0 32px;">
            <div style="margin:24px 0 0;text-align:center;">
              <span style="display:inline-block;background:${directionColour}18;color:${directionColour};border:1px solid ${directionColour}40;border-radius:20px;padding:6px 18px;font-size:13px;font-weight:700;">${directionLabel}</span>
            </div>
          </td>
        </tr>

        <!-- Details card -->
        <tr>
          <td style="background:${CARD_BG};padding:20px 32px 28px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;">
              <tr style="background:#F8FAFC;">
                <td style="padding:12px 16px;font-size:12px;font-weight:600;color:${NAVY};text-transform:uppercase;letter-spacing:0.08em;border-bottom:1px solid #E2E8F0;">Organisation</td>
                <td style="padding:12px 16px;font-size:14px;color:${NAVY};font-weight:600;border-bottom:1px solid #E2E8F0;">${orgName} <span style="color:${MUTED_TEXT};font-weight:400;font-size:12px;">(ID ${orgId})</span></td>
              </tr>
              <tr>
                <td style="padding:12px 16px;font-size:12px;font-weight:600;color:${NAVY};text-transform:uppercase;letter-spacing:0.08em;border-bottom:1px solid #E2E8F0;">Previous Tier</td>
                <td style="padding:12px 16px;font-size:14px;color:${MUTED_TEXT};border-bottom:1px solid #E2E8F0;">${fromLabel}</td>
              </tr>
              <tr style="background:#F8FAFC;">
                <td style="padding:12px 16px;font-size:12px;font-weight:600;color:${NAVY};text-transform:uppercase;letter-spacing:0.08em;border-bottom:1px solid #E2E8F0;">New Tier</td>
                <td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;">
                  <span style="display:inline-block;background:${toColour}18;color:${toColour};border:1px solid ${toColour}40;border-radius:12px;padding:3px 12px;font-size:13px;font-weight:700;">${toLabel}</span>
                </td>
              </tr>
              <tr>
                <td style="padding:12px 16px;font-size:12px;font-weight:600;color:${NAVY};text-transform:uppercase;letter-spacing:0.08em;border-bottom:1px solid #E2E8F0;">Changed By</td>
                <td style="padding:12px 16px;font-size:14px;color:${NAVY};border-bottom:1px solid #E2E8F0;">${actorName}</td>
              </tr>
              <tr style="background:#F8FAFC;">
                <td style="padding:12px 16px;font-size:12px;font-weight:600;color:${NAVY};text-transform:uppercase;letter-spacing:0.08em;border-bottom:1px solid #E2E8F0;">Reason</td>
                <td style="padding:12px 16px;font-size:14px;color:${reason ? NAVY : MUTED_TEXT};border-bottom:1px solid #E2E8F0;">${reason ?? "None provided"}</td>
              </tr>
              <tr>
                <td style="padding:12px 16px;font-size:12px;font-weight:600;color:${NAVY};text-transform:uppercase;letter-spacing:0.08em;">Timestamp</td>
                <td style="padding:12px 16px;font-size:14px;color:${MUTED_TEXT};">${changedAt.toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" })} UTC</td>
              </tr>
            </table>

            <!-- CTA -->
            <div style="text-align:center;margin-top:24px;">
              <a href="${adminUrl}" style="display:inline-block;background:${CORAL};color:${LIGHT_TEXT};text-decoration:none;font-weight:700;font-size:14px;padding:12px 28px;border-radius:8px;">View Platform Admin Panel</a>
            </div>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:${NAVY};border-radius:0 0 12px 12px;padding:20px 32px;text-align:center;">
            <div style="font-size:12px;color:${MUTED_TEXT};">The Responsible AI Center &nbsp;·&nbsp; <a href="mailto:info@theraicenter.org" style="color:${TEAL};text-decoration:none;">info@theraicenter.org</a> &nbsp;·&nbsp; <a href="https://theraicenter.org" style="color:${TEAL};text-decoration:none;">theraicenter.org</a></div>
            <div style="font-size:11px;color:#475569;margin-top:6px;">This is an automated platform admin notification. Do not reply to this email.</div>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function buildTierChangeText(opts: {
  orgName: string;
  orgId: number;
  fromTier: string | null;
  toTier: string;
  actorName: string;
  reason: string | null;
  changedAt: Date;
  adminUrl: string;
}): string {
  const { orgName, orgId, fromTier, toTier, actorName, reason, changedAt, adminUrl } = opts;
  return [
    "HOCS Platform Admin — Subscription Tier Changed",
    "=".repeat(50),
    "",
    `Organisation : ${orgName} (ID ${orgId})`,
    `Previous Tier: ${fromTier ?? "—"}`,
    `New Tier     : ${toTier}`,
    `Changed By   : ${actorName}`,
    `Reason       : ${reason ?? "None provided"}`,
    `Timestamp    : ${changedAt.toISOString()} UTC`,
    "",
    `View Platform Admin: ${adminUrl}`,
    "",
    "—",
    "The Responsible AI Center | info@theraicenter.org | theraicenter.org",
  ].join("\n");
}

export interface SendTierChangeNotificationOpts {
  orgName: string;
  orgId: number;
  fromTier: string | null;
  toTier: string;
  actorName: string;
  reason: string | null;
  changedAt: Date;
  adminUrl: string;
}

export interface SendTierChangeNotificationResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Send a branded tier-change notification to info@theraicenter.org.
 * This is a fire-and-forget owner notification — failures are logged but non-fatal.
 */
export async function sendTierChangeNotification(
  opts: SendTierChangeNotificationOpts
): Promise<SendTierChangeNotificationResult> {
  try {
    const resend = getResend();
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS,
      replyTo: REPLY_TO,
      to: ["info@theraicenter.org"],
      subject: `[HOCS Admin] Tier change: ${opts.orgName} → ${opts.toTier}`,
      html: buildTierChangeHtml(opts),
      text: buildTierChangeText(opts),
    });
    if (error) {
      console.error("[Email] Tier-change notification Resend error:", error);
      return { success: false, error: error.message };
    }
    return { success: true, messageId: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Email] Tier-change notification unexpected error:", message);
    return { success: false, error: message };
  }
}


// ─── Welcome Email ────────────────────────────────────────────────────────────

export interface SendWelcomeEmailOpts {
  orgName: string;
  toEmail: string;
  toName: string;
  dashboardUrl: string;
}

export interface SendWelcomeEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

function buildWelcomeHtml(opts: SendWelcomeEmailOpts): string {
  const { orgName, toName, dashboardUrl } = opts;
  const steps: [string, string, string][] = [
    ["01", "Invite your team", "Add colleagues via Org Settings so they can complete the assessment."],
    ["02", "Deploy your first assessment", "Create and launch the 50-item HOCS instrument to your workforce."],
    ["03", "Review your results", "Once 5 or more responses are collected, your five-dimension dashboard will be live."],
    ["04", "Generate your compliance report", "Produce your EU AI Act Article 4 report and ISO 42001 gap analysis in one click."],
  ];
  const stepsHtml = steps.map(([n, title, desc]) =>
    `<tr><td style="padding:8px 0;vertical-align:top;"><table cellpadding="0" cellspacing="0"><tr>` +
    `<td style="width:36px;height:36px;background:${TEAL};border-radius:50%;text-align:center;vertical-align:middle;color:white;font-size:12px;font-weight:700;">${n}</td>` +
    `<td style="padding-left:12px;"><strong style="color:${NAVY};font-size:14px;">${title}</strong><br>` +
    `<span style="color:#64748B;font-size:13px;">${desc}</span></td></tr></table></td></tr>`
  ).join("");

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Welcome to HOCS</title></head>
<body style="margin:0;padding:0;background:${BODY_BG};font-family:Helvetica,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:${BODY_BG};padding:40px 16px;"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
<tr><td style="background:${NAVY};border-radius:12px 12px 0 0;padding:28px 40px;text-align:center;">
<div style="margin-bottom:10px;">${HOCS_HEADER_IMG}</div>
<p style="margin:0;font-size:11px;font-weight:600;letter-spacing:2px;color:${MUTED_TEXT};text-transform:uppercase;">Human Oversight Capacity System</p>
<p style="margin:4px 0 0;font-size:11px;color:${MUTED_TEXT};">People govern AI. We make sure they can.</p>
</td></tr>
<tr><td style="background:${CARD_BG};padding:40px;border-left:1px solid #E2E8F0;border-right:1px solid #E2E8F0;">
<h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:${NAVY};">Welcome to HOCS, ${toName}!</h1>
<p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.6;">Your organisation <strong>${orgName}</strong> is now set up on HOCS.</p>
<p style="margin:0 0 16px;font-size:15px;color:#475569;">Here is what to do next:</p>
<table cellpadding="0" cellspacing="0" style="margin-bottom:24px;width:100%;">${stepsHtml}</table>
<table cellpadding="0" cellspacing="0" style="margin-bottom:32px;"><tr>
<td style="background:${CORAL};border-radius:8px;padding:14px 28px;">
<a href="${dashboardUrl}" style="color:white;font-size:15px;font-weight:600;text-decoration:none;">Go to Your Dashboard &rarr;</a>
</td></tr></table>
<p style="margin:0;font-size:13px;color:#94A3B8;">Questions? <a href="mailto:info@theraicenter.org" style="color:${TEAL};">info@theraicenter.org</a></p>
</td></tr>
<tr><td style="background:${NAVY};border-radius:0 0 12px 12px;padding:24px 40px;text-align:center;">
<p style="margin:0;font-size:12px;font-weight:600;color:${MUTED_TEXT};letter-spacing:1px;text-transform:uppercase;">The Responsible AI Center</p>
<div style="margin-top:16px;height:3px;background:linear-gradient(90deg,${TEAL},${CORAL});border-radius:2px;"></div>
</td></tr>
</table></td></tr></table></body></html>`;
}

function buildWelcomeText(opts: SendWelcomeEmailOpts): string {
  const { orgName, toName, dashboardUrl } = opts;
  return `Welcome to HOCS, ${toName}!\n\nYour organisation "${orgName}" is now set up on HOCS.\n\nNext steps:\n1. Invite your team via Org Settings\n2. Deploy your first 50-item HOCS assessment\n3. Review your five-dimension dashboard (live after 5+ responses)\n4. Generate your EU AI Act Article 4 compliance report\n\nDashboard: ${dashboardUrl}\n\nQuestions? info@theraicenter.org\nThe Responsible AI Center`;
}

/**
 * Send a branded welcome email to the org creator when a new organisation is set up.
 * Fire-and-forget — failures are logged but non-fatal.
 */
export async function sendWelcomeEmail(
  opts: SendWelcomeEmailOpts
): Promise<SendWelcomeEmailResult> {
  try {
    const resend = getResend();
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS,
      replyTo: REPLY_TO,
      to: [opts.toEmail],
      subject: `Welcome to HOCS — ${opts.orgName} is ready`,
      html: buildWelcomeHtml(opts),
      text: buildWelcomeText(opts),
    });
    if (error) {
      console.error("[Email] Welcome email Resend error:", error);
      return { success: false, error: error.message };
    }
    return { success: true, messageId: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Email] Welcome email unexpected error:", message);
    return { success: false, error: message };
  }
}

// ─── Pulse Reminder Email ─────────────────────────────────────────────────────

export interface SendPulseReminderOpts {
  orgName: string;
  toEmail: string;
  cadence: string;
  daysUntilDue: number;
  dashboardUrl: string;
}

export interface SendPulseReminderResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export function buildPulseReminderHtml(opts: SendPulseReminderOpts): string {
  const { orgName, cadence, daysUntilDue, dashboardUrl } = opts;
  const cadenceLabel =
    cadence === "monthly" ? "monthly" : cadence === "quarterly" ? "quarterly" : "bi-annual";
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:40px 20px;">
<table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;">
<tr><td style="background:${NAVY};padding:28px 40px;text-align:center;">
<div style="margin-bottom:10px;">${HOCS_HEADER_IMG}</div>
<p style="margin:0;font-size:11px;font-weight:600;letter-spacing:2px;color:${MUTED_TEXT};text-transform:uppercase;">Human Oversight Capacity System</p>
</td></tr>
<tr><td style="padding:40px;">
<h2 style="margin:0 0 8px;font-size:20px;color:${NAVY};">Your ${cadenceLabel} pulse survey is due in ${daysUntilDue} day${daysUntilDue !== 1 ? "s" : ""}</h2>
<p style="margin:0 0 24px;color:${MUTED_TEXT};font-size:15px;">Time to run the next HOCS Pulse Survey for <strong style="color:${NAVY};">${orgName}</strong>. Pulse surveys take approximately 5 minutes and track your AI readiness trajectory.</p>
<a href="${dashboardUrl}" style="display:inline-block;background:${TEAL};color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:600;font-size:15px;">Launch Pulse Survey &rarr;</a>
<p style="margin:32px 0 0;font-size:13px;color:${MUTED_TEXT};">Questions? <a href="mailto:info@theraicenter.org" style="color:${TEAL};">info@theraicenter.org</a></p>
</td></tr>
<tr><td style="background:${NAVY};border-radius:0 0 12px 12px;padding:24px 40px;text-align:center;">
<p style="margin:0;font-size:12px;font-weight:600;color:${MUTED_TEXT};letter-spacing:1px;text-transform:uppercase;">The Responsible AI Center</p>
<div style="margin-top:16px;height:3px;background:linear-gradient(90deg,${TEAL},${CORAL});border-radius:2px;"></div>
</td></tr>
</table></td></tr></table></body></html>`;
}

/**
 * Send a pulse survey reminder email to configured recipients.
 * Called by the scheduled cron job when a pulse survey is due.
 */
export async function sendPulseReminderEmail(
  opts: SendPulseReminderOpts
): Promise<SendPulseReminderResult> {
  try {
    const resend = getResend();
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS,
      replyTo: REPLY_TO,
      to: [opts.toEmail],
      subject: `Reminder: ${opts.orgName} pulse survey due in ${opts.daysUntilDue} day${opts.daysUntilDue !== 1 ? "s" : ""}`,
      html: buildPulseReminderHtml(opts),
      text: `Your ${opts.cadence} pulse survey for ${opts.orgName} is due in ${opts.daysUntilDue} days.\n\nLaunch it here: ${opts.dashboardUrl}\n\nQuestions? info@theraicenter.org`,
    });
    if (error) {
      console.error("[Email] Pulse reminder Resend error:", error);
      return { success: false, error: error.message };
    }
    return { success: true, messageId: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Email] Pulse reminder unexpected error:", message);
    return { success: false, error: message };
  }
}

// ─── Demo Request Notification ────────────────────────────────────────────────

export interface DemoRequestNotificationOpts {
  name: string;
  email: string;
  organisation?: string;
  role?: string;
  message?: string;
}

function buildDemoRequestHtml(opts: DemoRequestNotificationOpts): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#f5f7fa;font-family:Inter,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:40px 16px;">
<table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(15,43,60,0.10);">
<tr><td style="background:${NAVY};padding:28px 40px;text-align:center;">
<div style="margin-bottom:10px;">${HOCS_HEADER_IMG}</div>
<p style="margin:0;font-size:11px;font-weight:600;letter-spacing:2px;color:${MUTED_TEXT};text-transform:uppercase;">Human Oversight Capacity System</p>
</td></tr>
<tr><td style="padding:40px;">
<h2 style="margin:0 0 8px;font-size:20px;color:${NAVY};">New Demo Request</h2>
<p style="margin:0 0 24px;color:${MUTED_TEXT};font-size:15px;">A new demo request has been submitted via the HOCS platform.</p>
<table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e8edf2;border-radius:8px;overflow:hidden;margin-bottom:24px;">
<tr style="background:#f5f7fa;"><td style="padding:12px 16px;font-size:13px;font-weight:600;color:${NAVY};width:140px;">Name</td><td style="padding:12px 16px;font-size:14px;color:${NAVY};">${opts.name}</td></tr>
<tr><td style="padding:12px 16px;font-size:13px;font-weight:600;color:${NAVY};">Email</td><td style="padding:12px 16px;font-size:14px;color:${NAVY};"><a href="mailto:${opts.email}" style="color:${TEAL};">${opts.email}</a></td></tr>
${opts.organisation ? `<tr style="background:#f5f7fa;"><td style="padding:12px 16px;font-size:13px;font-weight:600;color:${NAVY};">Organisation</td><td style="padding:12px 16px;font-size:14px;color:${NAVY};">${opts.organisation}</td></tr>` : ""}
${opts.role ? `<tr><td style="padding:12px 16px;font-size:13px;font-weight:600;color:${NAVY};">Role</td><td style="padding:12px 16px;font-size:14px;color:${NAVY};">${opts.role}</td></tr>` : ""}
${opts.message ? `<tr style="background:#f5f7fa;"><td style="padding:12px 16px;font-size:13px;font-weight:600;color:${NAVY};vertical-align:top;">Message</td><td style="padding:12px 16px;font-size:14px;color:${NAVY};">${opts.message}</td></tr>` : ""}
</table>
<a href="https://hocs.theraicenter.org/dashboard" style="display:inline-block;background:${CORAL};color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:600;font-size:15px;">View in Platform Admin &rarr;</a>
<p style="margin:32px 0 0;font-size:13px;color:${MUTED_TEXT};">This notification was sent automatically by the HOCS platform.</p>
</td></tr>
<tr><td style="background:${NAVY};border-radius:0 0 12px 12px;padding:24px 40px;text-align:center;">
<p style="margin:0;font-size:12px;font-weight:600;color:${MUTED_TEXT};letter-spacing:1px;text-transform:uppercase;">The Responsible AI Center</p>
<div style="margin-top:16px;height:3px;background:linear-gradient(90deg,${TEAL},${CORAL});border-radius:2px;"></div>
</td></tr>
</table></td></tr></table></body></html>`;
}

export async function sendDemoRequestNotification(
  opts: DemoRequestNotificationOpts
): Promise<{ success: boolean; error?: string }> {
  try {
    const resend = getResend();
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS,
      replyTo: opts.email,
      to: ["info@theraicenter.org"],
      subject: `New Demo Request: ${opts.name} — ${opts.organisation ?? opts.email}`,
      html: buildDemoRequestHtml(opts),
      text: `New demo request from ${opts.name} (${opts.email}).\nOrganisation: ${opts.organisation ?? "—"}\nRole: ${opts.role ?? "—"}\nMessage: ${opts.message ?? "—"}`,
    });
    if (error) {
      console.error("[Email] Demo request notification error:", error);
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Email] Demo request notification unexpected error:", message);
    return { success: false, error: message };
  }
}

// ─── FRIA Reviewer Notification ──────────────────────────────────────────────

export interface SendFriaReviewerNotificationOpts {
  /** Email address of the assigned reviewer */
  toEmail: string;
  /** Display name of the reviewer (may be same as email if name unknown) */
  reviewerName: string;
  /** Name of the person who submitted the FRIA */
  submittedByName: string;
  /** Name of the AI system being assessed */
  systemName: string;
  /** Organisation name */
  orgName: string;
  /** Direct link to the FRIA in the dashboard */
  friaUrl: string;
  /** Whether this person is the approver (true) or reviewer (false) */
  isApprover?: boolean;
}

function buildFriaReviewerHtml(opts: SendFriaReviewerNotificationOpts): string {
  const { reviewerName, submittedByName, systemName, orgName, friaUrl, isApprover } = opts;
  const role = isApprover ? "Approver" : "Reviewer";
  const roleDesc = isApprover
    ? "You have been asked to approve this Fundamental Rights Impact Assessment before it is finalised."
    : "You have been asked to review this Fundamental Rights Impact Assessment and provide feedback.";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>FRIA Review Request — ${systemName}</title>
</head>
<body style="margin:0;padding:0;background:${BODY_BG};font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:${BODY_BG};padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:${NAVY};border-radius:12px 12px 0 0;padding:28px 40px;text-align:center;">
              <div style="margin-bottom:10px;">${HOCS_HEADER_IMG}</div>
              <p style="margin:0;font-size:11px;font-weight:600;letter-spacing:2px;color:${MUTED_TEXT};text-transform:uppercase;">Human Oversight Capacity System</p>
              <p style="margin:4px 0 0;font-size:11px;color:${MUTED_TEXT};">People govern AI. We make sure they can.</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="background:${CARD_BG};padding:40px;border-left:1px solid #E2E8F0;border-right:1px solid #E2E8F0;">
              <h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:${NAVY};line-height:1.3;">FRIA ${role} Request</h1>
              <p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.6;">
                Hi <strong>${reviewerName}</strong>, you have been assigned as the <strong>${role}</strong> for a Fundamental Rights Impact Assessment submitted by <strong>${submittedByName}</strong> in <strong>${orgName}</strong>.
              </p>

              <!-- FRIA details box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;margin-bottom:28px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:${MUTED_TEXT};text-transform:uppercase;letter-spacing:1px;">AI System Under Assessment</p>
                    <p style="margin:0 0 16px;font-size:18px;font-weight:700;color:${NAVY};">${systemName}</p>
                    <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:${MUTED_TEXT};text-transform:uppercase;letter-spacing:1px;">Organisation</p>
                    <p style="margin:0 0 16px;font-size:14px;color:#475569;">${orgName}</p>
                    <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:${MUTED_TEXT};text-transform:uppercase;letter-spacing:1px;">Your Role</p>
                    <p style="margin:0;font-size:14px;font-weight:600;color:${TEAL};">${role}</p>
                  </td>
                </tr>
              </table>

              <!-- Role description -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#F0FDF9;border:1px solid #A7F3D0;border-radius:8px;margin-bottom:28px;">
                <tr>
                  <td style="padding:16px 20px;">
                    <p style="margin:0 0 4px;font-size:13px;font-weight:600;color:${TEAL};">What this means</p>
                    <p style="margin:0;font-size:13px;color:#374151;line-height:1.7;">${roleDesc}</p>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                <tr>
                  <td style="background:${CORAL};border-radius:8px;">
                    <a href="${friaUrl}" style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:700;color:${LIGHT_TEXT};text-decoration:none;letter-spacing:0.3px;">
                      Review FRIA &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0;font-size:13px;color:${MUTED_TEXT};line-height:1.7;">
                If you have any questions about this assessment, please contact the submitter or reach us at
                <a href="mailto:info@theraicenter.org" style="color:${TEAL};text-decoration:none;">info@theraicenter.org</a>.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:${NAVY};border-radius:0 0 12px 12px;padding:24px 40px;text-align:center;">
              <p style="margin:0;font-size:12px;font-weight:600;color:${MUTED_TEXT};letter-spacing:1px;text-transform:uppercase;">The Responsible AI Center</p>
              <p style="margin:8px 0 0;font-size:11px;color:${MUTED_TEXT};">
                <a href="mailto:info@theraicenter.org" style="color:${MUTED_TEXT};text-decoration:none;">info@theraicenter.org</a>
                &nbsp;·&nbsp;
                <a href="https://www.theraicenter.org" style="color:${MUTED_TEXT};text-decoration:none;">theraicenter.org</a>
              </p>
              <div style="margin-top:16px;height:3px;background:linear-gradient(90deg,${TEAL},${CORAL});border-radius:2px;"></div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendFriaReviewerNotification(
  opts: SendFriaReviewerNotificationOpts
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const role = opts.isApprover ? "Approver" : "Reviewer";
  try {
    const resend = getResend();
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS,
      replyTo: REPLY_TO,
      to: [opts.toEmail],
      subject: `FRIA ${role} Request: ${opts.systemName} — ${opts.orgName}`,
      html: buildFriaReviewerHtml(opts),
      text: `Hi ${opts.reviewerName},\n\nYou have been assigned as ${role} for a Fundamental Rights Impact Assessment for "${opts.systemName}" in ${opts.orgName}, submitted by ${opts.submittedByName}.\n\nReview it here: ${opts.friaUrl}\n\nQuestions? info@theraicenter.org`,
    });
    if (error) {
      console.error("[Email] FRIA reviewer notification error:", error);
      return { success: false, error: error.message };
    }
    return { success: true, messageId: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Email] FRIA reviewer notification unexpected error:", message);
    return { success: false, error: message };
  }
}

// ─── FRIA Completion Confirmation ────────────────────────────────────────────

export interface SendFriaCompletionNotificationOpts {
  /** Email address of the original FRIA submitter */
  toEmail: string;
  /** Display name of the submitter */
  submitterName: string;
  /** Name of the AI system assessed */
  systemName: string;
  /** Organisation name */
  orgName: string;
  /** Name of the person who approved/completed the FRIA */
  approvedByName?: string;
  /** Direct link to the FRIA in the dashboard */
  friaUrl: string;
  /** ISO date string of completion */
  completedAt?: string;
}

function buildFriaCompletionHtml(opts: SendFriaCompletionNotificationOpts): string {
  const { submitterName, systemName, orgName, approvedByName, friaUrl, completedAt } = opts;
  const dateStr = completedAt
    ? new Date(completedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>FRIA Approved — ${systemName}</title>
</head>
<body style="margin:0;padding:0;background:${BODY_BG};font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:${BODY_BG};padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:${NAVY};border-radius:12px 12px 0 0;padding:28px 40px;text-align:center;">
              <div style="margin-bottom:10px;">${HOCS_HEADER_IMG}</div>
              <p style="margin:0;font-size:11px;font-weight:600;letter-spacing:2px;color:${MUTED_TEXT};text-transform:uppercase;">Human Oversight Capacity System</p>
              <p style="margin:4px 0 0;font-size:11px;color:${MUTED_TEXT};">People govern AI. We make sure they can.</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="background:${CARD_BG};padding:40px;border-left:1px solid #E2E8F0;border-right:1px solid #E2E8F0;">

              <!-- Status badge -->
              <div style="display:inline-block;background:#F0FDF9;border:1px solid #A7F3D0;border-radius:20px;padding:6px 16px;margin-bottom:20px;">
                <span style="font-size:12px;font-weight:700;color:${TEAL};text-transform:uppercase;letter-spacing:1px;">&#10003; FRIA Approved &amp; Completed</span>
              </div>

              <h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:${NAVY};line-height:1.3;">Your FRIA has been approved</h1>
              <p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.6;">
                Hi <strong>${submitterName}</strong>, the Fundamental Rights Impact Assessment you submitted for <strong>${systemName}</strong> in <strong>${orgName}</strong> has been reviewed and marked as completed.
              </p>

              <!-- FRIA summary box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;margin-bottom:28px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding-bottom:12px;">
                          <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:${MUTED_TEXT};text-transform:uppercase;letter-spacing:1px;">AI System</p>
                          <p style="margin:0;font-size:16px;font-weight:700;color:${NAVY};">${systemName}</p>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding-bottom:12px;">
                          <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:${MUTED_TEXT};text-transform:uppercase;letter-spacing:1px;">Organisation</p>
                          <p style="margin:0;font-size:14px;color:#475569;">${orgName}</p>
                        </td>
                      </tr>
                      ${approvedByName ? `<tr>
                        <td style="padding-bottom:12px;">
                          <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:${MUTED_TEXT};text-transform:uppercase;letter-spacing:1px;">Approved By</p>
                          <p style="margin:0;font-size:14px;color:#475569;">${approvedByName}</p>
                        </td>
                      </tr>` : ""}
                      <tr>
                        <td>
                          <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:${MUTED_TEXT};text-transform:uppercase;letter-spacing:1px;">Completion Date</p>
                          <p style="margin:0;font-size:14px;color:#475569;">${dateStr}</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Compliance note -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#FFF7ED;border:1px solid #FED7AA;border-radius:8px;margin-bottom:28px;">
                <tr>
                  <td style="padding:16px 20px;">
                    <p style="margin:0 0 4px;font-size:13px;font-weight:600;color:#C2410C;">EU AI Act Article 27 — Documentation</p>
                    <p style="margin:0;font-size:13px;color:#374151;line-height:1.7;">This completed FRIA serves as documented evidence of your organisation's fundamental rights due diligence. Retain this record as part of your EU AI Act compliance documentation.</p>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                <tr>
                  <td style="background:${TEAL};border-radius:8px;">
                    <a href="${friaUrl}" style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:700;color:${LIGHT_TEXT};text-decoration:none;letter-spacing:0.3px;">
                      View Completed FRIA &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0;font-size:13px;color:${MUTED_TEXT};line-height:1.7;">
                Questions? Contact us at
                <a href="mailto:info@theraicenter.org" style="color:${TEAL};text-decoration:none;">info@theraicenter.org</a>.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:${NAVY};border-radius:0 0 12px 12px;padding:24px 40px;text-align:center;">
              <p style="margin:0;font-size:12px;font-weight:600;color:${MUTED_TEXT};letter-spacing:1px;text-transform:uppercase;">The Responsible AI Center</p>
              <p style="margin:8px 0 0;font-size:11px;color:${MUTED_TEXT};">
                <a href="mailto:info@theraicenter.org" style="color:${MUTED_TEXT};text-decoration:none;">info@theraicenter.org</a>
                &nbsp;·&nbsp;
                <a href="https://www.theraicenter.org" style="color:${MUTED_TEXT};text-decoration:none;">theraicenter.org</a>
              </p>
              <div style="margin-top:16px;height:3px;background:linear-gradient(90deg,${TEAL},${CORAL});border-radius:2px;"></div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendFriaCompletionNotification(
  opts: SendFriaCompletionNotificationOpts
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const resend = getResend();
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS,
      replyTo: REPLY_TO,
      to: [opts.toEmail],
      subject: `FRIA approved: ${opts.systemName} — ${opts.orgName}`,
      html: buildFriaCompletionHtml(opts),
      text: `Hi ${opts.submitterName},\n\nYour Fundamental Rights Impact Assessment for "${opts.systemName}" in ${opts.orgName} has been approved and marked as completed${opts.approvedByName ? ` by ${opts.approvedByName}` : ""}.\n\nView the completed FRIA: ${opts.friaUrl}\n\nThis record serves as EU AI Act Article 27 compliance documentation.\n\nQuestions? info@theraicenter.org`,
    });
    if (error) {
      console.error("[Email] FRIA completion notification error:", error);
      return { success: false, error: error.message };
    }
    return { success: true, messageId: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Email] FRIA completion notification unexpected error:", message);
    return { success: false, error: message };
  }
}

// ─── Report Email Delivery ────────────────────────────────────────────────────

export interface SendReportEmailOpts {
  toEmail: string;
  toName: string;
  orgName: string;
  reportType: "board_report" | "evidence_pack" | "iso_gap_analysis" | "fria";
  reportTitle: string;
  pdfBuffer: Buffer;
  filename: string;
  senderName: string;
}

function buildReportEmailHtml(opts: SendReportEmailOpts): string {
  const reportLabels: Record<string, string> = {
    board_report: "AI Governance Board Report",
    evidence_pack: "Compliance Evidence Pack",
    iso_gap_analysis: "ISO 42001 Gap Analysis",
    fria: "Fundamental Rights Impact Assessment",
  };
  const label = reportLabels[opts.reportType] ?? opts.reportTitle;
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>HOCS Report — ${opts.orgName}</title>
</head>
<body style="margin:0;padding:0;background:#F4F6F8;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F4F6F8;padding:40px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
        <tr><td style="background:#0F2B3C;padding:28px 40px;text-align:center;">
          <div style="margin-bottom:10px;">${HOCS_HEADER_IMG}</div>
          <p style="margin:0;font-size:11px;font-weight:600;letter-spacing:2px;color:#94A3B8;text-transform:uppercase;">Human Oversight Capacity System</p>
        </td></tr>
        <tr><td style="padding:36px 40px 28px;">
          <p style="margin:0 0 6px;font-size:12px;color:#6B7280;text-transform:uppercase;letter-spacing:1px;">Report Delivery</p>
          <h1 style="margin:0 0 20px;font-size:22px;color:#0F2B3C;font-weight:700;">${label}</h1>
          <p style="margin:0 0 16px;font-size:14px;color:#374151;line-height:1.6;">Hi ${opts.toName},</p>
          <p style="margin:0 0 16px;font-size:14px;color:#374151;line-height:1.6;">
            Please find attached the <strong>${label}</strong> for <strong>${opts.orgName}</strong>, prepared using the HOCS platform by The Responsible AI Center.
          </p>
          <p style="margin:0 0 24px;font-size:14px;color:#374151;line-height:1.6;">
            This report has been sent to you by <strong>${opts.senderName}</strong>. If you have any questions about the content, please contact them directly or reach us at <a href="mailto:info@theraicenter.org" style="color:#E8734A;">info@theraicenter.org</a>.
          </p>
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#F0FDF4;border-left:3px solid #1A7A6D;border-radius:4px;margin-bottom:28px;">
            <tr><td style="padding:14px 18px;">
              <p style="margin:0;font-size:13px;color:#0F2B3C;font-weight:600;">&#128206; ${opts.filename}</p>
              <p style="margin:4px 0 0;font-size:12px;color:#6B7280;">PDF attached to this email</p>
            </td></tr>
          </table>
          <p style="margin:0;font-size:12px;color:#9CA3AF;line-height:1.5;">
            This report was generated by HOCS and is intended solely for the named recipient. Please treat it as confidential.
          </p>
        </td></tr>
        <tr><td style="background:#0F2B3C;padding:20px 40px;text-align:center;">
          <p style="margin:0;font-size:11px;color:#94A3B8;">The Responsible AI Center &nbsp;&middot;&nbsp; <a href="mailto:info@theraicenter.org" style="color:#E8734A;text-decoration:none;">info@theraicenter.org</a></p>
          <p style="margin:6px 0 0;font-size:10px;color:#64748B;">People govern AI. We make sure they can.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export async function sendReportByEmail(
  opts: SendReportEmailOpts
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const resend = getResend();
    const reportLabels: Record<string, string> = {
      board_report: "AI Governance Board Report",
      evidence_pack: "Compliance Evidence Pack",
      iso_gap_analysis: "ISO 42001 Gap Analysis",
      fria: "Fundamental Rights Impact Assessment",
    };
    const label = reportLabels[opts.reportType] ?? opts.reportTitle;
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS,
      replyTo: REPLY_TO,
      to: [opts.toEmail],
      subject: `HOCS ${label} — ${opts.orgName}`,
      html: buildReportEmailHtml(opts),
      text: `Hi ${opts.toName},\n\nPlease find attached the ${label} for ${opts.orgName}, prepared using the HOCS platform.\n\nThis report was sent by ${opts.senderName}. Questions? info@theraicenter.org`,
      attachments: [
        {
          filename: opts.filename,
          content: opts.pdfBuffer,
          contentType: "application/pdf",
        },
      ],
    });
    if (error) {
      console.error("[Email] Report delivery error:", error);
      return { success: false, error: error.message };
    }
    return { success: true, messageId: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Email] Report delivery unexpected error:", message);
    return { success: false, error: message };
  }
}


// --- Platform Invite Email (admin-initiated onboarding) ---
export interface SendPlatformInviteEmailOpts {
  toEmail: string;
  inviteUrl: string;
  inviterName: string;
  personalNote?: string | null;
  expiresAt: Date;
}

function buildPlatformInviteHtml(opts: SendPlatformInviteEmailOpts): string {
  const { toEmail, inviteUrl, inviterName, personalNote, expiresAt } = opts;
  const expiryStr = expiresAt.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>You have been invited to HOCS</title>
</head>
<body style="margin:0;padding:0;background:${BODY_BG};font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:${BODY_BG};padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
          <tr>
            <td style="background:${NAVY};border-radius:12px 12px 0 0;padding:28px 40px;text-align:center;">
              <div style="margin-bottom:10px;">${HOCS_HEADER_IMG}</div>
              <p style="margin:0;font-size:11px;font-weight:600;letter-spacing:2px;color:${MUTED_TEXT};text-transform:uppercase;">Human Oversight Capacity System</p>
              <p style="margin:4px 0 0;font-size:11px;color:${MUTED_TEXT};">People govern AI. We make sure they can.</p>
            </td>
          </tr>
          <tr>
            <td style="background:${CARD_BG};padding:40px;border-left:1px solid #E2E8F0;border-right:1px solid #E2E8F0;">
              <h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:${NAVY};line-height:1.3;">
                You have been invited to HOCS
              </h1>
              <p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.6;">
                <strong>${inviterName}</strong> from The Responsible AI Center has invited you to join <strong>HOCS</strong> — the Human Oversight Capacity System platform.
              </p>
              ${personalNote ? `
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#F8FAFC;border-left:4px solid ${TEAL};border-radius:0 8px 8px 0;margin-bottom:28px;">
                <tr>
                  <td style="padding:16px 20px;">
                    <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:${TEAL};text-transform:uppercase;letter-spacing:1px;">A note from ${inviterName}</p>
                    <p style="margin:0;font-size:14px;color:#334155;line-height:1.6;font-style:italic;">&ldquo;${personalNote}&rdquo;</p>
                  </td>
                </tr>
              </table>` : ""}
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#F0FDF9;border:1px solid #A7F3D0;border-radius:8px;margin-bottom:28px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:${TEAL};">What is HOCS?</p>
                    <p style="margin:0;font-size:13px;color:#334155;line-height:1.6;">HOCS is a 50-item practitioner assessment that measures the human and behavioural foundations of responsible AI governance — the mindsets, attitudes, and organisational conditions that determine whether your AI policies are actually lived in practice.</p>
                  </td>
                </tr>
              </table>
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                <tr>
                  <td align="center">
                    <a href="${inviteUrl}" style="display:inline-block;background:${CORAL};color:#FFFFFF;font-size:16px;font-weight:700;text-decoration:none;padding:16px 40px;border-radius:8px;">
                      Accept Invitation &amp; Get Started
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 8px;font-size:13px;color:#64748B;line-height:1.6;">Or copy this link into your browser:</p>
              <p style="margin:0 0 24px;font-size:12px;color:${TEAL};word-break:break-all;">
                <a href="${inviteUrl}" style="color:${TEAL};">${inviteUrl}</a>
              </p>
              <p style="margin:0;font-size:12px;color:#94A3B8;">
                This invitation is addressed to <strong>${toEmail}</strong> and expires on <strong>${expiryStr}</strong>. If you were not expecting this invitation, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background:#F8FAFC;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;padding:24px 40px;text-align:center;">
              <p style="margin:0 0 4px;font-size:12px;color:#94A3B8;">
                HOCS is a product of <strong style="color:#475569;">The Responsible AI Center</strong>
              </p>
              <p style="margin:0;font-size:12px;color:#94A3B8;">
                Questions? <a href="mailto:info@theraicenter.org" style="color:${TEAL};text-decoration:none;">info@theraicenter.org</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendPlatformInviteEmail(
  opts: SendPlatformInviteEmailOpts
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const resend = getResend();
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS,
      replyTo: REPLY_TO,
      to: opts.toEmail,
      subject: "You have been invited to HOCS — Human Oversight Capacity System",
      html: buildPlatformInviteHtml(opts),
      text: `You have been invited to HOCS by ${opts.inviterName}.

Accept your invitation here: ${opts.inviteUrl}

This invitation expires on ${opts.expiresAt.toLocaleDateString("en-GB")}.

Questions? info@theraicenter.org`,
    });
    if (error) {
      console.error("[Email] Platform invite email error:", error);
      return { success: false, error: error.message };
    }
    return { success: true, messageId: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Email] Platform invite unexpected error:", message);
    return { success: false, error: message };
  }
}


// ─── Weekly Regulatory Digest Email ──────────────────────────────────────────

export interface RegulatoryDigestItem {
  title: string;
  summary?: string | null;
  url?: string | null;
  relevance: "critical" | "important" | "monitor";
  publishedDate: Date;
}

export interface SendRegulatoryDigestEmailOpts {
  toEmail: string;
  toName?: string | null;
  weekLabel: string; // e.g. "Week of 10 March 2026"
  items: RegulatoryDigestItem[];
  dashboardUrl: string;
  unsubscribeUrl?: string; // one-click unsubscribe URL with token embedded
  unsubscribeNote?: string;
}

const RELEVANCE_STYLES: Record<string, { label: string; colour: string }> = {
  critical: { label: "Critical", colour: "#DC2626" },
  important: { label: "Important", colour: "#D97706" },
  monitor: { label: "Monitor", colour: "#1A7A6D" },
};

/** Exported alias so Platform Admin can call the HTML builder directly for preview. */
export function buildRegulatoryDigestHtmlForPreview(opts: SendRegulatoryDigestEmailOpts): string {
  return buildRegulatoryDigestHtml(opts);
}

function buildRegulatoryDigestHtml(opts: SendRegulatoryDigestEmailOpts): string {
  const { toName, weekLabel, items, dashboardUrl } = opts;
  const greeting = toName ? `Hi ${toName},` : "Hello,";

  const itemsHtml = items
    .map((item) => {
      const style = RELEVANCE_STYLES[item.relevance] ?? RELEVANCE_STYLES.monitor;
      const dateStr = item.publishedDate.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      return `
        <tr>
          <td style="padding:16px 0;border-bottom:1px solid #E2E8F0;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td>
                  <span style="display:inline-block;background:${style.colour}15;color:${style.colour};border:1px solid ${style.colour}40;border-radius:12px;padding:2px 10px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px;">${style.label}</span>
                  <span style="font-size:11px;color:${MUTED_TEXT};margin-left:8px;">${dateStr}</span>
                </td>
              </tr>
              <tr>
                <td style="padding-top:4px;">
                  ${item.url
                    ? `<a href="${item.url}" style="font-size:15px;font-weight:700;color:${NAVY};text-decoration:none;line-height:1.4;">${item.title}</a>`
                    : `<span style="font-size:15px;font-weight:700;color:${NAVY};line-height:1.4;">${item.title}</span>`
                  }
                </td>
              </tr>
              ${item.summary ? `
              <tr>
                <td style="padding-top:6px;">
                  <p style="margin:0;font-size:13px;color:#475569;line-height:1.6;">${item.summary}</p>
                </td>
              </tr>` : ""}
              ${item.url ? `
              <tr>
                <td style="padding-top:8px;">
                  <a href="${item.url}" style="font-size:12px;color:${TEAL};text-decoration:none;">Read more &rarr;</a>
                </td>
              </tr>` : ""}
            </table>
          </td>
        </tr>`;
    })
    .join("");

  const criticalCount = items.filter((i) => i.relevance === "critical").length;
  const importantCount = items.filter((i) => i.relevance === "important").length;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>HOCS Regulatory Intelligence Digest — ${weekLabel}</title>
</head>
<body style="margin:0;padding:0;background:${BODY_BG};font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:${BODY_BG};padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:${NAVY};border-radius:12px 12px 0 0;padding:28px 40px;text-align:center;">
              <div style="margin-bottom:10px;">${HOCS_HEADER_IMG}</div>
              <p style="margin:0;font-size:11px;font-weight:600;letter-spacing:2px;color:${MUTED_TEXT};text-transform:uppercase;">Regulatory Intelligence Digest</p>
              <p style="margin:6px 0 0;font-size:14px;font-weight:600;color:#CBD5E1;">${weekLabel}</p>
            </td>
          </tr>

          <!-- Summary bar -->
          ${(criticalCount > 0 || importantCount > 0) ? `
          <tr>
            <td style="background:#FEF2F2;border:1px solid #FECACA;border-top:none;padding:12px 40px;">
              <p style="margin:0;font-size:13px;color:#991B1B;">
                ${criticalCount > 0 ? `<strong>${criticalCount} critical</strong> update${criticalCount > 1 ? "s" : ""} require your attention.` : ""}
                ${importantCount > 0 ? ` ${importantCount} important update${importantCount > 1 ? "s" : ""} to review.` : ""}
              </p>
            </td>
          </tr>` : ""}

          <!-- Body card -->
          <tr>
            <td style="background:${CARD_BG};padding:32px 40px;border-left:1px solid #E2E8F0;border-right:1px solid #E2E8F0;">
              <p style="margin:0 0 8px;font-size:15px;color:#475569;line-height:1.6;">${greeting}</p>
              <p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.6;">
                Here is your weekly summary of AI governance and regulatory developments relevant to your organisation. ${items.length} update${items.length !== 1 ? "s" : ""} this week.
              </p>

              <!-- Items -->
              <table width="100%" cellpadding="0" cellspacing="0">
                ${itemsHtml}
              </table>

              <!-- CTA -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;">
                <tr>
                  <td align="center">
                    <a href="${dashboardUrl}"
                       style="display:inline-block;background:${TEAL};color:${LIGHT_TEXT};font-size:15px;font-weight:700;text-decoration:none;padding:14px 36px;border-radius:8px;letter-spacing:0.3px;">
                      View Full Regulatory Intelligence &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:${NAVY};border-radius:0 0 12px 12px;padding:24px 40px;text-align:center;">
              <p style="margin:0;font-size:12px;font-weight:600;color:${MUTED_TEXT};letter-spacing:1px;text-transform:uppercase;">The Responsible AI Center</p>
              <p style="margin:8px 0 0;font-size:11px;color:${MUTED_TEXT};">
                <a href="mailto:info@theraicenter.org" style="color:${MUTED_TEXT};text-decoration:none;">info@theraicenter.org</a>
                &nbsp;·&nbsp;
                <a href="https://www.theraicenter.org" style="color:${MUTED_TEXT};text-decoration:none;">theraicenter.org</a>
              </p>
              <p style="margin:8px 0 0;font-size:11px;color:#475569;">
                You are receiving this digest because you have regulatory alerts enabled in your HOCS notification preferences.<br/>
                ${opts.unsubscribeUrl
                  ? `<a href="${opts.unsubscribeUrl}" style="color:${TEAL};text-decoration:none;">Unsubscribe from this digest</a> &nbsp;&middot;&nbsp;`
                  : ""}
                <a href="${dashboardUrl.replace(/\/regulatory$/, "/profile")}" style="color:${TEAL};text-decoration:none;">Manage notification preferences</a>.
              </p>
              <div style="margin-top:16px;height:3px;background:linear-gradient(90deg,${TEAL},${CORAL});border-radius:2px;"></div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildRegulatoryDigestText(opts: SendRegulatoryDigestEmailOpts): string {
  const { toName, weekLabel, items, dashboardUrl } = opts;
  const greeting = toName ? `Hi ${toName},` : "Hello,";
  const lines = [
    `HOCS Regulatory Intelligence Digest — ${weekLabel}`,
    "=".repeat(60),
    "",
    greeting,
    "",
    `Here is your weekly summary of AI governance and regulatory developments. ${items.length} update${items.length !== 1 ? "s" : ""} this week.`,
    "",
  ];
  for (const item of items) {
    const style = RELEVANCE_STYLES[item.relevance] ?? RELEVANCE_STYLES.monitor;
    const dateStr = item.publishedDate.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    lines.push(`[${style.label.toUpperCase()}] ${item.title} (${dateStr})`);
    if (item.summary) lines.push(item.summary);
    if (item.url) lines.push(`Read more: ${item.url}`);
    lines.push("");
  }
  lines.push(`View full Regulatory Intelligence: ${dashboardUrl}`);
  lines.push("");
  lines.push("—");
  lines.push("The Responsible AI Center | info@theraicenter.org | theraicenter.org");
  lines.push("You are receiving this digest because you have regulatory alerts enabled in your HOCS notification preferences.");
  if (opts.unsubscribeUrl) {
    lines.push(`To unsubscribe: ${opts.unsubscribeUrl}`);
  }
  return lines.join("\n");
}

export async function sendRegulatoryDigestEmail(
  opts: SendRegulatoryDigestEmailOpts
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const resend = getResend();
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS,
      replyTo: REPLY_TO,
      to: [opts.toEmail],
      subject: `HOCS Regulatory Digest — ${opts.weekLabel} (${opts.items.length} update${opts.items.length !== 1 ? "s" : ""})`,
      html: buildRegulatoryDigestHtml(opts),
      text: buildRegulatoryDigestText(opts),
    });
    if (error) {
      console.error("[Email] Regulatory digest error:", error);
      return { success: false, error: error.message };
    }
    return { success: true, messageId: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Email] Regulatory digest unexpected error:", message);
    return { success: false, error: message };
  }
}

// ─── Platform Invite Nudge Email (7-day follow-up) ────────────────────────────

export interface SendInviteNudgeEmailOpts {
  toEmail: string;
  inviteUrl: string;
  inviterName: string;
  expiresAt: Date;
}

function buildInviteNudgeHtml(opts: SendInviteNudgeEmailOpts): string {
  const { toEmail, inviteUrl, inviterName, expiresAt } = opts;
  const expiryStr = expiresAt.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const daysLeft = Math.max(0, Math.round((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Your HOCS invitation is waiting</title>
</head>
<body style="margin:0;padding:0;background:${BODY_BG};font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:${BODY_BG};padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
          <tr>
            <td style="background:${NAVY};border-radius:12px 12px 0 0;padding:28px 40px;text-align:center;">
              <div style="margin-bottom:10px;">${HOCS_HEADER_IMG}</div>
              <p style="margin:0;font-size:11px;font-weight:600;letter-spacing:2px;color:${MUTED_TEXT};text-transform:uppercase;">Human Oversight Capacity System</p>
              <p style="margin:4px 0 0;font-size:11px;color:${MUTED_TEXT};">People govern AI. We make sure they can.</p>
            </td>
          </tr>
          <tr>
            <td style="background:${CARD_BG};padding:40px;border-left:1px solid #E2E8F0;border-right:1px solid #E2E8F0;">
              <!-- Nudge badge -->
              <div style="display:inline-block;background:#FFF7ED;border:1px solid #FED7AA;border-radius:20px;padding:6px 16px;margin-bottom:20px;">
                <span style="font-size:12px;font-weight:700;color:#C2410C;text-transform:uppercase;letter-spacing:1px;">&#9888; Invitation still waiting</span>
              </div>

              <h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:${NAVY};line-height:1.3;">
                Your HOCS invitation is still open
              </h1>
              <p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.6;">
                <strong>${inviterName}</strong> invited you to join <strong>HOCS</strong> — the Human Oversight Capacity System platform — a week ago. Your invitation is still valid and waiting for you.
              </p>

              ${daysLeft > 0 ? `
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#FFF7ED;border:1px solid #FED7AA;border-radius:8px;margin-bottom:28px;">
                <tr>
                  <td style="padding:14px 20px;">
                    <p style="margin:0;font-size:13px;color:#92400E;">
                      <strong>Your invitation expires in ${daysLeft} day${daysLeft !== 1 ? "s" : ""}</strong> — on ${expiryStr}. Accept it before then to get access to the platform.
                    </p>
                  </td>
                </tr>
              </table>` : ""}

              <table width="100%" cellpadding="0" cellspacing="0" style="background:#F0FDF9;border:1px solid #A7F3D0;border-radius:8px;margin-bottom:28px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:${TEAL};">What you'll get access to</p>
                    <ul style="margin:0;padding-left:18px;font-size:13px;color:#334155;line-height:1.8;">
                      <li>A 50-item practitioner assessment of AI governance readiness</li>
                      <li>Five-dimension dashboard with actionable insights</li>
                      <li>EU AI Act Article 4 compliance reporting</li>
                      <li>Regulatory intelligence and governance tools</li>
                    </ul>
                  </td>
                </tr>
              </table>

              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                <tr>
                  <td align="center">
                    <a href="${inviteUrl}" style="display:inline-block;background:${CORAL};color:#FFFFFF;font-size:16px;font-weight:700;text-decoration:none;padding:16px 40px;border-radius:8px;">
                      Accept Invitation &amp; Get Started
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 8px;font-size:13px;color:#64748B;line-height:1.6;">Or copy this link into your browser:</p>
              <p style="margin:0 0 24px;font-size:12px;color:${TEAL};word-break:break-all;">
                <a href="${inviteUrl}" style="color:${TEAL};">${inviteUrl}</a>
              </p>
              <p style="margin:0;font-size:12px;color:#94A3B8;">
                This invitation is addressed to <strong>${toEmail}</strong>. If you were not expecting this, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background:#F8FAFC;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;padding:24px 40px;text-align:center;">
              <p style="margin:0 0 4px;font-size:12px;color:#94A3B8;">
                HOCS is a product of <strong style="color:#475569;">The Responsible AI Center</strong>
              </p>
              <p style="margin:0;font-size:12px;color:#94A3B8;">
                Questions? <a href="mailto:info@theraicenter.org" style="color:${TEAL};text-decoration:none;">info@theraicenter.org</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendInviteNudgeEmail(
  opts: SendInviteNudgeEmailOpts
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const resend = getResend();
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS,
      replyTo: REPLY_TO,
      to: opts.toEmail,
      subject: "Reminder: Your HOCS invitation is still waiting for you",
      html: buildInviteNudgeHtml(opts),
      text: `Your HOCS invitation from ${opts.inviterName} is still open and waiting.

Accept your invitation here: ${opts.inviteUrl}

Your invitation expires on ${opts.expiresAt.toLocaleDateString("en-GB")}.

If you were not expecting this, you can safely ignore this email.

Questions? info@theraicenter.org
—
The Responsible AI Center | People govern AI. We make sure they can.`,
    });
    if (error) {
      console.error("[Email] Invite nudge email error:", error);
      return { success: false, error: error.message };
    }
    return { success: true, messageId: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Email] Invite nudge unexpected error:", message);
    return { success: false, error: message };
  }
}

// ─── Unsubscribe Confirmation Email ──────────────────────────────────────────

interface SendUnsubscribeConfirmationEmailOpts {
  toEmail: string;
  toName: string | null;
  resubscribeUrl: string; // one-click re-subscribe link (profile settings page)
}

/**
 * Sends a brief confirmation email after a member successfully opts out of the
 * regulatory digest. Includes a one-click re-subscribe link so accidental
 * opt-outs can be reversed without logging in.
 */
export async function sendUnsubscribeConfirmationEmail(
  opts: SendUnsubscribeConfirmationEmailOpts
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const resend = getResend();
    const { toEmail, toName, resubscribeUrl } = opts;
    const greeting = toName ? `Hi ${toName},` : "Hi there,";

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>You've been unsubscribed</title>
</head>
<body style="margin:0;padding:0;background:#F8FAFC;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F8FAFC;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#FFFFFF;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(15,43,60,0.08);">
        <!-- Header -->
        <tr>
          <td style="background:${NAVY};padding:28px 40px;text-align:center;">
            <div style="margin-bottom:10px;">${HOCS_HEADER_IMG}</div>
            <p style="margin:0;font-size:11px;font-weight:600;letter-spacing:2px;color:${MUTED_TEXT};text-transform:uppercase;">Human Oversight Capacity System</p>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:40px 40px 32px;">
            <p style="margin:0 0 16px;font-size:15px;color:#1E293B;">${greeting}</p>
            <p style="margin:0 0 16px;font-size:15px;color:#334155;line-height:1.6;">
              You have been successfully unsubscribed from the <strong>HOCS Regulatory Intelligence Digest</strong>. You will no longer receive weekly email updates about EU AI Act developments and related governance news.
            </p>
            <p style="margin:0 0 24px;font-size:15px;color:#334155;line-height:1.6;">
              If this was a mistake, you can re-enable your subscription at any time from your notification preferences — or click the button below.
            </p>
            <!-- CTA -->
            <table cellpadding="0" cellspacing="0">
              <tr>
                <td style="border-radius:8px;background:${TEAL};">
                  <a href="${resubscribeUrl}" style="display:inline-block;padding:12px 28px;font-size:14px;font-weight:600;color:${LIGHT_TEXT};text-decoration:none;letter-spacing:0.2px;">
                    Re-enable regulatory digest
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="background:#F1F5F9;padding:20px 40px;border-top:1px solid #E2E8F0;">
            <p style="margin:0;font-size:12px;color:${MUTED_TEXT};line-height:1.5;">
              This email was sent because you opted out of the HOCS Regulatory Intelligence Digest.<br />
              Questions? Contact us at <a href="mailto:info@theraicenter.org" style="color:${TEAL};text-decoration:none;">info@theraicenter.org</a>
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    const { data, error } = await resend.emails.send({
      from: "HOCS — The Responsible AI Center <noreply@theraicenter.org>",
      to: toEmail,
      subject: "You've been unsubscribed from the HOCS Regulatory Digest",
      html,
    });

    if (error) {
      console.error("[Email] Unsubscribe confirmation failed:", error);
      return { success: false, error: error.message };
    }
    return { success: true, messageId: data?.id };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Email] Unsubscribe confirmation unexpected error:", message);
    return { success: false, error: message };
  }
}
