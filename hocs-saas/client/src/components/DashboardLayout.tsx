import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getLoginUrl } from "@/const";
import { useIsMobile } from "@/hooks/useMobile";
import {
  BarChart3, BookOpen, Briefcase, Building2, ClipboardList, FileText, HelpCircle, KeyRound, LayoutDashboard, Languages, Lock, LogOut,
  Newspaper, PanelLeft, PlayCircle, Scale, Settings, Shield, ShieldCheck, Sparkles, TrendingUp, UserCircle, Users, Zap
} from "lucide-react";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from './DashboardLayoutSkeleton';
import { Button } from "./ui/button";
import { BRAND_ASSETS, BRAND_COLORS } from "@shared/brand";
import { resetWelcomeTour } from "@/components/WelcomeTour";
import { getUnreadChangelogCount } from "@/pages/Changelog";

const SIDEBAR_WIDTH_KEY = "hocs-sidebar-width";
const DEFAULT_WIDTH = 248;
const MIN_WIDTH = 200;
const MAX_WIDTH = 380;

// ─── TRAC 4-bar icon mark (inline SVG) ────────────────────────────────────────
function TracBarsIcon({ size = 20 }: { size?: number }) {
  const barW = size * 0.72;
  const barH = size * 0.14;
  const gap = size * 0.04;
  const totalH = barH * 4 + gap * 3;
  const offsetY = (size - totalH) / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      {[
        { opacity: 0.35, color: "#1A7A6D" },
        { opacity: 0.55, color: "#1A7A6D" },
        { opacity: 0.80, color: "#1A7A6D" },
        { opacity: 1.00, color: "#E8734A" },
      ].map((bar, i) => (
        <rect
          key={i}
          x={(size - barW) / 2}
          y={offsetY + i * (barH + gap)}
          width={barW}
          height={barH}
          rx={barH * 0.35}
          fill={bar.color}
          opacity={bar.opacity}
        />
      ))}
    </svg>
  );
}

/** Returns true if the tier grants Enterprise-level access */
function isEnterpriseTier(tier: string | null | undefined): boolean {
  return tier === "enterprise" || tier === "enterprise_plus";
}

/** Returns true if the tier grants Professional-or-above access */
function isProfessionalTier(tier: string | null | undefined): boolean {
  return tier === "professional" || isEnterpriseTier(tier);
}

export default function DashboardLayout({
  children,
  orgId,
}: {
  children: React.ReactNode;
  orgId?: number;
}) {
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem(SIDEBAR_WIDTH_KEY);
    return saved ? parseInt(saved, 10) : DEFAULT_WIDTH;
  });
  const { loading, user } = useAuth();

  useEffect(() => {
    localStorage.setItem(SIDEBAR_WIDTH_KEY, sidebarWidth.toString());
  }, [sidebarWidth]);

  if (loading) {
    return <DashboardLayoutSkeleton />;
  }

  if (!user) {
    return (
      <div
        className="flex items-center justify-center min-h-screen"
        style={{ background: BRAND_COLORS.navyDark }}
      >
        <div className="flex flex-col items-center gap-8 p-8 max-w-md w-full">
          {/* HOCS logo — transparent-dark wordmark (bars + white text) on dark navy sign-in screen */}
          <img
            src={BRAND_ASSETS.hocsWordmarkTransparentDark}
            alt="HOCS"
            className="h-14 w-auto"
          />
          <div className="flex flex-col items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-center" style={{ color: BRAND_COLORS.textLight }}>
              Sign in to continue
            </h1>
            <p className="text-sm text-center max-w-sm" style={{ color: BRAND_COLORS.textMuted }}>
              Access to the HOCS dashboard requires authentication.
            </p>
          </div>
          <Button
            onClick={() => { window.location.href = getLoginUrl(); }}
            size="lg"
            className="w-full hover:opacity-90"
            style={{ background: BRAND_COLORS.coral, color: "white" }}
          >
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider
      style={{ "--sidebar-width": `${sidebarWidth}px` } as CSSProperties}
    >
      <DashboardLayoutContent setSidebarWidth={setSidebarWidth} orgId={orgId}>
        {children}
      </DashboardLayoutContent>
    </SidebarProvider>
  );
}

type DashboardLayoutContentProps = {
  children: React.ReactNode;
  setSidebarWidth: (width: number) => void;
  orgId?: number;
};

function DashboardLayoutContent({
  children,
  setSidebarWidth,
  orgId,
}: DashboardLayoutContentProps) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  // ── Changelog unread count (recalculated on each render, stored in localStorage) ──────────
  const [unreadChangelog, setUnreadChangelog] = useState(() => getUnreadChangelogCount());
  // Refresh count whenever the user navigates (location changes)
  useEffect(() => { setUnreadChangelog(getUnreadChangelogCount()); }, [location]);
  // ── Platform admin check (drives the Platform Admin sidebar item) ──────────────────
  const isPlatformOwner = user?.role === "admin";

  // ── Org data (for tier gating) ───────────────────────────────────────────
  const orgQuery = trpc.org.get.useQuery(
    { orgId: orgId! },
    { enabled: !!orgId, staleTime: 120_000 }
  );
  const subscriptionTier = orgQuery.data?.subscriptionTier ?? null;
  const hasEnterprise = isEnterpriseTier(subscriptionTier);
  const hasProfessional = isProfessionalTier(subscriptionTier);

  // ── Badge queries ────────────────────────────────────────────────────────
  const membersQuery = trpc.org.members.useQuery(
    { orgId: orgId! },
    { enabled: !!orgId, staleTime: 60_000 }
  );
  const memberCount = membersQuery.data?.length ?? null;

  const assessmentsQuery = trpc.assessment.list.useQuery(
    { orgId: orgId! },
    { enabled: !!orgId, staleTime: 60_000 }
  );
  const activeAssessmentCount = assessmentsQuery.data
    ? assessmentsQuery.data.filter((a: { status: string }) => a.status === "active").length || null
    : null;

  const pulseQuery = trpc.pulse.list.useQuery(
    { orgId: orgId! },
    { enabled: !!orgId, staleTime: 60_000 }
  );
  const pendingPulseCount = pulseQuery.data
    ? pulseQuery.data.filter((p: { status: string | null }) =>
        p.status === "scheduled" || p.status === "active"
      ).length || null
    : null;

  const reportsQuery = trpc.report.undownloadedCount.useQuery(
    { orgId: orgId! },
    { enabled: !!orgId, staleTime: 60_000 }
  );
  const undownloadedReportCount = reportsQuery.data?.count || null;

  // ── Menu definition ──────────────────────────────────────────────────────
  // locked: true  → show lock icon + upgrade tooltip (item is still clickable but
  //                  the page itself will show an upgrade prompt)
  // requiredTier: label shown in the tooltip
  const menuItems = orgId
    ? [
        // ── Measure ──────────────────────────────────────────────────────────
        { divider: true, sectionLabel: "Measure" } as any,
        { icon: LayoutDashboard, label: "Overview", path: `/dashboard/${orgId}` },
        { icon: BarChart3, label: "Assessments", path: `/dashboard/${orgId}/assessments`, badge: activeAssessmentCount },
        { icon: TrendingUp, label: "Pulse Surveys", path: `/dashboard/${orgId}/pulse`, badge: pendingPulseCount },
        // ── Analyse ──────────────────────────────────────────────────────────
        { divider: true, sectionLabel: "Analyse" } as any,
        { icon: Sparkles, label: "AI Insights", path: `/dashboard/${orgId}/insights` },
        { icon: Zap, label: "Action Plans", path: `/dashboard/${orgId}/action-plans` },
        { icon: FileText, label: "Reports", path: `/dashboard/${orgId}/reports`, badge: undownloadedReportCount, dot: true },
        // ── Comply ───────────────────────────────────────────────────────────
        { divider: true, sectionLabel: "Comply" } as any,
        { icon: Scale, label: "Regulatory", path: `/dashboard/${orgId}/regulatory` },
        { icon: ShieldCheck, label: "FRIA (Art. 27)", path: `/dashboard/${orgId}/fria` },
        { icon: Shield, label: "ISO 42001", path: `/dashboard/${orgId}/iso42001` },
        // ── Engage ───────────────────────────────────────────────────────────
        { divider: true, sectionLabel: "Engage" } as any,
        { icon: BookOpen, label: "Community", path: `/dashboard/${orgId}/community` },
        { icon: Briefcase, label: "Advisory", path: `/dashboard/${orgId}/advisory` },
        { icon: Newspaper, label: "What's New", path: `/changelog`, external: true, dot: unreadChangelog > 0, badge: unreadChangelog > 0 ? unreadChangelog : null },
        // ── Manage ───────────────────────────────────────────────────────────
        { divider: true, sectionLabel: "Manage" } as any,
        { icon: Users, label: "Team", path: `/dashboard/${orgId}/members`, badge: memberCount },
        { icon: Settings, label: "Settings", path: `/dashboard/${orgId}/settings` },
        {
          icon: Shield,
          label: "Audit Log",
          path: `/dashboard/${orgId}/audit-log`,
          locked: !hasProfessional,
          requiredTier: "Professional",
        },
        {
          icon: Building2,
          label: "Business Units",
          path: `/dashboard/${orgId}/business-units`,
          locked: !hasEnterprise,
          requiredTier: "Enterprise",
        },
        {
          icon: ClipboardList,
          label: "Custom Questions",
          path: `/dashboard/${orgId}/custom-questions`,
          locked: !hasEnterprise,
          requiredTier: "Enterprise",
        },
        {
          icon: KeyRound,
          label: "Enterprise Auth",
          path: `/dashboard/${orgId}/enterprise-auth`,
          locked: !hasEnterprise,
          requiredTier: "Enterprise",
        },
        {
          icon: FileText,
          label: "Adv. Reporting",
          path: `/dashboard/${orgId}/advanced-reporting`,
          locked: !hasEnterprise,
          requiredTier: "Enterprise",
        },
        {
          icon: Zap,
          label: "GRC Integration",
          path: `/dashboard/${orgId}/grc-integration`,
          locked: !hasEnterprise,
          requiredTier: "Enterprise",
        },
        {
          icon: BarChart3,
          label: "Adv. Analytics",
          path: `/dashboard/${orgId}/advanced-analytics`,
          locked: !hasEnterprise,
          requiredTier: "Enterprise",
        },
        ...(user?.role === "admin"
          ? [{
              icon: Languages as React.ElementType,
              label: "Translations",
              path: `/dashboard/${orgId}/translation-handoff`,
            }]
          : []),
        ...(isPlatformOwner
          ? [{
              icon: Shield as React.ElementType,
              label: "Platform Admin",
              path: `/dashboard/${orgId}/platform-admin`,
            }]
          : []),
      ]
    : [{ icon: LayoutDashboard, label: "Dashboard", path: "/" }];

  const activeMenuItem = menuItems.find(
    (item) =>
      location.startsWith(item.path) &&
      (item.path !== `/dashboard/${orgId}` || location === `/dashboard/${orgId}`)
  );

  useEffect(() => {
    if (isCollapsed) setIsResizing(false);
  }, [isCollapsed]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const sidebarLeft = sidebarRef.current?.getBoundingClientRect().left ?? 0;
      const newWidth = e.clientX - sidebarLeft;
      if (newWidth >= MIN_WIDTH && newWidth <= MAX_WIDTH) setSidebarWidth(newWidth);
    };
    const handleMouseUp = () => setIsResizing(false);
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing, setSidebarWidth]);

  return (
    <TooltipProvider delayDuration={300}>
      <>
        <div className="relative" ref={sidebarRef}>
          <Sidebar collapsible="icon" className="border-r-0" disableTransition={isResizing}>

            {/* ── Sidebar Header — HOCS logo ─────────────────────────────────── */}
            <SidebarHeader
              className="h-16 justify-center border-b border-sidebar-border"
              style={{ background: BRAND_COLORS.navyDark }}
            >
              <div className="flex items-center gap-3 px-2 w-full">
                <button
                  onClick={toggleSidebar}
                  className="h-8 w-8 flex items-center justify-center hover:bg-white/10 rounded-lg transition-colors shrink-0"
                  aria-label="Toggle navigation"
                >
                  <PanelLeft className="h-4 w-4 text-white/60" />
                </button>
                {!isCollapsed ? (
                  /* Full HOCS logo when expanded — transparent-dark wordmark on dark navy sidebar */
                  <img
                    src={BRAND_ASSETS.hocsWordmarkTransparentDark}
                    alt="HOCS"
                    className="h-7 w-auto"
                  />
                ) : (
                  /* Just the 4-bar icon mark when collapsed */
                  <TracBarsIcon size={20} />
                )}
              </div>
            </SidebarHeader>

            {/* ── Nav Items ─────────────────────────────────────────────────── */}
            <SidebarContent
              className="gap-0 pt-2"
              style={{ background: BRAND_COLORS.navyDark }}
            >
              <SidebarMenu className="px-2 py-1">
                {menuItems.map((item, idx) => {
                  // ── Section divider ─────────────────────────────────────────────
                  if ('divider' in item && item.divider) {
                    return (
                      <div key={`divider-${item.sectionLabel}`} className={`${idx > 0 ? 'mt-3' : 'mt-1'} mb-1`}>
                        {!isCollapsed && (
                          <p
                            className="px-3 text-[9px] font-semibold uppercase tracking-widest select-none"
                            style={{ color: 'rgba(247,248,250,0.30)' }}
                          >
                            {item.sectionLabel}
                          </p>
                        )}
                        {isCollapsed && idx > 0 && (
                          <div className="mx-3 h-px" style={{ background: 'rgba(247,248,250,0.10)' }} />
                        )}
                      </div>
                    );
                  }

                  const isActive = !!activeMenuItem && activeMenuItem.path === item.path;
                  const isLocked = 'locked' in item && item.locked;
                  const requiredTier = 'requiredTier' in item ? item.requiredTier : undefined;

                  const isExternal = 'external' in item && item.external;

                  const buttonContent = (
                    <SidebarMenuButton
                      isActive={isActive}
                      onClick={() => isExternal ? (window.location.href = item.path) : setLocation(item.path)}
                      tooltip={item.label}
                      className="h-10 transition-all font-normal hover:bg-white/10"
                      style={{
                        color: isLocked
                          ? "rgba(247,248,250,0.35)"
                          : isActive
                          ? BRAND_COLORS.coral
                          : "rgba(247,248,250,0.70)",
                        background: isActive ? "rgba(232,115,74,0.12)" : undefined,
                      }}
                    >
                      {/* Icon + optional notification dot */}
                      <div className="relative shrink-0">
                        <item.icon
                          className="h-4 w-4"
                          style={{
                            color: isLocked
                              ? "rgba(247,248,250,0.25)"
                              : isActive
                              ? BRAND_COLORS.coral
                              : "rgba(247,248,250,0.55)",
                          }}
                        />
                        {'dot' in item && item.dot && item.badge !== null && (
                          <span
                            className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full"
                            style={{ background: "#F59E0B" }}
                          />
                        )}
                      </div>

                      {/* Label */}
                      <span className="flex-1">{item.label}</span>

                      {/* Lock icon for gated items */}
                      {isLocked && !isCollapsed && (
                        <Lock
                          className="h-3 w-3 shrink-0 ml-auto"
                          style={{ color: "rgba(247,248,250,0.30)" }}
                        />
                      )}

                      {/* Numeric badge (non-dot items) */}
                      {'badge' in item && item.badge !== null && !isCollapsed && !('dot' in item && item.dot) && !isLocked && (
                        <span
                          className="ml-auto text-[10px] font-semibold leading-none px-1.5 py-0.5 rounded-full"
                          style={{
                            background: isActive ? BRAND_COLORS.coral : "rgba(255,255,255,0.15)",
                            color: isActive ? "#fff" : "rgba(247,248,250,0.80)",
                          }}
                        >
                          {item.badge}
                        </span>
                      )}

                      {/* Amber "X new" badge for dot items */}
                      {'dot' in item && item.dot && item.badge !== null && !isCollapsed && (
                        <span
                          className="ml-auto text-[10px] font-semibold leading-none px-1.5 py-0.5 rounded-full"
                          style={{ background: "rgba(245,158,11,0.20)", color: "#F59E0B" }}
                        >
                          {item.badge} new
                        </span>
                      )}
                    </SidebarMenuButton>
                  );

                  return (
                    <SidebarMenuItem key={item.path + item.label}>
                      {isLocked && requiredTier ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            {buttonContent}
                          </TooltipTrigger>
                          <TooltipContent
                            side="right"
                            className="max-w-[200px] text-xs"
                          >
                            <div className="flex flex-col gap-1">
                              <span className="font-semibold">
                                {requiredTier} feature
                              </span>
                              <span className="text-muted-foreground">
                                Upgrade to {requiredTier} to unlock {item.label}.
                              </span>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        buttonContent
                      )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarContent>

            {/* ── Sidebar Footer — The Responsible AI Center logo + user ─────── */}
            <SidebarFooter
              className="border-t border-white/10"
              style={{ background: BRAND_COLORS.navyDark }}
            >
              {/* Subscription tier pill */}
              {!isCollapsed && subscriptionTier && (
                <div className="px-3 pt-3 pb-0 flex items-center gap-2">
                  <span
                    className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
                    style={{
                      background: isEnterpriseTier(subscriptionTier)
                        ? "rgba(26,122,109,0.25)"
                        : subscriptionTier === "professional"
                        ? "rgba(232,115,74,0.20)"
                        : "rgba(255,255,255,0.10)",
                      color: isEnterpriseTier(subscriptionTier)
                        ? "#1A7A6D"
                        : subscriptionTier === "professional"
                        ? BRAND_COLORS.coral
                        : "rgba(247,248,250,0.50)",
                      border: `1px solid ${
                        isEnterpriseTier(subscriptionTier)
                          ? "rgba(26,122,109,0.40)"
                          : subscriptionTier === "professional"
                          ? "rgba(232,115,74,0.35)"
                          : "rgba(255,255,255,0.15)"
                      }`,
                    }}
                  >
                    {subscriptionTier === "enterprise_plus"
                      ? "Enterprise+"
                      : subscriptionTier.charAt(0).toUpperCase() + subscriptionTier.slice(1)}
                  </span>
                </div>
              )}

              {/* The Responsible AI Center logo — dark bg variant on dark navy sidebar footer */}
              {!isCollapsed && (
                <div className="px-3 pt-2 pb-1">
                  <img
                    src={BRAND_ASSETS.tracHorizontalDark}
                    alt="The Responsible AI Center"
                    className="h-5 w-auto opacity-70"
                  />
                </div>
              )}

              {/* Support link */}
              <div className="px-3 pb-1">
                <a
                  href="/support"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs hover:bg-white/10 transition-colors w-full"
                  style={{ color: BRAND_COLORS.textMuted }}
                >
                  <HelpCircle className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span>Help &amp; Support</span>}
                </a>
              </div>
              {/* User menu */}
              <div className="p-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-3 rounded-lg px-1 py-1 hover:bg-white/10 transition-colors w-full text-left focus:outline-none">
                      <Avatar className="h-8 w-8 border border-white/20 shrink-0">
                        <AvatarFallback
                          className="text-xs font-semibold text-white"
                          style={{ background: BRAND_COLORS.coral }}
                        >
                          {user?.name?.charAt(0).toUpperCase() ?? "U"}
                        </AvatarFallback>
                      </Avatar>
                      {!isCollapsed && (
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate leading-none" style={{ color: BRAND_COLORS.textLight }}>
                            {user?.name || "—"}
                          </p>
                          <p className="text-xs truncate mt-1" style={{ color: BRAND_COLORS.textMuted }}>
                            {user?.email || "—"}
                          </p>
                        </div>
                      )}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuItem
                      onClick={() => setLocation(`/dashboard/${orgId}/profile`)}
                      className="cursor-pointer"
                    >
                      <UserCircle className="mr-2 h-4 w-4" />
                      <span>My profile</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => {
                        if (user) {
                          resetWelcomeTour(user.id);
                          setLocation(`/dashboard/${orgId}`);
                        }
                      }}
                      className="cursor-pointer"
                    >
                      <PlayCircle className="mr-2 h-4 w-4" />
                      <span>Replay platform tour</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={logout}
                      className="cursor-pointer text-destructive focus:text-destructive"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Sign out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Coral accent bar at very bottom */}
              <div style={{ height: "3px", background: BRAND_COLORS.coral }} />
            </SidebarFooter>
          </Sidebar>

          {/* Resize handle */}
          <div
            className={`absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-white/20 transition-colors ${isCollapsed ? "hidden" : ""}`}
            onMouseDown={() => { if (!isCollapsed) setIsResizing(true); }}
            style={{ zIndex: 50 }}
          />
        </div>

        <SidebarInset>
          {isMobile && (
            <div className="flex border-b h-14 items-center justify-between bg-background/95 px-3 backdrop-blur sticky top-0 z-40">
              <div className="flex items-center gap-2">
                <SidebarTrigger className="h-9 w-9 rounded-lg" />
                {/* HOCS logo — transparent wordmark (bars + navy text) on light mobile top bar */}
                <img
                  src={BRAND_ASSETS.hocsWordmarkTransparent}
                  alt="HOCS"
                  className="h-6 w-auto"
                />
              </div>
            </div>
          )}
          <main className="flex-1 p-6 bg-background min-h-screen">{children}</main>
        </SidebarInset>
      </>
    </TooltipProvider>
  );
}
