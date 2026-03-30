import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, AlertTriangle, XCircle, ChevronRight, RotateCcw } from "lucide-react";

const BRAND = {
  navy: "#0F2B3C",
  teal: "#1A7A6D",
  coral: "#E8734A",
};

const SCALE_LABELS = [
  "Strongly Disagree",
  "Disagree",
  "Neutral",
  "Agree",
  "Strongly Agree",
];

const DIMENSION_LABELS: Record<string, string> = {
  psychological_safety: "Psychological Safety",
  growth_orientation: "Growth Orientation",
  adaptive_flexibility: "Adaptive Flexibility",
  conscious_ownership: "Conscious Ownership",
  critical_engagement: "Critical Engagement",
};

const CATEGORY_COLORS: Record<string, string> = {
  structural_mediator: BRAND.teal,
  developmental_enabler: BRAND.coral,
};

type DiscoveryItem = {
  id: string;
  dimension: string;
  text: string;
  type: string;
};

type ScoreResult = {
  overallScore: number;
  maturityLevel: string;
  dimensions: Array<{
    dimension: string;
    label: string;
    category: string;
    score: number;
    classification: string;
    euAiActArticles: string[];
  }>;
  weakestDimension: { dimension: string; label: string; score: number };
  strongestDimension: { dimension: string; label: string; score: number };
  orgName?: string;
  industry?: string;
  completedAt: string;
};

function ClassificationIcon({ classification }: { classification: string }) {
  if (classification === "low_vulnerability")
    return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
  if (classification === "moderate_vulnerability")
    return <AlertTriangle className="w-4 h-4 text-amber-500" />;
  return <XCircle className="w-4 h-4 text-red-500" />;
}

function MaturityBadge({ level }: { level: string }) {
  const map: Record<string, { label: string; color: string; bg: string }> = {
    developing: { label: "Developing", color: "#DC2626", bg: "#FEF2F2" },
    emerging: { label: "Emerging", color: "#D97706", bg: "#FFFBEB" },
    established: { label: "Established", color: "#059669", bg: "#ECFDF5" },
    optimised: { label: "Optimised", color: "#2563EB", bg: "#EFF6FF" },
  };
  const m = map[level] ?? map.developing;
  return (
    <span
      className="text-sm font-bold px-3 py-1 rounded-full"
      style={{ color: m.color, background: m.bg }}
    >
      {m.label}
    </span>
  );
}

export default function Discovery() {
  const itemsQ = trpc.discovery.getItems.useQuery();
  const items: DiscoveryItem[] = (itemsQ.data as DiscoveryItem[] | undefined) ?? [];

  const [responses, setResponses] = useState<Record<string, number>>({});
  const [orgName, setOrgName] = useState("");
  const [industry, setIndustry] = useState("");
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [currentItem, setCurrentItem] = useState(0);

  const scoreMutation = trpc.discovery.score.useMutation({
    onSuccess: (data) => setResult(data as ScoreResult),
  });

  const totalItems = items.length;
  const answeredCount = Object.keys(responses).length;
  const progress = totalItems > 0 ? (answeredCount / totalItems) * 100 : 0;

  const handleAnswer = (itemId: string, value: number) => {
    const newResponses = { ...responses, [itemId]: value };
    setResponses(newResponses);
    if (currentItem < totalItems - 1) {
      setTimeout(() => setCurrentItem((p) => p + 1), 200);
    }
  };

  const handleSubmit = () => {
    scoreMutation.mutate({ responses, orgName: orgName || undefined, industry: industry || undefined, email: email || undefined });
  };

  const handleReset = () => {
    setResponses({});
    setResult(null);
    setCurrentItem(0);
    setOrgName("");
    setIndustry("");
    setEmail("");
  };

  if (itemsQ.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#F8FAFC" }}>
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: BRAND.teal, borderTopColor: "transparent" }} />
      </div>
    );
  }

  // Results view
  if (result) {
    return (
      <div className="min-h-screen py-12 px-4" style={{ background: "#F8FAFC" }}>
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Header */}
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: BRAND.teal }}>
              AI Literacy Health Check
            </p>
            <h1 className="text-3xl font-bold mb-2" style={{ color: BRAND.navy }}>
              Your Results
            </h1>
            <p className="text-muted-foreground text-sm">
              Based on your 10 responses, here is your organisation's AI governance readiness snapshot.
            </p>
          </div>

          {/* Score card */}
          <Card className="text-center">
            <CardContent className="pt-8 pb-6">
              <div
                className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold"
                style={{ background: BRAND.navy }}
              >
                {result.overallScore}
              </div>
              <p className="text-sm text-muted-foreground mb-2">out of 250</p>
              <MaturityBadge level={result.maturityLevel} />
              <p className="text-xs text-muted-foreground mt-3 max-w-xs mx-auto">
                {result.maturityLevel === "developing" && "Your organisation is at an early stage of AI governance readiness. Structured intervention is recommended."}
                {result.maturityLevel === "emerging" && "Foundations are forming. Targeted development in key areas will accelerate your readiness."}
                {result.maturityLevel === "established" && "Good governance foundations are in place. Focus on consistency and continuous improvement."}
                {result.maturityLevel === "optimised" && "Your organisation demonstrates strong AI governance culture. Maintain and share best practices."}
              </p>
            </CardContent>
          </Card>

          {/* Dimension breakdown */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold" style={{ color: BRAND.navy }}>
                Dimension Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {result.dimensions.map((d) => {
                const pct = (d.score / 50) * 100;
                const color = CATEGORY_COLORS[d.category] ?? BRAND.teal;
                return (
                  <div key={d.dimension}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <ClassificationIcon classification={d.classification} />
                        <span className="text-sm font-medium" style={{ color: BRAND.navy }}>
                          {d.label}
                        </span>
                      </div>
                      <span className="text-sm font-bold tabular-nums" style={{ color }}>
                        {d.score.toFixed(1)}/50
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: color }}
                      />
                    </div>
                    {d.euAiActArticles.length > 0 && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        EU AI Act: {d.euAiActArticles.join(", ")}
                      </p>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Key insights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card style={{ borderColor: BRAND.coral + "44" }}>
              <CardContent className="pt-4 pb-4">
                <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: BRAND.coral }}>
                  Priority Focus
                </p>
                <p className="text-sm font-semibold" style={{ color: BRAND.navy }}>
                  {result.weakestDimension.label}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Score: {result.weakestDimension.score.toFixed(1)}/50 — highest vulnerability
                </p>
              </CardContent>
            </Card>
            <Card style={{ borderColor: BRAND.teal + "44" }}>
              <CardContent className="pt-4 pb-4">
                <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: BRAND.teal }}>
                  Strongest Area
                </p>
                <p className="text-sm font-semibold" style={{ color: BRAND.navy }}>
                  {result.strongestDimension.label}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Score: {result.strongestDimension.score.toFixed(1)}/50 — build on this
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Recommended Tier */}
          {(() => {
            const score = result.overallScore;
            let tierName: string;
            let tierDesc: string;
            let tierColor: string;
            let tierReason: string;
            if (score < 80) {
              tierName = "Essentials";
              tierColor = BRAND.teal;
              tierDesc = "Establish your baseline and understand where governance gaps exist.";
              tierReason = `Your score of ${score}/250 indicates early-stage readiness. Essentials gives you the structured assessment, dimension scores, and EU AI Act Article 4 compliance report you need to understand the current state and build a credible starting point for governance improvement.`;
            } else if (score < 160) {
              tierName = "Professional";
              tierColor = BRAND.coral;
              tierDesc = "Turn insights into action with automatically generated plans and longitudinal tracking.";
              tierReason = `Your score of ${score}/250 suggests governance foundations are forming but require targeted intervention. Professional adds automatically generated action plans, ISO 42001 gap analysis evidence, pulse surveys, and trend tracking — the tools organisations at this stage need to move from awareness to measurable improvement.`;
            } else {
              tierName = "Enterprise";
              tierColor = BRAND.navy;
              tierDesc = "Govern at scale across business units, regions, and complex stakeholder environments.";
              tierReason = `Your score of ${score}/250 indicates strong foundations. Enterprise is designed for organisations ready to embed governance systematically — with multi-unit analytics, board-level reporting, SCIM/SSO integration, and dedicated advisory support.`;
            }
            return (
              <div
                className="rounded-xl border-l-4 p-5"
                style={{ background: "white", borderColor: tierColor, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="text-xs font-bold px-2.5 py-1 rounded-full shrink-0 mt-0.5"
                    style={{ background: tierColor + "18", color: tierColor }}
                  >
                    Recommended
                  </div>
                  <div>
                    <p className="text-sm font-semibold mb-0.5" style={{ color: BRAND.navy }}>
                      HOCS {tierName}
                    </p>
                    <p className="text-xs text-muted-foreground mb-2">{tierDesc}</p>
                    <p className="text-xs leading-relaxed" style={{ color: BRAND.navy + "cc" }}>{tierReason}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href="/tiers">
                    <Button size="sm" style={{ background: tierColor, color: "white" }} className="gap-1.5">
                      See {tierName} features <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                  <a href="mailto:info@theraicenter.org">
                    <Button size="sm" variant="outline" className="gap-1.5">
                      Discuss with an advisor
                    </Button>
                  </a>
                </div>
              </div>
            );
          })()}

          {/* Sector-specific regulatory context */}
          {industry && ["Healthcare", "Financial Services", "Public Sector"].includes(industry) && (() => {
            const sectorData: Record<string, { href: string; obligations: string[]; urgency: string }> = {
              "Healthcare": {
                href: "/sectors/healthcare",
                obligations: ["EU AI Act Annex III (5a, 5d) — clinical AI is high-risk", "Article 27 — Fundamental Rights Impact Assessment mandatory", "MDR/IVDR interaction with AI Act for medical devices", "GDPR Article 9 — special category health data"],
                urgency: "Clinical AI systems face mandatory FRIA obligations before deployment. HOCS's dimension scores provide structured, scored evidence that human oversight is genuinely operational — the hardest part of the FRIA to document.",
              },
              "Financial Services": {
                href: "/sectors/financial-services",
                obligations: ["EU AI Act Annex III (5b, 5c) — credit scoring and insurance AI are high-risk", "DORA (in force Jan 2025) — ICT resilience and AI governance", "EBA AI Guidelines — model risk management", "FCA SM&CR — named individuals personally accountable"],
                urgency: "DORA has been enforceable since January 2025. SM&CR names individuals as personally accountable for AI governance failures. HOCS's Conscious Ownership dimension directly measures whether that accountability is real or nominal.",
              },
              "Public Sector": {
                href: "/sectors/public-sector",
                obligations: ["EU AI Act Annex III (5a, 6–8) — broadest high-risk scope", "Article 27 — FRIA mandatory before high-risk AI deployment", "NIS2 (enforceable Oct 2024) — management body liability", "36-month transition window for existing high-risk AI systems"],
                urgency: "Public authorities face the broadest EU AI Act scope and the highest accountability obligations. The 36-month transition window for existing high-risk AI systems is closing. Article 27 FRIA is mandatory — not optional.",
              },
            };
            const sd = sectorData[industry];
            if (!sd) return null;
            return (
              <div
                className="rounded-xl border p-5"
                style={{ background: "rgba(26,122,109,0.04)", borderColor: BRAND.teal + "40" }}
              >
                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: BRAND.teal }}>
                  {industry} — Regulatory Context
                </p>
                <p className="text-sm leading-relaxed mb-3" style={{ color: BRAND.navy + "cc" }}>
                  {sd.urgency}
                </p>
                <div className="space-y-1 mb-4">
                  {sd.obligations.map((o) => (
                    <div key={o} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <div className="w-1 h-1 rounded-full flex-shrink-0 mt-1.5" style={{ background: BRAND.teal }} />
                      {o}
                    </div>
                  ))}
                </div>
                <a href={sd.href}>
                  <button
                    className="text-xs font-medium underline"
                    style={{ color: BRAND.teal }}
                  >
                    View full {industry} sector guide →
                  </button>
                </a>
              </div>
            );
          })()}

          {/* CTA */}
          <Card style={{ background: BRAND.navy }}>
            <CardContent className="pt-6 pb-6 text-center">
              <p className="text-white font-semibold mb-1">Want the full picture?</p>
              <p className="text-sm mb-4" style={{ color: "rgba(255,255,255,0.7)" }}>
                The full HOCS assessment covers all 50 items across 5 dimensions, with benchmarking, risk pattern analysis, and an EU AI Act Article 4 compliance report.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/">
                  <Button style={{ background: BRAND.coral, color: "white" }} className="hover:opacity-90 gap-2">
                    Start Full Assessment <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <a href="mailto:info@theraicenter.org">
                  <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 gap-2">
                    Talk to an Expert
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>

          <div className="text-center">
            <button
              onClick={handleReset}
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 mx-auto"
            >
              <RotateCcw className="w-3 h-3" /> Retake the health check
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Survey view
  const item = items[currentItem];
  const allAnswered = answeredCount === totalItems;

  return (
    <div className="min-h-screen py-12 px-4" style={{ background: "#F8FAFC" }}>
      <div className="max-w-xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: BRAND.teal }}>
            Free · 2 minutes
          </p>
          <h1 className="text-3xl font-bold mb-2" style={{ color: BRAND.navy }}>
            AI Governance Health Check
          </h1>
          <p className="text-muted-foreground text-sm max-w-sm mx-auto">
            10 questions to assess your organisation's AI literacy readiness across all five HOCS dimensions.
          </p>
        </div>

        {/* Progress */}
        <div>
          <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
            <span>{answeredCount} of {totalItems} answered</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: BRAND.teal }}
            />
          </div>
        </div>

        {/* Current question */}
        {item && (
          <Card>
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center gap-2 mb-4">
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: BRAND.teal + "15", color: BRAND.teal }}
                >
                  {DIMENSION_LABELS[item.dimension] ?? item.dimension}
                </span>
                <span className="text-xs text-muted-foreground">
                  Q{currentItem + 1}/{totalItems}
                </span>
              </div>
              <p className="text-base font-medium mb-6" style={{ color: BRAND.navy }}>
                {item.text}
              </p>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((v) => {
                  const selected = responses[item.id] === v;
                  return (
                    <button
                      key={v}
                      onClick={() => handleAnswer(item.id, v)}
                      className="flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all hover:scale-105"
                      style={{
                        borderColor: selected ? BRAND.teal : "rgba(15,43,60,0.12)",
                        background: selected ? BRAND.teal + "15" : "transparent",
                      }}
                    >
                      <span
                        className="text-lg font-bold"
                        style={{ color: selected ? BRAND.teal : BRAND.navy }}
                      >
                        {v}
                      </span>
                      <span className="text-[9px] text-center leading-tight text-muted-foreground">
                        {SCALE_LABELS[v - 1]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <button
            onClick={() => setCurrentItem((p) => Math.max(0, p - 1))}
            disabled={currentItem === 0}
            className="text-sm text-muted-foreground disabled:opacity-30 hover:text-foreground"
          >
            ← Previous
          </button>
          {currentItem < totalItems - 1 ? (
            <button
              onClick={() => setCurrentItem((p) => Math.min(totalItems - 1, p + 1))}
              className="text-sm font-medium flex items-center gap-1"
              style={{ color: BRAND.teal }}
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={!allAnswered || scoreMutation.isPending}
              style={{ background: BRAND.coral, color: "white" }}
              className="hover:opacity-90 gap-2"
            >
              {scoreMutation.isPending ? "Scoring…" : "See My Results"}
              <ArrowRight className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* Question dots */}
        <div className="flex justify-center gap-1.5 flex-wrap">
          {items.map((it, i) => (
            <button
              key={it.id}
              onClick={() => setCurrentItem(i)}
              className="w-2.5 h-2.5 rounded-full transition-all"
              style={{
                background: responses[it.id]
                  ? BRAND.teal
                  : i === currentItem
                  ? BRAND.navy
                  : "rgba(15,43,60,0.15)",
              }}
            />
          ))}
        </div>

        {/* Optional context fields */}
        {answeredCount >= 5 && (
          <Card>
            <CardContent className="pt-4 pb-4">
              <p className="text-xs font-semibold text-muted-foreground mb-3">
                Optional: personalise your results
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="Organisation name"
                  className="text-sm px-3 py-2 rounded-lg border border-border bg-background focus:outline-none"
                />
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="text-sm px-3 py-2 rounded-lg border border-border bg-background focus:outline-none"
                >
                  <option value="">Sector (optional)</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Financial Services">Financial Services</option>
                  <option value="Public Sector">Public Sector</option>
                  <option value="Insurance">Insurance</option>
                  <option value="Pharmaceuticals">Pharmaceuticals</option>
                  <option value="Energy & Utilities">Energy &amp; Utilities</option>
                  <option value="Transport & Logistics">Transport &amp; Logistics</option>
                  <option value="Technology">Technology</option>
                  <option value="Legal & Professional Services">Legal &amp; Professional Services</option>
                  <option value="Education">Education</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email (to receive a copy of your results)"
                className="w-full text-sm px-3 py-2 rounded-lg border border-border bg-background focus:outline-none mt-3"
              />
            </CardContent>
          </Card>
        )}

        {/* TRAC attribution */}
        <p className="text-center text-xs text-muted-foreground">
          Developed by{" "}
          <a
            href="https://www.theraicenter.org"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:opacity-80"
            style={{ color: BRAND.teal }}
          >
            The Responsible AI Center
          </a>{" "}
          · Based on the HOCS instrument v1.3
        </p>
      </div>
    </div>
  );
}
