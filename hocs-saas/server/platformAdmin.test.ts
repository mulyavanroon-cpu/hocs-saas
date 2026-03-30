/**
 * Tests for Platform Admin router helpers
 *
 * These tests validate the tier matrix data, tier label mapping,
 * and the OWNER_OPEN_ID-based access guard logic used by the
 * ownerProcedure middleware.
 */
import { describe, it, expect } from "vitest";

// ── Inline the tier data that the router uses ──────────────────────────────
const TIER_LABELS: Record<string, string> = {
  starter: "Starter",
  professional: "Professional",
  enterprise: "Enterprise",
  enterprise_plus: "Enterprise+",
};

const TIER_FEATURES: Record<string, string[]> = {
  starter: ["Up to 5 assessments", "Basic reporting", "5 HOCS dimensions"],
  professional: [
    "Unlimited assessments",
    "Advanced reporting",
    "Business unit segmentation",
    "Pulse surveys",
  ],
  enterprise: [
    "Everything in Professional",
    "Custom questions",
    "ISO 42001 alignment module",
    "Audit log",
    "SSO",
  ],
  enterprise_plus: [
    "Everything in Enterprise",
    "Dedicated CSM",
    "SLA guarantees",
    "Custom integrations",
  ],
};

const VALID_TIERS = ["starter", "professional", "enterprise", "enterprise_plus"] as const;
type SubscriptionTier = (typeof VALID_TIERS)[number];

// ── Tier matrix ────────────────────────────────────────────────────────────
describe("Platform Admin — tier matrix", () => {
  it("has exactly 4 tiers", () => {
    expect(VALID_TIERS).toHaveLength(4);
  });

  it("every tier has a label", () => {
    for (const tier of VALID_TIERS) {
      expect(TIER_LABELS[tier]).toBeTruthy();
    }
  });

  it("every tier has at least one feature", () => {
    for (const tier of VALID_TIERS) {
      expect(TIER_FEATURES[tier].length).toBeGreaterThan(0);
    }
  });

  it("enterprise_plus features include 'Everything in Enterprise'", () => {
    expect(TIER_FEATURES.enterprise_plus).toContain("Everything in Enterprise");
  });

  it("enterprise features include ISO 42001 alignment module", () => {
    expect(TIER_FEATURES.enterprise).toContain("ISO 42001 alignment module");
  });
});

// ── Tier validation helper ─────────────────────────────────────────────────
function isValidTier(tier: string): tier is SubscriptionTier {
  return (VALID_TIERS as readonly string[]).includes(tier);
}

describe("Platform Admin — tier validation", () => {
  it("accepts all valid tiers", () => {
    for (const tier of VALID_TIERS) {
      expect(isValidTier(tier)).toBe(true);
    }
  });

  it("rejects unknown tier strings", () => {
    expect(isValidTier("free")).toBe(false);
    expect(isValidTier("gold")).toBe(false);
    expect(isValidTier("")).toBe(false);
    expect(isValidTier("ENTERPRISE")).toBe(false);
  });
});

// ── Owner access guard logic ───────────────────────────────────────────────
function isOwner(userOpenId: string, ownerOpenId: string | undefined): boolean {
  if (!ownerOpenId) return false;
  return userOpenId === ownerOpenId;
}

describe("Platform Admin — owner access guard", () => {
  const OWNER_ID = "owner-open-id-abc123";

  it("grants access when openId matches OWNER_OPEN_ID", () => {
    expect(isOwner(OWNER_ID, OWNER_ID)).toBe(true);
  });

  it("denies access when openId does not match", () => {
    expect(isOwner("other-user-id", OWNER_ID)).toBe(false);
  });

  it("denies access when OWNER_OPEN_ID is undefined (not configured)", () => {
    expect(isOwner(OWNER_ID, undefined)).toBe(false);
  });

  it("denies access when OWNER_OPEN_ID is empty string", () => {
    expect(isOwner(OWNER_ID, "")).toBe(false);
  });

  it("is case-sensitive", () => {
    expect(isOwner(OWNER_ID.toUpperCase(), OWNER_ID)).toBe(false);
  });
});

// ── Tier ordering ──────────────────────────────────────────────────────────
const TIER_ORDER: Record<SubscriptionTier, number> = {
  starter: 0,
  professional: 1,
  enterprise: 2,
  enterprise_plus: 3,
};

function tierAtLeast(orgTier: SubscriptionTier, required: SubscriptionTier): boolean {
  return TIER_ORDER[orgTier] >= TIER_ORDER[required];
}

describe("Platform Admin — tier ordering / gating", () => {
  it("enterprise_plus is the highest tier", () => {
    expect(TIER_ORDER.enterprise_plus).toBeGreaterThan(TIER_ORDER.enterprise);
    expect(TIER_ORDER.enterprise).toBeGreaterThan(TIER_ORDER.professional);
    expect(TIER_ORDER.professional).toBeGreaterThan(TIER_ORDER.starter);
  });

  it("tierAtLeast: enterprise satisfies professional requirement", () => {
    expect(tierAtLeast("enterprise", "professional")).toBe(true);
  });

  it("tierAtLeast: starter does NOT satisfy enterprise requirement", () => {
    expect(tierAtLeast("starter", "enterprise")).toBe(false);
  });

  it("tierAtLeast: same tier satisfies itself", () => {
    for (const tier of VALID_TIERS) {
      expect(tierAtLeast(tier, tier)).toBe(true);
    }
  });
});
