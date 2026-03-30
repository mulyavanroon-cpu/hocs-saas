// HOCS Governance Diagnostic Instrument — Full Question Bank
// Version 1.3 | The Responsible AI Center

export type Dimension =
  | "psychological_safety"
  | "growth_orientation"
  | "adaptive_flexibility"
  | "conscious_ownership"
  | "critical_engagement";

/**
 * Two-tier HOCS dimension taxonomy.
 * Structural Mediators: dimensions that mediate the organisational environment
 *   enabling or blocking responsible AI behaviour.
 * Developmental Enablers: dimensions that develop individual and collective
 *   capacity to engage with AI responsibly over time.
 */
export type DimensionCategory = "structural_mediator" | "developmental_enabler";

export const DIMENSION_CATEGORY_META: Record<
  DimensionCategory,
  { label: string; shortLabel: string; description: string; color: string }
> = {
  structural_mediator: {
    label: "Structural Mediators",
    shortLabel: "Structural",
    description:
      "Dimensions that shape the organisational conditions — safety, accountability, and critical scrutiny — within which responsible AI behaviour either flourishes or fails.",
    color: "#1A7A6D", // TRAC teal
  },
  developmental_enabler: {
    label: "Developmental Enablers",
    shortLabel: "Developmental",
    description:
      "Dimensions that build the individual and collective capacity — learning agility and adaptive thinking — needed to grow into responsible AI governance over time.",
    color: "#E8734A", // TRAC coral
  },
};

/** Maps each dimension to its category. */
export const DIMENSION_CATEGORY: Record<Dimension, DimensionCategory> = {
  psychological_safety: "structural_mediator",
  critical_engagement: "structural_mediator",
  conscious_ownership: "structural_mediator",
  growth_orientation: "developmental_enabler",
  adaptive_flexibility: "developmental_enabler",
};

/** Dimensions grouped by category, in display order. */
export const DIMENSIONS_BY_CATEGORY: Record<DimensionCategory, Dimension[]> = {
  structural_mediator: ["psychological_safety", "critical_engagement", "conscious_ownership"],
  developmental_enabler: ["growth_orientation", "adaptive_flexibility"],
};

export type ItemType = "attitude" | "behavioural";

export interface HocsItem {
  id: string; // e.g. "B1", "C11"
  dimension: Dimension;
  type: ItemType;
  statement: string;
  isLeadingIndicator?: boolean;
  isAttentionCheck?: boolean;
  isReverseScored?: boolean;
  behaviouralOptions?: string[]; // for behavioural frequency items
}

export const BEHAVIOURAL_OPTIONS = ["Never", "1–2x", "3–5x", "6+ times", "N/A"];
export const LIKERT_OPTIONS = [
  "Strongly Disagree",
  "Disagree",
  "Neutral",
  "Agree",
  "Strongly Agree",
];

// ─── Section B: Psychological Safety ─────────────────────────────────────────

export const sectionB: HocsItem[] = [
  {
    id: "B1",
    dimension: "psychological_safety",
    type: "attitude",
    statement: "In my organisation, it is safe to ask questions about AI that might seem basic.",
  },
  {
    id: "B2",
    dimension: "psychological_safety",
    type: "attitude",
    statement: "I feel comfortable admitting when I don't understand how an AI system works.",
  },
  {
    id: "B3",
    dimension: "psychological_safety",
    type: "attitude",
    statement: "If I made an error while using AI, I would feel safe reporting it.",
    isLeadingIndicator: true,
  },
  {
    id: "B4",
    dimension: "psychological_safety",
    type: "attitude",
    statement: "In my team, people are not penalised for raising concerns about AI systems.",
    isAttentionCheck: true,
  },
  {
    id: "B5",
    dimension: "psychological_safety",
    type: "attitude",
    statement: "I can challenge AI-driven decisions without fear of negative consequences.",
    isLeadingIndicator: true,
  },
  {
    id: "B6",
    dimension: "psychological_safety",
    type: "attitude",
    statement: "My organisation encourages experimentation with AI, even if experiments fail.",
  },
  {
    id: "B7",
    dimension: "psychological_safety",
    type: "attitude",
    statement: "Senior leaders openly admit their own uncertainties about AI.",
  },
  {
    id: "B8",
    dimension: "psychological_safety",
    type: "attitude",
    statement: "I would feel comfortable telling a colleague if their AI use seemed risky.",
  },
  {
    id: "B9",
    dimension: "psychological_safety",
    type: "attitude",
    statement: "In meetings, I can voice concerns about AI projects without being dismissed.",
  },
  {
    id: "B10",
    dimension: "psychological_safety",
    type: "attitude",
    statement: "My organisation treats AI-related mistakes as learning opportunities.",
  },
  {
    id: "B11",
    dimension: "psychological_safety",
    type: "behavioural",
    statement: "Reported an AI-related error or near-miss",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
  {
    id: "B12",
    dimension: "psychological_safety",
    type: "behavioural",
    statement: "Asked a question about AI you worried might seem basic",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
  {
    id: "B13",
    dimension: "psychological_safety",
    type: "behavioural",
    statement: "Challenged an AI-driven decision or recommendation",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
  {
    id: "B14",
    dimension: "psychological_safety",
    type: "behavioural",
    statement: "Raised a concern about AI risk in a meeting",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
];

// ─── Section C: Growth Orientation ───────────────────────────────────────────

export const sectionC: HocsItem[] = [
  {
    id: "C1",
    dimension: "growth_orientation",
    type: "attitude",
    statement: "I believe I can significantly improve my ability to work effectively with AI.",
  },
  {
    id: "C2",
    dimension: "growth_orientation",
    type: "attitude",
    statement: "When I struggle with AI tools, I see it as an opportunity to learn.",
  },
  {
    id: "C3",
    dimension: "growth_orientation",
    type: "attitude",
    statement: "I actively seek out feedback on how I use AI in my work.",
  },
  {
    id: "C4",
    dimension: "growth_orientation",
    type: "attitude",
    statement: "I believe most people can learn to use AI responsibly with proper support.",
  },
  {
    id: "C5",
    dimension: "growth_orientation",
    type: "attitude",
    statement: "I am willing to invest significant time in learning about AI governance.",
  },
  {
    id: "C6",
    dimension: "growth_orientation",
    type: "attitude",
    statement: "I view AI competence as a skill that can be developed, not a fixed talent.",
  },
  {
    id: "C7",
    dimension: "growth_orientation",
    type: "attitude",
    statement: "When I see others succeeding with AI, it inspires rather than intimidates me.",
  },
  {
    id: "C8",
    dimension: "growth_orientation",
    type: "attitude",
    statement: "My understanding of AI risks and ethics will improve with continued effort.",
  },
  {
    id: "C9",
    dimension: "growth_orientation",
    type: "attitude",
    statement: "I am open to fundamentally changing my approach based on new information.",
  },
  {
    id: "C10",
    dimension: "growth_orientation",
    type: "attitude",
    statement: "Age or seniority should not limit someone's ability to learn AI governance.",
  },
  {
    id: "C11",
    dimension: "growth_orientation",
    type: "behavioural",
    statement: "Sought training or learning resources about AI governance",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
  {
    id: "C12",
    dimension: "growth_orientation",
    type: "behavioural",
    statement: "Asked a colleague or expert to teach you about AI",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
  {
    id: "C13",
    dimension: "growth_orientation",
    type: "behavioural",
    statement: "Tried a new AI tool or approach to improve your work",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
  {
    id: "C14",
    dimension: "growth_orientation",
    type: "behavioural",
    statement: "Requested feedback on your use of AI",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
];

// ─── Section D: Adaptive Flexibility ─────────────────────────────────────────

export const sectionD: HocsItem[] = [
  {
    id: "D1",
    dimension: "adaptive_flexibility",
    type: "attitude",
    statement: "I am comfortable making decisions about AI without complete information.",
  },
  {
    id: "D2",
    dimension: "adaptive_flexibility",
    type: "attitude",
    statement: "I can adapt quickly when AI tools or policies change.",
  },
  {
    id: "D3",
    dimension: "adaptive_flexibility",
    type: "attitude",
    statement: "I accept that some AI outcomes are inherently uncertain.",
  },
  {
    id: "D4",
    dimension: "adaptive_flexibility",
    type: "attitude",
    statement: "I am willing to abandon an AI approach that isn't working.",
  },
  {
    id: "D5",
    dimension: "adaptive_flexibility",
    type: "attitude",
    statement: "I can tolerate ambiguity about the future impact of AI on my role.",
  },
  {
    id: "D6",
    dimension: "adaptive_flexibility",
    type: "attitude",
    statement: "I regularly revise my views about AI based on new evidence.",
    isAttentionCheck: true,
  },
  {
    id: "D7",
    dimension: "adaptive_flexibility",
    type: "attitude",
    statement: "I prefer to iterate and learn rather than wait for a perfect AI solution.",
  },
  {
    id: "D8",
    dimension: "adaptive_flexibility",
    type: "attitude",
    statement: "I can hold multiple, conflicting perspectives about AI simultaneously.",
  },
  {
    id: "D9",
    dimension: "adaptive_flexibility",
    type: "attitude",
    statement: "Rapid changes in AI technology energise me more than stress me.",
  },
  {
    id: "D10",
    dimension: "adaptive_flexibility",
    type: "attitude",
    statement: "I am comfortable with AI governance frameworks that evolve over time.",
  },
  {
    id: "D11",
    dimension: "adaptive_flexibility",
    type: "behavioural",
    statement: "Changed your AI approach based on new information",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
  {
    id: "D12",
    dimension: "adaptive_flexibility",
    type: "behavioural",
    statement: "Adapted to a new AI tool, policy, or requirement",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
  {
    id: "D13",
    dimension: "adaptive_flexibility",
    type: "behavioural",
    statement: "Made a decision about AI despite incomplete information",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
  {
    id: "D14",
    dimension: "adaptive_flexibility",
    type: "behavioural",
    statement: "Abandoned an AI approach that wasn't working",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
];

// ─── Section E: Conscious Ownership ──────────────────────────────────────────

export const sectionE: HocsItem[] = [
  {
    id: "E1",
    dimension: "conscious_ownership",
    type: "attitude",
    statement: "I take personal responsibility for decisions I make using AI.",
  },
  {
    id: "E2",
    dimension: "conscious_ownership",
    type: "attitude",
    statement: "AI governance is my responsibility, not just specialists'.",
    isLeadingIndicator: true,
  },
  {
    id: "E3",
    dimension: "conscious_ownership",
    type: "attitude",
    statement: "I would not blame an AI system for a poor outcome if I chose to rely on it.",
  },
  {
    id: "E4",
    dimension: "conscious_ownership",
    type: "attitude",
    statement: "I actively monitor the AI tools I use for appropriate performance.",
  },
  {
    id: "E5",
    dimension: "conscious_ownership",
    type: "attitude",
    statement: "I take initiative to understand AI systems that affect my work.",
  },
  {
    id: "E6",
    dimension: "conscious_ownership",
    type: "attitude",
    statement: "I feel personally accountable for ethical AI use in my area.",
  },
  {
    id: "E7",
    dimension: "conscious_ownership",
    type: "attitude",
    statement: "I would speak up about AI risks even if not strictly my job.",
  },
  {
    id: "E8",
    dimension: "conscious_ownership",
    type: "attitude",
    statement: "I cannot fully delegate my AI accountability to others or the AI itself.",
  },
  {
    id: "E9",
    dimension: "conscious_ownership",
    type: "attitude",
    statement: "I regularly reflect on the ethical implications of how I use AI.",
  },
  {
    id: "E10",
    dimension: "conscious_ownership",
    type: "attitude",
    statement: "Compliance with AI regulations is a baseline, not the goal.",
  },
  {
    id: "E11",
    dimension: "conscious_ownership",
    type: "behavioural",
    statement: "Checked on the performance/accuracy of an AI system you use",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
  {
    id: "E12",
    dimension: "conscious_ownership",
    type: "behavioural",
    statement: "Took action to address an AI governance gap",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
  {
    id: "E13",
    dimension: "conscious_ownership",
    type: "behavioural",
    statement: "Accepted responsibility for an AI-related outcome",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
  {
    id: "E14",
    dimension: "conscious_ownership",
    type: "behavioural",
    statement: "Reflected on or discussed ethical implications of AI",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
];

// ─── Section F: Critical Engagement ──────────────────────────────────────────

export const sectionF: HocsItem[] = [
  {
    id: "F1",
    dimension: "critical_engagement",
    type: "attitude",
    statement: "I routinely verify AI-generated outputs before acting on them.",
    isLeadingIndicator: true,
  },
  {
    id: "F2",
    dimension: "critical_engagement",
    type: "attitude",
    statement: "I question the assumptions and data behind AI recommendations.",
  },
  {
    id: "F3",
    dimension: "critical_engagement",
    type: "attitude",
    statement: "I am sceptical of AI outputs that seem too good to be true.",
  },
  {
    id: "F4",
    dimension: "critical_engagement",
    type: "attitude",
    statement: "I consider potential biases when interpreting AI results.",
  },
  {
    id: "F5",
    dimension: "critical_engagement",
    type: "attitude",
    statement: "I actively look for evidence that contradicts AI recommendations.",
  },
  {
    id: "F6",
    dimension: "critical_engagement",
    type: "attitude",
    statement: "I maintain my own judgement even when AI expresses high confidence.",
  },
  {
    id: "F7",
    dimension: "critical_engagement",
    type: "attitude",
    statement: "I ask 'why' when an AI system produces an unexpected result.",
  },
  {
    id: "F8",
    dimension: "critical_engagement",
    type: "attitude",
    statement: "I consider AI limitations when deciding how much to rely on them.",
    isAttentionCheck: true,
  },
  {
    id: "F9",
    dimension: "critical_engagement",
    type: "attitude",
    statement: "I would push back on decisions based solely on AI without human review.",
  },
  {
    id: "F10",
    dimension: "critical_engagement",
    type: "attitude",
    statement: "Human oversight of AI is essential, not optional.",
  },
  {
    id: "F11",
    dimension: "critical_engagement",
    type: "behavioural",
    statement: "Verified or fact-checked an AI-generated output",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
  {
    id: "F12",
    dimension: "critical_engagement",
    type: "behavioural",
    statement: "Rejected or modified an AI recommendation",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
  {
    id: "F13",
    dimension: "critical_engagement",
    type: "behavioural",
    statement: "Investigated why an AI system produced an unexpected result",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
  {
    id: "F14",
    dimension: "critical_engagement",
    type: "behavioural",
    statement: "Identified a potential error or bias in an AI output",
    behaviouralOptions: BEHAVIOURAL_OPTIONS,
  },
];

// ─── Section G: Governance Scenario Questions ─────────────────────────────────

export const sectionG = [
  {
    id: "G1",
    statement:
      "Describe a recent situation where you noticed something concerning about an AI system's output. What did you do?",
  },
  {
    id: "G2",
    statement:
      "If you discovered a significant error in an AI system tomorrow, who would you report it to? What response would you expect?",
  },
  {
    id: "G3",
    statement:
      "What specific barriers prevent you or colleagues from engaging more critically with AI systems?",
  },
  {
    id: "G4",
    statement:
      "Think of a time when you disagreed with an AI recommendation. What happened when you raised your concern, or what stopped you?",
  },
  {
    id: "G5",
    statement:
      "Who should be ultimately accountable for AI decisions in your organisation, and is this currently clear?",
  },
];

// ─── Full instrument grouped by section ──────────────────────────────────────

export const HOCS_INSTRUMENT = {
  B: sectionB,
  C: sectionC,
  D: sectionD,
  E: sectionE,
  F: sectionF,
  G: sectionG,
};

export const ALL_ITEMS: HocsItem[] = [...sectionB, ...sectionC, ...sectionD, ...sectionE, ...sectionF];

// ─── Pulse Survey Items (leading indicators + key items) ─────────────────────

export const PULSE_ITEMS: HocsItem[] = [
  sectionB.find((i) => i.id === "B3")!,
  sectionB.find((i) => i.id === "B5")!,
  sectionB.find((i) => i.id === "B9")!,
  sectionC.find((i) => i.id === "C1")!,
  sectionC.find((i) => i.id === "C5")!,
  sectionD.find((i) => i.id === "D2")!,
  sectionD.find((i) => i.id === "D4")!,
  sectionE.find((i) => i.id === "E2")!,
  sectionE.find((i) => i.id === "E6")!,
  sectionF.find((i) => i.id === "F1")!,
  sectionF.find((i) => i.id === "F9")!,
  sectionF.find((i) => i.id === "F10")!,
];

// ─── Dimension metadata ───────────────────────────────────────────────────────

export const DIMENSION_META: Record<
  Dimension,
  {
    label: string;
    shortLabel: string;
    color: string;
    category: DimensionCategory;
    governanceLink: string;
    lowScoreRisk: string;
    euAiActArticles: string[];
  }
> = {
  // ── Structural Mediators ────────────────────────────────────────────────────
  psychological_safety: {
    label: "Psychological Safety",
    shortLabel: "Psych Safety",
    color: "#1A7A6D",   // teal — structural
    category: "structural_mediator",
    governanceLink: "Enables escalation pathways, incident reporting, and constructive challenge of AI outputs.",
    lowScoreRisk: "AI errors discovered late; unreported incidents; governance blind spots; silent compliance.",
    euAiActArticles: ["Article 4", "Article 14"],
  },
  critical_engagement: {
    label: "Critical Engagement",
    shortLabel: "Critical Eng.",
    color: "#0F5C54",   // deeper teal — structural
    category: "structural_mediator",
    governanceLink: "Enables effective human oversight, error detection, appropriate AI reliance calibration.",
    lowScoreRisk: "AI recommendations accepted uncritically; verification skipped; automation bias.",
    euAiActArticles: ["Article 14", "Article 26"],
  },
  conscious_ownership: {
    label: "Conscious Ownership",
    shortLabel: "Ownership",
    color: "#2A9D8F",   // mid teal — structural
    category: "structural_mediator",
    governanceLink: "Enables clear accountability structures, proactive risk monitoring, ethical stewardship.",
    lowScoreRisk: "Nobody owns AI outcomes; incident responsibility unclear; AI blame-shifting.",
    euAiActArticles: ["Article 9", "Article 26"],
  },
  // ── Developmental Enablers ──────────────────────────────────────────────────
  growth_orientation: {
    label: "Growth Orientation",
    shortLabel: "Growth",
    color: "#E8734A",   // coral — developmental
    category: "developmental_enabler",
    governanceLink: "Enables capability development, governance framework adoption, and continuous improvement.",
    lowScoreRisk: "Training ineffective; best practices not adopted; governance lags AI capability.",
    euAiActArticles: ["Article 4"],
  },
  adaptive_flexibility: {
    label: "Adaptive Flexibility",
    shortLabel: "Flexibility",
    color: "#C4572A",   // deeper coral — developmental
    category: "developmental_enabler",
    governanceLink: "Enables adaptive governance frameworks, rapid response to emerging risks, iterative improvement.",
    lowScoreRisk: "Outdated policies persist; emerging risks unaddressed; framework-reality gap.",
    euAiActArticles: ["Article 9"],
  },
};

export const DIMENSIONS: Dimension[] = [
  "psychological_safety",
  "growth_orientation",
  "adaptive_flexibility",
  "conscious_ownership",
  "critical_engagement",
];
