import { useParams, useLocation } from "wouter";
import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, TrendingUp, TrendingDown, Minus, Info, BarChart2, Activity } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, Legend, ReferenceLine, Area, ComposedChart,
} from "recharts";
import {
  DIMENSION_META,
  DIMENSION_CATEGORY_META,
  DIMENSION_CATEGORY,
  type Dimension,
} from "@shared/hocsInstrument";

const DIMENSION_COLORS: Record<string, string> = Object.fromEntries(
  Object.entries(DIMENSION_META).map(([k, v]) => [k, v.color])
);

const CLASSIFICATION_COLORS: Record<string, string> = {
  critical: "bg-red-100 text-red-700",
  developing: "bg-orange-100 text-orange-700",
  established: "bg-blue-100 text-blue-700",
  advanced: "bg-green-100 text-green-700",
};

const DIM_SCORE_KEY: Record<string, string> = {
  psychological_safety: "psychologicalSafetyScore",
  growth_orientation: "growthOrientationScore",
  adaptive_flexibility: "adaptiveFlexibilityScore",
  conscious_ownership: "consciousOwnershipScore",
  critical_engagement: "criticalEngagementScore",
};

export default function DimensionDeepDive() {
  const { orgId, assessmentId, dimension } = useParams<{ orgId: string; assessmentId: string; dimension: string }>();
  const [, navigate] = useLocation();
  const orgIdNum = parseInt(orgId ?? "0");
  const assessmentIdNum = parseInt(assessmentId ?? "0");
  const [activeTab, setActiveTab] = useState("overview");

  const resultsQuery = trpc.assessment.results.useQuery(
    { assessmentId: assessmentIdNum },
    { enabled: !!assessmentIdNum }
  );

  const historyQuery = trpc.assessment.history.useQuery(
    { orgId: orgIdNum },
    { enabled: !!orgIdNum && activeTab === "trend" }
  );

  const pulseQuery = trpc.pulse.list.useQuery(
    { orgId: orgIdNum },
    { enabled: !!orgIdNum && activeTab === "trend" }
  );

  const benchmarkQuery = trpc.benchmark.getForOrg.useQuery(
    { orgId: orgIdNum },
    { enabled: !!orgIdNum && activeTab === "trend" }
  );

  const results = resultsQuery.data;
  const dimScore = results?.dimensionScores.find((d) => d.dimension === dimension);
  const meta = DIMENSION_META[dimension as keyof typeof DIMENSION_META];
  const color = DIMENSION_COLORS[dimension ?? ""] ?? "#1A7A6D";
  const category = dimension ? DIMENSION_CATEGORY[dimension as Dimension] : null;
  const catMeta = category ? DIMENSION_CATEGORY_META[category] : null;

  // Build item-level chart data
  const itemData = dimScore?.itemMeans
    ? Object.entries(dimScore.itemMeans as Record<string, number>).map(([id, mean]) => ({
        id,
        mean: parseFloat(mean.toFixed(2)),
      }))
    : [];

  // All dimensions for comparison
  const allDimData = results?.dimensionScores.map((ds) => ({
    dimension: DIMENSION_META[ds.dimension as keyof typeof DIMENSION_META]?.label ?? ds.dimension,
    score: ds.compositeScore,
    fill: DIMENSION_COLORS[ds.dimension] ?? "#6366f1",
  })) ?? [];

  // Build trend data from assessment history + pulse surveys
  const trendData = useMemo(() => {
    if (!dimension) return [];
    const scoreKey = DIM_SCORE_KEY[dimension];
    if (!scoreKey) return [];

    const points: Array<{ label: string; score: number | null; type: string; date: string }> = [];

    // Assessment history points
    const history = historyQuery.data ?? [];
    for (const h of [...history].reverse()) {
      const score = (h.result as any)[scoreKey];
      if (score == null) continue;
      const date = h.result.calculatedAt
        ? new Date(Number(h.result.calculatedAt)).toLocaleDateString("en-GB", { month: "short", year: "2-digit" })
        : "Assessment";
      points.push({ label: h.assessment.title ?? date, score: Math.round(score), type: "assessment", date });
    }

    // Pulse survey points
    const pulses = pulseQuery.data ?? [];
    for (const p of [...pulses].reverse()) {
      const result = (p as any).result;
      if (!result) continue;
      const score = result[scoreKey];
      if (score == null) continue;
      const date = p.scheduledDate
        ? new Date(Number(p.scheduledDate)).toLocaleDateString("en-GB", { month: "short", year: "2-digit" })
        : "Pulse";
      points.push({ label: `Pulse ${date}`, score: Math.round(score), type: "pulse", date });
    }

    return points;
  }, [historyQuery.data, pulseQuery.data, dimension]);

  // Peer median for this dimension
  const peerMedian = useMemo(() => {
    if (!benchmarkQuery.data || !dimension) return null;
    const scoreKey = DIM_SCORE_KEY[dimension];
    const entry = benchmarkQuery.data.find((b: any) => b.dimension === dimension || b.scoreKey === scoreKey);
    return entry?.p50 ?? null;
  }, [benchmarkQuery.data, dimension]);

  if (resultsQuery.isLoading) {
    return (
      <DashboardLayout orgId={orgIdNum}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      </DashboardLayout>
    );
  }

  if (!dimScore || !meta) {
    return (
      <DashboardLayout orgId={orgIdNum}>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Dimension data not available. Calculate scores first.</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate(`/dashboard/${orgId}/assessments/${assessmentId}/results`)}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Results
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const scorePct = Math.round((dimScore.compositeScore / 50) * 100);

  return (
    <DashboardLayout orgId={orgIdNum}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/dashboard/${orgId}/assessments/${assessmentId}/results`)}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            Results
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full" style={{ background: color }} />
            <h1 className="text-2xl font-display text-foreground">{meta.label}</h1>
            {catMeta && (
              <Badge
                className="text-xs font-semibold"
                style={{ background: catMeta.color + "22", color: catMeta.color, border: `1px solid ${catMeta.color}44` }}
              >
                {catMeta.label}
              </Badge>
            )}
          </div>
        </div>

        {/* Score Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-5 pb-5 text-center">
              <p className="text-xs text-muted-foreground mb-2">Composite Score</p>
              <p className="text-4xl font-bold mb-1" style={{ color }}>{dimScore.compositeScore}</p>
              <p className="text-xs text-muted-foreground">out of 50</p>
              <Progress value={scorePct} className="mt-3 h-2" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5 pb-5 text-center">
              <p className="text-xs text-muted-foreground mb-2">Attitude Score</p>
              <p className="text-4xl font-bold mb-1 text-foreground">{dimScore.attitudeScore}</p>
              <p className="text-xs text-muted-foreground">Mindset &amp; beliefs</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5 pb-5 text-center">
              <p className="text-xs text-muted-foreground mb-2">Behaviour Score</p>
              <p className="text-4xl font-bold mb-1 text-foreground">{dimScore.behaviourScore}</p>
              <p className="text-xs text-muted-foreground">Observed actions</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs: Overview / Trend */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-2">
            <TabsTrigger value="overview" className="flex items-center gap-1.5">
              <BarChart2 className="w-3.5 h-3.5" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="trend" className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              Trend
            </TabsTrigger>
          </TabsList>

          {/* ── Overview Tab ── */}
          <TabsContent value="overview" className="space-y-6">
            {/* Classification */}
            <Card>
              <CardContent className="pt-5 pb-5">
                <div className="flex items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={CLASSIFICATION_COLORS[dimScore.classification ?? "developing"] ?? "bg-gray-100"}>
                        {dimScore.classification?.charAt(0).toUpperCase()}{dimScore.classification?.slice(1)}
                      </Badge>
                      <span className="text-sm font-medium text-foreground">{meta.label}</span>
                    </div>
                    {catMeta && (
                      <p className="text-xs mb-1" style={{ color: catMeta.color }}>
                        {catMeta.label}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground">{meta.lowScoreRisk}</p>
                    <p className="text-xs text-muted-foreground mt-2 italic">{meta.governanceLink}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-muted">
                    <Info className="w-5 h-5 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Item-level Analysis */}
            {itemData.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Item-Level Mean Scores</CardTitle>
                  <p className="text-xs text-muted-foreground">Average response per question (1–5 scale)</p>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={itemData} layout="vertical" margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                      <XAxis type="number" domain={[0, 5]} tick={{ fontSize: 11 }} />
                      <YAxis type="category" dataKey="id" tick={{ fontSize: 11 }} width={35} />
                      <Tooltip formatter={(v: any) => [v, "Mean Score"]} />
                      <Bar dataKey="mean" radius={[0, 3, 3, 0]}>
                        {itemData.map((entry, i) => (
                          <Cell key={i} fill={entry.mean >= 4 ? "#10b981" : entry.mean >= 3 ? "#f59e0b" : "#ef4444"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-green-500 inline-block" /> Strong (≥4.0)</span>
                    <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-amber-500 inline-block" /> Moderate (3.0–3.9)</span>
                    <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-red-500 inline-block" /> Weak (&lt;3.0)</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Comparison with other dimensions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Dimension Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {allDimData.map((d) => (
                    <div key={d.dimension} className={`${d.dimension === meta.label ? "opacity-100" : "opacity-60"}`}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className={`font-medium ${d.dimension === meta.label ? "text-foreground" : "text-muted-foreground"}`}>{d.dimension}</span>
                        <span className="text-muted-foreground">{d.score} / 50</span>
                      </div>
                      <Progress value={(d.score / 50) * 100} className="h-1.5" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Trend Tab ── */}
          <TabsContent value="trend" className="space-y-6">
            {(historyQuery.isLoading || pulseQuery.isLoading) ? (
              <div className="flex items-center justify-center h-48">
                <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
              </div>
            ) : trendData.length < 2 ? (
              <Card>
                <CardContent className="pt-8 pb-8 text-center">
                  <Activity className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
                  <p className="text-sm font-medium text-foreground mb-1">Not enough data yet</p>
                  <p className="text-xs text-muted-foreground">
                    Trend analysis requires at least two completed assessments or pulse surveys.
                    Complete another assessment or launch a pulse survey to see how this dimension evolves over time.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Activity className="w-4 h-4" style={{ color }} />
                      {meta.label} — Score Over Time
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      Composite score across all assessments and pulse surveys
                      {peerMedian ? ` · Peer median: ${peerMedian}` : ""}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <ComposedChart data={trendData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="label"
                          tick={{ fontSize: 10 }}
                          angle={-30}
                          textAnchor="end"
                          interval={0}
                          height={50}
                        />
                        <YAxis domain={[0, 50]} tick={{ fontSize: 11 }} />
                        <Tooltip
                          formatter={(v: any, name: string) => [v, name === "score" ? meta.label : name]}
                          labelFormatter={(l) => String(l)}
                        />
                        <Legend verticalAlign="top" height={28} />
                        {peerMedian && (
                          <ReferenceLine
                            y={peerMedian}
                            stroke="#E8734A"
                            strokeDasharray="5 3"
                            label={{ value: `Peer median ${peerMedian}`, position: "insideTopRight", fontSize: 10, fill: "#E8734A" }}
                          />
                        )}
                        <Area
                          type="monotone"
                          dataKey="score"
                          fill={color + "18"}
                          stroke="none"
                          activeDot={false}
                          name="Score area"
                          legendType="none"
                        />
                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke={color}
                          strokeWidth={2.5}
                          dot={(props: any) => {
                            const { cx, cy, payload } = props;
                            return (
                              <circle
                                key={`dot-${cx}-${cy}`}
                                cx={cx}
                                cy={cy}
                                r={payload.type === "pulse" ? 4 : 6}
                                fill={payload.type === "pulse" ? "#1A7A6D" : color}
                                stroke="white"
                                strokeWidth={2}
                              />
                            );
                          }}
                          name={meta.label}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full border-2 border-white inline-block" style={{ background: color }} />
                        Full assessment
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full border-2 border-white inline-block bg-teal-600" />
                        Pulse survey
                      </span>
                      {peerMedian && (
                        <span className="flex items-center gap-1.5">
                          <span className="w-5 h-0.5 inline-block border-t-2 border-dashed border-coral" style={{ borderColor: "#E8734A" }} />
                          Peer median
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Trend summary table */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Score History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {trendData.map((point, idx) => {
                        const prev = trendData[idx - 1];
                        const delta = prev && point.score != null && prev.score != null ? point.score - prev.score : null;
                        return (
                          <div key={idx} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ background: point.type === "pulse" ? "#1A7A6D" : color }}
                              />
                              <span className="text-sm text-foreground">{point.label}</span>
                              <Badge variant="outline" className="text-xs py-0">
                                {point.type === "pulse" ? "Pulse" : "Assessment"}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-3">
                              {delta !== null && (
                                <span className={`text-xs font-medium flex items-center gap-0.5 ${delta > 0 ? "text-green-600" : delta < 0 ? "text-red-500" : "text-muted-foreground"}`}>
                                  {delta > 0 ? <TrendingUp className="w-3 h-3" /> : delta < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                                  {delta > 0 ? "+" : ""}{delta}
                                </span>
                              )}
                              <span className="text-sm font-semibold" style={{ color }}>{point.score}</span>
                              <span className="text-xs text-muted-foreground">/ 50</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
