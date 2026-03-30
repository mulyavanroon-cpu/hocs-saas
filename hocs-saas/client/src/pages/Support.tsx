import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import PublicLayout from "@/components/PublicLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { BRAND_COLORS, BRAND_COPY, BRAND_ASSETS } from "@shared/brand";
import {
  Mail,
  BookOpen,
  ChevronRight,
  Send,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  Lock,
  Star,
  Zap,
  Shield,
  HelpCircle,
  Phone,
} from "lucide-react";
import { toast } from "sonner";



// ─── FAQ data ─────────────────────────────────────────────────────────────────
const FAQ_CATEGORIES = [
  {
    category: "Getting Started",
    icon: <Zap className="w-4 h-4" />,
    items: [
      {
        q: "How do I set up my first HOCS assessment?",
        a: "After creating your organisation, navigate to Assessments in the sidebar and click 'New Assessment'. Give it a name, set the response deadline, and copy the invitation link to share with your respondents. Results appear as soon as 5 responses are collected.",
      },
      {
        q: "How long does an HOCS assessment take to complete?",
        a: "The full 50-item HOCS instrument takes approximately 15–20 minutes per respondent. The free Discovery Health Check is a 10-item version that takes under 3 minutes and provides an indicative readiness score.",
      },
      {
        q: "What is the minimum number of respondents required?",
        a: "HOCS enforces a minimum of 5 respondents before any results are displayed, in line with k-anonymity principles. For segment-level analysis (by role, function, or AI usage level), each segment must also meet the 5-respondent threshold.",
      },
      {
        q: "Can I invite respondents by email?",
        a: "Yes. From the Assessments page, open your assessment and use the 'Invite Respondents' button to send invitation emails directly from the platform. You can also copy the assessment link and share it via your own channels.",
      },
    ],
  },
  {
    category: "Assessment & Scoring",
    icon: <BookOpen className="w-4 h-4" />,
    items: [
      {
        q: "What do the five HOCS dimensions measure?",
        a: "HOCS measures five dimensions of AI mindset readiness: Psychological Safety (safe to question AI), Critical Engagement (active verification of AI outputs), Conscious Ownership (accountability for AI decisions), Growth Orientation (belief in developing AI literacy), and Adaptive Flexibility (comfort with AI uncertainty). Each dimension is scored 10–50 for attitude items and 4–20 for behavioural items.",
      },
      {
        q: "What do the maturity levels mean?",
        a: "HOCS uses four maturity levels: Developing (50–110) — foundational mindsets not yet established; Emerging (111–170) — awareness growing but inconsistent; Established (171–210) — solid foundation with some gaps; Optimised (211–250) — strong, consistent AI governance mindset across the workforce.",
      },
      {
        q: "What are risk patterns and how are they detected?",
        a: "Risk patterns are dangerous cross-dimensional combinations that emerge when specific dimensions interact. HOCS detects five patterns: Silent Automation (low Critical Engagement + high Growth Orientation), Diffused Passivity (low Conscious Ownership + low Psychological Safety), Frozen Governance (low Adaptive Flexibility + low Growth Orientation), Lonely Vigilance (high Critical Engagement + low Psychological Safety), and Confident Blindness (high Growth Orientation + low Critical Engagement).",
      },
      {
        q: "How does HOCS benchmark my organisation's scores?",
        a: "HOCS benchmarks your scores against organisations in the same industry and size band. Benchmarks are updated quarterly. You can view your percentile ranking for each dimension on the Results page. Benchmark data is available on Professional and Enterprise plans.",
      },
    ],
  },
  {
    category: "Compliance & Regulation",
    icon: <Shield className="w-4 h-4" />,
    items: [
      {
        q: "Does HOCS satisfy the EU AI Act Article 4 workforce literacy obligation?",
        a: "HOCS is purpose-built to generate the evidence base required under Article 4 of Regulation (EU) 2024/1689. The platform produces a formal compliance report documenting your organisation's AI literacy baseline, dimension-level scores, identified gaps, and a remediation roadmap — all in a format suitable for regulatory submission or board review.",
      },
      {
        q: "How does HOCS support ISO/IEC 42001:2023 certification?",
        a: "The ISO 42001 Alignment Module (Enterprise plan) provides an interactive mapping between HOCS's five dimensions and ISO 42001 AI Management System requirements. It generates a structured Gap Analysis PDF and a 6-stage certification pathway. Because EU harmonised standards align with ISO 42001, HOCS's mapping supports a presumption of conformity pathway under the EU AI Act.",
      },
      {
        q: "When does the EU AI Act Article 4 obligation come into force?",
        a: "Article 4 of the EU AI Act (Regulation (EU) 2024/1689) entered into force on 2 August 2024 and became applicable from 2 August 2025. Organisations deploying or using AI systems in the EU are required to ensure their staff have sufficient AI literacy. HOCS's compliance report provides the documentation needed to demonstrate this obligation is being met.",
      },
      {
        q: "Is HOCS's assessment data GDPR-compliant?",
        a: "Yes. All data is stored on EU-based infrastructure and processed in accordance with GDPR. HOCS enforces k-anonymity (minimum 5 respondents per segment) to prevent individual identification. No personal data is included in exported compliance reports. A Data Processing Agreement is available on request.",
      },
    ],
  },
  {
    category: "Reports & Exports",
    icon: <Star className="w-4 h-4" />,
    items: [
      {
        q: "What reports can I generate from HOCS?",
        a: "HOCS generates: (1) EU AI Act Article 4 Compliance Report — a formal compliance document; (2) Board Report — a one-page executive summary with dimension scores and risk patterns; (3) Evidence Pack — a structured evidence artefact inventory for auditors; (4) ISO 42001 Gap Analysis PDF — a certification-ready gap analysis (Enterprise plan). All reports are branded with your organisation name and assessment date.",
      },
      {
        q: "Can I download the raw assessment data?",
        a: "Aggregate dimension scores and assessment results are available for download. Individual respondent data is never exported to protect anonymity. The Translation Handoff export (admin utility) provides a CSV of all platform strings for professional translation.",
      },
      {
        q: "How do I generate the AI Interpretation narrative?",
        a: "On the Assessment Results page, click the 'Generate AI Interpretation' button in the AI Interpretation card. The LLM will analyse your dimension scores and generate a narrative interpretation with the top 3 prioritised recommendations. This is generated on demand to avoid unnecessary costs.",
      },
    ],
  },
  {
    category: "Subscription & Billing",
    icon: <HelpCircle className="w-4 h-4" />,
    items: [
      {
        q: "What features are available on each subscription tier?",
        a: "Starter: Full 50-item assessment, 5-dimension dashboard, EU AI Act Article 4 report, Discovery Health Check, email support. Professional: Adds pulse survey module, AI Insights narrative, board report, evidence pack, regulatory intelligence, priority email support. Enterprise: Adds ISO 42001 Alignment Module, gap analysis PDF, custom questions, business unit segmentation, audit log, live chat support. Enterprise+: Adds multi-entity deployments, dedicated advisory support.",
      },
      {
        q: "How do I upgrade my subscription tier?",
        a: "Contact us at info@theraicenter.org to discuss upgrading your subscription. Include your organisation name and the tier you are interested in. We will respond within 1 business day with pricing and next steps.",
      },
      {
        q: "Can I run a demo before committing to a subscription?",
        a: "Yes. You can try the free Discovery Health Check at /discovery without registration. For a full platform demo, contact info@theraicenter.org to request a 30-minute guided walkthrough of HOCS's full feature set.",
      },
    ],
  },
];

// ─── Tier channel config ──────────────────────────────────────────────────────
const TIER_SUPPORT_CONFIG = {
  starter: {
    label: "Starter",
    color: "#64748B",
    channels: ["Knowledge Base & FAQ", "Email support (3 business days)"],
    chatEnabled: false,
    priorityBadge: null,
    sla: "3 business days",
  },
  professional: {
    label: "Professional",
    color: BRAND_COLORS.tealFull,
    channels: ["Knowledge Base & FAQ", "Priority email support (1 business day)"],
    chatEnabled: false,
    priorityBadge: "Priority Email",
    sla: "1 business day",
  },
  enterprise: {
    label: "Enterprise",
    color: BRAND_COLORS.coral,
    channels: ["Knowledge Base & FAQ", "Priority email (4 business hours)", "Live AI Chat Support"],
    chatEnabled: true,
    priorityBadge: "Live Chat",
    sla: "4 business hours",
  },
  enterprise_plus: {
    label: "Enterprise+",
    color: "#8B5CF6",
    channels: ["Knowledge Base & FAQ", "Priority email (2 business hours)", "Live AI Chat Support", "Dedicated advisor"],
    chatEnabled: true,
    priorityBadge: "Dedicated",
    sla: "2 business hours",
  },
} as const;


// ─── Contact Form ─────────────────────────────────────────────────────────────
function ContactForm({ tier }: { tier: string }) {
  const [form, setForm] = useState({ name: "", email: "", organisation: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const submitMut = trpc.support.submitContactForm.useMutation({
    onSuccess: () => setSubmitted(true),
    onError: () => toast.error("Failed to send message. Please email info@theraicenter.org directly."),
  });

  if (submitted) {
    return (
      <div className="text-center py-12">
        <CheckCircle2 className="w-12 h-12 mx-auto mb-4" style={{ color: BRAND_COLORS.tealFull }} />
        <h3 className="text-lg font-semibold mb-2" style={{ color: BRAND_COLORS.navyDark }}>Message Sent</h3>
        <p className="text-sm text-muted-foreground">
          We'll respond within {TIER_SUPPORT_CONFIG[tier as keyof typeof TIER_SUPPORT_CONFIG]?.sla ?? "3 business days"}.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitMut.mutate({ ...form, tier });
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Your Name *</label>
          <Input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Jane Smith"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Email Address *</label>
          <Input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="jane@company.com"
          />
        </div>
      </div>
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1 block">Organisation</label>
        <Input
          value={form.organisation}
          onChange={(e) => setForm({ ...form, organisation: e.target.value })}
          placeholder="Your organisation name"
        />
      </div>
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1 block">Subject *</label>
        <Input
          required
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          placeholder="Brief description of your question"
        />
      </div>
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1 block">Message *</label>
        <Textarea
          required
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Please describe your question or issue in detail…"
          rows={5}
        />
      </div>
      <Button
        type="submit"
        disabled={submitMut.isPending}
        className="w-full hover:opacity-90"
        style={{ background: BRAND_COLORS.coral, color: "white" }}
      >
        {submitMut.isPending ? (
          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending…</>
        ) : (
          <><Send className="w-4 h-4 mr-2" /> Send Message</>
        )}
      </Button>
      <p className="text-xs text-muted-foreground text-center">
        Or email us directly at{" "}
        <a href={`mailto:${BRAND_COPY.tracEmail}`} style={{ color: BRAND_COLORS.tealFull }}>
          {BRAND_COPY.tracEmail}
        </a>
      </p>
    </form>
  );
}

// ─── Main Support Page ────────────────────────────────────────────────────────
export default function Support() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState<"faq" | "contact">("faq");
  const [orgId, setOrgId] = useState<number | undefined>(undefined);

  // Get user's orgs to determine support tier
  const orgsQuery = trpc.org.list.useQuery(undefined, { enabled: isAuthenticated });
  useEffect(() => {
    if (orgsQuery.data && orgsQuery.data.length > 0) {
      setOrgId(orgsQuery.data[0].org.id);
    }
  }, [orgsQuery.data]);

  const tierQuery = trpc.support.getMyTier.useQuery(
    { orgId },
    { enabled: isAuthenticated }
  );

  const tierKey = (tierQuery.data?.tier ?? "starter") as keyof typeof TIER_SUPPORT_CONFIG;
  const tierConfig = TIER_SUPPORT_CONFIG[tierKey] ?? TIER_SUPPORT_CONFIG.starter;


  return (
    <PublicLayout>
      {/* ── Header ── */}
      <div style={{ background: BRAND_COLORS.navyDark }}>
        <div className="container py-12">
          <div className="flex items-start justify-between gap-6 flex-wrap">
            <div>
              <h1 className="text-4xl font-wordmark mb-2" style={{ color: BRAND_COLORS.textLight }}>
                HOCS Support Centre
              </h1>
              <p className="text-lg" style={{ color: BRAND_COLORS.textMuted }}>
                Knowledge base, AI Help Assistant, and contact support for HOCS users.
              </p>
            </div>
            {isAuthenticated && tierQuery.data && (
              <div
                className="rounded-xl px-5 py-4 border shrink-0"
                style={{ background: "rgba(255,255,255,0.06)", borderColor: "rgba(255,255,255,0.12)" }}
              >
                <p className="text-xs text-white/50 mb-1 uppercase tracking-wider">Your Support Plan</p>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold" style={{ color: tierConfig.color }}>
                    {tierConfig.label}
                  </span>
                  {tierConfig.priorityBadge && (
                    <Badge className="text-xs" style={{ background: tierConfig.color + "25", color: tierConfig.color, border: `1px solid ${tierConfig.color}50` }}>
                      {tierConfig.priorityBadge}
                    </Badge>
                  )}
                </div>
                <p className="text-xs mt-1" style={{ color: BRAND_COLORS.textMuted }}>
                  Response SLA: {tierConfig.sla}
                </p>
              </div>
            )}
          </div>

          {/* Support channel indicators */}
          <div className="flex flex-wrap gap-3 mt-6">
            {tierConfig.channels.map((ch) => (
              <div
                key={ch}
                className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-full"
                style={{ background: "rgba(255,255,255,0.08)", color: BRAND_COLORS.textMuted }}
              >
                <CheckCircle2 className="w-3.5 h-3.5" style={{ color: BRAND_COLORS.tealFull }} />
                {ch}
              </div>
            ))}
          </div>
        </div>
        <div className="trac-accent-bar" />
      </div>

      {/* ── Tab navigation ── */}
      <div className="bg-white border-b border-border sticky top-0 z-10">
        <div className="container">
          <div className="flex gap-1 py-2">
            {[
              { key: "faq", label: "Knowledge Base & FAQ", icon: <BookOpen className="w-4 h-4" /> },

              { key: "contact", label: "Contact Support", icon: <Mail className="w-4 h-4" /> },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key as typeof activeTab);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.key ? "text-white" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
                style={activeTab === tab.key ? { background: BRAND_COLORS.tealFull } : {}}
              >
                {tab.icon}
                {tab.label}

              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="container py-10">

        {/* FAQ Tab */}
        {activeTab === "faq" && (
          <div className="max-w-3xl mx-auto space-y-8">
            {FAQ_CATEGORIES.map((cat) => (
              <div key={cat.category}>
                <div className="flex items-center gap-2 mb-4">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: BRAND_COLORS.tealFull + "15", color: BRAND_COLORS.tealFull }}
                  >
                    {cat.icon}
                  </div>
                  <h2 className="text-lg font-semibold" style={{ color: BRAND_COLORS.navyDark }}>
                    {cat.category}
                  </h2>
                </div>
                <Accordion type="single" collapsible className="space-y-2">
                  {cat.items.map((item, i) => (
                    <AccordionItem
                      key={i}
                      value={`${cat.category}-${i}`}
                      className="border border-border rounded-xl px-4 bg-white"
                    >
                      <AccordionTrigger
                        className="text-sm font-semibold text-left"
                        style={{ color: BRAND_COLORS.navyDark }}
                      >
                        {item.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-sm leading-relaxed pb-4" style={{ color: "#4A5568" }}>
                        {item.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))}

            {/* Still need help? */}
            <Card className="border-0 shadow-sm" style={{ background: BRAND_COLORS.navyDark }}>
              <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <p className="font-semibold mb-1" style={{ color: BRAND_COLORS.textLight }}>
                    Can't find what you're looking for?
                  </p>
                  <p className="text-sm" style={{ color: BRAND_COLORS.textMuted }}>
                    Our team is happy to help. Contact us directly.
                  </p>
                </div>
                <div className="flex gap-3 shrink-0">
                  <Button
                    onClick={() => setActiveTab("contact")}
                    className="hover:opacity-90"
                    style={{ background: BRAND_COLORS.coral, color: "white" }}
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Contact Support
                  </Button>

                </div>
              </CardContent>
            </Card>
          </div>
        )}



        {/* Contact Tab */}
        {activeTab === "contact" && (
          <div className="max-w-2xl mx-auto">
            <Card className="border shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle style={{ color: BRAND_COLORS.navyDark }}>Contact Support</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Send us a message and we'll respond within{" "}
                  <strong>{tierConfig.sla}</strong>.
                </p>
              </CardHeader>
              <CardContent>
                <ContactForm tier={tierKey} />
              </CardContent>
            </Card>

            {/* Direct contact options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              <a
                href={`mailto:${BRAND_COPY.tracEmail}`}
                className="flex items-center gap-4 p-4 rounded-xl border bg-white hover:shadow-md transition-all"
                style={{ borderColor: BRAND_COLORS.lightBorder }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: BRAND_COLORS.tealFull + "15", color: BRAND_COLORS.tealFull }}
                >
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: BRAND_COLORS.navyDark }}>Email Us</p>
                  <p className="text-xs text-muted-foreground">{BRAND_COPY.tracEmail}</p>
                </div>
              </a>
              <a
                href={`mailto:${BRAND_COPY.tracEmail}?subject=HOCS%20Demo%20Request&body=Hello%2C%0A%0AI%20would%20like%20to%20request%20a%20demo%20of%20HOCS.%0A%0AOrganisation%3A%20%0AName%3A%20%0A`}
                className="flex items-center gap-4 p-4 rounded-xl border bg-white hover:shadow-md transition-all"
                style={{ borderColor: BRAND_COLORS.lightBorder }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: BRAND_COLORS.coral + "15", color: BRAND_COLORS.coral }}
                >
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: BRAND_COLORS.navyDark }}>Book a Demo</p>
                  <p className="text-xs text-muted-foreground">30-minute guided walkthrough</p>
                </div>
              </a>
            </div>
          </div>
        )}
      </div>

      {/* ── Footer ── */}
      <footer className="py-8 mt-8" style={{ background: BRAND_COLORS.navyDark }}>
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-6">
          <img src={BRAND_ASSETS.tracHorizontalDark} alt="The Responsible AI Center" className="h-8 w-auto" />
          <div className="text-center sm:text-right">
            <p className="text-xs text-white/60">
              © {new Date().getFullYear()} {BRAND_COPY.tracName}
            </p>
            <p className="text-xs text-white/60 mt-0.5">
              <a href={`mailto:${BRAND_COPY.tracEmail}`} className="hover:text-white/90 transition-colors">
                {BRAND_COPY.tracEmail}
              </a>
              {" · "}
              <a href={`https://${BRAND_COPY.tracUrl}`} target="_blank" rel="noopener noreferrer" className="hover:text-white/90 transition-colors">
                {BRAND_COPY.tracUrl}
              </a>
            </p>
          </div>
        </div>
      </footer>
    </PublicLayout>
  );
}
