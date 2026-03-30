/**
 * ISO/IEC 42001:2023 — HOCS Alignment Mapping
 *
 * Maps each HOCS dimension to the relevant ISO/IEC 42001:2023 clauses and
 * EU AI Act articles. This data drives the ISO 42001 Alignment Module page.
 *
 * Source: https://digital-strategy.ec.europa.eu/en/policies/ai-office
 * ISO/IEC 42001:2023 AI Management System standard
 */

export interface ISO42001Clause {
  /** Clause number e.g. "6.1.2" */
  clause: string;
  /** Clause title */
  title: string;
  /** Brief description of what this clause requires */
  description: string;
  /** Relevance level to the HOCS dimension */
  relevance: "primary" | "secondary";
}

export interface EUAIActArticle {
  article: string;
  title: string;
  description: string;
}

export interface HOCSDimensionMapping {
  dimension: string;
  dimensionLabel: string;
  /** Short description of the dimension */
  dimensionDescription: string;
  /** How this dimension contributes to ISO 42001 conformity */
  conformityRationale: string;
  iso42001Clauses: ISO42001Clause[];
  euAiActArticles: EUAIActArticle[];
  /** Evidence artefacts that HOCS assessment data can generate */
  evidenceArtefacts: string[];
  /** Maturity thresholds that indicate conformity readiness */
  conformityThreshold: {
    score: number;
    label: string;
    description: string;
  };
}

export const HOCS_ISO42001_MAPPING: HOCSDimensionMapping[] = [
  {
    dimension: "psychological_safety",
    dimensionLabel: "Psychological Safety",
    dimensionDescription:
      "The degree to which employees feel safe to raise concerns, ask questions, and admit uncertainty about AI systems without fear of reprisal.",
    conformityRationale:
      "ISO 42001 Clause 7.3 (Awareness) and Clause 7.4 (Communication) require that personnel understand their AI-related responsibilities and can raise concerns. Psychological safety is the organisational precondition for these clauses to function in practice. Without it, reporting mechanisms and speak-up cultures required by Clause 8.4 (AI system impact assessment) cannot operate effectively.",
    iso42001Clauses: [
      {
        clause: "5.1",
        title: "Leadership and commitment",
        description:
          "Top management must demonstrate commitment to the AIMS, including fostering a culture where AI risks can be raised without fear.",
        relevance: "primary",
      },
      {
        clause: "7.3",
        title: "Awareness",
        description:
          "Personnel must be aware of the AI policy, their contribution to AIMS effectiveness, and the implications of not conforming.",
        relevance: "primary",
      },
      {
        clause: "7.4",
        title: "Communication",
        description:
          "The organisation must determine what, when, with whom, and how to communicate on AI management matters.",
        relevance: "primary",
      },
      {
        clause: "8.4",
        title: "AI system impact assessment",
        description:
          "Requires processes to assess impacts of AI systems; effective reporting depends on staff feeling safe to surface concerns.",
        relevance: "secondary",
      },
      {
        clause: "10.2",
        title: "Nonconformity and corrective action",
        description:
          "Requires mechanisms to identify and act on nonconformities; psychological safety enables timely reporting.",
        relevance: "secondary",
      },
    ],
    euAiActArticles: [
      {
        article: "Article 4",
        title: "AI literacy",
        description:
          "Providers and deployers must ensure sufficient AI literacy among their staff, enabling informed and confident engagement with AI systems.",
      },
      {
        article: "Article 26",
        title: "Obligations of deployers of high-risk AI systems",
        description:
          "Deployers must assign human oversight to persons with sufficient authority and competence to intervene — requiring psychological safety to act.",
      },
    ],
    evidenceArtefacts: [
      "Aggregated Psychological Safety dimension score and classification",
      "Item-level response distribution showing speak-up culture indicators",
      "Trend data across assessment cycles demonstrating improvement",
      "Segment analysis by role showing leadership vs. front-line safety gap",
    ],
    conformityThreshold: {
      score: 35,
      label: "Established",
      description:
        "A score of 35/50 or above (Established maturity) indicates sufficient psychological safety to support ISO 42001 Clause 7.3/7.4 awareness and communication requirements.",
    },
  },
  {
    dimension: "growth_orientation",
    dimensionLabel: "Growth Orientation",
    dimensionDescription:
      "The collective disposition towards continuous learning, capability development, and embracing AI-related upskilling.",
    conformityRationale:
      "ISO 42001 Clause 7.2 (Competence) requires the organisation to determine necessary AI competences, ensure personnel are competent, and retain documented evidence. Growth orientation is the cultural driver that makes competence-building sustainable rather than a one-off compliance exercise. Annex A.6.2 (AI roles and responsibilities) also requires ongoing capability development.",
    iso42001Clauses: [
      {
        clause: "7.2",
        title: "Competence",
        description:
          "The organisation must determine necessary competences for AI roles, ensure personnel are competent, and retain documented evidence of competence.",
        relevance: "primary",
      },
      {
        clause: "A.6.2",
        title: "AI roles, responsibilities and authorities",
        description:
          "Annex A control requiring defined AI roles with appropriate competence and ongoing development plans.",
        relevance: "primary",
      },
      {
        clause: "9.1",
        title: "Monitoring, measurement, analysis and evaluation",
        description:
          "Requires monitoring of AIMS performance; growth orientation supports continuous improvement cycles.",
        relevance: "secondary",
      },
      {
        clause: "10.3",
        title: "Continual improvement",
        description:
          "Requires the organisation to continually improve the suitability, adequacy, and effectiveness of the AIMS.",
        relevance: "secondary",
      },
    ],
    euAiActArticles: [
      {
        article: "Article 4",
        title: "AI literacy",
        description:
          "Providers and deployers must take measures to ensure sufficient AI literacy of their staff and other persons dealing with AI systems on their behalf.",
      },
      {
        article: "Article 9",
        title: "Risk management system",
        description:
          "Requires a continuous, iterative risk management process — sustained by a growth-oriented workforce culture.",
      },
    ],
    evidenceArtefacts: [
      "Growth Orientation dimension score and maturity classification",
      "Learning attitude vs. learning behaviour gap analysis",
      "Longitudinal trend showing capability development over assessment cycles",
      "Segment breakdown by department/function identifying upskilling priorities",
    ],
    conformityThreshold: {
      score: 32,
      label: "Developing+",
      description:
        "A score of 32/50 or above indicates sufficient growth orientation to support ISO 42001 Clause 7.2 competence requirements and Annex A.6.2 role development obligations.",
    },
  },
  {
    dimension: "adaptive_flexibility",
    dimensionLabel: "Adaptive Flexibility",
    dimensionDescription:
      "The capacity to adjust working practices, processes, and mental models in response to AI-driven change.",
    conformityRationale:
      "ISO 42001 Clause 6.3 (Planning of changes) and Annex A.8.4 (AI system lifecycle) require structured approaches to managing change in AI systems and their operational context. Adaptive flexibility is the human-side enabler of these change management requirements. Clause 8.1 (Operational planning and control) also requires the organisation to plan, implement, and control processes needed to meet AIMS requirements.",
    iso42001Clauses: [
      {
        clause: "6.3",
        title: "Planning of changes",
        description:
          "When changes to the AIMS are needed, the organisation must carry them out in a planned manner.",
        relevance: "primary",
      },
      {
        clause: "8.1",
        title: "Operational planning and control",
        description:
          "Requires planning, implementing, and controlling processes needed to meet AIMS requirements and implement actions from clause 6.",
        relevance: "primary",
      },
      {
        clause: "A.8.4",
        title: "AI system lifecycle",
        description:
          "Annex A control covering the full lifecycle of AI systems including change management and decommissioning.",
        relevance: "primary",
      },
      {
        clause: "A.9.3",
        title: "Incident management",
        description:
          "Requires processes to respond to AI incidents; adaptive flexibility supports rapid organisational response.",
        relevance: "secondary",
      },
    ],
    euAiActArticles: [
      {
        article: "Article 9",
        title: "Risk management system",
        description:
          "Requires an iterative risk management process throughout the AI system lifecycle — demanding adaptive organisational capacity.",
      },
      {
        article: "Article 72",
        title: "Post-market monitoring",
        description:
          "Deployers of high-risk AI must monitor system performance and adapt processes accordingly.",
      },
    ],
    evidenceArtefacts: [
      "Adaptive Flexibility dimension score and classification",
      "Change readiness sub-score derived from behavioural items",
      "Comparison of attitude vs. behaviour scores revealing implementation gaps",
      "Pulse survey trend data showing responsiveness to AI change events",
    ],
    conformityThreshold: {
      score: 30,
      label: "Developing+",
      description:
        "A score of 30/50 or above indicates sufficient adaptive capacity to support ISO 42001 change management and lifecycle requirements.",
    },
  },
  {
    dimension: "conscious_ownership",
    dimensionLabel: "Conscious Ownership",
    dimensionDescription:
      "The sense of personal and collective accountability for AI outcomes, including ethical implications and downstream impacts.",
    conformityRationale:
      "ISO 42001 Clause 5.2 (Policy) and Annex A.6.1 (Policies for AI) require that AI policies reflect organisational values and assign clear accountability. Conscious ownership is the cultural substrate for these accountability structures. Annex A.8.2 (Responsible use of AI) directly maps to this dimension, requiring that personnel understand and accept responsibility for AI use decisions.",
    iso42001Clauses: [
      {
        clause: "5.2",
        title: "Policy",
        description:
          "Top management must establish an AI policy that includes commitment to responsible AI use and assigns accountability.",
        relevance: "primary",
      },
      {
        clause: "A.6.1",
        title: "Policies for AI",
        description:
          "Annex A control requiring documented policies for AI use that reflect organisational values and accountability structures.",
        relevance: "primary",
      },
      {
        clause: "A.8.2",
        title: "Responsible use of AI",
        description:
          "Requires that the organisation ensures AI systems are used responsibly, with clear lines of accountability for outcomes.",
        relevance: "primary",
      },
      {
        clause: "A.8.5",
        title: "AI system documentation",
        description:
          "Requires documentation of AI systems; conscious ownership drives the diligence needed to maintain accurate records.",
        relevance: "secondary",
      },
    ],
    euAiActArticles: [
      {
        article: "Article 26",
        title: "Obligations of deployers of high-risk AI systems",
        description:
          "Deployers must assign human oversight, maintain logs, and take responsibility for AI system use — requiring a culture of conscious ownership.",
      },
      {
        article: "Article 4",
        title: "AI literacy",
        description:
          "AI literacy encompasses understanding of responsible use and accountability — the core of conscious ownership.",
      },
      {
        article: "Article 13",
        title: "Transparency and provision of information",
        description:
          "Requires deployers to ensure transparency about AI system use; conscious ownership drives proactive disclosure.",
      },
    ],
    evidenceArtefacts: [
      "Conscious Ownership dimension score and maturity classification",
      "Accountability attitude vs. behaviour gap analysis",
      "Risk pattern detection results (e.g., accountability diffusion risk)",
      "Segment analysis showing ownership distribution across roles and levels",
    ],
    conformityThreshold: {
      score: 35,
      label: "Established",
      description:
        "A score of 35/50 or above indicates sufficient conscious ownership to support ISO 42001 accountability requirements and EU AI Act deployer obligations.",
    },
  },
  {
    dimension: "critical_engagement",
    dimensionLabel: "Critical Engagement",
    dimensionDescription:
      "The capacity to evaluate AI outputs critically, question AI recommendations, and maintain appropriate human oversight.",
    conformityRationale:
      "ISO 42001 Annex A.8.3 (Human oversight of AI systems) is the most direct mapping — requiring that humans maintain meaningful oversight and can override AI decisions. Critical engagement is the cognitive and cultural precondition for effective human oversight. Annex A.9.1 (Objectives and planning) and Clause 9.1 (Monitoring) also require critical evaluation of AI system performance.",
    iso42001Clauses: [
      {
        clause: "A.8.3",
        title: "Human oversight of AI systems",
        description:
          "Requires that the organisation implements appropriate human oversight mechanisms, including the ability to override AI system outputs.",
        relevance: "primary",
      },
      {
        clause: "9.1",
        title: "Monitoring, measurement, analysis and evaluation",
        description:
          "Requires critical evaluation of AI system performance against objectives — demanding analytical engagement from personnel.",
        relevance: "primary",
      },
      {
        clause: "A.9.1",
        title: "Objectives and planning to achieve them",
        description:
          "Requires setting measurable AI objectives and critically evaluating progress — supported by a critically engaged workforce.",
        relevance: "secondary",
      },
      {
        clause: "8.4",
        title: "AI system impact assessment",
        description:
          "Requires critical assessment of AI system impacts; critical engagement is the human capability that makes this meaningful.",
        relevance: "primary",
      },
    ],
    euAiActArticles: [
      {
        article: "Article 26",
        title: "Obligations of deployers of high-risk AI systems",
        description:
          "Deployers must ensure human oversight by persons who understand the AI system's capabilities and limitations — requiring critical engagement.",
      },
      {
        article: "Article 14",
        title: "Human oversight",
        description:
          "High-risk AI systems must be designed to allow effective human oversight, including the ability to disregard, override, or reverse AI outputs.",
      },
      {
        article: "Article 9",
        title: "Risk management system",
        description:
          "Requires critical evaluation of residual risks and testing of AI systems — demanding a critically engaged workforce.",
      },
    ],
    evidenceArtefacts: [
      "Critical Engagement dimension score and maturity classification",
      "Human oversight sub-score derived from behavioural items",
      "AI output scrutiny attitude vs. behaviour gap analysis",
      "Risk pattern detection for automation bias or over-reliance patterns",
    ],
    conformityThreshold: {
      score: 38,
      label: "Established+",
      description:
        "A score of 38/50 or above indicates sufficient critical engagement to support ISO 42001 human oversight requirements and EU AI Act Article 14 obligations.",
    },
  },
];

/**
 * Summary of the ISO 42001 AIMS framework and its relationship to HOCS
 */
export const ISO42001_OVERVIEW = {
  standard: "ISO/IEC 42001:2023",
  title: "Artificial Intelligence Management System (AIMS)",
  description:
    "ISO/IEC 42001:2023 is the first international standard for AI management systems. It provides a framework for establishing, implementing, maintaining, and continually improving an AI Management System (AIMS). The standard follows the Annex SL high-level structure common to ISO management system standards, making it compatible with ISO 27001 (information security) and ISO 9001 (quality).",
  euAlignment:
    "As an EU harmonised standard, ISO/IEC 42001 provides a presumption of conformity with relevant EU AI Act requirements when applied. Organisations certified to ISO 42001 can use this as evidence of compliance with Article 9 (risk management), Article 17 (quality management system), and related obligations for high-risk AI system deployers.",
  hocsContribution:
    "HOCS assessment data provides quantitative, structured documentation of the human and cultural dimensions of AI governance — the dimensions that ISO 42001 Clauses 5 (Leadership), 7 (Support), and Annex A.8 (Responsible use) require but that traditional IT audits cannot measure. HOCS scores, trend data, and segment analyses constitute practitioner-generated evidence for ISO 42001 certification processes.",
  keyBenefits: [
    "Quantified evidence for ISO 42001 Clause 7.2 (Competence) and 7.3 (Awareness)",
    "Structured documentation supporting Annex A.8.2 (Responsible use of AI) assessments",
    "Trend data demonstrating continual improvement per Clause 10.3",
    "Segment analysis enabling targeted corrective actions per Clause 10.2",
    "EU AI Act Article 4 (AI literacy) compliance evidence for deployers",
  ],
};

/**
 * Conformity pathway stages — how an organisation progresses from HOCS assessment
 * to ISO 42001 certification readiness
 */
export const CONFORMITY_PATHWAY = [
  {
    stage: 1,
    title: "Baseline Assessment",
    description:
      "Conduct an HOCS assessment to establish baseline scores across all five dimensions. This provides the quantitative foundation for gap analysis against ISO 42001 requirements.",
    aimsMapping: ["Clause 4.1 (Context)", "Clause 6.1 (Risks and opportunities)"],
    deliverable: "HOCS Assessment Report with dimension scores and maturity classification",
  },
  {
    stage: 2,
    title: "Gap Analysis",
    description:
      "Map HOCS dimension scores against ISO 42001 conformity thresholds. Identify dimensions below threshold as priority areas for the AIMS implementation plan.",
    aimsMapping: ["Clause 6.2 (Objectives)", "Annex A.6.2 (AI roles and responsibilities)"],
    deliverable: "ISO 42001 Gap Analysis Report generated from HOCS data",
  },
  {
    stage: 3,
    title: "Action Planning",
    description:
      "Use HOCS's AI-generated recommendations to build targeted interventions for each below-threshold dimension. Assign ownership, timelines, and success metrics.",
    aimsMapping: ["Clause 6.2 (Objectives)", "Clause 10.3 (Continual improvement)"],
    deliverable: "AIMS Implementation Action Plan with HOCS-derived priorities",
  },
  {
    stage: 4,
    title: "Pulse Monitoring",
    description:
      "Deploy HOCS Pulse surveys at 30/60/90-day intervals to track improvement against baseline. Pulse data provides the monitoring evidence required by ISO 42001 Clause 9.1.",
    aimsMapping: ["Clause 9.1 (Monitoring)", "Clause 9.3 (Management review)"],
    deliverable: "Pulse trend reports demonstrating measurable improvement",
  },
  {
    stage: 5,
    title: "Evidence Pack",
    description:
      "Generate the HOCS Evidence Pack — a structured collection of assessment documentation, trend data, and AI-generated narratives formatted to support ISO 42001 certification audits.",
    aimsMapping: ["Clause 7.5 (Documented information)", "Clause 9.2 (Internal audit)"],
    deliverable: "HOCS Evidence Pack (PDF) structured for ISO 42001 certification submission",
  },
  {
    stage: 6,
    title: "Certification Audit",
    description:
      "Present HOCS documentation as evidence during the ISO 42001 Stage 2 certification audit. HOCS data directly addresses the human-dimension clauses that auditors most frequently find underdocumented.",
    aimsMapping: ["Clause 9.2 (Internal audit)", "Annex A.8.3 (Human oversight)"],
    deliverable: "Certification audit evidence package with HOCS artefacts mapped to clauses",
  },
];
