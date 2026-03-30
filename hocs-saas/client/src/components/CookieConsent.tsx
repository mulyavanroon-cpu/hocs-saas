/**
 * CookieConsent — GDPR-compliant cookie consent banner.
 *
 * Behaviour:
 * - Shown on first visit to any page (public or authenticated).
 * - Persists the user's choice in localStorage under "cookie_consent".
 * - "Accept all" records consent for functional + analytics cookies.
 * - "Essential only" records consent for strictly necessary cookies only.
 * - "Manage preferences" expands a brief explanation of each category.
 * - Links to the GDPR compliance page for full details.
 *
 * Belgian law (ePrivacy Directive / Law of 13 June 2005) requires prior
 * informed consent for any non-essential cookies. Strictly necessary cookies
 * do not require consent.
 */

import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Cookie, ChevronDown, ChevronUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "cookie_consent";
const BRAND = { navy: "#0F2B3C", teal: "#1A7A6D", coral: "#E8734A" };

type ConsentChoice = {
  essential: true;
  analytics: boolean;
  decidedAt: number; // Unix ms
};

function getStoredConsent(): ConsentChoice | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ConsentChoice) : null;
  } catch {
    return null;
  }
}

function storeConsent(analytics: boolean) {
  const choice: ConsentChoice = {
    essential: true,
    analytics,
    decidedAt: Date.now(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(choice));
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    // Show banner only if no prior decision has been recorded
    const stored = getStoredConsent();
    if (!stored) {
      // Small delay so the page renders first — avoids layout shift on load
      const t = setTimeout(() => setVisible(true), 600);
      return () => clearTimeout(t);
    }
  }, []);

  if (!visible) return null;

  const accept = () => {
    storeConsent(true);
    setVisible(false);
  };

  const essentialOnly = () => {
    storeConsent(false);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      aria-modal="false"
      className="fixed bottom-0 left-0 right-0 z-50 p-4 sm:p-6 flex justify-center"
      style={{ pointerEvents: "none" }}
    >
      <div
        className="w-full max-w-2xl rounded-2xl shadow-2xl border p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: "#fff",
          borderColor: "rgba(15,43,60,0.12)",
          pointerEvents: "auto",
        }}
      >
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: BRAND.navy + "10" }}
            >
              <Cookie className="h-4 w-4" style={{ color: BRAND.navy }} />
            </div>
            <p className="text-sm font-semibold" style={{ color: BRAND.navy }}>
              We use cookies
            </p>
          </div>
          {/* Dismiss without choosing — defaults to essential only */}
          <button
            onClick={essentialOnly}
            aria-label="Dismiss — essential cookies only"
            className="text-muted-foreground hover:text-foreground transition-colors shrink-0 mt-0.5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body copy */}
        <p className="text-xs text-muted-foreground leading-relaxed">
          This site uses strictly necessary cookies to keep you signed in and remember your preferences.
          With your consent, we also use analytics cookies to understand how visitors use HOCS so we can
          improve it.{" "}
          <Link href="/gdpr" className="underline hover:no-underline" style={{ color: BRAND.teal }}>
            Read our GDPR & privacy statement
          </Link>
          .
        </p>

        {/* Expandable preferences */}
        <div>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-1 text-xs font-medium transition-colors hover:opacity-80"
            style={{ color: BRAND.teal }}
          >
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            Manage preferences
          </button>

          {expanded && (
            <div className="mt-3 space-y-2.5">
              {/* Essential */}
              <div className="flex items-start justify-between gap-4 p-3 rounded-xl" style={{ background: "#F4F6F8" }}>
                <div>
                  <p className="text-xs font-semibold" style={{ color: BRAND.navy }}>Strictly necessary</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Session authentication, security tokens, and language preferences. Cannot be disabled.
                  </p>
                </div>
                <span
                  className="text-xs font-medium px-2 py-0.5 rounded-full shrink-0"
                  style={{ background: BRAND.teal + "18", color: BRAND.teal }}
                >
                  Always on
                </span>
              </div>

              {/* Analytics */}
              <div className="flex items-start justify-between gap-4 p-3 rounded-xl" style={{ background: "#F4F6F8" }}>
                <div>
                  <p className="text-xs font-semibold" style={{ color: BRAND.navy }}>Analytics</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Aggregated, anonymised usage data (page views, session duration). No personal data is
                    shared with third parties. Powered by our own analytics service.
                  </p>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">Optional</span>
              </div>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-2 sm:justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={essentialOnly}
            className="text-xs h-8 border-[#DDE4EA] hover:bg-[#F4F6F8]"
            style={{ color: BRAND.navy }}
          >
            Essential only
          </Button>
          <Button
            size="sm"
            onClick={accept}
            className="text-xs h-8 hover:brightness-110 hover:scale-[1.02] active:scale-[0.98] transition-all"
            style={{ backgroundColor: BRAND.teal, color: "#fff" }}
          >
            Accept all
          </Button>
        </div>
      </div>
    </div>
  );
}
