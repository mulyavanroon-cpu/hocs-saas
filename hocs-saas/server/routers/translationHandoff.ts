/**
 * translationHandoffRouter
 *
 * Generates a translation handoff spreadsheet (CSV) for all strings
 * that are marked [NEEDS TRANSLATION] in the non-English locale files.
 *
 * Access: admin only (platform owner)
 */
import { router, protectedProcedure } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { readFileSync } from "fs";
import { join } from "path";

// ─── Locale file paths ────────────────────────────────────────────────────────
const LOCALES = ["de", "es", "fr", "it", "nl"] as const;
type Locale = (typeof LOCALES)[number];

const LOCALE_NAMES: Record<Locale, string> = {
  de: "German",
  es: "Spanish",
  fr: "French",
  it: "Italian",
  nl: "Dutch",
};

function loadLocale(code: string): Record<string, unknown> {
  const filePath = join(process.cwd(), "client/src/i18n/locales", `${code}.json`);
  try {
    return JSON.parse(readFileSync(filePath, "utf-8"));
  } catch {
    return {};
  }
}

/**
 * Recursively flatten a nested JSON object into dot-notation keys.
 * e.g. { a: { b: "hello" } } → { "a.b": "hello" }
 */
function flattenObject(
  obj: Record<string, unknown>,
  prefix = ""
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (key === "_note") continue; // skip metadata
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value as Record<string, unknown>, fullKey));
    } else if (typeof value === "string") {
      result[fullKey] = value;
    }
  }
  return result;
}

interface TranslationRow {
  key: string;
  locale: string;
  localeName: string;
  englishSource: string;
  currentValue: string;
  status: "needs_translation" | "translated";
}

function buildTranslationRows(): TranslationRow[] {
  const enFlat = flattenObject(loadLocale("en"));
  const rows: TranslationRow[] = [];

  for (const locale of LOCALES) {
    const localeFlat = flattenObject(loadLocale(locale));
    for (const [key, enValue] of Object.entries(enFlat)) {
      const localeValue = localeFlat[key] ?? "";
      const needsTranslation =
        typeof localeValue === "string" &&
        localeValue.includes("[NEEDS TRANSLATION]");
      const missing = !localeValue;
      if (needsTranslation || missing) {
        rows.push({
          key,
          locale,
          localeName: LOCALE_NAMES[locale],
          englishSource: enValue,
          currentValue: localeValue || "(missing)",
          status: "needs_translation",
        });
      }
    }
  }

  return rows;
}

function rowsToCsv(rows: TranslationRow[]): string {
  const header = ["Key", "Locale", "Language", "English Source", "Current Value", "Translator Input"];
  const escape = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const lines = [
    header.map(escape).join(","),
    ...rows.map((r) =>
      [
        r.key,
        r.locale,
        r.localeName,
        r.englishSource,
        r.currentValue,
        "", // blank column for translator to fill in
      ]
        .map(escape)
        .join(",")
    ),
  ];
  return lines.join("\n");
}

export const translationHandoffRouter = router({
  /**
   * Returns summary stats: how many strings need translation per locale
   */
  getSummary: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required." });
    }
    const rows = buildTranslationRows();
    const byLocale: Record<string, number> = {};
    for (const row of rows) {
      byLocale[row.locale] = (byLocale[row.locale] ?? 0) + 1;
    }
    const enFlat = flattenObject(loadLocale("en"));
    const totalKeys = Object.keys(enFlat).length;
    return {
      totalKeys,
      byLocale: LOCALES.map((l) => ({
        locale: l,
        name: LOCALE_NAMES[l],
        needsTranslation: byLocale[l] ?? 0,
        translated: totalKeys - (byLocale[l] ?? 0),
        completionPct: Math.round(((totalKeys - (byLocale[l] ?? 0)) / totalKeys) * 100),
      })),
      totalPending: rows.length,
    };
  }),

  /**
   * Returns all rows needing translation (optionally filtered by locale)
   */
  getRows: protectedProcedure
    .query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required." });
      }
      return buildTranslationRows();
    }),

  /**
   * Generates and returns a CSV string for download
   */
  exportCsv: protectedProcedure.mutation(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required." });
    }
    const rows = buildTranslationRows();
    const csv = rowsToCsv(rows);
    return {
      csv,
      filename: `hocs-translation-handoff-${new Date().toISOString().slice(0, 10)}.csv`,
      rowCount: rows.length,
    };
  }),
});
