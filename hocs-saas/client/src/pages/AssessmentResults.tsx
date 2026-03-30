import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell
} from "recharts";
import { AlertTriangle, TrendingUp, Users, FileText, ChevronRight, GraduationCap, RefreshCw, Info, Settings, Briefcase, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import {
  DIMENSION_META,
  DIMENSION_CATEGORY_META,
  DIMENSIONS_BY_CATEGORY,
  type Dimension,
} from "@shared/hocsInstrument";
import { RadarTaxonomyLegend } from "@/components/RadarTaxonomyLegend";
import AIInterpretationCard from "@/components/AIInterpretationCard";
import BenchmarkComparisonWidget from "@/components/BenchmarkComparisonWidget";
import { useState } from "react";
import { BRAND_COLORS } from "@shared/brand";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

// ─── Advisory service mapping ────────────────────────────────────────────────
// Maps each HOCS risk pattern to the most relevant advisory service(s).
// patternType values come from the risk_patterns table (snake_case).
const RISK_PATTERN_ADVISORY: Record<string, { service: string; stage: string; stageCode: string; stageColor: string; reason: string }[]> = {
  silent_automation: [
    {
      service: "Contextual Validation & Deep-Dive",
      stage: "Value Identification",
      stageCode: "6.1",
      stageColor: "#1A7A6D",
      reason: "Silent automation indicates AI errors are accepted without challenge. Semi-structured stakeholder interviews will surface the root causes behind low critical engagement scores and map the governance gaps that enable unchecked AI outputs.",
    },
  ],
  diffused_passivity: [
    {
      service: "Intervention Design & Implementation",
      stage: "Value Realisation",
      stageCode: "6.3",
      stageColor: "#7C3AED",
      reason: "Diffused passivity — no clear accountability for AI outcomes — requires structured organisational change. An intervention design engagement will build the RACI framework, accountability structures, and behaviour change protocols needed to close this gap.",
    },
  ],
  frozen_governance: [
    {
      service: "Leadership Coaching Programme",
      stage: "Value Realisation",
      stageCode: "6.3",
      stageColor: "#7C3AED",
      reason: "Frozen governance reflects an inability to adapt to AI evolution. A leadership coaching programme targeting adaptive flexibility and growth orientation will build the leadership capacity needed to move governance forward.",
    },
    {
      service: "Annual Governance Health Check",
      stage: "Value Sustainment",
      stageCode: "6.4",
      stageColor: "#059669",
      reason: "Sustained monitoring is essential when governance is stalled. An annual governance health check will track trajectory and detect early signs of further degradation.",
    },
  ],
  lonely_vigilance: [
    {
      service: "Contextual Validation & Deep-Dive",
      stage: "Value Identification",
      stageCode: "6.1",
      stageColor: "#1A7A6D",
      reason: "Lonely vigilance — critics silenced by an unsafe culture — requires deep qualitative investigation. Stakeholder interviews will identify the specific leadership behaviours and structural conditions suppressing psychological safety.",
    },
    {
      service: "Leadership Coaching Programme",
      stage: "Value Realisation",
      stageCode: "6.3",
      stageColor: "#7C3AED",
      reason: "Restoring psychological safety requires direct leadership behaviour change. A targeted coaching programme will address the specific behaviours identified as suppressing safe challenge and dissent.",
    },
  ],
  confident_blindness: [
    {
      service: "Executive Business Case Development",
      stage: "Value Quantification",
      stageCode: "6.2",
      stageColor: "#E8734A",
      reason: "Confident blindness — high enthusiasm, low scrutiny — creates significant financial and regulatory exposure. A business case development engagement will quantify the cost-of-failure risk and build the executive decision brief needed to justify governance investment.",
    },
    {
      service: "AI System Governance Mapping",
      stage: "Value Identification",
      stageCode: "6.1",
      stageColor: "#1A7A6D",
      reason: "Mapping AI systems to governance readiness will reveal where overconfidence is creating the highest deployment risk, enabling prioritised intervention.",
    },
  ],
};

function AdvisoryCallout({ riskPatterns, orgId }: { riskPatterns: any[]; orgId: number }) {
  const [open, setOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [, navigate] = useLocation();

  // Collect all advisory recommendations triggered by detected risk patterns
  const recommendations: Array<{ patternLabel: string; severity: string } & (typeof RISK_PATTERN_ADVISORY)[string][number]> = [];
  const seen = new Set<string>();
  for (const rp of riskPatterns) {
    const key = (rp.patternType ?? "").toLowerCase().replace(/ /g, "_");
    const advisories = RISK_PATTERN_ADVISORY[key] ?? [];
    for (const adv of advisories) {
      const uid = `${adv.stageCode}-${adv.service}`;
      if (!seen.has(uid)) {
        seen.add(uid);
        recommendations.push({
          ...adv,
          patternLabel: rp.patternType?.replace(/_/g, " ") ?? key,
          severity: rp.severity ?? "moderate",
        });
      }
    }
  }

  if (recommendations.length === 0) return null;

  return (
    <>
      <div
        className="rounded-xl border p-4"
        style={{ borderColor: BRAND_COLORS.coral + "40", background: BRAND_COLORS.coral + "08" }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: BRAND_COLORS.coral + "20", color: BRAND_COLORS.coral }}
            >
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: BRAND_COLORS.navyDark }}>
                {recommendations.length === 1
                  ? "1 Advisory Service Indicated"
                  : `${recommendations.length} Advisory Services Indicated`}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Based on the risk patterns detected, The Responsible AI Center recommends the following advisory engagements.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="text-xs font-medium shrink-0 flex items-center gap-1 transition-colors hover:opacity-70"
            style={{ color: BRAND_COLORS.coral }}
          >
            {open ? "Hide" : "View"} details
            <ChevronRight className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-90" : ""}`} />
          </button>
        </div>

        {open && (
          <div className="mt-4 space-y-3">
            {recommendations.map((rec, i) => (
              <div
                key={i}
                className="rounded-lg border bg-white p-4"
                style={{ borderColor: rec.stageColor + "30" }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-6 h-6 rounded flex items-center justify-center text-white text-[10px] font-bold shrink-0 mt-0.5"
                    style={{ background: rec.stageColor }}
                  >
                    {rec.stageCode}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold" style={{ color: BRAND_COLORS.navyDark }}>{rec.service}</p>
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                        style={{ background: rec.stageColor + "15", color: rec.stageColor }}
                      >
                        {rec.stage}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{rec.reason}</p>
                    <p className="text-[10px] text-muted-foreground mt-1.5">
                      Triggered by: <span className="font-medium capitalize">{rec.patternLabel}</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={() => navigate(`/dashboard/${orgId}/advisory`)}
                className="flex-1 flex items-center justify-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-lg border transition-all hover:opacity-80"
                style={{ borderColor: BRAND_COLORS.coral + "50", color: BRAND_COLORS.coral, background: "white" }}
              >
                View Full Advisory Catalogue
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDemoOpen(true)}
                className="flex-1 flex items-center justify-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-lg transition-all hover:opacity-90"
                style={{ background: BRAND_COLORS.coral, color: "white" }}
              >
                Discuss These Services
                <Briefcase className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
      {demoOpen && <AdvisoryDemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />}
    </>
  );
}

function AdvisoryDemoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ name: "", email: "", organisation: "", role: "", message: "" });
  const requestDemo = trpc.demo.request.useMutation({
    onSuccess: () => {
      toast.success("Enquiry sent — we'll be in touch within one business day.");
      onClose();
      setForm({ name: "", email: "", organisation: "", role: "", message: "" });
    },
    onError: (err: any) => toast.error(err.message),
  });
  return (
    <Dialog open={open} onOpenChange={(v: boolean) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Discuss Advisory Services</DialogTitle>
          <DialogDescription>Tell us about your organisation and the governance challenges you'd like to address.</DialogDescription>
        </DialogHeader>
        <form className="space-y-4 mt-2" onSubmit={(e: any) => { e.preventDefault(); requestDemo.mutate(form); }}>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1"><Label htmlFor="adv-name">Name *</Label><Input id="adv-name" required value={form.name} onChange={(e: any) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Your name" /></div>
            <div className="space-y-1"><Label htmlFor="adv-email">Work email *</Label><Input id="adv-email" type="email" required value={form.email} onChange={(e: any) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="you@organisation.com" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1"><Label htmlFor="adv-org">Organisation</Label><Input id="adv-org" value={form.organisation} onChange={(e: any) => setForm((f) => ({ ...f, organisation: e.target.value }))} placeholder="Your organisation" /></div>
            <div className="space-y-1"><Label htmlFor="adv-role">Role</Label><Input id="adv-role" value={form.role} onChange={(e: any) => setForm((f) => ({ ...f, role: e.target.value }))} placeholder="e.g. Chief AI Officer" /></div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="adv-message">What advisory support are you looking for?</Label>
            <Textarea id="adv-message" rows={3} value={form.message} onChange={(e: any) => setForm((f) => ({ ...f, message: e.target.value }))} placeholder="Describe your AI governance challenges and which services interest you..." />
          </div>
          <Button type="submit" className="w-full" disabled={requestDemo.isPending} style={{ background: BRAND_COLORS.coral, color: "white" }}>
            {requestDemo.isPending ? "Sending..." : "Send Enquiry"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Derived from DIMENSION_META so they stay in sync with the taxonomy
const DIMENSION_COLORS: Record<string, string> = Object.fromEntries(
  Object.entries(DIMENSION_META).map(([k, v]) => [k, v.color])
);
const DIMENSION_LABELS: Record<string, string> = Object.fromEntries(
  Object.entries(DIMENSION_META).map(([k, v]) => [k, v.shortLabel])
);

const MATURITY_COLORS: Record<string, string> = {
  emerging: "#ef4444",
  developing: "#f59e0b",
  established: "#3b82f6",
  advanced: "#10b981",
  leading: "#6366f1",
};

const RISK_SEVERITY_COLORS: Record<string, string> = {
  critical: "bg-red-100 text-red-800 border-red-200",
  high: "bg-orange-100 text-orange-800 border-orange-200",
  moderate: "bg-yellow-100 text-yellow-800 border-yellow-200",
  low: "bg-blue-100 text-blue-800 border-blue-200",
};

export default function AssessmentResults() {
  const { orgId, assessmentId } = useParams<{ orgId: string; assessmentId: string }>();
  const [, navigate] = useLocation();
  const orgIdNum = parseInt(orgId ?? "0");
  const assessmentIdNum = parseInt(assessmentId ?? "0");

  const [profileBannerDismissed, setProfileBannerDismissed] = useState(false);

  const resultsQuery = trpc.assessment.results.useQuery(
    { assessmentId: assessmentIdNum },
    { enabled: !!assessmentIdNum }
  );

  const orgQuery = trpc.org.get.useQuery(
    { orgId: orgIdNum },
    { enabled: !!orgIdNum }
  );

  const calculateMutation = trpc.assessment.calculateScores.useMutation({
    onSuccess: () => {
      toast.success("Scores calculated successfully");
      resultsQuery.refetch();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const results = resultsQuery.data;

  // Fetch benchmark data for the org's industry/sizeBand to drive the radar overlay
  const orgBenchmarkQuery = trpc.benchmark.getForOrg.useQuery(
    { orgId: orgIdNum },
    { enabled: !!orgIdNum }
  );
  const orgBenchmarks = orgBenchmarkQuery.data ?? [];
  const bmByDimension = Object.fromEntries(orgBenchmarks.map((b: any) => [b.dimension, b]));

  // Learning progress — per-dimension module completion for the current user
  const learningProgressQ = trpc.community.getDimensionProgress.useQuery(undefined, {
    staleTime: 120_000,
  });
  const learningByDimension = Object.fromEntries(
    (learningProgressQ.data ?? []).map((lp) => [lp.dimension, lp])
  );

  if (resultsQuery.isLoading) {
    return (
      <DashboardLayout orgId={orgIdNum}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      </DashboardLayout>
    );
  }

  if (!results?.result) {
    const rc = results?.assessment?.responseCount ?? 0;
    return (
      <DashboardLayout orgId={orgIdNum}>
        <div className="max-w-lg mx-auto py-12 text-center">
          <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-amber-500" />
          <h2 className="text-xl font-semibold mb-2">No Results Yet</h2>
          <p className="text-muted-foreground mb-6">
            {rc > 0 && rc < 5
              ? `Only ${rc} response${rc !== 1 ? "s" : ""} collected. A minimum of 5 is required to protect respondent anonymity.`
              : "Scores haven't been calculated yet. Click below to compute results."}
          </p>
          {rc >= 5 && (
            <Button onClick={() => calculateMutation.mutate({ assessmentId: assessmentIdNum })} disabled={calculateMutation.isPending}>
              <RefreshCw className={`w-4 h-4 mr-2 ${calculateMutation.isPending ? "animate-spin" : ""}`} />
              Calculate Scores
            </Button>
          )}
        </div>
      </DashboardLayout>
    );
  }

  const { result, dimensionScores, riskPatterns } = results;
  const responseCount = results.assessment.responseCount;

  const radarData = dimensionScores.map((ds) => ({
    dimension: DIMENSION_LABELS[ds.dimension] ?? ds.dimension,
    score: ds.compositeScore,
    // Use real p50 from benchmark data; fall back to cross-industry median of 35
    benchmark: (bmByDimension[ds.dimension] as any)?.p50 ?? (bmByDimension[ds.dimension] as any)?.median ?? 35,
    fullMark: 50,
  }));

  const barData = dimensionScores.map((ds) => ({
    name: DIMENSION_LABELS[ds.dimension] ?? ds.dimension,
    attitude: ds.attitudeScore,
    behaviour: ds.behaviourScore,
    composite: ds.compositeScore,
    fill: DIMENSION_COLORS[ds.dimension] ?? "#6366f1",
  }));

  const maturityColor = MATURITY_COLORS[result.maturityLevel] ?? "#6366f1";
  const overallPct = Math.round((result.overallScore / 250) * 100);

  return (
    <DashboardLayout orgId={orgIdNum}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display text-foreground">Assessment Results</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Based on {responseCount} completed response{responseCount !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate(`/dashboard/${orgId}/reports`)}>
              <FileText className="w-4 h-4 mr-2" />
              Generate Report
            </Button>
            <Button variant="outline" size="sm" onClick={() => calculateMutation.mutate({ assessmentId: assessmentIdNum })} disabled={calculateMutation.isPending}>
              <RefreshCw className={`w-4 h-4 mr-2 ${calculateMutation.isPending ? "animate-spin" : ""}`} />
              Recalculate
            </Button>
          </div>
        </div>

        {/* Org profile completion banner — shown when industry or sizeBand is missing */}
        {orgQuery.data && (!orgQuery.data.industry || !orgQuery.data.sizeBand) && !profileBannerDismissed && (
          <div className="flex items-start gap-3 px-4 py-3 rounded-lg border border-amber-200 bg-amber-50 text-amber-900">
            <Info className="w-4 h-4 mt-0.5 shrink-0 text-amber-600" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">Complete your organisation profile for peer benchmarking</p>
              <p className="text-xs text-amber-700 mt-0.5">
                Adding your industry and organisation size unlocks the benchmark comparison widget and ensures the peer
                median overlay in your Board Report PDF reflects the correct peer group.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant="outline"
                className="border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                onClick={() => navigate(`/dashboard/${orgId}/settings`)}
              >
                <Settings className="w-3.5 h-3.5 mr-1.5" />
                Update Profile
              </Button>
              <button
                type="button"
                aria-label="Dismiss"
                className="text-amber-500 hover:text-amber-700 transition-colors p-0.5 rounded"
                onClick={() => setProfileBannerDismissed(true)}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Risk Pattern Alerts */}
        {riskPatterns.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Risk Patterns Detected
            </h2>
            {riskPatterns.map((rp: any) => (
              <div key={rp.id} className={`p-4 rounded-lg border ${RISK_SEVERITY_COLORS[rp.severity] ?? "bg-gray-100"}`}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm">{rp.patternType?.replace(/_/g, " ")}</p>
                    <p className="text-xs mt-0.5">Risk pattern detected in this assessment cohort.</p>
                  </div>
                  <Badge variant="outline" className="shrink-0 text-xs">{rp.severity}</Badge>
                </div>
                <p className="text-xs mt-2 opacity-75">
                  Affects ~{rp.affectedPopulationCount ?? 0} respondent{(rp.affectedPopulationCount ?? 0) !== 1 ? "s" : ""}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Advisory Callout — shown when risk patterns are detected */}
        {riskPatterns.length > 0 && (
          <AdvisoryCallout riskPatterns={riskPatterns} orgId={orgIdNum} />
        )}

        {/* Tier upgrade prompt — shown when risk patterns detected and org is on starter tier */}
        {riskPatterns.length > 0 &&
          (orgQuery.data?.subscriptionTier === "starter" || !orgQuery.data?.subscriptionTier) && (
          <div
            className="rounded-xl border-l-4 p-5 flex gap-4"
            style={{ background: "#FFF7ED", borderColor: BRAND_COLORS.coral }}
          >
            <TrendingUp className="w-5 h-5 shrink-0 mt-0.5" style={{ color: BRAND_COLORS.coral }} />
            <div className="flex-1">
              <p className="text-sm font-semibold mb-1" style={{ color: BRAND_COLORS.navyDark }}>
                Risk patterns detected — Professional tier unlocks deeper analysis
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground mb-3">
                Your assessment has identified {riskPatterns.length} governance risk pattern{riskPatterns.length !== 1 ? "s" : ""}.
                HOCS Professional adds automatically generated action plans, longitudinal trend tracking, ISO 42001 gap analysis support,
                and pulse surveys to monitor whether interventions are working — capabilities designed specifically for
                organisations that have moved from awareness to active governance improvement.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  style={{ background: BRAND_COLORS.coral, color: "white" }}
                  asChild
                >
                  <a href="/tiers">View Platform Tiers <ArrowRight className="w-3.5 h-3.5 ml-1" /></a>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  asChild
                >
                  <a href="/tiers#professional">See Professional features</a>
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Overall Score */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="md:col-span-1">
            <CardContent className="pt-6 pb-6 text-center">
              <p className="text-sm text-muted-foreground mb-2">Overall Readiness Score</p>
              <div className="relative w-32 h-32 mx-auto mb-3">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none"
                    stroke={maturityColor} strokeWidth="3"
                    strokeDasharray={`${overallPct} ${100 - overallPct}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold" style={{ color: maturityColor }}>{result.overallScore}</span>
                  <span className="text-xs text-muted-foreground">/ 250</span>
                </div>
              </div>
              <Badge style={{ background: maturityColor, color: "white" }} className="text-sm px-3 py-1">
                {result.maturityLevel.charAt(0).toUpperCase() + result.maturityLevel.slice(1)}
              </Badge>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Dimension Scores</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                {(["structural_mediator", "developmental_enabler"] as const).map((cat) => {
                  const catMeta = DIMENSION_CATEGORY_META[cat];
                  const catDims = DIMENSIONS_BY_CATEGORY[cat];
                  const catScores = dimensionScores.filter((ds) =>
                    catDims.includes(ds.dimension as Dimension)
                  );
                  if (catScores.length === 0) return null;
                  return (
                    <div key={cat}>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: catMeta.color }} />
                        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: catMeta.color }}>
                          {catMeta.label}
                        </span>
                      </div>
                      <div className="space-y-2 pl-4 border-l-2" style={{ borderColor: catMeta.color + "33" }}>
                        {catScores.map((ds) => {
                          const lp = learningByDimension[ds.dimension] as { total: number; completed: number; progressPct: number } | undefined;
                          return (
                            <div key={ds.dimension}>
                              <div className="flex justify-between text-xs mb-1">
                                <span className="text-foreground font-medium">{DIMENSION_LABELS[ds.dimension] ?? ds.dimension}</span>
                                <span className="text-muted-foreground">{ds.compositeScore} / 50</span>
                              </div>
                              <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{
                                    width: `${(ds.compositeScore / 50) * 100}%`,
                                    background: DIMENSION_COLORS[ds.dimension] ?? catMeta.color,
                                  }}
                                />
                              </div>
                              {lp && lp.total > 0 && (
                                <div className="flex items-center gap-1 mt-1">
                                  <GraduationCap className="h-3 w-3 text-muted-foreground" />
                                  <span className="text-xs text-muted-foreground">
                                    {lp.completed}/{lp.total} learning modules complete
                                  </span>
                                  {lp.progressPct === 100 && (
                                    <span className="text-xs font-medium text-green-600">✓</span>
                                  )}
                                </div>
                              )}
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

        {/* Charts */}
        <Tabs defaultValue="radar">
          <TabsList>
            <TabsTrigger value="radar">Radar View</TabsTrigger>
            <TabsTrigger value="bar">Dimension Breakdown</TabsTrigger>
            <TabsTrigger value="segment">Segment Analysis</TabsTrigger>
          </TabsList>

          <TabsContent value="radar">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">AI Mindset Readiness Profile</CardTitle>
                <p className="text-xs text-muted-foreground">Compared against industry benchmark (dashed). Axis labels coloured by dimension category.</p>
              </CardHeader>
              <CardContent className="space-y-5">
                <ResponsiveContainer width="100%" height={340}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#e5e7eb" />
                    <PolarAngleAxis
                      dataKey="dimension"
                      tick={({ x, y, payload }: any) => {
                        // Look up the dimension by its short label to get the brand color
                        const dimEntry = Object.entries(DIMENSION_META).find(
                          ([, v]) => v.shortLabel === payload.value
                        );
                        const color = dimEntry ? dimEntry[1].color : "#6b7280";
                        return (
                          <text
                            x={x}
                            y={y}
                            fill={color}
                            fontSize={11}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontWeight={700}
                          >
                            {payload.value}
                          </text>
                        );
                      }}
                    />
                    <PolarRadiusAxis angle={30} domain={[0, 50]} tick={{ fontSize: 9, fill: "#9ca3af" }} />
                    <Radar
                      name="Your Score"
                      dataKey="score"
                      stroke="#1A7A6D"
                      fill="#1A7A6D"
                      fillOpacity={0.25}
                      strokeWidth={2}
                    />
                    <Radar
                      name="Benchmark"
                      dataKey="benchmark"
                      stroke="#E8734A"
                      fill="#E8734A"
                      fillOpacity={0.08}
                      strokeWidth={1.5}
                      strokeDasharray="4 2"
                    />
                    <Legend
                      wrapperStyle={{ fontSize: "12px" }}
                      formatter={(value: string) =>
                        value === "Your Score" ? (
                          <span style={{ color: "#1A7A6D", fontWeight: 600 }}>{value}</span>
                        ) : (
                          <span style={{ color: "#E8734A", fontWeight: 600 }}>{value}</span>
                        )
                      }
                    />
                    <Tooltip formatter={(v: any) => [`${v} / 50`]} />
                  </RadarChart>
                </ResponsiveContainer>

                {/* Two-tier taxonomy legend */}
                <div className="border-t border-border pt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">Dimension Taxonomy</p>
                  <RadarTaxonomyLegend />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bar">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Attitude vs Behaviour Scores by Dimension</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={barData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 50]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="attitude" name="Attitude" fill="#6366f1" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="behaviour" name="Behaviour" fill="#10b981" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="segment">
            <SegmentAnalysis assessmentId={assessmentIdNum} orgId={orgIdNum} />
          </TabsContent>
        </Tabs>

        {/* Benchmark Comparison Widget */}
        <BenchmarkComparisonWidget
          dimensionScores={dimensionScores}
          overallScore={result.overallScore}
          maturityLevel={result.maturityLevel}
          orgIndustry={orgQuery.data?.industry}
          orgSizeBand={orgQuery.data?.sizeBand}
          orgId={orgIdNum}
        />

        {/* AI Interpretation — collapsible card with narrative + top 3 LLM recommendations */}
        <AIInterpretationCard
          assessmentId={assessmentIdNum}
          orgId={orgIdNum}
          orgName={orgQuery.data?.name ?? undefined}
          industry={orgQuery.data?.industry ?? undefined}
          sizeBand={orgQuery.data?.sizeBand ?? undefined}
          subscriptionTier={orgQuery.data?.subscriptionTier ?? undefined}
        />

        {/* Recommendations */}
        <RecommendationsPanel assessmentId={assessmentIdNum} orgId={orgIdNum} />
      </div>
    </DashboardLayout>
  );
}

function SegmentAnalysis({ assessmentId, orgId }: { assessmentId: number; orgId: number }) {
  const segmentQuery = trpc.response.getSegmentAnalysis.useQuery(
    { assessmentId },
    { enabled: !!assessmentId }
  );

  if (segmentQuery.isLoading) return <div className="h-32 flex items-center justify-center"><div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" /></div>;

  const data = segmentQuery.data;
  if (!data || data.byRole.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground text-sm">
          Segment analysis requires responses from multiple role groups (minimum 5 per segment).
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Score by Role</CardTitle>
        <p className="text-xs text-muted-foreground">Segments with fewer than 5 respondents are hidden for privacy</p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data.byRole} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="segment" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 250]} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="avgScore" name="Avg Score" fill="#6366f1" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

function RecommendationsPanel({ assessmentId, orgId }: { assessmentId: number; orgId: number }) {
  const recsQuery = trpc.dashboard.recommendations.useQuery(
    { assessmentId },
    { enabled: !!assessmentId }
  );

  const recs = recsQuery.data?.recommendations ?? [];
  if (recs.length === 0) return null;

  return (
    <div>
      <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
        <TrendingUp className="w-5 h-5" />
        Priority Recommendations
      </h2>
      <div className="space-y-3">
        {recs.slice(0, 3).map((rec: any, i: number) => (
          <Card key={i} className="border-l-4" style={{ borderLeftColor: "#6366f1" }}>
            <CardContent className="pt-4 pb-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm text-foreground">{rec.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{rec.description}</p>
                  {rec.euAiActArticle && (
                    <Badge variant="outline" className="mt-2 text-xs">EU AI Act {rec.euAiActArticle}</Badge>
                  )}
                </div>
                <Badge variant="outline" className="shrink-0 text-xs capitalize">{rec.priority}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
