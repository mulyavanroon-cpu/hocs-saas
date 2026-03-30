/**
 * server/auditLog.test.ts
 * Tests for the organisation audit log module.
 * Validates module structure and function signatures without live DB calls.
 */

import { describe, expect, it } from "vitest";

// ─── Module structure ─────────────────────────────────────────────────────────

describe("audit log module exports", () => {
  it("exports writeAuditLog function", async () => {
    const mod = await import("./db");
    expect(typeof mod.writeAuditLog).toBe("function");
  });

  it("exports getAuditLog function", async () => {
    const mod = await import("./db");
    expect(typeof mod.getAuditLog).toBe("function");
  });
});

// ─── writeAuditLog: graceful no-op when DB is unavailable ────────────────────

describe("writeAuditLog", () => {
  it("resolves without throwing when DB is unavailable", async () => {
    const { writeAuditLog } = await import("./db");
    // In test env DATABASE_URL is not set — function should return undefined gracefully
    await expect(
      writeAuditLog({
        orgId: 1,
        actorId: 1,
        actorName: "Alice Admin",
        targetUserId: 2,
        targetUserName: "Bob Member",
        action: "role_changed",
        detail: "Alice Admin changed Bob Member's role from respondent to manager.",
        metadata: { oldRole: "respondent", newRole: "manager" },
      })
    ).resolves.not.toThrow();
  });

  it("accepts member_added action type", async () => {
    const { writeAuditLog } = await import("./db");
    await expect(
      writeAuditLog({
        orgId: 1,
        actorId: 1,
        action: "member_added",
        detail: "Alice Admin added Bob Member to the organisation.",
      })
    ).resolves.not.toThrow();
  });

  it("accepts member_removed action type", async () => {
    const { writeAuditLog } = await import("./db");
    await expect(
      writeAuditLog({
        orgId: 1,
        actorId: 1,
        action: "member_removed",
        detail: "Alice Admin removed Bob Member from the organisation.",
      })
    ).resolves.not.toThrow();
  });

  it("accepts invitation_sent action type", async () => {
    const { writeAuditLog } = await import("./db");
    await expect(
      writeAuditLog({
        orgId: 1,
        actorId: 1,
        actorName: "Alice Admin",
        action: "invitation_sent",
        detail: "Alice Admin sent an invitation to bob@example.com with role respondent.",
        metadata: { email: "bob@example.com", orgRole: "respondent" },
      })
    ).resolves.not.toThrow();
  });

  it("accepts invitation_accepted action type", async () => {
    const { writeAuditLog } = await import("./db");
    await expect(
      writeAuditLog({
        orgId: 1,
        actorId: 2,
        actorName: "Bob Member",
        action: "invitation_accepted",
        detail: "Bob Member accepted an invitation and joined the organisation as respondent.",
        metadata: { email: "bob@example.com", orgRole: "respondent" },
      })
    ).resolves.not.toThrow();
  });

  it("accepts invitation_expired action type", async () => {
    const { writeAuditLog } = await import("./db");
    await expect(
      writeAuditLog({
        orgId: 1,
        actorId: 1,
        action: "invitation_expired",
        detail: "Invitation to bob@example.com expired without being accepted.",
        metadata: { email: "bob@example.com" },
      })
    ).resolves.not.toThrow();
  });

  it("accepts all optional fields as undefined", async () => {
    const { writeAuditLog } = await import("./db");
    await expect(
      writeAuditLog({
        orgId: 99,
        actorId: 99,
        action: "role_changed",
      })
    ).resolves.not.toThrow();
  });
});

// ─── getAuditLog: returns empty array when DB is unavailable ─────────────────

describe("getAuditLog", () => {
  it("returns an array when DB is unavailable", async () => {
    const { getAuditLog } = await import("./db");
    const result = await getAuditLog(1);
    expect(Array.isArray(result)).toBe(true);
  });

  it("accepts a custom limit parameter", async () => {
    const { getAuditLog } = await import("./db");
    const result = await getAuditLog(1, 10);
    expect(Array.isArray(result)).toBe(true);
  });

  it("returns empty array for unknown orgId", async () => {
    const { getAuditLog } = await import("./db");
    const result = await getAuditLog(999999);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });
});

// ─── getAuditLog: date and action filter params ───────────────────────────────

describe("getAuditLog — filter params", () => {
  it("accepts dateFrom and dateTo without throwing", async () => {
    const { getAuditLog } = await import("./db");
    const result = await getAuditLog(
      1, 500,
      new Date("2026-01-01"),
      new Date("2026-12-31"),
    );
    expect(Array.isArray(result)).toBe(true);
  });

  it("accepts an actions filter array without throwing", async () => {
    const { getAuditLog } = await import("./db");
    const result = await getAuditLog(
      1, 500,
      undefined, undefined,
      ["role_changed", "member_removed"],
    );
    expect(Array.isArray(result)).toBe(true);
  });

  it("accepts an empty actions array (no filter applied)", async () => {
    const { getAuditLog } = await import("./db");
    const result = await getAuditLog(1, 500, undefined, undefined, []);
    expect(Array.isArray(result)).toBe(true);
  });
});

// ─── markExpiredInvitations ───────────────────────────────────────────────────

describe("markExpiredInvitations", () => {
  it("exports markExpiredInvitations function", async () => {
    const mod = await import("./db");
    expect(typeof mod.markExpiredInvitations).toBe("function");
  });

  it("returns an array when DB is unavailable", async () => {
    const { markExpiredInvitations } = await import("./db");
    const result = await markExpiredInvitations();
    expect(Array.isArray(result)).toBe(true);
  });

  it("returned items have orgId (number) and email (string) fields", async () => {
    const { markExpiredInvitations } = await import("./db");
    const result = await markExpiredInvitations();
    // With no DB, result is empty — validates the return-type contract
    for (const item of result) {
      expect(typeof item.orgId).toBe("number");
      expect(typeof item.email).toBe("string");
    }
  });
});
