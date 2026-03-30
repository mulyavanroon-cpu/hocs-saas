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
    problem: "Clinical decision support, patient triage, and AI systems that evaluate eligibility for healthcare services are classified as high-risk under Annex III (5a, 5d). Deployers must demonstrate human oversight is genuinely operational — not just stated in policy.",
    hocsResponse: "HOCS's Critical Engagement dimension measures whether clinical and administrative staff actively interrogate AI outputs rather than deferring to them. The Psychological Safety dimension measures whether staff feel safe to raise concerns about AI recommendations. Together, these provide structured, scored evidence that human oversight is real.",
    articles: ["Article 26 — Deployer obligations", "Article 27 — Fundamental Rights Impact Assessment", "Annex III (5a, 5d) — High-risk classification"],
  },
  {
    regulation: "EU AI Act — Article 4 (AI Literacy)",
    icon: Brain,
    problem: "Article 4 requires healthcare organisations deploying AI to ensure staff have a sufficient level of AI literacy. The obligation has been in force since February 2025. Regulators and procurement bodies are beginning to ask for documented evidence — not just training completion records.",
    hocsResponse: "HOCS generates a scored, timestamped Article 4 compliance report that documents the AI literacy level of your workforce across five structured dimensions. It distinguishes between staff who have completed training and staff who have genuinely internalised responsible AI behaviours — a distinction that training logs cannot make.",
    articles: ["Article 4 — AI literacy obligation (in force Feb 2025)", "Article 50 — Transparency obligations"],
  },
  {
    regulation: "EU AI Act — Article 27 (Fundamental Rights Impact Assessment)",
    icon: Shield,
    problem: "Public healthcare organisations and those deploying AI in clinical pathways must complete a Fundamental Rights Impact Assessment before deploying high-risk AI systems. The FRIA requires evidence of human oversight readiness, bias awareness, and accountability structures.",
    hocsResponse: "HOCS's FRIA module uses your organisation's dimension scores as pre-populated evidence for the Article 27 assessment. Psychological Safety, Critical Engagement, and Conscious Ownership scores map directly to the FRIA's human oversight and accountability requirements, reducing the time needed to complete a compliant assessment.",
    articles: ["Article 27 — FRIA mandatory for public healthcare deployers", "Article 9 — Risk management system"],
  },
  {
    regulation: "MDR/IVDR + EU AI Act (Dual Regulation)",
    icon: FileText,
    problem: "AI systems embedded in medical devices are subject to both the Medical Devices Regulation (MDR/IVDR) and the EU AI Act (MDCG 2025-6 guidance). The MDR requires documentation of operator competency and human factors. The AI Act adds Article 4 literacy and Article 26 oversight obligations.",
    hocsResponse: "HOCS's assessment provides structured, scored evidence of operator competency in the human and behavioural dimensions of AI governance. This evidence can be included in the technical documentation required under both MDR Article 10 and EU AI Act Article 11, reducing duplication of compliance effort.",
    articles: ["MDR Article 10 — Technical documentation", "EU AI Act Article 11 — Technical documentation", "MDCG 2025-6 — AI/MDR interplay guidance"],
  },
  {
    regulation: "GDPR Article 9 — Special Category Data",
    icon: Shield,
    problem: "AI systems processing health data are subject to GDPR Article 9's heightened protection requirements. Data Protection Impact Assessments (DPIAs) must demonstrate that staff handling sensitive health data understand the risks of automated processing and exercise meaningful oversight.",
    hocsResponse: "HOCS's Conscious Ownership dimension measures the degree to which staff take personal accountability for AI-related decisions, including those involving sensitive data. This provides behavioural evidence for DPIA documentation that goes beyond procedural controls.",
    articles: ["GDPR Article 9 — Special category data", "GDPR Article 35 — Data Protection Impact Assessment"],
  },
  {
    regulation: "NHS AI Governance (UK)",
    icon: Users,
    problem: "NHS organisations must comply with the AI and Digital Regulations Service guidance, DCB0129/0160 clinical safety standards, and the MHRA's evolving AI regulatory framework (new rulebook expected 2026). Procurement of AI systems requires evidence of governance readiness.",
    hocsResponse: "HOCS provides the behavioural and cultural evidence that NHS procurement and clinical safety teams need: a structured measure of whether the organisation's workforce is ready to deploy and oversee AI safely. The platform generates reports formatted for governance committees and board-level review.",
    articles: ["DCB0129/0160 — Clinical safety standards", "NHS AI Governance Policy", "MHRA AI regulatory framework (2026)"],
  },
];

const hocsFeatures = [
  { feature: "Article 4 AI Literacy Report", description: "Scored, timestamped evidence of workforce AI literacy across five structured dimensions. Ready for regulatory review." },
  { feature: "Fundamental Rights Impact Assessment (FRIA) Module", description: "Structured Article 27 assessment pre-populated with your HOCS dimension scores. Reduces FRIA completion time significantly." },
  { feature: "Human Oversight Evidence", description: "Critical Engagement and Psychological Safety scores provide structured, scored evidence that human oversight of AI is genuinely operational." },
  { feature: "ISO 42001 Gap Analysis", description: "HOCS scores map to ISO 42001 Clauses 6.2, 7.3, and 8.4 — the clauses most relevant to healthcare AI governance." },
  { feature: "Pulse Surveys", description: "Quarterly reassessment tracks whether governance behaviours are sustained after training, change programmes, or new AI deployments." },
  { feature: "Board-Ready Reports", description: "Executive summary and board report formats designed for clinical governance committees and NHS board-level review." },
];

export default function SectorHealthcare() {
  return (
    <PublicLayout>

      {/* Hero */}
      <section style={{ background: BRAND.navy }} className="px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-6"
            style={{ background: "rgba(26,122,109,0.2)", color: "#5BC4B5" }}>
            Sector Guide — Healthcare
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
            AI governance for healthcare organisations
          </h1>
          <p className="text-lg text-gray-300 mb-8 max-w-3xl leading-relaxed">
            Healthcare AI is subject to the most complex regulatory stack in the EU AI Act. Clinical decision support, patient triage, and eligibility assessment systems are all classified as high-risk. HOCS provides the structured, scored evidence that regulators, procurement bodies, and clinical governance committees require — evidence that human oversight is genuinely operational, not just documented.
          </p>
          <div className="flex flex-wrap gap-3">
            {["EU AI Act Annex III", "Article 4 & 27", "MDR/IVDR", "GDPR Article 9", "NHS Governance"].map((tag) => (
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
            { stat: "Annex III", label: "High-risk classification for clinical AI" },
            { stat: "Feb 2025", label: "Article 4 AI literacy obligation in force" },
            { stat: "Article 27", label: "FRIA mandatory before high-risk deployment" },
            { stat: "2026", label: "MHRA AI regulatory rulebook expected" },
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
            The regulatory challenges healthcare organisations face
          </h2>
          <p className="text-muted-foreground mb-10 max-w-2xl">
            Each challenge below represents a specific regulatory obligation. For each one, we explain precisely how HOCS addresses it — not generically, but at the level of specific articles, clauses, and evidence requirements.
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
            HOCS features most relevant to healthcare
          </h2>
          <p className="text-muted-foreground mb-8 max-w-2xl">
            These platform features are specifically relevant to the regulatory obligations healthcare organisations face. All are available within the platform — no custom development required.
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
            <h2 className="text-2xl font-bold mb-3" style={{ color: BRAND.navy }}>How healthcare organisations use HOCS</h2>
            <p className="text-muted-foreground max-w-2xl">
              The following scenarios illustrate how HOCS addresses real governance challenges in healthcare settings. All scenarios are illustrative and based on common patterns observed in regulated healthcare environments.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "NHS Trust — Article 4 Documentation",
                context: "A regional NHS trust deploying an AI-assisted radiology triage tool needed to demonstrate Article 4 AI literacy compliance ahead of a CQC review. Training completion records existed, but auditors required evidence of genuine literacy, not just attendance.",
                outcome: "HOCS provided a scored, timestamped assessment across five dimensions for 47 clinical and administrative staff. The resulting Article 4 Compliance Report gave auditors structured, scored evidence that distinguished between staff who had completed training and those who had internalised responsible AI behaviours.",
                regulation: "EU AI Act Article 4",
              },
              {
                title: "Healthcare Group — FRIA Preparation",
                context: "A private healthcare group was required to complete a Fundamental Rights Impact Assessment before deploying an AI-driven patient eligibility scoring system. The FRIA required documented evidence of human oversight readiness and accountability structures.",
                outcome: "HOCS's FRIA module used the organisation's Conscious Ownership and Critical Engagement dimension scores as pre-populated evidence for the Article 27 assessment. The oversight score was automatically derived from the latest HOCS assessment, reducing FRIA preparation time and providing an auditable evidence trail.",
                regulation: "EU AI Act Article 27",
              },
              {
                title: "Integrated Care Board — Governance Baseline",
                context: "An Integrated Care Board commissioning AI tools from multiple providers needed a consistent method to assess the AI governance readiness of its member organisations before approving deployments.",
                outcome: "HOCS was deployed as a consistent baseline assessment across six member organisations. The resulting cross-organisational benchmark identified two organisations with elevated Lonely Vigilance risk patterns, prompting targeted governance interventions before AI tools were deployed in those settings.",
                regulation: "NHS AI Governance + EU AI Act Annex III",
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
            Start with the HOCS Discovery health check — a 10-item assessment that produces an indicative readiness score and maps your current position to the healthcare regulatory obligations that apply to your organisation.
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
            <Link href="/sectors/financial-services" className="flex items-center gap-1 text-sm font-medium hover:underline" style={{ color: BRAND.teal }}>
              Financial Services <ChevronRight className="w-4 h-4" />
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
