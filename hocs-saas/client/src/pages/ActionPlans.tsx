import { useState } from "react";
import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Circle, Clock, Plus, Target, AlertCircle } from "lucide-react";
import { toast } from "sonner";

// ── Taxonomy ──────────────────────────────────────────────────────────────────
const TAXONOMY_CATEGORIES = [
  {
    key: "structural_mediators",
    label: "Structural Mediators",
    color: "#1A7A6D",       // teal
    bgColor: "rgba(26,122,109,0.08)",
    dimensions: ["psychological_safety", "critical_engagement", "conscious_ownership"],
  },
  {
    key: "developmental_enablers",
    label: "Developmental Enablers",
    color: "#E8734A",       // coral
    bgColor: "rgba(232,115,74,0.08)",
    dimensions: ["growth_orientation", "adaptive_flexibility"],
  },
] as const;

const DIMENSION_LABELS: Record<string, string> = {
  psychological_safety: "Psychological Safety",
  growth_orientation: "Growth Orientation",
  adaptive_flexibility: "Adaptive Flexibility",
  conscious_ownership: "Conscious Ownership",
  critical_engagement: "Critical Engagement",
};

// Map each dimension back to its category for fast lookup
const DIMENSION_TO_CATEGORY: Record<string, typeof TAXONOMY_CATEGORIES[number]> = {};
for (const cat of TAXONOMY_CATEGORIES) {
  for (const dim of cat.dimensions) {
    DIMENSION_TO_CATEGORY[dim] = cat;
  }
}

// ── Status / Priority helpers ─────────────────────────────────────────────────
const STATUS_ICONS: Record<string, React.ReactNode> = {
  not_started: <Circle className="w-4 h-4 text-gray-400" />,
  in_progress: <Clock className="w-4 h-4 text-blue-500" />,
  completed: <CheckCircle2 className="w-4 h-4 text-green-500" />,
  cancelled: <AlertCircle className="w-4 h-4 text-red-400" />,
};

const PRIORITY_COLORS: Record<string, string> = {
  critical: "bg-red-100 text-red-700",
  high: "bg-orange-100 text-orange-700",
  medium: "bg-yellow-100 text-yellow-700",
  low: "bg-gray-100 text-gray-600",
};

// ── Component ─────────────────────────────────────────────────────────────────
export default function ActionPlans() {
  const { orgId } = useParams<{ orgId: string }>();
  const orgIdNum = parseInt(orgId ?? "0");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    dimension: "psychological_safety",
    priority: "high",
    dueDate: "",
    owner: "",
  });

  const plansQuery = trpc.actionPlan.list.useQuery({ orgId: orgIdNum }, { enabled: !!orgIdNum });
  const plans = plansQuery.data ?? [];

  const createMutation = trpc.actionPlan.create.useMutation({
    onSuccess: () => {
      toast.success("Action plan created");
      setOpen(false);
      setForm({ title: "", description: "", dimension: "psychological_safety", priority: "high", dueDate: "", owner: "" });
      plansQuery.refetch();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const updateMutation = trpc.actionPlan.update.useMutation({
    onSuccess: () => { toast.success("Updated"); plansQuery.refetch(); },
    onError: (err: any) => toast.error(err.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      orgId: orgIdNum,
      title: form.title,
      description: form.description || undefined,
      dimension: form.dimension as any,
      priority: form.priority as any,
      dueDate: form.dueDate || undefined,
      owner: form.owner || undefined,
    });
  };

  // Group plans: category → dimension → plans[]
  const byCategory: Record<string, Record<string, typeof plans>> = {};
  for (const plan of plans) {
    const dim = plan.dimension ?? "other";
    const catKey = DIMENSION_TO_CATEGORY[dim]?.key ?? "other";
    if (!byCategory[catKey]) byCategory[catKey] = {};
    if (!byCategory[catKey][dim]) byCategory[catKey][dim] = [];
    byCategory[catKey][dim].push(plan);
  }

  const completedCount = plans.filter((p) => p.status === "completed").length;
  const inProgressCount = plans.filter((p) => p.status === "in_progress").length;

  return (
    <DashboardLayout orgId={orgIdNum}>
      <div className="space-y-6">
        {/* ── Header ── */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display text-foreground">Action Plans</h1>
            <p className="text-muted-foreground text-sm mt-1">Track interventions and improvement initiatives</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" />New Action</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Action Plan</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label>Title *</Label>
                  <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g., Psychological Safety Workshop Series" required />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={2} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Dimension</Label>
                    <Select value={form.dimension} onValueChange={(v) => setForm((f) => ({ ...f, dimension: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {/* Grouped by category in the dropdown too */}
                        {TAXONOMY_CATEGORIES.map((cat) => (
                          <div key={cat.key}>
                            <div className="px-2 py-1.5 text-xs font-semibold" style={{ color: cat.color }}>
                              {cat.label}
                            </div>
                            {cat.dimensions.map((dim) => (
                              <SelectItem key={dim} value={dim}>{DIMENSION_LABELS[dim]}</SelectItem>
                            ))}
                          </div>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select value={form.priority} onValueChange={(v) => setForm((f) => ({ ...f, priority: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="critical">Critical</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Owner</Label>
                    <Input value={form.owner} onChange={(e) => setForm((f) => ({ ...f, owner: e.target.value }))} placeholder="Name or team" />
                  </div>
                  <div className="space-y-2">
                    <Label>Due Date</Label>
                    <Input type="date" value={form.dueDate} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))} />
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Creating..." : "Create Action Plan"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* ── Summary ── */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Actions", value: plans.length, icon: <Target className="w-5 h-5" />, color: "text-primary" },
            { label: "In Progress", value: inProgressCount, icon: <Clock className="w-5 h-5" />, color: "text-blue-600" },
            { label: "Completed", value: completedCount, icon: <CheckCircle2 className="w-5 h-5" />, color: "text-green-600" },
          ].map(({ label, value, icon, color }) => (
            <Card key={label}>
              <CardContent className="pt-5 pb-5">
                <div className={`flex items-center gap-2 mb-1 ${color}`}>{icon}<span className="text-xs font-medium">{label}</span></div>
                <p className="text-2xl font-bold text-foreground">{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* ── Empty state ── */}
        {plans.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <Target className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
              <p className="font-medium text-foreground mb-1">No action plans yet</p>
              <p className="text-sm text-muted-foreground">Create action plans to track your AI mindset improvement initiatives.</p>
            </CardContent>
          </Card>
        )}

        {/* ── Plans grouped by taxonomy category ── */}
        {TAXONOMY_CATEGORIES.map((cat) => {
          const catPlans = byCategory[cat.key];
          if (!catPlans || Object.keys(catPlans).length === 0) return null;

          return (
            <div key={cat.key} className="space-y-4">
              {/* Category header */}
              <div className="flex items-center gap-3">
                <span
                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold"
                  style={{ background: cat.bgColor, color: cat.color }}
                >
                  {cat.label}
                </span>
                <div className="flex-1 h-px" style={{ background: cat.bgColor }} />
              </div>

              {/* Dimensions within this category */}
              {cat.dimensions.map((dim) => {
                const dimPlans = catPlans[dim];
                if (!dimPlans || dimPlans.length === 0) return null;

                return (
                  <div key={dim} className="space-y-2">
                    {/* Dimension sub-header */}
                    <h3
                      className="text-xs font-semibold uppercase tracking-wider pl-1"
                      style={{ color: cat.color }}
                    >
                      {DIMENSION_LABELS[dim]}
                    </h3>

                    {dimPlans.map((plan) => (
                      <Card key={plan.id} className="hover:shadow-sm transition-all">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3">
                              <div className="mt-0.5">{STATUS_ICONS[plan.status ?? "not_started"]}</div>
                              <div>
                                <p className="font-medium text-sm text-foreground">{plan.title}</p>
                                {plan.description && (
                                  <p className="text-xs text-muted-foreground mt-0.5">{plan.description}</p>
                                )}
                                <div className="flex items-center gap-2 mt-2 flex-wrap">
                                  {plan.priority && (
                                    <Badge className={`text-xs ${PRIORITY_COLORS[plan.priority] ?? ""}`}>
                                      {plan.priority}
                                    </Badge>
                                  )}
                                  {plan.owner && (
                                    <span className="text-xs text-muted-foreground">Owner: {plan.owner}</span>
                                  )}
                                  {plan.dueDate && (
                                    <span className="text-xs text-muted-foreground">
                                      Due: {new Date(plan.dueDate).toLocaleDateString()}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <Select
                              value={plan.status ?? "not_started"}
                              onValueChange={(v) =>
                                updateMutation.mutate({ id: plan.id, orgId: orgIdNum, status: v as any })
                              }
                            >
                              <SelectTrigger className="w-32 h-7 text-xs shrink-0">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="not_started">Not Started</SelectItem>
                                <SelectItem value="in_progress">In Progress</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
