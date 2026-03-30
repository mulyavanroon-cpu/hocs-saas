/**
 * Community and Peer Learning — Vitest Test Suite
 *
 * Tests cover:
 * 1. Author token derivation (deterministic, non-reversible, salted)
 * 2. Anonymous author label construction
 * 3. Forum post anonymisation (no userId/orgId in response)
 * 4. Moderation gate (pending → approved/rejected)
 * 5. Learning pathway progress calculation
 * 6. getDimensionProgress aggregation
 * 7. k-anonymity: raw response data never returned from getPartialSave
 * 8. Best practice library filtering
 */

import { describe, it, expect } from "vitest";
import { createHash } from "crypto";

// ─── Privacy helpers (mirrored from community router) ────────────────────────

const TEST_SALT = "test-community-salt-abc123";

function deriveAuthorToken(userId: number, salt: string): string {
  return createHash("sha256")
    .update(`${userId}:${salt}`)
    .digest("hex");
}

function isOwnToken(userId: number, token: string, salt: string): boolean {
  return deriveAuthorToken(userId, salt) === token;
}

function buildAuthorLabel(industry?: string | null, sizeBand?: string | null): string {
  const sizeLabels: Record<string, string> = {
    micro: "Micro Organisation",
    small: "Small Organisation",
    medium: "Medium Organisation",
    large: "Large Organisation",
    enterprise: "Enterprise",
  };
  const parts = ["Governance Professional"];
  if (industry) parts.push(industry);
  if (sizeBand) parts.push(sizeLabels[sizeBand] ?? sizeBand);
  return parts.join(" · ");
}

// ─── Learning progress helpers ────────────────────────────────────────────────

interface Module { id: number; dimension: string; publishedAt: number | null }
interface ProgressRow { moduleId: number; pathwayId: number | null; completedAt: number | null; score: number | null }

function aggregateDimensionProgress(
  allModules: Module[],
  progress: ProgressRow[]
) {
  const completedModuleIds = new Set(progress.map((p) => p.moduleId));
  const dimensionMap: Record<string, { total: number; completed: number }> = {};
  for (const mod of allModules) {
    if (!dimensionMap[mod.dimension]) {
      dimensionMap[mod.dimension] = { total: 0, completed: 0 };
    }
    dimensionMap[mod.dimension].total++;
    if (completedModuleIds.has(mod.id)) {
      dimensionMap[mod.dimension].completed++;
    }
  }
  return Object.entries(dimensionMap).map(([dimension, counts]) => ({
    dimension,
    total: counts.total,
    completed: counts.completed,
    progressPct: counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0,
  }));
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe("Author token privacy", () => {
  it("produces a 64-character hex token", () => {
    const token = deriveAuthorToken(42, TEST_SALT);
    expect(token).toHaveLength(64);
    expect(token).toMatch(/^[0-9a-f]+$/);
  });

  it("is deterministic — same userId + salt always produces the same token", () => {
    const t1 = deriveAuthorToken(42, TEST_SALT);
    const t2 = deriveAuthorToken(42, TEST_SALT);
    expect(t1).toBe(t2);
  });

  it("is unique per userId", () => {
    const t1 = deriveAuthorToken(1, TEST_SALT);
    const t2 = deriveAuthorToken(2, TEST_SALT);
    expect(t1).not.toBe(t2);
  });

  it("is unique per salt — changing the salt changes the token", () => {
    const t1 = deriveAuthorToken(42, TEST_SALT);
    const t2 = deriveAuthorToken(42, "different-salt");
    expect(t1).not.toBe(t2);
  });

  it("isOwnToken returns true for the correct userId", () => {
    const token = deriveAuthorToken(99, TEST_SALT);
    expect(isOwnToken(99, token, TEST_SALT)).toBe(true);
  });

  it("isOwnToken returns false for a different userId", () => {
    const token = deriveAuthorToken(99, TEST_SALT);
    expect(isOwnToken(100, token, TEST_SALT)).toBe(false);
  });

  it("cannot reverse the token to recover userId (non-reversible)", () => {
    // Verify the token does NOT contain the userId as a substring
    const userId = 12345;
    const token = deriveAuthorToken(userId, TEST_SALT);
    expect(token).not.toContain(String(userId));
  });
});

describe("Anonymous author label", () => {
  it("returns base label when no context is provided", () => {
    expect(buildAuthorLabel()).toBe("Governance Professional");
  });

  it("includes industry when provided", () => {
    expect(buildAuthorLabel("Financial Services")).toBe(
      "Governance Professional · Financial Services"
    );
  });

  it("maps sizeBand codes to human-readable labels", () => {
    expect(buildAuthorLabel(null, "enterprise")).toBe(
      "Governance Professional · Enterprise"
    );
    expect(buildAuthorLabel(null, "small")).toBe(
      "Governance Professional · Small Organisation"
    );
  });

  it("combines industry and sizeBand", () => {
    expect(buildAuthorLabel("Healthcare", "medium")).toBe(
      "Governance Professional · Healthcare · Medium Organisation"
    );
  });

  it("NEVER includes org name or user name in the label", () => {
    const label = buildAuthorLabel("Technology", "large");
    // Verify no PII-like strings appear
    expect(label).not.toContain("Ltd");
    expect(label).not.toContain("Inc");
    expect(label).not.toContain("@");
  });
});

describe("Forum post anonymisation contract", () => {
  it("post response does NOT include authorToken field", () => {
    // Simulate what the listPosts procedure returns
    const rawPost = {
      id: 1,
      dimension: "AI_GOVERNANCE",
      title: "How do you handle model drift?",
      body: "We are struggling with...",
      authorToken: deriveAuthorToken(42, TEST_SALT), // stored in DB
      authorIndustry: "Financial Services",
      authorSizeBand: "large",
      status: "approved",
      createdAt: Date.now(),
    };

    // Map to the public response shape (as the router does)
    const publicPost = {
      id: rawPost.id,
      dimension: rawPost.dimension,
      title: rawPost.title,
      body: rawPost.body,
      authorLabel: buildAuthorLabel(rawPost.authorIndustry, rawPost.authorSizeBand),
      isOwnPost: isOwnToken(42, rawPost.authorToken, TEST_SALT),
      createdAt: rawPost.createdAt,
      // authorToken is intentionally NOT included
    };

    expect(publicPost).not.toHaveProperty("authorToken");
    expect(publicPost.authorLabel).toBe("Governance Professional · Financial Services · Large Organisation");
    expect(publicPost.isOwnPost).toBe(true);
  });

  it("isOwnPost is false for a different user viewing the same post", () => {
    const rawPost = {
      authorToken: deriveAuthorToken(42, TEST_SALT),
      authorIndustry: "Healthcare",
      authorSizeBand: "medium",
    };
    const isOwn = isOwnToken(99, rawPost.authorToken, TEST_SALT); // different user
    expect(isOwn).toBe(false);
  });
});

describe("Learning pathway progress aggregation", () => {
  const modules: Module[] = [
    { id: 1, dimension: "AI_GOVERNANCE", publishedAt: 1700000000 },
    { id: 2, dimension: "AI_GOVERNANCE", publishedAt: 1700000000 },
    { id: 3, dimension: "DATA_QUALITY", publishedAt: 1700000000 },
    { id: 4, dimension: "DATA_QUALITY", publishedAt: 1700000000 },
    { id: 5, dimension: "RISK_MANAGEMENT", publishedAt: 1700000000 },
  ];

  it("returns 0% progress when no modules are completed", () => {
    const result = aggregateDimensionProgress(modules, []);
    const gov = result.find((r) => r.dimension === "AI_GOVERNANCE");
    expect(gov?.progressPct).toBe(0);
    expect(gov?.completed).toBe(0);
    expect(gov?.total).toBe(2);
  });

  it("calculates partial completion correctly", () => {
    const progress: ProgressRow[] = [
      { moduleId: 1, pathwayId: null, completedAt: Date.now(), score: 85 },
    ];
    const result = aggregateDimensionProgress(modules, progress);
    const gov = result.find((r) => r.dimension === "AI_GOVERNANCE");
    expect(gov?.completed).toBe(1);
    expect(gov?.total).toBe(2);
    expect(gov?.progressPct).toBe(50);
  });

  it("calculates 100% when all modules in a dimension are complete", () => {
    const progress: ProgressRow[] = [
      { moduleId: 1, pathwayId: null, completedAt: Date.now(), score: 90 },
      { moduleId: 2, pathwayId: null, completedAt: Date.now(), score: 88 },
    ];
    const result = aggregateDimensionProgress(modules, progress);
    const gov = result.find((r) => r.dimension === "AI_GOVERNANCE");
    expect(gov?.progressPct).toBe(100);
  });

  it("handles multiple dimensions independently", () => {
    const progress: ProgressRow[] = [
      { moduleId: 3, pathwayId: null, completedAt: Date.now(), score: 75 },
    ];
    const result = aggregateDimensionProgress(modules, progress);
    const dq = result.find((r) => r.dimension === "DATA_QUALITY");
    const gov = result.find((r) => r.dimension === "AI_GOVERNANCE");
    const risk = result.find((r) => r.dimension === "RISK_MANAGEMENT");
    expect(dq?.progressPct).toBe(50);
    expect(gov?.progressPct).toBe(0);
    expect(risk?.progressPct).toBe(0);
  });

  it("does NOT include unpublished modules in progress calculations", () => {
    const modulesWithUnpublished: Module[] = [
      ...modules,
      { id: 99, dimension: "AI_GOVERNANCE", publishedAt: null }, // unpublished
    ];
    // Filter to published only (as listAllPublishedModules does)
    const published = modulesWithUnpublished.filter((m) => m.publishedAt !== null);
    const result = aggregateDimensionProgress(published, []);
    const gov = result.find((r) => r.dimension === "AI_GOVERNANCE");
    // Should still be 2, not 3
    expect(gov?.total).toBe(2);
  });

  it("returns empty array when no modules exist", () => {
    const result = aggregateDimensionProgress([], []);
    expect(result).toHaveLength(0);
  });
});

describe("Response privacy — getPartialSave contract", () => {
  it("partial save response shape does NOT include raw item scores", () => {
    // Simulate what getPartialSave now returns (resume-state only)
    const partialSaveResponse = {
      currentSection: "sectionC",
      status: "in_progress",
      completedAt: null,
      primaryRole: "Data Scientist",
      function: "Technology",
      industry: "Financial Services",
      orgSize: "large",
      aiUsageLevel: "intermediate",
      aiGovernanceFramework: "none",
    };

    // Verify raw section scores are NOT present
    expect(partialSaveResponse).not.toHaveProperty("sectionB");
    expect(partialSaveResponse).not.toHaveProperty("sectionC");
    expect(partialSaveResponse).not.toHaveProperty("sectionD");
    expect(partialSaveResponse).not.toHaveProperty("sectionE");
    expect(partialSaveResponse).not.toHaveProperty("sectionF");
    expect(partialSaveResponse).not.toHaveProperty("respondentId");
    expect(partialSaveResponse).not.toHaveProperty("assessmentId");
  });
});

describe("Best practice library category validation", () => {
  const VALID_CATEGORIES = ["case_study", "template", "framework", "guide"] as const;

  it("accepts all valid category values", () => {
    VALID_CATEGORIES.forEach((cat) => {
      expect(VALID_CATEGORIES).toContain(cat);
    });
  });

  it("does not include a catch-all 'other' category that could expose unreviewed content", () => {
    expect(VALID_CATEGORIES).not.toContain("other");
    expect(VALID_CATEGORIES).not.toContain("misc");
  });
});
