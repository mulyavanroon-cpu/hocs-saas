/**
 * Terms of Service — HOCS platform.
 *
 * Covers: acceptable use, account responsibilities, IP ownership,
 * liability limitations, data processing, governing law (Belgium),
 * and contact details.
 *
 * URL: /terms
 * Last reviewed: March 2026 | Next review: September 2026
 */

import { Link } from "wouter";
import { FileText, ArrowLeft, Calendar, Scale, ShieldCheck, AlertTriangle, Users, Lock, Globe } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import PublicLayout from "@/components/PublicLayout";

const BRAND = { navy: "#0F2B3C", teal: "#1A7A6D", coral: "#E8734A" };

interface Section {
  id: string;
  icon: React.ReactNode;
  title: string;
  content: React.ReactNode;
}

const sections: Section[] = [
  {
    id: "parties",
    icon: <Users className="h-4 w-4" />,
    title: "Parties and acceptance",
    content: (
      <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
        <p>
          These Terms of Service ("Terms") constitute a legally binding agreement between you ("User", "Organisation")
          and <strong className="text-foreground">The Responsible AI Center</strong>, a company registered in Belgium
          ("we", "us", "our"), governing your access to and use of the HOCS — Human Oversight Capacity System platform
          ("Platform").
        </p>
        <p>
          By creating an account, accessing the Platform, or clicking "Accept", you confirm that you have read,
          understood, and agree to be bound by these Terms. If you are accepting on behalf of an organisation,
          you represent that you have authority to bind that organisation.
        </p>
        <p>
          If you do not agree to these Terms, you must not use the Platform.
        </p>
      </div>
    ),
  },
  {
    id: "service",
    icon: <FileText className="h-4 w-4" />,
    title: "Description of service",
    content: (
      <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
        <p>
          HOCS is a practitioner diagnostic platform designed to assess organisational and individual capacity
          for human oversight of AI systems, in alignment with EU AI Act obligations. The Platform provides:
        </p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>AI literacy and human oversight capacity assessments</li>
          <li>Organisational benchmarking and gap analysis</li>
          <li>Regulatory intelligence and compliance guidance</li>
          <li>Reporting and evidence documentation tools</li>
        </ul>
        <p>
          We reserve the right to modify, suspend, or discontinue any part of the Platform at any time,
          with reasonable notice where practicable.
        </p>
      </div>
    ),
  },
  {
    id: "accounts",
    icon: <Lock className="h-4 w-4" />,
    title: "Account responsibilities",
    content: (
      <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
        <p>You are responsible for:</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>Maintaining the confidentiality of your account credentials</li>
          <li>All activity that occurs under your account</li>
          <li>Ensuring that all users within your organisation comply with these Terms</li>
          <li>Notifying us immediately of any unauthorised use of your account at <a href="mailto:info@theraicenter.org" className="underline hover:no-underline" style={{ color: BRAND.teal }}>info@theraicenter.org</a></li>
        </ul>
        <p>
          You must not share account credentials, create accounts on behalf of others without authorisation,
          or use automated means to access the Platform without our prior written consent.
        </p>
      </div>
    ),
  },
  {
    id: "acceptable-use",
    icon: <ShieldCheck className="h-4 w-4" />,
    title: "Acceptable use",
    content: (
      <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
        <p>You agree to use the Platform only for lawful purposes and in accordance with these Terms. You must not:</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>Use the Platform to violate any applicable law or regulation</li>
          <li>Attempt to gain unauthorised access to any part of the Platform or its infrastructure</li>
          <li>Reverse engineer, decompile, or disassemble any part of the Platform</li>
          <li>Transmit any material that is unlawful, harmful, defamatory, or otherwise objectionable</li>
          <li>Use the Platform to conduct assessments on individuals without their informed consent</li>
          <li>Resell or sublicense access to the Platform without our written consent</li>
          <li>Interfere with or disrupt the integrity or performance of the Platform</li>
        </ul>
      </div>
    ),
  },
  {
    id: "ip",
    icon: <Globe className="h-4 w-4" />,
    title: "Intellectual property",
    content: (
      <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
        <p>
          All intellectual property rights in the Platform, including the assessment methodology, practitioner
          instruments, software, content, and branding, are owned by or licensed to The Responsible AI Center.
          Nothing in these Terms transfers any IP rights to you.
        </p>
        <p>
          The Human Oversight Capacity System is jointly developed with{" "}
          <a href="https://www.ethicagroup.ai" target="_blank" rel="noopener noreferrer" className="underline hover:no-underline" style={{ color: BRAND.teal }}>
            Ethica Group Ltd
          </a>
          . All rights in the diagnostic instrument are jointly held.
        </p>
        <p>
          You retain ownership of all data you input into the Platform ("Your Data"). You grant us a limited,
          non-exclusive licence to process Your Data solely to provide the Platform services to you.
        </p>
      </div>
    ),
  },
  {
    id: "data",
    icon: <ShieldCheck className="h-4 w-4" />,
    title: "Data processing and privacy",
    content: (
      <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
        <p>
          We process personal data in accordance with the General Data Protection Regulation (GDPR) and
          applicable Belgian data protection law. Our full privacy and data processing statement is available
          on the{" "}
          <Link href="/gdpr" className="underline hover:no-underline" style={{ color: BRAND.teal }}>
            GDPR & privacy page
          </Link>
          .
        </p>
        <p>
          Where you use the Platform to process personal data of your employees or other individuals, you act
          as the data controller and we act as data processor. A Data Processing Agreement (DPA) is available
          on request at{" "}
          <a href="mailto:info@theraicenter.org" className="underline hover:no-underline" style={{ color: BRAND.teal }}>
            info@theraicenter.org
          </a>
          .
        </p>
      </div>
    ),
  },
  {
    id: "liability",
    icon: <AlertTriangle className="h-4 w-4" />,
    title: "Limitation of liability",
    content: (
      <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
        <p>
          To the fullest extent permitted by applicable law, The Responsible AI Center shall not be liable for
          any indirect, incidental, special, consequential, or punitive damages, including loss of profits,
          data, or goodwill, arising from your use of or inability to use the Platform.
        </p>
        <p>
          Our total aggregate liability to you for any claim arising under or in connection with these Terms
          shall not exceed the fees paid by you in the twelve months preceding the claim.
        </p>
        <p>
          Nothing in these Terms limits our liability for death or personal injury caused by negligence,
          fraud, or any other liability that cannot be excluded under Belgian law.
        </p>
        <p>
          HOCS assessment results are diagnostic indicators intended to support decision-making. They do not
          constitute legal advice and should not be relied upon as the sole basis for regulatory compliance
          decisions.
        </p>
      </div>
    ),
  },
  {
    id: "termination",
    icon: <FileText className="h-4 w-4" />,
    title: "Termination",
    content: (
      <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
        <p>
          Either party may terminate access to the Platform by providing written notice. We may suspend or
          terminate your access immediately if you breach these Terms, fail to pay applicable fees, or if
          required by law.
        </p>
        <p>
          Upon termination, your right to access the Platform ceases. We will retain your data for 30 days
          following termination to allow export, after which it will be deleted in accordance with our
          data retention policy.
        </p>
      </div>
    ),
  },
  {
    id: "governing-law",
    icon: <Scale className="h-4 w-4" />,
    title: "Governing law and disputes",
    content: (
      <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
        <p>
          These Terms are governed by and construed in accordance with the laws of Belgium, without regard
          to its conflict of law provisions.
        </p>
        <p>
          Any dispute arising from or in connection with these Terms shall be subject to the exclusive
          jurisdiction of the courts of Belgium. Before initiating legal proceedings, both parties agree
          to attempt to resolve disputes in good faith through negotiation.
        </p>
        <p>
          If you are a consumer, you may also have the right to use the EU Online Dispute Resolution
          platform at{" "}
          <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer" className="underline hover:no-underline" style={{ color: BRAND.teal }}>
            ec.europa.eu/consumers/odr
          </a>
          .
        </p>
      </div>
    ),
  },
  {
    id: "changes",
    icon: <Calendar className="h-4 w-4" />,
    title: "Changes to these Terms",
    content: (
      <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
        <p>
          We may update these Terms from time to time. We will notify you of material changes by email or
          by displaying a prominent notice on the Platform at least 14 days before the changes take effect.
          Your continued use of the Platform after the effective date constitutes acceptance of the revised Terms.
        </p>
      </div>
    ),
  },
  {
    id: "contact",
    icon: <Users className="h-4 w-4" />,
    title: "Contact",
    content: (
      <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
        <p>For questions about these Terms, please contact:</p>
        <div className="p-4 rounded-xl space-y-1" style={{ background: "#F4F6F8" }}>
          <p className="font-semibold text-foreground">The Responsible AI Center</p>
          <p>Belgium</p>
          <p>
            Email:{" "}
            <a href="mailto:info@theraicenter.org" className="underline hover:no-underline" style={{ color: BRAND.teal }}>
              info@theraicenter.org
            </a>
          </p>
          <p>
            Website:{" "}
            <a href="https://www.theraicenter.org" target="_blank" rel="noopener noreferrer" className="underline hover:no-underline" style={{ color: BRAND.teal }}>
              www.theraicenter.org
            </a>
          </p>
        </div>
      </div>
    ),
  },
];

export default function TermsOfService() {
  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">

        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to home
        </Link>

        {/* Hero */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: BRAND.navy + "10" }}
            >
              <Scale className="h-5 w-5" style={{ color: BRAND.navy }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: BRAND.navy }}>
                Terms of Service
              </h1>
              <p className="text-sm text-muted-foreground">HOCS — Human Oversight Capacity System</p>
            </div>
          </div>

          {/* Review badges */}
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="text-xs gap-1.5">
              <Calendar className="h-3 w-3" />
              Last reviewed: March 2026
            </Badge>
            <Badge variant="outline" className="text-xs gap-1.5" style={{ borderColor: BRAND.teal + "44", color: BRAND.teal }}>
              <Calendar className="h-3 w-3" />
              Next review due: September 2026
            </Badge>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
            Please read these Terms carefully before using the HOCS platform. They explain your rights and
            obligations, how we handle your data, and the legal framework governing your use of our services.
          </p>
        </div>

        {/* Table of contents */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm" style={{ color: BRAND.navy }}>Contents</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="grid sm:grid-cols-2 gap-1">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="text-xs hover:underline transition-colors"
                    style={{ color: BRAND.teal }}
                  >
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {/* Sections */}
        {sections.map((s, i) => (
          <Card key={s.id} id={s.id} className="scroll-mt-20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2.5" style={{ color: BRAND.navy }}>
                <span
                  className="w-6 h-6 rounded-md flex items-center justify-center shrink-0 text-xs font-bold"
                  style={{ background: BRAND.navy + "10", color: BRAND.navy }}
                >
                  {i + 1}
                </span>
                <span className="flex items-center gap-2">
                  <span style={{ color: BRAND.teal }}>{s.icon}</span>
                  {s.title}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>{s.content}</CardContent>
          </Card>
        ))}

        {/* Footer note */}
        <p className="text-xs text-muted-foreground text-center pb-4">
          These Terms were last reviewed in March 2026. For questions, contact{" "}
          <a href="mailto:info@theraicenter.org" className="underline hover:no-underline" style={{ color: BRAND.teal }}>
            info@theraicenter.org
          </a>
          .
        </p>
      </div>
    </PublicLayout>
  );
}
