import { describe, expect, it } from "vitest";
import {
  scoreDimension,
  calculateOverallScore,
  detectRiskPatterns,
  MATURITY_META,
  RISK_PATTERN_META,
} from "../shared/scoring";
import type { Dimension, DimensionScoreResult } from "../shared/scoring";

// ─── Helper: build attitude responses ────────────────────────────────────────
function makeAttitude(value: number): Record<string, number> {
  const items: Record<string, number> = {};
  for (let i = 1; i <= 10; i++) {
    items[`A${i}`] = value;
  }
  return items;
}

function makeBehaviour(value: number): Record<string, number> {
  const items: Record<string, number> = {};
  for (let i = 1; i <= 4; i++) {
    items[`Ab${i}`] = value;
  }
  return items;
}

function makeAllDimScores(compositeScore: number): Record<Dimension, DimensionScoreResult> {
  const dims: Dimension[] = [
    "psychological_safety",
    "growth_orientation",
    "adaptive_flexibility",
    "conscious_ownership",
    "critical_engagement",
  ];
  const result: Partial<Record<Dimension, DimensionScoreResult>> = {};
  dims.forEach((dim) => {
    result[dim] = {
      dimension: dim,
      attitudeScore: compositeScore,
      behaviourScore: 0,
      behaviourNormalized: compositeScore,
      compositeScore,
      classification: compositeScore <= 30 ? "high_vulnerability" : compositeScore <= 40 ? "moderate_vulnerability" : "low_vulnerability",
      itemMeans: {},
    };
  });
  return result as Record<Dimension, DimensionScoreResult>;
}

// ─── scoreDimension Tests ─────────────────────────────────────────────────────

describe("scoreDimension", () => {
  it("returns a composite score between 10 and 50 for mid-range inputs", () => {
    const attitude = makeAttitude(3);
    const behaviour = makeBehaviour(2);
    const result = scoreDimension("psychological_safety", attitude, behaviour);
    expect(result.compositeScore).toBeGreaterThanOrEqual(10);
    expect(result.compositeScore).toBeLessThanOrEqual(50);
  });

  it("returns compositeScore of 50 for all max attitude (5) and max behaviour (3)", () => {
    const attitude = makeAttitude(5);
    const behaviour = makeBehaviour(3); // max valid behavioural response is 3 (6+ times)
    const result = scoreDimension("psychological_safety", attitude, behaviour);
    expect(result.compositeScore).toBe(50);
  });

  it("returns compositeScore of 10 for all min attitude (1) and min behaviour (0)", () => {
    const attitude = makeAttitude(1);
    const behaviour = makeBehaviour(0);
    const result = scoreDimension("psychological_safety", attitude, behaviour);
    expect(result.compositeScore).toBe(10);
  });

  it("classifies low composite score as high_vulnerability", () => {
    const attitude = makeAttitude(1);
    const behaviour = makeBehaviour(0);
    const result = scoreDimension("growth_orientation", attitude, behaviour);
    expect(result.classification).toBe("high_vulnerability");
  });

  it("classifies high composite score as low_vulnerability", () => {
    const attitude = makeAttitude(5);
    const behaviour = makeBehaviour(3); // max valid behavioural response is 3
    const result = scoreDimension("critical_engagement", attitude, behaviour);
    expect(result.classification).toBe("low_vulnerability");
  });

  it("returns itemMeans with entries for all inputs", () => {
    const attitude = makeAttitude(4);
    const behaviour = makeBehaviour(3);
    const result = scoreDimension("conscious_ownership", attitude, behaviour);
    expect(Object.keys(result.itemMeans)).toHaveLength(14); // 10 attitude + 4 behaviour
  });
});

// ─── calculateOverallScore Tests ──────────────────────────────────────────────

describe("calculateOverallScore", () => {
  it("returns 250 for all max dimension scores", () => {
    const dimScores = makeAllDimScores(50);
    const allResponses: Record<string, number> = {};
    const result = calculateOverallScore(dimScores, allResponses);
    expect(result.overallScore).toBe(250);
  });

  it("returns 50 for all min dimension scores", () => {
    const dimScores = makeAllDimScores(10);
    const allResponses: Record<string, number> = {};
    const result = calculateOverallScore(dimScores, allResponses);
    expect(result.overallScore).toBe(50);
  });

  it("classifies score 50 as developing", () => {
    const dimScores = makeAllDimScores(10);
    const result = calculateOverallScore(dimScores, {});
    expect(result.maturityLevel).toBe("developing");
  });

  it("classifies score 250 as optimised", () => {
    const dimScores = makeAllDimScores(50);
    const result = calculateOverallScore(dimScores, {});
    expect(result.maturityLevel).toBe("optimised");
  });

  it("returns socialDesirabilityFlag false for mixed responses", () => {
    const dimScores = makeAllDimScores(35);
    const allResponses: Record<string, number> = { A1: 3, A2: 4, A3: 2 };
    const result = calculateOverallScore(dimScores, allResponses);
    expect(result.socialDesirabilityFlag).toBe(false);
  });
});

// ─── detectRiskPatterns Tests ─────────────────────────────────────────────────

describe("detectRiskPatterns", () => {
  it("detects silent_automation when psych_safety and critical_engagement are both below threshold", () => {
    const dimScores = makeAllDimScores(35);
    dimScores.psychological_safety = { ...dimScores.psychological_safety, compositeScore: 20 };
    dimScores.critical_engagement = { ...dimScores.critical_engagement, compositeScore: 20 };
    const patterns = detectRiskPatterns(dimScores);
    const types = patterns.map((p) => p.patternType);
    expect(types).toContain("silent_automation");
  });

  it("detects diffused_passivity when conscious_ownership and critical_engagement are both low", () => {
    const dimScores = makeAllDimScores(35);
    dimScores.conscious_ownership = { ...dimScores.conscious_ownership, compositeScore: 20 };
    dimScores.critical_engagement = { ...dimScores.critical_engagement, compositeScore: 20 };
    const patterns = detectRiskPatterns(dimScores);
    const types = patterns.map((p) => p.patternType);
    expect(types).toContain("diffused_passivity");
  });

  it("detects confident_blindness when growth_orientation is high but critical_engagement is low", () => {
    const dimScores = makeAllDimScores(35);
    dimScores.growth_orientation = { ...dimScores.growth_orientation, compositeScore: 45 };
    dimScores.critical_engagement = { ...dimScores.critical_engagement, compositeScore: 15 };
    const patterns = detectRiskPatterns(dimScores);
    const types = patterns.map((p) => p.patternType);
    expect(types).toContain("confident_blindness");
  });

  it("returns empty array for balanced high scores", () => {
    const dimScores = makeAllDimScores(42);
    const patterns = detectRiskPatterns(dimScores);
    expect(patterns).toHaveLength(0);
  });

  it("each pattern has required fields", () => {
    const dimScores = makeAllDimScores(20); // all low → multiple patterns
    const patterns = detectRiskPatterns(dimScores);
    patterns.forEach((p) => {
      expect(p).toHaveProperty("patternType");
      expect(p).toHaveProperty("severity");
      expect(p).toHaveProperty("affectedDimensions");
      expect(Array.isArray(p.affectedDimensions)).toBe(true);
      expect(p).toHaveProperty("description");
    });
  });
});

// ─── MATURITY_META Tests ──────────────────────────────────────────────────────

describe("MATURITY_META", () => {
  it("has entries for all maturity levels", () => {
    const levels = ["developing", "emerging", "established", "optimised"];
    levels.forEach((level) => {
      expect(MATURITY_META).toHaveProperty(level);
      const meta = MATURITY_META[level as keyof typeof MATURITY_META];
      expect(meta).toHaveProperty("label");
      expect(meta).toHaveProperty("color");
    });
  });
});

// ─── RISK_PATTERN_META Tests ──────────────────────────────────────────────────

describe("RISK_PATTERN_META", () => {
  it("has entries for all 5 risk patterns", () => {
    const patterns = [
      "silent_automation",
      "diffused_passivity",
      "frozen_governance",
      "lonely_vigilance",
      "confident_blindness",
    ];
    patterns.forEach((pattern) => {
      expect(RISK_PATTERN_META).toHaveProperty(pattern);
      const meta = RISK_PATTERN_META[pattern as keyof typeof RISK_PATTERN_META];
      expect(meta).toHaveProperty("label");
    });
  });
});

// ─── Auth Router Tests ────────────────────────────────────────────────────────

import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

type CookieCall = { name: string; options: Record<string, unknown> };
type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext; clearedCookies: CookieCall[] } {
  const clearedCookies: CookieCall[] = [];
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user-openid",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  const ctx: TrpcContext = {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: Record<string, unknown>) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };
  return { ctx, clearedCookies };
}

describe("auth.logout", () => {
  it("clears session cookie and returns success", async () => {
    const { ctx, clearedCookies } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
    expect(clearedCookies[0]?.options).toMatchObject({ maxAge: -1 });
  });
});

describe("auth.me", () => {
  it("returns the current user when authenticated", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const me = await caller.auth.me();
    expect(me).not.toBeNull();
    expect(me?.email).toBe("test@example.com");
  });

  it("returns null when not authenticated", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    const me = await caller.auth.me();
    expect(me).toBeNull();
  });
});
