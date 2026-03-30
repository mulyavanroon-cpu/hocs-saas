/**
 * Seed script: EU AI Act Readiness for Governance Professionals
 * Learning Pathway — 5 modules aligned to Critical Engagement and Conscious Ownership
 *
 * Run: node scripts/seed-learning-pathway.mjs
 *
 * Schema notes:
 *  - learning_modules: id (auto_increment int), published_at (int unix ms), created_at (int unix ms)
 *  - learning_pathways: id (auto_increment int), module_ids (text JSON array of ints), published_at (int), created_at (int)
 */

import mysql from "mysql2/promise";

const DB_URL = process.env.DATABASE_URL;
if (!DB_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

const conn = await mysql.createConnection(DB_URL);
const now = Math.floor(Date.now() / 1000);

// ── Module definitions ────────────────────────────────────────────────────────

const moduleDefs = [
  {
    title: "Understanding the EU AI Act: What Governance Professionals Need to Know",
    description:
      "A structured overview of Regulation (EU) 2024/1689 — its scope, risk tiers, key obligations, and enforcement timeline. Focused on what the Act requires from people, not just systems.",
    dimension: "critical_engagement",
    estimated_minutes: 20,
    sort_order: 1,
    content_blocks: JSON.stringify([
      {
        type: "text",
        heading: "What is the EU AI Act?",
        body: "The EU AI Act (Regulation (EU) 2024/1689) is the world's first comprehensive legal framework for artificial intelligence. It entered into force on 1 August 2024, with obligations applying in phases through to August 2026 and beyond. The Act applies to providers, deployers, importers, and distributors of AI systems in the EU — regardless of where those systems are developed.",
      },
      {
        type: "text",
        heading: "The Risk-Based Approach",
        body: "The Act classifies AI systems into four risk tiers: Unacceptable Risk (prohibited), High Risk (subject to conformity assessment and registration), Limited Risk (transparency obligations only), and Minimal Risk (no specific obligations). Most enterprise AI tools fall into the Limited or High Risk categories. Understanding which tier your organisation's AI systems occupy is the first step in governance planning.",
      },
      {
        type: "text",
        heading: "Article 4: The Workforce Literacy Obligation",
        body: "Article 4 requires that providers and deployers of AI systems ensure their staff possess sufficient AI literacy — defined as 'skills, knowledge and understanding' to use AI systems responsibly. This is not a one-off training exercise; it implies ongoing assessment and documented evidence of literacy levels across the workforce. HOCS is designed specifically to generate this evidence.",
      },
      {
        type: "text",
        heading: "Key Enforcement Dates",
        body: "Prohibited AI practices: 2 February 2025. GPAI model obligations (including Article 50 transparency): 2 August 2025. High-risk AI system obligations: 2 August 2026. Article 4 literacy obligations: 2 August 2026. General-purpose AI transparency (Article 50): 2 August 2026.",
      },
      {
        type: "reflection",
        heading: "Reflection",
        prompt:
          "Which AI systems in your organisation are most likely to fall into the High Risk or Limited Risk categories? Who currently has oversight responsibility for those systems?",
      },
    ]),
  },
  {
    title: "Article 4 in Practice: Documenting AI Literacy in Your Organisation",
    description:
      "How to interpret Article 4's workforce literacy obligation, what 'sufficient AI literacy' means in practice, and how to build a documented evidence base that satisfies regulators and certification bodies.",
    dimension: "conscious_ownership",
    estimated_minutes: 25,
    sort_order: 2,
    content_blocks: JSON.stringify([
      {
        type: "text",
        heading: "What Does 'Sufficient AI Literacy' Mean?",
        body: "The Act does not define a minimum literacy standard — it requires literacy to be 'sufficient' for the role and context. For a frontline employee using an AI-assisted scheduling tool, literacy means understanding what the system does and when to escalate concerns. For a compliance officer, it means understanding risk classification, bias risks, and oversight obligations. The standard is proportionate to the role's exposure to AI systems.",
      },
      {
        type: "text",
        heading: "The Three Components of Documented Literacy",
        body: "Regulators and certification bodies will look for three things: (1) a baseline assessment of current literacy levels across the workforce, (2) a gap analysis identifying where literacy is insufficient relative to role requirements, and (3) a remediation plan with evidence of action taken. HOCS generates all three in a single assessment cycle.",
      },
      {
        type: "text",
        heading: "Common Mistakes to Avoid",
        body: "Treating Article 4 as a one-off training exercise. Relying on completion certificates rather than demonstrated understanding. Failing to segment literacy data by role and AI exposure level. Using generic AI literacy tests that do not measure the attitudinal and behavioural dimensions the Act is concerned with. Documenting training but not outcomes.",
      },
      {
        type: "text",
        heading: "The Role of Conscious Ownership",
        body: "HOCS's Conscious Ownership dimension measures the degree to which individuals feel personally accountable for the AI decisions made in their name. Low Conscious Ownership scores are a leading indicator of Article 4 non-compliance risk — they suggest that even where technical literacy exists, the psychological ownership required for responsible use is absent.",
      },
      {
        type: "reflection",
        heading: "Reflection",
        prompt:
          "How does your organisation currently document AI literacy? Is there a clear owner for the Article 4 evidence base? What would a regulator find if they asked to see it today?",
      },
    ]),
  },
  {
    title: "Critical Engagement with AI: Moving Beyond Automation Bias",
    description:
      "Why the human tendency to over-trust AI outputs is the most significant governance risk in most organisations — and how to build a culture of structured scepticism without creating paralysis.",
    dimension: "critical_engagement",
    estimated_minutes: 20,
    sort_order: 3,
    content_blocks: JSON.stringify([
      {
        type: "text",
        heading: "Automation Bias: The Invisible Governance Risk",
        body: "Automation bias is the tendency to favour suggestions from automated systems over contradictory information from other sources, even when the automated system is demonstrably wrong. Research consistently shows that people are more likely to accept AI outputs uncritically when they are presented confidently, when the person is under time pressure, or when the AI system is perceived as authoritative. In AI governance terms, automation bias is the mechanism by which 'Silent Automation' risk patterns emerge.",
      },
      {
        type: "text",
        heading: "What Critical Engagement Looks Like in Practice",
        body: "Critical engagement is not scepticism for its own sake. It is the disciplined habit of asking: What is this AI system optimising for? What data was it trained on? What are the known failure modes? Who bears the consequences if it is wrong? These questions should be embedded in the workflow, not reserved for post-incident reviews. High Critical Engagement scores in HOCS correlate with lower rates of unchallenged AI error escalation.",
      },
      {
        type: "text",
        heading: "ISO 42001 Clause 8.4: Human Oversight",
        body: "ISO 42001:2023 Clause 8.4 requires organisations to establish processes for human oversight of AI systems — specifically, mechanisms for humans to intervene, override, or escalate AI decisions. Critical Engagement is the attitudinal prerequisite for effective human oversight: without a workforce that actively questions AI outputs, Clause 8.4 controls become procedural theatre rather than genuine safeguards.",
      },
      {
        type: "text",
        heading: "Building Structured Scepticism",
        body: "Effective interventions for low Critical Engagement include: pre-mortem exercises (asking 'how could this AI decision be wrong?' before acting on it), structured verification protocols for high-stakes AI outputs, psychological safety training that makes it safe to challenge AI recommendations, and regular calibration exercises where teams compare AI outputs to human judgement.",
      },
      {
        type: "reflection",
        heading: "Reflection",
        prompt:
          "Think of the last time an AI system produced an output that was acted upon in your organisation. Was it questioned? By whom? What would have needed to be different for someone to push back?",
      },
    ]),
  },
  {
    title: "ISO/IEC 42001:2023 for Governance Professionals: Clauses That Matter",
    description:
      "A focused guide to the ISO 42001 clauses most relevant to workforce governance — Clauses 6.2, 7.3, and 8.4 — and how HOCS's five dimensions map to each requirement.",
    dimension: "conscious_ownership",
    estimated_minutes: 30,
    sort_order: 4,
    content_blocks: JSON.stringify([
      {
        type: "text",
        heading: "What ISO 42001 Is — and Is Not",
        body: "ISO/IEC 42001:2023 is an AI Management System standard, not a technical standard. It specifies requirements for establishing, implementing, maintaining, and continually improving an AI management system within an organisation. Crucially, it is a management system standard in the tradition of ISO 9001 and ISO 27001 — it is about governance processes, accountability structures, and documented evidence, not about the technical performance of AI models. This is why the human and behavioural dimensions HOCS measures are directly relevant to conformity.",
      },
      {
        type: "text",
        heading: "Clause 6.2: AI Objectives and Planning",
        body: "Clause 6.2 requires organisations to establish measurable AI objectives consistent with their AI policy, and to plan how those objectives will be achieved. For workforce governance, this means setting explicit literacy targets, defining what 'sufficient AI literacy' means for each role category, and documenting the plan for achieving and maintaining those targets. HOCS's baseline assessment and gap analysis directly support the evidence requirements of Clause 6.2.",
      },
      {
        type: "text",
        heading: "Clause 7.3: Awareness",
        body: "Clause 7.3 requires that persons doing work under the organisation's control are aware of the AI policy, their contribution to the effectiveness of the AI management system, and the implications of not conforming with requirements. This is not a training completion requirement — it is an awareness and understanding requirement. HOCS's attitudinal dimensions (particularly Conscious Ownership and Psychological Safety) are the most direct measures of whether Clause 7.3 awareness is genuinely present.",
      },
      {
        type: "text",
        heading: "Clause 8.4: Human Oversight of AI Systems",
        body: "Clause 8.4 requires organisations to establish and implement processes for human oversight of AI systems — including mechanisms for humans to monitor, intervene, override, or escalate AI decisions. The clause requires that these processes are documented, that responsibilities are assigned, and that the effectiveness of oversight is monitored. HOCS's Critical Engagement and Psychological Safety dimensions are the behavioural prerequisites for effective Clause 8.4 implementation.",
      },
      {
        type: "text",
        heading: "HOCS Does Not Provide Certification",
        body: "It is important to be clear: HOCS generates the behavioural and attitudinal evidence that supports your organisation's certification preparation. It does not provide ISO 42001 certification, does not constitute a conformity assessment, and is not a substitute for engagement with an accredited certification body. The Gap Analysis PDF HOCS generates is a structured self-assessment tool — a starting point for certification preparation, not an end point.",
      },
      {
        type: "reflection",
        heading: "Reflection",
        prompt:
          "Which of Clauses 6.2, 7.3, and 8.4 represents the most significant gap in your organisation's current AI governance posture? What evidence would you need to demonstrate conformity to a certification body today?",
      },
    ]),
  },
  {
    title: "Building an AI Governance Action Plan: From HOCS Scores to Structured Intervention",
    description:
      "How to translate HOCS dimension scores and risk pattern alerts into a prioritised, evidence-based governance action plan — with owners, timelines, and measurable outcomes.",
    dimension: "conscious_ownership",
    estimated_minutes: 25,
    sort_order: 5,
    content_blocks: JSON.stringify([
      {
        type: "text",
        heading: "From Diagnosis to Action",
        body: "An HOCS assessment produces a five-dimension profile, a risk pattern analysis, and an AI-generated narrative interpretation. The question governance professionals most frequently ask is: 'What do we do now?' This module provides a structured approach to translating assessment outputs into a prioritised action plan that can be presented to a board, a compliance team, or a certification body.",
      },
      {
        type: "text",
        heading: "Prioritisation: Where to Start",
        body: "Not all dimension gaps are equally urgent. Prioritisation should be based on three factors: (1) severity — how far below the Established threshold (score < 171) is the dimension? (2) risk pattern involvement — is the dimension implicated in a detected risk pattern? (3) regulatory exposure — does the dimension map to an ISO 42001 clause or EU AI Act obligation that is approaching enforcement? Dimensions that score in the Developing range (50–110) and are implicated in a risk pattern should be addressed first.",
      },
      {
        type: "text",
        heading: "Intervention Types",
        body: "HOCS's intervention library maps to three types of action: Structural interventions change the organisational conditions (policies, processes, accountability structures) that shape AI behaviour. Developmental interventions build individual capacity through training, coaching, and practice. Cultural interventions address the shared norms and psychological safety conditions that determine whether structural and developmental changes are actually adopted. Effective action plans typically combine all three types.",
      },
      {
        type: "text",
        heading: "Ownership and Accountability",
        body: "Every action in the plan should have a named owner, a due date, and a measurable success criterion. The owner should be the person with the authority and resources to implement the action — not just the person who identified the gap. For board-level reporting, action plans should be summarised in a one-page format showing dimension scores, priority actions, owners, and next assessment date.",
      },
      {
        type: "text",
        heading: "Monitoring Progress with Pulse Surveys",
        body: "HOCS's Pulse Survey module enables quarterly re-assessment using a shorter instrument. This allows organisations to track whether interventions are having the intended effect on dimension scores, to detect regression early, and to generate a longitudinal evidence trail that demonstrates ongoing commitment to Article 4 compliance and ISO 42001 Clause 10 (Improvement) requirements.",
      },
      {
        type: "reflection",
        heading: "Reflection",
        prompt:
          "If you were presenting your organisation's AI governance action plan to the board next month, what would be the three most important actions you would include? Who would own each one? How would you measure success?",
      },
    ]),
  },
];

// ── Insert modules ────────────────────────────────────────────────────────────

console.log("Seeding learning modules...");
const insertedIds = [];

for (const mod of moduleDefs) {
  const [existing] = await conn.execute(
    "SELECT id FROM learning_modules WHERE title = ? LIMIT 1",
    [mod.title]
  );
  if (existing.length > 0) {
    console.log(`  Skipping (exists): ${mod.title}`);
    insertedIds.push(existing[0].id);
    continue;
  }
  const [result] = await conn.execute(
    `INSERT INTO learning_modules
       (title, description, dimension, estimated_minutes, content_blocks, sort_order, published_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      mod.title,
      mod.description,
      mod.dimension,
      mod.estimated_minutes,
      mod.content_blocks,
      mod.sort_order,
      now,
      now,
    ]
  );
  insertedIds.push(result.insertId);
  console.log(`  Inserted (id=${result.insertId}): ${mod.title}`);
}

// ── Insert pathway ────────────────────────────────────────────────────────────

console.log("\nSeeding learning pathway...");

const pathwayTitle = "EU AI Act Readiness for Governance Professionals";
const [existingPathway] = await conn.execute(
  "SELECT id FROM learning_pathways WHERE title = ? LIMIT 1",
  [pathwayTitle]
);

if (existingPathway.length > 0) {
  console.log(`  Skipping (exists): ${pathwayTitle}`);
} else {
  const [result] = await conn.execute(
    `INSERT INTO learning_pathways
       (title, description, dimensions, module_ids, target_role, estimated_minutes, published_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      pathwayTitle,
      "A structured five-module learning pathway for compliance officers, HR leaders, and governance professionals preparing their organisations for EU AI Act Article 4 obligations and ISO/IEC 42001:2023 certification preparation. Aligned to HOCS's Critical Engagement and Conscious Ownership dimensions.",
      JSON.stringify(["critical_engagement", "conscious_ownership"]),
      JSON.stringify(insertedIds),
      "manager",
      120,
      now,
      now,
    ]
  );
  console.log(`  Inserted pathway (id=${result.insertId}): ${pathwayTitle}`);
}

await conn.end();
console.log("\nDone. Learning pathway seeded successfully.");
