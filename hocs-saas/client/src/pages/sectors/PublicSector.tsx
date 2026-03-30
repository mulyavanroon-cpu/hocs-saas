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
    regulation: "EU AI Act — Article 27 (Fundamental Rights Impact Assessment)",
    icon: Shield,
    problem: "Article 27 makes a Fundamental Rights Impact Assessment mandatory for public authorities before deploying high-risk AI systems. The FRIA must demonstrate human oversight readiness, bias awareness, and accountability structures. It is one of the most demanding compliance obligations in the EU AI Act — and one of the least well understood.",
    hocsResponse: "HOCS's FRIA module uses your organisation's dimension scores as pre-populated evidence for the Article 27 assessment. Psychological Safety, Critical Engagement, and Conscious Ownership scores map directly to the FRIA's human oversight and accountability requirements. The module generates a structured, auditable FRIA document that can be submitted to supervisory authorities.",
    articles: ["Article 27 — FRIA mandatory for public sector deployers", "Article 26 — Deployer obligations", "Article 9 — Risk management system"],
  },
  {
    regulation: "EU AI Act — Article 4 (AI Literacy)",
    icon: Brain,
    problem: "Article 4 requires public authorities deploying AI to ensure staff have a sufficient level of AI literacy. The obligation has been in force since February 2025. Public sector procurement teams are increasingly asking AI suppliers to demonstrate that their clients' staff have documented AI literacy — not just that training has been delivered.",
    hocsResponse: "HOCS generates a scored, timestamped Article 4 compliance report that documents AI literacy across five structured dimensions. For public sector organisations, this report serves as evidence for internal governance committees, supervisory authorities, and procurement due diligence. It distinguishes between training completion and genuine behavioural readiness.",
    articles: ["Article 4 — AI literacy obligation (in force Feb 2025)", "Article 50 — Transparency obligations for public-facing AI"],
  },
  {
    regulation: "EU AI Act — High-Risk AI in Public Services",
    icon: AlertTriangle,
    problem: "AI systems used to evaluate eligibility for public benefits, law enforcement AI, migration and border control AI, and administration of justice AI are all classified as high-risk under Annex III (5a, 6a–e, 7a–d, 8a). Public authorities have a 36-month transition period for existing high-risk AI systems — but that window is closing.",
    hocsResponse: "HOCS's assessment maps your organisation's governance readiness to the specific Annex III categories that apply to your AI deployments. The platform identifies which risk patterns are present and which advisory services are indicated, giving you a prioritised action plan for the transition period.",
    articles: ["Annex III (5a, 6a–e, 7a–d, 8a) — High-risk public sector AI", "Article 26 — Deployer obligations", "Article 17 — Quality management system"],
  },
  {
    regulation: "NIS2 Directive — Critical Infrastructure",
    icon: Shield,
    problem: "NIS2 has been enforceable since October 2024 and covers 18 critical sectors including public administration, healthcare, energy, and transport. It requires comprehensive cybersecurity governance that encompasses AI as a component of critical infrastructure risk. Management bodies are personally liable for NIS2 compliance failures.",
    hocsResponse: "HOCS's Conscious Ownership dimension measures whether management and staff take personal accountability for AI-related risks — directly relevant to NIS2's management body liability provisions. The platform's risk pattern detection identifies governance gaps that could constitute NIS2 compliance weaknesses.",
    articles: ["NIS2 Article 20 — Management body responsibility", "NIS2 Article 21 — Cybersecurity risk management", "NIS2 Annex I/II — Covered sectors"],
  },
  {
    regulation: "AI Procurement Governance",
    icon: Users,
    problem: "Public sector procurement of AI systems is increasingly subject to governance requirements that go beyond technical specifications. Procurement frameworks in the UK (Crown Commercial Service), EU (Public Procurement Directive), and individual member states are beginning to require evidence of AI governance readiness from both suppliers and deploying authorities.",
    hocsResponse: "HOCS provides the behavioural and cultural evidence that procurement teams need: a structured measure of whether the organisation's workforce is ready to deploy and oversee AI safely. The platform's reports are formatted for governance committees and procurement review boards. HOCS scores can also be used to assess the governance readiness of AI suppliers.",
    articles: ["EU Public Procurement Directive 2014/24/EU", "UK Procurement Act 2023", "Crown Commercial Service AI procurement guidance"],
  },
  {
    regulation: "NIST AI Risk Management Framework (AI RMF 1.0)",
    icon: FileText,
    problem: "Organisations working with US federal agencies, NATO, or international partners are increasingly expected to demonstrate alignment with the NIST AI RMF. The GOVERN function of the AI RMF requires evidence of organisational culture, accountability, and workforce competency in AI governance.",
    hocsResponse: "HOCS's five dimensions map directly to the GOVERN and MEASURE functions of the NIST AI RMF. Psychological Safety and Conscious Ownership address GOVERN's culture and accountability requirements. Critical Engagement addresses MEASURE's human oversight requirements. HOCS reports can be formatted to reference NIST AI RMF subcategories.",
    articles: ["NIST AI RMF 1.0 — GOVERN function", "NIST AI RMF 1.0 — MEASURE function", "NIST CSF 2.0 — GOVERN function (new in 2024)"],
  },
];

const hocsFeatures = [
  { feature: "Article 27 FRIA Module", description: "Structured Fundamental Rights Impact Assessment pre-populated with HOCS dimension scores. Generates an auditable FRIA document for supervisory authorities." },
  { feature: "Article 4 AI Literacy Report", description: "Scored, timestamped evidence of workforce AI literacy. Formatted for governance committees, supervisory authorities, and procurement review." },
  { feature: "High-Risk AI Readiness Mapping", description: "Maps your organisation's governance readiness to the specific Annex III categories that apply to your AI deployments." },
  { feature: "NIS2 Management Accountability Evidence", description: "Conscious Ownership scores provide evidence of management body accountability — directly relevant to NIS2 liability provisions." },
  { feature: "NIST AI RMF Alignment Report", description: "Dimension scores mapped to GOVERN and MEASURE functions of the NIST AI RMF for international partner reporting." },
  { feature: "Procurement Readiness Documentation", description: "Reports formatted for procurement review boards and governance committees. Suitable for both internal use and supplier due diligence." },
];

export default function SectorPublicSector() {
  return (
    <PublicLayout>

      {/* Hero */}
      <section style={{ background: BRAND.navy }} className="px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-6"
            style={{ background: "rgba(26,122,109,0.2)", color: "#5BC4B5" }}>
            Sector Guide — Public Sector
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
            AI governance for public sector organisations
          </h1>
          <p className="text-lg text-gray-300 mb-8 max-w-3xl leading-relaxed">
            Public sector AI governance carries the highest accountability obligations in the EU AI Act. Article 27's mandatory Fundamental Rights Impact Assessment, NIS2's management body liability, and the democratic accountability inherent in public service all require evidence that human oversight is genuinely operational. HOCS provides that evidence — structured, scored, and formatted for regulatory and procurement review.
          </p>
          <div className="flex flex-wrap gap-3">
            {["EU AI Act Article 27", "NIS2", "NIST AI RMF", "Procurement Governance", "ISO 42001"].map((tag) => (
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
            { stat: "36 months", label: "Transition period for existing high-risk public sector AI" },
            { stat: "Oct 2024", label: "NIS2 enforceable — management body liability" },
            { stat: "Article 27", label: "FRIA mandatory before high-risk AI deployment" },
            { stat: "Feb 2025", label: "Article 4 AI literacy obligation in force" },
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
            The regulatory challenges public sector organisations face
          </h2>
          <p className="text-muted-foreground mb-10 max-w-2xl">
            Each challenge below represents a specific regulatory obligation. For each one, we explain precisely how HOCS addresses it — at the level of specific articles, directives, and evidence requirements.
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
            HOCS features most relevant to the public sector
          </h2>
          <p className="text-muted-foreground mb-8 max-w-2xl">
            These platform features are specifically relevant to the regulatory obligations public sector organisations face.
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
            <h2 className="text-2xl font-bold mb-3" style={{ color: BRAND.navy }}>How public sector organisations use HOCS</h2>
            <p className="text-muted-foreground max-w-2xl">
              The following scenarios illustrate how HOCS addresses real governance challenges in public sector settings. All scenarios are illustrative and based on common patterns observed in regulated public sector environments.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "Local Authority — FRIA Compliance",
                context: "A local authority deploying an AI system to support benefits eligibility decisions was required to complete a Fundamental Rights Impact Assessment under EU AI Act Article 27 before deployment. The authority needed documented evidence of human oversight readiness and accountability structures across its casework teams.",
                outcome: "HOCS assessed 64 caseworkers and team leaders across three benefit lines. The Conscious Ownership and Critical Engagement scores were used as pre-populated evidence in the FRIA module, and the resulting oversight score provided auditable documentation that human oversight was genuinely operational — not just stated in policy.",
                regulation: "EU AI Act Article 27",
              },
              {
                title: "Central Government Department — Article 4 Procurement",
                context: "A central government department procuring AI tools from multiple suppliers needed a consistent method to assess the AI governance readiness of its own staff before deployment, and to include AI literacy requirements in its procurement specifications.",
                outcome: "HOCS was used to establish a baseline AI literacy score across the department's digital and policy teams. The Article 4 Compliance Report was incorporated into the department's procurement documentation, and the HOCS practitioner tool was specified as a requirement in supplier contracts for AI tools classified as high-risk under Annex III.",
                regulation: "EU AI Act Article 4 + Annex III",
              },
              {
                title: "Public University — NIS2 Governance",
                context: "A public university classified as an essential entity under NIS2 needed to demonstrate that staff responsible for AI-assisted research and administrative systems had sufficient AI governance capability to satisfy NIS2 Article 21 risk management requirements.",
                outcome: "HOCS's Adaptive Flexibility and Psychological Safety dimensions provided evidence of the university's capacity to respond to AI-related incidents and near-misses. The resulting risk pattern analysis identified a Compliance Fatigue pattern in the IT governance team, informing a targeted intervention before the next NIS2 supervisory review.",
                regulation: "NIS2 Article 21",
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
            Start with the HOCS Discovery health check — a 10-item assessment that produces an indicative readiness score and maps your current position to the public sector regulatory obligations that apply to your organisation.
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
            <Link href="/sectors/financial-services" className="flex items-center gap-1 text-sm font-medium hover:underline" style={{ color: BRAND.teal }}>
              Financial Services <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
