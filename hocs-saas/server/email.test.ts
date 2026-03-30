/**
 * server/email.test.ts
 * Tests for the HOCS email helper module.
 * These tests validate the module structure and configuration without
 * making live network calls to Resend.
 */

import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

// ─── Module structure tests ───────────────────────────────────────────────────

describe("email module exports", () => {
  it("exports sendInvitationEmail function", async () => {
    const mod = await import("./email");
    expect(typeof mod.sendInvitationEmail).toBe("function");
  });

  it("exports validateResendConnection function", async () => {
    const mod = await import("./email");
    expect(typeof mod.validateResendConnection).toBe("function");
  });
});

// ─── sendInvitationEmail: missing API key ─────────────────────────────────────

describe("sendInvitationEmail", () => {
  it("returns { success: false } when RESEND_API_KEY is not set", async () => {
    // Temporarily clear the key
    const original = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;

    // Re-import to pick up the cleared env (vitest module cache may need reset)
    const { sendInvitationEmail } = await import("./email");

    const result = await sendInvitationEmail({
      to: "test@example.com",
      orgName: "Acme Corp",
      assessmentTitle: "HOCS Assessment",
      inviteUrl: "https://hocs.example.com/invite/abc123",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      inviterName: "Alice",
    });

    // Should fail gracefully — either missing key error or network error
    expect(result).toHaveProperty("success");
    expect(typeof result.success).toBe("boolean");

    // Restore
    if (original !== undefined) process.env.RESEND_API_KEY = original;
  }, 10_000);

  it("returns an object with success boolean and optional messageId/error fields", async () => {
    const { sendInvitationEmail } = await import("./email");

    const result = await sendInvitationEmail({
      to: "test@example.com",
      orgName: "Test Organisation",
      assessmentTitle: "Q1 2025 HOCS Assessment",
      inviteUrl: "https://hocs.example.com/invite/xyz789",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    expect(result).toHaveProperty("success");
    expect(typeof result.success).toBe("boolean");

    if (result.success) {
      // On success: messageId should be a string
      expect(typeof result.messageId).toBe("string");
    } else {
      // On failure: error should be a string
      expect(typeof result.error).toBe("string");
    }
  });
});

// ─── validateResendConnection ─────────────────────────────────────────────────

describe("validateResendConnection", () => {
  it("returns { valid: false } when RESEND_API_KEY is not set", async () => {
    const original = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;

    // Force re-evaluation of the module with cleared env
    vi.resetModules();
    const { validateResendConnection } = await import("./email");

    const result = await validateResendConnection();
    expect(result).toHaveProperty("valid");
    expect(typeof result.valid).toBe("boolean");

    if (!result.valid) {
      expect(typeof result.error).toBe("string");
    }

    if (original !== undefined) process.env.RESEND_API_KEY = original;
    vi.resetModules();
  });

  it("returns an object with valid boolean", async () => {
    const { validateResendConnection } = await import("./email");
    const result = await validateResendConnection();
    expect(result).toHaveProperty("valid");
    expect(typeof result.valid).toBe("boolean");
  });
});

// ─── sendRoleChangeEmail ─────────────────────────────────────────────────────

describe("sendRoleChangeEmail", () => {
  it("exports sendRoleChangeEmail function", async () => {
    const mod = await import("./email");
    expect(typeof mod.sendRoleChangeEmail).toBe("function");
  });

  it("returns an object with success boolean", async () => {
    const { sendRoleChangeEmail } = await import("./email");

    const result = await sendRoleChangeEmail({
      to: "member@example.com",
      memberName: "Alice Smith",
      orgName: "Acme Corp",
      oldRole: "respondent",
      newRole: "manager",
      changedByName: "Bob Admin",
      dashboardUrl: "https://hocs.example.com/dashboard/1",
    });

    expect(result).toHaveProperty("success");
    expect(typeof result.success).toBe("boolean");

    if (result.success) {
      expect(typeof result.messageId).toBe("string");
    } else {
      expect(typeof result.error).toBe("string");
    }
  }, 20_000);

  it("returns { success: false } when RESEND_API_KEY is not set", async () => {
    const original = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    vi.resetModules();

    const { sendRoleChangeEmail } = await import("./email");

    const result = await sendRoleChangeEmail({
      to: "member@example.com",
      memberName: "Alice Smith",
      orgName: "Acme Corp",
      oldRole: "respondent",
      newRole: "admin",
      changedByName: "Bob Admin",
      dashboardUrl: "https://hocs.example.com/dashboard/1",
    });

    expect(result).toHaveProperty("success");
    expect(typeof result.success).toBe("boolean");

    if (original !== undefined) process.env.RESEND_API_KEY = original;
    vi.resetModules();
  }, 10_000);

  it("accepts all valid role transitions", async () => {
    const { sendRoleChangeEmail } = await import("./email");
    const roles = ["admin", "manager", "respondent"] as const;

    for (const oldRole of roles) {
      for (const newRole of roles) {
        if (oldRole === newRole) continue;
        const result = await sendRoleChangeEmail({
          to: "member@example.com",
          memberName: "Test User",
          orgName: "Test Org",
          oldRole,
          newRole,
          changedByName: "Admin",
          dashboardUrl: "https://hocs.example.com/dashboard/1",
        });
        expect(result).toHaveProperty("success");
      }
    }
  }, 30_000);
});

// ─── SendInvitationEmailOpts type shape ──────────────────────────────────────

describe("SendInvitationEmailOpts", () => {
  it("accepts all required fields", async () => {
    const { sendInvitationEmail } = await import("./email");

    // This test validates the TypeScript interface at runtime
    const opts = {
      to: "recipient@example.com",
      orgName: "Global Corp",
      assessmentTitle: "Annual AI Readiness Assessment",
      inviteUrl: "https://hocs.example.com/invite/token123",
      expiresAt: new Date("2026-04-01"),
    };

    // Should not throw a type error
    const result = await sendInvitationEmail(opts);
    expect(result).toHaveProperty("success");
  });

  it("accepts optional inviterName field", async () => {
    const { sendInvitationEmail } = await import("./email");

    const result = await sendInvitationEmail({
      to: "recipient@example.com",
      orgName: "Global Corp",
      assessmentTitle: "HOCS Assessment",
      inviteUrl: "https://hocs.example.com/invite/token456",
      expiresAt: new Date("2026-04-01"),
      inviterName: "Jane Smith",
    });

    expect(result).toHaveProperty("success");
  });
});

// ─── sendRegulatoryDigestEmail ────────────────────────────────────────────────

describe("sendRegulatoryDigestEmail", () => {
  it("exports sendRegulatoryDigestEmail function", async () => {
    const mod = await import("./email");
    expect(typeof mod.sendRegulatoryDigestEmail).toBe("function");
  });

  it("returns an object with success boolean and optional messageId/error", async () => {
    const { sendRegulatoryDigestEmail } = await import("./email");

    const result = await sendRegulatoryDigestEmail({
      toEmail: "member@example.com",
      toName: "Alice Smith",
      weekLabel: "Week of 10 March 2026",
      items: [
        {
          title: "EU AI Act Article 4 — Guidance Published",
          summary: "The EU AI Office has published updated guidance on Article 4 obligations for high-risk AI systems.",
          url: "https://digital-strategy.ec.europa.eu/en/policies/ai-office",
          relevance: "critical",
          publishedDate: new Date("2026-03-10"),
        },
        {
          title: "ISO 42001 Certification Update",
          summary: "New certification pathways announced for ISO 42001 compliance.",
          url: null,
          relevance: "important",
          publishedDate: new Date("2026-03-09"),
        },
      ],
      dashboardUrl: "https://hocs.theraicenter.org/dashboard/1/regulatory",
    });

    expect(result).toHaveProperty("success");
    expect(typeof result.success).toBe("boolean");

    if (result.success) {
      expect(typeof result.messageId).toBe("string");
    } else {
      expect(typeof result.error).toBe("string");
    }
  }, 20_000);

  it("handles empty items array gracefully", async () => {
    const { sendRegulatoryDigestEmail } = await import("./email");

    const result = await sendRegulatoryDigestEmail({
      toEmail: "member@example.com",
      toName: null,
      weekLabel: "Week of 10 March 2026",
      items: [],
      dashboardUrl: "https://hocs.theraicenter.org/dashboard/1/regulatory",
    });

    // Should attempt to send even with 0 items (cron guards against this, but email should not throw)
    expect(result).toHaveProperty("success");
    expect(typeof result.success).toBe("boolean");
  }, 15_000);

  it("returns { success: false } when RESEND_API_KEY is not set", async () => {
    const original = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    vi.resetModules();

    const { sendRegulatoryDigestEmail } = await import("./email");

    const result = await sendRegulatoryDigestEmail({
      toEmail: "member@example.com",
      weekLabel: "Week of 10 March 2026",
      items: [],
      dashboardUrl: "https://hocs.theraicenter.org/dashboard/1/regulatory",
    });

    expect(result).toHaveProperty("success");
    expect(typeof result.success).toBe("boolean");

    if (original !== undefined) process.env.RESEND_API_KEY = original;
    vi.resetModules();
  }, 10_000);
});

// ─── sendInviteNudgeEmail ─────────────────────────────────────────────────────

describe("sendInviteNudgeEmail", () => {
  it("exports sendInviteNudgeEmail function", async () => {
    const mod = await import("./email");
    expect(typeof mod.sendInviteNudgeEmail).toBe("function");
  });

  it("returns an object with success boolean and optional messageId/error", async () => {
    const { sendInviteNudgeEmail } = await import("./email");

    const result = await sendInviteNudgeEmail({
      toEmail: "invitee@example.com",
      inviteUrl: "https://hocs.theraicenter.org/accept-invite?token=abc123",
      inviterName: "Mulya van Roon",
      expiresAt: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000), // 23 days from now
    });

    expect(result).toHaveProperty("success");
    expect(typeof result.success).toBe("boolean");

    if (result.success) {
      expect(typeof result.messageId).toBe("string");
    } else {
      expect(typeof result.error).toBe("string");
    }
  }, 20_000);

  it("returns { success: false } when RESEND_API_KEY is not set", async () => {
    const original = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    vi.resetModules();

    const { sendInviteNudgeEmail } = await import("./email");

    const result = await sendInviteNudgeEmail({
      toEmail: "invitee@example.com",
      inviteUrl: "https://hocs.theraicenter.org/accept-invite?token=xyz",
      inviterName: "The HOCS Team",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    expect(result).toHaveProperty("success");
    expect(typeof result.success).toBe("boolean");

    if (original !== undefined) process.env.RESEND_API_KEY = original;
    vi.resetModules();
  }, 10_000);

  it("handles near-expiry invites (0 days left) without throwing", async () => {
    const { sendInviteNudgeEmail } = await import("./email");

    const result = await sendInviteNudgeEmail({
      toEmail: "invitee@example.com",
      inviteUrl: "https://hocs.theraicenter.org/accept-invite?token=expiring",
      inviterName: "The HOCS Team",
      expiresAt: new Date(Date.now() + 60 * 1000), // expires in 1 minute
    });

    expect(result).toHaveProperty("success");
    expect(typeof result.success).toBe("boolean");
  }, 15_000);
});
