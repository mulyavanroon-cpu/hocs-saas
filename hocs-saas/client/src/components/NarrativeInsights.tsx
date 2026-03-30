import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, RefreshCw, MessageSquare, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { AIGeneratedBadge } from "@/components/AIGeneratedBadge";

const BRAND = {
  navy: "#0F2B3C",
  teal: "#1A7A6D",
  coral: "#E8734A",
};

interface NarrativeInsightsProps {
  assessmentId: number;
  orgName?: string;
  industry?: string;
  sizeBand?: string;
}

type Theme = {
  theme: string;
  description: string;
  sentiment: "positive" | "neutral" | "concern";
};

function SentimentIcon({ sentiment }: { sentiment: string }) {
  if (sentiment === "positive") return <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />;
  if (sentiment === "concern") return <TrendingDown className="w-3.5 h-3.5 text-red-500" />;
  return <Minus className="w-3.5 h-3.5 text-slate-400" />;
}

export default function NarrativeInsights({
  assessmentId,
  orgName,
  industry,
  sizeBand,
}: NarrativeInsightsProps) {
  const utils = trpc.useUtils();
  const [isGenerating, setIsGenerating] = useState(false);

  const narrativeQ = trpc.insights.getNarrative.useQuery({ assessmentId });

  const generateMutation = trpc.insights.generateNarrative.useMutation({
    onSuccess: () => {
      utils.insights.getNarrative.invalidate({ assessmentId });
      setIsGenerating(false);
    },
    onError: () => {
      setIsGenerating(false);
    },
  });

  const handleGenerate = () => {
    setIsGenerating(true);
    generateMutation.mutate({ assessmentId, orgName, industry, sizeBand });
  };

  const narrative = narrativeQ.data;
  const themes = (narrative?.sectionGThemes as Theme[] | null) ?? [];
  const dimNarratives = (narrative?.dimensionNarratives as Record<string, string> | null) ?? {};

  if (narrativeQ.isLoading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="space-y-3">
            <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
            <div className="h-4 bg-muted rounded animate-pulse w-full" />
            <div className="h-4 bg-muted rounded animate-pulse w-5/6" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2" style={{ color: BRAND.navy }}>
            <Sparkles className="w-4 h-4" style={{ color: BRAND.coral }} />
            AI-Powered Narrative Insights
          </CardTitle>
          <Button
            size="sm"
            variant="outline"
            onClick={handleGenerate}
            disabled={isGenerating || generateMutation.isPending}
            className="text-xs gap-1.5"
            style={{ borderColor: BRAND.teal + "66", color: BRAND.teal }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? "animate-spin" : ""}`} />
            {narrative ? "Regenerate" : "Generate Insights"}
          </Button>
        </div>
        <div className="flex items-center gap-2 mt-1.5">
          <AIGeneratedBadge feature="Narrative Insights" compact />
          <p className="text-xs text-muted-foreground">
            LLM-generated interpretation of your assessment results
          </p>
        </div>
      </CardHeader>
      <CardContent>
        {!narrative && !isGenerating && (
          <div className="text-center py-8">
            <Sparkles className="w-8 h-8 mx-auto mb-3 opacity-30" style={{ color: BRAND.coral }} />
            <p className="text-sm text-muted-foreground mb-4">
              Generate an AI-powered narrative interpretation of your assessment results, including
              dimensional analysis and themes from your team's free-text responses.
            </p>
            <Button
              onClick={handleGenerate}
              style={{ background: BRAND.coral, color: "white" }}
              className="hover:opacity-90"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Insights
            </Button>
          </div>
        )}

        {(isGenerating || generateMutation.isPending) && (
          <div className="text-center py-8">
            <RefreshCw className="w-6 h-6 mx-auto mb-3 animate-spin" style={{ color: BRAND.teal }} />
            <p className="text-sm text-muted-foreground">
              Analysing your results and generating insights…
            </p>
            <p className="text-xs text-muted-foreground mt-1 opacity-60">
              This typically takes 15–30 seconds
            </p>
          </div>
        )}

        {narrative && !isGenerating && (
          <div className="space-y-5">
            {/* Overall narrative */}
            {narrative.overallNarrative && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: BRAND.teal }}>
                  Overall Assessment
                </p>
                <p className="text-sm leading-relaxed" style={{ color: "#374151" }}>
                  {narrative.overallNarrative as string}
                </p>
              </div>
            )}

            {/* Dimension narratives */}
            {Object.keys(dimNarratives).length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: BRAND.teal }}>
                  Dimensional Interpretation
                </p>
                <div className="space-y-2">
                  {Object.entries(dimNarratives).map(([dim, text]) => (
                    <div
                      key={dim}
                      className="flex gap-2 p-2.5 rounded-lg"
                      style={{ background: "rgba(15,43,60,0.04)" }}
                    >
                      <span
                        className="text-xs font-semibold capitalize shrink-0 pt-0.5"
                        style={{ color: BRAND.navy }}
                      >
                        {dim.replace(/_/g, " ")}:
                      </span>
                      <span className="text-xs text-muted-foreground leading-relaxed">{text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section G themes */}
            {themes.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: BRAND.teal }}>
                  <MessageSquare className="w-3.5 h-3.5" />
                  Themes from Your Team
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {themes.map((t: Theme, i: number) => (
                    <div
                      key={i}
                      className="rounded-lg p-3 border"
                      style={{ borderColor: "rgba(15,43,60,0.1)" }}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <SentimentIcon sentiment={t.sentiment} />
                        <span className="text-xs font-semibold" style={{ color: BRAND.navy }}>
                          {t.theme}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{t.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {narrative.generatedAt && (
              <p className="text-xs text-muted-foreground opacity-60 text-right">
                Generated{" "}
                {new Date(narrative.generatedAt as unknown as string).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
