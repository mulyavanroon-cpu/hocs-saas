/**
 * OnboardingChecklist — dismissible "Getting Started" card shown on the Dashboard
 * for new organisations that have not yet completed the core setup steps.
 *
 * Steps:
 *   1. Organisation created          (always true once this card is visible)
 *   2. Invite your team              (memberCount > 1)
 *   3. Run your first assessment     (assessmentCount > 0)
 *   4. Review your results           (hasResults)
 *   5. Create an action plan         (actionPlanCount > 0)
 */
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  Circle,
  Users,
  BarChart3,
  ClipboardList,
  Zap,
  Building2,
  X,
} from "lucide-react";

interface OnboardingChecklistProps {
  orgId: number;
  onDismiss?: () => void;
}

interface Step {
  key: keyof Steps;
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel: string;
  actionPath: string;
}

interface Steps {
  orgCreated: boolean;
  teamInvited: boolean;
  assessmentRun: boolean;
  resultsReviewed: boolean;
  actionPlanCreated: boolean;
}

const STEPS: Step[] = [
  {
    key: "orgCreated",
    icon: <Building2 className="w-4 h-4" />,
    title: "Organisation created",
    description: "Your HOCS workspace is ready to use.",
    actionLabel: "View settings",
    actionPath: "/settings",
  },
  {
    key: "teamInvited",
    icon: <Users className="w-4 h-4" />,
    title: "Invite your team",
    description: "Add colleagues so they can participate in assessments.",
    actionLabel: "Invite members",
    actionPath: "/settings",
  },
  {
    key: "assessmentRun",
    icon: <BarChart3 className="w-4 h-4" />,
    title: "Run your first assessment",
    description: "Deploy the HOCS instrument to measure AI mindset readiness.",
    actionLabel: "Create assessment",
    actionPath: "/assessments/new",
  },
  {
    key: "resultsReviewed",
    icon: <ClipboardList className="w-4 h-4" />,
    title: "Review your results",
    description: "Explore dimensional scores, risk patterns, and AI-generated insights.",
    actionLabel: "View results",
    actionPath: "/assessments",
  },
  {
    key: "actionPlanCreated",
    icon: <Zap className="w-4 h-4" />,
    title: "Create an action plan",
    description: "Turn insights into targeted governance interventions.",
    actionLabel: "Create plan",
    actionPath: "/action-plans",
  },
];

export default function OnboardingChecklist({ orgId, onDismiss }: OnboardingChecklistProps) {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();

  const statusQuery = trpc.org.onboardingStatus.useQuery(
    { orgId },
    { enabled: !!orgId, staleTime: 30_000 }
  );

  const dismissMutation = trpc.org.dismissOnboarding.useMutation({
    onSuccess: () => {
      utils.org.onboardingStatus.invalidate({ orgId });
      onDismiss?.();
    },
  });

  const status = statusQuery.data;

  // Don't render while loading or if dismissed
  if (statusQuery.isLoading || !status || status.dismissed) return null;

  const steps = status.steps as Steps;
  const completedCount = Object.values(steps).filter(Boolean).length;
  const totalCount = STEPS.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);
  const allDone = completedCount === totalCount;

  // Find the first incomplete step for the primary CTA
  const nextStep = STEPS.find((s) => !steps[s.key]);

  return (
    <Card className="border-2 border-[oklch(0.55_0.15_175)] bg-gradient-to-br from-[oklch(0.97_0.02_175)] to-white shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <CardTitle className="text-base font-semibold text-foreground">
                Getting Started
              </CardTitle>
              {allDone ? (
                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 text-xs">
                  Complete
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs text-muted-foreground">
                  {completedCount}/{totalCount} steps
                </Badge>
              )}
            </div>
            <CardDescription className="text-sm">
              {allDone
                ? "You've completed all setup steps — your HOCS workspace is fully configured."
                : "Complete these steps to get the most out of your HOCS governance diagnostic."}
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-foreground flex-shrink-0"
            onClick={() => dismissMutation.mutate({ orgId })}
            disabled={dismissMutation.isPending}
            title="Dismiss checklist"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Progress bar */}
        <div className="mt-3">
          <Progress value={progressPct} className="h-1.5" />
          <p className="text-xs text-muted-foreground mt-1">
            {progressPct}% complete
          </p>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="space-y-2">
          {STEPS.map((step) => {
            const done = steps[step.key];
            return (
              <div
                key={step.key}
                className={`flex items-center gap-3 p-2.5 rounded-lg transition-colors ${
                  done
                    ? "opacity-60"
                    : "bg-white/70 border border-border/50 hover:bg-white"
                }`}
              >
                {/* Completion icon */}
                <div className={`flex-shrink-0 ${done ? "text-emerald-500" : "text-muted-foreground"}`}>
                  {done ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </div>

                {/* Step icon */}
                <div
                  className={`flex-shrink-0 w-7 h-7 rounded-md flex items-center justify-center ${
                    done
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-[oklch(0.92_0.05_175)] text-[oklch(0.45_0.15_175)]"
                  }`}
                >
                  {step.icon}
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${done ? "line-through text-muted-foreground" : "text-foreground"}`}>
                    {step.title}
                  </p>
                  {!done && (
                    <p className="text-xs text-muted-foreground truncate">{step.description}</p>
                  )}
                </div>

                {/* Action button — only on the next incomplete step */}
                {!done && nextStep?.key === step.key && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-shrink-0 h-7 text-xs border-[oklch(0.55_0.15_175)] text-[oklch(0.45_0.15_175)] hover:bg-[oklch(0.92_0.05_175)]"
                    onClick={() => navigate(`/dashboard/${orgId}${step.actionPath}`)}
                  >
                    {step.actionLabel}
                  </Button>
                )}
              </div>
            );
          })}
        </div>

        {/* All done CTA */}
        {allDone && (
          <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Ready to explore advanced features?
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => dismissMutation.mutate({ orgId })}
              disabled={dismissMutation.isPending}
            >
              Dismiss
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
