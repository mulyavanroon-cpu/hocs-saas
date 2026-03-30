/**
 * PublicLayout — Shared layout for all public-facing pages.
 *
 * Design decisions:
 * - Top nav: navy (#0F2B3C) background — matches the HOCS logo background colour
 * - Footer: navy (#0F2B3C) background — matches the TRAC logo background colour
 * - Nav logo: hocsWordmarkTransparentDark (transparent bg, white HOCS text) on the navy nav
 * - Footer: TRAC dark logo + Ethica Group logo with joint development credit
 */

import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { BRAND_ASSETS, BRAND_COLORS, BRAND_COPY } from "@shared/brand";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import {
  Menu,
  X,
  ChevronDown,
  Building2,
  Hospital,
  Landmark,
  ExternalLink,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Ethica Group logo CDN URL
const ETHICA_LOGO_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663149259641/8dNZoCwUrCdHFuP6gCMNTa/EthicaGroup_b962ab11.png";

// ─── Top Navigation ───────────────────────────────────────────────────────────

function TopNav() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const orgsQuery = trpc.org.list.useQuery(undefined, { enabled: isAuthenticated });
  const firstOrgId = orgsQuery.data?.[0]?.org?.id;
  const dashboardHref = firstOrgId ? `/dashboard/${firstOrgId}` : "/setup";

  const isActive = (path: string) =>
    location === path || location.startsWith(path + "/");

  // Link styles on dark navy background
  const navLinkClass = (path: string) =>
    `text-sm font-medium transition-colors ${
      isActive(path)
        ? "text-[#5BC4B5]"          // teal highlight for active
        : "text-white/70 hover:text-white"
    }`;

  return (
    <header
      className="sticky top-0 z-50"
      style={{ backgroundColor: BRAND_COLORS.navyDark, borderBottom: "1px solid rgba(255,255,255,0.08)" }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo — transparent-dark wordmark (bars + white HOCS text) on navy nav */}
          <Link href="/">
            <img
              src={BRAND_ASSETS.hocsWordmarkTransparentDark}
              alt="HOCS"
              className="h-8 w-auto cursor-pointer"
            />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            {/* Sectors dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger
                className={`flex items-center gap-1 ${navLinkClass("/sectors")} outline-none`}
              >
                Sectors <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-52">
                <DropdownMenuItem asChild>
                  <Link href="/sectors/financial-services" className="flex items-center gap-2 cursor-pointer">
                    <Landmark className="h-4 w-4 text-[#1A7A6D]" />
                    Financial Services
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/sectors/healthcare" className="flex items-center gap-2 cursor-pointer">
                    <Hospital className="h-4 w-4 text-[#1A7A6D]" />
                    Healthcare
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/sectors/public-sector" className="flex items-center gap-2 cursor-pointer">
                    <Building2 className="h-4 w-4 text-[#1A7A6D]" />
                    Public Sector
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Link href="/tiers" className={navLinkClass("/tiers")}>
              Tiers
            </Link>

            <Link href="/support" className={navLinkClass("/support")}>
              Support
            </Link>
            <Link href="/regulatory-updates" className={navLinkClass("/regulatory-updates")}>
              Updates
            </Link>
            <Link href="/research" className={navLinkClass("/research")}>
              Research
            </Link>
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <Button
                asChild
                size="sm"
                style={{ backgroundColor: BRAND_COLORS.tealFull, color: "#fff" }}
                className="hover:opacity-90"
              >
                <Link href={dashboardHref}>Go to Dashboard</Link>
              </Button>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white/70 hover:text-white hover:bg-white/10"
                  asChild
                >
                  <a href={getLoginUrl()}>Sign In</a>
                </Button>
                <Button
                  size="sm"
                  style={{ backgroundColor: BRAND_COLORS.coral, color: "#fff" }}
                  className="hover:opacity-90"
                  asChild
                >
                  <a href={getLoginUrl()}>Get Started</a>
                </Button>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 rounded-md text-white/70 hover:text-white"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          className="md:hidden"
          style={{ borderTop: "1px solid rgba(255,255,255,0.08)", backgroundColor: BRAND_COLORS.navyDark }}
        >
          <nav className="max-w-6xl mx-auto px-4 py-4 flex flex-col gap-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/40 px-3 py-1">
              Sectors
            </p>
            <Link
              href="/sectors/financial-services"
              className="flex items-center gap-2 px-3 py-2 rounded-md text-sm text-white/70 hover:text-white hover:bg-white/10"
              onClick={() => setMobileOpen(false)}
            >
              <Landmark className="h-4 w-4" /> Financial Services
            </Link>
            <Link
              href="/sectors/healthcare"
              className="flex items-center gap-2 px-3 py-2 rounded-md text-sm text-white/70 hover:text-white hover:bg-white/10"
              onClick={() => setMobileOpen(false)}
            >
              <Hospital className="h-4 w-4" /> Healthcare
            </Link>
            <Link
              href="/sectors/public-sector"
              className="flex items-center gap-2 px-3 py-2 rounded-md text-sm text-white/70 hover:text-white hover:bg-white/10"
              onClick={() => setMobileOpen(false)}
            >
              <Building2 className="h-4 w-4" /> Public Sector
            </Link>

            <div className="my-2" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }} />

            <Link
              href="/tiers"
              className="px-3 py-2 rounded-md text-sm text-white/70 hover:text-white hover:bg-white/10"
              onClick={() => setMobileOpen(false)}
            >
              Tiers
            </Link>
            <Link
              href="/support"
              className="px-3 py-2 rounded-md text-sm text-white/70 hover:text-white hover:bg-white/10"
              onClick={() => setMobileOpen(false)}
            >
              Support
            </Link>
            <Link
              href="/regulatory-updates"
              className="px-3 py-2 rounded-md text-sm text-white/70 hover:text-white hover:bg-white/10"
              onClick={() => setMobileOpen(false)}
            >
              Regulatory Updates
            </Link>
            <Link
              href="/research"
              className="px-3 py-2 rounded-md text-sm text-white/70 hover:text-white hover:bg-white/10"
              onClick={() => setMobileOpen(false)}
            >
              Research
            </Link>

            <div className="my-2" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }} />

            {user ? (
              <Link
                href={dashboardHref}
                className="px-3 py-2 rounded-md text-sm font-medium text-white text-center"
                style={{ backgroundColor: BRAND_COLORS.tealFull }}
                onClick={() => setMobileOpen(false)}
              >
                Go to Dashboard
              </Link>
            ) : (
              <a
                href={getLoginUrl()}
                className="px-3 py-2 rounded-md text-sm font-medium text-white text-center"
                style={{ backgroundColor: BRAND_COLORS.coral }}
              >
                Sign In / Get Started
              </a>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

function PublicFooter() {
  return (
    <footer style={{ backgroundColor: BRAND_COLORS.navyDark, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-4">

        {/* Single row: TRAC logo | Ethica credit (compact, centred) | copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">

          {/* TRAC logo — dark variant sits naturally on the navy footer */}
          <img
            src={BRAND_ASSETS.tracHorizontalDark}
            alt="The Responsible AI Center"
            className="h-6 w-auto shrink-0"
          />

          {/* Ethica Group joint credit — compact inline pill */}
          <div className="flex items-center gap-1.5 text-xs text-white/45">
            <span className="whitespace-nowrap">Human Oversight Capacity System jointly developed with</span>
            <a
              href="https://www.ethicagroup.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 group hover:text-white/70 transition-colors"
              title="Ethica Group Ltd · Executive Authority under Automation"
            >
              <img
                src={ETHICA_LOGO_URL}
                alt="Ethica Group Ltd"
                className="h-5 w-auto rounded-sm opacity-75 group-hover:opacity-100 transition-opacity"
              />
              <span className="font-medium text-white/60 group-hover:text-white transition-colors whitespace-nowrap">
                Ethica Group Ltd
              </span>
              <ExternalLink className="h-2.5 w-2.5 text-white/30 group-hover:text-white/50 transition-colors shrink-0" />
            </a>
          </div>

          {/* Copyright */}
          <p className="text-xs text-white/40 shrink-0">
            &copy; {new Date().getFullYear()} {BRAND_COPY.tracName}
          </p>
        </div>

        {/* Bottom row: links */}
        <div
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-white/40 pt-3"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          <a
            href="https://theraicenter.org"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white/70 flex items-center gap-1 transition-colors"
          >
            theraicenter.org <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="mailto:info@theraicenter.org"
            className="hover:text-white/70 transition-colors"
          >
            info@theraicenter.org
          </a>
          <Link href="/ai-transparency" className="hover:text-white/70 transition-colors">
            AI Transparency
          </Link>
          <Link href="/gdpr" className="hover:text-white/70 transition-colors">
            GDPR & Privacy
          </Link>
          <Link href="/terms" className="hover:text-white/70 transition-colors">
            Terms of Service
          </Link>
          <Link href="/regulatory-updates" className="hover:text-white/70 transition-colors">
            Regulatory Updates
          </Link>
          <Link href="/support" className="hover:text-white/70 transition-colors">
            Support
          </Link>
          <Link href="/research" className="hover:text-white/70 transition-colors">
            Research &amp; Validation
          </Link>
        </div>

      </div>
    </footer>
  );
}

// ─── Layout Wrapper ───────────────────────────────────────────────────────────

interface PublicLayoutProps {
  children: React.ReactNode;
  /** Pass true to fill the full viewport height (used on the home/login page) */
  fullHeight?: boolean;
}

export default function PublicLayout({ children, fullHeight = false }: PublicLayoutProps) {
  return (
    <div className={`flex flex-col bg-white ${fullHeight ? "min-h-screen" : ""}`}>
      <TopNav />
      <main className={`flex-1 ${fullHeight ? "flex flex-col" : ""}`}>
        {children}
      </main>
      <PublicFooter />
    </div>
  );
}
