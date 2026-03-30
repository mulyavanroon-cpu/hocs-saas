import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Brain, Users, Zap, Copy, CheckCircle2, Rocket, Globe } from "lucide-react";
import { toast } from "sonner";
import { SUPPORTED_LANGUAGES, type LanguageCode } from "@/i18n";

export default function AssessmentCreate() {
  const { orgId } = useParams<{ orgId: string }>();
  const [, navigate] = useLocation();
  const orgIdNum = parseInt(orgId ?? "0");

  const [title, setTitle] = useState("AI Mindset Readiness Assessment");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<"full" | "pulse">("full");
  const [targetCount, setTargetCount] = useState("50");
  const [activateNow, setActivateNow] = useState(true);
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [created, setCreated] = useState<{ id: number; token: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const createMutation = trpc.assessment.create.useMutation({
    onSuccess: (assessment) => {
      setCreated({ id: assessment.id, token: "public" });
      if (activateNow) {
        activateMutation.mutate({ assessmentId: assessment.id });
      }
    },
    onError: (err) => toast.error(err.message),
  });

  const activateMutation = trpc.assessment.activate.useMutation({
    onError: (err) => toast.error("Created but could not activate: " + err.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { toast.error("Title is required"); return; }
    createMutation.mutate({
      orgId: orgIdNum,
      title,
      type,
      targetCount: parseInt(targetCount) || 50,
      language,
    });
  };

  const copyLink = () => {
    if (!created) return;
    const url = `${window.location.origin}/take/${created.id}/${created.token}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Assessment link copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  if (created) {
    const assessmentUrl = `${window.location.origin}/take/${created.id}/public`;
    return (
      <DashboardLayout orgId={orgIdNum}>
        <div className="max-w-lg mx-auto py-8">
          <Card>
            <CardContent className="pt-8 pb-8 text-center">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-9 h-9 text-green-600" />
              </div>
              <h2 className="text-2xl font-display text-foreground mb-2">Assessment Created!</h2>
              <p className="text-muted-foreground mb-6">
                {activateNow ? "Your assessment is live and ready to share." : "Your assessment has been saved as a draft."}
              </p>

              <div className="bg-muted rounded-lg p-3 mb-4 text-left">
                <p className="text-xs text-muted-foreground mb-1">Assessment link:</p>
                <p className="text-sm font-mono break-all text-foreground">{assessmentUrl}</p>
              </div>

              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={copyLink}>
                  {copied ? <CheckCircle2 className="w-4 h-4 mr-2 text-green-600" /> : <Copy className="w-4 h-4 mr-2" />}
                  Copy Link
                </Button>
                <Button onClick={() => navigate(`/dashboard/${orgId}/assessments`)}>
                  View All Assessments
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout orgId={orgIdNum}>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/dashboard/${orgId}/assessments`)}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
          <h1 className="text-2xl font-display text-foreground">New Assessment</h1>
        </div>

        <div className="space-y-6">
          {/* Type selector */}
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setType("full")}
              className={`p-4 rounded-xl border-2 text-left transition-all ${type === "full" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
            >
              <Brain className="w-6 h-6 mb-2" style={{ color: type === "full" ? "oklch(0.32 0.12 264)" : undefined }} />
              <p className="font-semibold text-sm">Full HOCS Assessment</p>
              <p className="text-xs text-muted-foreground mt-1">50 items · ~15 min · All 5 dimensions</p>
              {type === "full" && <Badge className="mt-2 text-xs">Selected</Badge>}
            </button>
            <button
              type="button"
              onClick={() => setType("pulse")}
              className={`p-4 rounded-xl border-2 text-left transition-all ${type === "pulse" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
            >
              <Zap className="w-6 h-6 mb-2" style={{ color: type === "pulse" ? "oklch(0.32 0.12 264)" : undefined }} />
              <p className="font-semibold text-sm">Pulse Survey</p>
              <p className="text-xs text-muted-foreground mt-1">10–15 items · ~5 min · Trend tracking</p>
              {type === "pulse" && <Badge className="mt-2 text-xs">Selected</Badge>}
            </button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Assessment Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="AI Mindset Readiness Assessment Q1 2026"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="desc">Description (optional)</Label>
                  <Textarea
                    id="desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Context shown to respondents before they begin..."
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="target">Target Respondents</Label>
                  <Input
                    id="target"
                    type="number"
                    min="5"
                    value={targetCount}
                    onChange={(e) => setTargetCount(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">Minimum 5 required for results (k-anonymity)</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="language"><Globe className="w-3.5 h-3.5 inline mr-1" />Assessment Language</Label>
                  <Select value={language} onValueChange={(v) => setLanguage(v as LanguageCode)}>
                    <SelectTrigger id="language">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <SelectItem key={lang.code} value={lang.code}>
                          {lang.flag} {lang.nativeLabel} ({lang.label})
                          {lang.code !== "en" && <span className="ml-2 text-xs text-amber-600">[placeholder translations]</span>}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">Respondents will see the assessment in this language. Non-English translations require professional validation before use.</p>
                </div>

                <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium text-sm">Activate immediately</p>
                    <p className="text-xs text-muted-foreground">Make the assessment live and shareable right away</p>
                  </div>
                  <Switch checked={activateNow} onCheckedChange={setActivateNow} />
                </div>

                <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Creating..." : (
                    <>
                      <Rocket className="w-4 h-4 mr-2" />
                      {activateNow ? "Create & Activate" : "Save as Draft"}
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
