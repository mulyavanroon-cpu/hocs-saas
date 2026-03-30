/**
 * AIInterpretationCard
 *
 * Collapsible card for the Assessment Results page that surfaces:
 *  1. AI-generated narrative interpretation (2 paragraphs)
 *  2. Top 3 personalised LLM recommendations
 *
 * Content is lazy-loaded on demand — nothing is fetched until the user
 * expands the card and clicks "Generate Interpretation".
 */
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import {
  ChevronDown, Sparkles, RefreshCw, Zap, Target, TrendingUp,
  Clock, ArrowRight
} from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";

const BRAND = {
  navy: "#0F2B3C",
  teal: "#1A7A6D",
  coral: "#E8734A",
};

const PRIORITY_STYLES: Record<string, string> = {
  high:   "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800",
  medium: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800",
  low:    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800",
};

const TIMEFRAME_LABELS: Record<string, string> = {
  immediate: "Immediate",
  "30_days": "30 days",
  "60_days": "60 days",
  "90_days": "90 days",
};

const EFFORT_ICONS: Record<string, React.ReactNode> = {
  low:    <Zap className="h-3 w-3 text-emerald-500" />,
  medium: <Target className="h-3 w-3 text-amber-500" />,
  high:   <TrendingUp className="h-3 w-3 text-red-500" />,
};

interface Props {
  assessmentId: number;
  orgId: number;
  orgName?: string;
  industry?: string;
  sizeBand?: string;
  subscriptionTier?: string;
}

export default function AIInterpretationCard({
  assessmentId,
  orgId,
  orgName,
  industry,
  sizeBand,
  subscriptionTier,
}: Props) {
  const [, navigate] = useLocation();
  const [open, setOpen] = useState(false);
  const [narrativeData, setNarrativeData] = useState<any>(null);
  const [recsData, setRecsData] = useState<any>(null);
  const [generatingNarrative, setGeneratingNarrative] = useState(false);
  const [generatingRecs, setGeneratingRecs] = useState(false);

  // Check if a cached narrative already exists
  const { data: cachedNarrative, isLoading: narrativeLoading } = trpc.insights.getNarrative.useQuery(
    { assessmentId },
    { enabled: !!assessmentId && open }
  );

  const generateNarrativeMutation = trpc.insights.generateNarrative.useMutation({
    onSuccess: (data) => {
      setNarrativeData(data);
      setGeneratingNarrative(false);
      toast.success("AI narrative generated.");
    },
    onError: () => {
      setGeneratingNarrative(false);
      toast.error("Failed to generate narrative. Please try again.");
    },
  });

  const generateRecsMutation = trpc.insights.generateRecommendations.useMutation({
    onSuccess: (data) => {
      setRecsData(data);
      setGeneratingRecs(false);
      toast.success("Personalised recommendations ready.");
    },
    onError: () => {
      setGeneratingRecs(false);
      toast.error("Failed to generate recommendations. Please try again.");
    },
  });

  const narrative = narrativeData ?? cachedNarrative;
  const hasNarrative = !!narrative?.overallNarrative;
  const hasRecs = recsData?.recommendations?.length > 0;
  const isGenerating = generatingNarrative || generatingRecs;

  function handleGenerate() {
    setGeneratingNarrative(true);
    setGeneratingRecs(true);
    generateNarrativeMutation.mutate({ assessmentId, orgName, industry, sizeBand });
    generateRecsMutation.mutate({ assessmentId, orgName, industry, sizeBand, subscriptionTier });
  }

  function handleRegenerate() {
    setNarrativeData(null);
    setRecsData(null);
    handleGenerate();
  }

  const topRecs = (recsData?.recommendations ?? []).slice(0, 3);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      {/* ── Trigger bar ─────────────────────────────────────────────────── */}
      <CollapsibleTrigger asChild>
        <button
          className="w-full flex items-center justify-between px-5 py-3.5 rounded-xl border bg-card hover:bg-muted/40 transition-colors text-left"
          style={{ borderColor: "rgba(232,115,74,0.35)" }}
        >
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4" style={{ color: BRAND.coral }} />
            <span className="text-sm font-semibold" style={{ color: BRAND.navy }}>
              AI Interpretation
            </span>
            {hasNarrative && (
              <span
                className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                style={{ background: "rgba(26,122,109,0.12)", color: BRAND.teal }}
              >
                Ready
              </span>
            )}
            {!hasNarrative && !narrativeLoading && (
              <span
                className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                style={{ background: "rgba(232,115,74,0.12)", color: BRAND.coral }}
              >
                Generate
              </span>
            )}
          </div>
          <ChevronDown
            className="w-4 h-4 text-muted-foreground transition-transform duration-200"
            style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
          />
        </button>
      </CollapsibleTrigger>

      {/* ── Expanded content ─────────────────────────────────────────────── */}
      <CollapsibleContent className="mt-2">
        <Card className="border" style={{ borderColor: "rgba(232,115,74,0.20)" }}>
          <CardHeader className="pb-3 pt-4">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2" style={{ color: BRAND.navy }}>
                <Sparkles className="h-4 w-4" style={{ color: BRAND.coral }} />
                AI Interpretation &amp; Recommendations
              </CardTitle>
              {hasNarrative && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRegenerate}
                  disabled={isGenerating}
                  className="h-7 px-2 text-xs text-muted-foreground"
                >
                  <RefreshCw className={`h-3 w-3 mr-1 ${isGenerating ? "animate-spin" : ""}`} />
                  Regenerate
                </Button>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-5 pb-5">
            {/* ── Loading skeleton ─────────────────────────────────────── */}
            {narrativeLoading && (
              <div className="space-y-2.5">
                <div className="h-3.5 bg-muted rounded animate-pulse w-full" />
                <div className="h-3.5 bg-muted rounded animate-pulse w-5/6" />
                <div className="h-3.5 bg-muted rounded animate-pulse w-4/5" />
              </div>
            )}

            {/* ── Generate prompt ──────────────────────────────────────── */}
            {!narrativeLoading && !hasNarrative && (
              <div className="flex flex-col items-center gap-3 py-4 text-center">
                <Sparkles className="h-8 w-8 opacity-30" style={{ color: BRAND.coral }} />
                <p className="text-sm text-muted-foreground max-w-sm">
                  Generate an AI-powered interpretation of your assessment results, including a narrative
                  summary and personalised recommendations tailored to your organisation's profile.
                </p>
                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  size="sm"
                  style={{ background: BRAND.coral, color: "white" }}
                  className="hover:opacity-90"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                      Generating…
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                      Generate AI Interpretation
                    </>
                  )}
                </Button>
              </div>
            )}

            {/* ── Narrative ────────────────────────────────────────────── */}
            {hasNarrative && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Narrative Interpretation
                </p>
                <div
                  className="text-sm leading-relaxed rounded-lg p-4"
                  style={{ background: "rgba(26,122,109,0.06)", borderLeft: `3px solid ${BRAND.teal}` }}
                >
                  {narrative.overallNarrative.split("\n\n").map((para: string, i: number) => (
                    <p key={i} className={i > 0 ? "mt-3" : ""}>
                      {para}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* ── Generating recs spinner ───────────────────────────────── */}
            {hasNarrative && generatingRecs && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                Generating personalised recommendations…
              </div>
            )}

            {/* ── Top 3 recommendations ────────────────────────────────── */}
            {hasRecs && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Top 3 Recommendations
                </p>
                {topRecs.map((rec: any, i: number) => (
                  <div
                    key={i}
                    className="rounded-lg border p-3.5 space-y-1.5"
                    style={{ borderColor: "rgba(0,0,0,0.08)" }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold leading-snug" style={{ color: BRAND.navy }}>
                        {rec.title}
                      </p>
                      <Badge
                        variant="outline"
                        className={`shrink-0 text-[10px] capitalize border ${PRIORITY_STYLES[rec.priority] ?? ""}`}
                      >
                        {rec.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {rec.description}
                    </p>
                    <div className="flex items-center gap-3 pt-0.5">
                      <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {TIMEFRAME_LABELS[rec.timeframe] ?? rec.timeframe}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        {EFFORT_ICONS[rec.effort]}
                        {rec.effort} effort
                      </span>
                    </div>
                  </div>
                ))}

                {/* Link to full AI Insights page */}
                <button
                  onClick={() => navigate(`/dashboard/${orgId}/insights`)}
                  className="flex items-center gap-1.5 text-xs font-medium mt-1 hover:underline"
                  style={{ color: BRAND.teal }}
                >
                  View all 5 recommendations and theme analysis
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      </CollapsibleContent>
    </Collapsible>
  );
}
