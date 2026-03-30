/**
 * Home — HOCS login/SSO landing page.
 *
 * Authenticated users: single "Go to Dashboard" CTA.
 * Unauthenticated users: sign-in button + SSO option + brief product statement.
 * No scrolling content — all detail lives in the Sectors, Tiers, and Support subpages.
 *
 * Design notes:
 * - Page background: #F0F2F5 (light blue-grey) so the white login card lifts visually
 * - Login card: white with a stronger shadow for depth
 * - Buttons: scale + brightness hover/active transitions for interactivity
 */

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { BRAND_ASSETS, BRAND_COLORS, BRAND_COPY } from "@shared/brand";
import PublicLayout from "@/components/PublicLayout";
import {
  ShieldCheck,
  ArrowRight,
  Lock,
  AlertTriangle,
} from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";

// ─── SSO Email Form ───────────────────────────────────────────────────────────

function SSOHint() {
  const [email, setEmail] = useState("");

  const handleSSO = (e: React.FormEvent) => {
    e.preventDefault();
    const base = getLoginUrl();
    const url = new URL(base);
    if (email.trim()) url.searchParams.set("loginHint", email.trim());
    window.location.href = url.toString();
  };

  return (
    <form onSubmit={handleSSO} className="w-full max-w-sm space-y-3">
      <div className="flex flex-col gap-2">
        <label htmlFor="sso-email" className="text-xs font-medium text-[#7A8B99] uppercase tracking-wider">
          Sign in with your work email
        </label>
        <div className="flex gap-2">
          <input
            id="sso-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@organisation.com"
            className="flex-1 px-3 py-2 text-sm border border-[#DDE4EA] rounded-md bg-white text-[#0F2B3C] placeholder:text-[#7A8B99] focus:outline-none focus:ring-2 focus:ring-[#1A7A6D] focus:border-transparent transition-shadow"
          />
          {/* SSO Continue button — teal with hover scale + brightness */}
          <Button
            type="submit"
            size="sm"
            style={{ backgroundColor: BRAND_COLORS.tealFull, color: "#fff" }}
            className="shrink-0 transition-all duration-150 hover:brightness-110 hover:scale-[1.03] active:scale-[0.97] active:brightness-95 focus-visible:ring-2 focus-visible:ring-[#1A7A6D] focus-visible:ring-offset-2"
          >
            Continue
          </Button>
        </div>
      </div>
      <p className="text-xs text-[#7A8B99] flex items-center gap-1.5">
        <Lock className="h-3 w-3" />
        SSO and enterprise identity providers supported
      </p>
    </form>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Home() {
  const { user, isAuthenticated, loading } = useAuth();
  const orgsQuery = trpc.org.list.useQuery(undefined, { enabled: isAuthenticated });
  const firstOrgId = orgsQuery.data?.[0]?.org?.id;
  const dashboardHref = firstOrgId ? `/dashboard/${firstOrgId}` : "/setup";

  return (
    <PublicLayout fullHeight>
      {/* ── Page background tint — light blue-grey so the white card lifts ── */}
      <div
        className="flex-1 flex items-center justify-center px-4 py-16"
        style={{ backgroundColor: "#F7F8FA" }}
      >
        <div className="w-full max-w-md space-y-8">

          {/* Logo — hocsWordmarkLight (bars + navy HOCS text, light rounded bg) for white hero card */}
          <div className="flex justify-center">
            <img
              src={BRAND_ASSETS.hocsWordmarkLight}
              alt="HOCS"
              className="h-12 w-auto"
            />
          </div>

          {/* Product descriptor */}
          <div className="text-center space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1A7A6D]">
              {BRAND_COPY.hocsSubtitle}
            </p>
            <h1 className="text-2xl font-bold text-[#0F2B3C] leading-snug">
              Measure the human capacity<br className="hidden sm:block" /> to govern AI
            </h1>
            <p className="text-sm text-[#7A8B99] max-w-xs mx-auto">
              A practitioner diagnostic purpose-built for EU AI Act human oversight obligations.
            </p>
            {/* Digital Omnibus status badge */}
            <div className="flex justify-center">
              <Link
                href="/regulatory-updates"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all hover:opacity-80"
                style={{
                  backgroundColor: "#E8734A18",
                  color: "#E8734A",
                  border: "1px solid #E8734A44",
                }}
              >
                <AlertTriangle className="h-3 w-3" />
                Digital Omnibus: trilogue pending — dates subject to change
              </Link>
            </div>
          </div>

          {/* Practitioner tool disclosure note */}
          <div className="text-center">
            <p className="text-xs text-[#7A8B99] leading-relaxed max-w-xs mx-auto">
              HOCS is a practitioner diagnostic tool. Peer review of the underlying instrument is in progress.{" "}
              <Link href="/research" className="underline hover:no-underline" style={{ color: BRAND_COLORS.tealFull }}>
                Learn more
              </Link>
            </p>
          </div>

          {/* Auth panel — card matches the light HOCS logo background #F7F8FA */}
          <div className="border border-[#DDE4EA] rounded-xl shadow-lg p-6 space-y-5" style={{ backgroundColor: "#F7F8FA" }}>
            {loading ? (
              <div className="h-10 bg-[#F4F6F8] rounded-md animate-pulse" />
            ) : isAuthenticated ? (
              /* ── Authenticated state ── */
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-[#F4F6F8] rounded-lg">
                  <div className="h-8 w-8 rounded-full bg-[#1A7A6D] flex items-center justify-center text-white text-sm font-semibold shrink-0">
                    {user?.name?.[0]?.toUpperCase() ?? "U"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0F2B3C] truncate">{user?.name ?? "Signed in"}</p>
                    <p className="text-xs text-[#7A8B99] truncate">{user?.email ?? ""}</p>
                  </div>
                  <ShieldCheck className="h-4 w-4 text-[#1A7A6D] shrink-0 ml-auto" />
                </div>
                {/* Go to Dashboard — teal with hover scale + brightness */}
                <Button
                  asChild
                  className="w-full transition-all duration-150 hover:brightness-110 hover:scale-[1.02] active:scale-[0.98] active:brightness-95 focus-visible:ring-2 focus-visible:ring-[#1A7A6D] focus-visible:ring-offset-2"
                  style={{ backgroundColor: BRAND_COLORS.tealFull, color: "#fff" }}
                >
                  <a href={dashboardHref}>
                    Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              </div>
            ) : (
              /* ── Unauthenticated state ── */
              <div className="space-y-5">
                {/* Primary sign-in button — coral with hover scale + brightness */}
                <Button
                  asChild
                  className="w-full transition-all duration-150 hover:brightness-110 hover:scale-[1.02] active:scale-[0.98] active:brightness-95 focus-visible:ring-2 focus-visible:ring-[#E8603C] focus-visible:ring-offset-2"
                  style={{ backgroundColor: BRAND_COLORS.coral, color: "#fff" }}
                >
                  <a href={getLoginUrl()}>
                    Sign In <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>

                {/* Divider */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 border-t border-[#DDE4EA]" />
                  <span className="text-xs text-[#7A8B99]">or continue with work email</span>
                  <div className="flex-1 border-t border-[#DDE4EA]" />
                </div>

                {/* SSO email form */}
                <SSOHint />
              </div>
            )}
          </div>


        </div>
      </div>
    </PublicLayout>
  );
}
