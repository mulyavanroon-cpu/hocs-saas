import { useState, useEffect, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ChevronRight, ChevronLeft, CheckCircle2, Save, ShieldCheck, Globe } from "lucide-react";
import { BRAND_ASSETS, BRAND_COLORS, BRAND_COPY } from "@shared/brand";
import { toast } from "sonner";
import { HOCS_INSTRUMENT, DIMENSION_META, HocsItem } from "@shared/hocsInstrument";
import { useTranslation } from "react-i18next";
import i18n, { SUPPORTED_LANGUAGES, type LanguageCode } from "@/i18n";

const HOCS_SECTIONS = HOCS_INSTRUMENT;
const SECTION_NAMES: Record<string, string> = {
  B: "Psychological Safety",
  C: "Growth Orientation",
  D: "Adaptive Flexibility",
  E: "Conscious Ownership",
  F: "Critical Engagement",
  G: "Reflective Questions",
};
const SECTION_DESCRIPTIONS: Record<string, string> = {
  B: "Rate how much you agree with each statement about your workplace environment.",
  C: "Rate how much you agree with each statement about learning and development.",
  D: "Rate how much you agree with each statement about adapting to change.",
  E: "Rate how much you agree with each statement about personal accountability.",
  F: "Rate how much you agree with each statement about critical thinking and AI scrutiny.",
  G: "These open-ended questions provide richer context for your organisation's results.",
};

// These are computed at render time using t() — see getLikertLabels / getFreqLabels helpers below
const LIKERT_LABELS_EN = [
  { value: 1, label: "Strongly Disagree" },
  { value: 2, label: "Disagree" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Agree" },
  { value: 5, label: "Strongly Agree" },
];

const FREQ_LABELS_EN = [
  { value: 1, label: "Never" },
  { value: 2, label: "Rarely" },
  { value: 3, label: "Sometimes" },
  { value: 4, label: "Often" },
  { value: 5, label: "Always" },
];

const SECTIONS_ORDER = ["B", "C", "D", "E", "F", "G"] as const;

export default function AssessmentTake() {
  const { assessmentId, token } = useParams<{ assessmentId: string; token: string }>();
  const [, navigate] = useLocation();
  const assessmentIdNum = parseInt(assessmentId ?? "0");
  const { t } = useTranslation();
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>("en");

  // Change i18n language when user selects a different language
  const handleLanguageChange = (lang: LanguageCode) => {
    setSelectedLanguage(lang);
    i18n.changeLanguage(lang);
  };

  // Translated Likert / frequency labels (re-computed when language changes)
  const getLikertLabels = () => [
    { value: 1, label: t("assessment.responseScale.1", "Strongly disagree") },
    { value: 2, label: t("assessment.responseScale.2", "Disagree") },
    { value: 3, label: t("assessment.responseScale.3", "Neither agree nor disagree") },
    { value: 4, label: t("assessment.responseScale.4", "Agree") },
    { value: 5, label: t("assessment.responseScale.5", "Strongly agree") },
  ];
  const getFreqLabels = () => [
    { value: 1, label: t("assessment.responseScale.1", "Never") },
    { value: 2, label: t("assessment.responseScale.2", "Rarely") },
    { value: 3, label: t("assessment.responseScale.3", "Sometimes") },
    { value: 4, label: t("assessment.responseScale.4", "Often") },
    { value: 5, label: t("assessment.responseScale.5", "Always") },
  ];

  // Section A demographics
  const [demographics, setDemographics] = useState({
    primaryRole: "",
    function: "",
    industry: "",
    orgSize: "",
    aiUsageLevel: "",
    aiGovernanceFramework: "",
  });

  // Responses per section
  const [sectionResponses, setSectionResponses] = useState<Record<string, Record<string, number>>>({
    B: {}, C: {}, D: {}, E: {}, F: {}
  });
  const [sectionGResponses, setSectionGResponses] = useState<Record<string, string>>({});
  const [currentSectionIdx, setCurrentSectionIdx] = useState(-1); // -1 = demographics
  const [startTime] = useState(Date.now());
  const [submitted, setSubmitted] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const instrumentQuery = trpc.assessment.getInstrument.useQuery(
    { assessmentId: assessmentIdNum, respondentToken: token ?? "" },
    { enabled: !!assessmentIdNum && !!token }
  );

  const saveResponseMutation = trpc.response.save.useMutation({
    onSuccess: () => setLastSaved(new Date()),
    onError: (err: any) => toast.error("Save failed: " + err.message),
  });

  const instrument = instrumentQuery.data;

  const currentSection = currentSectionIdx >= 0 ? SECTIONS_ORDER[currentSectionIdx] : null;
  const isLastSection = currentSectionIdx === SECTIONS_ORDER.length - 1;
  const isFirstSection = currentSectionIdx === -1;

  // Compute total items dynamically from the instrument (5 sections × 14 Likert + 5 Section G = 75)
  const totalItems = Object.values(HOCS_SECTIONS).reduce((sum, items) => sum + items.length, 0);
  const answeredItems = Object.values(sectionResponses).reduce((sum, sec) => sum + Object.keys(sec).length, 0) + Object.keys(sectionGResponses).length;
  const progressPct = currentSectionIdx < 0 ? 5 : Math.round(((currentSectionIdx + 1) / SECTIONS_ORDER.length) * 90) + 5;

  const handleLikertChange = (sectionKey: string, itemId: string, value: number) => {
    setSectionResponses((prev) => ({
      ...prev,
      [sectionKey]: { ...prev[sectionKey], [itemId]: value },
    }));
  };

  const handleSave = useCallback(async (status: "in_progress" | "completed" = "in_progress") => {
    if (!instrument) return;
    saveResponseMutation.mutate({
      assessmentId: assessmentIdNum,
      respondentToken: token ?? "",
      orgId: instrument.assessment.orgId,
      primaryRole: demographics.primaryRole || undefined,
      function: demographics.function || undefined,
      industry: demographics.industry || undefined,
      orgSize: demographics.orgSize || undefined,
      aiUsageLevel: demographics.aiUsageLevel || undefined,
      aiGovernanceFramework: demographics.aiGovernanceFramework || undefined,
      sectionB: Object.keys(sectionResponses.B).length > 0 ? sectionResponses.B : undefined,
      sectionC: Object.keys(sectionResponses.C).length > 0 ? sectionResponses.C : undefined,
      sectionD: Object.keys(sectionResponses.D).length > 0 ? sectionResponses.D : undefined,
      sectionE: Object.keys(sectionResponses.E).length > 0 ? sectionResponses.E : undefined,
      sectionF: Object.keys(sectionResponses.F).length > 0 ? sectionResponses.F : undefined,
      sectionG: Object.keys(sectionGResponses).length > 0 ? sectionGResponses : undefined,
      currentSection: currentSection ?? "A",
      status,
      completionTimeSeconds: Math.round((Date.now() - startTime) / 1000),
    });
  }, [instrument, sectionResponses, sectionGResponses, demographics, currentSection, assessmentIdNum, token, startTime]);

  const handleNext = async () => {
    if (currentSectionIdx < 0) {
      // Validate demographics
      if (!demographics.primaryRole || !demographics.aiUsageLevel) {
        toast.error("Please complete your role and AI usage level before continuing.");
        return;
      }
      setCurrentSectionIdx(0);
      return;
    }

    const sec = SECTIONS_ORDER[currentSectionIdx];
    if (sec !== "G") {
      const items = HOCS_SECTIONS[sec as keyof typeof HOCS_SECTIONS] ?? [];
      const answered = Object.keys(sectionResponses[sec] ?? {}).length;
      if (answered < items.length) {
        toast.error(`Please answer all ${items.length} questions in this section.`);
        return;
      }
    }

    await handleSave("in_progress");

    if (isLastSection) {
      await handleSave("completed");
      setSubmitted(true);
    } else {
      setCurrentSectionIdx((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setCurrentSectionIdx((prev) => Math.max(-1, prev - 1));
  };

  // Scroll to top whenever the section changes (fires after React re-renders the new content)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentSectionIdx]);

  if (instrumentQuery.isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6" style={{ background: BRAND_COLORS.navyDark }}>
        <img
          src={BRAND_ASSETS.hocsWordmarkTransparentDark}
          alt="HOCS"
          className="h-12 w-auto"
        />
        <div className="animate-spin w-8 h-8 border-2 border-t-transparent rounded-full" style={{ borderColor: BRAND_COLORS.coral, borderTopColor: "transparent" }} />
      </div>
    );
  }

  if (!instrument || instrumentQuery.isError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4" style={{ background: BRAND_COLORS.navyDark }}>
        <img
          src={BRAND_ASSETS.hocsWordmarkTransparentDark}
          alt="HOCS"
          className="h-12 w-auto mb-8"
        />
        <div className="text-center max-w-md">
          <h2 className="text-xl font-semibold mb-2" style={{ color: BRAND_COLORS.textLight }}>Assessment Not Found</h2>
          <p style={{ color: BRAND_COLORS.textMuted }}>This assessment link may be invalid or expired. Please contact your administrator.</p>
          <p className="text-sm mt-4" style={{ color: BRAND_COLORS.textMuted }}>
            <a href={`mailto:${BRAND_COPY.tracEmail}`} className="underline hover:opacity-80">{BRAND_COPY.tracEmail}</a>
          </p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col" style={{ background: BRAND_COLORS.navyDark }}>
        {/* Branded header */}
        <div className="border-b" style={{ borderColor: "rgba(255,255,255,0.10)" }}>
          <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
            <img
              src={BRAND_ASSETS.hocsWordmarkTransparentDark}
              alt="HOCS"
              className="h-8 w-auto"
            />
          </div>
        </div>

        {/* Thank-you card */}
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full text-center">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: "rgba(26,122,109,0.20)", border: "2px solid rgba(26,122,109,0.50)" }}
            >
              <CheckCircle2 className="w-10 h-10" style={{ color: BRAND_COLORS.tealFull }} />
            </div>
            <h2 className="text-3xl font-wordmark mb-3" style={{ color: BRAND_COLORS.textLight }}>
              Thank You!
            </h2>
            <p className="text-lg mb-2" style={{ color: BRAND_COLORS.textMuted }}>
              Your responses have been recorded.
            </p>
            <p className="text-sm mb-8" style={{ color: BRAND_COLORS.textMuted }}>
              Your input contributes to your organisation's AI governance readiness profile.
              Results will be available to your administrators once sufficient responses have been collected.
            </p>

            {/* The Responsible AI Center branding — light variant on dark navy */}
            <div className="pt-6 border-t" style={{ borderColor: "rgba(255,255,255,0.10)" }}>
              <img
                src={BRAND_ASSETS.tracHorizontalDark}
                alt="The Responsible AI Center"
                className="h-6 w-auto mx-auto mb-2 opacity-70"
              />
              <p className="text-xs" style={{ color: BRAND_COLORS.textMuted }}>
                <a href={`mailto:${BRAND_COPY.tracEmail}`} className="hover:underline">{BRAND_COPY.tracEmail}</a>
              </p>
            </div>
          </div>
        </div>

        {/* Coral accent bar */}
        <div style={{ height: "4px", background: BRAND_COLORS.coral }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "#F4F6F8" }}>
      {/* ── Branded sticky header ─────────────────────────────────────────── */}
      <div className="sticky top-0 z-40 shadow-sm" style={{ background: BRAND_COLORS.navyDark }}>
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2.5">
            {/* HOCS logo — transparent-dark wordmark on dark navy header */}
            <img
              src={BRAND_ASSETS.hocsWordmarkTransparentDark}
              alt="HOCS — Human Oversight Capacity System"
              className="h-9 w-auto"
            />

            {/* Right side: save indicator + section badge */}
            <div className="flex items-center gap-3">
              {lastSaved && (
                <span className="text-xs flex items-center gap-1" style={{ color: BRAND_COLORS.textMuted }}>
                  <Save className="w-3 h-3" />
                  Saved {lastSaved.toLocaleTimeString()}
                </span>
              )}
              <Badge
                variant="outline"
                className="text-xs border-white/20"
                style={{ color: BRAND_COLORS.textMuted, background: "rgba(255,255,255,0.08)" }}
              >
                {currentSectionIdx < 0 ? "Introduction" : `Section ${SECTIONS_ORDER[currentSectionIdx]} of F`}
              </Badge>
            </div>
          </div>

          {/* Progress bar — coral fill on dark track */}
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.12)" }}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%`, background: BRAND_COLORS.coral }}
            />
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Demographics / Section A */}
        {currentSectionIdx < 0 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              {/* Language selector — top right of intro */}
              <div className="flex justify-end mb-4">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-muted-foreground" />
                  <Select value={selectedLanguage} onValueChange={(v) => handleLanguageChange(v as LanguageCode)}>
                    <SelectTrigger className="w-40 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <SelectItem key={lang.code} value={lang.code} className="text-xs">
                          {lang.flag} {lang.nativeLabel}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {/* Trust badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4 text-xs font-medium" style={{ background: "rgba(26,122,109,0.10)", color: BRAND_COLORS.tealFull, border: `1px solid rgba(26,122,109,0.25)` }}>
                <ShieldCheck className="w-3.5 h-3.5" />
                {t("assessment.startSubtitle", "Confidential · Anonymised · EU AI Act Article 4 Compliant")}
              </div>
              <h1 className="text-3xl font-display text-foreground mb-3">{instrument.assessment.title}</h1>
              <p className="text-muted-foreground max-w-xl mx-auto">
                {t("assessment.startTitle", "This assessment measures your organisation's AI mindset readiness across five dimensions. It takes approximately 15 minutes to complete. Your responses are confidential.")}
              </p>
            </div>

            <Card>
              <CardContent className="pt-6 space-y-5">
                <h2 className="font-semibold text-foreground">Section A: About You</h2>
                <p className="text-sm text-muted-foreground">This information helps us provide meaningful segment comparisons. All data is anonymised.</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Primary Role *</Label>
                    <Select value={demographics.primaryRole} onValueChange={(v) => setDemographics((d) => ({ ...d, primaryRole: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="individual_contributor">Individual Contributor</SelectItem>
                        <SelectItem value="team_lead">Team Lead / Supervisor</SelectItem>
                        <SelectItem value="middle_manager">Middle Manager</SelectItem>
                        <SelectItem value="senior_leader">Senior Leader / Director</SelectItem>
                        <SelectItem value="c_suite">C-Suite / Executive</SelectItem>
                        <SelectItem value="board">Board Member</SelectItem>
                        <SelectItem value="specialist">Specialist / Expert</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Function / Department</Label>
                    <Select value={demographics.function} onValueChange={(v) => setDemographics((d) => ({ ...d, function: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select function" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="technology">Technology / IT</SelectItem>
                        <SelectItem value="operations">Operations</SelectItem>
                        <SelectItem value="finance">Finance</SelectItem>
                        <SelectItem value="hr">Human Resources</SelectItem>
                        <SelectItem value="legal_compliance">Legal / Compliance / Risk</SelectItem>
                        <SelectItem value="marketing">Marketing / Communications</SelectItem>
                        <SelectItem value="sales">Sales / Business Development</SelectItem>
                        <SelectItem value="strategy">Strategy / Innovation</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>AI Usage Level *</Label>
                    <Select value={demographics.aiUsageLevel} onValueChange={(v) => setDemographics((d) => ({ ...d, aiUsageLevel: v }))}>
                      <SelectTrigger><SelectValue placeholder="How often do you use AI tools?" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="never">Never</SelectItem>
                        <SelectItem value="rarely">Rarely (a few times a year)</SelectItem>
                        <SelectItem value="occasionally">Occasionally (monthly)</SelectItem>
                        <SelectItem value="regularly">Regularly (weekly)</SelectItem>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="core_workflow">Core part of my workflow</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>AI Governance Framework</Label>
                    <Select value={demographics.aiGovernanceFramework} onValueChange={(v) => setDemographics((d) => ({ ...d, aiGovernanceFramework: v }))}>
                      <SelectTrigger><SelectValue placeholder="Awareness level" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unaware">Not aware of any framework</SelectItem>
                        <SelectItem value="aware_not_applied">Aware but not applied</SelectItem>
                        <SelectItem value="partially_applied">Partially applied</SelectItem>
                        <SelectItem value="fully_applied">Fully applied</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Sections B-F: Likert items */}
        {currentSection && currentSection !== "G" && (() => {
          const items = HOCS_SECTIONS[currentSection as keyof typeof HOCS_SECTIONS] ?? [];
          const sectionKey = currentSection.toLowerCase() as "b" | "c" | "d" | "e" | "f";
          const sectionI18nMap: Record<string, string> = { B: "sectionB", C: "sectionC", D: "sectionD", E: "sectionE", F: "sectionF" };
          const sectionI18nKey = sectionI18nMap[currentSection];
          const sectionName = sectionI18nKey
            ? t(`assessment.${sectionI18nKey}.title`, SECTION_NAMES[currentSection as keyof typeof SECTION_NAMES] ?? currentSection)
            : (SECTION_NAMES[currentSection as keyof typeof SECTION_NAMES] ?? currentSection);
          const sectionDesc = sectionI18nKey
            ? t(`assessment.${sectionI18nKey}.intro`, SECTION_DESCRIPTIONS[currentSection as keyof typeof SECTION_DESCRIPTIONS] ?? "")
            : (SECTION_DESCRIPTIONS[currentSection as keyof typeof SECTION_DESCRIPTIONS] ?? "");
          return (
            <div className="space-y-6">
              <div className="mb-6">
                <Badge variant="outline" className="mb-2">Section {currentSection}</Badge>
                <h2 className="text-2xl font-display text-foreground">{sectionName}</h2>
                {sectionDesc && <p className="text-muted-foreground mt-2">{sectionDesc}</p>}
              </div>

              <div className="space-y-4">
                {(items as HocsItem[]).map((item, idx: number) => {
                  const labels = item.type === "behavioural" ? getFreqLabels() : getLikertLabels();
                  const selected = sectionResponses[currentSection]?.[item.id];
                  return (
                    <Card key={item.id} className={`transition-all ${selected ? "border-primary/30 bg-primary/2" : ""}`}>
                      <CardContent className="pt-5 pb-5">
                        <p className="text-sm font-medium text-foreground mb-4">
                          <span className="text-muted-foreground mr-2">{idx + 1}.</span>
                          {item.statement}
                        </p>
                        {item.type === "behavioural" && (
                          <p className="text-xs text-muted-foreground mb-3 italic">How frequently do you do this?</p>
                        )}
                        <div className="grid grid-cols-5 gap-2">
                          {labels.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => handleLikertChange(currentSection, item.id, opt.value)}
                              className={`flex flex-col items-center gap-1.5 p-2 rounded-lg border-2 transition-all text-center ${
                                selected === opt.value
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border hover:border-primary/50 hover:bg-muted"
                              }`}
                            >
                              <span className="text-lg font-bold">{opt.value}</span>
                              <span className="text-[10px] leading-tight">{opt.label}</span>
                            </button>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Section G: Reflective questions */}
        {currentSection === "G" && (() => {
          const gItems = HOCS_SECTIONS.G ?? [];
          return (
            <div className="space-y-6">
              <div className="mb-6">
                <Badge variant="outline" className="mb-2">Section G</Badge>
                <h2 className="text-2xl font-display text-foreground">Reflective Questions</h2>
                <p className="text-muted-foreground mt-2">These open-ended questions help provide richer context. Responses are optional but valuable.</p>
              </div>
              <div className="space-y-4">
                {(gItems as Array<{ id: string; statement: string }>).map((item, idx: number) => (
                  <Card key={item.id}>
                    <CardContent className="pt-5 pb-5">
                      <Label className="text-sm font-medium text-foreground mb-3 block">
                        <span className="text-muted-foreground mr-2">{idx + 1}.</span>
                        {item.statement}
                        <span className="text-muted-foreground ml-1">(optional)</span>
                      </Label>
                      <Textarea
                        value={sectionGResponses[item.id] ?? ""}
                        onChange={(e) => setSectionGResponses((prev) => ({ ...prev, [item.id]: e.target.value }))}
                        placeholder="Share your thoughts..."
                        rows={3}
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
          <Button variant="outline" onClick={handleBack} disabled={isFirstSection}>
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>

          <div className="text-center">
            {currentSectionIdx >= 0 && (() => {
              const sec = SECTIONS_ORDER[currentSectionIdx];
              const sectionItems = HOCS_SECTIONS[sec as keyof typeof HOCS_SECTIONS] ?? [];
              const sectionAnswered = sec === "G"
                ? Object.keys(sectionGResponses).length
                : Object.keys(sectionResponses[sec] ?? {}).length;
              const sectionLabel = SECTION_NAMES[sec] ?? `Section ${sec}`;
              // Section index label: B=1, C=2 ... G=6 out of 6
              const sectionNum = SECTIONS_ORDER.indexOf(sec) + 1;
              const totalSections = SECTIONS_ORDER.length;
              return (
                <>
                  <div className="text-xs font-medium" style={{ color: BRAND_COLORS.tealFull }}>
                    Section {sectionNum} of {totalSections} — {sectionLabel}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {sectionAnswered} of {sectionItems.length} answered
                  </div>
                </>
              );
            })()}
          </div>

          <Button
            onClick={handleNext}
            disabled={saveResponseMutation.isPending}
            className="hover:opacity-90"
            style={{ background: BRAND_COLORS.coral, color: "white" }}
          >
            {isLastSection ? (
              <>Submit <CheckCircle2 className="w-4 h-4 ml-1" /></>
            ) : (
              <>Next <ChevronRight className="w-4 h-4 ml-1" /></>
            )}
          </Button>
        </div>
      </div>

      {/* ── Branded footer ───────────────────────────────────────────────── */}
      <footer style={{ background: BRAND_COLORS.navyDark }}>
        <div className="max-w-3xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* The Responsible AI Center logo — light variant on dark navy footer */}
          <img
            src={BRAND_ASSETS.tracHorizontalDark}
            alt="The Responsible AI Center"
            className="h-6 w-auto opacity-80"
          />
          <p className="text-xs text-center sm:text-right" style={{ color: BRAND_COLORS.textMuted }}>
            {BRAND_COPY.tracTagline} ·{" "}
            <a href={`mailto:${BRAND_COPY.tracEmail}`} className="hover:underline" style={{ color: BRAND_COLORS.textMuted }}>
              {BRAND_COPY.tracEmail}
            </a>
          </p>
        </div>
        <div style={{ height: "3px", background: BRAND_COLORS.coral }} />
      </footer>
    </div>
  );
}
