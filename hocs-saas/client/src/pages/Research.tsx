/**
 * Research & Validation — HOCS instrument development methodology and peer review status.
 *
 * This page provides transparent, honest information about:
 * - The instrument development methodology
 * - Current peer review status
 * - What "practitioner tool" means in practice
 * - How findings will be published when peer review is complete
 *
 * Complies with the project rule: HOCS is described as a practitioner tool,
 * not a validated academic framework, until peer review is complete.
 */

import PublicLayout from "@/components/PublicLayout";
import { BRAND_COLORS } from "@shared/brand";
import {
  FlaskConical,
  BookOpen,
  ClipboardCheck,
  Users,
  BarChart3,
  Mail,
  Clock,
  CheckCircle2,
  Circle,
} from "lucide-react";

// ─── Section: Status badge ────────────────────────────────────────────────────

function StatusBadge({
  status,
  label,
}: {
  status: "complete" | "in-progress" | "planned";
  label: string;
}) {
  const config = {
    complete: {
      icon: <CheckCircle2 className="h-4 w-4" />,
      bg: "#1A7A6D18",
      border: "#1A7A6D44",
      color: "#1A7A6D",
    },
    "in-progress": {
      icon: <Clock className="h-4 w-4" />,
      bg: "#E8734A18",
      border: "#E8734A44",
      color: "#E8734A",
    },
    planned: {
      icon: <Circle className="h-4 w-4" />,
      bg: "#0F2B3C10",
      border: "#0F2B3C22",
      color: "#7A8B99",
    },
  }[status];

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
      style={{ backgroundColor: config.bg, border: `1px solid ${config.border}`, color: config.color }}
    >
      {config.icon}
      {label}
    </span>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Research() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section
        className="py-20 px-4"
        style={{ backgroundColor: BRAND_COLORS.navyDark }}
      >
        <div className="max-w-3xl mx-auto text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest"
            style={{ backgroundColor: "#1A7A6D22", color: "#5BC4B5", border: "1px solid #1A7A6D44" }}>
            <FlaskConical className="h-3.5 w-3.5" />
            Research &amp; Validation
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight">
            Instrument development<br className="hidden sm:block" /> and peer review
          </h1>
          <p className="text-lg text-white/70 max-w-2xl mx-auto leading-relaxed">
            HOCS is a practitioner diagnostic tool. This page explains how the instrument was developed,
            where it currently stands in the peer review process, and what that means for how you should
            interpret and use its outputs.
          </p>
        </div>
      </section>

      {/* Practitioner tool notice */}
      <section className="py-10 px-4" style={{ backgroundColor: "#FFF8F5", borderBottom: "1px solid #E8734A22" }}>
        <div className="max-w-3xl mx-auto">
          <div
            className="rounded-xl p-6 flex gap-4"
            style={{ backgroundColor: "#E8734A0D", border: "1px solid #E8734A33" }}
          >
            <ClipboardCheck className="h-6 w-6 shrink-0 mt-0.5" style={{ color: "#E8734A" }} />
            <div className="space-y-2">
              <p className="font-semibold text-[#0F2B3C]">What "practitioner tool" means</p>
              <p className="text-sm text-[#4A5A6A] leading-relaxed">
                HOCS has been developed using established principles from organisational psychology,
                AI governance research, and EU regulatory requirements. It is designed to generate
                structured, scored evidence of human oversight capacity — evidence that is meaningful
                and actionable for practitioners navigating the EU AI Act and ISO/IEC 42001:2023.
              </p>
              <p className="text-sm text-[#4A5A6A] leading-relaxed">
                However, the instrument has not yet completed formal peer review in an academic journal.
                Until that process is complete, HOCS should be understood as a practitioner tool, not
                as a psychometrically validated academic framework. Scores and findings should be
                interpreted in that context — as structured practitioner evidence, not as clinically
                validated measurements.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Development methodology */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-3xl mx-auto space-y-10">
          <div className="text-center space-y-3">
            <h2 className="text-2xl font-bold text-[#0F2B3C]">Development methodology</h2>
            <p className="text-[#4A5A6A] max-w-xl mx-auto">
              The HOCS instrument was developed through a structured, multi-stage process grounded in
              both regulatory requirements and practitioner insight.
            </p>
          </div>

          <div className="space-y-6">
            {[
              {
                icon: <BookOpen className="h-5 w-5" />,
                title: "Literature review and regulatory mapping",
                description:
                  "The five dimensions — Psychological Safety, Critical Engagement, Conscious Ownership, Growth Orientation, and Adaptive Flexibility — were derived from a structured review of AI governance literature, human factors research, and the specific human oversight obligations in the EU AI Act (Articles 4, 9, 14, and 26) and ISO/IEC 42001:2023.",
              },
              {
                icon: <ClipboardCheck className="h-5 w-5" />,
                title: "Item development and expert review",
                description:
                  "The 50-item instrument was developed iteratively. Items were reviewed by practitioners with expertise in AI governance, organisational psychology, and regulatory compliance. Items were refined to ensure clarity, relevance, and coverage of each dimension.",
              },
              {
                icon: <Users className="h-5 w-5" />,
                title: "Pilot testing with practitioner cohorts",
                description:
                  "The instrument was piloted with practitioner cohorts across financial services, healthcare, and public sector organisations. Pilot feedback informed item refinement, scoring calibration, and the maturity level thresholds (Developing, Emerging, Established, Optimised).",
              },
              {
                icon: <BarChart3 className="h-5 w-5" />,
                title: "Scoring model and risk pattern development",
                description:
                  "The dimensional scoring model and five risk patterns (Silent Automation, Diffused Passivity, Frozen Governance, Lonely Vigilance, Confident Blindness) were developed from pilot data and expert review. They represent practitioner-observed patterns of governance failure, not statistically derived clinical categories.",
              },
            ].map((step, i) => (
              <div key={i} className="flex gap-4">
                <div
                  className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: "#1A7A6D15", color: "#1A7A6D" }}
                >
                  {step.icon}
                </div>
                <div className="space-y-1.5">
                  <p className="font-semibold text-[#0F2B3C]">{step.title}</p>
                  <p className="text-sm text-[#4A5A6A] leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Peer review status */}
      <section className="py-16 px-4" style={{ backgroundColor: "#F7F8FA" }}>
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-3">
            <h2 className="text-2xl font-bold text-[#0F2B3C]">Peer review status</h2>
            <p className="text-[#4A5A6A] max-w-xl mx-auto">
              The following table summarises the current status of each stage in the formal
              validation and peer review process.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#DDE4EA] bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ backgroundColor: "#F0F2F5", borderBottom: "1px solid #DDE4EA" }}>
                  <th className="text-left px-5 py-3 font-semibold text-[#0F2B3C]">Stage</th>
                  <th className="text-left px-5 py-3 font-semibold text-[#0F2B3C]">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F5]">
                {[
                  { stage: "Literature review and regulatory mapping", status: "complete" as const, label: "Complete" },
                  { stage: "Item development and expert review", status: "complete" as const, label: "Complete" },
                  { stage: "Pilot testing with practitioner cohorts", status: "complete" as const, label: "Complete" },
                  { stage: "Scoring model and risk pattern calibration", status: "complete" as const, label: "Complete" },
                  { stage: "Formal psychometric analysis (factor analysis, reliability testing)", status: "in-progress" as const, label: "In progress" },
                  { stage: "Academic journal submission", status: "in-progress" as const, label: "In progress" },
                  { stage: "Peer review completion and publication", status: "planned" as const, label: "Planned" },
                ].map((row, i) => (
                  <tr key={i}>
                    <td className="px-5 py-3.5 text-[#0F2B3C]">{row.stage}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={row.status} label={row.label} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-[#7A8B99] text-center">
            This page will be updated as the peer review process progresses. Last updated: March 2026.
          </p>
        </div>
      </section>

      {/* What changes after peer review */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-3">
            <h2 className="text-2xl font-bold text-[#0F2B3C]">What changes after peer review</h2>
            <p className="text-[#4A5A6A] max-w-xl mx-auto">
              Peer review completion will strengthen the evidence base for HOCS's commercial claims
              and enable more precise language about the instrument's properties.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {[
              {
                title: "Before peer review (current)",
                items: [
                  "HOCS described as a practitioner diagnostic tool",
                  "Scores described as structured, scored evidence",
                  "Dimensions described as structured governance dimensions",
                  "Risk patterns described as practitioner-observed patterns",
                  "No claims of psychometric validation",
                ],
                accent: "#E8734A",
                bg: "#E8734A08",
                border: "#E8734A22",
              },
              {
                title: "After peer review completion",
                items: [
                  "HOCS may be described as a validated practitioner instrument",
                  "Scores may reference psychometric reliability statistics",
                  "Dimensions may reference factor-analytic evidence",
                  "Risk patterns may reference empirical prevalence data",
                  "Published findings may be cited in commercial materials",
                ],
                accent: "#1A7A6D",
                bg: "#1A7A6D08",
                border: "#1A7A6D22",
              },
            ].map((col, i) => (
              <div
                key={i}
                className="rounded-xl p-6 space-y-4"
                style={{ backgroundColor: col.bg, border: `1px solid ${col.border}` }}
              >
                <p className="font-semibold text-[#0F2B3C]">{col.title}</p>
                <ul className="space-y-2">
                  {col.items.map((item, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-[#4A5A6A]">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: col.accent }} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact / updates */}
      <section
        className="py-16 px-4"
        style={{ backgroundColor: BRAND_COLORS.navyDark }}
      >
        <div className="max-w-2xl mx-auto text-center space-y-5">
          <Mail className="h-8 w-8 mx-auto" style={{ color: "#5BC4B5" }} />
          <h2 className="text-2xl font-bold text-white">Stay informed</h2>
          <p className="text-white/70 leading-relaxed">
            If you are a researcher, academic, or practitioner interested in the HOCS instrument's
            development, peer review process, or potential collaboration, please get in touch.
            We will notify existing clients when peer review is complete and findings are published.
          </p>
          <a
            href="mailto:info@theraicenter.org"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: BRAND_COLORS.tealFull }}
          >
            <Mail className="h-4 w-4" />
            info@theraicenter.org
          </a>
        </div>
      </section>
    </PublicLayout>
  );
}
