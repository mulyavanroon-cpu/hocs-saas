/**
 * Tests for the translation handoff router helpers and ISO 42001 mapping data
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";
import {
  HOCS_ISO42001_MAPPING,
  ISO42001_OVERVIEW,
  CONFORMITY_PATHWAY,
} from "../shared/iso42001Mapping";

// ─── Translation handoff helpers ─────────────────────────────────────────────

function flattenObject(
  obj: Record<string, unknown>,
  prefix = ""
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (key === "_note") continue;
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value as Record<string, unknown>, fullKey));
    } else if (typeof value === "string") {
      result[fullKey] = value;
    }
  }
  return result;
}

function loadLocale(code: string): Record<string, unknown> {
  const filePath = join(process.cwd(), "client/src/i18n/locales", `${code}.json`);
  return JSON.parse(readFileSync(filePath, "utf-8"));
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("flattenObject", () => {
  it("flattens nested objects to dot-notation keys", () => {
    const input = { a: { b: "hello", c: "world" }, d: "top" };
    const result = flattenObject(input as Record<string, unknown>);
    expect(result).toEqual({ "a.b": "hello", "a.c": "world", d: "top" });
  });

  it("skips the _note metadata key", () => {
    const input = { _note: "ignore me", a: "keep" };
    const result = flattenObject(input as Record<string, unknown>);
    expect(result).not.toHaveProperty("_note");
    expect(result).toHaveProperty("a", "keep");
  });

  it("handles deeply nested objects", () => {
    const input = { a: { b: { c: "deep" } } };
    const result = flattenObject(input as Record<string, unknown>);
    expect(result).toEqual({ "a.b.c": "deep" });
  });
});

describe("locale files", () => {
  const LOCALES = ["en", "de", "es", "fr", "it", "nl"];

  it("all locale files are valid JSON", () => {
    for (const locale of LOCALES) {
      expect(() => loadLocale(locale)).not.toThrow();
    }
  });

  it("English locale has expected top-level keys", () => {
    const en = loadLocale("en");
    expect(en).toHaveProperty("common");
    expect(en).toHaveProperty("assessment");
    expect(en).toHaveProperty("nav");
  });

  it("non-English locales have the same top-level keys as English", () => {
    const en = loadLocale("en");
    const enKeys = Object.keys(en).filter((k) => k !== "_note");
    for (const locale of LOCALES.filter((l) => l !== "en")) {
      const loc = loadLocale(locale);
      const locKeys = Object.keys(loc).filter((k) => k !== "_note");
      for (const key of enKeys) {
        expect(locKeys).toContain(key);
      }
    }
  });

  it("at least one non-English locale contains [NEEDS TRANSLATION] markers", () => {
    let found = false;
    for (const locale of ["de", "es", "fr", "it", "nl"]) {
      const locFlat = flattenObject(loadLocale(locale));
      for (const value of Object.values(locFlat)) {
        if (value.includes("[NEEDS TRANSLATION]")) { found = true; break; }
      }
    }
    expect(found).toBe(true);
  });

  it("English locale has no [NEEDS TRANSLATION] markers", () => {
    const enFlat = flattenObject(loadLocale("en"));
    for (const value of Object.values(enFlat)) {
      expect(value).not.toContain("[NEEDS TRANSLATION]");
    }
  });
});

// ─── ISO 42001 mapping data tests ─────────────────────────────────────────────

describe("HOCS_ISO42001_MAPPING", () => {
  it("contains exactly 5 HOCS dimensions", () => {
    expect(HOCS_ISO42001_MAPPING).toHaveLength(5);
  });

  it("covers all expected HOCS dimensions", () => {
    const expected = [
      "psychological_safety",
      "growth_orientation",
      "adaptive_flexibility",
      "conscious_ownership",
      "critical_engagement",
    ];
    const actual = HOCS_ISO42001_MAPPING.map((m) => m.dimension);
    expect(actual).toEqual(expect.arrayContaining(expected));
  });

  it("each dimension has at least 2 ISO 42001 clauses", () => {
    for (const m of HOCS_ISO42001_MAPPING) {
      expect(m.iso42001Clauses.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("each dimension has at least 1 EU AI Act article", () => {
    for (const m of HOCS_ISO42001_MAPPING) {
      expect(m.euAiActArticles.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("each dimension has at least 2 evidence artefacts", () => {
    for (const m of HOCS_ISO42001_MAPPING) {
      expect(m.evidenceArtefacts.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("conformity thresholds are within 0-50 range", () => {
    for (const m of HOCS_ISO42001_MAPPING) {
      expect(m.conformityThreshold.score).toBeGreaterThan(0);
      expect(m.conformityThreshold.score).toBeLessThanOrEqual(50);
    }
  });

  it("all clause relevance values are primary or secondary", () => {
    for (const m of HOCS_ISO42001_MAPPING) {
      for (const c of m.iso42001Clauses) {
        expect(["primary", "secondary"]).toContain(c.relevance);
      }
    }
  });

  it("each dimension has at least one primary clause", () => {
    for (const m of HOCS_ISO42001_MAPPING) {
      const primary = m.iso42001Clauses.filter((c) => c.relevance === "primary");
      expect(primary.length).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("ISO42001_OVERVIEW", () => {
  it("identifies the correct standard", () => {
    expect(ISO42001_OVERVIEW.standard).toBe("ISO/IEC 42001:2023");
  });

  it("lists at least 3 key benefits", () => {
    expect(ISO42001_OVERVIEW.keyBenefits.length).toBeGreaterThanOrEqual(3);
  });

  it("references EU AI Act alignment", () => {
    expect(ISO42001_OVERVIEW.euAlignment).toContain("EU AI Act");
  });
});

describe("CONFORMITY_PATHWAY", () => {
  it("has exactly 6 stages", () => {
    expect(CONFORMITY_PATHWAY).toHaveLength(6);
  });

  it("stages are numbered 1 through 6 sequentially", () => {
    expect(CONFORMITY_PATHWAY.map((s) => s.stage)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("each stage has required fields", () => {
    for (const step of CONFORMITY_PATHWAY) {
      expect(step.title).toBeTruthy();
      expect(step.description).toBeTruthy();
      expect(step.aimsMapping.length).toBeGreaterThanOrEqual(1);
      expect(step.deliverable).toBeTruthy();
    }
  });
});
