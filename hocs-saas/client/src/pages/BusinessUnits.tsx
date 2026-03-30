import { useState } from "react";
import { useParams } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { Plus, Trash2, Lock, AlertCircle, Building2, Globe, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { toast } from "sonner";

const TIER_REQUIRED = ["enterprise", "enterprise_plus"];

const DIMENSION_LABELS: Record<string, string> = {
  psychological_safety: "Psych. Safety",
  growth_orientation: "Growth",
  adaptive_flexibility: "Adaptability",
  conscious_ownership: "Ownership",
  critical_engagement: "Critical Engagement",
};

interface UnitFormState {
  name: string;
  region: string;
  parentUnitId: string;
}

const DEFAULT_FORM: UnitFormState = { name: "", region: "", parentUnitId: "" };

export default function BusinessUnits() {
  const { orgId } = useParams<{ orgId: string }>();
  const numOrgId = parseInt(orgId ?? "0");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<UnitFormState>(DEFAULT_FORM);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"units" | "consolidated">("units");

  const { data: org } = trpc.org.get.useQuery({ orgId: numOrgId });
  const isTierAllowed = org?.subscriptionTier && TIER_REQUIRED.includes(org.subscriptionTier);

  const { data: units } = trpc.businessUnits.list.useQuery(
    { orgId: numOrgId },
    { enabled: !!isTierAllowed }
  );

  const { data: groupReport } = trpc.businessUnits.groupReport.useQuery(
    { orgId: numOrgId },
    { enabled: !!isTierAllowed && activeTab === "consolidated" }
  );

  const utils = trpc.useUtils();

  const createMutation = trpc.businessUnits.create.useMutation({
    onSuccess: () => {
      toast.success("Business unit created.");
      utils.businessUnits.list.invalidate({ orgId: numOrgId });
      setDialogOpen(false);
      setForm(DEFAULT_FORM);
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.businessUnits.delete.useMutation({
    onSuccess: () => {
      toast.success("Business unit deleted.");
      utils.businessUnits.list.invalidate({ orgId: numOrgId });
      setDeleteConfirmId(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const handleSubmit = () => {
    if (!form.name.trim() || form.name.trim().length < 2) {
      toast.error("Unit name must be at least 2 characters.");
      return;
    }
    createMutation.mutate({
      orgId: numOrgId,
      name: form.name.trim(),
      region: form.region.trim() || undefined,
      parentUnitId: form.parentUnitId ? parseInt(form.parentUnitId) : undefined,
    });
  };

  const getDeltaIcon = (delta: number) => {
    if (delta > 2) return <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />;
    if (delta < -2) return <TrendingDown className="h-3.5 w-3.5 text-red-500" />;
    return <Minus className="h-3.5 w-3.5 text-muted-foreground" />;
  };

  return (
    <DashboardLayout orgId={numOrgId}>
      <div className="p-6 space-y-6 max-w-5xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Building2 className="h-6 w-6 text-teal-600" />
              Business Units & Regions
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Manage separate assessment instances per region or business unit with consolidated group-level reporting.
            </p>
          </div>
          {isTierAllowed && (
            <Button onClick={() => setDialogOpen(true)} className="gap-1.5 flex-shrink-0">
              <Plus className="h-4 w-4" />
              Add Unit
            </Button>
          )}
        </div>

        {/* Tier gate */}
        {!isTierAllowed && (
          <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800">
            <CardContent className="flex items-start gap-3 pt-5">
              <Lock className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Enterprise Feature</p>
                <p className="text-sm text-amber-700 dark:text-amber-400 mt-0.5">
                  Multi-region and business unit support is available on the Enterprise and Enterprise+ tiers. Your current plan is{" "}
                  <strong>{org?.subscriptionTier ?? "Starter"}</strong>. Contact{" "}
                  <a href="mailto:info@theraicenter.org" className="underline">info@theraicenter.org</a> to upgrade.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {isTierAllowed && (
          <>
            {/* Tab switcher */}
            <div className="flex gap-2 border-b">
              <button
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === "units" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                onClick={() => setActiveTab("units")}
              >
                Units
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === "consolidated" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                onClick={() => setActiveTab("consolidated")}
              >
                Consolidated Report
              </button>
            </div>

            {/* Units tab */}
            {activeTab === "units" && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Business Units
                    {units && <Badge variant="secondary" className="ml-2">{units.length}</Badge>}
                  </CardTitle>
                  <CardDescription>
                    Each unit can run independent assessments. Assign respondents to units when creating assessments to enable per-unit scoring and consolidated reporting.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {!units || units.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground">
                      <Building2 className="h-8 w-8 mx-auto mb-3 opacity-30" />
                      <p className="text-sm">No business units defined yet. Click "Add Unit" to create your first one.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {units.map((u: any) => (
                        <div
                          key={u.id}
                          className="flex items-center gap-3 p-3 rounded-lg border bg-background hover:bg-muted/20 transition-colors"
                        >
                          <Building2 className="h-4 w-4 text-teal-600 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{u.name}</p>
                            {u.region && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                <Globe className="h-3 w-3" />
                                {u.region}
                              </p>
                            )}
                            {u.parentUnitId && (
                              <p className="text-xs text-muted-foreground mt-0.5">
                                Sub-unit of #{u.parentUnitId}
                              </p>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive flex-shrink-0"
                            onClick={() => setDeleteConfirmId(u.id)}
                            title="Delete unit"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Consolidated Report tab */}
            {activeTab === "consolidated" && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Consolidated Group Report</CardTitle>
                  <CardDescription>
                    Aggregated HOCS dimension scores across all completed assessments in this organisation.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {!groupReport ? (
                    <div className="text-center py-10 text-muted-foreground">
                      <AlertCircle className="h-6 w-6 mx-auto mb-2 opacity-30" />
                      <p className="text-sm">Loading consolidated data…</p>
                    </div>
                  ) : !groupReport.aggregated ? (
                    <div className="text-center py-10 text-muted-foreground">
                      <AlertCircle className="h-6 w-6 mx-auto mb-2 opacity-30" />
                      <p className="text-sm">No completed assessments found. Close at least one assessment to see consolidated data.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Group averages */}
                      <div className="bg-muted/40 rounded-lg p-4">
                        <h3 className="text-sm font-semibold mb-3">Group Average Scores ({groupReport.aggregated.assessmentCount} assessments)</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          <div className="text-center p-2 bg-background rounded border">
                            <p className="text-lg font-bold text-teal-600">{groupReport.aggregated.averageOverallScore.toFixed(1)}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">Overall Score</p>
                          </div>
                          {([
                            ["avgPsychologicalSafety", "Psych. Safety"],
                            ["avgGrowthOrientation", "Growth"],
                            ["avgAdaptiveFlexibility", "Adaptability"],
                            ["avgConsciousOwnership", "Ownership"],
                            ["avgCriticalEngagement", "Critical Engagement"],
                          ] as [string, string][]).map(([key, label]) => {
                            const score = (groupReport.aggregated as any)[key];
                            return (
                              <div key={key} className="text-center p-2 bg-background rounded border">
                                <p className="text-lg font-bold text-teal-600">{score != null ? score.toFixed(1) : "—"}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
                              </div>
                            );
                          })}
                        </div>
                        <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
                          <span>Min: <strong>{groupReport.aggregated.minScore.toFixed(1)}</strong></span>
                          <span>Max: <strong>{groupReport.aggregated.maxScore.toFixed(1)}</strong></span>
                        </div>
                      </div>

                      {/* Business units list */}
                      {groupReport.units.length > 0 && (
                        <div>
                          <h3 className="text-sm font-semibold mb-2">Business Units ({groupReport.units.length})</h3>
                          <div className="space-y-1">
                            {groupReport.units.map((u: any) => (
                              <div key={u.id} className="flex items-center gap-2 p-2 rounded border text-sm">
                                <Building2 className="h-3.5 w-3.5 text-teal-600" />
                                <span className="font-medium">{u.name}</span>
                                {u.region && <span className="text-muted-foreground">· {u.region}</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <p className="text-xs text-muted-foreground">
                        Scores are aggregated across all closed assessments in this organisation. Per-unit breakdown requires assessments to be assigned to individual business units.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </>
        )}

        {/* Create Dialog */}
        <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setForm(DEFAULT_FORM); }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Business Unit</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="unitName">Unit Name <span className="text-destructive">*</span></Label>
                <Input
                  id="unitName"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. EMEA Operations, UK Finance, Asia-Pacific"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="region">Region / Location</Label>
                <Input
                  id="region"
                  value={form.region}
                  onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}
                  placeholder="e.g. United Kingdom, Netherlands, Global"
                />
              </div>
              {units && units.length > 0 && (
                <div className="space-y-1.5">
                  <Label>Parent Unit (optional)</Label>
                  <Select
                    value={form.parentUnitId}
                    onValueChange={(v) => setForm((f) => ({ ...f, parentUnitId: v === "none" ? "" : v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="None — top-level unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None — top-level unit</SelectItem>
                      {units.map((u: any) => (
                        <SelectItem key={u.id} value={u.id.toString()}>{u.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={createMutation.isPending}>
                Create Unit
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirm Dialog */}
        <Dialog open={deleteConfirmId !== null} onOpenChange={(o) => { if (!o) setDeleteConfirmId(null); }}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Delete Business Unit?</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              This will permanently delete the unit. Assessments linked to this unit will remain but will no longer be associated with it.
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>Cancel</Button>
              <Button
                variant="destructive"
                onClick={() => deleteConfirmId !== null && deleteMutation.mutate({ unitId: deleteConfirmId, orgId: numOrgId })}
                disabled={deleteMutation.isPending}
              >
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
