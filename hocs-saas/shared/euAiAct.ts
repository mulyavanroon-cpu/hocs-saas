/**
 * EU AI Act regulatory intelligence data
 * Regulation (EU) 2024/1689 — entered into force 1 August 2024
 */

import type { Dimension } from "./hocsInstrument";

export type MilestoneStatus = "in_force" | "approaching" | "future";

export interface EuAiActMilestone {
  id: string;
  title: string;
  description: string;
  applicationDate: string; // ISO date string
  articles: string[];
  officialUrl: string;
  relevanceNote: string;
}

export const EU_AI_ACT_MILESTONES: EuAiActMilestone[] = [
  {
    id: "entry_into_force",
    title: "Entry into force",
    description:
      "The EU AI Act (Regulation (EU) 2024/1689) entered into force 20 days after publication in the Official Journal.",
    applicationDate: "2024-08-01",
    articles: ["Art. 1–4"],
    officialUrl:
      "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
    relevanceNote:
      "Establishes the legal framework. All organisations should be aware of scope and definitions.",
  },
  {
    id: "prohibited_practices",
    title: "Prohibited AI practices apply",
    description:
      "Prohibitions on unacceptable-risk AI systems (manipulation, social scoring, real-time biometric surveillance) become enforceable.",
    applicationDate: "2025-02-02",
    articles: ["Art. 5"],
    officialUrl:
      "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
    relevanceNote:
      "Organisations must audit AI systems for prohibited practices and decommission non-compliant systems.",
  },
  {
    id: "codes_of_practice",
    title: "Codes of practice apply",
    description:
      "Codes of practice for general-purpose AI model providers become applicable.",
    applicationDate: "2025-05-02",
    articles: ["Art. 56"],
    officialUrl:
      "https://digital-strategy.ec.europa.eu/en/policies/ai-office",
    relevanceNote:
      "Organisations using GPAI models (e.g. GPT-4, Claude) should review provider compliance with codes.",
  },
  {
    id: "general_provisions",
    title: "General provisions for high-risk AI systems",
    description:
      "Obligations for high-risk AI systems listed in Annex I apply, excluding private sector providers.",
    applicationDate: "2025-08-02",
    articles: ["Art. 6", "Art. 9", "Art. 14", "Art. 26"],
    officialUrl:
      "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
    relevanceNote:
      "Deployers of high-risk AI systems must implement risk management, human oversight, and accountability structures.",
  },
  {
    id: "full_application",
    title: "Full application — all provisions",
    description:
      "All remaining provisions apply, including Article 4 AI literacy obligation for all providers and deployers, and obligations for high-risk AI systems and general-purpose AI models.",
    applicationDate: "2026-08-02",
    articles: ["Art. 4", "Art. 9", "Art. 14", "Art. 26", "Art. 50", "Art. 52"],
    officialUrl:
      "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
    relevanceNote:
      "Critical deadline. Article 4 AI literacy obligation applies to ALL providers and deployers regardless of risk classification.",
  },
  {
    id: "public_authority_obligations",
    title: "High-risk AI — public authority obligations",
    description:
      "Obligations for high-risk AI systems used by public authorities in Annex I, point 1 apply.",
    applicationDate: "2027-08-02",
    articles: ["Art. 6"],
    officialUrl:
      "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
    relevanceNote:
      "Relevant for public sector organisations and government contractors using AI in listed domains.",
  },
];

export function getMilestoneStatus(applicationDate: string): MilestoneStatus {
  const now = new Date();
  const date = new Date(applicationDate);
  const daysUntil = Math.ceil(
    (date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysUntil <= 0) return "in_force";
  if (daysUntil <= 180) return "approaching";
  return "future";
}

export function getDaysUntil(applicationDate: string): number {
  const now = new Date();
  const date = new Date(applicationDate);
  return Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

// ── Article-to-HOCS dimension mapping ─────────────────────────────────────────

export interface ArticleMapping {
  article: string;
  title: string;
  obligation: string;
  dimensions: Dimension[];
  penalty: string;
}

export const ARTICLE_MAPPINGS: ArticleMapping[] = [
  {
    article: "Article 4",
    title: "AI Literacy",
    obligation:
      "Providers and deployers shall ensure a sufficient level of AI literacy of their staff and other persons dealing with the operation and use of AI systems on their behalf.",
    dimensions: ["psychological_safety", "growth_orientation"],
    penalty: "Up to €15M or 3% of global annual turnover",
  },
  {
    article: "Article 9",
    title: "Risk Management System",
    obligation:
      "Providers of high-risk AI systems shall establish, implement, document and maintain a risk management system throughout the entire lifecycle of the AI system.",
    dimensions: ["conscious_ownership", "adaptive_flexibility"],
    penalty: "Up to €30M or 6% of global annual turnover",
  },
  {
    article: "Article 14",
    title: "Human Oversight",
    obligation:
      "High-risk AI systems shall be designed and developed with appropriate human-machine interface tools enabling effective oversight by natural persons during the period of use.",
    dimensions: ["critical_engagement", "psychological_safety"],
    penalty: "Up to €30M or 6% of global annual turnover",
  },
  {
    article: "Article 26",
    title: "Obligations of Deployers",
    obligation:
      "Deployers shall assign human oversight to natural persons who have the necessary competence, training and authority to carry out that role.",
    dimensions: ["conscious_ownership", "critical_engagement"],
    penalty: "Up to €15M or 3% of global annual turnover",
  },
];

// ── Regulatory updates (curated feed) ─────────────────────────────────────────

export interface RegulatoryUpdate {
  id: string;
  date: string;
  title: string;
  summary: string;
  url: string;
  tags: string[];
  relevance: "critical" | "important" | "monitor";
}

export const REGULATORY_UPDATES: RegulatoryUpdate[] = [
  {
    id: "upd_001",
    date: "2025-01-15",
    title: "EU AI Office publishes first draft Code of Practice for GPAI models",
    summary:
      "The EU AI Office released the first draft Code of Practice for general-purpose AI model providers, covering transparency, copyright, and systemic risk assessment obligations under Article 56.",
    url: "https://digital-strategy.ec.europa.eu/en/policies/ai-office",
    tags: ["GPAI", "Art. 56", "Code of Practice"],
    relevance: "important",
  },
  {
    id: "upd_002",
    date: "2025-02-02",
    title: "Prohibited AI practices provisions enter into force",
    summary:
      "Article 5 prohibitions on unacceptable-risk AI systems became enforceable on 2 February 2025. Organisations must have completed audits and decommissioned non-compliant systems.",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
    tags: ["Art. 5", "Prohibited practices", "Enforcement"],
    relevance: "critical",
  },
  {
    id: "upd_003",
    date: "2025-03-01",
    title: "AI Office guidance on Article 4 AI literacy requirements published",
    summary:
      "The EU AI Office published non-binding guidance clarifying the scope of the Article 4 AI literacy obligation, including recommended competency frameworks and documentation approaches for demonstrating compliance.",
    url: "https://digital-strategy.ec.europa.eu/en/policies/ai-office",
    tags: ["Art. 4", "AI Literacy", "Guidance"],
    relevance: "critical",
  },
  {
    id: "upd_004",
    date: "2025-02-20",
    title: "European standardisation bodies publish AI Act harmonised standards roadmap",
    summary:
      "CEN/CENELEC published a roadmap for harmonised standards under the EU AI Act, with initial standards expected by Q4 2025. ISO 42001 alignment confirmed as a reference framework.",
    url: "https://www.cencenelec.eu/areas-of-work/cen-cenelec-topics/artificial-intelligence/",
    tags: ["Standards", "ISO 42001", "Harmonised standards"],
    relevance: "important",
  },
  {
    id: "upd_005",
    date: "2025-01-28",
    title: "First national AI Act supervisory authorities designated",
    summary:
      "Several EU member states have designated their national competent authorities under Article 70, with the Netherlands (Rijksdienst voor Digitale Infrastructuur) and Germany (Bundesnetzagentur) among the first to announce.",
    url: "https://digital-strategy.ec.europa.eu/en/policies/ai-office",
    tags: ["Enforcement", "National authorities", "Art. 70"],
    relevance: "important",
  },
  {
    id: "upd_006",
    date: "2024-12-10",
    title: "EU AI Act conformity assessment templates published",
    summary:
      "The European Commission published template documentation for high-risk AI system conformity assessments, including technical documentation requirements under Annex IV.",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
    tags: ["Conformity assessment", "High-risk AI", "Annex IV"],
    relevance: "important",
  },
];
