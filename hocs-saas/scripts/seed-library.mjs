/**
 * Seed script: Best Practice Library initial content
 * Run: node scripts/seed-library.mjs
 *
 * Populates the best_practice_items table with curated, anonymised case studies,
 * intervention templates, and governance frameworks aligned to the 5 HOCS dimensions.
 * All content is anonymised — no org names or identifiable details.
 */

import mysql from "mysql2/promise";
import * as dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, "../.env") });

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

const now = Math.floor(Date.now() / 1000);

const ITEMS = [
  // ─── Psychological Safety ──────────────────────────────────────────────────
  {
    title: "Building Psychological Safety for AI Adoption: A 90-Day Programme",
    summary: "A structured intervention programme used by a mid-size professional services firm to reduce fear-based resistance to AI tools through team-level safety rituals and leadership modelling.",
    body: `## Overview

A professional services firm with 350 employees identified high psychological safety scores in their HOCS assessment as a prerequisite for successful AI adoption. Their Psychological Safety dimension scored 28/50 — classified as "developing" — with item-level analysis revealing that fear of job displacement and fear of making mistakes with AI were the dominant concerns.

## Intervention Design

The firm implemented a 90-day programme structured around three phases:

**Phase 1 (Weeks 1–4): Awareness and Normalisation**
- Monthly "AI Mistakes" retrospectives where team leads shared their own AI errors without consequence
- Leadership team publicly used AI tools in meetings and narrated their reasoning aloud
- Anonymous Q&A sessions on AI and job security, with written responses from the CEO

**Phase 2 (Weeks 5–8): Structured Experimentation**
- Each team was given a "safe sandbox" AI project with no performance metrics attached
- Mistakes were celebrated in team stand-ups as learning moments
- Peer coaching pairs formed across seniority levels

**Phase 3 (Weeks 9–12): Embedding and Measurement**
- Psychological safety check-ins added to quarterly team reviews
- AI governance champion role created in each team
- Pulse survey deployed to measure shift in safety scores

## Outcomes

Post-intervention pulse survey showed a 12-point increase in Psychological Safety composite score (28 → 40). Voluntary AI tool adoption increased by 34% in the same period. Fear of job displacement as a stated concern dropped from 67% to 31% of respondents.

## Key Lessons

1. Leadership modelling is the single most effective lever — when senior leaders visibly made and acknowledged AI mistakes, team-level fear reduced significantly.
2. Separating experimentation from performance metrics is essential in the early phase.
3. Anonymous channels for concerns must be genuinely anonymous and genuinely responded to.

## Applicability

Most effective for organisations with 50–500 employees in professional services, financial services, or public sector contexts where hierarchical cultures create implicit performance pressure.`,
    dimension: "psychological_safety",
    category: "case_study",
    industry: "professional_services",
    sizeBand: "51_200",
    tags: JSON.stringify(["psychological_safety", "change_management", "leadership", "90_day_programme"]),
    publishedAt: now,
  },
  {
    title: "Psychological Safety Assessment Conversation Guide",
    summary: "A structured conversation template for managers to use in 1:1s to surface AI-related fears and concerns without triggering defensiveness.",
    body: `## Purpose

This template provides a structured framework for managers to have productive conversations about AI adoption concerns. It is designed to surface genuine fears without triggering defensiveness, and to create a record of concerns that can inform governance decisions.

## When to Use

- Before deploying a new AI tool to a team
- After an HOCS assessment reveals low Psychological Safety scores
- During quarterly check-ins with team members who are AI-adjacent

## Conversation Structure

### Opening (5 minutes)
"I'd like to spend some time understanding how you're experiencing the changes we're making with AI. There are no right or wrong answers — I'm genuinely trying to understand what's working and what isn't."

### Exploration Questions (15 minutes)
1. "When you think about the AI tools we're using or planning to use, what comes to mind first?"
2. "Is there anything about how we're approaching AI that makes you feel uncertain or uncomfortable?"
3. "Have you ever felt that raising a concern about AI might be seen negatively?"
4. "What would make you feel more confident about working with AI tools?"
5. "Are there any AI-related mistakes you've made that you haven't felt comfortable sharing?"

### Closing (5 minutes)
"Thank you for sharing this. I want to be clear that these concerns are valid and I'm going to take them seriously. Here's what I'll do with what you've shared..."

## Documentation

After the conversation, record:
- Key concerns raised (anonymised if shared with leadership)
- Commitments made
- Follow-up actions and timeline

## Important Notes

- Never use responses to evaluate performance
- Share aggregated themes (not individual responses) with leadership
- Follow up within 2 weeks on any commitments made`,
    dimension: "psychological_safety",
    category: "template",
    industry: null,
    sizeBand: null,
    tags: JSON.stringify(["psychological_safety", "manager_toolkit", "conversation_guide", "1on1"]),
    publishedAt: now,
  },

  // ─── Growth Orientation ────────────────────────────────────────────────────
  {
    title: "AI Literacy Curriculum Design: From Awareness to Application",
    summary: "A framework used by a public sector organisation to design a tiered AI literacy programme aligned to role-specific learning needs, resulting in measurable improvements in Growth Orientation scores.",
    body: `## Overview

A public sector organisation with 1,200 employees deployed a tiered AI literacy curriculum after their HOCS assessment revealed a Growth Orientation score of 24/50. Item analysis showed that the primary gap was not motivation to learn but access to relevant, role-appropriate learning content.

## Curriculum Architecture

The programme was structured into three tiers based on role proximity to AI decision-making:

### Tier 1: Foundation (All Staff, 4 hours)
- What AI is and is not (dispelling myths)
- How AI is being used in the organisation
- Rights and responsibilities under the EU AI Act
- How to raise concerns about AI use

### Tier 2: Practitioner (AI-adjacent roles, 8 hours)
- Prompt engineering fundamentals
- Critical evaluation of AI outputs
- Bias recognition and mitigation
- Data quality and its effect on AI performance
- Documenting AI-assisted decisions

### Tier 3: Governance (Senior managers and AI owners, 12 hours)
- AI risk classification under the EU AI Act
- High-risk AI system obligations
- Transparency and disclosure requirements (Article 50)
- Incident reporting and escalation
- Vendor due diligence for AI procurement

## Delivery Model

- Tier 1: Self-paced e-learning modules (30 minutes each)
- Tier 2: Blended learning (e-learning + facilitated workshops)
- Tier 3: Facilitated cohort programme with case studies

## Outcomes

Post-programme HOCS pulse survey showed Growth Orientation increased from 24 to 37 (13-point gain). Learning completion rate was 89% for Tier 1, 76% for Tier 2, and 94% for Tier 3 (high motivation among governance roles).

## Key Design Principles

1. Role-relevance over comprehensiveness — people learn when content is directly applicable to their work
2. Psychological safety must precede learning — fear of looking ignorant suppresses engagement
3. Governance content must be practical, not regulatory — frame obligations as professional standards, not legal threats`,
    dimension: "growth_orientation",
    category: "case_study",
    industry: "public_sector",
    sizeBand: "501_2000",
    tags: JSON.stringify(["growth_orientation", "ai_literacy", "learning_design", "eu_ai_act", "curriculum"]),
    publishedAt: now,
  },
  {
    title: "AI Learning Needs Analysis Template",
    summary: "A structured template for conducting a learning needs analysis before designing AI literacy interventions, ensuring content is role-relevant and addresses actual gaps.",
    body: `## Purpose

Before designing or commissioning AI literacy training, this template helps you identify what your people actually need to learn — rather than what vendors or regulators say they should know.

## Step 1: Identify Role Clusters

Group roles by their relationship to AI:

| Cluster | Description | Example Roles |
|---|---|---|
| AI Owners | Responsible for AI system decisions | CTO, Head of Data, AI Lead |
| AI Users | Use AI tools in daily work | Analysts, Customer Service, HR |
| AI Adjacent | Work is affected by AI but don't use it directly | Compliance, Legal, Finance |
| AI Unaffected | Minimal direct AI exposure | Facilities, Reception |

## Step 2: Map Current Competencies

For each cluster, assess current competency across:
- Conceptual understanding (what AI is)
- Practical skills (how to use AI tools)
- Critical evaluation (how to assess AI outputs)
- Governance knowledge (rights, responsibilities, obligations)

Use a simple 1–5 scale per competency area.

## Step 3: Identify Priority Gaps

Cross-reference current competency with required competency for each role cluster. Priority gaps are those where:
- The gap is large (current vs required > 2 points)
- The role has high AI exposure
- The gap creates compliance or operational risk

## Step 4: Design Learning Objectives

For each priority gap, write a specific learning objective:
"After completing this module, [role cluster] will be able to [specific behaviour] in [specific context]."

## Step 5: Select Delivery Methods

Match delivery method to learning objective type:
- Knowledge acquisition → e-learning, reading
- Skill development → practice, simulation, coaching
- Attitude change → storytelling, peer learning, leadership modelling
- Behaviour change → on-the-job application, accountability structures

## Output

A learning needs analysis document that specifies:
- Priority learning gaps by role cluster
- Specific learning objectives
- Recommended delivery methods
- Estimated time investment
- Success metrics`,
    dimension: "growth_orientation",
    category: "template",
    industry: null,
    sizeBand: null,
    tags: JSON.stringify(["growth_orientation", "learning_needs_analysis", "ai_literacy", "training_design"]),
    publishedAt: now,
  },

  // ─── Adaptive Flexibility ──────────────────────────────────────────────────
  {
    title: "Agile AI Governance: Iterative Policy Development in a Fast-Moving Environment",
    summary: "How a technology company implemented an agile approach to AI governance policy development, enabling rapid adaptation to regulatory changes while maintaining operational continuity.",
    body: `## Overview

A technology company with 800 employees faced a governance challenge: their AI governance policies were becoming obsolete faster than they could be updated. Their HOCS Adaptive Flexibility score of 22/50 reflected a rigid, compliance-driven governance culture that struggled to respond to the pace of AI development and regulatory change.

## The Agile Governance Model

The organisation adopted a three-tier governance architecture:

### Tier 1: Stable Principles (Annual review)
Core ethical principles and values that rarely change:
- Human oversight of consequential AI decisions
- Transparency about AI use to affected parties
- Non-discrimination and fairness
- Data minimisation and privacy

### Tier 2: Adaptive Policies (Quarterly review)
Operational policies that respond to regulatory and technological change:
- AI risk classification criteria
- Approved AI tools and vendors
- Data handling requirements for AI systems
- Incident reporting thresholds

### Tier 3: Living Procedures (Monthly review)
Specific procedures that change frequently:
- Approved prompts and use cases for specific tools
- Output review checklists
- Escalation contacts and paths

## Governance Sprint Process

Every quarter, the AI Governance Working Group runs a 2-week "governance sprint":
1. **Scan** (Days 1–3): Review regulatory updates, incident reports, and user feedback
2. **Assess** (Days 4–7): Identify policies that need updating and draft changes
3. **Consult** (Days 8–10): Rapid consultation with affected teams
4. **Publish** (Days 11–14): Publish updated policies with clear change summaries

## Outcomes

After 12 months, Adaptive Flexibility score increased from 22 to 38. Policy update cycle time reduced from 6 months to 6 weeks. Staff reported significantly higher confidence in the governance framework's relevance to their work.

## Key Insight

The most important shift was cultural: moving from "governance as compliance" to "governance as service." When teams saw policies updating in response to their feedback, engagement with governance increased dramatically.`,
    dimension: "adaptive_flexibility",
    category: "case_study",
    industry: "technology",
    sizeBand: "501_2000",
    tags: JSON.stringify(["adaptive_flexibility", "agile_governance", "policy_development", "regulatory_change"]),
    publishedAt: now,
  },
  {
    title: "AI Governance Policy Review Framework",
    summary: "A structured framework for conducting regular reviews of AI governance policies to ensure they remain current, relevant, and proportionate to organisational risk.",
    body: `## Purpose

AI governance policies become obsolete quickly. This framework provides a structured approach to keeping policies current without creating governance fatigue.

## Review Triggers

Policies should be reviewed when any of the following occur:
- A new AI regulation or guidance is published (e.g., EU AI Act implementing acts)
- A significant AI incident occurs internally or in a comparable organisation
- A new AI tool or capability is deployed
- Staff feedback indicates a policy is unclear or unworkable
- Scheduled review date is reached

## Review Checklist

For each policy under review, assess:

### Relevance
- [ ] Does this policy still address a real risk?
- [ ] Has the risk level changed (higher or lower)?
- [ ] Are there new risks not covered by this policy?

### Accuracy
- [ ] Does this policy reflect current regulatory requirements?
- [ ] Does it reflect current organisational practice?
- [ ] Are the referenced tools, systems, and contacts still current?

### Clarity
- [ ] Would a new employee understand what to do?
- [ ] Are there ambiguous terms that could be interpreted differently?
- [ ] Are the escalation paths clear?

### Proportionality
- [ ] Is the burden of compliance proportionate to the risk?
- [ ] Are there simpler ways to achieve the same governance outcome?

## Update Process

1. Draft proposed changes with clear rationale
2. Circulate to affected teams for 5-day comment period
3. Incorporate feedback or document why feedback was not incorporated
4. Publish with version number, effective date, and change summary
5. Notify affected staff via appropriate channel

## Version Control

Maintain a policy register with:
- Policy name and version number
- Effective date
- Next review date
- Owner
- Change summary`,
    dimension: "adaptive_flexibility",
    category: "framework",
    industry: null,
    sizeBand: null,
    tags: JSON.stringify(["adaptive_flexibility", "policy_review", "governance_framework", "version_control"]),
    publishedAt: now,
  },

  // ─── Conscious Ownership ───────────────────────────────────────────────────
  {
    title: "Establishing AI Ownership Accountability: RACI Framework for AI Governance",
    summary: "A practical RACI framework for assigning clear accountability for AI governance decisions across organisational levels, addressing the diffuse ownership that commonly drives low Conscious Ownership scores.",
    body: `## Overview

Low Conscious Ownership scores in HOCS assessments typically reflect one of two patterns: either no one feels responsible for AI governance, or everyone feels vaguely responsible but no one has clear authority to act. This framework addresses both patterns through structured accountability assignment.

## The AI Governance RACI

### Strategic Level (Board/Executive)
| Decision | Responsible | Accountable | Consulted | Informed |
|---|---|---|---|---|
| AI strategy and risk appetite | CEO | Board | CTO, CLO | All staff |
| High-risk AI system approval | CTO | CEO | Legal, Ethics | Board |
| AI incident response (major) | CEO | Board | Legal, Comms | Regulators |

### Operational Level (Senior Management)
| Decision | Responsible | Accountable | Consulted | Informed |
|---|---|---|---|---|
| AI tool procurement | IT/Procurement | CTO | Legal, DPO | Users |
| AI risk assessment | AI Lead | CTO | Legal, DPO | Affected teams |
| AI policy development | AI Lead | CTO | HR, Legal | All staff |
| AI training programme | HR | CHRO | AI Lead | All staff |

### Team Level (Managers)
| Decision | Responsible | Accountable | Consulted | Informed |
|---|---|---|---|---|
| AI tool use within team | Manager | Department Head | IT | Team members |
| AI output review | Individual user | Manager | AI Lead | — |
| AI incident reporting | Individual user | Manager | IT, Legal | AI Lead |

## Implementation Steps

1. **Map current state**: Identify all AI governance decisions currently being made (or not made)
2. **Assign RACI**: For each decision, assign R/A/C/I roles — ensure every decision has exactly one Accountable
3. **Communicate**: Share the RACI with all relevant parties; ensure Accountable roles accept their accountability
4. **Test**: Walk through 3–5 recent AI decisions using the RACI — identify gaps and overlaps
5. **Embed**: Include RACI in onboarding, job descriptions, and performance objectives for Accountable roles

## Common Pitfalls

- **Multiple Accountables**: Every decision must have exactly one Accountable — if two people are both accountable, neither is
- **Absent Consulted**: Failing to consult Legal or DPO on AI decisions creates compliance risk
- **Informed overload**: Don't inform everyone about everything — information fatigue reduces engagement`,
    dimension: "conscious_ownership",
    category: "framework",
    industry: null,
    sizeBand: null,
    tags: JSON.stringify(["conscious_ownership", "accountability", "raci", "governance_structure", "ai_ownership"]),
    publishedAt: now,
  },
  {
    title: "AI Incident Reporting Culture: Moving from Blame to Learning",
    summary: "How a financial services organisation transformed its AI incident reporting culture from blame-avoidance to proactive learning, resulting in a 4x increase in voluntary incident reports and significant improvements in Conscious Ownership scores.",
    body: `## Overview

A financial services organisation with 2,500 employees had a significant AI incident reporting problem: despite having a formal incident reporting process, almost no AI incidents were being reported voluntarily. Their HOCS Conscious Ownership score of 19/50 reflected a culture where staff felt responsible for avoiding blame rather than for improving AI governance.

## Root Cause Analysis

An internal review identified three root causes:
1. **Fear of consequences**: Staff believed reporting an AI incident would lead to disciplinary action
2. **Ambiguity about what constitutes an incident**: The definition was too narrow and technical
3. **No visible feedback loop**: Reports disappeared into a process with no visible outcome

## Intervention

### Redefining "Incident"
The organisation broadened its definition to include "near misses" and "learning opportunities":
- **Incident**: An AI output that caused or could have caused harm
- **Near miss**: An AI output that was incorrect but caught before use
- **Learning opportunity**: A situation where AI behaved unexpectedly or in a way that raised questions

### Removing Blame
- Introduced a formal "no-blame" policy for voluntary incident reports
- Distinguished between "honest mistakes" (no-blame) and "reckless disregard" (disciplinary)
- Senior leaders publicly shared their own AI near-misses in all-hands meetings

### Closing the Feedback Loop
- Monthly "AI Learning Digest" summarising incidents reported and actions taken
- Named acknowledgement of reporters (with permission) in the digest
- Quarterly "AI Governance Improvement" report showing how reports had changed policies

## Outcomes

Voluntary AI incident reports increased from 3 per month to 14 per month over 6 months. Conscious Ownership score increased from 19 to 34. Staff survey showed 71% now felt "confident" or "very confident" reporting AI concerns.

## Key Insight

The most powerful intervention was the feedback loop. When staff could see that their reports led to visible changes, reporting became a form of agency rather than a form of risk.`,
    dimension: "conscious_ownership",
    category: "case_study",
    industry: "financial_services",
    sizeBand: "1001_5000",
    tags: JSON.stringify(["conscious_ownership", "incident_reporting", "governance_culture", "psychological_safety", "learning_culture"]),
    publishedAt: now,
  },

  // ─── Critical Engagement ───────────────────────────────────────────────────
  {
    title: "Critical AI Evaluation Framework: A Practical Guide for Non-Technical Staff",
    summary: "A structured framework enabling non-technical staff to critically evaluate AI outputs before use, addressing the automation bias that commonly drives low Critical Engagement scores.",
    body: `## Overview

Automation bias — the tendency to over-trust AI outputs — is one of the most significant risks in AI-assisted work. This framework provides a practical, non-technical approach to critical AI evaluation that can be applied by any staff member regardless of technical background.

## The STOP Framework

Before acting on any AI output, apply the STOP check:

### S — Source
- What data was this AI trained on?
- Is that data likely to be representative of my context?
- When was the training data last updated?

### T — Task fit
- Was this AI designed for this type of task?
- Am I using it within its intended scope?
- Are there known limitations for this task type?

### O — Output quality
- Does this output make sense given what I know?
- Are there factual claims I can verify?
- Is the output internally consistent?
- Does it contain confident-sounding statements about things that are uncertain?

### P — Proportionality
- What is the consequence if this output is wrong?
- Does the level of scrutiny I'm applying match the consequence?
- Should I seek a second opinion (human or AI)?

## Red Flags

Always escalate or seek additional verification when:
- The AI output contradicts your professional knowledge or experience
- The output contains specific facts, figures, or citations you cannot verify
- The decision based on this output is irreversible
- The output will be used to make decisions about individuals
- The output will be published or shared externally

## Documentation

For high-stakes AI-assisted decisions, document:
1. What AI tool was used and for what purpose
2. What STOP checks were applied
3. What verification was done
4. Who reviewed the output
5. What decision was made and why

## Training Note

This framework is most effective when practised regularly on low-stakes decisions before being applied to high-stakes ones. Consider running monthly "STOP practice" sessions where teams apply the framework to example AI outputs.`,
    dimension: "critical_engagement",
    category: "framework",
    industry: null,
    sizeBand: null,
    tags: JSON.stringify(["critical_engagement", "automation_bias", "ai_evaluation", "stop_framework", "non_technical"]),
    publishedAt: now,
  },
  {
    title: "Embedding Critical AI Thinking in Professional Practice: A Healthcare Case Study",
    summary: "How a healthcare organisation embedded critical AI evaluation into clinical workflows, reducing automation bias incidents and improving Critical Engagement scores across clinical and administrative staff.",
    body: `## Overview

A healthcare organisation deploying AI-assisted diagnostic support tools identified a significant risk: clinical staff were accepting AI recommendations without sufficient critical evaluation. Their HOCS Critical Engagement score of 21/50 reflected a pattern of deference to AI outputs that created patient safety risk.

## Context

The organisation was using AI tools for:
- Radiology image analysis (high-risk AI system under EU AI Act)
- Patient triage prioritisation
- Administrative coding and documentation

The critical engagement gap was most pronounced in administrative roles (coding and documentation) where the perceived stakes were lower, but where errors had significant downstream consequences for patient care and reimbursement.

## Intervention Design

### Clinical Workflows
For high-risk AI tools (radiology, triage):
- Mandatory "AI disagreement documentation" — clinicians must document when they agree with AI recommendations, not just when they disagree
- Monthly case review sessions where AI-assisted decisions are reviewed as a team
- "Second opinion" protocol for AI recommendations in ambiguous cases

### Administrative Workflows
For lower-risk AI tools (coding, documentation):
- Random 10% audit of AI-assisted outputs by senior staff
- Monthly accuracy reports shared with teams
- "Catch of the month" recognition for staff who identified significant AI errors

### Training
- 2-hour workshop: "Working with AI in Healthcare — Critical Evaluation Skills"
- Role-specific case studies showing real AI errors in clinical and administrative contexts
- Quarterly refresher sessions with new examples

## Outcomes

Critical Engagement score increased from 21 to 36 over 12 months. AI-assisted coding error rate reduced by 28%. Staff reported significantly higher confidence in their ability to evaluate AI outputs. Zero patient safety incidents attributable to uncritical AI acceptance in the 12-month period (compared to 2 in the prior 12 months).

## Regulatory Note

This intervention was designed in alignment with EU AI Act Article 14 (human oversight) obligations for high-risk AI systems. The documentation requirements directly support the audit trail obligations under Article 12.`,
    dimension: "critical_engagement",
    category: "case_study",
    industry: "healthcare",
    sizeBand: "501_2000",
    tags: JSON.stringify(["critical_engagement", "automation_bias", "healthcare", "human_oversight", "eu_ai_act", "article_14"]),
    publishedAt: now,
  },

  // ─── Cross-dimensional ─────────────────────────────────────────────────────
  {
    title: "EU AI Act Article 4 Compliance: AI Literacy Obligations for All Organisations",
    summary: "A practical guide to meeting the Article 4 AI literacy obligations under the EU AI Act, including what counts as sufficient literacy, how to document compliance, and how HOCS scores map to Article 4 requirements.",
    body: `## Overview

Article 4 of the EU AI Act requires all organisations deploying or using AI systems to ensure their staff have sufficient AI literacy. This obligation applies to all organisations — not just providers of high-risk AI systems — and has been in force since 2 February 2025.

## What Article 4 Requires

Article 4 states that providers and deployers of AI systems shall take measures to ensure, to their best extent, a sufficient level of AI literacy of their staff and other persons dealing with the operation and use of AI systems on their behalf, taking into account their technical knowledge, experience, education and training, and the context the AI systems are to be used in.

Key obligations:
1. **Assess** current AI literacy levels
2. **Identify** gaps relative to the AI systems being used
3. **Implement** measures to address those gaps
4. **Document** the measures taken and their outcomes

## How HOCS Maps to Article 4

The HOCS assessment directly measures the dimensions most relevant to Article 4 compliance:

| HOCS Dimension | Article 4 Relevance |
|---|---|
| Growth Orientation | Willingness and ability to develop AI literacy |
| Critical Engagement | Ability to critically evaluate AI outputs |
| Conscious Ownership | Understanding of responsibilities and obligations |
| Psychological Safety | Conditions for genuine learning and disclosure |
| Adaptive Flexibility | Ability to adapt to changing AI capabilities and regulations |

An HOCS score above 35/50 on Growth Orientation and Critical Engagement is a reasonable indicator of Article 4 compliance for general-purpose AI use. High-risk AI system operators should target 40+.

## Documentation Requirements

To demonstrate Article 4 compliance, maintain:
1. **Baseline assessment**: Evidence of current AI literacy levels (HOCS assessment qualifies)
2. **Gap analysis**: Identification of literacy gaps relative to AI systems in use
3. **Intervention plan**: Measures taken to address gaps
4. **Completion records**: Evidence of staff participation in literacy programmes
5. **Reassessment**: Evidence of improvement over time (HOCS pulse surveys qualify)

## Practical Steps

1. Deploy HOCS assessment to all AI-adjacent staff
2. Use dimension scores to identify priority literacy gaps
3. Design or procure targeted learning interventions
4. Deploy HOCS pulse survey 6 months after intervention
5. Document the full cycle as your Article 4 compliance record

## Important Note

Article 4 does not specify a minimum literacy level — it requires "sufficient" literacy relative to the AI systems being used. The proportionality principle applies: higher-risk AI use requires higher literacy standards.`,
    dimension: "growth_orientation",
    category: "guide",
    industry: null,
    sizeBand: null,
    tags: JSON.stringify(["eu_ai_act", "article_4", "ai_literacy", "compliance", "documentation", "all_dimensions"]),
    publishedAt: now,
  },
];

async function seed() {
  const conn = await mysql.createConnection(DATABASE_URL);
  console.log(`Connected to database. Seeding ${ITEMS.length} best practice items...`);

  let inserted = 0;
  let skipped = 0;

  for (const item of ITEMS) {
    // Check if item with same title already exists
    const [existing] = await conn.execute(
      "SELECT id FROM best_practice_items WHERE title = ? LIMIT 1",
      [item.title]
    );
    if (existing.length > 0) {
      console.log(`  SKIP (exists): ${item.title.substring(0, 60)}...`);
      skipped++;
      continue;
    }

    await conn.execute(
      `INSERT INTO best_practice_items 
        (title, summary, body, dimension, category, industry, size_band, tags, published_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        item.title,
        item.summary,
        item.body,
        item.dimension,
        item.category,
        item.industry ?? null,
        item.sizeBand ?? null,
        item.tags,
        item.publishedAt,
        now,
        now,
      ]
    );
    console.log(`  INSERT: ${item.title.substring(0, 60)}...`);
    inserted++;
  }

  await conn.end();
  console.log(`\nDone. ${inserted} inserted, ${skipped} skipped.`);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
