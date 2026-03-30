/**
 * Seed script: Community Forum Starter Threads
 * Seeds 5 approved discussion threads to give early users something to engage with.
 *
 * Run: node scripts/seed-forum-threads.mjs
 */

import mysql from "mysql2/promise";
import crypto from "crypto";

const DB_URL = process.env.DATABASE_URL;
if (!DB_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

const conn = await mysql.createConnection(DB_URL);
const now = Math.floor(Date.now() / 1000);

// Each thread is seeded as an approved post from an anonymous "TRAC Team" author token
// The author_token is a deterministic hash so re-runs are idempotent
const TRAC_TOKEN = crypto.createHash("sha256").update("trac-team-seed").digest("hex").slice(0, 64);

const threads = [
  {
    dimension: "conscious_ownership",
    title: "How is your organisation documenting Article 4 AI literacy compliance?",
    body: `With the EU AI Act Article 4 workforce literacy obligation coming into force in August 2026, many governance teams are asking the same question: what does 'documented evidence' actually look like in practice?

We've been working with organisations across financial services, healthcare, and public sector, and the approaches vary widely — from simple training completion logs to full psychometric baseline reports. The challenge is that Article 4 doesn't specify a format; it requires evidence that staff possess 'sufficient AI literacy' for their role.

A few questions to get the conversation going:

**What are you currently using as your Article 4 evidence base?** Training records, competency assessments, something else?

**How are you segmenting by role?** The standard is proportionate to AI exposure — are you treating all staff the same, or differentiating by function?

**Who owns the evidence file?** Is this sitting with HR, Legal, the CAIO, or somewhere else?

Keen to hear what's working and what isn't. The HOCS Gap Analysis PDF is one approach to generating structured evidence — but it's one tool among many, and the governance challenge is bigger than any single instrument.`,
    industry: "cross_sector",
    size_band: "enterprise",
  },
  {
    dimension: "critical_engagement",
    title: "Automation bias in practice: when did your team last push back on an AI recommendation?",
    body: `One of the most consistent findings in HOCS assessments is the gap between what organisations say about human oversight and what actually happens in practice. Critical Engagement scores tend to be lower than expected — even in teams with strong technical AI literacy.

The research on automation bias is clear: people are significantly more likely to accept AI outputs uncritically when the system presents its output with confidence, when they're under time pressure, or when challenging the AI feels socially risky.

I'd like to hear some honest stories from this community:

**When did someone in your organisation last meaningfully push back on an AI recommendation?** Not just flag it, but actually change the outcome?

**What made it possible?** Was it a specific process, a particular person, or just luck?

**What structural changes have you made** — or are considering — to make critical engagement the default rather than the exception?

This isn't about being anti-AI. It's about building the oversight culture that Article 14 of the EU AI Act and ISO 42001 Clause 8.4 both require. The technical controls are only as good as the human behaviour that activates them.`,
    industry: "cross_sector",
    size_band: "large",
  },
  {
    dimension: "conscious_ownership",
    title: "ISO 42001 certification preparation: what's the realistic timeline?",
    body: `We're getting more questions about ISO/IEC 42001:2023 certification timelines, so I wanted to share what we're seeing and hear from others who are further along the journey.

The standard itself is relatively new (published December 2023), and the accredited certification body ecosystem is still maturing. A few observations from organisations we've worked with:

**Typical preparation timelines** range from 6 to 18 months depending on the organisation's starting point, the maturity of existing management system infrastructure (ISO 27001 experience helps significantly), and the scope of AI systems included.

**The human and behavioural layer is consistently the hardest part.** Clauses 6.2 (AI objectives), 7.3 (Awareness), and 8.4 (Human oversight) all require evidence of workforce understanding and accountability — not just documented policies. This is where HOCS-style psychometric evidence becomes relevant, but it's also where most organisations have the least existing documentation.

**Questions for the community:**

Has anyone completed or is currently pursuing ISO 42001 certification? What's been the most challenging clause to evidence?

Are you scoping the full organisation or starting with a specific AI system or business unit?

How are you handling the intersection with GDPR and existing data governance frameworks?`,
    industry: "cross_sector",
    size_band: "enterprise",
  },
  {
    dimension: "critical_engagement",
    title: "Board reporting on AI governance: what does your board actually want to see?",
    body: `There's a significant gap between what governance teams produce for board reporting on AI and what boards actually find useful. We see this repeatedly: technically rigorous reports that don't land, and simplified dashboards that don't give boards the information they need to exercise meaningful oversight.

The EU AI Act and ISO 42001 both create new board-level accountability for AI governance. Directors are increasingly aware they need to be able to demonstrate active oversight — not just receive a quarterly update.

From our experience, boards tend to want three things:

1. **A clear risk picture** — not a list of AI systems, but an honest assessment of where the organisation is most exposed. Cross-dimensional risk patterns (like Silent Automation or Diffused Passivity) are more useful than raw scores.

2. **Evidence of management action** — what has been done since the last report, what is in progress, and what is planned. The action plan is as important as the assessment.

3. **A forward-looking indicator** — are things getting better or worse? Trend data from pulse surveys is more valuable to a board than a single point-in-time assessment.

What's working in your organisation's board reporting? What do your directors ask for that you struggle to provide? And how are you handling the tension between transparency and the risk of creating liability through over-disclosure?`,
    industry: "cross_sector",
    size_band: "enterprise",
  },
  {
    dimension: "conscious_ownership",
    title: "Pulse survey cadence: quarterly, bi-annual, or event-triggered?",
    body: `One of the design decisions in any AI governance monitoring programme is how frequently to re-assess. The HOCS framework recommends quarterly pulse surveys as a default, but we're seeing organisations take quite different approaches depending on their context.

**The case for quarterly:** Governance conditions can shift quickly — a new AI tool deployment, a leadership change, a high-profile AI failure in the sector. Quarterly data gives you early warning of regression and a meaningful longitudinal evidence trail for Article 4 compliance.

**The case for bi-annual:** Respondent fatigue is real. If the pulse survey feels like another compliance checkbox rather than a useful governance tool, completion rates drop and data quality suffers. Some organisations find that bi-annual assessments with richer qualitative follow-up produce better insights than quarterly short-form surveys.

**The case for event-triggered:** Some organisations are moving to a model where pulse surveys are triggered by specific events — a new AI system deployment, a significant change in AI usage patterns, or a risk pattern alert from the platform. This is more resource-intensive to manage but produces more contextually relevant data.

What cadence are you using or planning to use? And how are you maintaining respondent engagement over time — particularly for the dimensions that don't change quickly (like Psychological Safety)?`,
    industry: "cross_sector",
    size_band: "large",
  },
];

console.log("Seeding community forum starter threads...");

for (const thread of threads) {
  const [existing] = await conn.execute(
    "SELECT id FROM community_posts WHERE title = ? LIMIT 1",
    [thread.title]
  );
  if (existing.length > 0) {
    console.log(`  Skipping (exists): ${thread.title.slice(0, 60)}...`);
    continue;
  }
  const [result] = await conn.execute(
    `INSERT INTO community_posts
       (author_token, author_industry, author_size_band, dimension, title, body, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 'approved', ?, ?)`,
    [
      TRAC_TOKEN,
      thread.industry,
      thread.size_band,
      thread.dimension,
      thread.title,
      thread.body,
      now,
      now,
    ]
  );
  console.log(`  Inserted (id=${result.insertId}): ${thread.title.slice(0, 60)}...`);
}

await conn.end();
console.log("\nDone. Forum starter threads seeded.");
