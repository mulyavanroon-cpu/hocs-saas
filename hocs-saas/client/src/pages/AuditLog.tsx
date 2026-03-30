import { useState, useMemo } from "react";
import { useParams } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertCircle, Calendar, ClipboardList, Download, Filter,
  KeyRound, Lock, RefreshCw, Search, Shield, User
} from "lucide-react";
import { toast } from "sonner";

// ─── Action category map ───────────────────────────────────────────────────────
const ACTION_CATEGORIES: Record<string, { label: string; color: string; bg: string }> = {
  // Member management
  member_invited:        { label: "Member Invited",        color: "#1A7A6D", bg: "#E6F4F2" },
  member_removed:        { label: "Member Removed",        color: "#DC2626", bg: "#FEE2E2" },
  member_joined:         { label: "Member Joined",         color: "#1A7A6D", bg: "#E6F4F2" },
  role_changed:          { label: "Role Changed",          color: "#D97706", bg: "#FEF3C7" },
  // Assessment lifecycle
  assessment_created:    { label: "Assessment Created",    color: "#2563EB", bg: "#DBEAFE" },
  assessment_activated:  { label: "Assessment Activated",  color: "#059669", bg: "#D1FAE5" },
  assessment_closed:     { label: "Assessment Closed",     color: "#7C3AED", bg: "#EDE9FE" },
  assessment_archived:   { label: "Assessment Archived",   color: "#6B7280", bg: "#F3F4F6" },
  assessment_deleted:    { label: "Assessment Deleted",    color: "#DC2626", bg: "#FEE2E2" },
  // Reports
  report_downloaded:     { label: "Report Downloaded",     color: "#0891B2", bg: "#CFFAFE" },
  evidence_pack_downloaded: { label: "Evidence Pack DL",  color: "#0891B2", bg: "#CFFAFE" },
  // Pulse surveys
  pulse_created:         { label: "Pulse Created",         color: "#2563EB", bg: "#DBEAFE" },
  pulse_activated:       { label: "Pulse Activated",       color: "#059669", bg: "#D1FAE5" },
  pulse_completed:       { label: "Pulse Completed",       color: "#7C3AED", bg: "#EDE9FE" },
  // Enterprise
  business_unit_created: { label: "BU Created",           color: "#1A7A6D", bg: "#E6F4F2" },
  business_unit_deleted: { label: "BU Deleted",           color: "#DC2626", bg: "#FEE2E2" },
  custom_question_created: { label: "Custom Q Created",   color: "#2563EB", bg: "#DBEAFE" },
  custom_question_deleted: { label: "Custom Q Deleted",   color: "#DC2626", bg: "#FEE2E2" },
  // Org settings
  org_settings_updated:  { label: "Settings Updated",     color: "#6B7280", bg: "#F3F4F6" },
  org_created:           { label: "Org Created",          color: "#059669", bg: "#D1FAE5" },
  // Enterprise Auth (SSO / RBAC / SCIM)
  sso_config_updated:    { label: "SSO Config Updated",   color: "#7C3AED", bg: "#EDE9FE" },
  sso_enabled:           { label: "SSO Enabled",          color: "#059669", bg: "#D1FAE5" },
  sso_disabled:          { label: "SSO Disabled",         color: "#DC2626", bg: "#FEE2E2" },
  rbac_model_updated:    { label: "RBAC Model Updated",   color: "#7C3AED", bg: "#EDE9FE" },
  scim_token_rotated:    { label: "SCIM Token Rotated",   color: "#D97706", bg: "#FEF3C7" },
  scim_enabled:          { label: "SCIM Enabled",         color: "#059669", bg: "#D1FAE5" },
  scim_disabled:         { label: "SCIM Disabled",        color: "#DC2626", bg: "#FEE2E2" },
};

const ALL_ACTIONS = Object.keys(ACTION_CATEGORIES);
const AUTH_ACTIONS = new Set(["sso_config_updated", "sso_enabled", "sso_disabled", "rbac_model_updated", "scim_token_rotated", "scim_enabled", "scim_disabled"]);

function getActionMeta(action: string) {
  return ACTION_CATEGORIES[action] ?? { label: action.replace(/_/g, " "), color: "#6B7280", bg: "#F3F4F6" };
}

function formatDate(d: Date | string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

const AUDIT_TIER_REQUIRED = ["professional", "enterprise", "enterprise_plus"];

export default function AuditLog() {
  const params = useParams<{ orgId: string }>();
  const orgId = parseInt(params.orgId ?? "0", 10);

  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [authOnly, setAuthOnly] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const { data: org } = trpc.org.get.useQuery({ orgId }, { enabled: !!orgId });
  const isTierAllowed = org?.subscriptionTier && AUDIT_TIER_REQUIRED.includes(org.subscriptionTier);

  const { data: logs, isLoading, refetch, isFetching } = trpc.org.auditLog.useQuery(
    {
      orgId,
      limit: 500,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
      actions: actionFilter !== "all" ? [actionFilter] : undefined,
    },
    { enabled: !!orgId && !!isTierAllowed }
  );

  const filtered = useMemo(() => {
    if (!logs) return [];
    const q = search.toLowerCase();
    return logs.filter((log) => {
      if (authOnly && !AUTH_ACTIONS.has(log.action ?? "")) return false;
      if (!q) return true;
      return (
        log.actorName?.toLowerCase().includes(q) ||
        log.detail?.toLowerCase().includes(q) ||
        log.action?.toLowerCase().includes(q)
      );
    });
  }, [logs, search, authOnly]);

  function exportCSV() {
    if (!filtered.length) return;
    const header = ["Timestamp", "Actor", "Action", "Detail"];
    const rows = filtered.map((l) => [
      formatDate(l.createdAt),
      l.actorName ?? "",
      l.action ?? "",
      (l.detail ?? "").replace(/,/g, ";"),
    ]);
    const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hocs-audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Audit log exported as CSV.");
  }

  return (
    <DashboardLayout orgId={orgId}>
      <div className="p-6 max-w-6xl mx-auto space-y-6">

        {/* Tier gate */}
        {org && !isTierAllowed && (
          <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800">
            <CardContent className="flex items-start gap-3 pt-5">
              <Lock className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Professional Feature</p>
                <p className="text-sm text-amber-700 dark:text-amber-400 mt-0.5">
                  The Audit Log is available on Professional, Enterprise, and Enterprise+ plans. Your current plan is{" "}
                  <strong>{org.subscriptionTier ?? "Starter"}</strong>. Contact{" "}
                  <a href="mailto:info@theraicenter.org" className="underline">info@theraicenter.org</a> to upgrade.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
              <Shield className="h-6 w-6 text-teal-600" />
              Audit Log
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Full audit trail of all platform interactions for regulatory evidence and compliance reporting.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
              className="gap-1.5"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={exportCSV}
              disabled={!filtered.length}
              className="gap-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex flex-wrap gap-3 items-end">
              {/* Search */}
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search by actor, action, or detail…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 h-9 text-sm"
                />
              </div>

              {/* Auth Changes quick-filter */}
              <button
                type="button"
                onClick={() => setAuthOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-md border text-sm font-medium transition-colors ${
                  authOnly
                    ? "bg-purple-50 border-purple-300 text-purple-700"
                    : "border-input bg-background text-muted-foreground hover:bg-muted"
                }`}
              >
                <KeyRound className="h-3.5 w-3.5" />
                Auth Changes
              </button>
              {/* Action type filter */}
              <div className="min-w-[180px]">
                <Select value={actionFilter} onValueChange={setActionFilter}>
                  <SelectTrigger className="h-9 text-sm">
                    <Filter className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                    <SelectValue placeholder="All actions" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All actions</SelectItem>
                    {ALL_ACTIONS.map((a) => (
                      <SelectItem key={a} value={a}>
                        {ACTION_CATEGORIES[a].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date from */}
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="h-9 text-sm w-36"
                />
              </div>
              <span className="text-muted-foreground text-sm">to</span>
              <div>
                <Input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="h-9 text-sm w-36"
                />
              </div>

              {/* Clear filters */}
              {(search || actionFilter !== "all" || dateFrom || dateTo || authOnly) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setSearch(""); setActionFilter("all"); setDateFrom(""); setDateTo(""); setAuthOnly(false); }}
                  className="text-muted-foreground h-9"
                >
                  Clear
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Summary stats */}
        {logs && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Total Events", value: logs.length, icon: ClipboardList },
              { label: "Filtered Events", value: filtered.length, icon: Filter },
              { label: "Unique Actors", value: new Set(logs.map((l) => l.actorId)).size, icon: User },
              { label: "Action Types", value: new Set(logs.map((l) => l.action)).size, icon: Shield },
            ].map(({ label, value, icon: Icon }) => (
              <Card key={label} className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-teal-600 shrink-0" />
                  <div>
                    <p className="text-lg font-semibold leading-none">{value}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Log table */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Event Log</CardTitle>
            <CardDescription>
              {filtered.length} event{filtered.length !== 1 ? "s" : ""} shown
              {logs && filtered.length !== logs.length ? ` (${logs.length} total)` : ""}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-16 text-muted-foreground">
                <RefreshCw className="h-5 w-5 animate-spin mr-2" />
                Loading audit log…
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <AlertCircle className="h-8 w-8 mb-3 opacity-30" />
                <p className="text-sm font-medium">No events found</p>
                <p className="text-xs mt-1">
                  {logs?.length === 0
                    ? "No activity has been recorded yet."
                    : "Try adjusting your filters."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="text-left py-2.5 px-4 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Timestamp</th>
                      <th className="text-left py-2.5 px-4 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Actor</th>
                      <th className="text-left py-2.5 px-4 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Action</th>
                      <th className="text-left py-2.5 px-4 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Detail</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((log, idx) => {
                      const meta = getActionMeta(log.action ?? "");
                      return (
                        <tr
                          key={log.id ?? idx}
                          className="border-b last:border-0 hover:bg-muted/20 transition-colors"
                        >
                          <td className="py-2.5 px-4 text-muted-foreground whitespace-nowrap text-xs font-mono">
                            {formatDate(log.createdAt)}
                          </td>
                          <td className="py-2.5 px-4">
                            <div className="flex items-center gap-1.5">
                              <User className="h-3 w-3 text-muted-foreground shrink-0" />
                              <span className="font-medium truncate max-w-[140px]">{log.actorName ?? "System"}</span>
                            </div>
                          </td>
                          <td className="py-2.5 px-4">
                            <Badge
                              variant="outline"
                              className="text-xs font-medium whitespace-nowrap"
                              style={{ color: meta.color, background: meta.bg, borderColor: meta.color + "40" }}
                            >
                              {meta.label}
                            </Badge>
                          </td>
                          <td className="py-2.5 px-4 text-muted-foreground text-xs max-w-xs truncate" title={log.detail ?? ""}>
                            {log.detail ?? "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground text-center pb-2">
          Audit log retains up to 500 most recent events per query. Use date filters to narrow results for regulatory submissions.
        </p>
      </div>
    </DashboardLayout>
  );
}
