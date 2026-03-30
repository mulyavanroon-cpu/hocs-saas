import { Link } from "wouter";
import { ArrowRight, CheckCircle2, AlertTriangle, FileText, Shield, Users, Brain, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import PublicLayout from "@/components/PublicLayout";

const BRAND = {
  navy: "#0F2B3C",
  teal: "#1A7A6D",
  coral: "#E8734A",
};

const challenges = [
  {
    regulation: "EU AI Act — Annex III (High-Risk AI)",
    icon: AlertTriangle,
    problem: "AI systems used for credit scoring, creditworthiness evaluation, and risk assessment and pricing in life and health insurance are classified as high-risk under Annex III (5b, 5c). Deployers must demonstrate that human oversight is genuinely operational and that staff can meaningfully challenge AI outputs.",
    hocsResponse: "HOCS's Critical Engagement dimension measures whether front-office, risk, and compliance staff actively interrogate AI outputs rather than accepting them uncritically. This provides structured, scored evidence of meaningful human oversight — the standard that Article 26 requires and that model risk management frameworks demand.",
    articles: ["Article 26 — Deployer obligations", "Annex III (5b, 5c) — High-risk classification", "Article 14 — Human oversight"],
  },
  {
    regulation: "EU AI Act — Article 4 (AI Literacy)",
    icon: Brain,
    problem: "Article 4 requires financial institutions deploying AI to ensure staff have a sufficient level of AI literacy. The EBA's November 2025 factsheet confirms the EU AI Act is additive to existing banking legislation — not a replacement. Regulators are beginning to expect documented evidence of literacy levels, not just training records.",
    hocsResponse: "HOCS generates a scored, timestamped Article 4 compliance report that documents AI literacy across five structured dimensions. It distinguishes between staff who have completed training and staff who have genuinely internalised responsible AI behaviours — a distinction that is increasingly important in regulatory examinations and internal audit reviews.",
    articles: ["Article 4 — AI literacy obligation (in force Feb 2025)", "EBA AI Governance Factsheet (Nov 2025)"],
  },
  {
    regulation: "DORA — Digital Operational Resilience Act",
    icon: Shield,
    problem: "DORA has been in force since January 2025 and requires financial entities to manage ICT risk comprehensively, including the human factors component of operational resilience. AI systems are a significant and growing component of ICT risk. DORA's requirements for ICT risk management, incident reporting, and third-party risk all have a human oversight dimension.",
    hocsResponse: "HOCS's Conscious Ownership and Adaptive Flexibility dimension scores map directly to DORA's human factors requirements: does your workforce take personal accountability for AI-related operational risk, and can it adapt when AI systems behave unexpectedly? HOCS generates a DORA-aligned evidence summary that can be included in ICT risk management documentation.",
    articles: ["DORA Articles 5–16 — ICT risk management", "DORA Article 28 — Third-party ICT risk", "DORA Article 17 — ICT-related incident management"],
  },
  {
    regulation: "FCA AI Approach & SM&CR Accountability",
    icon: Users,
    problem: "The FCA applies its existing Senior Managers and Certification Regime (SM&CR) accountability rules to AI governance. Named Senior Managers are personally accountable for AI decisions within their area of responsibility. The FCA's September 2025 AI approach paper makes clear that existing conduct rules apply to AI — firms cannot treat AI as a separate governance category.",
    hocsResponse: "HOCS's Conscious Ownership dimension measures the degree to which staff — including senior managers — take personal accountability for AI-related decisions. This provides evidence that the accountability culture required by SM&CR is present in practice, not just in governance frameworks. HOCS reports can be formatted for SM&CR accountability mapping.",
    articles: ["SM&CR — Senior Managers Regime", "FCA AI Approach Paper (Sep 2025)", "FCA Principles for Business — Principle 3 (Management and control)"],
  },
  {
    regulation: "EBA Model Risk Management Guidelines",
    icon: FileText,
    problem: "The EBA's model risk management guidelines require financial institutions to demonstrate that AI models are subject to meaningful human review, that explainability is maintained, and that model governance is embedded in the organisation's culture — not just its policies.",
    hocsResponse: "HOCS's Critical Engagement and Psychological Safety dimensions provide validated evidence that the human review and challenge culture required by EBA model governance is present. The platform's pulse survey capability allows quarterly reassessment to demonstrate that governance behaviours are sustained over time.",
    articles: ["EBA Model Risk Management Guidelines", "EBA AI Governance Factsheet (Nov 2025)", "CRR/CRD — Model validation requirements"],
  },
  {
    regulation: "ISO 42001 AI Management System",
    icon: Shield,
    problem: "Financial institutions increasingly face client and counterparty requests to demonstrate ISO 42001 alignment as part of third-party due diligence. Clauses 6.2 (objectives), 7.3 (awareness), and 8.4 (human oversight) are the clauses most commonly scrutinised in financial services procurement.",
    hocsResponse: "HOCS generates gap analysis evidence specifically for ISO 42001 Clauses 6.2, 7.3, and 8.4. The platform does not provide certification — that requires an accredited certification body — but it provides the behavioural and cultural evidence that makes those clauses demonstrable rather than merely asserted.",
    articles: ["ISO 42001 Clause 6.2 — AI objectives", "ISO 42001 Clause 7.3 — Awareness", "ISO 42001 Clause 8.4 — Human oversight"],
  },
];

const hocsFeatures = [
  { feature: "Article 4 AI Literacy Report", description: "Scored, timestamped evidence of workforce AI literacy. Ready for regulatory examination and internal audit review." },
  { feature: "DORA Human Factors Evidence", description: "Conscious Ownership and Adaptive Flexibility scores mapped to DORA ICT risk management requirements." },
  { feature: "SM&CR Accountability Mapping", description: "Dimension scores formatted for Senior Manager accountability documentation under the FCA's conduct rules." },
  { feature: "ISO 42001 Gap Analysis", description: "Evidence for Clauses 6.2, 7.3, and 8.4 — the clauses most relevant to financial services AI governance." },
  { feature: "Pulse Surveys", description: "Quarterly reassessment demonstrates sustained governance behaviours — essential for ongoing regulatory and audit scrutiny." },
  { feature: "Risk Pattern Detection", description: "Cross-dimensional risk patterns (e.g., automation bias, accountability gaps) flagged with specific advisory service recommendations." },
];

export default function SectorFinancialServices() {
  return (
    <PublicLayout>

      {/* Hero */}
      <section style={{ background: BRAND.navy }} className="px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-6"
            style={{ background: "rgba(26,122,109,0.2)", color: "#5BC4B5" }}>
            Sector Guide — Financial Services
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
            AI governance for financial services organisations
          </h1>
          <p className="text-lg text-gray-300 mb-8 max-w-3xl leading-relaxed">
            Financial services AI governance sits at the intersection of the EU AI Act, DORA, EBA guidelines, and FCA conduct rules. Credit scoring, insurance pricing, and risk assessment AI are all high-risk under Annex III. HOCS provides the structured, scored evidence that regulators, internal audit, and counterparty due diligence teams require — evidence that human oversight and accountability culture are genuinely embedded.
          </p>
          <div className="flex flex-wrap gap-3">
            {["EU AI Act Annex III", "DORA", "EBA Guidelines", "FCA SM&CR", "ISO 42001"].map((tag) => (
              <span key={tag} className="px-3 py-1 rounded-full text-xs font-medium border border-white/20 text-white/80">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Key stat bar */}
      <section className="border-b border-gray-100 px-6 py-8" style={{ background: "#F8FAFB" }}>
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { stat: "Jan 2025", label: "DORA in force — ICT risk management obligations" },
            { stat: "Annex III", label: "Credit scoring and insurance AI classified high-risk" },
            { stat: "Nov 2025", label: "EBA AI governance factsheet published" },
            { stat: "SM&CR", label: "Named Senior Managers accountable for AI decisions" },
          ].map(({ stat, label }) => (
            <div key={stat} className="text-center">
              <div className="text-2xl font-bold mb-1" style={{ color: BRAND.teal }}>{stat}</div>
              <div className="text-sm text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Regulatory challenges */}
      <section className="px-6 py-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold mb-3" style={{ color: BRAND.navy }}>
            The regulatory challenges financial services organisations face
          </h2>
          <p className="text-muted-foreground mb-10 max-w-2xl">
            Each challenge below represents a specific regulatory obligation. For each one, we explain precisely how HOCS addresses it — at the level of specific articles, guidelines, and evidence requirements.
          </p>
          <div className="space-y-6">
            {challenges.map((c) => {
              const Icon = c.icon;
              return (
                <Card key={c.regulation} className="border border-gray-200">
                  <CardContent className="pt-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <div className="flex items-start gap-3 mb-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                            style={{ background: "rgba(232,115,74,0.1)" }}>
                            <Icon className="w-4 h-4" style={{ color: BRAND.coral }} />
                          </div>
                          <div>
                            <div className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: BRAND.coral }}>
                              Regulatory challenge
                            </div>
                            <h3 className="font-semibold text-base" style={{ color: BRAND.navy }}>{c.regulation}</h3>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed mb-4">{c.problem}</p>
                        <div className="space-y-1">
                          {c.articles.map((a) => (
                            <div key={a} className="flex items-center gap-2 text-xs text-muted-foreground">
                              <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: BRAND.coral }} />
                              {a}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-lg p-4" style={{ background: "rgba(26,122,109,0.05)", borderLeft: `3px solid ${BRAND.teal}` }}>
                        <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: BRAND.teal }}>
                          How HOCS addresses this
                        </div>
                        <p className="text-sm text-gray-700 leading-relaxed">{c.hocsResponse}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOCS features for this sector */}
      <section className="px-6 py-16" style={{ background: "#F8FAFB" }}>
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold mb-3" style={{ color: BRAND.navy }}>
            HOCS features most relevant to financial services
          </h2>
          <p className="text-muted-foreground mb-8 max-w-2xl">
            These platform features are specifically relevant to the regulatory obligations financial services organisations face.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {hocsFeatures.map((f) => (
              <div key={f.feature} className="bg-white rounded-lg border border-gray-200 p-5">
                <div className="flex items-start gap-2 mb-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: BRAND.teal }} />
                  <h4 className="font-semibold text-sm" style={{ color: BRAND.navy }}>{f.feature}</h4>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed pl-6">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scenario Descriptions */}
      <section className="px-6 py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="mb-10">
            <h2 className="text-2xl font-bold mb-3" style={{ color: BRAND.navy }}>How financial services organisations use HOCS</h2>
            <p className="text-muted-foreground max-w-2xl">
              The following scenarios illustrate how HOCS addresses real governance challenges in financial services settings. All scenarios are illustrative and based on common patterns observed in regulated financial environments.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "Investment Manager — DORA ICT Governance",
                context: "A mid-sized investment management firm needed to demonstrate that staff responsible for AI-assisted trading systems had sufficient AI literacy and oversight capability to satisfy DORA Article 13 ICT governance requirements. The firm's existing training records did not provide the granular evidence required.",
                outcome: "HOCS assessed 32 staff across three business lines. The Critical Engagement and Conscious Ownership dimension scores provided validated evidence of oversight capability that was incorporated into the firm's DORA ICT risk management documentation, satisfying the regulator's request for evidence of human oversight of automated systems.",
                regulation: "DORA Article 13",
              },
              {
                title: "Retail Bank — SM&CR AI Accountability",
                context: "A retail bank was preparing for an FCA supervisory review of its AI governance arrangements. Senior Managers under SM&CR needed to demonstrate that they had taken reasonable steps to ensure staff under their responsibility understood the risks of the AI systems they were overseeing.",
                outcome: "HOCS provided individual and team-level dimension scores for 18 senior managers and their direct reports. The Conscious Ownership scores were used as evidence of the reasonable steps taken, and the resulting risk patterns informed a targeted coaching programme for two senior managers with elevated Lonely Vigilance profiles.",
                regulation: "SM&CR + FCA AI Governance",
              },
              {
                title: "Insurance Group — MiFID II Suitability",
                context: "An insurance group using AI to support product suitability assessments needed to demonstrate that advisers were not over-relying on AI recommendations and were exercising independent judgement in line with MiFID II suitability obligations.",
                outcome: "HOCS's Critical Engagement dimension provided a structured measure of the degree to which advisers actively interrogated AI suitability outputs rather than deferring to them. The assessment identified a Silent Automation risk pattern in one product line, prompting a targeted intervention before the next FCA review cycle.",
                regulation: "MiFID II + EU AI Act Annex III",
              },
            ].map((s, i) => (
              <Card key={i} className="border-0 shadow-sm">
                <CardContent className="p-6">
                  <div className="mb-3">
                    <span className="text-xs font-semibold px-2 py-1 rounded-full" style={{ background: `${BRAND.teal}15`, color: BRAND.teal }}>{s.regulation}</span>
                  </div>
                  <h3 className="font-semibold text-base mb-2" style={{ color: BRAND.navy }}>{s.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3 leading-relaxed"><strong>Context:</strong> {s.context}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed"><strong>Outcome:</strong> {s.outcome}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: BRAND.navy }} className="px-6 py-16">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-white mb-4">
            See how HOCS maps to your specific obligations
          </h2>
          <p className="text-gray-300 mb-8">
            Start with the HOCS Discovery health check — a 10-item assessment that produces an indicative readiness score and maps your current position to the financial services regulatory obligations that apply to your organisation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/discovery">
              <Button size="lg" style={{ background: BRAND.coral }} className="text-white hover:opacity-90">
                Start Discovery Health Check <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <a href="mailto:info@theraicenter.org">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                Speak to an adviser
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Footer nav */}
      <section className="px-6 py-8 border-t border-gray-100">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">Explore other sectors</p>
          <div className="flex gap-4">
            <Link href="/sectors/healthcare" className="flex items-center gap-1 text-sm font-medium hover:underline" style={{ color: BRAND.teal }}>
              Healthcare <ChevronRight className="w-4 h-4" />
            </Link>
            <Link href="/sectors/public-sector" className="flex items-center gap-1 text-sm font-medium hover:underline" style={{ color: BRAND.teal }}>
              Public Sector <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
