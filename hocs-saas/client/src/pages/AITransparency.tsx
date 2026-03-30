/**
 * AI Transparency Statement — EU AI Act Article 50
 *
 * Public page disclosing HOCS's AI-generated content features,
 * how they work, how outputs should be interpreted, and links
 * to the EU AI Office Code of Practice.
 *
 * URL: /ai-transparency
 */
import { Link } from "wouter";
import { ExternalLink, Sparkles, Shield, BookOpen, FileText, MessageSquare, BarChart3, Lightbulb, Info, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const BRAND = {
  navy: "#0F2B3C",
  teal: "#1A7A6D",
  coral: "#E8734A",
};

const AI_FEATURES = [
  {
    name: "Narrative Insights",
    icon: BookOpen,
    description:
      "Generates a written narrative interpretation of your organisation's HOCS assessment results, including dimension-level commentary and thematic synthesis of free-text responses.",
    trigger: "Manually triggered by a Manager or Admin user.",
    model: "General-Purpose AI (GPAI) — large language model.",
    humanReview: "Required. Outputs are advisory and must be reviewed by a qualified professional before use in formal documentation.",
    article50: "Art. 50(2) — disclosure of AI-generated text.",
  },
  {
    name: "Personalised Recommendations",
    icon: Lightbulb,
    description:
      "Produces a prioritised list of intervention recommendations calibrated to your organisation's score profile, industry sector, and size band.",
    trigger: "Manually triggered by a Manager or Admin user.",
    model: "General-Purpose AI (GPAI) — large language model.",
    humanReview: "Required. Recommendations are indicative and should be validated against your organisation's specific context.",
    article50: "Art. 50(2) — disclosure of AI-generated text.",
  },
  {
    name: "Reflective Response Analysis",
    icon: MessageSquare,
    description:
      "Analyses anonymised free-text responses from Section G of the HOCS assessment to identify recurring themes, sentiment patterns, and organisational concerns.",
    trigger: "Manually triggered by a Manager or Admin user.",
    model: "General-Purpose AI (GPAI) — large language model.",
    humanReview: "Required. Thematic analysis is probabilistic and may not capture all nuances of qualitative data.",
    article50: "Art. 50(2) — disclosure of AI-generated text.",
  },
  {
    name: "Board-Ready Report",
    icon: BarChart3,
    description:
      "Generates an executive summary document containing overall HOCS scores, top findings, EU AI Act article readiness indicators, and upcoming milestones.",
    trigger: "Manually triggered by a Manager or Admin user.",
    model: "General-Purpose AI (GPAI) — large language model.",
    humanReview: "Required. A human review acknowledgement is requested before download for use in formal governance submissions.",
    article50: "Art. 50(2) — disclosure of AI-generated text; Art. 50(4) — human editorial control gate.",
  },
  {
    name: "Compliance Evidence Pack",
    icon: Shield,
    description:
      "Compiles a structured compliance documentation package for regulatory submission, including dimension scores, EU AI Act article compliance mapping, action plans, and a formal declaration.",
    trigger: "Manually triggered by a Manager or Admin user.",
    model: "General-Purpose AI (GPAI) — large language model.",
    humanReview: "Required. A human review acknowledgement is requested before download. The declarant confirms the content has been reviewed by a qualified professional.",
    article50: "Art. 50(2) — disclosure of AI-generated text; Art. 50(4) — human editorial control gate.",
  },
  {
    name: "ISO 42001 Gap Analysis",
    icon: FileText,
    description:
      "Produces a gap analysis report mapping HOCS assessment results to ISO/IEC 42001:2023 clauses and EU AI Act obligations, identifying conformity gaps and recommended actions.",
    trigger: "Manually triggered by a Manager or Admin user.",
    model: "General-Purpose AI (GPAI) — large language model.",
    humanReview: "Required. Gap analysis outputs are indicative and do not constitute formal certification advice.",
    article50: "Art. 50(2) — disclosure of AI-generated text.",
  },
  {
    name: "AI Insights Engine",
    icon: Sparkles,
    description:
      "Provides dimension-level narrative interpretation and trend analysis across multiple assessment cycles, surfacing longitudinal patterns in AI readiness and governance maturity.",
    trigger: "Manually triggered by a Manager or Admin user.",
    model: "General-Purpose AI (GPAI) — large language model.",
    humanReview: "Required. Trend interpretations are based on aggregated assessment data and should be contextualised by qualified advisors.",
    article50: "Art. 50(2) — disclosure of AI-generated text.",
  },
];

export default function AITransparency() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b" style={{ borderColor: "rgba(0,0,0,0.08)" }}>
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
              style={{ background: BRAND.teal }}
            >
              A
            </div>
            <span className="font-semibold text-sm" style={{ color: BRAND.navy }}>HOCS</span>
          </div>
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to HOCS
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12 space-y-10">
        {/* Hero */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="text-xs font-medium"
              style={{ borderColor: BRAND.teal + "66", color: BRAND.teal }}
            >
              EU AI Act — Article 50
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: BRAND.navy }}>
            AI Transparency Statement
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed max-w-2xl">
            HOCS uses General-Purpose AI (GPAI) models to generate analytical content within the platform.
            In accordance with Article 50 of the EU AI Act, this page discloses which features use AI generation,
            how outputs should be interpreted, and how to provide feedback.
          </p>
          <div
            className="flex items-start gap-3 p-4 rounded-xl text-sm"
            style={{ background: "rgba(26,122,109,0.06)", borderLeft: `3px solid ${BRAND.teal}` }}
          >
            <Info className="h-4 w-4 shrink-0 mt-0.5" style={{ color: BRAND.teal }} />
            <p className="text-muted-foreground">
              All AI-generated content within HOCS is clearly labelled with an{" "}
              <span className="font-semibold" style={{ color: BRAND.teal }}>AI-Generated Content</span>{" "}
              badge at the point of first exposure. This badge links to this transparency statement.
              No AI-generated content is presented as human-authored.
            </p>
          </div>
        </div>

        {/* Legal basis */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2" style={{ color: BRAND.navy }}>
              <Shield className="h-4 w-4" style={{ color: BRAND.teal }} />
              Legal Basis and Scope
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
            <p>
              Article 50 of the EU AI Act (Regulation (EU) 2024/1689) imposes transparency obligations on providers
              and deployers of AI systems that interact with natural persons or generate synthetic content.
              HOCS is subject to Article 50(2) (AI-generated text) and Article 50(5) (platform-level disclosure).
            </p>
            <p>
              HOCS does not use AI systems for decisions that produce legal or similarly significant effects on
              individuals. All AI-generated content is advisory in nature and requires human review before use
              in formal compliance documentation, governance submissions, or regulatory filings.
            </p>
            <p>
              The AI models used within HOCS are classified as General-Purpose AI (GPAI) models under Chapter V
              of the EU AI Act. HOCS acts as a deployer of these models and has implemented the transparency
              measures described on this page.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="https://digital-strategy.ec.europa.eu/en/policies/ai-office"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
                style={{ color: BRAND.teal }}
              >
                EU AI Office
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="https://artificialintelligenceact.eu/article/50/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
                style={{ color: BRAND.teal }}
              >
                Article 50 Full Text
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="https://artificialintelligenceact.eu/chapter/5/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
                style={{ color: BRAND.teal }}
              >
                GPAI Model Obligations (Chapter V)
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </CardContent>
        </Card>

        {/* AI features table */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold" style={{ color: BRAND.navy }}>
            AI-Powered Features
          </h2>
          <p className="text-sm text-muted-foreground">
            The following features use AI generation. Each is manually triggered by an authorised user
            and requires human review before use in formal documentation.
          </p>
          <div className="space-y-3">
            {AI_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.name} className="overflow-hidden">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: "rgba(26,122,109,0.08)" }}
                      >
                        <Icon className="h-4 w-4" style={{ color: BRAND.teal }} />
                      </div>
                      <div className="flex-1 space-y-2 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-semibold" style={{ color: BRAND.navy }}>
                            {feature.name}
                          </h3>
                          <Badge
                            variant="outline"
                            className="text-[10px] font-mono"
                            style={{ borderColor: BRAND.coral + "66", color: BRAND.coral }}
                          >
                            {feature.article50}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {feature.description}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-0.5">
                              Trigger
                            </p>
                            <p className="text-xs text-foreground">{feature.trigger}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-0.5">
                              Model Type
                            </p>
                            <p className="text-xs text-foreground">{feature.model}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-0.5">
                              Human Review
                            </p>
                            <p className="text-xs text-foreground">{feature.humanReview}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Safeguards */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2" style={{ color: BRAND.navy }}>
              <Shield className="h-4 w-4" style={{ color: BRAND.teal }} />
              Safeguards and Human Oversight
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
            <ul className="space-y-2">
              {[
                "All AI-generated outputs are labelled at the point of first exposure with an 'AI-Generated Content' badge.",
                "Board Reports and Compliance Evidence Packs require an explicit human review acknowledgement before download for use in formal submissions.",
                "No AI-generated content is used for automated decision-making that produces legal or similarly significant effects on individuals.",
                "AI generation is always manually triggered by an authorised Manager or Admin user — no autonomous generation occurs.",
                "All AI generation events are logged server-side with feature name, timestamp, and organisation identifier (no personal data) for a minimum of 12 months.",
                "HOCS does not use AI to assess, score, or classify individual respondents. Scoring is deterministic and based on validated psychometric algorithms.",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <div
                    className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold text-white"
                    style={{ background: BRAND.teal }}
                  >
                    {i + 1}
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Feedback */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2" style={{ color: BRAND.navy }}>
              <MessageSquare className="h-4 w-4" style={{ color: BRAND.teal }} />
              Feedback and Concerns
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
            <p>
              If you have concerns about AI-generated content produced by HOCS, or wish to report an inaccurate,
              misleading, or harmful output, please contact us at{" "}
              <a
                href="mailto:info@theraicenter.org"
                className="font-medium hover:underline"
                style={{ color: BRAND.teal }}
              >
                info@theraicenter.org
              </a>
              . We aim to respond within 5 business days.
            </p>
            <p>
              HOCS is developed and operated by{" "}
              <span className="font-medium text-foreground">The Responsible AI Center</span>.
              Mulya van Roon, Founder &amp; Principal Advisor, is the designated AI transparency contact.
            </p>
            <p className="text-xs">
              This transparency statement was last updated on{" "}
              <span className="font-medium text-foreground">
                {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
              </span>
              .
            </p>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="border-t mt-16 py-8" style={{ borderColor: "rgba(0,0,0,0.08)" }}>
        <div className="max-w-4xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} The Responsible AI Center. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a
              href="https://digital-strategy.ec.europa.eu/en/policies/ai-office"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline flex items-center gap-1"
            >
              EU AI Office <ExternalLink className="h-2.5 w-2.5" />
            </a>
            <Link href="/" className="hover:underline">Back to HOCS</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
