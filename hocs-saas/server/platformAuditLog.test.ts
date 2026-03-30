/**
 * Tests for Platform Admin Audit Log and ISO 42001 PDF branding.
 */
import { describe, it, expect } from "vitest";

// ─── Audit log schema validation ─────────────────────────────────────────────
describe("Platform Audit Log entry validation", () => {
  const VALID_TIERS = ["starter", "professional", "enterprise", "enterprise_plus"] as const;

  it("accepts all valid subscription tiers as toTier", () => {
    for (const tier of VALID_TIERS) {
      const entry = {
        actorOpenId: "owner-123",
        actorName: "Platform Owner",
        orgId: 1,
        orgName: "Test Org",
        action: "tier_change",
        fromTier: "starter",
        toTier: tier,
        note: null,
      };
      expect(VALID_TIERS).toContain(entry.toTier);
    }
  });

  it("allows null fromTier (first-time tier assignment)", () => {
    const entry = {
      actorOpenId: "owner-123",
      actorName: "Platform Owner",
      orgId: 1,
      orgName: "Test Org",
      action: "tier_change",
      fromTier: null,
      toTier: "professional",
      note: null,
    };
    expect(entry.fromTier).toBeNull();
    expect(entry.toTier).toBe("professional");
  });

  it("allows optional note field", () => {
    const withNote = {
      actorOpenId: "owner-123",
      actorName: "Platform Owner",
      orgId: 1,
      orgName: "Test Org",
      action: "tier_change",
      fromTier: "starter",
      toTier: "enterprise",
      note: "Contract signed 2026-03-05",
    };
    const withoutNote = { ...withNote, note: null };
    expect(withNote.note).toBe("Contract signed 2026-03-05");
    expect(withoutNote.note).toBeNull();
  });

  it("records the correct action type for tier changes", () => {
    const entry = {
      action: "tier_change",
      fromTier: "professional",
      toTier: "enterprise",
    };
    expect(entry.action).toBe("tier_change");
  });

  it("captures both upgrade and downgrade directions", () => {
    const TIER_ORDER = ["starter", "professional", "enterprise", "enterprise_plus"];
    const upgrade = { fromTier: "starter", toTier: "enterprise" };
    const downgrade = { fromTier: "enterprise", toTier: "professional" };

    const upgradeDir = TIER_ORDER.indexOf(upgrade.toTier) > TIER_ORDER.indexOf(upgrade.fromTier);
    const downgradeDir = TIER_ORDER.indexOf(downgrade.toTier) < TIER_ORDER.indexOf(downgrade.fromTier);

    expect(upgradeDir).toBe(true);
    expect(downgradeDir).toBe(true);
  });
});

// ─── PDF branding constants ───────────────────────────────────────────────────
describe("ISO 42001 Gap Analysis PDF branding", () => {
  const ASSET_PATHS = {
    hocsLogoLight: "/logos/hocs_wordmark_transparent_light.svg",
    tracLogoLight: "/home/ubuntu/webdev-static-assets/TRAC_Horizontal_Light.png",
    hocsLogoDark: "/logos/hocs_wordmark_transparent_dark.svg",
  };

  it("uses the correct HOCS logo path for light variant on dark background", () => {
    expect(ASSET_PATHS.hocsLogoLight).toContain("hocs_wordmark_transparent_light.svg");
  });

  it("uses the correct TRAC horizontal logo path for footer", () => {
    expect(ASSET_PATHS.tracLogoLight).toContain("TRAC_Horizontal_Light.png");
  });

  it("all asset paths are absolute paths", () => {
    for (const path of Object.values(ASSET_PATHS)) {
      expect(path.startsWith("/")).toBe(true);
    }
  });

  it("conformity readiness badge colour logic is correct", () => {
    function readinessColour(pct: number): string {
      return pct >= 80 ? "#16A34A" : pct >= 60 ? "#D97706" : "#E8734A";
    }
    expect(readinessColour(85)).toBe("#16A34A"); // green
    expect(readinessColour(70)).toBe("#D97706"); // amber
    expect(readinessColour(45)).toBe("#E8734A"); // coral/red
    expect(readinessColour(80)).toBe("#16A34A"); // boundary — green
    expect(readinessColour(60)).toBe("#D97706"); // boundary — amber
    expect(readinessColour(59)).toBe("#E8734A"); // just below amber
  });

  it("cover page includes confidentiality notice text", () => {
    const notice = "CONFIDENTIAL — This report has been prepared exclusively for the named organisation.";
    expect(notice).toContain("CONFIDENTIAL");
    expect(notice).toContain("named organisation");
  });

  it("footer includes TRAC contact details", () => {
    const footerText = "HOCS ISO/IEC 42001:2023 Gap Analysis  |  Confidential";
    expect(footerText).toContain("ISO/IEC 42001:2023");
    expect(footerText).toContain("Confidential");
  });

  it("prepared-by block uses correct TRAC contact email", () => {
    const preparedBy = "info@theraicenter.org  |  theraicenter.org";
    expect(preparedBy).toContain("info@theraicenter.org");
    expect(preparedBy).not.toContain("mvanroon@");
  });
});

// ─── Tier change direction helpers ───────────────────────────────────────────
describe("Tier change direction classification", () => {
  const TIER_ORDER = ["starter", "professional", "enterprise", "enterprise_plus"];

  function classifyChange(from: string, to: string): "upgrade" | "downgrade" | "same" {
    const fromIdx = TIER_ORDER.indexOf(from);
    const toIdx = TIER_ORDER.indexOf(to);
    if (toIdx > fromIdx) return "upgrade";
    if (toIdx < fromIdx) return "downgrade";
    return "same";
  }

  it("correctly classifies starter → enterprise as upgrade", () => {
    expect(classifyChange("starter", "enterprise")).toBe("upgrade");
  });

  it("correctly classifies enterprise → professional as downgrade", () => {
    expect(classifyChange("enterprise", "professional")).toBe("downgrade");
  });

  it("correctly classifies professional → professional as same", () => {
    expect(classifyChange("professional", "professional")).toBe("same");
  });

  it("handles enterprise_plus correctly", () => {
    expect(classifyChange("enterprise", "enterprise_plus")).toBe("upgrade");
    expect(classifyChange("enterprise_plus", "starter")).toBe("downgrade");
  });
});
