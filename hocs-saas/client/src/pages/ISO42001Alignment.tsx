/**
 * ISO 42001 Alignment Module
 *
 * Interactive page showing:
 *  1. Overview of ISO/IEC 42001:2023 and its relationship to HOCS
 *  2. AIMS mapping — interactive table of HOCS dimensions → ISO 42001 clauses
 *  3. Certification evidence — assessment documentation structured for certification
 *  4. Conformity pathway — 6-stage journey from baseline to certification
 *
 * Available to all authenticated org members; evidence pack download requires
 * a completed assessment.
 */
import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import {
  HOCS_ISO42001_MAPPING,
  ISO42001_OVERVIEW,
  CONFORMITY_PATHWAY,
  type HOCSDimensionMapping,
} from "@shared/iso42001Mapping";
import {
  Shield, CheckCircle2, AlertCircle, ArrowRight, BookOpen,
  FileText, TrendingUp, Layers, ChevronDown, ChevronRight,
  ExternalLink, Download, Info, Mail
} from "lucide-react";
import { toast } from "sonner";
import { AIGeneratedBadge } from "@/components/AIGeneratedBadge";

const BRAND = {
  navy: "#0F2B3C",
  teal: "#1A7A6D",
  coral: "#E8734A",
};

const DIMENSION_COLORS: Record<string, string> = {
  psychological_safety: "#6366f1",
  growth_orientation: "#10b981",
  adaptive_flexibility: "#f59e0b",
  conscious_ownership: "#3b82f6",
  critical_engagement: "#ef4444",
};

const RELEVANCE_STYLES: Record<string, string> = {
  primary: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-900/20 dark:text-teal-300",
  secondary: "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400",
};

function ScoreGauge({ score, threshold, label }: { score: number; threshold: number; label: string }) {
  const pct = Math.round((score / 50) * 100);
  const thresholdPct = Math.round((threshold / 50) * 100);
  const meetsThreshold = score >= threshold;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className={`font-semibold ${meetsThreshold ? "text-emerald-600" : "text-amber-600"}`}>
          {score.toFixed(1)}/50
        </span>
      </div>
      <div className="relative h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${meetsThreshold ? "bg-emerald-500" : "bg-amber-400"}`}
          style={{ width: `${pct}%` }}
        />
        {/* Threshold marker */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-slate-400"
          style={{ left: `${thresholdPct}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
        <span>0</span>
        <span className="flex items-center gap-0.5">
          <span>Threshold: {threshold}</span>
        </span>
        <span>50</span>
      </div>
    </div>
  );
}

function DimensionMappingCard({ mapping, score }: { mapping: HOCSDimensionMapping; score?: number }) {
  const [expanded, setExpanded] = useState(false);
  const color = DIMENSION_COLORS[mapping.dimension] ?? "#6366f1";
  const meetsThreshold = score !== undefined && score >= mapping.conformityThreshold.score;

  return (
    <Card className="overflow-hidden">
      <button
        className="w-full text-left"
        onClick={() => setExpanded((v) => !v)}
      >
        <CardHeader className="pb-3 pt-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="w-3 h-3 rounded-full shrink-0 mt-0.5"
                style={{ background: color }}
              />
              <div>
                <CardTitle className="text-sm font-semibold" style={{ color: BRAND.navy }}>
                  {mapping.dimensionLabel}
                </CardTitle>
                <CardDescription className="text-xs mt-0.5 line-clamp-2">
                  {mapping.dimensionDescription}
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {score !== undefined && (
                <Badge
                  variant="outline"
                  className={`text-xs ${meetsThreshold
                    ? "text-emerald-700 border-emerald-200 bg-emerald-50"
                    : "text-amber-700 border-amber-200 bg-amber-50"
                  }`}
                >
                  {meetsThreshold ? (
                    <><CheckCircle2 className="h-3 w-3 mr-1" />Conformant</>
                  ) : (
                    <><AlertCircle className="h-3 w-3 mr-1" />Gap</>
                  )}
                </Badge>
              )}
              {expanded
                ? <ChevronDown className="h-4 w-4 text-muted-foreground" />
                : <ChevronRight className="h-4 w-4 text-muted-foreground" />
              }
            </div>
          </div>
        </CardHeader>
      </button>

      {expanded && (
        <CardContent className="pt-0 pb-5 space-y-5">
          {/* Score gauge if available */}
          {score !== undefined && (
            <ScoreGauge
              score={score}
              threshold={mapping.conformityThreshold.score}
              label={`${mapping.dimensionLabel} score`}
            />
          )}

          {/* Conformity rationale */}
          <div
            className="text-xs leading-relaxed p-3 rounded-lg"
            style={{ background: "rgba(26,122,109,0.06)", borderLeft: `3px solid ${BRAND.teal}` }}
          >
            <p className="font-semibold text-xs mb-1" style={{ color: BRAND.teal }}>
              Why this dimension matters for ISO 42001
            </p>
            <p className="text-muted-foreground">{mapping.conformityRationale}</p>
          </div>

          {/* ISO 42001 clauses */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              ISO/IEC 42001:2023 Clauses
            </p>
            <div className="space-y-1.5">
              {mapping.iso42001Clauses.map((clause) => (
                <div
                  key={clause.clause}
                  className="flex items-start gap-2.5 p-2.5 rounded-lg border text-xs"
                  style={{ borderColor: "rgba(0,0,0,0.07)" }}
                >
                  <Badge
                    variant="outline"
                    className={`shrink-0 text-[10px] font-mono ${RELEVANCE_STYLES[clause.relevance]}`}
                  >
                    {clause.clause}
                  </Badge>
                  <div>
                    <p className="font-semibold text-foreground">{clause.title}</p>
                    <p className="text-muted-foreground mt-0.5">{clause.description}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`shrink-0 text-[10px] capitalize ml-auto ${RELEVANCE_STYLES[clause.relevance]}`}
                  >
                    {clause.relevance}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* EU AI Act articles */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              EU AI Act Articles
            </p>
            <div className="space-y-1.5">
              {mapping.euAiActArticles.map((art) => (
                <div
                  key={art.article}
                  className="flex items-start gap-2.5 p-2.5 rounded-lg border text-xs"
                  style={{ borderColor: "rgba(0,0,0,0.07)" }}
                >
                  <Badge
                    variant="outline"
                    className="shrink-0 text-[10px] bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300"
                  >
                    {art.article}
                  </Badge>
                  <div>
                    <p className="font-semibold text-foreground">{art.title}</p>
                    <p className="text-muted-foreground mt-0.5">{art.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Evidence artefacts */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Evidence Artefacts from HOCS
            </p>
            <ul className="space-y-1">
              {mapping.evidenceArtefacts.map((artefact, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-500 shrink-0 mt-0.5" />
                  {artefact}
                </li>
              ))}
            </ul>
          </div>

          {/* Conformity threshold */}
          <div
            className="text-xs p-3 rounded-lg"
            style={{ background: "rgba(99,102,241,0.06)", borderLeft: `3px solid ${color}` }}
          >
            <p className="font-semibold mb-0.5" style={{ color }}>
              Conformity threshold: {mapping.conformityThreshold.score}/50 ({mapping.conformityThreshold.label})
            </p>
            <p className="text-muted-foreground">{mapping.conformityThreshold.description}</p>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

function ConformityPathwayStep({
  step,
  isLast,
  orgId,
}: {
  step: (typeof CONFORMITY_PATHWAY)[0];
  isLast: boolean;
  orgId: number;
}) {
  const [, navigate] = useLocation();
  return (
    <div className="flex gap-4">
      {/* Step number + connector */}
      <div className="flex flex-col items-center">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
          style={{ background: BRAND.teal }}
        >
          {step.stage}
        </div>
        {!isLast && <div className="w-0.5 flex-1 mt-1" style={{ background: "rgba(26,122,109,0.2)" }} />}
      </div>

      {/* Content */}
      <div className={`pb-6 flex-1 ${isLast ? "" : ""}`}>
        <p className="text-sm font-semibold" style={{ color: BRAND.navy }}>
          {step.title}
        </p>
        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
          {step.description}
        </p>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {step.aimsMapping.map((clause) => (
            <Badge
              key={clause}
              variant="outline"
              className="text-[10px] bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-900/20 dark:text-teal-300"
            >
              {clause}
            </Badge>
          ))}
        </div>
        <p className="text-[11px] text-muted-foreground mt-2 flex items-center gap-1">
          <FileText className="h-3 w-3" />
          {step.deliverable}
        </p>
        {/* CTA for stage 1 and 5 */}
        {step.stage === 1 && (
          <Button
            size="sm"
            variant="outline"
            className="mt-2 h-7 text-xs gap-1"
            onClick={() => navigate(`/dashboard/${orgId}/assessments`)}
          >
            View Assessments <ArrowRight className="h-3 w-3" />
          </Button>
        )}
        {step.stage === 5 && (
          <Button
            size="sm"
            variant="outline"
            className="mt-2 h-7 text-xs gap-1"
            onClick={() => navigate(`/dashboard/${orgId}/reports`)}
          >
            Generate Evidence Pack <ArrowRight className="h-3 w-3" />
          </Button>
        )}
      </div>
    </div>
  );
}

export default function ISO42001Alignment() {
  const { orgId } = useParams<{ orgId: string }>();
  const numOrgId = parseInt(orgId ?? "0");
  const [isDownloading, setIsDownloading] = useState(false);
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [emailTo, setEmailTo] = useState("");
  const [emailName, setEmailName] = useState("");
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const emailReportMut = trpc.reports.emailReport.useMutation({
    onSuccess: () => {
      setIsSendingEmail(false);
      setShowEmailDialog(false);
      setEmailTo("");
      setEmailName("");
      toast.success("ISO 42001 Gap Analysis sent successfully.");
    },
    onError: (err: { message: string }) => {
      setIsSendingEmail(false);
      toast.error(`Failed to send: ${err.message}`);
    },
  });

  function handleSendEmail() {
    if (!emailTo || !emailName) {
      toast.error("Please enter a recipient name and email address.");
      return;
    }
    if (!latestAssessmentId) {
      toast.info("Complete an assessment first to send the gap analysis.");
      return;
    }
    setIsSendingEmail(true);
    emailReportMut.mutate({
      reportType: "iso_gap_analysis",
      orgId: numOrgId,
      assessmentId: latestAssessmentId,
      toEmail: emailTo,
      toName: emailName,
    });
  }

  // Fetch the most recent completed assessment's dimension scores
  const assessmentsQ = trpc.assessment.list.useQuery({ orgId: numOrgId });
  const completedAssessments = (assessmentsQ.data ?? []).filter(
    (a) => a.status === "closed" || a.status === "archived"
  );
  const latestAssessmentId = completedAssessments[0]?.id;

  const resultsQ = trpc.assessment.results.useQuery(
    { assessmentId: latestAssessmentId! },
    { enabled: !!latestAssessmentId }
  );

  const dimensionScores = resultsQ.data?.dimensionScores ?? [];
  const scoreByDimension = Object.fromEntries(
    dimensionScores.map((ds) => [ds.dimension, ds.compositeScore])
  );

  // Calculate overall conformity readiness
  const conformantDimensions = HOCS_ISO42001_MAPPING.filter((m) => {
    const score = scoreByDimension[m.dimension];
    return score !== undefined && score >= m.conformityThreshold.score;
  }).length;
  const totalDimensions = HOCS_ISO42001_MAPPING.length;
  const conformityPct = dimensionScores.length > 0
    ? Math.round((conformantDimensions / totalDimensions) * 100)
    : null;

  const gapAnalysisMut = trpc.iso42001GapAnalysis.downloadPdf.useMutation({
    onSuccess: (data: { pdfBase64: string }) => {
      const bytes = Uint8Array.from(atob(data.pdfBase64), (c) => c.charCodeAt(0));
      const blob = new Blob([bytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ISO42001-Gap-Analysis-${new Date().toISOString().slice(0, 10)}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      setIsDownloading(false);
      toast.success("ISO 42001 Gap Analysis PDF downloaded.");
    },
    onError: (err: { message: string }) => {
      setIsDownloading(false);
      toast.error(`PDF generation failed: ${err.message}`);
    },
  });

  function handleDownloadGapAnalysis() {
    if (!latestAssessmentId) {
      toast.info("Complete an assessment first to generate the gap analysis.");
      return;
    }
    setIsDownloading(true);
    gapAnalysisMut.mutate({ orgId: numOrgId, assessmentId: latestAssessmentId });
  }

  return (
    <DashboardLayout orgId={numOrgId}>
      <div className="p-6 max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
              <Shield className="h-6 w-6 text-teal-600" />
              ISO 42001 Alignment
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Interactive mapping of HOCS dimensions to ISO/IEC 42001:2023 AI Management System requirements
              and EU AI Act obligations.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <AIGeneratedBadge feature="ISO 42001 Gap Analysis" compact />
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 text-xs"
              disabled={!latestAssessmentId || isDownloading}
              onClick={handleDownloadGapAnalysis}
              title={latestAssessmentId ? "Download ISO 42001 Gap Analysis PDF" : "Complete an assessment first"}
            >
              <Download className="h-3.5 w-3.5" />
              {isDownloading ? "Generating…" : "Gap Analysis PDF"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 text-xs"
              disabled={!latestAssessmentId}
              onClick={() => setShowEmailDialog(true)}
              title={latestAssessmentId ? "Send ISO 42001 Gap Analysis by email" : "Complete an assessment first"}
            >
              <Mail className="h-3.5 w-3.5" />
              Send by Email
            </Button>
            <a
              href="https://digital-strategy.ec.europa.eu/en/policies/ai-office"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-teal-600 hover:underline shrink-0"
            >
              EU AI Office
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Conformity readiness banner — only shown when scores are available */}
        {conformityPct !== null && (
          <Card
            className="border"
            style={{ borderColor: conformityPct >= 80 ? "#10b981" : conformityPct >= 60 ? "#f59e0b" : "#ef4444" }}
          >
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                    style={{
                      background: conformityPct >= 80 ? "#10b981" : conformityPct >= 60 ? "#f59e0b" : "#ef4444",
                    }}
                  >
                    {conformityPct}%
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: BRAND.navy }}>
                      ISO 42001 Conformity Readiness
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {conformantDimensions} of {totalDimensions} dimensions meet conformity thresholds
                      based on your latest assessment.
                    </p>
                  </div>
                </div>
                <Progress value={conformityPct} className="w-32 h-2 shrink-0" />
              </div>
            </CardContent>
          </Card>
        )}

        {/* No assessment data notice */}
        {!latestAssessmentId && (
          <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20">
            <CardContent className="flex items-center gap-3 pt-4 pb-4">
              <Info className="h-4 w-4 text-amber-600 shrink-0" />
              <p className="text-sm text-amber-800 dark:text-amber-300">
                Complete an assessment to see your ISO 42001 conformity readiness scores mapped to each dimension.
                The mapping framework is available below regardless.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Main tabs */}
        <Tabs defaultValue="mapping">
          <TabsList className="grid grid-cols-3 w-full max-w-lg">
            <TabsTrigger value="mapping" className="text-xs">
              <Layers className="h-3.5 w-3.5 mr-1.5" />
              AIMS Mapping
            </TabsTrigger>
            <TabsTrigger value="evidence" className="text-xs">
              <FileText className="h-3.5 w-3.5 mr-1.5" />
              Evidence
            </TabsTrigger>
            <TabsTrigger value="pathway" className="text-xs">
              <TrendingUp className="h-3.5 w-3.5 mr-1.5" />
              Pathway
            </TabsTrigger>
          </TabsList>

          {/* ── Tab 1: AIMS Mapping ──────────────────────────────────────────── */}
          <TabsContent value="mapping" className="mt-5 space-y-4">
            <Card className="border-teal-100 bg-teal-50/30 dark:bg-teal-950/10">
              <CardContent className="pt-4 pb-4">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  <strong className="text-foreground">ISO/IEC 42001:2023</strong> is the first international
                  standard for AI Management Systems (AIMS). Each HOCS dimension maps to specific clauses and
                  Annex A controls. Expand a dimension to see the full clause mapping, EU AI Act alignment,
                  and the evidence artefacts HOCS generates for certification.
                </p>
              </CardContent>
            </Card>

            <div className="space-y-3">
              {HOCS_ISO42001_MAPPING.map((mapping) => (
                <DimensionMappingCard
                  key={mapping.dimension}
                  mapping={mapping}
                  score={scoreByDimension[mapping.dimension]}
                />
              ))}
            </div>
          </TabsContent>

          {/* ── Tab 2: Certification Evidence ───────────────────────────────── */}
          <TabsContent value="evidence" className="mt-5 space-y-5">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-teal-600" />
                  Certification Evidence Overview
                </CardTitle>
                <CardDescription>
                  {ISO42001_OVERVIEW.hocsContribution}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Key Benefits for ISO 42001 Certification
                  </p>
                  <ul className="space-y-2">
                    {ISO42001_OVERVIEW.keyBenefits.map((benefit, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className="text-sm p-4 rounded-lg"
                  style={{ background: "rgba(26,122,109,0.06)", borderLeft: `3px solid ${BRAND.teal}` }}
                >
                  <p className="font-semibold text-sm mb-1" style={{ color: BRAND.teal }}>
                    Presumption of Conformity
                  </p>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    {ISO42001_OVERVIEW.euAlignment}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Evidence artefacts by dimension */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Evidence Artefacts by Dimension</CardTitle>
                <CardDescription>
                  HOCS generates the following structured evidence artefacts that can be submitted
                  as documentation during an ISO 42001 certification audit.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {HOCS_ISO42001_MAPPING.map((mapping) => {
                  const color = DIMENSION_COLORS[mapping.dimension] ?? "#6366f1";
                  const score = scoreByDimension[mapping.dimension];
                  const meetsThreshold = score !== undefined && score >= mapping.conformityThreshold.score;
                  return (
                    <div key={mapping.dimension} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                        <p className="text-sm font-semibold" style={{ color: BRAND.navy }}>
                          {mapping.dimensionLabel}
                        </p>
                        {score !== undefined && (
                          <Badge
                            variant="outline"
                            className={`text-[10px] ml-auto ${meetsThreshold
                              ? "text-emerald-700 border-emerald-200 bg-emerald-50"
                              : "text-amber-700 border-amber-200 bg-amber-50"
                            }`}
                          >
                            {score.toFixed(1)}/50
                          </Badge>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-4">
                        {mapping.evidenceArtefacts.map((artefact, i) => (
                          <div
                            key={i}
                            className="flex items-start gap-1.5 text-xs text-muted-foreground p-2 rounded border"
                            style={{ borderColor: "rgba(0,0,0,0.06)" }}
                          >
                            <FileText className="h-3 w-3 shrink-0 mt-0.5 text-teal-500" />
                            {artefact}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}

                {/* Download CTA */}
                <div className="pt-2 border-t">
                  <p className="text-xs text-muted-foreground mb-3">
                    Generate a complete evidence pack formatted for ISO 42001 certification submission.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    disabled={!latestAssessmentId}
                    onClick={() => {
                      if (!latestAssessmentId) {
                        toast.info("Complete an assessment first to generate the evidence pack.");
                        return;
                      }
                      window.location.href = `/dashboard/${numOrgId}/reports?assessmentId=${latestAssessmentId}&section=evidence`;
                    }}
                  >
                    <Download className="h-3.5 w-3.5" />
                    {latestAssessmentId ? "Generate Evidence Pack" : "No assessment available"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Tab 3: Conformity Pathway ────────────────────────────────────── */}
          <TabsContent value="pathway" className="mt-5 space-y-5">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-teal-600" />
                  ISO 42001 Certification Pathway
                </CardTitle>
                <CardDescription>
                  A six-stage journey from HOCS baseline assessment to ISO/IEC 42001:2023 certification
                  readiness, with HOCS artefacts mapped to AIMS clauses at each stage.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-0">
                  {CONFORMITY_PATHWAY.map((step, i) => (
                    <ConformityPathwayStep
                      key={step.stage}
                      step={step}
                      isLast={i === CONFORMITY_PATHWAY.length - 1}
                      orgId={numOrgId}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Standard overview */}
            <Card className="border-slate-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Shield className="h-4 w-4 text-teal-600" />
                  About {ISO42001_OVERVIEW.standard}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p className="text-muted-foreground leading-relaxed text-xs">
                  {ISO42001_OVERVIEW.description}
                </p>
                <p className="text-muted-foreground leading-relaxed text-xs">
                  {ISO42001_OVERVIEW.euAlignment}
                </p>
                <a
                  href="https://digital-strategy.ec.europa.eu/en/policies/ai-office"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
                  style={{ color: BRAND.teal }}
                >
                  EU AI Office — AI Act resources
                  <ExternalLink className="h-3 w-3" />
                </a>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Send by Email Dialog */}
      <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" style={{ color: BRAND.teal }} />
              Send ISO 42001 Gap Analysis
            </DialogTitle>
            <DialogDescription>
              The Gap Analysis PDF will be generated and sent as an email attachment.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="iso-email-name">Recipient Name</Label>
              <Input
                id="iso-email-name"
                placeholder="e.g. Jane Smith"
                value={emailName}
                onChange={(e) => setEmailName(e.target.value)}
                disabled={isSendingEmail}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="iso-email-to">Recipient Email</Label>
              <Input
                id="iso-email-to"
                type="email"
                placeholder="jane.smith@example.com"
                value={emailTo}
                onChange={(e) => setEmailTo(e.target.value)}
                disabled={isSendingEmail}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowEmailDialog(false)} disabled={isSendingEmail}>
              Cancel
            </Button>
            <Button
              onClick={handleSendEmail}
              disabled={isSendingEmail || !emailTo || !emailName}
              style={{ backgroundColor: BRAND.teal }}
              className="text-white"
            >
              {isSendingEmail ? "Sending…" : "Send Report"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
