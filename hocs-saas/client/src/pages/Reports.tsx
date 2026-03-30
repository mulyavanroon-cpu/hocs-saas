import { useState, useEffect, useRef } from "react";
import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FileText, Download, Shield, Users, TrendingUp, Loader2, CheckCircle2, BarChart3, AlertTriangle, XCircle, Mail } from "lucide-react";
import { toast } from "sonner";
import { AIGeneratedBadge } from "@/components/AIGeneratedBadge";

const REPORT_TYPES = [
  {
    id: "executive_summary",
    title: "Executive Summary",
    description: "One-page C-suite briefing with readiness gauge, top findings, and priority recommendations.",
    icon: <TrendingUp className="w-5 h-5" />,
    color: "bg-blue-50 border-blue-200",
    badge: "C-Suite",
  },
  {
    id: "eu_ai_act",
    title: "EU AI Act Compliance Report",
    description: "Article 4 workforce literacy baseline documentation with gap analysis and obligation mapping.",
    icon: <Shield className="w-5 h-5" />,
    color: "bg-purple-50 border-purple-200",
    badge: "Compliance",
  },
  {
    id: "full_analysis",
    title: "Full Analysis Report",
    description: "Comprehensive report including all dimension scores, risk patterns, segment analysis, and action recommendations.",
    icon: <FileText className="w-5 h-5" />,
    color: "bg-green-50 border-green-200",
    badge: "Full",
  },
];

export default function Reports() {
  const { orgId } = useParams<{ orgId: string }>();
  const orgIdNum = parseInt(orgId ?? "0");

  // Read ?assessmentId=xxx&section=evidence from URL (set by ISO 42001 page)
  const urlParams = new URLSearchParams(window.location.search);
  const urlAssessmentId = urlParams.get("assessmentId") ?? "";
  const urlSection = urlParams.get("section") ?? "";

  const [selectedAssessment, setSelectedAssessment] = useState<string>(urlAssessmentId);
  const [generatingType, setGeneratingType] = useState<string | null>(null);
  const [generatedReports, setGeneratedReports] = useState<Record<string, string>>({});
  const evidenceRef = useRef<HTMLDivElement>(null);

  const assessmentsQuery = trpc.assessment.list.useQuery({ orgId: orgIdNum }, { enabled: !!orgIdNum });
  const assessments = (assessmentsQuery.data ?? []).filter((a) => a.status === "closed" || a.responseCount >= 5);

  // Auto-select assessment from URL param once assessments are loaded
  useEffect(() => {
    if (urlAssessmentId && assessments.length > 0 && !selectedAssessment) {
      setSelectedAssessment(urlAssessmentId);
    }
  }, [assessments, urlAssessmentId]);

  // Scroll to Evidence Pack section if ?section=evidence
  useEffect(() => {
    if (urlSection === "evidence" && evidenceRef.current) {
      setTimeout(() => {
        evidenceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 400);
    }
  }, [urlSection]); // eslint-disable-line react-hooks/exhaustive-deps

  const generateMutation = trpc.report.generate.useMutation({
    onSuccess: (result) => {
      if (result.url) {
        setGeneratedReports((prev) => ({ ...prev, [`${selectedAssessment}-${generatingType}`]: result.url! }));
        toast.success("Report generated successfully");
        window.open(result.url, "_blank");
      }
      setGeneratingType(null);
    },
    onError: (err: any) => {
      toast.error("Report generation failed: " + err.message);
      setGeneratingType(null);
    },
  });

  const handleGenerate = (reportType: string) => {
    if (!selectedAssessment) {
      toast.error("Please select an assessment first");
      return;
    }
    setGeneratingType(reportType);
    generateMutation.mutate({
      assessmentId: parseInt(selectedAssessment),
      reportType: reportType as any,
    });
  };

  return (
    <DashboardLayout orgId={orgIdNum}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display text-foreground">Reports</h1>
          <p className="text-muted-foreground text-sm mt-1">Generate PDF reports for stakeholders and compliance purposes</p>
        </div>

        {/* Assessment Selector */}
        <Card>
          <CardContent className="pt-5 pb-5">
            <div className="flex items-end gap-4">
              <div className="flex-1 space-y-2">
                <Label>Select Assessment</Label>
                <Select value={selectedAssessment} onValueChange={setSelectedAssessment}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose an assessment to report on..." />
                  </SelectTrigger>
                  <SelectContent>
                    {assessments.map((a) => (
                      <SelectItem key={a.id} value={String(a.id)}>
                        {a.title} ({a.responseCount} responses)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {assessments.length === 0 && (
                <p className="text-sm text-muted-foreground">No assessments with sufficient responses yet.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Report Types */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {REPORT_TYPES.map((report) => {
            const key = `${selectedAssessment}-${report.id}`;
            const isGenerating = generatingType === report.id;
            const isGenerated = !!generatedReports[key];

            return (
              <Card key={report.id} className={`border ${report.color} transition-all hover:shadow-md`}>
                <CardContent className="pt-5 pb-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-2 rounded-lg bg-white/80">{report.icon}</div>
                    <Badge variant="outline" className="text-xs">{report.badge}</Badge>
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">{report.title}</h3>
                  <p className="text-xs text-muted-foreground mb-4">{report.description}</p>

                  <Button
                    className="w-full"
                    variant={isGenerated ? "outline" : "default"}
                    size="sm"
                    onClick={() => isGenerated ? window.open(generatedReports[key], "_blank") : handleGenerate(report.id)}
                    disabled={isGenerating || !selectedAssessment}
                  >
                    {isGenerating ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Generating...</>
                    ) : isGenerated ? (
                      <><Download className="w-4 h-4 mr-2" />Download</>
                    ) : (
                      <><FileText className="w-4 h-4 mr-2" />Generate</>
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* EU AI Act Info */}
        <Card className="border-purple-200 bg-purple-50/50">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Shield className="w-4 h-4 text-purple-600" />
              EU AI Act Article 4 — AI Literacy Obligation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              Article 4 of the EU AI Act requires providers and deployers of AI systems to ensure their personnel have sufficient AI literacy. The HOCS Compliance Report documents your organisation's current literacy baseline and identifies gaps against regulatory requirements.
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs">
              {[
                { article: "Art. 4", desc: "AI literacy for all staff involved in AI" },
                { article: "Art. 9", desc: "Risk management system requirements" },
                { article: "Art. 14", desc: "Human oversight capabilities" },
                { article: "Art. 26", desc: "Deployer obligations and responsibilities" },
              ].map(({ article, desc }) => (
                <div key={article} className="flex items-start gap-2 p-2 bg-white rounded-lg border border-purple-100">
                  <Badge className="bg-purple-100 text-purple-700 shrink-0">{article}</Badge>
                  <span className="text-muted-foreground">{desc}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Board Report */}
        <BoardReportSection assessmentId={selectedAssessment ? parseInt(selectedAssessment) : null} orgId={orgIdNum} />

        {/* Evidence Pack */}
        <div ref={evidenceRef}>
          <EvidencePackSection assessmentId={selectedAssessment ? parseInt(selectedAssessment) : null} orgId={orgIdNum} />
        </div>
      </div>
    </DashboardLayout>
  );
}

// ─── Send by Email Dialog ─────────────────────────────────────────────────────

type EmailReportType = "board_report" | "evidence_pack";

function SendByEmailDialog({
  open,
  onClose,
  reportType,
  assessmentId,
  orgId,
}: {
  open: boolean;
  onClose: () => void;
  reportType: EmailReportType;
  assessmentId: number;
  orgId: number;
}) {
  const [toEmail, setToEmail] = useState("");
  const [toName, setToName] = useState("");
  const emailMutation = trpc.reports.emailReport.useMutation({
    onSuccess: () => {
      toast.success("Report sent successfully");
      setToEmail("");
      setToName("");
      onClose();
    },
    onError: (err) => {
      toast.error("Failed to send: " + err.message);
    },
  });
  const handleSend = () => {
    if (!toEmail || !toName) { toast.error("Please enter recipient name and email."); return; }
    emailMutation.mutate({ reportType, orgId, assessmentId, toEmail, toName });
  };
  const label = reportType === "board_report" ? "Board-Ready Quarterly Report" : "Compliance Evidence Pack";
  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-blue-600" />
            Send {label} by Email
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <p className="text-sm text-muted-foreground">
            The PDF will be generated and sent as an email attachment to the specified recipient.
          </p>
          <div className="space-y-2">
            <Label htmlFor="send-name">Recipient Name</Label>
            <Input
              id="send-name"
              placeholder="e.g. Jane Smith"
              value={toName}
              onChange={(e) => setToName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="send-email">Recipient Email</Label>
            <Input
              id="send-email"
              type="email"
              placeholder="e.g. jane@example.com"
              value={toEmail}
              onChange={(e) => setToEmail(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={emailMutation.isPending}>Cancel</Button>
          <Button onClick={handleSend} disabled={emailMutation.isPending || !toEmail || !toName} className="gap-2">
            {emailMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
            {emailMutation.isPending ? "Sending…" : "Send Report"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Board Report Section ──────────────────────────────────────────────────────

function downloadJson(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function ComplianceStatusBadge({ status }: { status: string }) {
  if (status === "compliant" || status === "green")
    return <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700"><CheckCircle2 className="w-3 h-3" /> Compliant</span>;
  if (status === "partial" || status === "amber")
    return <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700"><AlertTriangle className="w-3 h-3" /> Partial</span>;
  if (status === "gap" || status === "red")
    return <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700"><XCircle className="w-3 h-3" /> Gap</span>;
  return <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">Not Assessed</span>;
}

function BoardReportSection({ assessmentId, orgId }: { assessmentId: number | null; orgId: number }) {
  const [boardData, setBoardData] = useState<any>(null);
  const [generating, setGenerating] = useState(false);
  const [humanReviewAcknowledged, setHumanReviewAcknowledged] = useState(false);
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const boardMutation = trpc.boardReport.generate.useMutation({
    onSuccess: (data) => { setBoardData(data); setGenerating(false); toast.success("Board report generated"); },
    onError: (err) => { setGenerating(false); toast.error(err.message); },
  });
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              Board-Ready Quarterly Report
            </CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <AIGeneratedBadge feature="Board Report" compact />
              <CardDescription>Executive summary with overall score, top findings, article readiness, and upcoming milestones.</CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="text-xs shrink-0">Quarterly</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() => { if (!assessmentId || !orgId) return; setGenerating(true); boardMutation.mutate({ assessmentId, orgId }); }}
            disabled={!assessmentId || generating}
            size="sm"
            className="gap-2"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <BarChart3 className="w-4 h-4" />}
            {generating ? "Generating…" : "Generate Board Report"}
          </Button>
          {boardData && (
            <>
              {/* EU AI Act Art. 50(4) Human Review Acknowledgement Gate */}
              <div className="w-full rounded-lg border border-amber-200 bg-amber-50 p-3 flex items-start gap-3">
                <input
                  type="checkbox"
                  id="board-review-ack"
                  checked={humanReviewAcknowledged}
                  onChange={(e) => setHumanReviewAcknowledged(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-amber-400 accent-amber-600 cursor-pointer"
                />
                <label htmlFor="board-review-ack" className="text-xs text-amber-800 cursor-pointer leading-relaxed">
                  <span className="font-semibold">EU AI Act Art. 50 — Human Review Confirmation</span><br />
                  I confirm this AI-generated report has been reviewed by a qualified professional before use in formal compliance documentation or board submissions.
                </label>
              </div>
              <Button
                variant="outline" size="sm" className="gap-2"
                disabled={!humanReviewAcknowledged}
                onClick={() => downloadJson(boardData, `HOCS_BoardReport_${boardData.org?.name?.replace(/\s+/g, "_") ?? "Org"}_${new Date().toISOString().slice(0,10)}.json`)}
              >
                <Download className="w-4 h-4" /> Download JSON
              </Button>
              <a
                href={humanReviewAcknowledged ? `/api/pdf/board-report?assessmentId=${assessmentId}&orgId=${orgId}` : "#"}
                download={humanReviewAcknowledged}
                onClick={(e) => { if (!humanReviewAcknowledged) { e.preventDefault(); toast.warning("Please confirm human review before downloading."); } }}
                className={`inline-flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-md border border-border transition-colors ${humanReviewAcknowledged ? "hover:bg-muted" : "opacity-50 cursor-not-allowed"}`}
              >
                <Download className="w-4 h-4 text-red-500" /> Download PDF
              </a>
              <Button
                variant="outline" size="sm" className="gap-2"
                disabled={!humanReviewAcknowledged}
                onClick={() => { if (!humanReviewAcknowledged) { toast.warning("Please confirm human review before sending."); return; } setEmailDialogOpen(true); }}
              >
                <Mail className="w-4 h-4 text-blue-600" /> Send by Email
              </Button>
            </>
          )}
        </div>
        {assessmentId && (
          <SendByEmailDialog
            open={emailDialogOpen}
            onClose={() => setEmailDialogOpen(false)}
            reportType="board_report"
            assessmentId={assessmentId}
            orgId={orgId}
          />
        )}
        {boardData && (
          <div className="rounded-xl border p-4 space-y-3 text-sm">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div><p className="text-xl font-bold">{boardData.overallScore?.toFixed(0)}</p><p className="text-xs text-muted-foreground">Score</p></div>
              <div><p className="text-sm font-semibold capitalize text-teal-700">{boardData.maturityLevel?.replace(/_/g, " ")}</p><p className="text-xs text-muted-foreground">Maturity</p></div>
              <div><p className="text-xl font-bold text-red-600">{boardData.riskPatterns?.critical ?? 0}</p><p className="text-xs text-muted-foreground">Critical</p></div>
            </div>
            {boardData.articleReadiness?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {boardData.articleReadiness.map((a: any) => (
                  <div key={a.article} className="flex items-center gap-1.5 text-xs">
                    <span className="font-semibold">{a.article}</span>
                    <ComplianceStatusBadge status={a.readiness} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Evidence Pack Section ─────────────────────────────────────────────────────

function EvidencePackSection({ assessmentId, orgId }: { assessmentId: number | null; orgId: number }) {
  const [packData, setPackData] = useState<any>(null);
  const [generating, setGenerating] = useState(false);
  const [declarantName, setDeclarantName] = useState("");
  const [declarantTitle, setDeclarantTitle] = useState("");
  const [humanReviewAcknowledged, setHumanReviewAcknowledged] = useState(false);
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const packMutation = trpc.evidencePack.generate.useMutation({
    onSuccess: (data) => { setPackData(data); setGenerating(false); toast.success("Evidence pack generated"); },
    onError: (err) => { setGenerating(false); toast.error(err.message); },
  });
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Shield className="w-4 h-4 text-purple-600" />
              Compliance Evidence Pack
            </CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <AIGeneratedBadge feature="Evidence Pack" compact />
              <CardDescription>Complete documentation for regulatory submission: scores, article compliance, action plans, and a formal declaration.</CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="text-xs shrink-0 border-purple-300 text-purple-700">Art. 4</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {!assessmentId && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-purple-50 border border-purple-200 text-sm text-purple-700">
            <Shield className="w-4 h-4 shrink-0" />
            <span>Select an assessment using the dropdown above to generate your compliance evidence pack.</span>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">Declarant Name (optional)</label>
            <input type="text" value={declarantName} onChange={(e) => setDeclarantName(e.target.value)} placeholder="e.g. Jane Smith" className="w-full text-sm px-3 py-2 rounded-lg border border-border bg-background focus:outline-none" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">Declarant Title (optional)</label>
            <input type="text" value={declarantTitle} onChange={(e) => setDeclarantTitle(e.target.value)} placeholder="e.g. Chief AI Officer" className="w-full text-sm px-3 py-2 rounded-lg border border-border bg-background focus:outline-none" />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() => { if (!assessmentId || !orgId) return; setGenerating(true); packMutation.mutate({ assessmentId, orgId, declarantName: declarantName || undefined, declarantTitle: declarantTitle || undefined }); }}
            disabled={!assessmentId || generating}
            size="sm"
            variant="outline"
            className="gap-2 border-purple-300 text-purple-700 hover:bg-purple-50"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
            {generating ? "Generating…" : "Generate Evidence Pack"}
          </Button>
          {packData && (
            <>
              {/* EU AI Act Art. 50(4) Human Review Acknowledgement Gate */}
              <div className="w-full rounded-lg border border-amber-200 bg-amber-50 p-3 flex items-start gap-3">
                <input
                  type="checkbox"
                  id="pack-review-ack"
                  checked={humanReviewAcknowledged}
                  onChange={(e) => setHumanReviewAcknowledged(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-amber-400 accent-amber-600 cursor-pointer"
                />
                <label htmlFor="pack-review-ack" className="text-xs text-amber-800 cursor-pointer leading-relaxed">
                  <span className="font-semibold">EU AI Act Art. 50 — Human Review Confirmation</span><br />
                  I confirm this AI-generated evidence pack has been reviewed by a qualified professional before submission to a regulatory authority or formal compliance process.
                </label>
              </div>
              <Button
                variant="outline" size="sm" className="gap-2"
                disabled={!humanReviewAcknowledged}
                onClick={() => downloadJson(packData, `HOCS_EvidencePack_${packData.refNumber ?? "EP"}.json`)}
              >
                <Download className="w-4 h-4" /> Download JSON
              </Button>
              <a
                href={humanReviewAcknowledged ? `/api/pdf/evidence-pack?assessmentId=${assessmentId}&orgId=${orgId}` : "#"}
                download={humanReviewAcknowledged}
                onClick={(e) => { if (!humanReviewAcknowledged) { e.preventDefault(); toast.warning("Please confirm human review before downloading."); } }}
                className={`inline-flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-md border transition-colors ${humanReviewAcknowledged ? "border-purple-300 text-purple-700 hover:bg-purple-50" : "border-border opacity-50 cursor-not-allowed"}`}
              >
                <Download className="w-4 h-4" /> Download PDF
              </a>
              <Button
                variant="outline" size="sm" className="gap-2 border-purple-300 text-purple-700 hover:bg-purple-50"
                disabled={!humanReviewAcknowledged}
                onClick={() => { if (!humanReviewAcknowledged) { toast.warning("Please confirm human review before sending."); return; } setEmailDialogOpen(true); }}
              >
                <Mail className="w-4 h-4" /> Send by Email
              </Button>
            </>
          )}
        </div>
        {assessmentId && (
          <SendByEmailDialog
            open={emailDialogOpen}
            onClose={() => setEmailDialogOpen(false)}
            reportType="evidence_pack"
            assessmentId={assessmentId}
            orgId={orgId}
          />
        )}
        {packData && (
          <div className="rounded-xl border p-4 space-y-3">
            <p className="text-xs font-mono text-muted-foreground">Ref: {packData.refNumber}</p>
            {packData.articleCompliance?.length > 0 && (
              <div className="space-y-1.5">
                {packData.articleCompliance.map((a: any) => (
                  <div key={a.article} className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold">{a.article} — {a.title}</span>
                    <ComplianceStatusBadge status={a.status} />
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-muted-foreground italic">"{packData.declaration?.declarationText?.slice(0, 180)}…"</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
