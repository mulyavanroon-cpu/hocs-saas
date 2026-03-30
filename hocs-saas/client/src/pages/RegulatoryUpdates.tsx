/**
 * Regulatory Updates — Digital Omnibus & EU AI Act Developments
 *
 * A dedicated public-facing page tracking the Digital Omnibus legislative
 * process and key EU AI Act developments. Sourced from official EU institutions.
 *
 * URL: /regulatory-updates
 */
import { useState } from "react";
import { Link } from "wouter";
import { ExternalLink, Calendar, CheckCircle2, Clock, AlertTriangle, FileText, ArrowLeft, Rss, Mail, Bell } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import PublicLayout from "@/components/PublicLayout";

const BRAND = {
  navy: "#0F2B3C",
  teal: "#1A7A6D",
  coral: "#E8734A",
};

type UpdateStatus = "adopted" | "in_progress" | "proposed" | "pending";

interface RegulatoryUpdate {
  id: string;
  date: string;
  title: string;
  summary: string;
  status: UpdateStatus;
  category: "digital_omnibus" | "ai_act" | "gdpr" | "guidance";
  sourceUrl: string;
  sourceLabel: string;
  impact?: string;
}

const UPDATES: RegulatoryUpdate[] = [
  {
    id: "ep-plenary-omnibus-2026-03",
    date: "2026-03-26",
    title: "European Parliament plenary vote on Digital Omnibus on AI",
    summary:
      "The full Parliament is expected to vote on the Digital Omnibus on AI, following the IMCO/LIBE committee joint position adopted on 18 March 2026 (101 votes in favour, 9 against). If adopted, trilogue negotiations with the Council will begin.",
    status: "pending",
    category: "digital_omnibus",
    sourceUrl: "https://www.europarl.europa.eu/news/en/press-room/20260316IPR38219/meps-support-postponement-of-certain-rules-on-artificial-intelligence",
    sourceLabel: "European Parliament",
    impact: "Triggers trilogue negotiations. No change to current legal deadlines until final adoption.",
  },
  {
    id: "ep-committee-omnibus-2026-03-18",
    date: "2026-03-18",
    title: "EP IMCO/LIBE committees adopt joint position on Digital Omnibus",
    summary:
      "The Internal Market and Civil Liberties committees adopted their joint position by 101–9. MEPs propose fixed new dates: 2 December 2027 for high-risk AI (Annex III) and 2 August 2028 for embedded systems. For Article 50 AI content labelling, MEPs propose a shorter extension to 2 November 2026. MEPs also propose a new ban on AI 'nudifier' systems.",
    status: "adopted",
    category: "digital_omnibus",
    sourceUrl: "https://www.europarl.europa.eu/news/en/press-room/20260316IPR38219/meps-support-postponement-of-certain-rules-on-artificial-intelligence",
    sourceLabel: "European Parliament",
    impact: "Parliament's mandate for trilogue. Article 4 AI literacy obligation: no change proposed.",
  },
  {
    id: "council-omnibus-2026-03-13",
    date: "2026-03-13",
    title: "EU Council agrees negotiating mandate on Digital Omnibus on AI",
    summary:
      "The Council agreed its position on the Digital Omnibus on AI. The Council mandate introduces fixed new dates: 2 December 2027 for stand-alone high-risk AI systems (Annex III) and 2 August 2028 for high-risk AI systems embedded in products. The mandate also delays AI regulatory sandboxes to 2 December 2027 and adds a new prohibition on AI systems generating non-consensual intimate content.",
    status: "adopted",
    category: "digital_omnibus",
    sourceUrl: "https://www.consilium.europa.eu/en/press/press-releases/2026/03/13/council-agrees-position-to-streamline-rules-on-artificial-intelligence/",
    sourceLabel: "EU Council",
    impact: "Council's mandate for trilogue. Reinstates obligation for providers to register AI systems in EU database.",
  },
  {
    id: "commission-missed-guidance-2026-02",
    date: "2026-02-03",
    title: "Commission misses deadline for high-risk AI guidance",
    summary:
      "The European Commission missed the 2 February 2026 deadline to publish guidance on how to comply with the high-risk requirements under Article 6 of the AI Act. This guidance was required to help organisations determine whether their AI systems fall within the high-risk classification.",
    status: "in_progress",
    category: "ai_act",
    sourceUrl: "https://iapp.org/news/a/european-commission-misses-deadline-for-ai-act-guidance-on-high-risk-systems",
    sourceLabel: "IAPP",
    impact: "Organisations deploying AI systems should monitor the EU AI Office for updated guidance on Article 6 classification.",
  },
  {
    id: "digital-omnibus-published-2025-11",
    date: "2025-11-19",
    title: "European Commission publishes Digital Omnibus package",
    summary:
      "The Commission published the seventh omnibus package — the Digital Omnibus — consisting of two proposals: one to simplify the EU digital legislative framework and one to amend the AI Act. The AI Act proposal delays high-risk AI obligations by up to 16 months (flexible, triggered when standards are ready) and extends Article 50(2) AI content labelling to 2 February 2027.",
    status: "in_progress",
    category: "digital_omnibus",
    sourceUrl: "https://www.lw.com/en/insights/digital-omnibus-eu-commission-proposes-to-streamline-gdpr-and-eu-ai-act",
    sourceLabel: "Latham & Watkins",
    impact: "Proposal only — not yet law. Original AI Act deadlines remain in force until formal adoption.",
  },
  {
    id: "ai-act-prohibitions-2025-02",
    date: "2025-02-02",
    title: "EU AI Act prohibitions on unacceptable AI systems enter into force",
    summary:
      "The prohibitions on AI systems posing unacceptable risks under Article 5 of the EU AI Act became applicable on 2 February 2025. These include bans on social scoring by public authorities, real-time remote biometric identification in public spaces (with limited exceptions), and AI systems exploiting vulnerabilities of specific groups.",
    status: "adopted",
    category: "ai_act",
    sourceUrl: "https://digital-strategy.ec.europa.eu/en/policies/ai-office",
    sourceLabel: "EU AI Office",
    impact: "Organisations must have ceased any prohibited AI practices. Non-compliance carries fines of up to €35 million or 7% of global annual turnover.",
  },
  {
    id: "ai-act-gpai-codes-2025-08",
    date: "2025-08-02",
    title: "GPAI model obligations and codes of practice apply",
    summary:
      "Obligations for providers of general-purpose AI (GPAI) models under Chapter V of the EU AI Act became applicable on 2 August 2025. The EU AI Office published codes of practice for GPAI model providers, covering transparency, copyright, and systemic risk obligations.",
    status: "adopted",
    category: "ai_act",
    sourceUrl: "https://digital-strategy.ec.europa.eu/en/policies/ai-office",
    sourceLabel: "EU AI Office",
    impact: "GPAI model providers must comply with transparency and copyright obligations. Deployers of GPAI models (such as HOCS) are subject to Article 50 disclosure requirements.",
  },
];

const STATUS_CONFIG: Record<UpdateStatus, { label: string; colour: string; bg: string; icon: React.ElementType }> = {
  adopted: { label: "Adopted", colour: "#1A7A6D", bg: "rgba(26,122,109,0.1)", icon: CheckCircle2 },
  in_progress: { label: "In progress", colour: "#E8734A", bg: "rgba(232,115,74,0.1)", icon: Clock },
  proposed: { label: "Proposed", colour: "#6B7280", bg: "rgba(107,114,128,0.1)", icon: FileText },
  pending: { label: "Pending", colour: "#D97706", bg: "rgba(217,119,6,0.1)", icon: AlertTriangle },
};

const CATEGORY_LABELS: Record<string, string> = {
  digital_omnibus: "Digital Omnibus",
  ai_act: "EU AI Act",
  gdpr: "GDPR",
  guidance: "Guidance",
};

export default function RegulatoryUpdates() {
  const omnibusUpdates = UPDATES.filter((u) => u.category === "digital_omnibus");
  const aiActUpdates = UPDATES.filter((u) => u.category === "ai_act");

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-6 py-12 space-y-10">

        {/* Hero */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant="outline"
              className="text-xs font-medium"
              style={{ borderColor: BRAND.teal + "66", color: BRAND.teal }}
            >
              Regulatory tracker
            </Badge>
            <Badge variant="outline" className="text-xs text-muted-foreground">
              Updated March 2026
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: BRAND.navy }}>
            Regulatory updates
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed max-w-2xl">
            Tracking the Digital Omnibus legislative process and key EU AI Act developments.
            All information is sourced from official EU institutions. Dates marked as indicative
            may change pending the outcome of trilogue negotiations.
          </p>
          <div
            className="flex items-start gap-3 p-4 rounded-xl text-sm"
            style={{ background: "rgba(232,115,74,0.06)", borderLeft: `3px solid ${BRAND.coral}` }}
          >
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" style={{ color: BRAND.coral }} />
            <p className="text-muted-foreground">
              <strong className="font-semibold" style={{ color: BRAND.navy }}>Important:</strong>{" "}
              The Digital Omnibus on AI has not yet been formally adopted. The original EU AI Act
              deadlines remain legally in force until the Omnibus is adopted and published in the
              Official Journal of the European Union. Organisations should plan for compliance with
              current deadlines while monitoring the legislative process.
            </p>
          </div>
        </div>

        {/* Digital Omnibus section */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold" style={{ color: BRAND.navy }}>
              Digital Omnibus on AI
            </h2>
            <span
              className="text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{ background: BRAND.coral + "15", color: BRAND.coral }}
            >
              Trilogue pending
            </span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The Digital Omnibus on AI is a Commission proposal to amend the EU AI Act, primarily
            to delay the application of high-risk AI obligations. The Council and Parliament have
            each adopted their negotiating positions; trilogue negotiations are expected to begin
            after the Parliament plenary vote on 26 March 2026.
          </p>
          <div className="space-y-3">
            {omnibusUpdates.map((update) => {
              const cfg = STATUS_CONFIG[update.status];
              const StatusIcon = cfg.icon;
              return (
                <Card key={update.id} className="overflow-hidden">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                        style={{ background: cfg.bg }}
                      >
                        <StatusIcon className="h-4 w-4" style={{ color: cfg.colour }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-start gap-2 mb-2">
                          <span
                            className="text-xs font-semibold px-2 py-0.5 rounded-full"
                            style={{ background: cfg.bg, color: cfg.colour }}
                          >
                            {cfg.label}
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(update.date).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                          <span
                            className="text-xs px-2 py-0.5 rounded-full"
                            style={{ background: "rgba(15,43,60,0.06)", color: BRAND.navy }}
                          >
                            {CATEGORY_LABELS[update.category]}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold mb-1.5" style={{ color: BRAND.navy }}>
                          {update.title}
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed mb-2">
                          {update.summary}
                        </p>
                        {update.impact && (
                          <div
                            className="flex items-start gap-2 p-2.5 rounded-lg text-xs"
                            style={{ background: "rgba(26,122,109,0.06)", borderLeft: `2px solid ${BRAND.teal}` }}
                          >
                            <span className="font-semibold shrink-0" style={{ color: BRAND.teal }}>
                              HOCS impact:
                            </span>
                            <span className="text-muted-foreground">{update.impact}</span>
                          </div>
                        )}
                        <div className="mt-2.5">
                          <a
                            href={update.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                            style={{ color: BRAND.teal }}
                          >
                            <ExternalLink className="h-3 w-3" />
                            Source: {update.sourceLabel}
                          </a>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* EU AI Act milestones section */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold" style={{ color: BRAND.navy }}>
            EU AI Act — key milestones
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Significant application dates and obligations under Regulation (EU) 2024/1689 that
            have already entered into force or are approaching. Future dates are indicative and
            subject to change pending the Digital Omnibus.
          </p>
          <div className="space-y-3">
            {aiActUpdates.map((update) => {
              const cfg = STATUS_CONFIG[update.status];
              const StatusIcon = cfg.icon;
              return (
                <Card key={update.id} className="overflow-hidden">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                        style={{ background: cfg.bg }}
                      >
                        <StatusIcon className="h-4 w-4" style={{ color: cfg.colour }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-start gap-2 mb-2">
                          <span
                            className="text-xs font-semibold px-2 py-0.5 rounded-full"
                            style={{ background: cfg.bg, color: cfg.colour }}
                          >
                            {cfg.label}
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(update.date).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold mb-1.5" style={{ color: BRAND.navy }}>
                          {update.title}
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed mb-2">
                          {update.summary}
                        </p>
                        {update.impact && (
                          <div
                            className="flex items-start gap-2 p-2.5 rounded-lg text-xs"
                            style={{ background: "rgba(26,122,109,0.06)", borderLeft: `2px solid ${BRAND.teal}` }}
                          >
                            <span className="font-semibold shrink-0" style={{ color: BRAND.teal }}>
                              HOCS impact:
                            </span>
                            <span className="text-muted-foreground">{update.impact}</span>
                          </div>
                        )}
                        <div className="mt-2.5">
                          <a
                            href={update.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                            style={{ color: BRAND.teal }}
                          >
                            <ExternalLink className="h-3 w-3" />
                            Source: {update.sourceLabel}
                          </a>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Further resources */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2" style={{ color: BRAND.navy }}>
              <Rss className="h-4 w-4" style={{ color: BRAND.teal }} />
              Official sources
            </CardTitle>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-2 gap-3">
            {[
              { label: "EU AI Office", url: "https://digital-strategy.ec.europa.eu/en/policies/ai-office", desc: "Official EU AI Act guidance and publications" },
              { label: "EU AI Act full text", url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689", desc: "Regulation (EU) 2024/1689 on the Official Journal" },
              { label: "EU AI Act Tracker", url: "https://artificialintelligenceact.eu", desc: "Article-by-article tracker and implementation status" },
              { label: "EP Think Tank — Digital Omnibus", url: "https://epthinktank.eu/2026/02/12/digital-omnibus-on-ai-eu-legislation-in-progress/", desc: "Legislative progress briefing from the EP Think Tank" },
              { label: "Council negotiating mandate", url: "https://www.consilium.europa.eu/en/press/press-releases/2026/03/13/council-agrees-position-to-streamline-rules-on-artificial-intelligence/", desc: "EU Council position on Digital Omnibus (13 Mar 2026)" },
              { label: "EP committee position", url: "https://www.europarl.europa.eu/news/en/press-room/20260316IPR38219/meps-support-postponement-of-certain-rules-on-artificial-intelligence", desc: "IMCO/LIBE joint position (18 Mar 2026)" },
            ].map((r) => (
              <a
                key={r.url}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-3 rounded-xl border transition-all hover:opacity-80"
                style={{ borderColor: "rgba(15,43,60,0.1)" }}
              >
                <ExternalLink className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: BRAND.teal }} />
                <div>
                  <p className="text-xs font-semibold" style={{ color: BRAND.navy }}>{r.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{r.desc}</p>
                </div>
              </a>
            ))}
          </CardContent>
        </Card>

        {/* Subscribe to regulatory updates */}
        <Card style={{ background: `linear-gradient(135deg, ${BRAND.navy}08, ${BRAND.teal}0A)`, borderColor: BRAND.teal + "33" }}>
          <CardContent className="pt-6">
            <SubscribeForm />
          </CardContent>
        </Card>

      </div>
    </PublicLayout>
  );
}

// ─── Subscribe Form ───────────────────────────────────────────────────────────

function SubscribeForm() {
  const BRAND = { navy: "#0F2B3C", teal: "#1A7A6D", coral: "#E8734A" };
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const subscribeMutation = trpc.regulatorySubscribers.subscribe.useMutation({
    onSuccess: () => setStatus("success"),
    onError: (err) => {
      setStatus("idle");
      setErrorMsg(err.message ?? "Something went wrong. Please try again.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    setStatus("submitting");
    setErrorMsg("");
    subscribeMutation.mutate({ email });
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
      {/* Icon + copy */}
      <div className="flex items-start gap-3 flex-1">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: BRAND.teal + "18" }}
        >
          <Bell className="h-5 w-5" style={{ color: BRAND.teal }} />
        </div>
        <div>
          <p className="text-sm font-semibold" style={{ color: BRAND.navy }}>
            Stay informed on regulatory changes
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Receive a concise digest when new EU AI Act or Digital Omnibus developments are added.
            No spam — unsubscribe at any time.
          </p>
        </div>
      </div>

      {/* Form */}
      {status === "success" ? (
        <div
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium"
          style={{ background: BRAND.teal + "15", color: BRAND.teal }}
        >
          <CheckCircle2 className="h-4 w-4" />
          You’re subscribed. We’ll be in touch.
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto"
        >
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <Input
                type="email"
                placeholder="your@organisation.eu"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setErrorMsg(""); }}
                className="h-8 text-xs w-56"
                disabled={status === "submitting"}
                required
              />
            </div>
            {errorMsg && (
              <p className="text-xs" style={{ color: BRAND.coral }}>{errorMsg}</p>
            )}
          </div>
          <Button
            type="submit"
            size="sm"
            disabled={status === "submitting"}
            style={{ backgroundColor: BRAND.teal, color: "#fff" }}
            className="hover:opacity-90 text-xs h-8"
          >
            {status === "submitting" ? "Subscribing…" : "Subscribe"}
          </Button>
        </form>
      )}
    </div>
  );
}
