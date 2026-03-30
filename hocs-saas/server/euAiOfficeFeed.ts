/**
 * EU AI Act Live Feed
 *
 * Fetches and parses the RSS feed from artificialintelligenceact.eu
 * (the leading independent tracker of EU AI Act developments, sourced from
 * the EU AI Office publications at digital-strategy.ec.europa.eu).
 *
 * Results are cached in memory for 1 hour to avoid hammering the source.
 */

export interface EuAiActFeedItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  publishedDate: string; // ISO 8601
  author: string | null;
  tags: string[];
  source: "EU AI Act Tracker" | "EU AI Office";
  sourceUrl: string;
}

interface FeedCache {
  items: EuAiActFeedItem[];
  fetchedAt: number;
}

let cache: FeedCache | null = null;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

/**
 * Parse an RSS 2.0 XML string and return structured items.
 * Uses regex-based parsing to avoid adding an XML parser dependency.
 */
function parseRss(xml: string): EuAiActFeedItem[] {
  const items: EuAiActFeedItem[] = [];

  // Extract all <item> blocks
  const itemMatches = Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g));

  for (const match of itemMatches) {
    const block = match[1];

    const title = extractTag(block, "title");
    const link = extractTag(block, "link") || extractTag(block, "guid");
    const pubDate = extractTag(block, "pubDate");
    const description = extractTag(block, "description");
    const author = extractTag(block, "dc:creator") || extractTag(block, "author");
    const categories = extractAllTags(block, "category");

    if (!title || !link) continue;

    // Strip HTML from description
    const summary = stripHtml(description ?? "").slice(0, 400).trim();

    // Parse date
    let publishedDate = new Date().toISOString();
    if (pubDate) {
      try {
        publishedDate = new Date(pubDate).toISOString();
      } catch {
        // keep default
      }
    }

    items.push({
      id: link,
      title: stripHtml(title).trim(),
      summary,
      url: link.trim(),
      publishedDate,
      author: author ? stripHtml(author).trim() : null,
      tags: categories.map((c) => stripHtml(c).trim()).filter(Boolean),
      source: "EU AI Act Tracker",
      sourceUrl: "https://artificialintelligenceact.eu",
    });
  }

  return items;
}

function extractTag(xml: string, tag: string): string | null {
  // Handle CDATA sections
  const cdataMatch = xml.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`, "i"));
  if (cdataMatch) return cdataMatch[1];
  const plainMatch = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  if (plainMatch) return plainMatch[1];
  return null;
}

function extractAllTags(xml: string, tag: string): string[] {
  const results: string[] = [];
  const re = new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>|([\\s\\S]*?))<\\/${tag}>`, "gi");
  for (const m of Array.from(xml.matchAll(re))) {
    results.push(m[1] ?? m[2] ?? "");
  }
  return results;
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#8230;/g, "…")
    .replace(/&#038;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Fetch the live EU AI Act RSS feed and return parsed items.
 * Results are cached for 1 hour.
 */
export async function fetchEuAiActLiveFeed(): Promise<EuAiActFeedItem[]> {
  const now = Date.now();

  if (cache && now - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.items;
  }

  try {
    const response = await fetch("https://artificialintelligenceact.eu/feed/", {
      headers: {
        "User-Agent": "HOCS-Platform/1.0 (EU AI Act regulatory intelligence; info@theraicenter.org)",
        Accept: "application/rss+xml, application/xml, text/xml",
      },
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      throw new Error(`RSS fetch failed: ${response.status} ${response.statusText}`);
    }

    const xml = await response.text();
    const items = parseRss(xml).slice(0, 20); // Return max 20 items

    cache = { items, fetchedAt: now };
    return items;
  } catch (err) {
    console.error("[EU AI Act Feed] Fetch error:", err);
    // Return cached data if available, even if stale
    if (cache) return cache.items;
    return [];
  }
}
