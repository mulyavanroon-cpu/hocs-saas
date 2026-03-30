/**
 * server/notionSync.ts
 *
 * Notion CMS integration for the HOCS Regulatory Intelligence feed.
 *
 * This module connects to a Notion database (configured via NOTION_API_KEY and
 * NOTION_REGULATORY_DB_ID environment variables) and syncs regulatory updates
 * into the HOCS regulatory_updates table.
 *
 * The Notion database is expected to have the following properties:
 *   - Title (title)       — the update title
 *   - Summary (rich_text) — short description
 *   - URL (url)           — source link
 *   - Published (date)    — publication date
 *   - Relevance (select)  — "Critical" | "Important" | "Monitor"
 *   - Tags (multi_select) — e.g. ["EU AI Act", "GDPR", "ISO 42001"]
 *   - Status (select)     — "Published" (only published entries are synced)
 *
 * If the Notion database does not exist yet, the `createNotionDatabase` helper
 * can scaffold it under a given parent page ID.
 */

import { Client } from "@notionhq/client";
import { upsertRegulatoryUpdate } from "./db";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface NotionSyncResult {
  synced: number;
  skipped: number;
  errors: string[];
  lastSyncAt: Date;
}

// ─── Notion client factory ────────────────────────────────────────────────────

function getNotionClient(): Client | null {
  const apiKey = process.env.NOTION_API_KEY;
  if (!apiKey) return null;
  return new Client({ auth: apiKey });
}

// ─── Property extractors ──────────────────────────────────────────────────────

function extractTitle(prop: any): string {
  if (!prop) return "";
  if (prop.type === "title" && Array.isArray(prop.title)) {
    return prop.title.map((t: any) => t.plain_text ?? "").join("");
  }
  return "";
}

function extractRichText(prop: any): string {
  if (!prop) return "";
  if (prop.type === "rich_text" && Array.isArray(prop.rich_text)) {
    return prop.rich_text.map((t: any) => t.plain_text ?? "").join("");
  }
  return "";
}

function extractUrl(prop: any): string | undefined {
  if (!prop) return undefined;
  if (prop.type === "url") return prop.url ?? undefined;
  return undefined;
}

function extractDate(prop: any): Date | null {
  if (!prop) return null;
  if (prop.type === "date" && prop.date?.start) {
    return new Date(prop.date.start);
  }
  return null;
}

function extractSelect(prop: any): string | null {
  if (!prop) return null;
  if (prop.type === "select" && prop.select?.name) return prop.select.name;
  return null;
}

function extractMultiSelect(prop: any): string[] {
  if (!prop) return [];
  if (prop.type === "multi_select" && Array.isArray(prop.multi_select)) {
    return prop.multi_select.map((s: any) => s.name ?? "").filter(Boolean);
  }
  return [];
}

function normaliseRelevance(raw: string | null): "critical" | "important" | "monitor" {
  if (!raw) return "monitor";
  const lower = raw.toLowerCase();
  if (lower === "critical") return "critical";
  if (lower === "important") return "important";
  return "monitor";
}

// ─── Main sync function ───────────────────────────────────────────────────────

/**
 * Syncs regulatory updates from a Notion database into the HOCS DB.
 *
 * @param databaseId - The Notion database ID to sync from.
 *   Defaults to the NOTION_REGULATORY_DB_ID environment variable.
 */
export async function syncRegulatoryFromNotion(
  databaseId?: string
): Promise<NotionSyncResult> {
  const result: NotionSyncResult = {
    synced: 0,
    skipped: 0,
    errors: [],
    lastSyncAt: new Date(),
  };

  const notion = getNotionClient();
  if (!notion) {
    result.errors.push("NOTION_API_KEY is not configured. Set it in the project secrets.");
    return result;
  }

  const dbId = databaseId ?? process.env.NOTION_REGULATORY_DB_ID;
  if (!dbId) {
    result.errors.push(
      "NOTION_REGULATORY_DB_ID is not configured. Set it in the project secrets."
    );
    return result;
  }

  try {
    // Paginate through all pages in the database
    let cursor: string | undefined;
    do {
      const response = await notion.dataSources.query({
        data_source_id: dbId,
        start_cursor: cursor,
        page_size: 100,
        filter: {
          // Only sync entries with Status = "Published"
          or: [
            {
              property: "Status",
              select: { equals: "Published" },
            },
            // Also sync if Status property doesn't exist (backwards compat)
            {
              property: "Status",
              select: { is_empty: true },
            },
          ],
        } as any,
        sorts: [{ property: "Published", direction: "descending" }] as any,
      });

      for (const page of response.results) {
        if (page.object !== "page") continue;
        const props = (page as any).properties ?? {};

        const title = extractTitle(props.Title ?? props.Name ?? props.title);
        if (!title) {
          result.skipped++;
          continue;
        }

        const summary = extractRichText(props.Summary ?? props.Description ?? props.summary);
        const url = extractUrl(props.URL ?? props.Link ?? props.url);
        const publishedDate = extractDate(props.Published ?? props.Date ?? props.published);
        const relevanceRaw = extractSelect(props.Relevance ?? props.Priority ?? props.relevance);
        const tags = extractMultiSelect(props.Tags ?? props.tags ?? props.Categories);

        if (!publishedDate) {
          result.skipped++;
          continue;
        }

        try {
          await upsertRegulatoryUpdate({
            externalId: `notion:${page.id}`,
            publishedDate,
            title,
            summary: summary || undefined,
            url,
            tags,
            relevance: normaliseRelevance(relevanceRaw),
          });
          result.synced++;
        } catch (err) {
          result.errors.push(`Failed to upsert "${title}": ${String(err)}`);
        }
      }

      cursor = response.next_cursor ?? undefined;
    } while (cursor);
  } catch (err: any) {
    result.errors.push(`Notion API error: ${err.message ?? String(err)}`);
  }

  console.log(
    `[Notion Sync] Completed: ${result.synced} synced, ${result.skipped} skipped, ${result.errors.length} errors.`
  );
  return result;
}

// ─── Database scaffold helper ─────────────────────────────────────────────────

/**
 * Creates a new Notion database for regulatory updates under the given parent page.
 * Returns the new database ID.
 */
export async function createRegulatoryNotionDatabase(
  parentPageId: string
): Promise<{ id: string; url: string }> {
  const notion = getNotionClient();
  if (!notion) throw new Error("NOTION_API_KEY is not configured.");

  const db = await (notion.databases.create as any)({
    parent: { type: "page_id", page_id: parentPageId },
    title: [{ type: "text", text: { content: "HOCS Regulatory Intelligence Feed" } }],
    icon: { type: "emoji", emoji: "⚖️" },
    properties: {
      Title: { title: {} },
      Summary: { rich_text: {} },
      URL: { url: {} },
      Published: { date: {} },
      Relevance: {
        select: {
          options: [
            { name: "Critical", color: "red" },
            { name: "Important", color: "orange" },
            { name: "Monitor", color: "blue" },
          ],
        },
      },
      Tags: {
        multi_select: {
          options: [
            { name: "EU AI Act", color: "purple" },
            { name: "ISO 42001", color: "green" },
            { name: "GDPR", color: "blue" },
            { name: "NIST AI RMF", color: "yellow" },
            { name: "UK AI Regulation", color: "red" },
            { name: "AI Governance", color: "orange" },
          ],
        },
      },
      Status: {
        select: {
          options: [
            { name: "Published", color: "green" },
            { name: "Draft", color: "gray" },
            { name: "Archived", color: "red" },
          ],
        },
      },
    },
  });

  return { id: db.id, url: (db as any).url ?? "" };
}
