import { useState } from "react";
import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart3, Calendar, Clock, Download, FileText, GripVertical,
  LayoutDashboard, Loader2, Mail, Plus, Shield, Trash2, TrendingUp, Users
} from "lucide-react";
import { toast } from "sonner";

// ─── Report module definitions ─────────────────────────────────────────────────
const REPORT_MODULES = [
  { id: "executive_summary", label: "Executive Summary", icon: TrendingUp, description: "Score overview, maturity level, and top-line findings." },
  { id: "dimension_scores", label: "Dimension Score Breakdown", icon: BarChart3, description: "All five HOCS dimensions with attitude/behaviour split." },
  { id: "risk_patterns", label: "Risk Pattern Analysis", icon: Shield, description: "Detected risk patterns with severity and recommended actions." },
  { id: "segment_analysis", label: "Segment Analysis", icon: Users, description: "Scores by role, function, and business unit." },
  { id: "benchmark_comparison", label: "Benchmark Comparison", icon: LayoutDashboard, description: "Your scores vs. sector and global benchmarks." },
  { id: "action_plan", label: "Action Plan", icon: FileText, description: "Prioritised interventions with owners and timelines." },
  { id: "eu_ai_act", label: "EU AI Act Compliance", icon: Shield, description: "Article 4, 9, 14, 26 readiness mapping." },
  { id: "trend_analysis", label: "Trend Analysis", icon: TrendingUp, description: "Score trajectory across multiple assessment cycles." },
];

const CADENCE_LABELS: Record<string, string> = {
  weekly: "Weekly",
  monthly: "Monthly",
  quarterly: "Quarterly",
  biannual: "Every 6 months",
};

// ─── Custom Report Builder ─────────────────────────────────────────────────────
function CustomReportBuilder({ orgId }: { orgId: number }) {
  const [selected, setSelected] = useState<string[]>(["executive_summary", "dimension_scores", "risk_patterns"]);
  const [title, setTitle] = useState("Custom Governance Report");
  const [generating, setGenerating] = useState(false);

  const generateMutation = trpc.report.generate.useMutation({
    onSuccess: (result) => {
      setGenerating(false);
      if (result.url) {
        window.open(result.url, "_blank");
        toast.success("Custom report generated");
      }
    },
    onError: (err: any) => {
      setGenerating(false);
      toast.error("Generation failed: " + err.message);
    },
  });

  const assessmentsQuery = trpc.assessment.list.useQuery({ orgId }, { enabled: !!orgId });
  const assessments = (assessmentsQuery.data ?? []).filter((a) => a.status === "closed" || a.responseCount >= 5);
  const [selectedAssessment, setSelectedAssessment] = useState<string>("");

  function toggleModule(id: string) {
    setSelected((prev) => prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]);
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Report Title</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Q1 2025 Board Report" />
        </div>
        <div className="space-y-2">
          <Label>Assessment</Label>
          <Select value={selectedAssessment} onValueChange={setSelectedAssessment}>
            <SelectTrigger><SelectValue placeholder="Select assessment…" /></SelectTrigger>
            <SelectContent>
              {assessments.map((a) => (
                <SelectItem key={a.id} value={String(a.id)}>{a.title} ({a.responseCount} responses)</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label className="mb-2 block">Select Report Modules</Label>
        <p className="text-xs text-muted-foreground mb-3">Choose the sections to include in your custom report. Drag to reorder (visual indicator only).</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {REPORT_MODULES.map((mod) => {
            const Icon = mod.icon;
            const isSelected = selected.includes(mod.id);
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => toggleModule(mod.id)}
                className={`flex items-start gap-3 p-3 rounded-lg border text-left transition-all ${
                  isSelected
                    ? "border-teal-500 bg-teal-50 ring-1 ring-teal-400"
                    : "border-border bg-background hover:bg-muted"
                }`}
              >
                <GripVertical className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div className={`p-1.5 rounded-md shrink-0 ${isSelected ? "bg-teal-100" : "bg-muted"}`}>
                  <Icon className={`h-3.5 w-3.5 ${isSelected ? "text-teal-700" : "text-muted-foreground"}`} />
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-medium ${isSelected ? "text-teal-800" : "text-foreground"}`}>{mod.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{mod.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t">
        <p className="text-sm text-muted-foreground">{selected.length} module{selected.length !== 1 ? "s" : ""} selected</p>
        <Button
          onClick={() => {
            if (!selectedAssessment) { toast.error("Please select an assessment first"); return; }
            setGenerating(true);
            generateMutation.mutate({ assessmentId: parseInt(selectedAssessment), reportType: "full_analysis" });
          }}
          disabled={generating || selected.length === 0 || !selectedAssessment}
          className="gap-2 bg-teal-700 hover:bg-teal-800 text-white"
        >
          {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          {generating ? "Generating…" : "Generate Custom Report"}
        </Button>
      </div>
    </div>
  );
}

// ─── Scheduled Delivery ────────────────────────────────────────────────────────
function ScheduledDelivery({ orgId }: { orgId: number }) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [reportType, setReportType] = useState("board_quarterly");
  const [cadence, setCadence] = useState<"weekly" | "monthly" | "quarterly" | "biannual">("quarterly");
  const [recipientInput, setRecipientInput] = useState("");
  const [recipients, setRecipients] = useState<string[]>([]);

  const { data: schedules = [], refetch } = trpc.scheduledReports.list.useQuery({ orgId }, { enabled: !!orgId });

  const createMutation = trpc.scheduledReports.create.useMutation({
    onSuccess: () => { toast.success("Schedule created"); refetch(); setShowForm(false); resetForm(); },
    onError: (err: any) => toast.error(err.message),
  });
  const toggleMutation = trpc.scheduledReports.toggle.useMutation({ onSuccess: () => refetch() });
  const deleteMutation = trpc.scheduledReports.delete.useMutation({
    onSuccess: () => { toast.success("Schedule deleted"); refetch(); },
  });

  function resetForm() { setTitle(""); setReportType("board_quarterly"); setCadence("quarterly"); setRecipients([]); setRecipientInput(""); }

  function addRecipient() {
    const email = recipientInput.trim();
    if (!email.includes("@")) { toast.error("Enter a valid email address"); return; }
    if (recipients.includes(email)) { toast.error("Already added"); return; }
    setRecipients((prev) => [...prev, email]);
    setRecipientInput("");
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Automate report generation and email delivery on a configurable schedule.</p>
        <Button size="sm" onClick={() => setShowForm((v) => !v)} className="gap-2 bg-teal-700 hover:bg-teal-800 text-white">
          <Plus className="h-4 w-4" /> New Schedule
        </Button>
      </div>

      {showForm && (
        <Card className="border-teal-200 bg-teal-50/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">New Scheduled Report</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Schedule Name</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Quarterly Board Pack" className="h-8 text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Report Type</Label>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="board_quarterly">Board Quarterly Report</SelectItem>
                    <SelectItem value="evidence_pack">EU AI Act Evidence Pack</SelectItem>
                    <SelectItem value="executive_summary">Executive Summary</SelectItem>
                    <SelectItem value="full_analysis">Full Analysis Report</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Cadence</Label>
                <Select value={cadence} onValueChange={(v) => setCadence(v as any)}>
                  <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="biannual">Every 6 months</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Add Recipients</Label>
                <div className="flex gap-2">
                  <Input
                    value={recipientInput}
                    onChange={(e) => setRecipientInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addRecipient()}
                    placeholder="email@example.com"
                    className="h-8 text-sm"
                  />
                  <Button size="sm" variant="outline" onClick={addRecipient} className="h-8 px-2">
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
            {recipients.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {recipients.map((r) => (
                  <Badge key={r} variant="secondary" className="gap-1 text-xs">
                    <Mail className="h-3 w-3" /> {r}
                    <button onClick={() => setRecipients((prev) => prev.filter((x) => x !== r))} className="ml-1 text-muted-foreground hover:text-destructive">×</button>
                  </Badge>
                ))}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => { setShowForm(false); resetForm(); }}>Cancel</Button>
              <Button
                size="sm"
                onClick={() => createMutation.mutate({ orgId, reportType, title: title || "Scheduled Report", cadence, recipients })}
                disabled={createMutation.isPending || recipients.length === 0}
                className="bg-teal-700 hover:bg-teal-800 text-white"
              >
                {createMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Create Schedule"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {schedules.length === 0 && !showForm ? (
        <div className="text-center py-10 text-muted-foreground border-2 border-dashed rounded-xl">
          <Calendar className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm font-medium">No scheduled reports yet</p>
          <p className="text-xs mt-1">Create a schedule to automate report delivery to stakeholders.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {schedules.map((s: any) => (
            <div key={s.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border bg-background">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`p-1.5 rounded-md ${s.isActive ? "bg-teal-100" : "bg-muted"}`}>
                  <Clock className={`h-4 w-4 ${s.isActive ? "text-teal-700" : "text-muted-foreground"}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{s.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {CADENCE_LABELS[s.cadence] ?? s.cadence} · {(s.recipients as string[]).length} recipient{(s.recipients as string[]).length !== 1 ? "s" : ""}
                    {s.nextRunAt && ` · Next: ${new Date(s.nextRunAt).toLocaleDateString("en-GB")}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant={s.isActive ? "default" : "secondary"} className={`text-xs ${s.isActive ? "bg-teal-100 text-teal-800 border-teal-300" : ""}`}>
                  {s.isActive ? "Active" : "Paused"}
                </Badge>
                <Button
                  size="sm" variant="ghost"
                  onClick={() => toggleMutation.mutate({ orgId, id: s.id, isActive: !s.isActive })}
                  className="h-7 px-2 text-xs"
                >
                  {s.isActive ? "Pause" : "Resume"}
                </Button>
                <Button
                  size="sm" variant="ghost"
                  onClick={() => deleteMutation.mutate({ orgId, id: s.id })}
                  className="h-7 px-2 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────────
export default function AdvancedReporting() {
  const { orgId } = useParams<{ orgId: string }>();
  const orgIdNum = parseInt(orgId ?? "0");
  const { data: org } = trpc.org.get.useQuery({ orgId: orgIdNum }, { enabled: !!orgIdNum });

  const isTierAllowed = org?.subscriptionTier === "enterprise" || org?.subscriptionTier === "enterprise_plus";

  return (
    <DashboardLayout orgId={orgIdNum}>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">Advanced Reporting</h1>
            <p className="text-muted-foreground text-sm mt-1">Board-ready reports, EU AI Act evidence packs, custom report builder, and automated delivery.</p>
          </div>
          <Badge variant="outline" className="border-purple-300 text-purple-700 shrink-0">Enterprise</Badge>
        </div>

        {!isTierAllowed ? (
          <Card className="border-purple-200 bg-purple-50/40">
            <CardContent className="pt-6 pb-6 text-center space-y-3">
              <Shield className="h-8 w-8 mx-auto text-purple-500" />
              <p className="font-semibold text-foreground">Enterprise Feature</p>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Advanced Reporting is available on Enterprise and Enterprise+ plans. Upgrade to access the custom report builder, scheduled delivery, and board-ready quarterly packs.
              </p>
              <Button variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-50">
                Contact info@theraicenter.org to upgrade
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="custom_builder">
            <TabsList className="mb-4">
              <TabsTrigger value="custom_builder" className="gap-2">
                <LayoutDashboard className="h-3.5 w-3.5" /> Custom Builder
              </TabsTrigger>
              <TabsTrigger value="scheduled" className="gap-2">
                <Calendar className="h-3.5 w-3.5" /> Scheduled Delivery
              </TabsTrigger>
              <TabsTrigger value="board_quarterly" className="gap-2">
                <FileText className="h-3.5 w-3.5" /> Board Quarterly
              </TabsTrigger>
            </TabsList>

            <TabsContent value="custom_builder">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <LayoutDashboard className="h-4 w-4 text-teal-600" /> Custom Report Builder
                  </CardTitle>
                  <CardDescription>Select and arrange report modules to compose a bespoke governance report for any audience.</CardDescription>
                </CardHeader>
                <CardContent>
                  <CustomReportBuilder orgId={orgIdNum} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="scheduled">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-teal-600" /> Scheduled Report Delivery
                  </CardTitle>
                  <CardDescription>Configure automated report generation and email delivery on a recurring schedule.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScheduledDelivery orgId={orgIdNum} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="board_quarterly">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <FileText className="h-4 w-4 text-teal-600" /> Board-Ready Quarterly Report
                  </CardTitle>
                  <CardDescription>
                    Automated report formatted for governance committee, audit committee, or board presentation. Includes executive summary, dimension scores, risk patterns, and EU AI Act compliance mapping.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { label: "Executive Summary", desc: "Score overview, maturity level, and strategic recommendations." },
                      { label: "Dimension Analysis", desc: "Five HOCS dimensions with attitude/behaviour breakdown." },
                      { label: "Risk Register", desc: "Detected risk patterns mapped to governance obligations." },
                      { label: "EU AI Act Mapping", desc: "Articles 4, 9, 14, 26 readiness with evidence references." },
                      { label: "Benchmark Comparison", desc: "Sector and global percentile positioning." },
                      { label: "Action Plan Summary", desc: "Prioritised interventions with owners and timelines." },
                    ].map(({ label, desc }) => (
                      <div key={label} className="flex items-start gap-2 p-3 rounded-lg border bg-muted/30">
                        <div className="h-1.5 w-1.5 rounded-full bg-teal-600 mt-2 shrink-0" />
                        <div>
                          <p className="text-sm font-medium">{label}</p>
                          <p className="text-xs text-muted-foreground">{desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 flex gap-3">
                    <Button className="gap-2 bg-teal-700 hover:bg-teal-800 text-white" onClick={() => window.open(`/dashboard/${orgIdNum}/reports`, "_self")}>
                      <Download className="h-4 w-4" /> Generate Board Report
                    </Button>
                    <Button variant="outline" className="gap-2" onClick={() => window.open(`/dashboard/${orgIdNum}/reports`, "_self")}>
                      <FileText className="h-4 w-4" /> View All Reports
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </DashboardLayout>
  );
}
