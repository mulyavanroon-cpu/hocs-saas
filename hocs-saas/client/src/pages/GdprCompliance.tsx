/**
 * GDPR Compliance — How HOCS and The Responsible AI Center comply with GDPR
 *
 * URL: /gdpr
 * Last reviewed: March 2026 — TRAC registered in Belgium
 */
import { ExternalLink, Shield, Lock, Eye, UserCheck, Trash2, Globe, Mail, FileText, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import PublicLayout from "@/components/PublicLayout";

const BRAND = {
  navy: "#0F2B3C",
  teal: "#1A7A6D",
  coral: "#E8734A",
};

interface Section {
  id: string;
  icon: React.ElementType;
  title: string;
  content: React.ReactNode;
}

export default function GdprCompliance() {
  const sections: Section[] = [
    {
      id: "who-we-are",
      icon: Shield,
      title: "Who we are",
      content: (
        <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>
            HOCS is operated by <strong className="text-foreground">The Responsible AI Center</strong>,
            a consultancy registered in Belgium. The Responsible AI Center acts as the{" "}
            <strong className="text-foreground">data controller</strong> for all personal data processed through the HOCS platform.
          </p>
          <p>
            For any data protection enquiries, please contact us at{" "}
            <a
              href="mailto:info@theraicenter.org"
              className="font-medium hover:underline"
              style={{ color: BRAND.teal }}
            >
              info@theraicenter.org
            </a>
            .
          </p>
        </div>
      ),
    },
    {
      id: "what-we-collect",
      icon: Eye,
      title: "What personal data we collect",
      content: (
        <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>
            HOCS collects and processes the following categories of personal data, depending on how you use the platform:
          </p>
          <div className="rounded-xl overflow-hidden border" style={{ borderColor: "rgba(15,43,60,0.1)" }}>
            <table className="w-full text-xs">
              <thead>
                <tr style={{ background: "rgba(15,43,60,0.05)" }}>
                  <th className="text-left px-4 py-2.5 font-semibold text-foreground">Category</th>
                  <th className="text-left px-4 py-2.5 font-semibold text-foreground">Examples</th>
                  <th className="text-left px-4 py-2.5 font-semibold text-foreground">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "rgba(15,43,60,0.06)" }}>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-foreground">Account data</td>
                  <td className="px-4 py-2.5">Name, work email address, job title, organisation</td>
                  <td className="px-4 py-2.5">Account creation, authentication, and communication</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-foreground">Assessment data</td>
                  <td className="px-4 py-2.5">Assessment responses, dimension scores, readiness indicators</td>
                  <td className="px-4 py-2.5">Generating your AI literacy diagnostic report</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-foreground">Usage data</td>
                  <td className="px-4 py-2.5">Page views, feature interactions, session duration</td>
                  <td className="px-4 py-2.5">Platform improvement and security monitoring</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-foreground">Technical data</td>
                  <td className="px-4 py-2.5">IP address, browser type, device type</td>
                  <td className="px-4 py-2.5">Security, fraud prevention, and service delivery</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            We do not collect or process any special categories of personal data (sensitive data) as defined under Article 9 GDPR,
            such as health data, biometric data, or data revealing racial or ethnic origin.
          </p>
        </div>
      ),
    },
    {
      id: "lawful-basis",
      icon: FileText,
      title: "Our lawful basis for processing",
      content: (
        <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>
            We rely on the following lawful bases under Article 6 GDPR for processing your personal data:
          </p>
          <div className="space-y-2">
            {[
              {
                basis: "Contract (Art. 6(1)(b))",
                desc: "Processing your account and assessment data is necessary to provide the HOCS service you have requested.",
              },
              {
                basis: "Legitimate interests (Art. 6(1)(f))",
                desc: "We process usage and technical data to improve platform security, prevent fraud, and enhance the user experience. Our interests do not override your rights.",
              },
              {
                basis: "Consent (Art. 6(1)(a))",
                desc: "Where we send optional communications such as regulatory update newsletters, we rely on your explicit consent, which you may withdraw at any time.",
              },
              {
                basis: "Legal obligation (Art. 6(1)(c))",
                desc: "We may process data where required by applicable law, including EU AI Act Article 4 compliance documentation obligations.",
              },
            ].map((item) => (
              <div
                key={item.basis}
                className="flex items-start gap-3 p-3 rounded-xl"
                style={{ background: "rgba(26,122,109,0.05)", borderLeft: `2px solid ${BRAND.teal}` }}
              >
                <div className="flex-1">
                  <p className="text-xs font-semibold mb-0.5" style={{ color: BRAND.navy }}>{item.basis}</p>
                  <p className="text-xs">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "data-retention",
      icon: Trash2,
      title: "How long we keep your data",
      content: (
        <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>
            We retain personal data only for as long as necessary for the purposes for which it was collected,
            or as required by law.
          </p>
          <div className="space-y-2 text-xs">
            {[
              { type: "Account data", period: "For the duration of your account, plus 12 months after account closure" },
              { type: "Assessment results", period: "For the duration of your account, plus 12 months after account closure" },
              { type: "Usage logs", period: "90 days, then anonymised for aggregate analytics" },
              { type: "Security and audit logs", period: "12 months" },
              { type: "Consent records", period: "3 years from the date of consent" },
            ].map((item) => (
              <div key={item.type} className="flex gap-3 p-2.5 rounded-lg border" style={{ borderColor: "rgba(15,43,60,0.08)" }}>
                <span className="font-semibold shrink-0 w-36" style={{ color: BRAND.navy }}>{item.type}</span>
                <span className="text-muted-foreground">{item.period}</span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "your-rights",
      icon: UserCheck,
      title: "Your rights under GDPR",
      content: (
        <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>
            Under the GDPR, you have the following rights with respect to your personal data.
            To exercise any of these rights, please contact us at{" "}
            <a href="mailto:info@theraicenter.org" className="font-medium hover:underline" style={{ color: BRAND.teal }}>
              info@theraicenter.org
            </a>
            . We will respond within 30 days.
          </p>
          <div className="grid sm:grid-cols-2 gap-2">
            {[
              { right: "Right of access (Art. 15)", desc: "Request a copy of the personal data we hold about you." },
              { right: "Right to rectification (Art. 16)", desc: "Request correction of inaccurate or incomplete data." },
              { right: "Right to erasure (Art. 17)", desc: "Request deletion of your data where there is no compelling reason to continue processing." },
              { right: "Right to restriction (Art. 18)", desc: "Request that we restrict processing of your data in certain circumstances." },
              { right: "Right to portability (Art. 20)", desc: "Receive your data in a structured, machine-readable format." },
              { right: "Right to object (Art. 21)", desc: "Object to processing based on legitimate interests, including profiling." },
              { right: "Right to withdraw consent", desc: "Withdraw consent at any time where processing is based on consent." },
              { right: "Right to lodge a complaint", desc: "Lodge a complaint with your national data protection authority." },
            ].map((item) => (
              <div
                key={item.right}
                className="p-3 rounded-xl border text-xs"
                style={{ borderColor: "rgba(15,43,60,0.1)" }}
              >
                <p className="font-semibold mb-0.5" style={{ color: BRAND.navy }}>{item.right}</p>
                <p className="text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
          <p className="text-xs">
            If you are based in Belgium, you may also lodge a complaint with the{" "}
                <a
                  href="https://www.dataprotectionauthority.be/citizen"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium hover:underline inline-flex items-center gap-0.5"
                  style={{ color: BRAND.teal }}
                >
                  Autorité de la protection des données / Gegevensbeschermingsautoriteit (APD/GBA) <ExternalLink className="h-3 w-3" />
                </a>
            , the Belgian data protection authority.
          </p>
        </div>
      ),
    },
    {
      id: "data-sharing",
      icon: Globe,
      title: "Who we share data with",
      content: (
        <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>
            We do not sell your personal data. We share data only with trusted third-party processors
            who provide infrastructure and services necessary to operate HOCS, and only under strict
            data processing agreements (DPAs) compliant with Article 28 GDPR.
          </p>
          <div className="space-y-2 text-xs">
            {[
              { processor: "Cloud infrastructure provider", purpose: "Hosting, database, and storage services", location: "EU / EEA" },
              { processor: "Authentication provider", purpose: "Secure sign-in and session management", location: "EU / EEA" },
              { processor: "Email delivery provider", purpose: "Transactional emails (account notifications)", location: "EU / EEA" },
              { processor: "Analytics provider", purpose: "Anonymised usage analytics for platform improvement", location: "EU / EEA" },
            ].map((item) => (
              <div key={item.processor} className="grid grid-cols-3 gap-2 p-2.5 rounded-lg border" style={{ borderColor: "rgba(15,43,60,0.08)" }}>
                <span className="font-semibold" style={{ color: BRAND.navy }}>{item.processor}</span>
                <span className="text-muted-foreground">{item.purpose}</span>
                <span className="text-muted-foreground">{item.location}</span>
              </div>
            ))}
          </div>
          <p>
            We do not transfer personal data outside the European Economic Area (EEA) without appropriate
            safeguards in place, such as Standard Contractual Clauses (SCCs) approved by the European Commission.
          </p>
        </div>
      ),
    },
    {
      id: "security",
      icon: Lock,
      title: "How we protect your data",
      content: (
        <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>
            We implement appropriate technical and organisational measures to protect your personal data
            against unauthorised access, accidental loss, destruction, or alteration, in accordance with
            Article 32 GDPR. These measures include:
          </p>
          <div className="grid sm:grid-cols-2 gap-2 text-xs">
            {[
              "Encryption of data in transit (TLS 1.2+) and at rest",
              "Role-based access controls limiting data access to authorised personnel",
              "Regular security assessments and vulnerability testing",
              "Audit logging of access to personal data",
              "Incident response procedures with 72-hour breach notification capability",
              "Data minimisation — we collect only what is strictly necessary",
            ].map((measure) => (
              <div
                key={measure}
                className="flex items-start gap-2 p-2.5 rounded-lg"
                style={{ background: "rgba(26,122,109,0.05)" }}
              >
                <Shield className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: BRAND.teal }} />
                <span className="text-muted-foreground">{measure}</span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "cookies",
      icon: FileText,
      title: "Cookies and tracking",
      content: (
        <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>
            HOCS uses a minimal set of cookies strictly necessary for the platform to function. We do not
            use advertising cookies or third-party tracking cookies.
          </p>
          <div className="space-y-2 text-xs">
            {[
              { name: "Session cookie", purpose: "Maintains your authenticated session", duration: "Session (expires on browser close)", essential: true },
              { name: "CSRF token", purpose: "Protects against cross-site request forgery attacks", duration: "Session", essential: true },
              { name: "Analytics cookie", purpose: "Anonymised page view counting for platform improvement", duration: "12 months", essential: false },
            ].map((cookie) => (
              <div key={cookie.name} className="flex items-start gap-3 p-2.5 rounded-lg border" style={{ borderColor: "rgba(15,43,60,0.08)" }}>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-semibold" style={{ color: BRAND.navy }}>{cookie.name}</span>
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 py-0"
                      style={cookie.essential
                        ? { borderColor: BRAND.teal + "66", color: BRAND.teal }
                        : { borderColor: "rgba(107,114,128,0.4)", color: "#6B7280" }}
                    >
                      {cookie.essential ? "Essential" : "Optional"}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground">{cookie.purpose} · {cookie.duration}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "contact",
      icon: Mail,
      title: "Contact and complaints",
      content: (
        <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>
            For any questions about this GDPR compliance statement, to exercise your data subject rights,
            or to raise a data protection concern, please contact:
          </p>
          <div
            className="p-4 rounded-xl border"
            style={{ borderColor: "rgba(15,43,60,0.12)", background: "rgba(15,43,60,0.02)" }}
          >
            <p className="font-semibold text-foreground mb-1">The Responsible AI Center</p>
            <p>Data protection enquiries</p>
            <a
              href="mailto:info@theraicenter.org"
              className="font-medium hover:underline inline-flex items-center gap-1 mt-1"
              style={{ color: BRAND.teal }}
            >
              <Mail className="h-3.5 w-3.5" />
              info@theraicenter.org
            </a>
          </div>
          <p>
            If you are not satisfied with our response, you have the right to lodge a complaint with
            the supervisory authority in your EU member state. As The Responsible AI Center is registered in Belgium, our lead supervisory authority is the{" "}
                <a
                  href="https://www.dataprotectionauthority.be/citizen"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium hover:underline inline-flex items-center gap-0.5"
                  style={{ color: BRAND.teal }}
                >
                  Autorité de la protection des données / Gegevensbeschermingsautoriteit (APD/GBA) <ExternalLink className="h-3 w-3" />
                </a>
            .
          </p>
        </div>
      ),
    },
  ];

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">

        {/* Hero */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant="outline"
              className="text-xs font-medium"
              style={{ borderColor: BRAND.teal + "66", color: BRAND.teal }}
            >
              Data protection
            </Badge>
            <Badge variant="outline" className="text-xs text-muted-foreground">
              Last reviewed: March 2026
            </Badge>
            <Badge variant="outline" className="text-xs text-muted-foreground">
              Next review due: September 2026
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: BRAND.navy }}>
            GDPR compliance
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed max-w-2xl">
            This page explains how The Responsible AI Center processes personal data in connection
            with the HOCS platform, in compliance with Regulation (EU) 2016/679 (the General Data
            Protection Regulation).
          </p>
          <div
            className="flex items-start gap-3 p-4 rounded-xl text-sm"
            style={{ background: "rgba(26,122,109,0.06)", borderLeft: `3px solid ${BRAND.teal}` }}
          >
            <Shield className="h-4 w-4 shrink-0 mt-0.5" style={{ color: BRAND.teal }} />
            <p className="text-muted-foreground">
              <strong className="font-semibold" style={{ color: BRAND.navy }}>Our commitment:</strong>{" "}
              HOCS is designed with data minimisation and privacy by design as core principles.
              We collect only what is strictly necessary to provide the service, we store it securely
              within the EU, and we never sell your data to third parties.
            </p>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-5">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <Card key={section.id} id={section.id}>
                <CardHeader className="pb-3">
                  <CardTitle
                    className="text-base flex items-center gap-2.5"
                    style={{ color: BRAND.navy }}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: BRAND.teal + "15" }}
                    >
                      <Icon className="h-4 w-4" style={{ color: BRAND.teal }} />
                    </div>
                    {section.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>{section.content}</CardContent>
              </Card>
            );
          })}
        </div>

        {/* Related links */}
        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href="https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0679"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-all hover:opacity-80"
            style={{ borderColor: BRAND.teal + "66", color: BRAND.teal }}
          >
            <ExternalLink className="h-3 w-3" />
            GDPR full text (EUR-Lex)
          </a>
          <a
            href="https://www.dataprotectionauthority.be/citizen"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-all hover:opacity-80"
            style={{ borderColor: "rgba(15,43,60,0.2)", color: BRAND.navy }}
          >
            <ExternalLink className="h-3 w-3" />
            APD/GBA (Belgian DPA)
          </a>
          <a
            href="https://edpb.europa.eu"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-all hover:opacity-80"
            style={{ borderColor: "rgba(15,43,60,0.2)", color: BRAND.navy }}
          >
            <ExternalLink className="h-3 w-3" />
            European Data Protection Board
          </a>
        </div>

      </div>
    </PublicLayout>
  );
}
