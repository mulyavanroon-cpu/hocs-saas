import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { ExternalLink, AlertTriangle, CheckCircle2, Clock, Info, ArrowLeft, BookOpen, Rss, RefreshCw, TriangleAlert, FileText, Calendar, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { HOCS_ISO42001_MAPPING } from "@shared/iso42001Mapping";

// Build a lookup: EU AI Act article → deduplicated ISO 42001 primary clauses
const ARTICLE_ISO_LOOKUP: Record<string, string[]> = {};
for (const dim of HOCS_ISO42001_MAPPING) {
  for (const art of dim.euAiActArticles) {
    if (!ARTICLE_ISO_LOOKUP[art.article]) ARTICLE_ISO_LOOKUP[art.article] = [];
    for (const c of dim.iso42001Clauses) {
      if (c.relevance === "primary" && !ARTICLE_ISO_LOOKUP[art.article].includes(c.clause)) {
        ARTICLE_ISO_LOOKUP[art.article].push(c.clause);
      }
    }
  }
}

const BRAND = {
  navy: "#0F2B3C",
  teal: "#1A7A6D",
  coral: "#E8734A",
};

function MilestoneStatusBadge({ status, daysUntil }: { status: string; daysUntil: number }) {
  if (status === "in_force") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">
        <CheckCircle2 className="w-3.5 h-3.5" /> In Force
      </span>
    );
  }
  if (status === "approaching") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700">
        <Clock className="w-3.5 h-3.5" /> {daysUntil}d remaining
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
      <Info className="w-3.5 h-3.5" /> {daysUntil}d away
    </span>
  );
}

function ReadinessDot({ readiness }: { readiness: string }) {
  const map: Record<string, string> = {
    green: "bg-emerald-500",
    amber: "bg-amber-400",
    red: "bg-red-500",
    no_data: "bg-slate-300",
  };
  return (
    <span
      className={`inline-block w-2.5 h-2.5 rounded-full ${map[readiness] ?? "bg-slate-300"}`}
      title={readiness === "no_data" ? "No assessment data" : readiness}
    />
  );
}

function RelevanceBadge({ relevance }: { relevance: string }) {
  if (relevance === "critical") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
        <AlertTriangle className="w-3 h-3" /> Critical
      </span>
    );
  }
  if (relevance === "important") {
    return (
      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
        Important
      </span>
    );
  }
  return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
      Monitor
    </span>
  );
}

export default function RegulatoryIntelligence() {
  const { user } = useAuth();
  const milestonesQ = trpc.regulatory.getMilestones.useQuery();
  const articleMappingQ = trpc.regulatory.getArticleMapping.useQuery({ assessmentId: undefined });
  const updatesQ = trpc.regulatory.getUpdates.useQuery();
  const liveFeedQ = trpc.regulatory.getLiveFeed.useQuery();
  const [feedTab, setFeedTab] = useState<"curated" | "live">("live");
  const [omnibusExpanded, setOmnibusExpanded] = useState(false);

  const milestones = milestonesQ.data ?? [];
  const articleMappings = articleMappingQ.data ?? [];
  const updates = updatesQ.data ?? [];
  const liveItems = liveFeedQ.data ?? [];

  // Sort milestones chronologically
  const sortedMilestones = [...milestones].sort(
    (a, b) => new Date(a.applicationDate).getTime() - new Date(b.applicationDate).getTime()
  );

  // Days until full application (date subject to change pending Digital Omnibus)
  const fullApplicationMilestone = milestones.find((m) => m.id === "full_application");
  const daysToFullApplication = fullApplicationMilestone?.daysUntil ?? 0;

  const [, navigate] = useLocation();
  const params = useParams<{ orgId: string }>();
  const orgId = params.orgId ?? "";

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      {/* Back button */}
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/dashboard/${orgId}`)}
          className="gap-1.5 text-muted-foreground hover:text-foreground -ml-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Button>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: BRAND.navy }}>
            EU AI Act Regulatory Intelligence
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Live compliance tracking — Regulation (EU) 2024/1689
          </p>
        </div>
        <a
          href="https://digital-strategy.ec.europa.eu/en/policies/ai-office"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-all hover:opacity-80"
          style={{ borderColor: BRAND.teal + "66", color: BRAND.teal }}
        >
          <ExternalLink className="w-3.5 h-3.5" />
          EU AI Office
        </a>
      </div>

      {/* Digital Omnibus notice card */}
      <div
        className="rounded-2xl border-2 p-5"
        style={{ borderColor: BRAND.coral + "55", background: BRAND.coral + "08" }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1">
            <TriangleAlert className="w-5 h-5 shrink-0 mt-0.5" style={{ color: BRAND.coral }} />
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <p className="text-sm font-bold" style={{ color: BRAND.navy }}>
                  Digital Omnibus — AI Act amendment in progress
                </p>
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: BRAND.coral + "20", color: BRAND.coral }}
                >
                  Not yet adopted
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: "#4A5568" }}>
                The European Commission published the Digital Omnibus package on 19 November 2025, proposing amendments to the EU AI Act to delay certain application dates.
                The EU Council agreed its position on 13 March 2026; the European Parliament committees adopted their joint position on 18 March 2026 (101–9).
                A full Parliament plenary vote was expected on 26 March 2026, after which trilogue negotiations with the Council will begin.
                <strong> Until formally adopted, the original AI Act deadlines remain legally in force.</strong>
              </p>
              {omnibusExpanded && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-semibold" style={{ color: BRAND.navy }}>Proposed changes to application dates</p>
                  <div className="rounded-xl overflow-hidden border" style={{ borderColor: "rgba(15,43,60,0.1)" }}>
                    <table className="w-full text-xs">
                      <thead>
                        <tr style={{ background: "rgba(15,43,60,0.05)" }}>
                          <th className="text-left px-3 py-2 font-semibold" style={{ color: BRAND.navy }}>Obligation</th>
                          <th className="text-left px-3 py-2 font-semibold" style={{ color: BRAND.navy }}>Current date</th>
                          <th className="text-left px-3 py-2 font-semibold" style={{ color: BRAND.navy }}>Council proposes</th>
                          <th className="text-left px-3 py-2 font-semibold" style={{ color: BRAND.navy }}>Parliament proposes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y" style={{ borderColor: "rgba(15,43,60,0.06)" }}>
                        <tr>
                          <td className="px-3 py-2 text-muted-foreground">Art. 4 — AI literacy obligation</td>
                          <td className="px-3 py-2 font-medium" style={{ color: BRAND.navy }}>2 Aug 2026</td>
                          <td className="px-3 py-2 text-muted-foreground">No change proposed</td>
                          <td className="px-3 py-2 text-muted-foreground">No change proposed</td>
                        </tr>
                        <tr>
                          <td className="px-3 py-2 text-muted-foreground">Art. 50 — AI content labelling</td>
                          <td className="px-3 py-2 font-medium" style={{ color: BRAND.navy }}>2 Aug 2026</td>
                          <td className="px-3 py-2 text-muted-foreground">No specific change</td>
                          <td className="px-3 py-2" style={{ color: BRAND.coral }}>2 Nov 2026</td>
                        </tr>
                        <tr>
                          <td className="px-3 py-2 text-muted-foreground">High-risk AI — Annex III systems</td>
                          <td className="px-3 py-2 font-medium" style={{ color: BRAND.navy }}>2 Aug 2026</td>
                          <td className="px-3 py-2" style={{ color: BRAND.coral }}>2 Dec 2027</td>
                          <td className="px-3 py-2" style={{ color: BRAND.coral }}>2 Dec 2027</td>
                        </tr>
                        <tr>
                          <td className="px-3 py-2 text-muted-foreground">High-risk AI — embedded in products</td>
                          <td className="px-3 py-2 font-medium" style={{ color: BRAND.navy }}>2 Aug 2027</td>
                          <td className="px-3 py-2" style={{ color: BRAND.coral }}>2 Aug 2028</td>
                          <td className="px-3 py-2" style={{ color: BRAND.coral }}>2 Aug 2028</td>
                        </tr>
                        <tr>
                          <td className="px-3 py-2 text-muted-foreground">AI regulatory sandboxes</td>
                          <td className="px-3 py-2 font-medium" style={{ color: BRAND.navy }}>2 Aug 2026</td>
                          <td className="px-3 py-2" style={{ color: BRAND.coral }}>2 Dec 2027</td>
                          <td className="px-3 py-2 text-muted-foreground">Pending</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <a
                      href="https://www.consilium.europa.eu/en/press/press-releases/2026/03/13/council-agrees-position-to-streamline-rules-on-artificial-intelligence/"
                      target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs hover:underline"
                      style={{ color: BRAND.teal }}
                    >
                      <ExternalLink className="w-3 h-3" /> EU Council position (13 Mar 2026)
                    </a>
                    <a
                      href="https://www.europarl.europa.eu/news/en/press-room/20260316IPR38219/meps-support-postponement-of-certain-rules-on-artificial-intelligence"
                      target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs hover:underline"
                      style={{ color: BRAND.teal }}
                    >
                      <ExternalLink className="w-3 h-3" /> EP committee position (18 Mar 2026)
                    </a>
                    <a
                      href="https://digital-strategy.ec.europa.eu/en/policies/ai-office"
                      target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs hover:underline"
                      style={{ color: BRAND.teal }}
                    >
                      <ExternalLink className="w-3 h-3" /> EU AI Office
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
          <button
            onClick={() => setOmnibusExpanded((v) => !v)}
            className="shrink-0 flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg border transition-all hover:opacity-80"
            style={{ borderColor: BRAND.coral + "55", color: BRAND.coral }}
          >
            {omnibusExpanded ? <><ChevronUp className="w-3.5 h-3.5" /> Less</> : <><ChevronDown className="w-3.5 h-3.5" /> Details</>}
          </button>
        </div>
      </div>

      {/* Countdown banner */}
      {daysToFullApplication > 0 && (
        <div
          className="rounded-2xl px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          style={{ background: BRAND.navy }}
        >
          <div>
            <p className="text-sm font-semibold" style={{ color: "#E8734A" }}>
              Full Application Deadline
            </p>
            <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.65)" }}>
              All provisions including Article 4 AI literacy obligation — date subject to change pending Digital Omnibus
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-4xl font-bold tabular-nums" style={{ color: "#fff" }}>
              {daysToFullApplication}
            </p>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.55)" }}>
              days remaining
            </p>
          </div>
        </div>
      )}

      {/* Milestone timeline */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold" style={{ color: BRAND.navy }}>
            Implementation Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          {milestonesQ.isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="relative">
              {/* Vertical line */}
              <div
                className="absolute left-[7px] top-2 bottom-2 w-0.5"
                style={{ background: "rgba(15,43,60,0.12)" }}
              />
              <div className="space-y-4">
                {sortedMilestones.map((m) => {
                  const isPast = m.status === "in_force";
                  const isApproaching = m.status === "approaching";
                  return (
                    <div key={m.id} className="flex gap-4 pl-1">
                      {/* Timeline dot */}
                      <div className="relative z-10 mt-1 shrink-0">
                        <div
                          className="w-3.5 h-3.5 rounded-full border-2"
                          style={{
                            background: isPast
                              ? BRAND.teal
                              : isApproaching
                              ? BRAND.coral
                              : "white",
                            borderColor: isPast
                              ? BRAND.teal
                              : isApproaching
                              ? BRAND.coral
                              : "rgba(15,43,60,0.25)",
                          }}
                        />
                      </div>
                      <div className="flex-1 pb-1">
                        <div className="flex flex-wrap items-start gap-2 mb-1">
                          <span
                            className="text-sm font-semibold"
                            style={{ color: isPast ? BRAND.teal : BRAND.navy }}
                          >
                            {m.title}
                          </span>
                          <MilestoneStatusBadge status={m.status} daysUntil={m.daysUntil} />
                        </div>
                        <p className="text-xs text-muted-foreground mb-1">
                          {new Date(m.applicationDate).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}{" "}
                          · {m.articles.join(", ")}
                          {!isPast && (
                            <span
                              className="ml-2 inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full"
                              style={{ background: BRAND.coral + "15", color: BRAND.coral }}
                            >
                              <Calendar className="w-2.5 h-2.5" /> indicative
                            </span>
                          )}
                        </p>
                        <p className="text-xs" style={{ color: "#4A5568" }}>
                          {m.relevanceNote}
                        </p>
                      </div>
                      <a
                        href={m.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 mt-0.5 opacity-40 hover:opacity-80 transition-opacity"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Article-to-HOCS mapping */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold" style={{ color: BRAND.navy }}>
            Article Obligations &amp; HOCS Readiness
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-0.5">
            {user
              ? "Readiness indicators are based on your most recent assessment scores."
              : "Sign in and run an assessment to see your organisation's readiness indicators."}
          </p>
        </CardHeader>
        <CardContent>
          {articleMappingQ.isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {articleMappings.map((mapping) => (
                <div
                  key={mapping.article}
                  className="rounded-xl border p-4"
                  style={{ borderColor: "rgba(15,43,60,0.1)" }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                    <div>
                      <span
                        className="text-sm font-bold"
                        style={{ color: BRAND.navy }}
                      >
                        {mapping.article}
                      </span>
                      <span className="text-sm text-muted-foreground ml-2">
                        — {mapping.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ReadinessDot readiness={mapping.articleReadiness} />
                      <span className="text-xs text-muted-foreground capitalize">
                        {mapping.articleReadiness === "no_data"
                          ? "No data"
                          : mapping.articleReadiness === "green"
                          ? "Ready"
                          : mapping.articleReadiness === "amber"
                          ? "Developing"
                          : "Action needed"}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                    {mapping.obligation}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {mapping.dimensionDetails.map((d) => (
                      <div
                        key={d.dimension}
                        className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border"
                        style={{
                          borderColor:
                            d.category === "structural_mediator"
                              ? BRAND.teal + "55"
                              : BRAND.coral + "55",
                          color:
                            d.category === "structural_mediator" ? BRAND.teal : BRAND.coral,
                          background:
                            d.category === "structural_mediator"
                              ? BRAND.teal + "10"
                              : BRAND.coral + "10",
                        }}
                      >
                        <ReadinessDot readiness={d.readiness} />
                        {d.label}
                        {d.score !== null && (
                          <span className="opacity-60 ml-0.5">
                            ({Math.round((d.score / 50) * 100)}%)
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs mt-2" style={{ color: BRAND.coral }}>
                    Penalty: {mapping.penalty}
                  </p>
                  {/* ISO 42001 cross-link */}
                  {ARTICLE_ISO_LOOKUP[mapping.article] && ARTICLE_ISO_LOOKUP[mapping.article].length > 0 && (
                    <div
                      className="flex flex-wrap items-center gap-2 mt-2.5 pt-2.5 border-t border-dashed"
                      style={{ borderColor: "rgba(15,43,60,0.1)" }}
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" style={{ color: BRAND.teal }} />
                      <span className="text-xs font-medium" style={{ color: BRAND.teal }}>ISO/IEC 42001:</span>
                      {ARTICLE_ISO_LOOKUP[mapping.article].slice(0, 4).map((clause) => (
                        <button
                          key={clause}
                          onClick={() => navigate(`/dashboard/${orgId}/iso42001`)}
                          className="text-xs px-2 py-0.5 rounded-full border font-medium transition-opacity hover:opacity-70 cursor-pointer"
                          style={{ borderColor: BRAND.teal + "66", color: BRAND.teal, background: BRAND.teal + "0D" }}
                          title="View ISO 42001 Alignment Module"
                        >
                          {clause}
                        </button>
                      ))}
                      <button
                        onClick={() => navigate(`/dashboard/${orgId}/iso42001`)}
                        className="text-xs ml-auto transition-opacity hover:opacity-70"
                        style={{ color: BRAND.teal }}
                      >
                        View alignment →
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Regulatory update feed */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="text-base font-semibold" style={{ color: BRAND.navy }}>
                Regulatory Update Feed
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Live updates from the EU AI Act Tracker · Curated HOCS intelligence
              </p>
            </div>
            {/* Tab switcher */}
            <div className="flex items-center gap-1 rounded-lg p-1" style={{ background: "rgba(15,43,60,0.06)" }}>
              <button
                onClick={() => setFeedTab("live")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  feedTab === "live"
                    ? "bg-white shadow-sm text-slate-900"
                    : "text-muted-foreground hover:text-slate-700"
                }`}
              >
                <Rss className="w-3 h-3" />
                Live
                {liveFeedQ.isLoading && <RefreshCw className="w-3 h-3 animate-spin" />}
                {!liveFeedQ.isLoading && liveItems.length > 0 && (
                  <span className="ml-0.5 px-1 py-0.5 rounded text-xs font-bold" style={{ background: BRAND.coral, color: "white" }}>
                    {liveItems.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setFeedTab("curated")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  feedTab === "curated"
                    ? "bg-white shadow-sm text-slate-900"
                    : "text-muted-foreground hover:text-slate-700"
                }`}
              >
                <BookOpen className="w-3 h-3" />
                Curated
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {feedTab === "live" ? (
            liveFeedQ.isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />
                ))}
              </div>
            ) : liveItems.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                <Rss className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p>Live feed temporarily unavailable. Check back shortly.</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {/* Attribution banner */}
                <div className="pb-3 mb-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <Rss className="w-3 h-3 flex-shrink-0" style={{ color: BRAND.teal }} />
                  <span>
                    Live feed from{" "}
                    <a href="https://artificialintelligenceact.eu" target="_blank" rel="noopener noreferrer"
                      className="underline hover:text-slate-700" style={{ color: BRAND.teal }}>
                      EU Artificial Intelligence Act Tracker
                    </a>
                    {" "}· Sourced from EU AI Office publications · Cached hourly
                  </span>
                </div>
                {liveItems.map((item: any) => (
                  <div key={item.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium hover:underline flex items-center gap-1 flex-1 min-w-0"
                        style={{ color: BRAND.navy }}
                      >
                        <span className="truncate">{item.title}</span>
                        <ExternalLink className="w-3 h-3 opacity-50 flex-shrink-0" />
                      </a>
                      <span className="text-xs px-1.5 py-0.5 rounded flex-shrink-0" style={{ background: `${BRAND.teal}15`, color: BRAND.teal }}>
                        {item.source}
                      </span>
                    </div>
                    {item.summary && (
                      <p className="text-xs text-muted-foreground mb-2 leading-relaxed line-clamp-3">
                        {item.summary}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {new Date(item.publishedDate).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      {item.author && (
                        <span className="text-xs text-muted-foreground">· {item.author}</span>
                      )}
                      {(item.tags as string[]).slice(0, 3).map((tag: string) => (
                        <span
                          key={tag}
                          className="text-xs px-1.5 py-0.5 rounded"
                          style={{ background: "rgba(15,43,60,0.06)", color: BRAND.navy }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            updatesQ.isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="divide-y divide-border">
                {updates.map((update: any) => (
                  <div key={update.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                      <a
                        href={update.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium hover:underline flex items-center gap-1"
                        style={{ color: BRAND.navy }}
                      >
                        {update.title}
                        <ExternalLink className="w-3 h-3 opacity-50" />
                      </a>
                      <RelevanceBadge relevance={update.relevance} />
                    </div>
                    <p className="text-xs text-muted-foreground mb-2 leading-relaxed">
                      {update.summary}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {new Date(update.publishedDate).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      {(update.tags as string[]).map((tag: string) => (
                        <span
                          key={tag}
                          className="text-xs px-1.5 py-0.5 rounded"
                          style={{ background: "rgba(15,43,60,0.06)", color: BRAND.navy }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </CardContent>
      </Card>
    </div>
  );
}
