/**
 * Advisory Services Catalogue
 *
 * Maps each advisory service to the HOCS dimension scores and risk patterns that
 * trigger it — so the platform identifies the need and the advisory practice
 * delivers the solution.
 *
 * Four value stages:
 *   6.1 Value Identification — Contextual Validation, AI System Governance Mapping
 *   6.2 Value Quantification — Executive Business Case Development
 *   6.3 Value Realisation — Intervention Design & Implementation, Leadership Coaching
 *   6.4 Value Sustainment — Annual Governance Health Check
 */

import { useState } from "react";
import { useParams } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { BRAND_COLORS } from "@shared/brand";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  FileText,
  History,
  Lightbulb,
  MapPin,
  RefreshCw,
  Shield,
  Target,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { RISK_PATTERN_META } from "@shared/scoring";

// ── Types ─────────────────────────────────────────────────────────────────────

interface Service {
  id: string;
  stage: string;
  stageCode: string;
  stageColor: string;
  stageIcon: React.ReactNode;
  title: string;
  subtitle: string;
  description: string;
  trigger: string;
  triggerPatterns: string[];
  deliverables: string[];
  duration: string;
  icon: React.ReactNode;
}

// ── Service catalogue data ────────────────────────────────────────────────────

const SERVICES: Service[] = [
  {
    id: "contextual-validation",
    stage: "Value Identification",
    stageCode: "6.1",
    stageColor: BRAND_COLORS.tealFull,
    stageIcon: <MapPin className="h-4 w-4" />,
    title: "Contextual Validation and Deep-Dive",
    subtitle: "8–12 semi-structured stakeholder interviews",
    description:
      "When HOCS reveals complex, cross-dimensional governance patterns, quantitative scores alone cannot tell the full story. This service deploys structured qualitative research to validate the platform's findings, surface the organisational dynamics behind the numbers, and produce a prioritised opportunity map that connects assessment data to strategic action.",
    trigger:
      "Platform assessment reveals complex governance patterns requiring human interpretation, or cross-dimensional risk patterns are detected (e.g., Silent Automation combined with Diffused Passivity).",
    triggerPatterns: [
      "Silent Automation risk pattern detected",
      "Diffused Passivity risk pattern detected",
      "Two or more dimensions scoring below 111 (Developing range)",
      "High variance between business unit segments",
    ],
    deliverables: [
      "Prioritised Opportunity Map — ranked governance gaps with organisational context",
      "Cross-Dimensional Risk Profile Report — validated interpretation of HOCS risk patterns",
      "Stakeholder Segment Analysis — how governance readiness varies by role, function, and seniority",
    ],
    duration: "2–3 weeks",
    icon: <Target className="h-6 w-6" />,
  },
  {
    id: "ai-system-governance-mapping",
    stage: "Value Identification",
    stageCode: "6.1",
    stageColor: BRAND_COLORS.tealFull,
    stageIcon: <MapPin className="h-4 w-4" />,
    title: "AI System Governance Mapping",
    subtitle: "Deployment-context readiness analysis",
    description:
      "Organisations deploying multiple AI systems face a compound governance challenge: workforce readiness varies not just across dimensions but across deployment contexts. This service maps HOCS's five-dimension profile to each AI system in scope, identifies where readiness gaps create the highest deployment risk, and produces an EU AI Act risk classification for each system.",
    trigger:
      "Organisation has multiple AI systems in deployment or planned deployment, and needs to understand where governance readiness gaps create the highest risk relative to specific AI use cases.",
    triggerPatterns: [
      "Multiple AI systems in active deployment",
      "Adaptive Flexibility score below 140 with new AI deployments planned",
      "Critical Engagement score below 111 in teams operating high-risk AI systems",
      "EU AI Act Article 9 risk management obligations apply",
    ],
    deliverables: [
      "AI System–Readiness Matrix — each system mapped against the five HOCS dimensions",
      "Priority Deployment Risk Register — ranked by readiness gap × deployment risk",
      "EU AI Act Risk Classification Mapping — each system classified against Annex III and Article 6",
    ],
    duration: "1–2 weeks",
    icon: <Shield className="h-6 w-6" />,
  },
  {
    id: "executive-business-case",
    stage: "Value Quantification",
    stageCode: "6.2",
    stageColor: BRAND_COLORS.coral,
    stageIcon: <BarChart3 className="h-4 w-4" />,
    title: "Executive Business Case Development",
    subtitle: "Investment justification with scenario modelling",
    description:
      "HOCS's automated cost-of-failure estimates provide a starting point for quantifying the financial exposure created by governance gaps. This service develops a full business case for governance investment — translating dimension scores and risk patterns into financial scenarios, and building the decision brief that leadership teams need to commit resources to remediation.",
    trigger:
      "Platform's automated cost-of-failure estimates reveal significant financial exposure, or leadership requires investment justification before approving a governance improvement programme.",
    triggerPatterns: [
      "Overall readiness score below 140 (Emerging range)",
      "Conscious Ownership below 111 in decision-making roles",
      "Board or executive team requesting ROI evidence for governance investment",
      "Regulatory enforcement risk identified in EU AI Act Article 4 compliance report",
    ],
    deliverables: [
      "Cost-of-Failure Analysis Report — quantified exposure from each identified governance gap",
      "Intervention Business Case with Scenario Models — conservative, base, and optimistic ROI projections",
      "Executive Decision Brief — one-page summary for board or C-suite approval",
    ],
    duration: "1–2 weeks",
    icon: <TrendingUp className="h-6 w-6" />,
  },
  {
    id: "intervention-design",
    stage: "Value Realisation",
    stageCode: "6.3",
    stageColor: "#7C3AED",
    stageIcon: <Zap className="h-4 w-4" />,
    title: "Intervention Design and Implementation",
    subtitle: "Phased organisational change programme",
    description:
      "HOCS's action plan library provides evidence-based intervention recommendations, but complex governance transformation requires organisational change expertise to implement effectively. This service designs and supports the delivery of a phased intervention programme — combining structural, developmental, and cultural change levers to address the specific dimension gaps identified in the assessment.",
    trigger:
      "Platform action plans require organisational change expertise to implement, or the complexity and scale of identified gaps exceed the organisation's self-service capability.",
    triggerPatterns: [
      "Three or more dimensions below 140 (Emerging range)",
      "Frozen Governance or Lonely Vigilance risk pattern detected",
      "Action plans stalled after two or more review cycles",
      "ISO 42001 certification preparation requires documented implementation evidence",
    ],
    deliverables: [
      "Phased Implementation Roadmap — 90-day, 6-month, and 12-month milestones with dependencies",
      "Intervention Protocol Library (customised) — organisation-specific adaptations of HOCS's standard intervention library",
      "Accountability Matrix (RACI) — clear ownership for every governance improvement action",
      "Change Enabler Checklist — conditions required for each intervention to succeed",
    ],
    duration: "3–8 weeks",
    icon: <ClipboardList className="h-6 w-6" />,
  },
  {
    id: "leadership-coaching",
    stage: "Value Realisation",
    stageCode: "6.3",
    stageColor: "#7C3AED",
    stageIcon: <Zap className="h-4 w-4" />,
    title: "Leadership Coaching Programme",
    subtitle: "Individual and group leadership development",
    description:
      "When HOCS reveals low Psychological Safety scores linked to leadership behaviours, no structural intervention will be sufficient without addressing the leadership dynamics that create the conditions for — or against — responsible AI governance. This programme combines individual coaching with group workshop facilitation to build the leadership behaviours that enable governance to function.",
    trigger:
      "Assessment reveals low Psychological Safety scores (below 111) that are linked to leadership behaviours, or Critical Engagement is suppressed across the organisation despite adequate technical literacy.",
    triggerPatterns: [
      "Psychological Safety below 111 (Developing range)",
      "Lonely Vigilance risk pattern detected",
      "High variance in Psychological Safety between senior and junior respondents",
      "Critical Engagement below 111 despite adequate AI literacy scores",
    ],
    deliverables: [
      "Individual Development Plans — personalised coaching objectives for each participating leader",
      "Group Workshop Series (4–6 sessions) — facilitated sessions on AI governance leadership behaviours",
      "Leadership Behaviour Assessment — pre/post measurement of target behaviours",
      "Post-Programme Impact Measurement — HOCS pulse survey at 3 and 6 months post-programme",
    ],
    duration: "3–6 months",
    icon: <Users className="h-6 w-6" />,
  },
  {
    id: "annual-health-check",
    stage: "Value Sustainment",
    stageCode: "6.4",
    stageColor: "#059669",
    stageIcon: <RefreshCw className="h-4 w-4" />,
    title: "Annual Governance Health Check",
    subtitle: "Comprehensive annual reassessment and review",
    description:
      "Responsible AI governance is not a project with an end date — it is an ongoing organisational capability that requires continuous monitoring and periodic comprehensive review. The Annual Governance Health Check combines a full HOCS reassessment with expert analysis of progress against the previous year's action plan, updated opportunity mapping, and strategic recommendations for the year ahead.",
    trigger:
      "Annual comprehensive reassessment is due, or leading indicators from quarterly pulse surveys detect governance degradation that warrants a full diagnostic review.",
    triggerPatterns: [
      "12 months since last full HOCS assessment",
      "Pulse survey trend showing consistent decline in any dimension",
      "Significant organisational change (merger, new AI system deployment, leadership change)",
      "ISO 42001 surveillance audit or recertification due",
    ],
    deliverables: [
      "Annual Progress Report — year-on-year comparison of all five dimensions with trend analysis",
      "Updated Opportunity Map — revised prioritisation based on current scores and organisational context",
      "Governance Integration Review — assessment of how governance has been embedded in operational processes",
      "Learning Capture Documentation — structured record of what worked, what didn't, and why",
    ],
    duration: "2–3 weeks",
    icon: <RefreshCw className="h-6 w-6" />,
  },
];

const STAGE_ORDER = [
  { code: "6.1", label: "Value Identification", color: BRAND_COLORS.tealFull, description: "Understand the full picture before committing to action." },
  { code: "6.2", label: "Value Quantification", color: BRAND_COLORS.coral, description: "Build the business case for governance investment." },
  { code: "6.3", label: "Value Realisation", color: "#7C3AED", description: "Design and implement targeted governance improvements." },
  { code: "6.4", label: "Value Sustainment", color: "#059669", description: "Maintain and continuously improve governance capability." },
];

// ── Demo Request Modal ────────────────────────────────────────────────────────

function ServiceEnquiryModal({
  service,
  open,
  onClose,
}: {
  service: Service | null;
  open: boolean;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    organisation: "",
    role: "",
    message: "",
  });

  const requestDemo = trpc.demo.request.useMutation({
    onSuccess: () => {
      toast.success(
        "Enquiry sent. We'll be in touch within one business day."
      );
      onClose();
      setForm({ name: "", email: "", organisation: "", role: "", message: "" });
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Discuss this service</DialogTitle>
          <DialogDescription>
            {service
              ? `Tell us about your organisation and we'll arrange a conversation about ${service.title}.`
              : "Tell us about your organisation and we'll be in touch within one business day."}
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4 mt-2"
          onSubmit={(e) => {
            e.preventDefault();
            requestDemo.mutate({
              ...form,
              message: service
                ? `[Advisory: ${service.title}]\n\n${form.message}`
                : form.message,
            });
          }}
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="adv-name">Name *</Label>
              <Input
                id="adv-name"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="adv-email">Work email *</Label>
              <Input
                id="adv-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="you@organisation.com"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="adv-org">Organisation</Label>
              <Input
                id="adv-org"
                value={form.organisation}
                onChange={(e) => setForm((f) => ({ ...f, organisation: e.target.value }))}
                placeholder="Your organisation"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="adv-role">Role</Label>
              <Input
                id="adv-role"
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                placeholder="e.g. Chief Compliance Officer"
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="adv-message">What are you hoping to achieve?</Label>
            <Textarea
              id="adv-message"
              rows={3}
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              placeholder="Describe your governance challenge or what you'd like to discuss..."
            />
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={requestDemo.isPending}
            style={{ background: BRAND_COLORS.coral, color: "white" }}
          >
            {requestDemo.isPending ? "Sending..." : "Send Enquiry"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Service Card ──────────────────────────────────────────────────────────────

function ServiceCard({
  service,
  onEnquire,
}: {
  service: Service;
  onEnquire: (s: Service) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className="border overflow-hidden hover:shadow-md transition-all">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
              style={{ background: service.stageColor + "18", color: service.stageColor }}
            >
              {service.icon}
            </div>
            <div>
              <CardTitle className="text-base leading-snug">{service.title}</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">{service.subtitle}</p>
            </div>
          </div>
          <Badge
            className="shrink-0 text-xs"
            style={{
              background: service.stageColor + "18",
              color: service.stageColor,
              border: `1px solid ${service.stageColor}40`,
            }}
          >
            <Calendar className="h-3 w-3 mr-1" />
            {service.duration}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          {service.description}
        </p>

        {/* Trigger condition */}
        <div
          className="rounded-lg p-3 border-l-4"
          style={{
            background: service.stageColor + "0D",
            borderLeftColor: service.stageColor,
          }}
        >
          <div className="flex items-center gap-1.5 mb-1.5">
            <AlertTriangle className="h-3.5 w-3.5" style={{ color: service.stageColor }} />
            <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: service.stageColor }}>
              When this service is indicated
            </p>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{service.trigger}</p>
        </div>

        {/* HOCS trigger patterns */}
        <div>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            {expanded ? "Hide" : "Show"} HOCS trigger signals ({service.triggerPatterns.length})
          </button>

          {expanded && (
            <ul className="mt-2 space-y-1">
              {service.triggerPatterns.map((pattern, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <span
                    className="mt-0.5 h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ background: service.stageColor, marginTop: "5px" }}
                  />
                  {pattern}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Deliverables */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            Deliverables
          </p>
          <ul className="space-y-1.5">
            {service.deliverables.map((d, i) => (
              <li key={i} className="flex items-start gap-2 text-xs">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 mt-0.5"
                  style={{ color: service.stageColor }}
                />
                <span className="text-muted-foreground leading-relaxed">{d}</span>
              </li>
            ))}
          </ul>
        </div>

        <Button
          size="sm"
          className="w-full gap-2"
          style={{ background: service.stageColor, color: "white" }}
          onClick={() => onEnquire(service)}
        >
          Discuss this service
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </CardContent>
    </Card>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

// ── Risk Pattern History ─────────────────────────────────────────────────────

const SEVERITY_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
  critical: { label: "Critical", bg: "#FEF2F2", text: "#DC2626", border: "#FCA5A5" },
  high: { label: "High", bg: "#FFF7ED", text: "#EA580C", border: "#FDBA74" },
  moderate: { label: "Moderate", bg: "#FEFCE8", text: "#CA8A04", border: "#FDE047" },
};

function RiskPatternHistory({ orgId }: { orgId: number }) {
  const { data: history, isLoading } = trpc.advisory.riskPatternHistory.useQuery(
    { orgId },
    { enabled: !!orgId }
  );

  if (isLoading) {
    return (
      <div className="rounded-xl border p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <History className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-base font-semibold">Risk Pattern History</h2>
        </div>
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!history || history.length === 0) {
    return (
      <div className="rounded-xl border p-6 mb-8">
        <div className="flex items-center gap-2 mb-3">
          <History className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-base font-semibold">Risk Pattern History</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          No risk patterns have been detected across your assessments yet. Complete an assessment with sufficient responses to generate risk pattern analysis.
        </p>
      </div>
    );
  }

  // Group by assessment
  const byAssessment: Record<string, { title: string; date: Date; patterns: typeof history }> = {};
  for (const row of history) {
    const key = String(row.assessmentId);
    if (!byAssessment[key]) {
      byAssessment[key] = {
        title: row.assessmentTitle ?? `Assessment #${row.assessmentId}`,
        date: new Date(row.detectedAt),
        patterns: [],
      };
    }
    byAssessment[key].patterns.push(row);
  }

  return (
    <div className="rounded-xl border p-6 mb-8">
      <div className="flex items-center gap-2 mb-5">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: BRAND_COLORS.coral + "15", color: BRAND_COLORS.coral }}
        >
          <History className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-semibold" style={{ color: BRAND_COLORS.navyDark }}>Risk Pattern History</h2>
          <p className="text-xs text-muted-foreground">
            Patterns detected across {Object.keys(byAssessment).length} assessment{Object.keys(byAssessment).length !== 1 ? "s" : ""} — showing which advisory services were indicated over time
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {Object.entries(byAssessment).map(([assessmentId, group]) => (
          <div key={assessmentId}>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{group.title}</span>
              <span className="text-xs text-muted-foreground">·</span>
              <span className="text-xs text-muted-foreground">{group.date.toLocaleDateString()}</span>
            </div>
            <div className="space-y-2">
              {group.patterns.map((pattern) => {
                const meta = RISK_PATTERN_META[pattern.patternType as keyof typeof RISK_PATTERN_META];
                const sev = SEVERITY_CONFIG[pattern.severity] ?? SEVERITY_CONFIG.moderate;
                // Find triggered advisory services
                const ADVISORY_MAP: Record<string, string[]> = {
                  silent_automation: ["Contextual Validation & Deep-Dive"],
                  diffused_passivity: ["Intervention Design & Implementation"],
                  frozen_governance: ["Leadership Coaching Programme", "Annual Governance Health Check"],
                  lonely_vigilance: ["Contextual Validation & Deep-Dive", "Leadership Coaching Programme"],
                  confident_blindness: ["Executive Business Case Development", "AI System Governance Mapping"],
                };
                const triggered = ADVISORY_MAP[pattern.patternType] ?? [];
                return (
                  <div
                    key={pattern.id}
                    className="flex items-start gap-3 p-3 rounded-lg border"
                    style={{ background: sev.bg, borderColor: sev.border }}
                  >
                    <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" style={{ color: sev.text }} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold" style={{ color: BRAND_COLORS.navyDark }}>
                          {meta?.label ?? pattern.patternType.replace(/_/g, " ")}
                        </span>
                        <span
                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                          style={{ background: sev.text + "20", color: sev.text }}
                        >
                          {sev.label}
                        </span>
                        {pattern.affectedPopulationCount && (
                          <span className="text-[10px] text-muted-foreground">{pattern.affectedPopulationCount} respondents</span>
                        )}
                      </div>
                      {triggered.length > 0 && (
                        <p className="text-xs mt-1" style={{ color: BRAND_COLORS.navyDark + "99" }}>
                          Indicated: {triggered.join(" · ")}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Advisory() {
  const params = useParams<{ orgId: string }>();
  const orgId = params.orgId ? parseInt(params.orgId) : undefined;
  const [enquiryService, setEnquiryService] = useState<Service | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  function handleEnquire(service: Service) {
    setEnquiryService(service);
    setModalOpen(true);
  }

  return (
    <DashboardLayout orgId={orgId}>
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div
        className="rounded-2xl p-8 mb-8"
        style={{ background: BRAND_COLORS.navyDark }}
      >
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 mb-3">
            <Badge
              className="text-xs"
              style={{
                background: BRAND_COLORS.coral + "25",
                color: BRAND_COLORS.coral,
                border: `1px solid ${BRAND_COLORS.coral}50`,
              }}
            >
              Advisory Services
            </Badge>
            <Badge
              className="text-xs"
              style={{
                background: BRAND_COLORS.tealFull + "25",
                color: BRAND_COLORS.tealFull,
                border: `1px solid ${BRAND_COLORS.tealFull}50`,
              }}
            >
              The Responsible AI Center
            </Badge>
          </div>
          <h1
            className="text-3xl font-display mb-3 leading-tight"
            style={{ color: BRAND_COLORS.textLight }}
          >
            From Assessment to Action
          </h1>
          <p className="text-base leading-relaxed" style={{ color: BRAND_COLORS.textMuted }}>
            HOCS identifies where your organisation's AI governance readiness falls short. These advisory services
            deliver the expert support needed to address what the platform finds — each one directly mapped to the
            dimension scores, risk patterns, and compliance gaps that trigger it.
          </p>
          <p className="text-sm mt-3" style={{ color: BRAND_COLORS.textMuted + "CC" }}>
            Every service is grounded in The Responsible AI Center's HOCS Service Delivery methodology and
            aligned to EU AI Act Article 4 obligations and ISO/IEC 42001:2023 requirements.
          </p>
        </div>
      </div>

      {/* ── Value Stage Journey ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
        {STAGE_ORDER.map((stage) => (
          <div
            key={stage.code}
            className="rounded-xl p-4 border"
            style={{
              background: stage.color + "0A",
              borderColor: stage.color + "30",
            }}
          >
            <div
              className="text-xs font-bold mb-1"
              style={{ color: stage.color }}
            >
              {stage.code}
            </div>
            <p
              className="text-sm font-semibold leading-snug mb-1"
              style={{ color: BRAND_COLORS.navyDark }}
            >
              {stage.label}
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {stage.description}
            </p>
          </div>
        ))}
      </div>

      {/* ── Services by Stage ──────────────────────────────────────────────── */}
      {STAGE_ORDER.map((stage) => {
        const stageServices = SERVICES.filter((s) => s.stageCode === stage.code);
        return (
          <section key={stage.code} className="mb-10">
            <div className="flex items-center gap-3 mb-5">
              <div
                className="h-8 w-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                style={{ background: stage.color }}
              >
                {stage.code}
              </div>
              <div>
                <h2
                  className="text-lg font-semibold leading-tight"
                  style={{ color: BRAND_COLORS.navyDark }}
                >
                  {stage.label}
                </h2>
                <p className="text-xs text-muted-foreground">{stage.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {stageServices.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  onEnquire={handleEnquire}
                />
              ))}
            </div>
          </section>
        );
      })}

      {/* ── Risk Pattern History ─────────────────────────────────────────── */}
      {orgId && <RiskPatternHistory orgId={orgId} />}

      {/* ── Footer CTA ─────────────────────────────────────────────────────── */}
      <div
        className="rounded-2xl p-8 mt-4 flex flex-col md:flex-row items-center justify-between gap-6"
        style={{ background: "#F4F6F8", border: "1px solid #E2E8F0" }}
      >
        <div>
          <p className="font-semibold text-base mb-1" style={{ color: BRAND_COLORS.navyDark }}>
            Not sure which service fits your situation?
          </p>
          <p className="text-sm text-muted-foreground">
            Book a 30-minute discovery conversation. We'll review your HOCS results together and
            recommend the most appropriate next step.
          </p>
        </div>
        <Button
          className="shrink-0 gap-2"
          style={{ background: BRAND_COLORS.coral, color: "white" }}
          onClick={() => {
            setEnquiryService(null);
            setModalOpen(true);
          }}
        >
          <BookOpen className="h-4 w-4" />
          Book a Discovery Call
        </Button>
      </div>

      <ServiceEnquiryModal
        service={enquiryService}
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEnquiryService(null);
        }}
      />
    </DashboardLayout>
  );
}
