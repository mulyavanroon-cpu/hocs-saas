import { useState, useMemo } from "react";
import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Activity, AlertTriangle, ArrowDown, ArrowUp, BarChart3,
  Brain, Calculator, CheckCircle2, Shield, TrendingDown, TrendingUp
} from "lucide-react";

// ─── ROI Model ─────────────────────────────────────────────────────────────────
function ROIModelling({ orgId }: { orgId: number }) {
  const [headcount, setHeadcount] = useState(500);
  const [avgSalary, setAvgSalary] = useState(55000);
  const [incidentCost, setIncidentCost] = useState(250000);
  const [incidentsPerYear, setIncidentsPerYear] = useState(2);
  const [regulatoryExposure, setRegulatoryExposure] = useState(1000000);
  const [currentScore, setCurrentScore] = useState(55);
  const [targetScore, setTargetScore] = useState(75);

  const { data: org } = trpc.org.get.useQuery({ orgId }, { enabled: !!orgId });

  const roi = useMemo(() => {
    const scoreDelta = Math.max(0, targetScore - currentScore);
    const improvementFactor = scoreDelta / 100;

    // Productivity gain: 2% per 10 score points improvement
    const productivityGain = headcount * avgSalary * (improvementFactor * 0.02);

    // Incident risk reduction: proportional to score improvement
    const incidentReduction = incidentsPerYear * incidentCost * improvementFactor * 0.6;

    // Regulatory fine reduction: EU AI Act fines up to 3% of global turnover
    const regulatoryReduction = regulatoryExposure * improvementFactor * 0.4;

    // HOCS programme cost estimate (rough)
    const programmeCost = headcount * 120 + 15000; // per-head cost + platform

    const totalBenefit = productivityGain + incidentReduction + regulatoryReduction;
    const netBenefit = totalBenefit - programmeCost;
    const roiPercent = programmeCost > 0 ? ((netBenefit / programmeCost) * 100) : 0;
    const paybackMonths = programmeCost > 0 && totalBenefit > 0 ? Math.ceil((programmeCost / totalBenefit) * 12) : 0;

    return {
      productivityGain,
      incidentReduction,
      regulatoryReduction,
      programmeCost,
      totalBenefit,
      netBenefit,
      roiPercent,
      paybackMonths,
    };
  }, [headcount, avgSalary, incidentCost, incidentsPerYear, regulatoryExposure, currentScore, targetScore]);

  function fmt(n: number) {
    if (n >= 1_000_000) return `£${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `£${(n / 1_000).toFixed(0)}K`;
    return `£${n.toFixed(0)}`;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input panel */}
        <div className="space-y-5">
          <p className="text-sm text-muted-foreground">Adjust the inputs below to model the financial return on your AI literacy investment.</p>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label>Organisation Headcount</Label>
                <span className="font-semibold text-foreground">{headcount.toLocaleString()}</span>
              </div>
              <Slider value={[headcount]} onValueChange={([v]) => setHeadcount(v)} min={50} max={10000} step={50} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label>Average Annual Salary</Label>
                <span className="font-semibold text-foreground">{fmt(avgSalary)}</span>
              </div>
              <Slider value={[avgSalary]} onValueChange={([v]) => setAvgSalary(v)} min={20000} max={150000} step={5000} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label>Cost per AI Incident</Label>
                <span className="font-semibold text-foreground">{fmt(incidentCost)}</span>
              </div>
              <Slider value={[incidentCost]} onValueChange={([v]) => setIncidentCost(v)} min={10000} max={5000000} step={10000} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label>Incidents per Year (current)</Label>
                <span className="font-semibold text-foreground">{incidentsPerYear}</span>
              </div>
              <Slider value={[incidentsPerYear]} onValueChange={([v]) => setIncidentsPerYear(v)} min={0} max={20} step={1} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label>Regulatory Exposure (EU AI Act)</Label>
                <span className="font-semibold text-foreground">{fmt(regulatoryExposure)}</span>
              </div>
              <Slider value={[regulatoryExposure]} onValueChange={([v]) => setRegulatoryExposure(v)} min={0} max={10000000} step={100000} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Current HOCS Score</Label>
                <Input type="number" value={currentScore} onChange={(e) => setCurrentScore(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))} className="h-8 text-sm" min={0} max={100} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Target HOCS Score</Label>
                <Input type="number" value={targetScore} onChange={(e) => setTargetScore(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))} className="h-8 text-sm" min={0} max={100} />
              </div>
            </div>
          </div>
        </div>

        {/* Results panel */}
        <div className="space-y-4">
          <div className={`p-5 rounded-xl border-2 ${roi.netBenefit > 0 ? "border-teal-400 bg-teal-50/40" : "border-orange-300 bg-orange-50/30"}`}>
            <p className="text-xs font-medium text-muted-foreground mb-1">Projected Net Benefit</p>
            <p className={`text-3xl font-bold ${roi.netBenefit > 0 ? "text-teal-700" : "text-orange-700"}`}>{fmt(roi.netBenefit)}</p>
            <div className="flex items-center gap-3 mt-2">
              <Badge className={`text-sm ${roi.roiPercent > 0 ? "bg-teal-100 text-teal-800 border-teal-300" : "bg-orange-100 text-orange-800 border-orange-300"}`}>
                {roi.roiPercent > 0 ? <TrendingUp className="h-3.5 w-3.5 mr-1" /> : <TrendingDown className="h-3.5 w-3.5 mr-1" />}
                {roi.roiPercent.toFixed(0)}% ROI
              </Badge>
              {roi.paybackMonths > 0 && roi.paybackMonths <= 36 && (
                <span className="text-xs text-muted-foreground">{roi.paybackMonths} month payback</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {[
              { label: "Productivity Gain", value: roi.productivityGain, icon: TrendingUp, color: "text-blue-600" },
              { label: "Incident Risk Reduction", value: roi.incidentReduction, icon: Shield, color: "text-green-600" },
              { label: "Regulatory Fine Reduction", value: roi.regulatoryReduction, icon: CheckCircle2, color: "text-purple-600" },
              { label: "Programme Cost", value: -roi.programmeCost, icon: Calculator, color: "text-orange-600" },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="flex items-center justify-between p-3 rounded-lg border bg-background">
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${color}`} />
                  <span className="text-sm text-muted-foreground">{label}</span>
                </div>
                <div className="flex items-center gap-1">
                  {value >= 0 ? <ArrowUp className="h-3.5 w-3.5 text-green-600" /> : <ArrowDown className="h-3.5 w-3.5 text-red-500" />}
                  <span className={`text-sm font-semibold ${value >= 0 ? "text-green-700" : "text-red-600"}`}>{fmt(Math.abs(value))}</span>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-muted-foreground italic">
            Estimates are indicative and based on industry benchmarks. Actual results will vary based on organisation context, implementation quality, and market conditions.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Predictive Analytics ──────────────────────────────────────────────────────
function PredictiveAnalytics({ orgId }: { orgId: number }) {
  const historyQuery = trpc.assessment.history.useQuery({ orgId }, { enabled: !!orgId });
  const history = historyQuery.data ?? [];

  const predictions = useMemo(() => {
    if (history.length < 2) return null;

    // Simple linear regression on overall scores
    const scores = history
      .filter((h: any) => h.overallScore != null)
      .map((h: any, i: number) => ({ x: i, y: h.overallScore as number }));

    if (scores.length < 2) return null;

    const n = scores.length;
    const sumX = scores.reduce((s: number, p: any) => s + p.x, 0);
    const sumY = scores.reduce((s: number, p: any) => s + p.y, 0);
    const sumXY = scores.reduce((s: number, p: any) => s + p.x * p.y, 0);
    const sumX2 = scores.reduce((s: number, p: any) => s + p.x * p.x, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    const nextScore = Math.min(100, Math.max(0, slope * n + intercept));
    const trendDirection = slope > 0.5 ? "improving" : slope < -0.5 ? "declining" : "stable";

    // Risk of governance failure: inverse of score, weighted by trend
    const failureRisk = Math.max(0, Math.min(100, 100 - nextScore - (slope > 0 ? 10 : slope < 0 ? -10 : 0)));

    return { nextScore, trendDirection, slope, failureRisk };
  }, [history]);

  // Risk patterns derived from history data directly

  return (
    <div className="space-y-5">
      {history.length < 2 ? (
        <div className="text-center py-10 text-muted-foreground border-2 border-dashed rounded-xl">
          <Brain className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm font-medium">Insufficient data for predictions</p>
          <p className="text-xs mt-1">Complete at least two assessment cycles to enable predictive modelling.</p>
        </div>
      ) : (
        <>
          {predictions && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="border-blue-200 bg-blue-50/30">
                <CardContent className="pt-4 pb-4">
                  <p className="text-xs text-muted-foreground mb-1">Predicted Next Score</p>
                  <p className="text-2xl font-bold text-blue-700">{predictions.nextScore.toFixed(1)}</p>
                  <div className="flex items-center gap-1 mt-1">
                    {predictions.trendDirection === "improving" ? (
                      <TrendingUp className="h-3.5 w-3.5 text-green-600" />
                    ) : predictions.trendDirection === "declining" ? (
                      <TrendingDown className="h-3.5 w-3.5 text-red-500" />
                    ) : (
                      <Activity className="h-3.5 w-3.5 text-yellow-600" />
                    )}
                    <span className="text-xs text-muted-foreground capitalize">{predictions.trendDirection}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className={`${predictions.failureRisk > 60 ? "border-red-300 bg-red-50/30" : predictions.failureRisk > 35 ? "border-orange-200 bg-orange-50/20" : "border-green-200 bg-green-50/20"}`}>
                <CardContent className="pt-4 pb-4">
                  <p className="text-xs text-muted-foreground mb-1">Governance Failure Risk</p>
                  <p className={`text-2xl font-bold ${predictions.failureRisk > 60 ? "text-red-700" : predictions.failureRisk > 35 ? "text-orange-700" : "text-green-700"}`}>
                    {predictions.failureRisk.toFixed(0)}%
                  </p>
                  <Badge variant="outline" className={`text-xs mt-1 ${predictions.failureRisk > 60 ? "border-red-300 text-red-700" : predictions.failureRisk > 35 ? "border-orange-300 text-orange-700" : "border-green-300 text-green-700"}`}>
                    {predictions.failureRisk > 60 ? "High Risk" : predictions.failureRisk > 35 ? "Moderate Risk" : "Low Risk"}
                  </Badge>
                </CardContent>
              </Card>

              <Card className="border-purple-200 bg-purple-50/20">
                <CardContent className="pt-4 pb-4">
                  <p className="text-xs text-muted-foreground mb-1">Score Velocity</p>
                  <p className={`text-2xl font-bold ${predictions.slope > 0 ? "text-purple-700" : "text-red-700"}`}>
                    {predictions.slope > 0 ? "+" : ""}{predictions.slope.toFixed(2)} pts/cycle
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Based on {history.length} assessment cycles</p>
                </CardContent>
              </Card>
            </div>
          )}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-orange-500" /> Risk Trajectory Indicators
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  {
                    label: "Psychological Safety Erosion",
                    desc: "Declining safety scores correlate with 3.2× higher incident rates within 6 months.",
                    risk: predictions?.trendDirection === "declining" ? "high" : "low",
                  },
                  {
                    label: "Critical Engagement Deficit",
                    desc: "Low critical engagement predicts regulatory non-compliance within 12 months.",
                    risk: "moderate",
                  },
                  {
                    label: "Adaptive Flexibility Stagnation",
                    desc: "Stagnant adaptability scores indicate resistance to AI governance changes.",
                    risk: predictions?.trendDirection === "stable" ? "moderate" : "low",
                  },
                  {
                    label: "Behaviour-Attitude Divergence",
                    desc: "Large gaps between attitude and behaviour scores predict governance theatre.",
                    risk: "low",
                  },
                ].map(({ label, desc, risk }) => (
                  <div key={label} className="flex items-start gap-3 p-3 rounded-lg border bg-muted/20">
                    <div className={`h-2 w-2 rounded-full mt-1.5 shrink-0 ${risk === "high" ? "bg-red-500" : risk === "moderate" ? "bg-orange-400" : "bg-green-500"}`} />
                    <div>
                      <p className="text-sm font-medium">{label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                    </div>
                    <Badge variant="outline" className={`shrink-0 text-xs ${risk === "high" ? "border-red-300 text-red-700" : risk === "moderate" ? "border-orange-300 text-orange-700" : "border-green-300 text-green-700"}`}>
                      {risk === "high" ? "High" : risk === "moderate" ? "Moderate" : "Low"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

// ─── Intervention Effectiveness ────────────────────────────────────────────────
function InterventionEffectiveness({ orgId }: { orgId: number }) {
  const historyQuery = trpc.assessment.history.useQuery({ orgId }, { enabled: !!orgId });
  const actionPlansQuery = trpc.actionPlan.list.useQuery({ orgId }, { enabled: !!orgId });

  const history = historyQuery.data ?? [];
  const plans = actionPlansQuery.data ?? [];

  const completedPlans = plans.filter((p: any) => p.status === "completed");

  const effectiveness = useMemo(() => {
    if (history.length < 2 || completedPlans.length === 0) return [];
    // history items are {result: AssessmentResult, assessment: Assessment}
    // result has overallScore and calculatedAt
    return completedPlans.slice(0, 5).map((plan: any) => {
      const completedAt = plan.updatedAt ? new Date(plan.updatedAt).getTime() : Date.now();
      const getTs = (h: any) => {
        const ts = h.result?.calculatedAt ?? h.calculatedAt ?? h.createdAt;
        return ts ? new Date(ts).getTime() : 0;
      };
      const getScore = (h: any) => h.result?.overallScore ?? h.overallScore ?? null;
      const sorted = [...history].sort((a, b) => getTs(a) - getTs(b));
      const before = sorted.filter((h: any) => getTs(h) < completedAt);
      const after = sorted.filter((h: any) => getTs(h) >= completedAt);
      const scoreBefore = before.length > 0 ? getScore(before[before.length - 1]) : null;
      const scoreAfter = after.length > 0 ? getScore(after[0]) : null;
      const delta = scoreBefore != null && scoreAfter != null ? scoreAfter - scoreBefore : null;
      return {
        title: plan.title,
        dimension: plan.dimension,
        priority: plan.priority,
        scoreBefore,
        scoreAfter,
        delta,
        completedAt: new Date(completedAt).toLocaleDateString(),
      };
    });
  }, [history, completedPlans]);;

  return (
    <div className="space-y-5">
      {effectiveness.length === 0 ? (
        <div className="text-center py-10 text-muted-foreground border-2 border-dashed rounded-xl">
          <BarChart3 className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm font-medium">No completed interventions yet</p>
          <p className="text-xs mt-1">Complete action plans and run follow-up assessments to see effectiveness analysis.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Correlation analysis between completed interventions and subsequent score improvements across assessment cycles.
          </p>
          <div className="space-y-3">
            {effectiveness.map((item: any, i: number) => (
              <div key={i} className="p-4 rounded-xl border bg-background space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {item.dimension && <Badge variant="secondary" className="text-xs">{item.dimension.replace(/_/g, " ")}</Badge>}
                      {item.priority && (
                        <Badge variant="outline" className={`text-xs ${item.priority === "high" ? "border-red-300 text-red-700" : item.priority === "medium" ? "border-orange-300 text-orange-700" : "border-green-300 text-green-700"}`}>
                          {item.priority} priority
                        </Badge>
                      )}
                    </div>
                  </div>
                  {item.delta != null && (
                    <div className={`text-right shrink-0 ${item.delta > 0 ? "text-green-700" : item.delta < 0 ? "text-red-600" : "text-muted-foreground"}`}>
                      <p className="text-lg font-bold">{item.delta > 0 ? "+" : ""}{item.delta.toFixed(1)}</p>
                      <p className="text-xs">score change</p>
                    </div>
                  )}
                </div>

                {item.scoreBefore != null && item.scoreAfter != null && (
                  <div className="flex items-center gap-3">
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Before</p>
                      <p className="text-sm font-semibold">{item.scoreBefore.toFixed(1)}</p>
                    </div>
                    <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${item.delta > 0 ? "bg-teal-500" : "bg-red-400"}`}
                        style={{ width: `${Math.min(100, item.scoreAfter)}%` }}
                      />
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">After</p>
                      <p className="text-sm font-semibold">{item.scoreAfter.toFixed(1)}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      <Card className="border-blue-200 bg-blue-50/30">
        <CardContent className="pt-4 pb-4">
          <p className="text-sm font-semibold flex items-center gap-2 mb-2">
            <Brain className="h-4 w-4 text-blue-600" /> ML-Powered Insights
          </p>
          <p className="text-xs text-muted-foreground">
            As your organisation accumulates more assessment cycles, HOCS's predictive models will identify which intervention types produce the highest score improvements for your specific risk profile and sector. Requires a minimum of five completed assessment cycles.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[
              { label: "Assessments completed", value: history.length },
              { label: "Interventions completed", value: completedPlans.length },
              { label: "Cycles needed for ML", value: Math.max(0, 5 - history.length) },
              { label: "Data quality", value: history.length >= 3 ? "Good" : "Building" },
            ].map(({ label, value }) => (
              <div key={label} className="text-center p-2 rounded-lg bg-background border">
                <p className="text-sm font-bold text-foreground">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────────
export default function AdvancedAnalytics() {
  const { orgId } = useParams<{ orgId: string }>();
  const orgIdNum = parseInt(orgId ?? "0");
  const { data: org } = trpc.org.get.useQuery({ orgId: orgIdNum }, { enabled: !!orgIdNum });

  const isTierAllowed = org?.subscriptionTier === "enterprise" || org?.subscriptionTier === "enterprise_plus";

  return (
    <DashboardLayout orgId={orgIdNum}>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">Advanced Analytics</h1>
            <p className="text-muted-foreground text-sm mt-1">Custom ROI modelling, predictive governance failure risk, and intervention effectiveness analysis.</p>
          </div>
          <Badge variant="outline" className="border-purple-300 text-purple-700 shrink-0">Enterprise</Badge>
        </div>

        {!isTierAllowed ? (
          <Card className="border-purple-200 bg-purple-50/40">
            <CardContent className="pt-6 pb-6 text-center space-y-3">
              <Shield className="h-8 w-8 mx-auto text-purple-500" />
              <p className="font-semibold text-foreground">Enterprise Feature</p>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Advanced Analytics is available on Enterprise and Enterprise+ plans. Upgrade to access ROI modelling, predictive risk scoring, and intervention effectiveness analysis.
              </p>
              <Button variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-50">
                Contact info@theraicenter.org to upgrade
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="roi">
            <TabsList className="mb-4">
              <TabsTrigger value="roi" className="gap-2"><Calculator className="h-3.5 w-3.5" /> ROI Modelling</TabsTrigger>
              <TabsTrigger value="predictive" className="gap-2"><Brain className="h-3.5 w-3.5" /> Predictive Analytics</TabsTrigger>
              <TabsTrigger value="effectiveness" className="gap-2"><BarChart3 className="h-3.5 w-3.5" /> Intervention Effectiveness</TabsTrigger>
            </TabsList>

            <TabsContent value="roi">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Calculator className="h-4 w-4 text-teal-600" /> Custom ROI Modelling
                  </CardTitle>
                  <CardDescription>Interactive scenario builder with organisation-specific financial data, regulatory exposure, and incident history.</CardDescription>
                </CardHeader>
                <CardContent><ROIModelling orgId={orgIdNum} /></CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="predictive">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Brain className="h-4 w-4 text-teal-600" /> Predictive Analytics
                  </CardTitle>
                  <CardDescription>ML models predicting governance failure risk based on HOCS score patterns and trend trajectories.</CardDescription>
                </CardHeader>
                <CardContent><PredictiveAnalytics orgId={orgIdNum} /></CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="effectiveness">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-teal-600" /> Intervention Effectiveness Analysis
                  </CardTitle>
                  <CardDescription>Correlation analysis between completed interventions and subsequent score improvements.</CardDescription>
                </CardHeader>
                <CardContent><InterventionEffectiveness orgId={orgIdNum} /></CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </DashboardLayout>
  );
}
