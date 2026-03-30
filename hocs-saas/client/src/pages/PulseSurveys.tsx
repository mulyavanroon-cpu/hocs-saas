import React, { useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Zap, TrendingUp, TrendingDown, Minus, Plus, Copy, CheckCircle2, BarChart3, Info, CalendarClock, Clock, BellRing, ToggleLeft } from "lucide-react";
import PulseScheduleModal from "@/components/PulseScheduleModal";
import { toast } from "sonner";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine, ReferenceArea,
  BarChart, Bar, Cell,
} from "recharts";

// ─── Dimension metadata ───────────────────────────────────────────────────────

const DIMENSIONS = [
  { key: "psychologicalSafetyScore", label: "Psychological Safety", color: "#6366f1" },
  { key: "growthOrientationScore",   label: "Growth Orientation",   color: "#1A7A6D" },
  { key: "adaptiveFlexibilityScore", label: "Adaptive Flexibility", color: "#E8734A" },
  { key: "consciousOwnershipScore",  label: "Conscious Ownership",  color: "#0ea5e9" },
  { key: "criticalEngagementScore",  label: "Critical Engagement",  color: "#a855f7" },
] as const;

// Map from benchmark dimension slug to result key
const DIM_SLUG_MAP: Record<string, typeof DIMENSIONS[number]["key"]> = {
  psychological_safety: "psychologicalSafetyScore",
  growth_orientation:   "growthOrientationScore",
  adaptive_flexibility: "adaptiveFlexibilityScore",
  conscious_ownership:  "consciousOwnershipScore",
  critical_engagement:  "criticalEngagementScore",
};

// ─── Custom tooltip for the overall trend chart ───────────────────────────────

function TrendTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const score = payload.find((p: any) => p.dataKey === "score");
  const median = payload.find((p: any) => p.dataKey === "peerMedian");
  return (
    <div className="bg-popover border border-border rounded-lg px-3 py-2 text-xs shadow-lg">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      {score && <p style={{ color: score.color }}>Your score: <strong>{score.value} / 250</strong></p>}
      {median && median.value != null && <p style={{ color: median.color }}>Peer median: <strong>{median.value} / 250</strong></p>}
      {score && median && median.value != null && (
        <p className="text-muted-foreground mt-1">Gap: {(score.value - median.value) > 0 ? "+" : ""}{(score.value - median.value).toFixed(0)}</p>
      )}
    </div>
  );
}

// ─── Custom tooltip for the dimension bar chart ───────────────────────────────

function DimBarTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const score = payload.find((p: any) => p.dataKey === "score");
  const median = payload.find((p: any) => p.dataKey === "median");
  return (
    <div className="bg-popover border border-border rounded-lg px-3 py-2 text-xs shadow-lg">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      {score && <p style={{ color: score.fill ?? "#6366f1" }}>Your score: <strong>{score.value?.toFixed(1)} / 50</strong></p>}
      {median && median.value != null && <p style={{ color: "#E8734A" }}>Peer median: <strong>{median.value?.toFixed(1)} / 50</strong></p>}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function PulseSurveys() {
  const { orgId } = useParams<{ orgId: string }>();
  const [, navigate] = useLocation();
  const orgIdNum = parseInt(orgId ?? "0");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "Q2 2026 Pulse Check", cadence: "quarterly" });
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const pulsesQuery = trpc.pulse.list.useQuery({ orgId: orgIdNum }, { enabled: !!orgIdNum });
  const pulses = pulsesQuery.data ?? [];

  // Fetch org to get industry/sizeBand for benchmark overlay
  const orgQuery = trpc.org.get.useQuery({ orgId: orgIdNum }, { enabled: !!orgIdNum });
  const org = orgQuery.data;

  // Fetch benchmark data for the org's peer group
  const benchmarkQuery = trpc.benchmark.getForOrg.useQuery(
    { orgId: orgIdNum },
    { enabled: !!orgIdNum }
  );
  const benchmarks = benchmarkQuery.data ?? [];
  const overallBenchmark = benchmarks.find((b: any) => b.dimension === "overall");
  const peerMedian = overallBenchmark ? (overallBenchmark.p50 ?? overallBenchmark.median) : null;
  const peerP25 = overallBenchmark?.p25 ?? null;
  const peerP75 = overallBenchmark?.p75 ?? null;

  const createMutation = trpc.pulse.create.useMutation({
    onSuccess: () => {
      toast.success("Pulse survey created");
      setOpen(false);
      pulsesQuery.refetch();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const copyLink = (id: number) => {
    const url = `${window.location.origin}/take/${id}/public`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast.success("Pulse survey link copied!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Fetch current pulse schedule for the status card
  const scheduleQuery = trpc.pulse.getSchedule.useQuery({ orgId: orgIdNum }, { enabled: !!orgIdNum });
  const schedule = scheduleQuery.data;
  const scheduleActive = schedule && schedule.enabled === 1;

  const utils = trpc.useUtils();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [nextRunDateInput, setNextRunDateInput] = useState("");

  const setNextRunDateMutation = trpc.pulse.setNextRunDate.useMutation({
    onSuccess: (data) => {
      toast.success(`Next reminder set to ${new Date(data.nextRunAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.`);
      utils.pulse.getSchedule.invalidate({ orgId: orgIdNum });
      setShowDatePicker(false);
      setNextRunDateInput("");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const toggleScheduleMutation = trpc.pulse.toggleSchedule.useMutation({
    onSuccess: (data) => {
      toast.success(data.enabled ? "Schedule resumed — reminders are active." : "Schedule paused — no reminders will be sent.");
      utils.pulse.getSchedule.invalidate({ orgId: orgIdNum });
    },
    onError: (err: any) => toast.error(err.message),
  });

  const CADENCE_LABELS: Record<string, string> = {
    monthly: "Monthly",
    quarterly: "Quarterly",
    biannual: "Bi-annual",
  };

  // Build overall trend data from pulses with results
  const trendData = pulses
    .filter((p: any) => p.result)
    .slice(-8)
    .reverse() // chronological order for chart
    .map((p: any) => ({
      period: p.title,
      score: p.result?.overallScore ?? 0,
      peerMedian: peerMedian,
    }));

  const hasBenchmark = peerMedian !== null && org?.industry && org?.sizeBand;

  // Latest pulse with dimension scores for the breakdown card
  const latestWithDims = [...pulses].find((p: any) => p.result?.psychologicalSafetyScore != null);

  // Build dimension bar chart data
  const dimBarData = DIMENSIONS.map((dim) => {
    const score = latestWithDims?.result?.[dim.key] ?? null;
    const slug = Object.entries(DIM_SLUG_MAP).find(([, v]) => v === dim.key)?.[0];
    const bm = slug ? benchmarks.find((b: any) => b.dimension === slug) : null;
    const median = bm?.p50 ?? null;
    return {
      label: dim.label.replace(" ", "\n"), // wrap for axis
      shortLabel: dim.label.split(" ").map((w: string) => w[0]).join(""), // initials
      score,
      median,
      color: dim.color,
    };
  });

  // Build per-dimension trend data (chronological, last 6 pulses)
  const dimTrendPulses = pulses
    .filter((p: any) => p.result?.psychologicalSafetyScore != null)
    .slice(0, 6)
    .reverse();

  return (
    <DashboardLayout orgId={orgIdNum}>
      <div className="space-y-6">
        {/* ── Header ─────────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display text-foreground">Pulse Surveys</h1>
            <p className="text-muted-foreground text-sm mt-1">Quarterly monitoring with 10–15 abbreviated items</p>
          </div>
          <div className="flex items-center gap-2">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" />New Pulse Survey</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Pulse Survey</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Cadence</Label>
                  <Select value={form.cadence} onValueChange={(v) => setForm((f) => ({ ...f, cadence: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="biannual">Bi-annual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="p-3 bg-muted rounded-lg text-sm text-muted-foreground">
                  <p className="font-medium text-foreground mb-1">Pulse Survey Items</p>
                  <p>12 abbreviated items drawn from the full HOCS instrument, targeting leading indicators across all 5 dimensions. Takes approximately 5 minutes to complete.</p>
                </div>
                <Button
                  className="w-full"
                  onClick={() => createMutation.mutate({ orgId: orgIdNum, cadence: form.cadence as any })}
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending ? "Creating..." : "Create & Activate Pulse Survey"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          </div>
        </div>

        {/* ── Recurring Schedule Status Card ─────────────────────────────────── */}
        <Card className={`border ${scheduleActive ? "border-emerald-200 bg-emerald-50/50" : "border-slate-200"}`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${scheduleActive ? "bg-emerald-100" : "bg-slate-100"}`}>
                  <CalendarClock className={`h-5 w-5 ${scheduleActive ? "text-emerald-600" : "text-slate-400"}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-800">Recurring Schedule</p>
                    <Badge
                      variant="outline"
                      className={scheduleActive
                        ? "bg-emerald-100 text-emerald-700 border-emerald-200 text-xs"
                        : "bg-slate-100 text-slate-500 border-slate-200 text-xs"}
                    >
                      {scheduleActive ? "Active" : "Not configured"}
                    </Badge>
                  </div>
                  {scheduleActive && schedule ? (
                    <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {CADENCE_LABELS[schedule.cadence] ?? schedule.cadence} cadence
                      </span>
                      {schedule.nextRunAt && (
                        <span className="flex items-center gap-1">
                          <BellRing className="h-3 w-3" />
                          Next reminder: {new Date(schedule.nextRunAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                        </span>
                      )}
                      {Array.isArray(schedule.recipientEmails) && schedule.recipientEmails.length > 0 && (
                        <span className="flex items-center gap-1">
                          {schedule.recipientEmails.length} recipient{schedule.recipientEmails.length !== 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 mt-0.5">
                      Set up automatic pulse reminders to keep your governance monitoring on track.
                    </p>
                  )}
                  {/* Inline next-run date override */}
                  {scheduleActive && showDatePicker && (
                    <div className="flex items-center gap-2 mt-2">
                      <Input
                        type="date"
                        className="h-7 text-xs w-40"
                        value={nextRunDateInput}
                        min={new Date().toISOString().split("T")[0]}
                        onChange={(e) => setNextRunDateInput(e.target.value)}
                      />
                      <Button
                        size="sm"
                        className="h-7 text-xs px-3"
                        disabled={!nextRunDateInput || setNextRunDateMutation.isPending}
                        onClick={() => {
                          if (!nextRunDateInput) return;
                          setNextRunDateMutation.mutate({ orgId: orgIdNum, nextRunAt: new Date(nextRunDateInput).getTime() });
                        }}
                      >
                        {setNextRunDateMutation.isPending ? "Saving..." : "Set date"}
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 text-xs px-2" onClick={() => setShowDatePicker(false)}>Cancel</Button>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {scheduleActive && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowDatePicker((v) => !v)}
                    className="border-slate-200 text-slate-600 hover:bg-slate-50"
                  >
                    <CalendarClock className="h-4 w-4 mr-1.5" />
                    Change date
                  </Button>
                )}
                {schedule && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={toggleScheduleMutation.isPending}
                    onClick={() => toggleScheduleMutation.mutate({ orgId: orgIdNum, enabled: !scheduleActive })}
                    className={scheduleActive
                      ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                      : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"}
                  >
                    <ToggleLeft className="h-4 w-4 mr-1.5" />
                    {toggleScheduleMutation.isPending ? "Updating..." : (scheduleActive ? "Pause" : "Resume")}
                  </Button>
                )}
                <PulseScheduleModal orgId={orgIdNum} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ── Overall Trend Chart ───────────────────────────────────────────────────── */}
        {trendData.length >= 2 && (
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-teal-600" />
                  Overall Readiness Score Trend
                </CardTitle>
                {hasBenchmark && (
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Info className="w-3 h-3" />
                    Benchmark: {org?.industry} · {org?.sizeBand} (n={overallBenchmark?.sampleSize?.toLocaleString()})
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={trendData} margin={{ top: 8, right: 20, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 250]} tick={{ fontSize: 11 }} />
                  <Tooltip content={<TrendTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: "11px" }}
                    formatter={(value: string) => {
                      if (value === "score") return <span style={{ color: "#6366f1", fontWeight: 600 }}>Your Score</span>;
                      if (value === "peerMedian") return <span style={{ color: "#E8734A", fontWeight: 600 }}>Peer Median (p50)</span>;
                      return value;
                    }}
                  />
                  {hasBenchmark && peerP25 !== null && peerP75 !== null && (
                    <ReferenceArea y1={peerP25} y2={peerP75} fill="#E8734A" fillOpacity={0.06} strokeOpacity={0} />
                  )}
                  {hasBenchmark && peerMedian !== null && (
                    <ReferenceLine
                      y={peerMedian}
                      stroke="#E8734A"
                      strokeDasharray="5 3"
                      strokeWidth={1.5}
                      label={{ value: `Median ${peerMedian}`, position: "insideTopRight", fontSize: 9, fill: "#E8734A", fontWeight: 600 }}
                    />
                  )}
                  <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2.5}
                    dot={{ r: 5, fill: "#6366f1", strokeWidth: 2, stroke: "#fff" }} activeDot={{ r: 7 }} name="score" />
                  {hasBenchmark && (
                    <Line type="monotone" dataKey="peerMedian" stroke="#E8734A" strokeDasharray="5 3"
                      strokeWidth={1.5} dot={false} name="peerMedian" />
                  )}
                </LineChart>
              </ResponsiveContainer>
              {!hasBenchmark && (
                <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1">
                  <Info className="w-3 h-3 shrink-0" />
                  Complete your organisation profile (industry &amp; size) to enable the peer benchmark overlay.
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* ── Dimension Breakdown ─────────────────────────────────────────────── */}
        {latestWithDims && (
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-indigo-500" />
                  Dimension Breakdown — {latestWithDims.title}
                </CardTitle>
                {hasBenchmark && (
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Info className="w-3 h-3" />
                    Orange bars = peer median (p50)
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={dimBarData} margin={{ top: 4, right: 8, left: 0, bottom: 4 }} barGap={2}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                  <XAxis dataKey="shortLabel" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 50]} tick={{ fontSize: 11 }} />
                  <Tooltip content={<DimBarTooltip />} />
                  <Bar dataKey="score" name="Your Score" radius={[3, 3, 0, 0]}>
                    {dimBarData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                  {hasBenchmark && (
                    <Bar dataKey="median" name="Peer Median" fill="#E8734A" fillOpacity={0.35} radius={[3, 3, 0, 0]} />
                  )}
                </BarChart>
              </ResponsiveContainer>

              {/* Dimension legend */}
              <div className="grid grid-cols-5 gap-1 mt-3">
                {DIMENSIONS.map((dim) => {
                  const score = latestWithDims?.result?.[dim.key];
                  const slug = Object.entries(DIM_SLUG_MAP).find(([, v]) => v === dim.key)?.[0];
                  const bm = slug ? benchmarks.find((b: any) => b.dimension === slug) : null;
                  const median = bm?.p50 ?? null;
                  const delta = score != null && median != null ? score - median : null;
                  return (
                    <div key={dim.key} className="text-center">
                      <div className="text-[10px] font-medium text-muted-foreground leading-tight">{dim.label}</div>
                      <div className="text-sm font-bold mt-0.5" style={{ color: dim.color }}>
                        {score != null ? score.toFixed(1) : "—"}
                      </div>
                      {delta != null && (
                        <div className={`text-[9px] font-medium ${delta >= 0 ? "text-green-600" : "text-red-500"}`}>
                          {delta >= 0 ? "+" : ""}{delta.toFixed(1)} vs median
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* ── Per-dimension trend table (if multiple pulses with results) ──────── */}
        {dimTrendPulses.length >= 2 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-teal-600" />
                Dimension Trends Across Pulses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-1.5 pr-3 font-medium text-muted-foreground">Dimension</th>
                      {dimTrendPulses.map((p: any) => (
                        <th key={p.id} className="text-right py-1.5 px-2 font-medium text-muted-foreground whitespace-nowrap">{p.title}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {DIMENSIONS.map((dim) => (
                      <tr key={dim.key} className="border-b border-border/50">
                        <td className="py-1.5 pr-3 font-medium" style={{ color: dim.color }}>{dim.label}</td>
                        {dimTrendPulses.map((p: any, idx: number) => {
                          const score = p.result?.[dim.key];
                          const prevScore = idx > 0 ? dimTrendPulses[idx - 1]?.result?.[dim.key] : null;
                          const delta = score != null && prevScore != null ? score - prevScore : null;
                          return (
                            <td key={p.id} className="text-right py-1.5 px-2">
                              {score != null ? (
                                <span className="font-semibold text-foreground">{score.toFixed(1)}</span>
                              ) : (
                                <span className="text-muted-foreground">—</span>
                              )}
                              {delta != null && (
                                <span className={`ml-1 text-[9px] ${delta >= 0 ? "text-green-600" : "text-red-500"}`}>
                                  {delta >= 0 ? "▲" : "▼"}{Math.abs(delta).toFixed(1)}
                                </span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ── Empty state ─────────────────────────────────────────────────────── */}
        {pulses.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <Zap className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
              <p className="font-medium text-foreground mb-1">No pulse surveys yet</p>
              <p className="text-sm text-muted-foreground">Create a pulse survey to track AI mindset trends over time.</p>
            </CardContent>
          </Card>
        )}

        {/* ── Pulse cards ─────────────────────────────────────────────────────── */}
        <div className="space-y-3">
          {pulses.map((pulse: any) => {
            const trend = pulse.result && pulse.prevResult
              ? pulse.result.overallScore - pulse.prevResult.overallScore
              : null;
            const gap = pulse.result && peerMedian !== null
              ? pulse.result.overallScore - peerMedian
              : null;

            return (
              <Card key={pulse.id} className="hover:shadow-sm transition-all">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-foreground">{pulse.title}</h3>
                        <Badge variant="outline" className="text-xs">{pulse.status}</Badge>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{pulse.responseCount ?? 0} responses</span>
                        <span>Created {new Date(pulse.createdAt).toLocaleDateString()}</span>
                        {pulse.cadence && <span className="capitalize">{pulse.cadence}</span>}
                      </div>
                      {pulse.result && (
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <span className="text-sm font-semibold text-foreground">{pulse.result.overallScore} / 250</span>
                          {trend !== null && (
                            <span className={`flex items-center gap-0.5 text-xs font-medium ${trend > 0 ? "text-green-600" : trend < 0 ? "text-red-500" : "text-gray-500"}`}>
                              {trend > 0 ? <TrendingUp className="w-3 h-3" /> : trend < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                              {trend > 0 ? "+" : ""}{trend} vs prev
                            </span>
                          )}
                          {trend !== null && Math.abs(trend) >= 10 && trend < 0 && (
                            <Badge className="bg-red-100 text-red-700 text-xs">Regression Alert</Badge>
                          )}
                          {gap !== null && hasBenchmark && (
                            <span
                              className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
                              style={{
                                background: gap >= 0 ? "rgba(26,122,109,0.1)" : "rgba(232,115,74,0.1)",
                                color: gap >= 0 ? "#1A7A6D" : "#E8734A",
                              }}
                            >
                              {gap >= 0 ? "+" : ""}{gap.toFixed(0)} vs peer median
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      {pulse.status === "active" && (
                        <Button variant="outline" size="sm" onClick={() => copyLink(pulse.id)}>
                          {copiedId === pulse.id ? <CheckCircle2 className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                        </Button>
                      )}
                      {pulse.responseCount >= 5 && pulse.assessmentId && (
                        <Button size="sm" onClick={() => navigate(`/dashboard/${orgId}/assessments/${pulse.assessmentId}/results`)}>
                          <BarChart3 className="w-4 h-4 mr-1" />
                          Results
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
