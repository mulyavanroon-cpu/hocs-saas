import { useState } from "react";
import { useParams, useLocation } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { Sparkles, BookOpen, Lightbulb, MessageSquare, RefreshCw, AlertCircle, TrendingUp, TrendingDown, Minus, Clock, Zap, Target } from "lucide-react";
import { toast } from "sonner";
import { AIGeneratedBadge } from "@/components/AIGeneratedBadge";

const DIMENSION_LABELS: Record<string, string> = {
  psychological_safety: "Psychological Safety",
  growth_orientation: "Growth Orientation",
  adaptive_flexibility: "Adaptive Flexibility",
  conscious_ownership: "Conscious Ownership",
  critical_engagement: "Critical Engagement",
};

const PRIORITY_COLOURS: Record<string, string> = {
  high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

const SENTIMENT_COLOURS: Record<string, string> = {
  positive: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
  neutral: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  concern: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const EFFORT_ICONS: Record<string, React.ReactNode> = {
  low: <Zap className="h-3.5 w-3.5 text-green-500" />,
  medium: <Target className="h-3.5 w-3.5 text-amber-500" />,
  high: <TrendingUp className="h-3.5 w-3.5 text-red-500" />,
};

const TIMEFRAME_LABELS: Record<string, string> = {
  immediate: "Immediate",
  "30_days": "30 days",
  "60_days": "60 days",
  "90_days": "90 days",
};

export default function AIInsights() {
  const { orgId } = useParams<{ orgId: string }>();
  const [, navigate] = useLocation();
  const numOrgId = parseInt(orgId ?? "0");

  const [selectedAssessmentId, setSelectedAssessmentId] = useState<number | null>(null);
  const [narrativeData, setNarrativeData] = useState<any>(null);
  const [recommendationsData, setRecommendationsData] = useState<any>(null);
  const [reflectionsData, setReflectionsData] = useState<any>(null);
  const [generatingNarrative, setGeneratingNarrative] = useState(false);
  const [generatingRecs, setGeneratingRecs] = useState(false);
  const [analysingReflections, setAnalysingReflections] = useState(false);

  const { data: org } = trpc.org.get.useQuery({ orgId: numOrgId });
  const { data: assessments } = trpc.assessment.list.useQuery({ orgId: numOrgId });

  // Filter to completed assessments only
  const completedAssessments = assessments?.filter((a) => a.status === "closed" || a.status === "archived") ?? [];

  // Cached narrative for selected assessment
  const { data: cachedNarrative } = trpc.insights.getNarrative.useQuery(
    { assessmentId: selectedAssessmentId! },
    { enabled: !!selectedAssessmentId }
  );

  const generateNarrativeMutation = trpc.insights.generateNarrative.useMutation({
    onSuccess: (data) => {
      setNarrativeData(data);
      toast.success("AI narrative generated successfully.");
    },
    onError: () => toast.error("Failed to generate narrative. Please try again."),
  });

  const generateRecsMutation = trpc.insights.generateRecommendations.useMutation({
    onSuccess: (data) => {
      setRecommendationsData(data);
      toast.success("Personalised recommendations generated.");
    },
    onError: () => toast.error("Failed to generate recommendations. Please try again."),
  });

  const analyseReflectionsMutation = trpc.insights.analyseReflections.useMutation({
    onSuccess: (data) => {
      setReflectionsData(data);
      if (data.message) toast.info(data.message);
      else toast.success("Reflective analysis complete.");
    },
    onError: () => toast.error("Failed to analyse reflections. Please try again."),
  });

  const handleGenerateNarrative = async () => {
    if (!selectedAssessmentId) return;
    setGeneratingNarrative(true);
    try {
      await generateNarrativeMutation.mutateAsync({
        assessmentId: selectedAssessmentId,
        orgName: org?.name ?? undefined,
        industry: org?.industry ?? undefined,
        sizeBand: org?.sizeBand ?? undefined,
      });
    } finally {
      setGeneratingNarrative(false);
    }
  };

  const handleGenerateRecs = async () => {
    if (!selectedAssessmentId) return;
    setGeneratingRecs(true);
    try {
      await generateRecsMutation.mutateAsync({
        assessmentId: selectedAssessmentId,
        orgName: org?.name ?? undefined,
        industry: org?.industry ?? undefined,
        sizeBand: org?.sizeBand ?? undefined,
        subscriptionTier: org?.subscriptionTier ?? undefined,
      });
    } finally {
      setGeneratingRecs(false);
    }
  };

  const handleAnalyseReflections = async () => {
    if (!selectedAssessmentId) return;
    setAnalysingReflections(true);
    try {
      await analyseReflectionsMutation.mutateAsync({ assessmentId: selectedAssessmentId });
    } finally {
      setAnalysingReflections(false);
    }
  };

  const activeNarrative = narrativeData ?? cachedNarrative;

  return (
    <DashboardLayout orgId={numOrgId}>
      <div className="p-6 space-y-6 max-w-5xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-violet-500" />
              AI Insights Engine
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              LLM-powered narrative interpretation, personalised recommendations, and reflective response analysis.
            </p>
          </div>
        </div>

        {/* Assessment selector */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Select Assessment</CardTitle>
            <CardDescription>Choose a completed assessment to analyse.</CardDescription>
          </CardHeader>
          <CardContent>
            {completedAssessments.length === 0 ? (
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <AlertCircle className="h-4 w-4" />
                No completed assessments found. Complete an assessment to unlock AI insights.
              </div>
            ) : (
              <Select
                value={selectedAssessmentId?.toString() ?? ""}
                onValueChange={(v) => {
                  setSelectedAssessmentId(parseInt(v));
                  setNarrativeData(null);
                  setRecommendationsData(null);
                  setReflectionsData(null);
                }}
              >
                <SelectTrigger className="max-w-sm">
                  <SelectValue placeholder="Select a completed assessment…" />
                </SelectTrigger>
                <SelectContent>
                  {completedAssessments.map((a) => (
                    <SelectItem key={a.id} value={a.id.toString()}>
                      {a.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>

        {selectedAssessmentId && (
          <Tabs defaultValue="narrative" className="space-y-4">
            <TabsList className="grid grid-cols-3 w-full max-w-lg">
              <TabsTrigger value="narrative" className="gap-1.5">
                <BookOpen className="h-4 w-4" />
                Narrative
              </TabsTrigger>
              <TabsTrigger value="recommendations" className="gap-1.5">
                <Lightbulb className="h-4 w-4" />
                Recommendations
              </TabsTrigger>
              <TabsTrigger value="reflections" className="gap-1.5">
                <MessageSquare className="h-4 w-4" />
                Reflections
              </TabsTrigger>
            </TabsList>

            {/* ── Narrative Tab ── */}
            <TabsContent value="narrative" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-violet-500" />
                        Intelligent Interpretation
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <AIGeneratedBadge feature="AI Insights" compact />
                        <CardDescription>
                          AI-generated narrative explaining assessment results in context.
                        </CardDescription>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleGenerateNarrative}
                      disabled={generatingNarrative}
                      className="gap-1.5"
                    >
                      {generatingNarrative ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      {activeNarrative ? "Regenerate" : "Generate"}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!activeNarrative && !generatingNarrative && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Sparkles className="h-10 w-10 mx-auto mb-3 opacity-30" />
                      <p className="text-sm">Click "Generate" to produce an AI-powered narrative for this assessment.</p>
                    </div>
                  )}
                  {generatingNarrative && (
                    <div className="text-center py-8 text-muted-foreground">
                      <RefreshCw className="h-8 w-8 mx-auto mb-3 animate-spin opacity-50" />
                      <p className="text-sm">Generating narrative… this may take 10–20 seconds.</p>
                    </div>
                  )}
                  {activeNarrative && !generatingNarrative && (
                    <>
                      {/* Overall narrative */}
                      <div className="bg-violet-50 dark:bg-violet-950/30 rounded-lg p-4 border border-violet-200 dark:border-violet-800">
                        <h3 className="text-sm font-semibold text-violet-800 dark:text-violet-300 mb-2">Overall Assessment Narrative</h3>
                        <p className="text-sm leading-relaxed text-foreground">{activeNarrative.overallNarrative}</p>
                      </div>

                      {/* Per-dimension narratives */}
                      {activeNarrative.dimensionNarratives && Object.keys(activeNarrative.dimensionNarratives).length > 0 && (
                        <div className="space-y-2">
                          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Dimension Interpretations</h3>
                          {Object.entries(activeNarrative.dimensionNarratives as Record<string, string>).map(([dim, text]) => (
                            <div key={dim} className="flex gap-3 p-3 rounded-lg bg-muted/40">
                              <div className="w-1 rounded-full bg-violet-400 flex-shrink-0" />
                              <div>
                                <span className="text-xs font-semibold text-muted-foreground block mb-0.5">
                                  {DIMENSION_LABELS[dim] ?? dim}
                                </span>
                                <p className="text-sm">{text}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {activeNarrative.generatedAt && (
                        <p className="text-xs text-muted-foreground text-right">
                          Generated {new Date(activeNarrative.generatedAt).toLocaleString()}
                        </p>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* ── Recommendations Tab ── */}
            <TabsContent value="recommendations" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Lightbulb className="h-4 w-4 text-amber-500" />
                        Personalised Recommendations
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <AIGeneratedBadge feature="AI Recommendations" compact />
                        <CardDescription>
                          AI-generated interventions calibrated to your organisation's score patterns, size, and industry.
                        </CardDescription>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleGenerateRecs}
                      disabled={generatingRecs}
                      className="gap-1.5"
                    >
                      {generatingRecs ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      {recommendationsData ? "Regenerate" : "Generate"}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {!recommendationsData && !generatingRecs && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Lightbulb className="h-10 w-10 mx-auto mb-3 opacity-30" />
                      <p className="text-sm">Click "Generate" to produce personalised intervention recommendations.</p>
                    </div>
                  )}
                  {generatingRecs && (
                    <div className="text-center py-8 text-muted-foreground">
                      <RefreshCw className="h-8 w-8 mx-auto mb-3 animate-spin opacity-50" />
                      <p className="text-sm">Generating recommendations… this may take 15–25 seconds.</p>
                    </div>
                  )}
                  {recommendationsData && !generatingRecs && (
                    <>
                      {recommendationsData.recommendations.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No recommendations generated. Please try again.</p>
                      ) : (
                        recommendationsData.recommendations.map((rec: any, i: number) => (
                          <div key={i} className="border rounded-lg p-4 space-y-2 hover:bg-muted/30 transition-colors">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-sm font-semibold leading-snug">{rec.title}</h4>
                              <Badge className={`text-xs flex-shrink-0 ${PRIORITY_COLOURS[rec.priority] ?? ""}`}>
                                {rec.priority} priority
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground leading-relaxed">{rec.description}</p>
                            <div className="flex flex-wrap gap-2 pt-1">
                              {rec.dimension && (
                                <span className="inline-flex items-center gap-1 text-xs bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 rounded px-2 py-0.5">
                                  {DIMENSION_LABELS[rec.dimension] ?? rec.dimension}
                                </span>
                              )}
                              {rec.timeframe && (
                                <span className="inline-flex items-center gap-1 text-xs bg-muted text-muted-foreground rounded px-2 py-0.5">
                                  <Clock className="h-3 w-3" />
                                  {TIMEFRAME_LABELS[rec.timeframe] ?? rec.timeframe}
                                </span>
                              )}
                              {rec.effort && (
                                <span className="inline-flex items-center gap-1 text-xs bg-muted text-muted-foreground rounded px-2 py-0.5">
                                  {EFFORT_ICONS[rec.effort]}
                                  {rec.effort} effort
                                </span>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                      {recommendationsData.generatedAt && (
                        <p className="text-xs text-muted-foreground text-right pt-1">
                          Generated {new Date(recommendationsData.generatedAt).toLocaleString()}
                        </p>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* ── Reflections Tab ── */}
            <TabsContent value="reflections" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-teal-500" />
                        Reflective Response Analysis
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <AIGeneratedBadge feature="Reflective Analysis" compact />
                        <CardDescription>
                          NLP analysis of free-text Section G responses identifying themes, sentiment patterns, and organisational concerns.
                        </CardDescription>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleAnalyseReflections}
                      disabled={analysingReflections}
                      className="gap-1.5"
                    >
                      {analysingReflections ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      {reflectionsData ? "Re-analyse" : "Analyse"}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!reflectionsData && !analysingReflections && (
                    <div className="text-center py-8 text-muted-foreground">
                      <MessageSquare className="h-10 w-10 mx-auto mb-3 opacity-30" />
                      <p className="text-sm">Click "Analyse" to run NLP theme analysis on Section G free-text responses.</p>
                      <p className="text-xs mt-1 opacity-70">Requires at least 5 free-text responses.</p>
                    </div>
                  )}
                  {analysingReflections && (
                    <div className="text-center py-8 text-muted-foreground">
                      <RefreshCw className="h-8 w-8 mx-auto mb-3 animate-spin opacity-50" />
                      <p className="text-sm">Analysing reflective responses… this may take 15–30 seconds.</p>
                    </div>
                  )}
                  {reflectionsData && !analysingReflections && (
                    <>
                      {reflectionsData.message && (
                        <div className="flex items-center gap-2 text-sm text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 rounded-lg p-3 border border-amber-200 dark:border-amber-800">
                          <AlertCircle className="h-4 w-4 flex-shrink-0" />
                          {reflectionsData.message}
                        </div>
                      )}

                      {reflectionsData.sentimentSummary && (
                        <div className="bg-muted/40 rounded-lg p-4 space-y-2">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-semibold">Overall Sentiment</h3>
                            <Badge className={SENTIMENT_COLOURS[reflectionsData.sentimentSummary.overall] ?? ""}>
                              {reflectionsData.sentimentSummary.overall}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {reflectionsData.sentimentSummary.summary}
                          </p>
                          <div className="flex gap-4 pt-1">
                            <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                              <TrendingUp className="h-3.5 w-3.5" />
                              {reflectionsData.sentimentSummary.positivePercent}% positive
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
                              <TrendingDown className="h-3.5 w-3.5" />
                              {reflectionsData.sentimentSummary.concernPercent}% concern
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Minus className="h-3.5 w-3.5" />
                              {reflectionsData.responseCount} responses analysed
                            </div>
                          </div>
                        </div>
                      )}

                      {reflectionsData.themes?.length > 0 && (
                        <div className="space-y-2">
                          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Key Themes</h3>
                          {reflectionsData.themes.map((theme: any, i: number) => (
                            <div key={i} className="border rounded-lg p-3 space-y-1.5">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold">{theme.theme}</span>
                                <Badge className={`text-xs ${SENTIMENT_COLOURS[theme.sentiment] ?? ""}`}>
                                  {theme.sentiment}
                                </Badge>
                                <span className="text-xs text-muted-foreground ml-auto">{theme.frequency} frequency</span>
                              </div>
                              <p className="text-sm text-muted-foreground">{theme.description}</p>
                              {theme.exampleQuote && (
                                <blockquote className="text-xs italic text-muted-foreground border-l-2 border-muted pl-2">
                                  "{theme.exampleQuote}"
                                </blockquote>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {reflectionsData.concerns?.length > 0 && (
                          <div className="space-y-2">
                            <h3 className="text-sm font-semibold text-red-600 dark:text-red-400 flex items-center gap-1.5">
                              <AlertCircle className="h-3.5 w-3.5" />
                              Organisational Concerns
                            </h3>
                            <ul className="space-y-1">
                              {reflectionsData.concerns.map((c: string, i: number) => (
                                <li key={i} className="text-sm text-muted-foreground flex items-start gap-1.5">
                                  <span className="text-red-400 mt-0.5">•</span>
                                  {c}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {reflectionsData.positives?.length > 0 && (
                          <div className="space-y-2">
                            <h3 className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                              <TrendingUp className="h-3.5 w-3.5" />
                              Positive Signals
                            </h3>
                            <ul className="space-y-1">
                              {reflectionsData.positives.map((p: string, i: number) => (
                                <li key={i} className="text-sm text-muted-foreground flex items-start gap-1.5">
                                  <span className="text-emerald-400 mt-0.5">•</span>
                                  {p}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </DashboardLayout>
  );
}
