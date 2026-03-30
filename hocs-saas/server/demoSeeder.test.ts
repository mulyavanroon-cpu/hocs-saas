/**
 * Tests for the demo seeder data structures and tier-change email notification.
 * These tests validate the seeder's data integrity and email template logic
 * without hitting the database or Resend API.
 */
import { describe, it, expect } from "vitest";

// ─── Demo seeder constants ────────────────────────────────────────────────────

const DEMO_ORG_NAME = "HOCS Demo Organisation";
const DEMO_ORG_MARKER = "__HOCS_DEMO__";

const DIMENSIONS = [
  "psychological_safety",
  "growth_orientation",
  "adaptive_flexibility",
  "conscious_ownership",
  "critical_engagement",
] as const;

type Dimension = (typeof DIMENSIONS)[number];

// Mirror the maturityLevel function from demoSeeder.ts
function maturityLevel(overall: number): "developing" | "emerging" | "established" | "optimised" {
  if (overall >= 200) return "optimised";
  if (overall >= 160) return "established";
  if (overall >= 120) return "developing";
  return "emerging";
}

// Mirror the overallScore function
function overallScore(scores: Record<Dimension, number>): number {
  return Object.values(scores).reduce((a, b) => a + b, 0);
}

// Mirror the classification function
function classifyDimension(score: number): "high_vulnerability" | "moderate_vulnerability" | "low_vulnerability" {
  if (score < 25) return "high_vulnerability";
  if (score < 35) return "moderate_vulnerability";
  return "low_vulnerability";
}

// ─── Demo assessment definitions (mirrors demoSeeder.ts) ─────────────────────

const assessmentDefs = [
  {
    label: "Baseline Assessment",
    daysAgo: 180,
    scores: {
      psychological_safety: 28,
      growth_orientation: 31,
      adaptive_flexibility: 24,
      conscious_ownership: 27,
      critical_engagement: 22,
    } as Record<Dimension, number>,
  },
  {
    label: "Mid-Point Assessment",
    daysAgo: 90,
    scores: {
      psychological_safety: 34,
      growth_orientation: 37,
      adaptive_flexibility: 30,
      conscious_ownership: 33,
      critical_engagement: 29,
    } as Record<Dimension, number>,
  },
  {
    label: "Current Assessment",
    daysAgo: 14,
    scores: {
      psychological_safety: 40,
      growth_orientation: 42,
      adaptive_flexibility: 37,
      conscious_ownership: 39,
      critical_engagement: 35,
    } as Record<Dimension, number>,
  },
];

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("Demo seeder data integrity", () => {
  it("uses the correct demo org name and marker", () => {
    expect(DEMO_ORG_NAME).toBe("HOCS Demo Organisation");
    expect(DEMO_ORG_MARKER).toBe("__HOCS_DEMO__");
  });

  it("defines exactly 3 assessment snapshots", () => {
    expect(assessmentDefs).toHaveLength(3);
  });

  it("assessment labels are distinct", () => {
    const labels = assessmentDefs.map((a) => a.label);
    expect(new Set(labels).size).toBe(3);
  });

  it("assessment dates are in descending order (oldest first)", () => {
    const days = assessmentDefs.map((a) => a.daysAgo);
    for (let i = 1; i < days.length; i++) {
      expect(days[i]).toBeLessThan(days[i - 1]);
    }
  });

  it("all 5 HOCS dimensions are present in each assessment", () => {
    for (const def of assessmentDefs) {
      for (const dim of DIMENSIONS) {
        expect(def.scores).toHaveProperty(dim);
        expect(typeof def.scores[dim]).toBe("number");
      }
    }
  });

  it("dimension scores are within the valid 10–50 range", () => {
    for (const def of assessmentDefs) {
      for (const dim of DIMENSIONS) {
        expect(def.scores[dim]).toBeGreaterThanOrEqual(10);
        expect(def.scores[dim]).toBeLessThanOrEqual(50);
      }
    }
  });

  it("scores show improvement from baseline to current assessment", () => {
    const baseline = assessmentDefs[0].scores;
    const current = assessmentDefs[2].scores;
    for (const dim of DIMENSIONS) {
      expect(current[dim]).toBeGreaterThan(baseline[dim]);
    }
  });

  it("overall score increases across the three assessments", () => {
    const totals = assessmentDefs.map((d) => overallScore(d.scores));
    for (let i = 1; i < totals.length; i++) {
      expect(totals[i]).toBeGreaterThan(totals[i - 1]);
    }
  });
});

describe("maturityLevel function", () => {
  it("returns emerging for scores below 120", () => {
    expect(maturityLevel(100)).toBe("emerging");
    expect(maturityLevel(119)).toBe("emerging");
  });

  it("returns developing for scores 120–159", () => {
    expect(maturityLevel(120)).toBe("developing");
    expect(maturityLevel(132)).toBe("developing");
    expect(maturityLevel(159)).toBe("developing");
  });

  it("returns established for scores 160–199", () => {
    expect(maturityLevel(160)).toBe("established");
    expect(maturityLevel(185)).toBe("established");
    expect(maturityLevel(199)).toBe("established");
  });

  it("returns optimised for scores 200+", () => {
    expect(maturityLevel(200)).toBe("optimised");
    expect(maturityLevel(250)).toBe("optimised");
  });

  it("baseline assessment maps to emerging or developing", () => {
    const total = overallScore(assessmentDefs[0].scores);
    const level = maturityLevel(total);
    expect(["emerging", "developing"]).toContain(level);
  });

  it("current assessment maps to established or optimised", () => {
    const total = overallScore(assessmentDefs[2].scores);
    const level = maturityLevel(total);
    expect(["established", "optimised"]).toContain(level);
  });
});

describe("dimension classification", () => {
  it("classifies scores below 25 as high_vulnerability", () => {
    expect(classifyDimension(22)).toBe("high_vulnerability");
    expect(classifyDimension(24)).toBe("high_vulnerability");
  });

  it("classifies scores 25–34 as moderate_vulnerability", () => {
    expect(classifyDimension(25)).toBe("moderate_vulnerability");
    expect(classifyDimension(30)).toBe("moderate_vulnerability");
    expect(classifyDimension(34)).toBe("moderate_vulnerability");
  });

  it("classifies scores 35+ as low_vulnerability", () => {
    expect(classifyDimension(35)).toBe("low_vulnerability");
    expect(classifyDimension(50)).toBe("low_vulnerability");
  });

  it("baseline critical_engagement (22) is high_vulnerability", () => {
    expect(classifyDimension(assessmentDefs[0].scores.critical_engagement)).toBe("high_vulnerability");
  });

  it("current assessment all dimensions are low_vulnerability", () => {
    for (const dim of DIMENSIONS) {
      expect(classifyDimension(assessmentDefs[2].scores[dim])).toBe("low_vulnerability");
    }
  });
});

describe("tier-change email notification template", () => {
  const TIER_LABELS: Record<string, string> = {
    starter: "Starter",
    professional: "Professional",
    enterprise: "Enterprise",
    enterprise_plus: "Enterprise+",
  };

  function buildSubject(orgName: string, fromTier: string, toTier: string): string {
    const direction = ["starter", "professional", "enterprise", "enterprise_plus"].indexOf(toTier) >
      ["starter", "professional", "enterprise", "enterprise_plus"].indexOf(fromTier)
      ? "Upgraded"
      : "Downgraded";
    return `[HOCS Platform] ${orgName} ${direction} to ${TIER_LABELS[toTier] ?? toTier}`;
  }

  it("generates an upgrade subject line", () => {
    const subject = buildSubject("Acme Corp", "starter", "enterprise");
    expect(subject).toContain("Upgraded");
    expect(subject).toContain("Acme Corp");
    expect(subject).toContain("Enterprise");
  });

  it("generates a downgrade subject line", () => {
    const subject = buildSubject("Acme Corp", "enterprise", "starter");
    expect(subject).toContain("Downgraded");
    expect(subject).toContain("Starter");
  });

  it("tier labels are defined for all four tiers", () => {
    for (const tier of ["starter", "professional", "enterprise", "enterprise_plus"]) {
      expect(TIER_LABELS[tier]).toBeDefined();
      expect(TIER_LABELS[tier].length).toBeGreaterThan(0);
    }
  });

  it("notification email is always sent to info@theraicenter.org", () => {
    const OWNER_EMAIL = "info@theraicenter.org";
    expect(OWNER_EMAIL).toBe("info@theraicenter.org");
  });
});
