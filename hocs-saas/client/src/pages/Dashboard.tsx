import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend
} from "recharts";
import {
  AlertTriangle, TrendingUp, Users, BarChart3, Plus, ChevronRight,
  CheckCircle2, Clock, FileText, Zap, Shield, Brain, Briefcase, ArrowRight,
  ShieldCheck
} from "lucide-react";
import { BRAND_COLORS } from "@shared/brand";
import { MATURITY_META, RISK_PATTERN_META } from "@shared/scoring";
import {
  DIMENSION_META,
  DIMENSION_CATEGORY_META,
  DIMENSIONS_BY_CATEGORY,
  type Dimension,
} from "@shared/hocsInstrument";
import { RadarTaxonomyLegend } from "@/components/RadarTaxonomyLegend";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TrendChart from "@/components/TrendChart";
import OnboardingChecklist from "@/components/OnboardingChecklist";
import { WelcomeTour } from "@/components/WelcomeTour";

// ─── Risk pattern → Advisory service mapping (mirrors AssessmentResults.tsx) ────────────────
const RISK_ADVISORY_MAP: Record<string, { service: string; stage: string; stageCode: string; stageColor: string; reason: string }[]> = {
  silent_automation: [{ service: "Contextual Validation & Deep-Dive", stage: "Value Identification", stageCode: "6.1", stageColor: "#1A7A6D", reason: "AI errors accepted without challenge — stakeholder interviews will surface root causes behind low Critical Engagement." }],
  diffused_passivity: [{ service: "Intervention Design & Implementation", stage: "Value Realisation", stageCode: "6.3", stageColor: "#7C3AED", reason: "No accountability for AI outcomes — structured change management needed to build RACI and accountability frameworks." }],
  frozen_governance: [
    { service: "Leadership Coaching Programme", stage: "Value Realisation", stageCode: "6.3", stageColor: "#7C3AED", reason: "Inability to adapt to AI evolution — coaching will build Adaptive Flexibility and Growth Orientation in leadership." },
    { service: "Annual Governance Health Check", stage: "Value Sustainment", stageCode: "6.4", stageColor: "#059669", reason: "Sustained monitoring essential when governance is stalled." },
  ],
  lonely_vigilance: [
    { service: "Contextual Validation & Deep-Dive", stage: "Value Identification", stageCode: "6.1", stageColor: "#1A7A6D", reason: "Critics silenced by unsafe culture — qualitative investigation will identify leadership behaviours suppressing Psychological Safety." },
    { service: "Leadership Coaching Programme", stage: "Value Realisation", stageCode: "6.3", stageColor: "#7C3AED", reason: "Restoring Psychological Safety requires direct leadership behaviour change." },
  ],
  confident_blindness: [
    { service: "Executive Business Case Development", stage: "Value Quantification", stageCode: "6.2", stageColor: "#E8734A", reason: "High enthusiasm, low scrutiny — cost-of-failure analysis will quantify the financial and regulatory exposure." },
    { service: "AI System Governance Mapping", stage: "Value Identification", stageCode: "6.1", stageColor: "#1A7A6D", reason: "Mapping AI systems to readiness will reveal where overconfidence creates the highest deployment risk." },
  ],
};

function TriggeredServicesWidget({ riskPatterns, orgId }: { riskPatterns: any[]; orgId: number }) {
  const [, navigate] = useLocation();
  const [expanded, setExpanded] = useState(false);

  const recommendations: Array<{ patternLabel: string } & (typeof RISK_ADVISORY_MAP)[string][number]> = [];
  const seen = new Set<string>();
  for (const rp of riskPatterns) {
    const key = (rp.patternType ?? "").toLowerCase().replace(/ /g, "_");
    for (const adv of RISK_ADVISORY_MAP[key] ?? []) {
      const uid = `${adv.stageCode}-${adv.service}`;
      if (!seen.has(uid)) {
        seen.add(uid);
        recommendations.push({ ...adv, patternLabel: rp.patternType?.replace(/_/g, " ") ?? key });
      }
    }
  }
  if (recommendations.length === 0) return null;

  return (
    <Card style={{ borderColor: BRAND_COLORS.coral + "30", background: BRAND_COLORS.coral + "05" }}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: BRAND_COLORS.coral + "20", color: BRAND_COLORS.coral }}>
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <CardTitle className="text-sm">Recommended Advisory Services</CardTitle>
              <p className="text-xs text-muted-foreground">
                {recommendations.length} service{recommendations.length !== 1 ? "s" : ""} indicated by current risk patterns
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="text-xs font-medium flex items-center gap-1 transition-colors hover:opacity-70"
            style={{ color: BRAND_COLORS.coral }}
          >
            {expanded ? "Collapse" : "Expand"}
            <ChevronRight className={`w-3.5 h-3.5 transition-transform ${expanded ? "rotate-90" : ""}`} />
          </button>
        </div>
      </CardHeader>
      {expanded && (
        <CardContent className="pt-0 space-y-3">
          {recommendations.map((rec, i) => (
            <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-white border" style={{ borderColor: rec.stageColor + "25" }}>
              <div className="w-6 h-6 rounded flex items-center justify-center text-white text-[10px] font-bold shrink-0" style={{ background: rec.stageColor }}>
                {rec.stageCode}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-xs font-semibold" style={{ color: BRAND_COLORS.navyDark }}>{rec.service}</p>
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full" style={{ background: rec.stageColor + "15", color: rec.stageColor }}>{rec.stage}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{rec.reason}</p>
                <p className="text-[10px] text-muted-foreground mt-1">Triggered by: <span className="font-medium capitalize">{rec.patternLabel}</span></p>
              </div>
            </div>
          ))}
          <div className="flex gap-2 pt-1">
            <Button size="sm" variant="outline" className="flex-1 text-xs gap-1.5" style={{ borderColor: BRAND_COLORS.coral + "50", color: BRAND_COLORS.coral }} onClick={() => navigate(`/dashboard/${orgId}/advisory`)}>
              View Advisory Catalogue <ArrowRight className="w-3 h-3" />
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

// Derive labels and colors directly from DIMENSION_META so they stay in sync
const DIM_LABELS: Record<string, string> = Object.fromEntries(
  Object.entries(DIMENSION_META).map(([k, v]) => [k, v.shortLabel])
);
const DIM_COLORS: Record<string, string> = Object.fromEntries(
  Object.entries(DIMENSION_META).map(([k, v]) => [k, v.color])
);

function ScoreGauge({ score, max = 250 }: { score: number; max?: number }) {
  const pct = (score / max) * 100;
  const maturity = score <= 110 ? "developing" : score <= 170 ? "emerging" : score <= 210 ? "established" : "optimised";
  const meta = MATURITY_META[maturity];

  // SVG gauge
  const r = 70;
  const cx = 90;
  const cy = 90;
  const startAngle = -210;
  const endAngle = 30;
  const totalAngle = endAngle - startAngle;
  const scoreAngle = startAngle + (pct / 100) * totalAngle;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const arcPath = (from: number, to: number, radius: number) => {
    const x1 = cx + radius * Math.cos(toRad(from));
    const y1 = cy + radius * Math.sin(toRad(from));
    const x2 = cx + radius * Math.cos(toRad(to));
    const y2 = cy + radius * Math.sin(toRad(to));
    const largeArc = to - from > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;
  };

  return (
    <div className="flex flex-col items-center">
      <svg width="180" height="130" viewBox="0 0 180 130">
        {/* Background arc */}
        <path d={arcPath(startAngle, endAngle, r)} fill="none" stroke="#e5e7eb" strokeWidth="12" strokeLinecap="round" />
        {/* Score arc */}
        <path d={arcPath(startAngle, scoreAngle, r)} fill="none" stroke={meta.color} strokeWidth="12" strokeLinecap="round" />
        {/* Score text */}
        <text x={cx} y={cy + 10} textAnchor="middle" fontSize="28" fontWeight="700" fill={meta.color}>
          {Math.round(score)}
        </text>
        <text x={cx} y={cy + 28} textAnchor="middle" fontSize="11" fill="#6b7280">
          out of {max}
        </text>
      </svg>
      <Badge style={{ background: meta.color, color: "white" }} className="mt-1">
        {meta.label}
      </Badge>
      <p className="text-xs text-muted-foreground text-center mt-2 max-w-[180px]">{meta.description}</p>
    </div>
  );
}

export default function Dashboard() {
  const { orgId } = useParams<{ orgId: string }>();
  const [, navigate] = useLocation();
  const orgIdNum = parseInt(orgId ?? "0");

  const overviewQuery = trpc.dashboard.overview.useQuery({ orgId: orgIdNum }, { enabled: !!orgIdNum });
  const data = overviewQuery.data;
  const friaStatsQuery = trpc.fria.getStats.useQuery({ orgId: orgIdNum }, { enabled: !!orgIdNum });
  const friaStats = friaStatsQuery.data;
  const latestAssessmentId = data?.latestAssessment?.id;
  const recsQuery = trpc.dashboard.recommendations.useQuery(
    { assessmentId: latestAssessmentId! },
    { enabled: !!latestAssessmentId }
  );
  const topRecs = recsQuery.data?.recommendations ?? [];

  const radarData = data?.dimensionScores?.map((s) => ({
    dimension: DIM_LABELS[s.dimension] ?? s.dimension,
    score: Math.round((s.compositeScore / 50) * 100),
    benchmark: 65,
  })) ?? [];

  const barData = data?.dimensionScores?.map((s) => ({
    name: DIM_LABELS[s.dimension] ?? s.dimension,
    attitude: Math.round(s.attitudeScore),
    behaviour: Math.round(s.behaviourScore),
    composite: Math.round(s.compositeScore),
  })) ?? [];

  return (
    <DashboardLayout orgId={orgIdNum}>
      {/* Welcome tour — shown once to users who joined via an invitation */}
      <WelcomeTour />
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display text-foreground">
              {data?.org?.name ?? "Dashboard"}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              AI Mindset Readiness Overview
            </p>
          </div>
          <Button onClick={() => navigate(`/dashboard/${orgId}/assessments/new`)}>
            <Plus className="w-4 h-4 mr-2" />
            New Assessment
          </Button>
        </div>

        {/* Onboarding Checklist — shown until dismissed */}
        <OnboardingChecklist orgId={orgIdNum} />

        {/* No data state */}
        {!data?.latestResult && !overviewQuery.isLoading && (
          <Card className="border-dashed">
            <CardContent className="py-16 text-center">
              <Brain className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-semibold text-foreground mb-2">No Assessment Results Yet</h3>
              <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
                Deploy your first HOCS assessment to see readiness scores, risk patterns, and actionable recommendations.
              </p>
              <Button onClick={() => navigate(`/dashboard/${orgId}/assessments/new`)}>
                <Plus className="w-4 h-4 mr-2" />
                Create First Assessment
              </Button>
            </CardContent>
          </Card>
        )}

        {data?.latestResult && topRecs.length > 0 && (
          <Card className="border-l-4" style={{ borderLeftColor: "#1A7A6D" }}>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#1A7A6D]" />
                <CardTitle className="text-base">Quick Wins — Top Recommendations</CardTitle>
              </div>
              <CardDescription>Three highest-priority actions based on your latest assessment results</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {topRecs.slice(0, 3).map((rec, i) => (
                  <div key={i} className="rounded-xl border bg-muted/30 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge
                        variant="outline"
                        className={rec.priority === "high" ? "border-red-300 text-red-700 bg-red-50" : rec.priority === "medium" ? "border-amber-300 text-amber-700 bg-amber-50" : "border-slate-300 text-slate-600"}
                      >
                        {rec.priority} priority
                      </Badge>
                      <span className="text-xs text-muted-foreground">{rec.euAiActArticle}</span>
                    </div>
                    <h4 className="font-semibold text-sm text-foreground leading-snug">{rec.title}</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">{rec.description}</p>
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium">Owner:</span> {rec.owner}
                    </p>
                    {rec.advisoryTrigger && (
                      <p className="text-xs italic text-[#1A7A6D] border-t pt-2 mt-1">{rec.advisoryTrigger}</p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
        {data?.latestResult && (
          <>
            {/* Risk Pattern Alerts */}
            {data.riskPatterns && data.riskPatterns.length > 0 && (
              <div className="space-y-2">
                {data.riskPatterns.map((p) => {
                  const meta = RISK_PATTERN_META[p.patternType as keyof typeof RISK_PATTERN_META];
                  const severityClass = p.severity === "critical" ? "bg-red-50 border-red-200 text-red-900" : p.severity === "high" ? "bg-orange-50 border-orange-200 text-orange-900" : "bg-yellow-50 border-yellow-200 text-yellow-900";
                  return (
                    <div key={p.id} className={`flex items-start gap-3 p-4 rounded-xl border ${severityClass}`}>
                      <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">{meta?.label ?? p.patternType}</span>
                          <Badge variant="outline" className="text-xs capitalize border-current">{p.severity}</Badge>
                        </div>
                        <p className="text-sm opacity-90">
                          Affects: {(p.affectedDimensions as string[])?.map((d) => DIM_LABELS[d] ?? d).join(", ")}
                          {p.affectedPopulationCount && ` · ${p.affectedPopulationCount} respondents`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Triggered Advisory Services Widget */}
            {data.riskPatterns && data.riskPatterns.length > 0 && (
              <TriggeredServicesWidget riskPatterns={data.riskPatterns} orgId={orgIdNum} />
            )}

            {/* Main metrics row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Score Gauge */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Overall Readiness Score</CardTitle>
                  <CardDescription>
                    {data.latestAssessment?.title} · {data.latestResult.responseCount} respondents
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex justify-center pb-6">
                  <ScoreGauge score={data.latestResult.overallScore} />
                </CardContent>
              </Card>

              {/* Dimension scores — grouped by category */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-base">Dimensional Scores</CardTitle>
                  <CardDescription>Composite score per dimension (10–50 scale)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {(["structural_mediator", "developmental_enabler"] as const).map((cat) => {
                      const catMeta = DIMENSION_CATEGORY_META[cat];
                      const catDims = DIMENSIONS_BY_CATEGORY[cat];
                      const catScores = data.dimensionScores?.filter((s) =>
                        catDims.includes(s.dimension as Dimension)
                      ) ?? [];
                      if (catScores.length === 0) return null;
                      return (
                        <div key={cat}>
                          {/* Category header */}
                          <div className="flex items-center gap-2 mb-3">
                            <div
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ background: catMeta.color }}
                            />
                            <span
                              className="text-xs font-semibold uppercase tracking-wider"
                              style={{ color: catMeta.color }}
                            >
                              {catMeta.label}
                            </span>
                          </div>
                          <div className="space-y-3 pl-4 border-l-2" style={{ borderColor: catMeta.color + "33" }}>
                            {catScores.map((s) => {
                              const pct = ((s.compositeScore - 10) / 40) * 100;
                              const color = DIM_COLORS[s.dimension] ?? catMeta.color;
                              const label = DIM_LABELS[s.dimension] ?? s.dimension;
                              const classLabel =
                                s.classification === "high_vulnerability" ? "High Risk"
                                : s.classification === "moderate_vulnerability" ? "Moderate"
                                : "Low Risk";
                              const classColor =
                                s.classification === "high_vulnerability" ? "text-red-600"
                                : s.classification === "moderate_vulnerability" ? "text-amber-600"
                                : "text-emerald-600";
                              return (
                                <div key={s.dimension}>
                                  <div className="flex justify-between text-sm mb-1.5">
                                    <button
                                      className="font-medium text-foreground hover:underline text-left"
                                      onClick={() => navigate(`/dashboard/${orgId}/assessments/${data.latestAssessment?.id}/dimension/${s.dimension}`)}
                                    >
                                      {label}
                                    </button>
                                    <div className="flex items-center gap-2">
                                      <span className={`text-xs font-medium ${classColor}`}>{classLabel}</span>
                                      <span className="font-semibold">{s.compositeScore.toFixed(1)}</span>
                                    </div>
                                  </div>
                                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Radar / Bar / Trend tabs */}
            {radarData.length > 0 && (
              <Tabs defaultValue="radar">
                <TabsList className="mb-4">
                  <TabsTrigger value="radar">Radar Overview</TabsTrigger>
                  <TabsTrigger value="bar">Attitude vs. Behaviour</TabsTrigger>
                  <TabsTrigger value="trend">Score Trend</TabsTrigger>
                </TabsList>

                {/* Radar tab */}
                <TabsContent value="radar">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Radar Overview</CardTitle>
                      <CardDescription>Normalised scores vs. industry benchmark</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <ResponsiveContainer width="100%" height={260}>
                        <RadarChart data={radarData}>
                          <PolarGrid stroke="#e5e7eb" />
                          <PolarAngleAxis
                            dataKey="dimension"
                            tick={({ x, y, payload }: any) => {
                              const dimEntry = Object.entries(DIMENSION_META).find(
                                ([, v]) => v.shortLabel === payload.value
                              );
                              const color = dimEntry ? dimEntry[1].color : "#6b7280";
                              return (
                                <text x={x} y={y} fill={color} fontSize={11} textAnchor="middle" dominantBaseline="central" fontWeight={600}>
                                  {payload.value}
                                </text>
                              );
                            }}
                          />
                          <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9, fill: "#9ca3af" }} />
                          <Radar name="Your Score" dataKey="score" stroke="#1A7A6D" fill="#1A7A6D" fillOpacity={0.25} strokeWidth={2} />
                          <Radar name="Benchmark" dataKey="benchmark" stroke="#E8734A" fill="#E8734A" fillOpacity={0.1} strokeWidth={1.5} strokeDasharray="4 2" />
                          <Legend
                            wrapperStyle={{ fontSize: "12px", paddingTop: "4px" }}
                            formatter={(value: string) =>
                              value === "Your Score" ? (
                                <span style={{ color: "#1A7A6D", fontWeight: 600 }}>{value}</span>
                              ) : (
                                <span style={{ color: "#E8734A", fontWeight: 600 }}>{value}</span>
                              )
                            }
                          />
                          <Tooltip formatter={(v: any) => [`${v}%`]} />
                        </RadarChart>
                      </ResponsiveContainer>
                      <div className="border-t border-border pt-3">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">Dimension Taxonomy</p>
                        <RadarTaxonomyLegend compact />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Bar tab */}
                <TabsContent value="bar">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Attitude vs. Behaviour</CardTitle>
                      <CardDescription>Attitude score (10–50) vs. behavioural frequency</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={barData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#6b7280" }} />
                          <YAxis domain={[0, 50]} tick={{ fontSize: 10, fill: "#9ca3af" }} />
                          <Tooltip />
                          <Legend wrapperStyle={{ fontSize: "12px" }} />
                          <Bar dataKey="attitude" name="Attitude" fill="#1A7A6D" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="composite" name="Composite" fill="#E8734A" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Trend tab */}
                <TabsContent value="trend">
                  <TrendChart orgId={orgIdNum} showDimensions />
                </TabsContent>
              </Tabs>
            )}

            {/* FRIA Status Widget */}
            {(friaStats && friaStats.total > 0) && (
              <Card className="border-l-4" style={{ borderLeftColor: "#0F2B3C" }}>
                <CardContent className="pt-5 pb-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "#EFF6FF" }}>
                        <ShieldCheck className="w-5 h-5" style={{ color: "#0F2B3C" }} />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-foreground">FRIA Status</p>
                        <p className="text-xs text-muted-foreground">
                          {friaStats.total} assessment{friaStats.total !== 1 ? "s" : ""}
                          {friaStats.recentSystemName ? ` · Latest: ${friaStats.recentSystemName}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {friaStats.draft > 0 && (
                        <div className="text-center">
                          <p className="text-lg font-bold text-amber-600">{friaStats.draft}</p>
                          <p className="text-xs text-muted-foreground">Draft</p>
                        </div>
                      )}
                      {friaStats.inReview > 0 && (
                        <div className="text-center">
                          <p className="text-lg font-bold text-blue-600">{friaStats.inReview}</p>
                          <p className="text-xs text-muted-foreground">In Review</p>
                        </div>
                      )}
                      {friaStats.completed > 0 && (
                        <div className="text-center">
                          <p className="text-lg font-bold text-emerald-600">{friaStats.completed}</p>
                          <p className="text-xs text-muted-foreground">Approved</p>
                        </div>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs gap-1 ml-2"
                        onClick={() => navigate(`/dashboard/${orgId}/fria`)}
                      >
                        View FRIAs
                        <ChevronRight className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="cursor-pointer hover:shadow-md transition-all" onClick={() => navigate(`/dashboard/${orgId}/assessments/${data.latestAssessment?.id}/results`)}>
                <CardContent className="pt-5 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Full Results</p>
                      <p className="text-xs text-muted-foreground">Detailed analysis</p>
                    </div>
                    <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
              <Card className="cursor-pointer hover:shadow-md transition-all" onClick={() => navigate(`/dashboard/${orgId}/action-plans`)}>
                <CardContent className="pt-5 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center">
                      <Zap className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Action Plans</p>
                      <p className="text-xs text-muted-foreground">Interventions & tasks</p>
                    </div>
                    <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
              <Card className="cursor-pointer hover:shadow-md transition-all" onClick={() => navigate(`/dashboard/${orgId}/reports`)}>
                <CardContent className="pt-5 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Reports</p>
                      <p className="text-xs text-muted-foreground">EU AI Act & executive</p>
                    </div>
                    <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
