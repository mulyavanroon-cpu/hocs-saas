/**
 * WelcomeTour — a multi-step guided overlay shown to users who joined via
 * a platform invitation. Displayed once per user on their first dashboard visit.
 *
 * Tour completion is stored in localStorage keyed by user ID so it only
 * appears once and is never shown again after dismissal.
 */
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  BarChart3,
  ClipboardList,
  FileText,
  Zap,
  MessageSquare,
  ArrowRight,
  X,
  CheckCircle2,
} from "lucide-react";
import { BRAND_ASSETS } from "@shared/brand";

interface TourStep {
  icon: React.ReactNode;
  title: string;
  description: string;
  highlight?: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    icon: <CheckCircle2 className="w-10 h-10" style={{ color: "#E8734A" }} />,
    title: "Welcome to HOCS",
    description:
      "You've been invited to the Human Oversight Capacity System platform. HOCS helps your organisation measure and improve the human and behavioural foundations of responsible AI governance.",
    highlight: "Let's take a quick tour so you can get started with confidence.",
  },
  {
    icon: <ClipboardList className="w-10 h-10" style={{ color: "#1A7A6D" }} />,
    title: "Start with the assessment",
    description:
      "The HOCS assessment is a 50-item practitioner instrument covering five governance dimensions. It takes around 15–20 minutes and generates your organisation's AI Readiness Score.",
    highlight: "Find it under Assessments in the left sidebar.",
  },
  {
    icon: <BarChart3 className="w-10 h-10" style={{ color: "#1A7A6D" }} />,
    title: "Explore your dashboard",
    description:
      "After completing an assessment, your dashboard shows a dimensional radar chart, risk pattern alerts, benchmarking percentiles, and trend analysis across pulse surveys.",
    highlight: "Your overview is always one click away from the Dashboard.",
  },
  {
    icon: <Zap className="w-10 h-10" style={{ color: "#E8734A" }} />,
    title: "Act on your results",
    description:
      "The Action Plans section provides a prioritised intervention library grouped by governance dimension. You can assign tasks, set due dates, and track progress over time.",
    highlight: "Find Action Plans in the sidebar under your organisation.",
  },
  {
    icon: <FileText className="w-10 h-10" style={{ color: "#1A7A6D" }} />,
    title: "Generate compliance reports",
    description:
      "The Reports section lets you download an EU AI Act Article 4 compliance PDF, an executive summary, and a full evidence pack — ready to share with your board or auditors.",
    highlight: "Access Reports from the sidebar at any time.",
  },
  {
    icon: <MessageSquare className="w-10 h-10" style={{ color: "#E8734A" }} />,
    title: "Get support",
    description:
      "If you have questions, use the Support page to submit a ticket. Our team at The Responsible AI Center typically responds within one business day.",
    highlight: "You're all set — let's get started!",
  },
];

function getTourKey(userId: number) {
  return `hocs_welcome_tour_done_${userId}`;
}

export function WelcomeTour() {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!user) return;
    const key = getTourKey(user.id);
    const done = localStorage.getItem(key);
    if (!done) {
      // Small delay so the dashboard has time to render first
      const t = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(t);
    }
  }, [user]);

  function dismiss() {
    if (user) localStorage.setItem(getTourKey(user.id), "1");
    setVisible(false);
  }

  function next() {
    if (step < TOUR_STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      dismiss();
    }
  }

  function prev() {
    setStep((s) => Math.max(0, s - 1));
  }

  if (!visible) return null;

  const current = TOUR_STEPS[step];
  const isLast = step === TOUR_STEPS.length - 1;
  const progress = ((step + 1) / TOUR_STEPS.length) * 100;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(15, 43, 60, 0.85)", backdropFilter: "blur(4px)" }}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden"
        style={{ background: "#fff" }}
      >
        {/* Header bar */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ background: "#0F2B3C" }}
        >
          <img
              src={BRAND_ASSETS.hocsWordmarkTransparentDark}
              alt="HOCS"
              className="h-7"
            />
          <button
            onClick={dismiss}
            className="text-white/50 hover:text-white transition-colors"
            aria-label="Skip tour"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-slate-100">
          <div
            className="h-1 transition-all duration-500"
            style={{ width: `${progress}%`, background: "#E8734A" }}
          />
        </div>

        {/* Content */}
        <div className="px-8 py-8 space-y-5">
          {/* Step counter */}
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Step {step + 1} of {TOUR_STEPS.length}
          </p>

          {/* Icon + title */}
          <div className="flex items-start gap-4">
            <div className="shrink-0 mt-0.5">{current.icon}</div>
            <div>
              <h2 className="text-xl font-bold" style={{ color: "#0F2B3C" }}>
                {current.title}
              </h2>
            </div>
          </div>

          {/* Description */}
          <p className="text-slate-600 leading-relaxed text-sm">{current.description}</p>

          {/* Highlight callout */}
          {current.highlight && (
            <div
              className="rounded-lg px-4 py-3 text-sm font-medium"
              style={{ background: "#F0FDF4", color: "#15803D", border: "1px solid #BBF7D0" }}
            >
              {current.highlight}
            </div>
          )}

          {/* Step dots */}
          <div className="flex items-center justify-center gap-1.5 pt-2">
            {TOUR_STEPS.map((_, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                className="rounded-full transition-all duration-200"
                style={{
                  width: i === step ? 20 : 8,
                  height: 8,
                  background: i === step ? "#E8734A" : "#E2E8F0",
                }}
                aria-label={`Go to step ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between px-8 py-5 border-t"
          style={{ borderColor: "#F1F5F9" }}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={step === 0 ? dismiss : prev}
            className="text-slate-400 hover:text-slate-600"
          >
            {step === 0 ? "Skip tour" : "Back"}
          </Button>

          <Button
            size="sm"
            onClick={next}
            className="flex items-center gap-2 font-semibold"
            style={{ background: "#E8734A", color: "#fff" }}
          >
            {isLast ? (
              <>
                <CheckCircle2 className="w-4 h-4" /> Get started
              </>
            ) : (
              <>
                Next <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Utility: call this after a successful invite acceptance to ensure the
 * welcome tour fires on the next dashboard load (clears any stale "done" flag).
 */
export function resetWelcomeTour(userId: number) {
  localStorage.removeItem(getTourKey(userId));
}
