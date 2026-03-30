/**
 * Tiers — HOCS Platform Subscription Tiers
 *
 * Copy follows The Visible Authority positioning framework:
 * - Lead with the client's problem, not the feature list
 * - Each tier is framed around what the client achieves and what governance
 *   challenge it solves — not around a bullet list of capabilities
 * - Features are presented as outcomes and supports, not as product specs
 */

import { useState } from "react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import PublicLayout from "@/components/PublicLayout";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  Globe,
  MessageSquare,
  Shield,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";

// ── Tier data ─────────────────────────────────────────────────────────────────

interface TierFeature {
  label: string;
  description: string;
  icon: React.ReactNode;
}

interface Tier {
  id: string;
  name: string;
  tagline: string;
  problem: string;
  outcome: string;
  idealFor: string;
  features: TierFeature[];
  highlight?: boolean;
  ctaLabel: string;
  badge?: string;
}

const TIERS: Tier[] = [
  {
    id: "essentials",
    name: "Essentials",
    tagline: "Establish your baseline. Know where you stand.",
    problem:
      "You need to demonstrate that your organisation takes AI literacy seriously — but you don't yet have the evidence to show it. You're preparing for an audit, responding to a client questionnaire, or simply trying to understand where your people's AI mindset actually is before you invest in training.",
    outcome:
      "HOCS Essentials gives you a structured, documented baseline of your organisation's AI governance readiness. You leave with a scored assessment, a dimensional breakdown across the five HOCS constructs, and a PDF report you can share with leadership or auditors.",
    idealFor:
      "Organisations conducting their first structured AI governance readiness review, or teams preparing evidence for EU AI Act Article 4 obligations.",
    ctaLabel: "Request Access",
    features: [
      {
        icon: <Brain className="w-4 h-4" />,
        label: "50-item practitioner assessment",
        description:
          "Measures the five HOCS dimensions — Psychological Safety, Critical Engagement, Conscious Ownership, Growth Orientation, and Adaptive Flexibility — using a structured instrument grounded in organisational and behavioural practice.",
      },
      {
        icon: <BarChart3 className="w-4 h-4" />,
        label: "Dimensional score report",
        description:
          "A clear breakdown of your organisation's scores across all five dimensions, showing where mindset strengths and vulnerabilities lie.",
      },
      {
        icon: <FileText className="w-4 h-4" />,
        label: "Executive summary PDF",
        description:
          "A formatted report suitable for sharing with leadership, governance committees, or external auditors — including your overall readiness score and priority recommendations.",
      },
      {
        icon: <Shield className="w-4 h-4" />,
        label: "EU AI Act Article 4 evidence generation",
        description:
          "Generates documented evidence that your organisation has assessed AI literacy — directly supporting Article 4 compliance obligations.",
      },
      {
        icon: <Users className="w-4 h-4" />,
        label: "Up to 50 respondents",
        description:
          "Suitable for a single team, department, or governance function. Results are aggregated to protect individual anonymity.",
      },
    ],
  },
  {
    id: "professional",
    name: "Professional",
    tagline: "Move from awareness to action. Build a governance culture.",
    problem:
      "You've identified that AI literacy is a governance risk — but a one-time score isn't enough. You need to track progress over time, understand which teams are most exposed, and have the tools to turn assessment findings into concrete interventions. You're also under pressure to demonstrate ongoing compliance, not just a point-in-time snapshot.",
    outcome:
      "HOCS Professional gives you the full measurement and action infrastructure: longitudinal tracking, risk pattern detection, automatically generated action plans, ISO 42001 gap analysis support, and the community resources to keep your governance practice current. You move from knowing your score to actively improving it.",
    idealFor:
      "Governance leads, Chief AI Officers, and HR or L&D teams responsible for building and sustaining AI literacy across the organisation. Also suited to consultancies running HOCS assessments for multiple clients.",
    highlight: true,
    badge: "Most Chosen",
    ctaLabel: "Request Access",
    features: [
      {
        icon: <Brain className="w-4 h-4" />,
        label: "Everything in Essentials",
        description:
          "All Essentials features, plus the full Professional capability set below.",
      },
      {
        icon: <BarChart3 className="w-4 h-4" />,
        label: "Longitudinal trend tracking",
        description:
          "Run repeated assessments and track how your organisation's mindset readiness evolves over time — by dimension, by team, and overall.",
      },
      {
        icon: <Zap className="w-4 h-4" />,
        label: "Risk pattern detection",
        description:
          "HOCS automatically identifies five critical governance risk patterns — including Silent Automation, Lonely Vigilance, and Confident Blindness — and surfaces the specific interventions needed to address them.",
      },
      {
        icon: <Sparkles className="w-4 h-4" />,
        label: "Automatically generated action plans",
        description:
          "Contextualised, structured action plans generated from your assessment results — mapped to your dimension scores, risk patterns, and regulatory obligations.",
      },
      {
        icon: <FileText className="w-4 h-4" />,
        label: "ISO 42001 gap analysis support",
        description:
          "Generates evidence and gap analysis documentation for ISO/IEC 42001:2023 Clauses 6.2, 7.3, and 8.4 — supporting your preparation for certification without replacing the accredited certification process.",
      },
      {
        icon: <Globe className="w-4 h-4" />,
        label: "EU AI Act regulatory intelligence",
        description:
          "Live regulatory updates from the EU AI Office, mapped to your HOCS dimensions and risk profile — so you know which regulatory developments are most relevant to your governance gaps.",
      },
      {
        icon: <Users className="w-4 h-4" />,
        label: "Multi-team and business unit support",
        description:
          "Segment results by business unit, function, or role — enabling targeted interventions where they're needed most rather than organisation-wide programmes.",
      },
      {
        icon: <BookOpen className="w-4 h-4" />,
        label: "Learning pathways and community access",
        description:
          "Structured learning pathways aligned to HOCS dimensions, plus access to the HOCS practitioner community — peer discussion, best practice resources, and governance tools.",
      },
      {
        icon: <MessageSquare className="w-4 h-4" />,
        label: "Pulse surveys",
        description:
          "Short, targeted check-ins between full assessments to monitor leading indicators and detect early signs of governance degradation.",
      },
      {
        icon: <Users className="w-4 h-4" />,
        label: "Up to 250 respondents",
        description:
          "Suitable for mid-sized organisations or multi-team deployments.",
      },
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "Govern AI at scale. Integrate, automate, and demonstrate.",
    problem:
      "You operate at a scale where AI governance can't be managed manually. You need HOCS to integrate with your existing GRC stack, support SSO and enterprise identity management, generate board-level reporting, and provide the audit trail that regulators and certification bodies require. You may also be deploying AI across multiple jurisdictions and need to manage governance evidence across a complex organisational structure.",
    outcome:
      "HOCS Enterprise gives you the full platform with enterprise-grade infrastructure: SSO and SCIM provisioning, GRC webhook integration, custom question sets, advanced analytics, board-level reporting, and dedicated advisory support from The Responsible AI Center. You have everything needed to demonstrate AI governance maturity to regulators, boards, and certification bodies.",
    idealFor:
      "Large organisations, regulated industries, and enterprises with complex AI deployment portfolios that require audit-ready governance evidence, enterprise identity management, and integration with existing compliance infrastructure.",
    ctaLabel: "Contact Us",
    features: [
      {
        icon: <Brain className="w-4 h-4" />,
        label: "Everything in Professional",
        description:
          "All Professional features, plus the full Enterprise capability set below.",
      },
      {
        icon: <Shield className="w-4 h-4" />,
        label: "SSO and SCIM provisioning",
        description:
          "Enterprise identity management via SAML 2.0 SSO and SCIM — so HOCS integrates with your existing identity infrastructure without creating a separate user management burden.",
      },
      {
        icon: <Zap className="w-4 h-4" />,
        label: "GRC and ITSM integration via webhooks",
        description:
          "Push HOCS assessment events, risk pattern detections, and action plan updates directly into your GRC, ITSM, or compliance platforms — keeping your governance record current without manual data transfer.",
      },
      {
        icon: <FileText className="w-4 h-4" />,
        label: "Board-level reporting",
        description:
          "Automated board reports that translate HOCS scores into governance narratives, risk summaries, and regulatory compliance status — formatted for non-technical audiences.",
      },
      {
        icon: <Building2 className="w-4 h-4" />,
        label: "Custom question sets",
        description:
          "Extend the standard HOCS instrument with organisation-specific questions — capturing context unique to your industry, regulatory environment, or AI deployment portfolio.",
      },
      {
        icon: <BarChart3 className="w-4 h-4" />,
        label: "Advanced analytics and benchmarking",
        description:
          "Cross-cohort analytics, industry benchmarking, and longitudinal trend analysis across your entire organisation — with drill-down to business unit and role level.",
      },
      {
        icon: <Globe className="w-4 h-4" />,
        label: "Multi-language assessment support",
        description:
          "Deploy HOCS across multilingual workforces with translation handoff workflows and localised reporting.",
      },
      {
        icon: <Users className="w-4 h-4" />,
        label: "Unlimited respondents",
        description:
          "No cap on assessment volume — suitable for organisation-wide deployments across any size of workforce.",
      },
      {
        icon: <MessageSquare className="w-4 h-4" />,
        label: "Priority advisory access",
        description:
          "Priority access to The Responsible AI Center's advisory services — including Contextual Validation, Intervention Design, and the Annual Governance Health Check — with dedicated account support.",
      },
    ],
  },
];

// ── FAQ ───────────────────────────────────────────────────────────────────────

const FAQS = [
  {
    q: "How does HOCS differ from a training needs analysis or an AI skills assessment?",
    a: "HOCS measures the psychological and behavioural foundations of AI governance — the mindsets, attitudes, and organisational conditions that determine whether your AI policies are actually lived in practice. A training needs analysis tells you what people don't know. HOCS tells you whether your organisation has the psychological conditions to govern AI responsibly, regardless of technical knowledge level.",
  },
  {
    q: "Does HOCS replace ISO 42001 certification?",
    a: "No. HOCS generates evidence and gap analysis documentation that supports your preparation for ISO/IEC 42001:2023 certification — particularly for Clauses 6.2, 7.3, and 8.4, which address competence, awareness, and operational planning. Certification itself requires an accredited certification body. HOCS gives you the human-dimension evidence that certification auditors will look for.",
  },
  {
    q: "How long does an HOCS assessment take?",
    a: "The standard 50-item assessment takes approximately 15–20 minutes per respondent. Pulse surveys take 5–8 minutes. Assessments can be completed on any device and do not require prior AI knowledge.",
  },
  {
    q: "Can we run HOCS for a specific team rather than the whole organisation?",
    a: "Yes. HOCS is designed to be deployed at any organisational level — from a single governance team to a whole enterprise. The Professional and Enterprise tiers support business unit segmentation so you can compare results across teams and target interventions precisely.",
  },
  {
    q: "What happens after we receive our HOCS results?",
    a: "The platform generates prioritised recommendations and, on Professional and Enterprise tiers, automatically generated action plans. Where assessment results reveal complex governance patterns or significant risk exposure, The Responsible AI Center's advisory services are available to provide expert support — from stakeholder interviews and business case development through to intervention design and leadership coaching.",
  },
];

// ── Enquiry modal ─────────────────────────────────────────────────────────────

function EnquiryModal({
  tier,
  open,
  onClose,
}: {
  tier: Tier | null;
  open: boolean;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    organisation: "",
    role: "",
    message: tier ? `I'm interested in the ${tier.name} tier.` : "",
  });

  const requestDemo = trpc.demo.request.useMutation({
    onSuccess: () => {
      toast.success("Enquiry sent — we'll be in touch within one business day.");
      onClose();
      setForm({ name: "", email: "", organisation: "", role: "", message: "" });
    },
    onError: (err: any) => toast.error(err.message),
  });

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {tier ? `Enquire about ${tier.name}` : "Get in Touch"}
          </DialogTitle>
          <DialogDescription>
            Tell us about your organisation and what you're trying to achieve.
            We'll respond within one business day.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4 mt-2"
          onSubmit={(e) => {
            e.preventDefault();
            requestDemo.mutate(form);
          }}
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="tier-name">Name *</Label>
              <Input
                id="tier-name"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="tier-email">Work email *</Label>
              <Input
                id="tier-email"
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
              <Label htmlFor="tier-org">Organisation</Label>
              <Input
                id="tier-org"
                value={form.organisation}
                onChange={(e) =>
                  setForm((f) => ({ ...f, organisation: e.target.value }))
                }
                placeholder="Your organisation"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="tier-role">Role</Label>
              <Input
                id="tier-role"
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                placeholder="e.g. Chief AI Officer"
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="tier-message">What are you trying to achieve?</Label>
            <Textarea
              id="tier-message"
              rows={3}
              value={form.message}
              onChange={(e) =>
                setForm((f) => ({ ...f, message: e.target.value }))
              }
              placeholder="Describe your AI governance challenge and what you're hoping HOCS will help you address..."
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

// ── Tier card ─────────────────────────────────────────────────────────────────

function TierCard({
  tier,
  onEnquire,
}: {
  tier: Tier;
  onEnquire: (tier: Tier) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card
      id={tier.name.toLowerCase()}
      className="relative flex flex-col scroll-mt-24"
      style={
        tier.highlight
          ? {
              borderColor: BRAND_COLORS.coral,
              boxShadow: `0 0 0 2px ${BRAND_COLORS.coral}30`,
            }
          : {}
      }
    >
      {tier.badge && (
        <div
          className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs font-bold px-3 py-1 rounded-full text-white"
          style={{ background: BRAND_COLORS.coral }}
        >
          {tier.badge}
        </div>
      )}
      <CardContent className="pt-8 pb-6 flex flex-col flex-1">
        {/* Header */}
        <div className="mb-5">
          <h2
            className="text-2xl font-display font-semibold mb-1"
            style={{ color: BRAND_COLORS.navyDark }}
          >
            {tier.name}
          </h2>
          <p
            className="text-sm font-medium mb-4"
            style={{ color: BRAND_COLORS.coral }}
          >
            {tier.tagline}
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed mb-3">
            {tier.problem}
          </p>
          <div
            className="rounded-lg p-3 text-sm leading-relaxed"
            style={{
              background: BRAND_COLORS.tealFull + "0A",
              borderLeft: `3px solid ${BRAND_COLORS.tealFull}`,
            }}
          >
            <span className="font-semibold" style={{ color: BRAND_COLORS.tealFull }}>
              What you achieve:{" "}
            </span>
            <span className="text-muted-foreground">{tier.outcome}</span>
          </div>
        </div>

        {/* Ideal for */}
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
            Ideal for
          </p>
          <p className="text-sm text-muted-foreground">{tier.idealFor}</p>
        </div>

        {/* Features — collapsible */}
        <div className="mb-5">
          <button
            type="button"
            className="flex items-center gap-1.5 text-sm font-semibold mb-3 transition-colors hover:opacity-70"
            style={{ color: BRAND_COLORS.navyDark }}
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? (
              <>
                <ChevronUp className="w-4 h-4" /> Hide capabilities
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" /> What's included
              </>
            )}
          </button>
          {expanded && (
            <div className="space-y-3">
              {tier.features.map((f, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                    style={{
                      background: BRAND_COLORS.tealFull + "15",
                      color: BRAND_COLORS.tealFull,
                    }}
                  >
                    {f.icon}
                  </div>
                  <div>
                    <p
                      className="text-sm font-semibold"
                      style={{ color: BRAND_COLORS.navyDark }}
                    >
                      {f.label}
                    </p>
                    <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">
                      {f.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="mt-auto">
          <Button
            className="w-full gap-2"
            style={
              tier.highlight
                ? { background: BRAND_COLORS.coral, color: "white" }
                : {}
            }
            variant={tier.highlight ? "default" : "outline"}
            onClick={() => onEnquire(tier)}
          >
            {tier.ctaLabel}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ── FAQ accordion ─────────────────────────────────────────────────────────────

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b last:border-0">
      <button
        type="button"
        className="w-full flex items-start justify-between gap-4 py-4 text-left"
        onClick={() => setOpen((v) => !v)}
      >
        <span
          className="text-sm font-semibold leading-snug"
          style={{ color: BRAND_COLORS.navyDark }}
        >
          {q}
        </span>
        {open ? (
          <ChevronUp className="w-4 h-4 shrink-0 mt-0.5 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 shrink-0 mt-0.5 text-muted-foreground" />
        )}
      </button>
      {open && (
        <p className="text-sm text-muted-foreground leading-relaxed pb-4">{a}</p>
      )}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function Tiers() {
  const [enquiryTier, setEnquiryTier] = useState<Tier | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  function handleEnquire(tier: Tier) {
    setEnquiryTier(tier);
    setModalOpen(true);
  }

  return (
    <PublicLayout>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* ── Header ─────────────────────────────────────────────────────────── */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge
            className="mb-4 text-xs"
            style={{
              background: BRAND_COLORS.coral + "15",
              color: BRAND_COLORS.coral,
              border: `1px solid ${BRAND_COLORS.coral}40`,
            }}
          >
            Platform Tiers
          </Badge>
          <h1
            className="text-4xl md:text-5xl font-display font-bold mb-5 leading-tight"
            style={{ color: BRAND_COLORS.navyDark }}
          >
            The right level of governance intelligence for where you are now
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Every tier of HOCS is built around a specific governance challenge. Choose the one that matches
            where your organisation is in its AI governance journey — not the one with the longest feature list.
          </p>
        </div>

        {/* ── Tier cards ─────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20">
          {TIERS.map((tier) => (
            <TierCard key={tier.id} tier={tier} onEnquire={handleEnquire} />
          ))}
        </div>

        {/* Article 50 compliance note */}
        <div
          className="rounded-xl border p-5 mb-10 flex gap-4"
          style={{ background: "#F0FDF4", borderColor: BRAND_COLORS.tealFull + "40" }}
        >
          <Shield className="w-5 h-5 shrink-0 mt-0.5" style={{ color: BRAND_COLORS.tealFull }} />
          <div>
            <p className="text-sm font-semibold mb-1" style={{ color: BRAND_COLORS.navyDark }}>
              EU AI Act Article 50 — transparency obligation
            </p>
            <p className="text-sm leading-relaxed" style={{ color: "#374151" }}>
              Article 50 of the EU AI Act requires organisations deploying AI systems to disclose their use to
              affected individuals. HOCS includes a built-in AI Transparency Statement to support this obligation.
              This applies to all organisations using AI systems within scope of the Act, irrespective of which
              HOCS tier they use.
            </p>
          </div>
        </div>

        {/* ── Comparison summary ────────────────────────────────────────────────────────────────── */}
        <div
          className="rounded-2xl p-8 mb-20"
          style={{ background: BRAND_COLORS.navyDark }}
        >
          <h2
            className="text-2xl font-display font-semibold mb-2 text-center"
            style={{ color: BRAND_COLORS.textLight }}
          >
            All tiers share the same structured assessment foundation
          </h2>
          <p
            className="text-center text-sm mb-8 max-w-2xl mx-auto"
            style={{ color: BRAND_COLORS.textMuted }}
          >
            Every HOCS assessment — regardless of tier — uses the same 50-item practitioner instrument, the same
            five-dimension taxonomy, and the same scoring methodology. What differs is the depth of analysis,
            the breadth of deployment, and the integration and advisory support available.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                label: "Essentials",
                items: [
                  "50-item practitioner assessment",
                  "Five-dimension score report",
                  "Executive summary PDF",
                  "EU AI Act Article 4 evidence",
                  "Up to 50 respondents",
                ],
              },
              {
                label: "Professional",
                items: [
                  "Everything in Essentials",
                  "Longitudinal trend tracking",
                  "Risk pattern detection",
                  "Automatically generated action plans",
                  "ISO 42001 gap analysis support",
                  "Regulatory intelligence feed",
                  "Multi-team segmentation",
                  "Learning pathways & community",
                  "Pulse surveys",
                  "Up to 250 respondents",
                ],
              },
              {
                label: "Enterprise",
                items: [
                  "Everything in Professional",
                  "SSO & SCIM provisioning",
                  "GRC webhook integration",
                  "Board-level reporting",
                  "Custom question sets",
                  "Advanced analytics",
                  "Multi-language support",
                  "Unlimited respondents",
                  "Priority advisory access",
                ],
              },
            ].map((col) => (
              <div key={col.label}>
                <p
                  className="text-sm font-semibold mb-3"
                  style={{ color: BRAND_COLORS.coral }}
                >
                  {col.label}
                </p>
                <ul className="space-y-1.5">
                  {col.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2
                        className="w-3.5 h-3.5 mt-0.5 shrink-0"
                        style={{ color: BRAND_COLORS.tealFull }}
                      />
                      <span className="text-xs" style={{ color: BRAND_COLORS.textMuted }}>
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* ── FAQ ─────────────────────────────────────────────────────────────── */}
        <div className="max-w-3xl mx-auto mb-20">
          <h2
            className="text-2xl font-display font-semibold mb-8 text-center"
            style={{ color: BRAND_COLORS.navyDark }}
          >
            Common questions
          </h2>
          <div className="rounded-xl border bg-white p-2">
            {FAQS.map((faq, i) => (
              <FaqItem key={i} q={faq.q} a={faq.a} />
            ))}
          </div>
        </div>

        {/* ── Bottom CTA ──────────────────────────────────────────────────────── */}
        <div
          className="rounded-2xl p-10 text-center"
          style={{
            background: `linear-gradient(135deg, ${BRAND_COLORS.navyDark} 0%, #1A4A6D 100%)`,
          }}
        >
          <h2
            className="text-2xl font-display font-semibold mb-3"
            style={{ color: BRAND_COLORS.textLight }}
          >
            Not sure which tier is right for you?
          </h2>
          <p className="text-sm mb-6 max-w-xl mx-auto" style={{ color: BRAND_COLORS.textMuted }}>
            Book a 30-minute discovery conversation with The Responsible AI Center. We'll review your
            governance context and recommend the most appropriate starting point — without any obligation.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              size="lg"
              className="gap-2"
              style={{ background: BRAND_COLORS.coral, color: "white" }}
              onClick={() => { setEnquiryTier(null); setModalOpen(true); }}
            >
              <BookOpen className="w-4 h-4" />
              Book a Discovery Call
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="gap-2"
              style={{ borderColor: "rgba(255,255,255,0.3)", color: BRAND_COLORS.textLight, background: "transparent" }}
              asChild
            >
              <Link href="/">
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <EnquiryModal
        tier={enquiryTier}
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEnquiryTier(null);
        }}
      />
    </PublicLayout>
  );
}
