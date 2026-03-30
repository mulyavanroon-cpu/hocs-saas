// HOCS Scoring Engine
// Implements the full scoring algorithm from HOCS Instrument v1.3

import { Dimension, DIMENSIONS } from "./hocsInstrument";

export type MaturityLevel = "developing" | "emerging" | "established" | "optimised";
export type VulnerabilityLevel = "high_vulnerability" | "moderate_vulnerability" | "low_vulnerability";
export type RiskPatternType =
  | "silent_automation"
  | "diffused_passivity"
  | "frozen_governance"
  | "lonely_vigilance"
  | "confident_blindness";

export interface SectionResponses {
  // attitude items: keys B1-B10, values 1-5
  // behavioural items: keys B11-B14, values 0-3 (Never=0, 1-2x=1, 3-5x=2, 6+x=3)
  [itemId: string]: number;
}

export interface DimensionScoreResult {
  dimension: Dimension;
  attitudeScore: number; // sum of 10 attitude items (10-50)
  behaviourScore: number; // sum of 4 behavioural items (0-12)
  behaviourNormalised: number; // normalised to 10-50 scale
  compositeScore: number; // 60% attitude + 40% behaviour, on 10-50 scale
  classification: VulnerabilityLevel;
  itemMeans: Record<string, number>;
}

export interface OverallScoreResult {
  dimensions: Record<Dimension, DimensionScoreResult>;
  overallScore: number; // sum of 5 composite scores (50-250)
  maturityLevel: MaturityLevel;
  socialDesirabilityFlag: boolean;
  attentionCheckFailed: boolean;
}

export interface RiskPattern {
  patternType: RiskPatternType;
  severity: "critical" | "high" | "moderate";
  affectedDimensions: Dimension[];
  description: string;
  advisoryPrompt: string;
}

// ─── Scoring Constants ────────────────────────────────────────────────────────

const BEHAVIOURAL_SCORE_MAP: Record<number, number> = {
  0: 0, // Never
  1: 1, // 1-2x
  2: 2, // 3-5x
  3: 3, // 6+x
  4: 0, // N/A (treated as Never)
};

// Normalise behavioural score (0-12) to attitude scale (10-50)
function normaliseBehaviourScore(rawScore: number): number {
  // 0 → 10, 12 → 50
  return 10 + (rawScore / 12) * 40;
}

// ─── Dimension Score Calculation ──────────────────────────────────────────────

export function scoreDimension(
  dimension: Dimension,
  attitudeResponses: Record<string, number>, // item id → 1-5
  behaviouralResponses: Record<string, number> // item id → 0-4
): DimensionScoreResult {
  const attitudeValues = Object.values(attitudeResponses);
  const behaviouralValues = Object.values(behaviouralResponses).map(
    (v) => BEHAVIOURAL_SCORE_MAP[v] ?? 0
  );

  // Attitude score: sum of 10 items (10-50)
  const attitudeScore = attitudeValues.reduce((sum, v) => sum + v, 0);

  // Behavioural score: sum of 4 items (0-12)
  const behaviourScore = behaviouralValues.reduce((sum, v) => sum + v, 0);
  const behaviourNormalised = normaliseBehaviourScore(behaviourScore);

  // Composite: 60% attitude + 40% behaviour (both on 10-50 scale)
  const compositeScore = 0.6 * attitudeScore + 0.4 * behaviourNormalised;

  // Classification based on composite score
  let classification: VulnerabilityLevel;
  if (compositeScore <= 30) {
    classification = "high_vulnerability";
  } else if (compositeScore <= 40) {
    classification = "moderate_vulnerability";
  } else {
    classification = "low_vulnerability";
  }

  // Item means for bar chart
  const itemMeans: Record<string, number> = {};
  Object.entries(attitudeResponses).forEach(([id, val]) => {
    itemMeans[id] = val;
  });
  Object.entries(behaviouralResponses).forEach(([id, val]) => {
    itemMeans[id] = BEHAVIOURAL_SCORE_MAP[val] ?? 0;
  });

  return {
    dimension,
    attitudeScore,
    behaviourScore,
    behaviourNormalised,
    compositeScore,
    classification,
    itemMeans,
  };
}

// ─── Overall Score Calculation ────────────────────────────────────────────────

export function calculateOverallScore(
  dimensionScores: Record<Dimension, DimensionScoreResult>,
  allResponses: Record<string, number>
): {
  overallScore: number;
  maturityLevel: MaturityLevel;
  socialDesirabilityFlag: boolean;
  attentionCheckFailed: boolean;
} {
  // Sum of 5 composite scores (each 10-50, total 50-250)
  const overallScore = DIMENSIONS.reduce(
    (sum, dim) => sum + dimensionScores[dim].compositeScore,
    0
  );

  // Maturity classification
  let maturityLevel: MaturityLevel;
  if (overallScore <= 110) {
    maturityLevel = "developing";
  } else if (overallScore <= 170) {
    maturityLevel = "emerging";
  } else if (overallScore <= 210) {
    maturityLevel = "established";
  } else {
    maturityLevel = "optimised";
  }

  // Social desirability check: flag if all attitude items score 4-5 (ceiling effect)
  const attitudeItems = Object.entries(allResponses).filter(
    ([id]) => !id.match(/\d{2}$/) // items with 2-digit suffix are behavioural
  );
  const allHigh = attitudeItems.every(([, v]) => v >= 4);
  const socialDesirabilityFlag = allHigh && attitudeItems.length > 10;

  // Attention check: B4, D6, F8 — these are positively framed, so low scores indicate inattention
  const attentionItems = ["B4", "D6", "F8"];
  const attentionCheckFailed = attentionItems.some(
    (id) => allResponses[id] !== undefined && allResponses[id] <= 1
  );

  return { overallScore, maturityLevel, socialDesirabilityFlag, attentionCheckFailed };
}

// ─── Risk Pattern Detection ───────────────────────────────────────────────────

export function detectRiskPatterns(
  dimensionScores: Record<Dimension, DimensionScoreResult>
): RiskPattern[] {
  const patterns: RiskPattern[] = [];

  const ps = dimensionScores.psychological_safety.compositeScore;
  const go = dimensionScores.growth_orientation.compositeScore;
  const af = dimensionScores.adaptive_flexibility.compositeScore;
  const co = dimensionScores.conscious_ownership.compositeScore;
  const ce = dimensionScores.critical_engagement.compositeScore;

  const THRESHOLD = 25; // scores below this indicate vulnerability

  // Silent Automation: Low Psych Safety + Low Critical Engagement
  if (ps < THRESHOLD && ce < THRESHOLD) {
    patterns.push({
      patternType: "silent_automation",
      severity: "critical",
      affectedDimensions: ["psychological_safety", "critical_engagement"],
      description:
        "AI outputs are accepted without challenge because raising concerns feels unsafe. This creates maximum governance blind spots — errors accumulate silently.",
      advisoryPrompt:
        "This pattern requires expert analysis. Book a Value Identification session to investigate root causes through stakeholder interviews.",
    });
  }

  // Diffused Passivity: Low Conscious Ownership + Low Critical Engagement
  if (co < THRESHOLD && ce < THRESHOLD) {
    patterns.push({
      patternType: "diffused_passivity",
      severity: "critical",
      affectedDimensions: ["conscious_ownership", "critical_engagement"],
      description:
        "Nobody takes responsibility for AI outcomes and nobody questions them. This creates a complete accountability vacuum where AI blame-shifting is normalised.",
      advisoryPrompt:
        "Our governance advisors can design an accountability framework. Explore our Value Realisation programme.",
    });
  }

  // Frozen Governance: Low Adaptive Flexibility + Low Growth Orientation
  if (af < THRESHOLD && go < THRESHOLD) {
    patterns.push({
      patternType: "frozen_governance",
      severity: "high",
      affectedDimensions: ["adaptive_flexibility", "growth_orientation"],
      description:
        "The organisation cannot adapt to AI evolution and has no appetite to learn. This creates a growing framework-reality gap as AI capabilities advance.",
      advisoryPrompt:
        "Closing this gap requires structured capability building. Our Value Realisation programme includes targeted learning pathway design.",
    });
  }

  // Lonely Vigilance: High Critical Engagement + Low Psych Safety
  if (ce > 35 && ps < THRESHOLD) {
    patterns.push({
      patternType: "lonely_vigilance",
      severity: "high",
      affectedDimensions: ["critical_engagement", "psychological_safety"],
      description:
        "Individuals notice problems but cannot safely escalate them. This creates frustrated, disengaged critics who may eventually disengage or leave.",
      advisoryPrompt:
        "This pattern predicts escalation pathway collapse. Our advisors can redesign psychological safety infrastructure through leader coaching.",
    });
  }

  // Confident Blindness: High Growth Orientation + Low Critical Engagement
  if (go > 35 && ce < THRESHOLD) {
    patterns.push({
      patternType: "confident_blindness",
      severity: "moderate",
      affectedDimensions: ["growth_orientation", "critical_engagement"],
      description:
        "High enthusiasm for AI adoption without appropriate scepticism. This creates unchecked AI deployment risk — teams move fast but miss errors.",
      advisoryPrompt:
        "Our advisors can implement verification protocols and critical engagement training to balance enthusiasm with rigour.",
    });
  }

  return patterns;
}

// ─── Maturity Level Labels ────────────────────────────────────────────────────

export const MATURITY_META: Record<
  MaturityLevel,
  { label: string; color: string; description: string; scoreRange: string }
> = {
  developing: {
    label: "Developing",
    color: "#ef4444",
    description:
      "Significant governance vulnerabilities across multiple dimensions. Priority intervention required.",
    scoreRange: "50–110",
  },
  emerging: {
    label: "Emerging",
    color: "#f59e0b",
    description:
      "Some governance foundations in place but critical gaps remain. Targeted interventions needed.",
    scoreRange: "111–170",
  },
  established: {
    label: "Established",
    color: "#10b981",
    description:
      "Strong governance foundations with areas for optimisation. Maintain and monitor.",
    scoreRange: "171–210",
  },
  optimised: {
    label: "Optimised",
    color: "#6366f1",
    description:
      "Exemplary AI governance readiness. Focus on sustaining and sharing best practices.",
    scoreRange: "211–250",
  },
};

export const RISK_PATTERN_META: Record<
  RiskPatternType,
  { label: string; icon: string; color: string }
> = {
  silent_automation: {
    label: "Silent Automation",
    icon: "🔇",
    color: "#ef4444",
  },
  diffused_passivity: {
    label: "Diffused Passivity",
    icon: "👥",
    color: "#f97316",
  },
  frozen_governance: {
    label: "Frozen Governance",
    icon: "🧊",
    color: "#3b82f6",
  },
  lonely_vigilance: {
    label: "Lonely Vigilance",
    icon: "👁",
    color: "#8b5cf6",
  },
  confident_blindness: {
    label: "Confident Blindness",
    icon: "🚀",
    color: "#f59e0b",
  },
};

// ─── Action Recommendations ───────────────────────────────────────────────────

export interface ActionRecommendation {
  dimension: Dimension;
  priority: "high" | "medium" | "low";
  title: string;
  description: string;
  wave: 1 | 2 | 3;
  owner: string;
  euAiActArticle: string;
  advisoryTrigger?: string;
}

export const ACTION_LIBRARY: ActionRecommendation[] = [
  // Psychological Safety
  {
    dimension: "psychological_safety",
    priority: "high",
    title: "Senior Leader Vulnerability Modelling",
    description:
      "Leaders publicly acknowledge AI uncertainties and learning needs in team settings. Shift the cultural norm from AI expertise performance to honest uncertainty.",
    wave: 1,
    owner: "Executive Sponsor",
    euAiActArticle: "Article 4",
    advisoryTrigger: "Leadership coaching programme available for sustained behaviour change.",
  },
  {
    dimension: "psychological_safety",
    priority: "high",
    title: "Blameless AI Incident Reporting",
    description:
      "Redesign incident reporting mechanisms to be blameless. Create visible action on submissions to demonstrate that reporting is safe and valued.",
    wave: 2,
    owner: "AI Governance Lead",
    euAiActArticle: "Article 9",
  },
  {
    dimension: "psychological_safety",
    priority: "medium",
    title: "Structured AI Challenge Protocol Training",
    description:
      "Equip teams with structured approaches to questioning AI outputs. Normalise challenge as a governance responsibility, not a sign of distrust.",
    wave: 2,
    owner: "Team Managers",
    euAiActArticle: "Article 14",
  },
  // Growth Orientation
  {
    dimension: "growth_orientation",
    priority: "high",
    title: "AI Governance Learning Pathway",
    description:
      "Deploy structured learning content aligned to HOCS dimensions. Track completion and reflect progress in subsequent assessments.",
    wave: 1,
    owner: "Learning & Development",
    euAiActArticle: "Article 4",
  },
  {
    dimension: "growth_orientation",
    priority: "medium",
    title: "Human Oversight Peer Learning Programme",
    description:
      "Establish peer learning circles where employees share AI experiences. Pair high-scorers with those needing development.",
    wave: 2,
    owner: "HR / L&D",
    euAiActArticle: "Article 4",
  },
  {
    dimension: "growth_orientation",
    priority: "medium",
    title: "Executive Human Oversight Briefings",
    description:
      "Regular briefings for senior leaders on AI developments, governance implications, and regulatory changes. Reduce avoidance behaviours.",
    wave: 1,
    owner: "CTO / CDO",
    euAiActArticle: "Article 4",
  },
  // Adaptive Flexibility
  {
    dimension: "adaptive_flexibility",
    priority: "high",
    title: "Adaptive Governance Framework Review",
    description:
      "Implement a quarterly review cycle for AI governance policies. Build in explicit mechanisms for updating frameworks as AI capabilities evolve.",
    wave: 2,
    owner: "Risk & Compliance",
    euAiActArticle: "Article 9",
  },
  {
    dimension: "adaptive_flexibility",
    priority: "medium",
    title: "AI Decision-Making Under Uncertainty Training",
    description:
      "Train teams to make confident decisions with incomplete information. Use scenario-based exercises drawn from real AI governance situations.",
    wave: 2,
    owner: "Team Managers",
    euAiActArticle: "Article 9",
  },
  {
    dimension: "adaptive_flexibility",
    priority: "low",
    title: "Regulatory Change Monitoring",
    description:
      "Establish a process for monitoring EU AI Act implementation milestones and updating internal governance accordingly.",
    wave: 3,
    owner: "Legal / Compliance",
    euAiActArticle: "Article 9",
  },
  // Conscious Ownership
  {
    dimension: "conscious_ownership",
    priority: "high",
    title: "AI Accountability Matrix (RACI)",
    description:
      "Define clear ownership for every AI system in use. Map accountability to specific roles and ensure no AI decision is without an identified human owner.",
    wave: 1,
    owner: "AI Governance Lead",
    euAiActArticle: "Article 26",
    advisoryTrigger: "Our advisors can facilitate RACI workshops for complex multi-system environments.",
  },
  {
    dimension: "conscious_ownership",
    priority: "high",
    title: "Personal AI Accountability Pledge",
    description:
      "Implement a structured process where employees acknowledge their personal accountability for AI decisions in their domain.",
    wave: 1,
    owner: "HR",
    euAiActArticle: "Article 26",
  },
  {
    dimension: "conscious_ownership",
    priority: "medium",
    title: "AI Ethics Reflection Practice",
    description:
      "Introduce regular team discussions on ethical implications of AI use. Use structured prompts to move beyond compliance to genuine ethical stewardship.",
    wave: 3,
    owner: "Team Managers",
    euAiActArticle: "Article 9",
  },
  // Critical Engagement
  {
    dimension: "critical_engagement",
    priority: "high",
    title: "Mandatory AI Output Verification Protocol",
    description:
      "Implement mandatory verification steps for high-stakes AI outputs. Define what verification looks like for each AI system in use.",
    wave: 1,
    owner: "Process Owners",
    euAiActArticle: "Article 14",
    advisoryTrigger: "Our advisors can design bespoke verification protocols for your specific AI systems.",
  },
  {
    dimension: "critical_engagement",
    priority: "high",
    title: "AI Bias Awareness Training",
    description:
      "Build capability to identify potential AI system biases and limitations. Use real examples from your industry to make training concrete.",
    wave: 2,
    owner: "Learning & Development",
    euAiActArticle: "Article 14",
  },
  {
    dimension: "critical_engagement",
    priority: "medium",
    title: "Override Rate Normalisation",
    description:
      "Establish and communicate healthy AI override rates as a governance metric. A 0% override rate indicates automation bias; track and celebrate appropriate human intervention.",
    wave: 3,
    owner: "AI Governance Lead",
    euAiActArticle: "Article 14",
  },
];

export function getTopRecommendations(
  dimensionScores: Record<Dimension, DimensionScoreResult>,
  topN = 3
): ActionRecommendation[] {
  // Sort dimensions by score ascending (most vulnerable first)
  const sortedDimensions = DIMENSIONS.slice().sort(
    (a, b) => dimensionScores[a].compositeScore - dimensionScores[b].compositeScore
  );

  const recommendations: ActionRecommendation[] = [];
  for (const dim of sortedDimensions) {
    const dimRecs = ACTION_LIBRARY.filter(
      (a) => a.dimension === dim && a.priority === "high"
    );
    recommendations.push(...dimRecs);
    if (recommendations.length >= topN) break;
  }

  return recommendations.slice(0, topN);
}
