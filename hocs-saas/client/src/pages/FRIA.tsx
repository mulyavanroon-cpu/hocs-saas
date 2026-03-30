import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation, useParams } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  ShieldCheck,
  Plus,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  Eye,
  Trash2,
  Users,
  Globe,
  Scale,
  Lock,
  Heart,
  MessageSquare,
  Building,
  Download,
  History,
  FileDown,
} from "lucide-react";

// ─── Constants ───────────────────────────────────────────────────────────────

const RISK_CATEGORIES = [
  { value: "biometric", label: "Biometric identification and categorisation" },
  { value: "critical_infrastructure", label: "Critical infrastructure management" },
  { value: "education", label: "Education and vocational training" },
  { value: "employment", label: "Employment, workers management and access to self-employment" },
  { value: "essential_services", label: "Access to essential private services and public services" },
  { value: "law_enforcement", label: "Law enforcement" },
  { value: "migration", label: "Migration, asylum and border control" },
  { value: "justice", label: "Administration of justice and democratic processes" },
  { value: "clinical_decision", label: "Clinical decision support (Healthcare)" },
  { value: "other_high_risk", label: "Other high-risk use case" },
];

const IMPACT_LEVELS = [
  { value: "none", label: "None" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "very_high", label: "Very High" },
];

const RESIDUAL_RISK_LEVELS = [
  { value: "acceptable", label: "Acceptable" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High — escalation required" },
];

const WIZARD_STEPS = [
  { id: 1, title: "System Overview", description: "Identify the AI system and deployment context" },
  { id: 2, title: "Affected Persons", description: "Define who is affected and the scale of impact" },
  { id: 3, title: "Rights Impact Assessment", description: "Assess impact on fundamental rights" },
  { id: 4, title: "Human Oversight", description: "Document oversight measures and HOCS linkage" },
  { id: 5, title: "Mitigation & Residual Risk", description: "Define mitigations and residual risk level" },
  { id: 6, title: "Review & Approval", description: "Assign reviewers and set next review date" },
];

// ─── Status helpers ───────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    draft: { label: "Draft", className: "bg-slate-100 text-slate-700 border-slate-200" },
    in_review: { label: "In Review", className: "bg-amber-100 text-amber-700 border-amber-200" },
    completed: { label: "Completed", className: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  };
  const s = map[status] ?? map.draft;
  return <Badge variant="outline" className={s.className}>{s.label}</Badge>;
}

function RiskBadge({ level }: { level: string }) {
  const map: Record<string, string> = {
    acceptable: "bg-emerald-100 text-emerald-700 border-emerald-200",
    low: "bg-teal-100 text-teal-700 border-teal-200",
    medium: "bg-amber-100 text-amber-700 border-amber-200",
    high: "bg-red-100 text-red-700 border-red-200",
  };
  return <Badge variant="outline" className={map[level] ?? "bg-slate-100 text-slate-700"}>{level}</Badge>;
}

// ─── FRIA Wizard ──────────────────────────────────────────────────────────────

function FRIAWizard({
  orgId,
  friaId,
  onClose,
}: {
  orgId: number;
  friaId: number | null;
  onClose: () => void;
}) {
  const [step, setStep] = useState(1);
  const utils = trpc.useUtils();

  const existingQuery = trpc.fria.get.useQuery(
    { id: friaId! },
    { enabled: friaId !== null }
  );

  const existing = existingQuery.data;

  // Auto-populate HOCS oversight score from latest assessment
  const hocsScoresQuery = trpc.fria.getLatestHocsScores.useQuery(
    { orgId },
    { enabled: friaId === null } // Only auto-populate for new FRIAs
  );

  // Fetch org members for reviewer/approver dropdowns
  const orgMembersQuery = trpc.fria.getOrgMembersList.useQuery({ orgId });
  const orgMembers = orgMembersQuery.data ?? [];

  // Auto-populate oversight score when HOCS scores load (new FRIA only)
  const hocsScores = hocsScoresQuery.data;
  const [hocsAutoPopulated, setHocsAutoPopulated] = useState(false);
  useEffect(() => {
    if (hocsScores && !hocsAutoPopulated && friaId === null && hocsScores.compositeOversightScore !== null) {
      setForm((prev) => ({
        ...prev,
        hocsOversightScore: String(hocsScores.compositeOversightScore),
      }));
      setHocsAutoPopulated(true);
    }
  }, [hocsScores, hocsAutoPopulated, friaId]);

  // Track reviewer/approver emails (looked up from orgMembers, not persisted in DB)
  const [reviewerEmail, setReviewerEmail] = useState("");
  const [approverEmail, setApproverEmail] = useState("");

  // Form state — initialised from existing record if editing
  const [form, setForm] = useState({
    systemName: existing?.systemName ?? "",
    riskCategory: existing?.riskCategory ?? "",
    systemDescription: existing?.systemDescription ?? "",
    deploymentContext: existing?.deploymentContext ?? "",
    affectedGroups: existing?.affectedGroups ?? "",
    geographicScope: existing?.geographicScope ?? "",
    estimatedAffectedPersons: existing?.estimatedAffectedPersons ?? "",
    impactOnPrivacy: existing?.impactOnPrivacy ?? "",
    impactOnNonDiscrimination: existing?.impactOnNonDiscrimination ?? "",
    impactOnHumanDignity: existing?.impactOnHumanDignity ?? "",
    impactOnFreedomOfExpression: existing?.impactOnFreedomOfExpression ?? "",
    impactOnAccessToServices: existing?.impactOnAccessToServices ?? "",
    impactNarrative: existing?.impactNarrative ?? "",
    humanOversightMeasures: existing?.humanOversightMeasures ?? "",
    oversightResponsibleRole: existing?.oversightResponsibleRole ?? "",
    hocsOversightScore: existing?.hocsOversightScore?.toString() ?? "",
    mitigationMeasures: existing?.mitigationMeasures ?? "",
    residualRiskLevel: existing?.residualRiskLevel ?? "",
    residualRiskJustification: existing?.residualRiskJustification ?? "",
    reviewedBy: existing?.reviewedBy ?? "",
    approvedBy: existing?.approvedBy ?? "",
    status: existing?.status ?? "draft",
  });

  const createMutation = trpc.fria.create.useMutation({
    onSuccess: () => {
      utils.fria.list.invalidate({ orgId });
      toast.success("FRIA created — draft saved.");
      onClose();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.fria.update.useMutation({
    onSuccess: () => {
      utils.fria.list.invalidate({ orgId });
      toast.success("Assessment updated successfully.");
      onClose();
    },
    onError: (e) => toast.error(e.message),
  });

  const handleSave = (asDraft = false) => {
    const status = asDraft ? "draft" : (step === 6 ? "in_review" : "draft");
    if (friaId) {
      updateMutation.mutate({
        id: friaId,
        ...form,
        status,
        // Pass reviewer/approver emails so the server can send notifications
        ...(reviewerEmail ? { reviewerEmail } : {}),
        ...(approverEmail ? { approverEmail } : {}),
      } as any);
    } else {
      createMutation.mutate({
        orgId,
        systemName: form.systemName,
        riskCategory: form.riskCategory,
        systemDescription: form.systemDescription,
        deploymentContext: form.deploymentContext,
      });
    }
  };

  const progress = ((step - 1) / (WIZARD_STEPS.length - 1)) * 100;

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">Step {step} of {WIZARD_STEPS.length}: {WIZARD_STEPS[step - 1].title}</span>
          <span className="text-slate-500">{Math.round(progress)}% complete</span>
        </div>
        <Progress value={progress} className="h-2" />
        <p className="text-xs text-slate-500">{WIZARD_STEPS[step - 1].description}</p>
      </div>

      {/* Step content */}
      <div className="min-h-[320px]">
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <Label>AI System Name *</Label>
              <Input
                placeholder="e.g. Clinical Triage Decision Support System"
                value={form.systemName}
                onChange={(e) => setForm({ ...form, systemName: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label>EU AI Act Risk Category *</Label>
              <Select value={form.riskCategory} onValueChange={(v) => setForm({ ...form, riskCategory: v })}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select risk category (Annex III)" />
                </SelectTrigger>
                <SelectContent>
                  {RISK_CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>System Description</Label>
              <Textarea
                placeholder="Describe what the AI system does, its inputs, outputs, and how decisions are made or supported."
                value={form.systemDescription}
                onChange={(e) => setForm({ ...form, systemDescription: e.target.value })}
                className="mt-1 min-h-[100px]"
              />
            </div>
            <div>
              <Label>Deployment Context</Label>
              <Textarea
                placeholder="Where and how is this system deployed? Who operates it? What processes does it support?"
                value={form.deploymentContext}
                onChange={(e) => setForm({ ...form, deploymentContext: e.target.value })}
                className="mt-1 min-h-[80px]"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
              <strong>Article 27 requirement:</strong> Deployers must identify all natural persons and groups of persons who are likely to be affected by the high-risk AI system.
            </div>
            <div>
              <Label>Affected Groups</Label>
              <Textarea
                placeholder="List all groups affected: patients, job applicants, benefit claimants, students, etc. Include vulnerable groups explicitly."
                value={form.affectedGroups}
                onChange={(e) => setForm({ ...form, affectedGroups: e.target.value })}
                className="mt-1 min-h-[100px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Geographic Scope</Label>
                <Input
                  placeholder="e.g. England and Wales, EU-wide"
                  value={form.geographicScope}
                  onChange={(e) => setForm({ ...form, geographicScope: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Estimated Affected Persons</Label>
                <Input
                  placeholder="e.g. ~5,000 per year"
                  value={form.estimatedAffectedPersons}
                  onChange={(e) => setForm({ ...form, estimatedAffectedPersons: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
              Rate the potential impact on each fundamental right. "None" means no plausible pathway to impact; "Very High" means significant, direct, and likely impact.
            </div>
            {[
              { key: "impactOnPrivacy", label: "Right to Privacy and Data Protection", icon: Lock },
              { key: "impactOnNonDiscrimination", label: "Right to Non-Discrimination and Equality", icon: Scale },
              { key: "impactOnHumanDignity", label: "Human Dignity", icon: Heart },
              { key: "impactOnFreedomOfExpression", label: "Freedom of Expression and Information", icon: MessageSquare },
              { key: "impactOnAccessToServices", label: "Access to Essential Services", icon: Building },
            ].map(({ key, label, icon: Icon }) => (
              <div key={key} className="flex items-center gap-4">
                <div className="flex items-center gap-2 w-64 flex-shrink-0">
                  <Icon className="h-4 w-4 text-slate-500" />
                  <span className="text-sm text-slate-700">{label}</span>
                </div>
                <Select
                  value={(form as any)[key]}
                  onValueChange={(v) => setForm({ ...form, [key]: v })}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {IMPACT_LEVELS.map((l) => (
                      <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
            <div>
              <Label>Impact Narrative</Label>
              <Textarea
                placeholder="Describe the specific pathways through which this AI system could affect fundamental rights. Reference concrete scenarios."
                value={form.impactNarrative}
                onChange={(e) => setForm({ ...form, impactNarrative: e.target.value })}
                className="mt-1 min-h-[100px]"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            {hocsScores ? (
              <div className="p-3 bg-teal-50 border border-teal-200 rounded-lg text-sm text-teal-800">
                <strong>HOCS scores auto-populated</strong> from your most recent assessment: &ldquo;{hocsScores.assessmentTitle}&rdquo;.
                Conscious Ownership: <strong>{hocsScores.consciousOwnership ?? "N/A"}%</strong> &bull;
                Critical Engagement: <strong>{hocsScores.criticalEngagement ?? "N/A"}%</strong> &bull;
                Composite Oversight Score: <strong>{hocsScores.compositeOversightScore ?? "N/A"}%</strong>.
                You may adjust the score below if needed.
              </div>
            ) : (
              <div className="p-3 bg-teal-50 border border-teal-200 rounded-lg text-sm text-teal-800">
                <strong>HOCS integration:</strong> Your HOCS Conscious Ownership and Critical Engagement scores provide evidence of the human oversight capability described here. Complete an HOCS assessment to enable automatic pre-population.
              </div>
            )}
            <div>
              <Label>Human Oversight Measures</Label>
              <Textarea
                placeholder="Describe the specific measures in place to ensure meaningful human oversight: review processes, override mechanisms, escalation paths, training requirements."
                value={form.humanOversightMeasures}
                onChange={(e) => setForm({ ...form, humanOversightMeasures: e.target.value })}
                className="mt-1 min-h-[120px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Responsible Role for Oversight</Label>
                <Input
                  placeholder="e.g. Chief Clinical Information Officer"
                  value={form.oversightResponsibleRole}
                  onChange={(e) => setForm({ ...form, oversightResponsibleRole: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>HOCS Oversight Score (0–100)</Label>
                <Input
                  type="number"
                  placeholder="0–100"
                  value={form.hocsOversightScore}
                  onChange={(e) => setForm({ ...form, hocsOversightScore: e.target.value })}
                  className="mt-1"
                />
                <p className="text-xs text-slate-500 mt-1">
                  {hocsScores ? "Pre-populated from your latest HOCS assessment. Editable." : "Composite score from Conscious Ownership + Critical Engagement dimensions"}
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <div>
              <Label>Mitigation Measures</Label>
              <Textarea
                placeholder="List all technical and organisational measures implemented to reduce identified risks: data governance controls, bias testing, explainability mechanisms, staff training, audit trails."
                value={form.mitigationMeasures}
                onChange={(e) => setForm({ ...form, mitigationMeasures: e.target.value })}
                className="mt-1 min-h-[120px]"
              />
            </div>
            <div>
              <Label>Residual Risk Level *</Label>
              <Select value={form.residualRiskLevel} onValueChange={(v) => setForm({ ...form, residualRiskLevel: v })}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select residual risk level" />
                </SelectTrigger>
                <SelectContent>
                  {RESIDUAL_RISK_LEVELS.map((l) => (
                    <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Residual Risk Justification</Label>
              <Textarea
                placeholder="Explain why the residual risk level is acceptable given the mitigations in place. Reference specific controls."
                value={form.residualRiskJustification}
                onChange={(e) => setForm({ ...form, residualRiskJustification: e.target.value })}
                className="mt-1 min-h-[100px]"
              />
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700">
              Completing this step will move the FRIA to <strong>In Review</strong> status. The designated reviewer will need to confirm the assessment before it is marked as complete.
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Reviewed By</Label>
                {orgMembers.length > 0 ? (
                  <Select
                    value={form.reviewedBy || "__none__"}
                    onValueChange={(v) => {
                      const name = v === "__none__" ? "" : v;
                      setForm({ ...form, reviewedBy: name });
                      const member = orgMembers.find((m) => m.name === name);
                      setReviewerEmail(member?.email ?? "");
                    }}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select reviewer" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">— Not assigned —</SelectItem>
                      {orgMembers.map((m) => (
                        <SelectItem key={m.userId} value={m.name}>
                          <span>{m.name}</span>
                          {m.role !== "manager" && (
                            <span className="ml-1 text-xs text-slate-400 capitalize">({m.role})</span>
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    placeholder="e.g. Data Protection Officer"
                    value={form.reviewedBy}
                    onChange={(e) => setForm({ ...form, reviewedBy: e.target.value })}
                    className="mt-1"
                  />
                )}
              </div>
              <div>
                <Label>Approved By</Label>
                {orgMembers.length > 0 ? (
                  <Select
                    value={form.approvedBy || "__none__"}
                    onValueChange={(v) => {
                      const name = v === "__none__" ? "" : v;
                      setForm({ ...form, approvedBy: name });
                      const member = orgMembers.find((m) => m.name === name);
                      setApproverEmail(member?.email ?? "");
                    }}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select approver" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">— Not assigned —</SelectItem>
                      {orgMembers.map((m) => (
                        <SelectItem key={m.userId} value={m.name}>
                          <span>{m.name}</span>
                          {m.role !== "manager" && (
                            <span className="ml-1 text-xs text-slate-400 capitalize">({m.role})</span>
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    placeholder="e.g. Chief Risk Officer"
                    value={form.approvedBy}
                    onChange={(e) => setForm({ ...form, approvedBy: e.target.value })}
                    className="mt-1"
                  />
                )}
              </div>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="in_review">Submit for Review</SelectItem>
                  <SelectItem value="completed">Mark as Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {/* Summary */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-sm">
              <p className="font-medium text-slate-800">Assessment Summary</p>
              <div className="grid grid-cols-2 gap-2 text-slate-600">
                <span>System:</span><span className="font-medium text-slate-800">{form.systemName || "—"}</span>
                <span>Risk category:</span><span>{RISK_CATEGORIES.find(c => c.value === form.riskCategory)?.label ?? "—"}</span>
                <span>Residual risk:</span><span>{form.residualRiskLevel || "—"}</span>
                <span>Oversight role:</span><span>{form.oversightResponsibleRole || "—"}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200">
        <div className="flex gap-2">
          {step > 1 && (
            <Button variant="outline" onClick={() => setStep(step - 1)}>
              <ChevronLeft className="h-4 w-4 mr-1" /> Back
            </Button>
          )}
          <Button variant="ghost" onClick={() => handleSave(true)} disabled={createMutation.isPending || updateMutation.isPending}>
            Save as Draft
          </Button>
        </div>
        <div className="flex gap-2">
          {step < WIZARD_STEPS.length ? (
            <Button
              onClick={() => setStep(step + 1)}
              disabled={step === 1 && (!form.systemName || !form.riskCategory)}
              className="bg-teal-700 hover:bg-teal-800 text-white"
            >
              Next <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button
              onClick={() => handleSave(false)}
              disabled={createMutation.isPending || updateMutation.isPending}
              className="bg-teal-700 hover:bg-teal-800 text-white"
            >
              {updateMutation.isPending ? "Saving…" : "Save Assessment"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main FRIA page ───────────────────────────────────────────────────────────

export default function FRIAPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { orgId: orgIdStr } = useParams<{ orgId: string }>();
  const orgId = orgIdStr ? parseInt(orgIdStr, 10) : undefined;
  const utils = trpc.useUtils();

  const friaListQuery = trpc.fria.list.useQuery(
    { orgId: orgId! },
    { enabled: !!orgId }
  );

  const auditTrailQuery = trpc.fria.getAuditTrail.useQuery(
    { orgId: orgId!, limit: 30 },
    { enabled: !!orgId }
  );
  const auditTrail = auditTrailQuery.data ?? [];

  const deleteMutation = trpc.fria.delete.useMutation({
    onSuccess: () => {
      utils.fria.list.invalidate({ orgId });
      toast.success("FRIA deleted.");
    },
    onError: (e) => toast.error(e.message),
  });

  const statusMutation = trpc.fria.update.useMutation({
    onSuccess: (_data, vars) => {
      utils.fria.list.invalidate({ orgId });
      const labels: Record<string, string> = {
        in_review: "Submitted for review.",
        completed: "FRIA approved and completed.",
        draft: "FRIA reopened as draft.",
      };
      toast.success(labels[vars.status as string] ?? "Status updated.");
    },
    onError: (e) => toast.error(e.message),
  });

  const [wizardOpen, setWizardOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "in_review" | "completed">("all");
  const [auditSystemFilter, setAuditSystemFilter] = useState("");
  const [auditDateFrom, setAuditDateFrom] = useState("");
  const [auditDateTo, setAuditDateTo] = useState("");

  const friaList = friaListQuery.data ?? [];
  const filteredFriaList = statusFilter === "all" ? friaList : friaList.filter((f) => f.status === statusFilter);

  const stats = {
    total: friaList.length,
    draft: friaList.filter((f) => f.status === "draft").length,
    inReview: friaList.filter((f) => f.status === "in_review").length,
    completed: friaList.filter((f) => f.status === "completed").length,
  };

  return (
    <DashboardLayout orgId={orgId}>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="h-6 w-6 text-teal-700" />
              <h1 className="text-2xl font-bold text-slate-900">Fundamental Rights Impact Assessments</h1>
            </div>
            <p className="text-slate-600 text-sm max-w-2xl">
              EU AI Act Article 27 requires deployers of high-risk AI systems to conduct a Fundamental Rights Impact Assessment before deployment. HOCS's dimension scores provide evidence for the human oversight sections of each FRIA.
            </p>
          </div>
          <Button
            onClick={() => { setEditingId(null); setWizardOpen(true); }}
            className="bg-teal-700 hover:bg-teal-800 text-white flex-shrink-0"
          >
            <Plus className="h-4 w-4 mr-2" /> New FRIA
          </Button>
        </div>

        {/* Regulatory context banner */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex gap-3">
          <AlertTriangle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">Article 27 — Deployer Obligation</p>
            <p>
              Organisations deploying high-risk AI systems listed in Annex III of the EU AI Act must conduct a FRIA prior to deployment and update it when the system or its context changes materially. The FRIA must be made available to national competent authorities on request. HOCS does not constitute legal advice; consult your Data Protection Officer and legal counsel for compliance sign-off.
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: "Total FRIAs", value: stats.total, icon: FileText, color: "text-slate-600" },
            { label: "Drafts", value: stats.draft, icon: Clock, color: "text-slate-500" },
            { label: "In Review", value: stats.inReview, icon: Eye, color: "text-amber-600" },
            { label: "Completed", value: stats.completed, icon: CheckCircle2, color: "text-emerald-600" },
          ].map(({ label, value, icon: Icon, color }) => (
            <Card key={label} className="border-slate-200">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Icon className={`h-4 w-4 ${color}`} />
                  <span className="text-xs text-slate-500">{label}</span>
                </div>
                <p className="text-2xl font-bold text-slate-900">{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Status filter chips */}
        {friaList.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-500 font-medium mr-1">Filter:</span>
            {([
              { key: "all" as const, label: "All", count: stats.total },
              { key: "draft" as const, label: "Draft", count: stats.draft },
              { key: "in_review" as const, label: "In Review", count: stats.inReview },
              { key: "completed" as const, label: "Approved", count: stats.completed },
            ]).map(({ key, label, count }) => (
              <button
                key={key}
                onClick={() => setStatusFilter(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  statusFilter === key
                    ? "bg-teal-700 text-white border-teal-700"
                    : "bg-white text-slate-600 border-slate-200 hover:border-teal-400 hover:text-teal-700"
                }`}
              >
                {label}
                <span className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-bold ${
                  statusFilter === key ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                }`}>{count}</span>
              </button>
            ))}
          </div>
        )}

        {/* FRIA list */}
        {friaListQuery.isLoading ? (
          <div className="text-center py-12 text-slate-500">Loading assessments…</div>
        ) : friaList.length === 0 ? (
          <Card className="border-dashed border-2 border-slate-200">
            <CardContent className="py-16 text-center">
              <ShieldCheck className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600 font-medium mb-2">No FRIAs yet</p>
              <p className="text-slate-500 text-sm mb-4 max-w-sm mx-auto">
                Create your first Fundamental Rights Impact Assessment for a high-risk AI system your organisation deploys.
              </p>
              <Button
                onClick={() => { setEditingId(null); setWizardOpen(true); }}
                className="bg-teal-700 hover:bg-teal-800 text-white"
              >
                <Plus className="h-4 w-4 mr-2" /> Create First FRIA
              </Button>
            </CardContent>
          </Card>
        ) : filteredFriaList.length === 0 ? (
          <Card className="border-dashed border-2 border-slate-200">
            <CardContent className="py-12 text-center">
              <ShieldCheck className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600 font-medium mb-1">No FRIAs match this filter</p>
              <p className="text-slate-500 text-sm">
                {statusFilter === "draft" && "No draft FRIAs — all records have been submitted for review or approved."}
                {statusFilter === "in_review" && "No FRIAs are currently awaiting review."}
                {statusFilter === "completed" && "No FRIAs have been approved yet."}
              </p>
              <button
                onClick={() => setStatusFilter("all")}
                className="mt-3 text-sm text-teal-700 hover:underline"
              >Show all FRIAs</button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredFriaList.map((fria) => (
              <Card key={fria.id} className="border-slate-200 hover:border-teal-300 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <StatusBadge status={fria.status} />
                        {fria.residualRiskLevel && <RiskBadge level={fria.residualRiskLevel} />}
                      </div>
                      <h3 className="font-semibold text-slate-900 truncate">{fria.systemName}</h3>
                      <p className="text-sm text-slate-500 mt-0.5">
                        {RISK_CATEGORIES.find((c) => c.value === fria.riskCategory)?.label ?? fria.riskCategory}
                      </p>
                      {fria.deploymentContext && (
                        <p className="text-xs text-slate-400 mt-1 line-clamp-1">{fria.deploymentContext}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {fria.hocsOversightScore && (
                        <div className="text-center px-3 py-1 bg-teal-50 border border-teal-200 rounded-lg">
                          <p className="text-xs text-teal-600">HOCS Oversight</p>
                          <p className="text-lg font-bold text-teal-700">{fria.hocsOversightScore}</p>
                        </div>
                      )}

                      {/* Inline status workflow buttons */}
                      {fria.status === "draft" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-amber-300 text-amber-700 hover:bg-amber-50"
                          disabled={statusMutation.isPending}
                          onClick={() => statusMutation.mutate({ id: fria.id, status: "in_review" } as any)}
                        >
                          <Eye className="h-3.5 w-3.5 mr-1" /> Submit for Review
                        </Button>
                      )}
                      {fria.status === "in_review" && (
                        <>
                          <Button
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white"
                            disabled={statusMutation.isPending}
                            onClick={() => statusMutation.mutate({ id: fria.id, status: "completed" } as any)}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-slate-300 text-slate-600 hover:bg-slate-50"
                            disabled={statusMutation.isPending}
                            onClick={() => statusMutation.mutate({ id: fria.id, status: "draft" } as any)}
                          >
                            Reopen
                          </Button>
                        </>
                      )}
                      {fria.status === "completed" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-slate-300 text-slate-500 hover:bg-slate-50"
                          disabled={statusMutation.isPending}
                          onClick={() => statusMutation.mutate({ id: fria.id, status: "draft" } as any)}
                        >
                          Reopen
                        </Button>
                      )}

                      <Button
                        variant="outline"
                        size="sm"
                        title="Download as PDF"
                        onClick={() => {
                          const url = `/api/pdf/fria?friaId=${fria.id}`;
                          window.open(url, "_blank");
                        }}
                      >
                        <Download className="h-3.5 w-3.5 mr-1" /> PDF
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => { setEditingId(fria.id); setWizardOpen(true); }}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 border-red-200 hover:bg-red-50"
                        onClick={() => setDeleteConfirmId(fria.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* ── FRIA Audit Trail ─────────────────────────────────────────────────────── */}
      {auditTrail.length > 0 && (() => {
        const actionMeta: Record<string, { label: string; color: string }> = {
          fria_submitted: { label: "Submitted for Review", color: "text-amber-700" },
          fria_reviewed: { label: "Reviewed", color: "text-blue-700" },
          fria_approved: { label: "Approved & Completed", color: "text-emerald-700" },
        };
        const filteredAudit = auditTrail.filter((entry: any) => {
          const sysName = (entry.metadata as any)?.systemName ?? entry.detail ?? "";
          if (auditSystemFilter && !sysName.toLowerCase().includes(auditSystemFilter.toLowerCase())) return false;
          if (auditDateFrom) {
            const from = new Date(auditDateFrom).getTime();
            if (new Date(entry.createdAt).getTime() < from) return false;
          }
          if (auditDateTo) {
            const to = new Date(auditDateTo).getTime() + 86400000;
            if (new Date(entry.createdAt).getTime() > to) return false;
          }
          return true;
        });
        const exportCsv = () => {
          const rows = [
            ["Event", "Detail", "Actor", "Date"],
            ...filteredAudit.map((e: any) => [
              actionMeta[e.action]?.label ?? e.action,
              (e.detail ?? "").replace(/,/g, ";"),
              (e.actorName ?? "").replace(/,/g, ";"),
              new Date(e.createdAt).toLocaleString("en-GB"),
            ]),
          ];
          const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
          const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `fria-audit-trail-${new Date().toISOString().slice(0, 10)}.csv`;
          a.click();
          URL.revokeObjectURL(url);
        };

        return (
          <div className="mt-6">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-slate-500" />
                <h2 className="text-sm font-semibold text-slate-700">Review &amp; Approval History</h2>
                <span className="text-xs text-slate-400">({filteredAudit.length} of {auditTrail.length})</span>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Filter by system name…"
                  value={auditSystemFilter}
                  onChange={(e) => setAuditSystemFilter(e.target.value)}
                  className="h-7 text-xs w-44"
                />
                <input
                  type="date"
                  value={auditDateFrom}
                  onChange={(e) => setAuditDateFrom(e.target.value)}
                  className="h-7 text-xs border border-slate-200 rounded-md px-2 text-slate-600 bg-white"
                  title="From date"
                />
                <span className="text-xs text-slate-400">–</span>
                <input
                  type="date"
                  value={auditDateTo}
                  onChange={(e) => setAuditDateTo(e.target.value)}
                  className="h-7 text-xs border border-slate-200 rounded-md px-2 text-slate-600 bg-white"
                  title="To date"
                />
                {(auditSystemFilter || auditDateFrom || auditDateTo) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs text-slate-500 px-2"
                    onClick={() => { setAuditSystemFilter(""); setAuditDateFrom(""); setAuditDateTo(""); }}
                  >
                    Clear
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs gap-1"
                  onClick={exportCsv}
                  disabled={filteredAudit.length === 0}
                >
                  <FileDown className="h-3 w-3" />
                  Export CSV
                </Button>
              </div>
            </div>
            {filteredAudit.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No history entries match the current filters.</p>
            ) : (
              <div className="space-y-2">
                {filteredAudit.map((entry: any) => {
                  const meta = actionMeta[entry.action] ?? { label: entry.action, color: "text-slate-600" };
                  return (
                    <div key={entry.id} className="flex items-start gap-3 text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
                      <span className={`font-semibold flex-shrink-0 ${meta.color}`}>{meta.label}</span>
                      <span className="flex-1 min-w-0 text-slate-500">{entry.detail}</span>
                      <span className="flex-shrink-0 text-slate-400">
                        {new Date(entry.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* Wizard dialog */}
      <Dialog open={wizardOpen} onOpenChange={setWizardOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-teal-700" />
              {editingId ? "Edit FRIA" : "New Fundamental Rights Impact Assessment"}
            </DialogTitle>
          </DialogHeader>
          {orgId && (
            <FRIAWizard
              orgId={orgId}
              friaId={editingId}
              onClose={() => setWizardOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={deleteConfirmId !== null} onOpenChange={() => setDeleteConfirmId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete FRIA?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            This will permanently delete the FRIA record. This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleteConfirmId) {
                  deleteMutation.mutate({ id: deleteConfirmId });
                  setDeleteConfirmId(null);
                }
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
