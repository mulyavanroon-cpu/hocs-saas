import { useState } from "react";
import { useParams } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Plus, Trash2, Lock, AlertCircle, GripVertical } from "lucide-react";
import { toast } from "sonner";

const QUESTION_TYPE_LABELS: Record<string, string> = {
  likert5: "5-point Likert Scale",
  scale10: "10-point Scale",
  text: "Free Text",
  yesno: "Yes / No",
};

interface QuestionFormState {
  text: string;
  type: "likert5" | "text" | "yesno" | "scale10";
  section: string;
  scoringWeight: number;
}

const DEFAULT_FORM: QuestionFormState = {
  text: "",
  type: "likert5",
  section: "G",
  scoringWeight: 1.0,
};

const TIER_REQUIRED = ["enterprise", "enterprise_plus"];

export default function CustomQuestions() {
  const { orgId } = useParams<{ orgId: string }>();
  const numOrgId = parseInt(orgId ?? "0");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<QuestionFormState>(DEFAULT_FORM);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const { data: org } = trpc.org.get.useQuery({ orgId: numOrgId });
  const { data: questions } = trpc.customQuestions.list.useQuery(
    { orgId: numOrgId },
    { enabled: !!(org?.subscriptionTier && TIER_REQUIRED.includes(org.subscriptionTier)) }
  );
  const utils = trpc.useUtils();

  const isTierAllowed = org?.subscriptionTier && TIER_REQUIRED.includes(org.subscriptionTier);

  const createMutation = trpc.customQuestions.create.useMutation({
    onSuccess: () => {
      toast.success("Custom question created.");
      utils.customQuestions.list.invalidate({ orgId: numOrgId });
      setDialogOpen(false);
      setForm(DEFAULT_FORM);
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.customQuestions.delete.useMutation({
    onSuccess: () => {
      toast.success("Question removed.");
      utils.customQuestions.list.invalidate({ orgId: numOrgId });
      setDeleteConfirmId(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const handleSubmit = () => {
    if (!form.text.trim() || form.text.trim().length < 5) {
      toast.error("Question text must be at least 5 characters.");
      return;
    }
    createMutation.mutate({ orgId: numOrgId, ...form });
  };

  return (
    <DashboardLayout orgId={numOrgId}>
      <div className="p-6 space-y-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Custom Questions</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Add organisation-specific questions alongside the validated HOCS instrument. Custom questions are scored separately and do not affect HOCS dimension scores.
            </p>
          </div>
          {isTierAllowed && (
            <Button onClick={() => setDialogOpen(true)} className="gap-1.5 flex-shrink-0">
              <Plus className="h-4 w-4" />
              Add Question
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
                  Custom assessment questions are available on the Enterprise and Enterprise+ tiers. Your current plan is{" "}
                  <strong>{org?.subscriptionTier ?? "Starter"}</strong>. Contact{" "}
                  <a href="mailto:info@theraicenter.org" className="underline">info@theraicenter.org</a> to upgrade.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Question list */}
        {isTierAllowed && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Active Questions
                {questions && (
                  <Badge variant="secondary" className="ml-2">{questions.length}</Badge>
                )}
              </CardTitle>
              <CardDescription>
                These questions appear after the standard HOCS instrument in all new assessments. Responses are stored separately and appear in a supplementary section of reports.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!questions || questions.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <AlertCircle className="h-8 w-8 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No custom questions yet. Click "Add Question" to create your first one.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {questions.map((q: any) => (
                    <div
                      key={q.id}
                      className="flex items-start gap-3 p-3 rounded-lg border bg-background hover:bg-muted/20 transition-colors"
                    >
                      <GripVertical className="h-4 w-4 text-muted-foreground mt-1 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium leading-snug">{q.text}</p>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          <Badge variant="outline" className="text-xs">
                            {QUESTION_TYPE_LABELS[q.type] ?? q.type}
                          </Badge>
                          {q.section && (
                            <Badge variant="outline" className="text-xs text-muted-foreground">
                              Section {q.section}
                            </Badge>
                          )}
                          {q.scoringWeight !== null && q.scoringWeight !== undefined && (
                            <Badge variant="outline" className="text-xs text-muted-foreground">
                              Weight: {q.scoringWeight}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive flex-shrink-0"
                        onClick={() => setDeleteConfirmId(q.id)}
                        title="Remove question"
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

        {/* Create Dialog */}
        <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setForm(DEFAULT_FORM); }}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Add Custom Question</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="text">Question Text <span className="text-destructive">*</span></Label>
                <Textarea
                  id="text"
                  value={form.text}
                  onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))}
                  placeholder="e.g. How confident are you in your team's ability to identify AI-related risks?"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Question Type</Label>
                  <Select
                    value={form.type}
                    onValueChange={(v) => setForm((f) => ({ ...f, type: v as QuestionFormState["type"] }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(QUESTION_TYPE_LABELS).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="section">Section Label</Label>
                  <Input
                    id="section"
                    value={form.section}
                    onChange={(e) => setForm((f) => ({ ...f, section: e.target.value }))}
                    placeholder="G"
                    maxLength={5}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="scoringWeight">Scoring Weight (0–5)</Label>
                <Input
                  id="scoringWeight"
                  type="number"
                  min={0}
                  max={5}
                  step={0.1}
                  value={form.scoringWeight}
                  onChange={(e) => setForm((f) => ({ ...f, scoringWeight: parseFloat(e.target.value) || 1.0 }))}
                />
                <p className="text-xs text-muted-foreground">
                  Weight applied when computing the custom question aggregate score. Does not affect HOCS dimension scores.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={createMutation.isPending}>
                Create Question
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirm Dialog */}
        <Dialog open={deleteConfirmId !== null} onOpenChange={(o) => { if (!o) setDeleteConfirmId(null); }}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Remove Question?</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              This will deactivate the question. It will no longer appear in new assessments. Existing responses are preserved.
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>Cancel</Button>
              <Button
                variant="destructive"
                onClick={() => deleteConfirmId !== null && deleteMutation.mutate({ questionId: deleteConfirmId, orgId: numOrgId })}
                disabled={deleteMutation.isPending}
              >
                Remove
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
