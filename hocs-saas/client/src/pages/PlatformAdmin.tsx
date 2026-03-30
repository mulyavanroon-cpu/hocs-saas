/**
 * Platform Admin — owner-only page for managing client organisation subscription tiers.
 *
 * Only accessible to the platform owner (OWNER_OPEN_ID). All other users see a
 * "Not authorised" screen. The page lists all organisations and allows the owner
 * to promote or downgrade any org's tier with a single click, unlocking or locking
 * the corresponding feature set.
 */
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Building2,
  Users,
  Shield,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Search,
  History,
  ArrowRightLeft,
  FlaskConical,
  Trash2,
  Play,
  BarChart3,
  FileText,
  Zap,
  Mail,
  Settings,
  Copy,
  ExternalLink,
  MessageSquare,
  MessageSquareMore,
  Loader2,
  Cpu,
  XCircle,
  Bell,
  Download,
  UserPlus,
  Upload,
  SendHorizonal,
  CheckCircle,
  XCircle as XCircleIcon,
  RotateCcw,
} from "lucide-react";

const BRAND = {
  navy: "#0F2B3C",
  teal: "#1A7A6D",
  coral: "#E8734A",
};

const TIER_ORDER = ["starter", "professional", "enterprise", "enterprise_plus"] as const;
type Tier = (typeof TIER_ORDER)[number];

const TIER_COLOURS: Record<Tier, { bg: string; text: string; border: string }> = {
  starter: { bg: "#F3F4F6", text: "#374151", border: "#D1D5DB" },
  professional: { bg: "#EFF6FF", text: "#1D4ED8", border: "#BFDBFE" },
  enterprise: { bg: "#F0FDF4", text: "#15803D", border: "#BBF7D0" },
  enterprise_plus: { bg: "#FDF4FF", text: "#7E22CE", border: "#E9D5FF" },
};

const TIER_LABELS: Record<Tier, string> = {
  starter: "Starter",
  professional: "Professional",
  enterprise: "Enterprise",
  enterprise_plus: "Enterprise+",
};

function TierBadge({ tier }: { tier: string }) {
  const t = tier as Tier;
  const colours = TIER_COLOURS[t] ?? TIER_COLOURS.starter;
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border"
      style={{ background: colours.bg, color: colours.text, borderColor: colours.border }}
    >
      {TIER_LABELS[t] ?? tier}
    </span>
  );
}

interface OrgRow {
  id: number;
  name: string;
  industry: string | null;
  sizeBand: string | null;
  subscriptionTier: string;
  primaryContactEmail: string | null;
  createdAt: Date;
  memberCount: number;
  tierLabel: string;
  tierFeatures: string[];
}

// ── Users Tab ────────────────────────────────────────────────────────────────
function UsersTab() {
  const [search, setSearch] = useState("");
  const [confirmUser, setConfirmUser] = useState<{ id: number; name: string | null; currentRole: string; newRole: "user" | "admin" } | null>(null);

  const usersQ = trpc.platformAdmin.listUsers.useQuery({ limit: 500 });
  const allUsers = usersQ.data ?? [];

  const setRoleMut = trpc.platformAdmin.setUserRole.useMutation({
    onSuccess: (data) => {
      usersQ.refetch();
      setConfirmUser(null);
      toast.success(`${data.name ?? "User"} is now ${data.role === "admin" ? "a platform admin" : "a standard user"}.`);
    },
    onError: (err) => toast.error(err.message),
  });

  const filtered = allUsers.filter((u) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
  });

  const admins = filtered.filter((u) => u.role === "admin");
  const regularUsers = filtered.filter((u) => u.role !== "admin");

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base" style={{ color: BRAND.navy }}>
            <Users className="w-4 h-4" /> Platform Users & Admin Assignment
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-slate-500">
            Promote users to <strong>Platform Admin</strong> to grant access to this admin panel. Admins can manage organisation tiers, send invitations, and view the audit log. Use with care.
          </p>
          <Input
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </CardContent>
      </Card>

      {/* Admins */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm font-semibold" style={{ color: BRAND.teal }}>
            <Shield className="w-4 h-4" /> Platform Admins ({admins.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {admins.length === 0 ? (
            <p className="text-sm text-slate-400 py-2">No platform admins found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-xs text-slate-500 uppercase tracking-wide">
                    <th className="text-left py-2 pr-4 font-medium">Name</th>
                    <th className="text-left py-2 pr-4 font-medium">Email</th>
                    <th className="text-left py-2 pr-4 font-medium">Joined</th>
                    <th className="text-right py-2 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.map((u) => (
                    <tr key={u.id} className="border-b last:border-0 hover:bg-slate-50">
                      <td className="py-2 pr-4 font-medium">{u.name ?? "—"}</td>
                      <td className="py-2 pr-4 text-xs text-slate-600 font-mono">{u.email ?? "—"}</td>
                      <td className="py-2 pr-4 text-xs text-slate-500">{new Date(u.createdAt).toLocaleDateString("en-GB")}</td>
                      <td className="py-2 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-xs text-red-600 border-red-200 hover:bg-red-50"
                          onClick={() => setConfirmUser({ id: u.id, name: u.name, currentRole: "admin", newRole: "user" })}
                        >
                          Remove admin
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* All users */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm font-semibold" style={{ color: BRAND.navy }}>
            <Users className="w-4 h-4" /> All Users ({regularUsers.length} standard{regularUsers.length !== 1 ? "s" : ""})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {usersQ.isLoading ? (
            <div className="flex items-center gap-2 text-slate-500 text-sm py-4"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</div>
          ) : regularUsers.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">No standard users found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-xs text-slate-500 uppercase tracking-wide">
                    <th className="text-left py-2 pr-4 font-medium">Name</th>
                    <th className="text-left py-2 pr-4 font-medium">Email</th>
                    <th className="text-left py-2 pr-4 font-medium">Login method</th>
                    <th className="text-left py-2 pr-4 font-medium">Last sign-in</th>
                    <th className="text-right py-2 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {regularUsers.map((u) => (
                    <tr key={u.id} className="border-b last:border-0 hover:bg-slate-50">
                      <td className="py-2 pr-4 font-medium">{u.name ?? "—"}</td>
                      <td className="py-2 pr-4 text-xs text-slate-600 font-mono">{u.email ?? "—"}</td>
                      <td className="py-2 pr-4 text-xs text-slate-500 capitalize">{u.loginMethod ?? "—"}</td>
                      <td className="py-2 pr-4 text-xs text-slate-500">
                        {u.lastSignedIn ? new Date(u.lastSignedIn).toLocaleDateString("en-GB") : "—"}
                      </td>
                      <td className="py-2 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          style={{ borderColor: BRAND.teal, color: BRAND.teal }}
                          onClick={() => setConfirmUser({ id: u.id, name: u.name, currentRole: "user", newRole: "admin" })}
                        >
                          Make admin
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Confirm dialog */}
      {confirmUser && (
        <Dialog open onOpenChange={() => setConfirmUser(null)}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle style={{ color: BRAND.navy }}>
                {confirmUser.newRole === "admin" ? "Promote to platform admin" : "Remove admin access"}
              </DialogTitle>
              <DialogDescription>
                {confirmUser.newRole === "admin"
                  ? `Grant ${confirmUser.name ?? "this user"} full access to the Platform Admin panel, including tier management, invitations, and audit logs?`
                  : `Remove admin access for ${confirmUser.name ?? "this user"}? They will no longer see the Platform Admin panel.`}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setConfirmUser(null)}>Cancel</Button>
              <Button
                onClick={() => setRoleMut.mutate({ userId: confirmUser.id, role: confirmUser.newRole })}
                disabled={setRoleMut.isPending}
                style={confirmUser.newRole === "admin" ? { background: BRAND.teal, color: "#fff" } : { background: "#DC2626", color: "#fff" }}
              >
                {setRoleMut.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : (confirmUser.newRole === "admin" ? "Yes, promote" : "Yes, remove")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// ── Platform Invites Tab ──────────────────────────────────────────────────────
function InvitesTab() {
  const [emailInput, setEmailInput] = useState("");
  const [personalNote, setPersonalNote] = useState("");
  const [parsedEmails, setParsedEmails] = useState<string[]>([]);
  const [parseError, setParseError] = useState("");
  const [sendResult, setSendResult] = useState<{ sent: number; skipped: number; errors: string[] } | null>(null);

  const invitesQ = trpc.platformAdmin.listInvites.useQuery({ limit: 200 });
  const invites = invitesQ.data ?? [];

  const sendMut = trpc.platformAdmin.sendInvites.useMutation({
    onSuccess: (data) => {
      setSendResult(data);
      setEmailInput("");
      setParsedEmails([]);
      setPersonalNote("");
      invitesQ.refetch();
      if (data.sent > 0) toast.success(`${data.sent} invitation${data.sent !== 1 ? "s" : ""} sent.`);
      if (data.skipped > 0) toast.info(`${data.skipped} already invited — skipped.`);
    },
    onError: (err) => toast.error(err.message),
  });

  const resendMut = trpc.platformAdmin.resendInvite.useMutation({
    onSuccess: () => { invitesQ.refetch(); toast.success("Invitation resent."); },
    onError: (err) => toast.error(err.message),
  });

  const deleteMut = trpc.platformAdmin.deleteInvite.useMutation({
    onSuccess: () => { invitesQ.refetch(); toast.success("Invite removed."); },
    onError: (err) => toast.error(err.message),
  });

  // Parse emails from textarea or CSV upload
  function parseEmailList(raw: string): string[] {
    return raw
      .split(/[,\n;\r\t]+/)
      .map((e) => e.trim().toLowerCase())
      .filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
  }

  function handleParse() {
    const emails = parseEmailList(emailInput);
    if (emails.length === 0) {
      setParseError("No valid email addresses found. Please check your input.");
      setParsedEmails([]);
    } else {
      setParseError("");
      setParsedEmails(emails);
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      setEmailInput(text);
      const emails = parseEmailList(text);
      if (emails.length === 0) {
        setParseError("No valid email addresses found in the file.");
        setParsedEmails([]);
      } else {
        setParseError("");
        setParsedEmails(emails);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleSend() {
    if (parsedEmails.length === 0) return;
    sendMut.mutate({
      emails: parsedEmails,
      personalNote: personalNote.trim() || undefined,
      origin: window.location.origin,
    });
  }

  const statusColour: Record<string, string> = {
    pending: "#D97706",
    accepted: "#15803D",
    expired: "#6B7280",
  };

  return (
    <div className="space-y-6">
      {/* Compose section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base" style={{ color: BRAND.navy }}>
            <UserPlus className="w-4 h-4" /> Invite Users to HOCS
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Email addresses</Label>
            <p className="text-xs text-slate-500">Paste one email per line, or separate with commas. You can also upload a CSV file.</p>
            <textarea
              className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm font-mono resize-y focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="alice@example.com&#10;bob@example.com&#10;carol@example.com"
              value={emailInput}
              onChange={(e) => { setEmailInput(e.target.value); setParsedEmails([]); setSendResult(null); }}
            />
            {parseError && (
              <p className="text-xs text-red-500 flex items-center gap-1"><XCircleIcon className="w-3 h-3" /> {parseError}</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <label className="cursor-pointer">
              <input type="file" accept=".csv,.txt" className="hidden" onChange={handleFileUpload} />
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 border border-slate-300 rounded px-3 py-1.5 hover:bg-slate-50 transition-colors">
                <Upload className="w-3.5 h-3.5" /> Upload CSV / TXT
              </span>
            </label>
            <Button variant="outline" size="sm" onClick={handleParse} disabled={!emailInput.trim()}>
              Preview ({parseEmailList(emailInput).length} emails)
            </Button>
          </div>

          {parsedEmails.length > 0 && (
            <div className="rounded-md border border-teal-200 bg-teal-50 p-3 space-y-2">
              <p className="text-xs font-semibold text-teal-700">{parsedEmails.length} valid email{parsedEmails.length !== 1 ? "s" : ""} ready to invite</p>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                {parsedEmails.map((e) => (
                  <span key={e} className="inline-flex items-center gap-1 bg-white border border-teal-200 rounded px-2 py-0.5 text-xs text-slate-700">
                    {e}
                    <button onClick={() => setParsedEmails((prev) => prev.filter((x) => x !== e))} className="text-slate-400 hover:text-red-500">
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label className="text-sm font-medium">Personal note <span className="text-slate-400 font-normal">(optional)</span></Label>
            <textarea
              className="w-full min-h-[72px] rounded-md border border-input bg-background px-3 py-2 text-sm resize-y focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Add a personal message that will appear in the invitation email…"
              value={personalNote}
              onChange={(e) => setPersonalNote(e.target.value)}
              maxLength={500}
            />
            <p className="text-xs text-slate-400 text-right">{personalNote.length}/500</p>
          </div>

          <Button
            onClick={handleSend}
            disabled={parsedEmails.length === 0 || sendMut.isPending}
            className="flex items-center gap-2"
            style={{ background: BRAND.coral, color: "#fff" }}
          >
            {sendMut.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <SendHorizonal className="w-4 h-4" />}
            Send {parsedEmails.length > 0 ? `${parsedEmails.length} ` : ""}Invitation{parsedEmails.length !== 1 ? "s" : ""}
          </Button>

          {sendResult && (
            <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm space-y-1">
              <p className="flex items-center gap-1.5 text-green-700 font-medium"><CheckCircle className="w-4 h-4" /> {sendResult.sent} invitation{sendResult.sent !== 1 ? "s" : ""} sent</p>
              {sendResult.skipped > 0 && <p className="text-slate-500 text-xs">{sendResult.skipped} already invited — skipped</p>}
              {sendResult.errors.length > 0 && (
                <div className="text-red-600 text-xs space-y-0.5">
                  {sendResult.errors.map((e, i) => <p key={i}>{e}</p>)}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invite history */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base" style={{ color: BRAND.navy }}>
            <History className="w-4 h-4" /> Invite History ({invites.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {invitesQ.isLoading ? (
            <div className="flex items-center gap-2 text-slate-500 text-sm py-4"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</div>
          ) : invites.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">No invitations sent yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-xs text-slate-500 uppercase tracking-wide">
                    <th className="text-left py-2 pr-4 font-medium">Email</th>
                    <th className="text-left py-2 pr-4 font-medium">Status</th>
                    <th className="text-left py-2 pr-4 font-medium">Invited by</th>
                    <th className="text-left py-2 pr-4 font-medium">Sent</th>
                    <th className="text-left py-2 pr-4 font-medium">Expires</th>
                    <th className="text-right py-2 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invites.map((inv) => (
                    <tr key={inv.id} className="border-b last:border-0 hover:bg-slate-50">
                      <td className="py-2 pr-4 font-mono text-xs">{inv.email}</td>
                      <td className="py-2 pr-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border"
                          style={{ color: statusColour[inv.status] ?? "#374151", borderColor: statusColour[inv.status] ?? "#D1D5DB", background: "#F9FAFB" }}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-2 pr-4 text-xs text-slate-600">{inv.invitedByName}</td>
                      <td className="py-2 pr-4 text-xs text-slate-500">{new Date(inv.sentAt).toLocaleDateString("en-GB")}</td>
                      <td className="py-2 pr-4 text-xs text-slate-500">{new Date(inv.expiresAt).toLocaleDateString("en-GB")}</td>
                      <td className="py-2 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {inv.status !== "accepted" && (
                            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs"
                              onClick={() => resendMut.mutate({ inviteId: inv.id, origin: window.location.origin })}
                              disabled={resendMut.isPending}
                              title="Resend invitation">
                              <RotateCcw className="w-3 h-3" />
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-red-500 hover:text-red-700"
                            onClick={() => { if (confirm(`Remove invite for ${inv.email}?`)) deleteMut.mutate({ inviteId: inv.id }); }}
                            disabled={deleteMut.isPending}
                            title="Delete invite">
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ── Newsletter Subscribers Tab ─────────────────────────────────────────────────
function SubscribersTab() {
  const subscribersQ = trpc.platformAdmin.getNewsletterSubscribers.useQuery();
  const subscribers = subscribersQ.data ?? [];

  const handleExportCsv = () => {
    const header = "Email,Source,Subscribed At";
    const rows = subscribers.map(
      (s) =>
        `${s.email},${s.source ?? "changelog"},${new Date((s.createdAt ?? 0) * 1000).toLocaleDateString("en-GB")}`
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hocs-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold" style={{ color: BRAND.navy }}>
              Changelog Subscribers
            </h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              Users who opted in to receive platform update notifications via the What's New page.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-muted-foreground">
              {subscribers.length} subscriber{subscribers.length !== 1 ? "s" : ""}
            </span>
            {subscribers.length > 0 && (
              <button
                onClick={handleExportCsv}
                className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md border hover:bg-muted transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            )}
          </div>
        </div>

        {subscribersQ.isLoading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : subscribers.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No subscribers yet. Subscribers appear here when users sign up on the What's New page.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Email</th>
                  <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Source</th>
                  <th className="text-left py-2 font-medium text-muted-foreground">Subscribed</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((s) => (
                  <tr key={s.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="py-2 pr-4 font-mono text-xs">{s.email}</td>
                    <td className="py-2 pr-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-muted">
                        {s.source ?? "changelog"}
                      </span>
                    </td>
                    <td className="py-2 text-muted-foreground">
                      {s.createdAt
                        ? new Date(s.createdAt * 1000).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ── Regulatory Digest Preview Tab ────────────────────────────────────────────────────────────────────────
function DigestPreviewTab() {
  const [days, setDays] = useState(7);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [digestDays, setDigestDays] = useState(7);
  const [sendDays, setSendDays] = useState(7);
  const [sendConfirmOpen, setSendConfirmOpen] = useState(false);

  const previewQ = trpc.platformAdmin.previewRegulatoryDigest.useQuery(
    { days },
    { enabled: previewOpen, retry: false }
  );

  const historyQ = trpc.platformAdmin.getDigestSendHistory.useQuery(undefined, { retry: false });

  const sendMut = trpc.platformAdmin.sendRegulatoryDigest.useMutation({
    onSuccess: (data) => {
      setSendConfirmOpen(false);
      historyQ.refetch();
      if (data.sent > 0) {
        toast.success(`Digest sent to ${data.sent} recipient${data.sent !== 1 ? "s" : ""} covering ${data.updates} update${data.updates !== 1 ? "s" : ""}.`);
      } else {
        toast.info(data.reason ?? `No recipients found (${data.skipped} orgs skipped).`);
      }
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold" style={{ color: BRAND.navy }}>Regulatory Digest</h2>
        <p className="text-sm text-muted-foreground">
          Preview the weekly regulatory digest email before it goes out, or trigger a manual send to all members with regulatory alerts enabled.
        </p>
      </div>

      {/* Preview card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2" style={{ color: BRAND.navy }}>
            <Mail className="w-4 h-4" style={{ color: BRAND.teal }} />
            Preview Digest Email
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Renders the HTML email template with real data from the regulatory intelligence feed. No email is sent.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-end gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Lookback window (days)</label>
              <Input
                type="number"
                min={1}
                max={90}
                value={digestDays}
                onChange={(e) => setDigestDays(Math.min(90, Math.max(1, parseInt(e.target.value) || 7)))}
                className="w-24 h-8 text-sm"
              />
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => { setDays(digestDays); setPreviewOpen(true); }}
              className="flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5" style={{ color: BRAND.teal }} />
              Preview
            </Button>
          </div>

          {previewOpen && (
            <div className="space-y-3">
              {previewQ.isLoading && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
                  <Loader2 className="w-4 h-4 animate-spin" /> Rendering email template…
                </div>
              )}
              {previewQ.data && (
                <>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">{previewQ.data.updateCount}</span> update{previewQ.data.updateCount !== 1 ? "s" : ""} in the past {days} day{days !== 1 ? "s" : ""}
                      &nbsp;&middot;&nbsp;{previewQ.data.weekLabel}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs h-7"
                      onClick={() => setPreviewOpen(false)}
                    >
                      <XCircle className="w-3.5 h-3.5 mr-1" /> Close preview
                    </Button>
                  </div>
                  {previewQ.data.updateCount === 0 ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-center">
                      <AlertTriangle className="w-6 h-6 mx-auto mb-2 text-amber-500" />
                      <p className="text-sm font-medium text-amber-800">No regulatory updates in the past {days} day{days !== 1 ? "s" : ""}.</p>
                      <p className="text-xs text-amber-600 mt-1">Increase the lookback window or sync new updates from Notion.</p>
                    </div>
                  ) : (
                    <>
                      <div className="rounded-lg border border-slate-200 overflow-hidden" style={{ height: "600px" }}>
                        <iframe
                          srcDoc={previewQ.data.html}
                          title="Digest email preview"
                          className="w-full h-full"
                          sandbox="allow-same-origin"
                        />
                      </div>
                      {/* Send shortcut — appears after preview loads */}
                      <div className="flex items-center justify-between rounded-lg border border-teal-200 bg-teal-50 px-4 py-3">
                        <div>
                          <p className="text-xs font-semibold text-teal-800">Looks good? Send this digest now.</p>
                          <p className="text-xs text-teal-600 mt-0.5">
                            Will send to all opted-in members using the same {days}-day lookback window.
                          </p>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => { setSendDays(days); setSendConfirmOpen(true); }}
                          disabled={sendMut.isPending}
                          className="flex items-center gap-2 ml-4 shrink-0"
                          style={{ background: BRAND.teal, color: "#fff" }}
                        >
                          {sendMut.isPending ? (
                            <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Sending…</>
                          ) : (
                            <><SendHorizonal className="w-3.5 h-3.5" /> Send this digest</>
                          )}
                        </Button>
                      </div>
                    </>
                  )}
                </>
              )}
              {previewQ.error && (
                <p className="text-sm text-red-600 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> {previewQ.error.message}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Manual send card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2" style={{ color: BRAND.navy }}>
            <SendHorizonal className="w-4 h-4" style={{ color: BRAND.coral }} />
            Manual Send
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Trigger an out-of-cycle digest to all members with regulatory alerts enabled. Use sparingly — the weekly cron runs every Monday at 08:00 UTC.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-end gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Lookback window (days)</label>
              <Input
                type="number"
                min={1}
                max={90}
                value={sendDays}
                onChange={(e) => setSendDays(Math.min(90, Math.max(1, parseInt(e.target.value) || 7)))}
                className="w-24 h-8 text-sm"
              />
            </div>
            <Button
              size="sm"
              onClick={() => setSendConfirmOpen(true)}
              disabled={sendMut.isPending}
              className="flex items-center gap-2"
              style={{ background: BRAND.coral, color: "#fff" }}
            >
              {sendMut.isPending ? (
                <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Sending…</>
              ) : (
                <><SendHorizonal className="w-3.5 h-3.5" /> Send Digest Now</>
              )}
            </Button>
          </div>

          <div className="rounded-md border border-amber-200 bg-amber-50 p-3 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700">
              This will send a live email to all opted-in members across all organisations. Preview the digest first to confirm the content is correct.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Confirm send dialog */}
      <Dialog open={sendConfirmOpen} onOpenChange={setSendConfirmOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle style={{ color: BRAND.navy }}>Confirm digest send</DialogTitle>
            <DialogDescription>
              This will send the regulatory digest covering the past {sendDays} day{sendDays !== 1 ? "s" : ""} to all members with regulatory alerts enabled. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setSendConfirmOpen(false)}>Cancel</Button>
            <Button
              onClick={() => sendMut.mutate({ days: sendDays })}
              disabled={sendMut.isPending}
              style={{ background: BRAND.coral, color: "#fff" }}
            >
              {sendMut.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Yes, send digest"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send history */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2" style={{ color: BRAND.navy }}>
            <History className="w-4 h-4" style={{ color: BRAND.teal }} />
            Send History
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Last 20 digest sends — both scheduled (Monday cron) and manual triggers.
          </p>
        </CardHeader>
        <CardContent>
          {historyQ.isLoading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground py-3">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading history…
            </div>
          )}
          {historyQ.data && historyQ.data.length === 0 && (
            <p className="text-sm text-muted-foreground py-3">No digest sends recorded yet.</p>
          )}
          {historyQ.data && historyQ.data.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left py-2 pr-4 font-semibold text-slate-500">Date &amp; time</th>
                    <th className="text-left py-2 pr-4 font-semibold text-slate-500">Trigger</th>
                    <th className="text-right py-2 pr-4 font-semibold text-slate-500">Lookback</th>
                    <th className="text-right py-2 pr-4 font-semibold text-slate-500">Recipients</th>
                    <th className="text-right py-2 font-semibold text-slate-500">Updates</th>
                  </tr>
                </thead>
                <tbody>
                  {historyQ.data.map((row) => (
                    <tr key={row.id} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="py-2 pr-4 text-slate-700">
                        {new Date(row.sentAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                      </td>
                      <td className="py-2 pr-4">
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
                          style={{
                            background: row.triggeredBy === "cron" ? "#E0F2FE" : "#FEF3C7",
                            color: row.triggeredBy === "cron" ? "#0369A1" : "#92400E",
                          }}
                        >
                          {row.triggeredBy === "cron" ? "Scheduled" : "Manual"}
                        </span>
                      </td>
                      <td className="py-2 pr-4 text-right text-slate-600">{row.lookbackDays}d</td>
                      <td className="py-2 pr-4 text-right font-semibold" style={{ color: BRAND.teal }}>{row.recipientCount}</td>
                      <td className="py-2 text-right text-slate-600">{row.updateCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function PlatformAdmin() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const params = useParams<{ orgId: string }>();
  const orgId = params.orgId ?? "";
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [selectedOrg, setSelectedOrg] = useState<OrgRow | null>(null);
  const [newTier, setNewTier] = useState<Tier>("starter");
  const [changeReason, setChangeReason] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<"orgs" | "audit" | "demo" | "settings" | "inbox" | "leads" | "notion" | "moderation" | "ai_audit" | "invites" | "subscribers" | "users" | "digest_preview">("orgs");
  // Notion CMS state
  const [notionDbId, setNotionDbId] = useState("");
  const [notionParentPageId, setNotionParentPageId] = useState("");

  // Demo Requests (leads)
  const demoRequestsQ = trpc.demo.list.useQuery(undefined, { retry: false, enabled: activeTab === "leads" });
  const updateDemoStatusMut = trpc.demo.updateStatus.useMutation({
    onSuccess: () => { demoRequestsQ.refetch(); toast.success("Status updated."); },
    onError: (err) => { toast.error(err.message); },
  });
  // Notion CMS
  const notionStatusQ = trpc.regulatory.getNotionStatus.useQuery(undefined, { retry: false, enabled: activeTab === "notion" });
  // Community Moderation
  const parsedOrgId = parseInt(orgId, 10);
  const pendingPostsQ = trpc.community.listPending.useQuery(
    { orgId: parsedOrgId },
    { retry: false, enabled: activeTab === "moderation" && !isNaN(parsedOrgId) }
  );
  const moderateMut = trpc.community.moderatePost.useMutation({
    onSuccess: () => { pendingPostsQ.refetch(); toast.success("Post moderated."); },
    onError: (err) => toast.error(err.message),
  });
  // AI Audit Log
  const aiAuditLogsQ = trpc.aiAuditLog.listAll.useQuery(
    { limit: 200, offset: 0 },
    { retry: false, enabled: activeTab === "ai_audit" }
  );
  const syncFromNotionMut = trpc.regulatory.syncFromNotion.useMutation({
    onSuccess: (data) => {
      notionStatusQ.refetch();
      toast.success(`Notion sync complete: ${data.synced} updates synced, ${data.skipped} skipped.`);
    },
    onError: (err) => toast.error(err.message),
  });
  const createNotionDbMut = trpc.regulatory.createNotionDatabase.useMutation({
    onSuccess: (data) => {
      toast.success(`Notion database created! ID: ${data.id}`);
    },
    onError: (err) => toast.error(err.message),
  });
  // Support inbox
  const ticketsQ = trpc.support.listTickets.useQuery(
    { limit: 200 },
    { retry: false, enabled: activeTab === "inbox" }
  );
  const updateTicketMut = trpc.support.updateTicketStatus.useMutation({
    onSuccess: () => { ticketsQ.refetch(); },
  });
  const [copiedRecord, setCopiedRecord] = useState<string | null>(null);

  function copyToClipboard(text: string, key: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedRecord(key);
      setTimeout(() => setCopiedRecord(null), 2000);
    });
  }
  const [seedLog, setSeedLog] = useState<string[]>([]);
  const [seedDone, setSeedDone] = useState(false);

  const demoStatusQ = trpc.demoSeeder.getDemoStatus.useQuery(undefined, { retry: false });
  const seedMut = trpc.demoSeeder.seedDemoOrg.useMutation({
    onSuccess: (data) => {
      setSeedLog((prev) => [
        ...prev,
        `✅ Demo org seeded: "${data.orgName}" (ID ${data.orgId})`,
        `   • ${data.assessmentCount} assessments created`,
        `   • ${data.pulseCount} pulse surveys created`,
        `   • ${data.actionPlanCount} action plans created`,
        `   Navigate to /dashboard/${data.orgId} to explore the demo.`,
      ]);
      setSeedDone(true);
      demoStatusQ.refetch();
      toast.success(`Demo org "${data.orgName}" seeded successfully!`);
    },
    onError: (err) => {
      setSeedLog((prev) => [...prev, `❌ Seed failed: ${err.message}`]);
      toast.error(`Seed failed: ${err.message}`);
    },
  });
  const resetMut = trpc.demoSeeder.resetDemoOrg.useMutation({
    onSuccess: (data) => {
      setSeedLog((prev) => [...prev, `🗑️  ${data.message}`]);
      setSeedDone(false);
      demoStatusQ.refetch();
      toast.success("Demo data reset successfully.");
    },
    onError: (err) => {
      toast.error(`Reset failed: ${err.message}`);
    },
  });

  const orgsQ = trpc.platformAdmin.listOrgs.useQuery(undefined, {
    retry: false,
  });
  const matrixQ = trpc.platformAdmin.getTierMatrix.useQuery(undefined, { retry: false });
  const auditQ = trpc.platformAdmin.getAuditLog.useQuery(
    { limit: 200 },
    { retry: false, enabled: activeTab === "audit" }
  );
  const updateTierMut = trpc.platformAdmin.updateTier.useMutation({
    onSuccess: (data) => {
      toast.success(`${data.orgName} is now on ${data.newTierLabel}.`);
      orgsQ.refetch();
      setDialogOpen(false);
      setChangeReason("");
    },
    onError: (err) => {
      toast.error(`Update failed: ${err.message}`);
    },
  });

  // If the query returns FORBIDDEN, the user is not the platform owner
  const isForbidden =
    orgsQ.error?.data?.code === "FORBIDDEN" || orgsQ.error?.message?.includes("owner");

  if (isForbidden) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Shield className="w-12 h-12" style={{ color: BRAND.coral }} />
        <h2 className="text-xl font-bold" style={{ color: BRAND.navy }}>
          Platform Owner Access Required
        </h2>
        <p className="text-sm text-muted-foreground text-center max-w-sm">
          This panel is restricted to the HOCS platform owner. If you believe this is an error,
          please contact info@theraicenter.org.
        </p>
        <Button variant="outline" onClick={() => navigate(`/dashboard/${orgId}`)}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </Button>
      </div>
    );
  }

  const orgs: OrgRow[] = orgsQ.data ?? [];

  // Filter
  const filtered = orgs.filter((o) => {
    const matchSearch =
      search === "" ||
      o.name.toLowerCase().includes(search.toLowerCase()) ||
      (o.primaryContactEmail ?? "").toLowerCase().includes(search.toLowerCase());
    const matchTier = tierFilter === "all" || o.subscriptionTier === tierFilter;
    return matchSearch && matchTier;
  });

  // Stats
  const tierCounts: Record<string, number> = {};
  for (const o of orgs) {
    tierCounts[o.subscriptionTier] = (tierCounts[o.subscriptionTier] ?? 0) + 1;
  }

  function openTierDialog(org: OrgRow) {
    setSelectedOrg(org);
    setNewTier(org.subscriptionTier as Tier);
    setChangeReason("");
    setDialogOpen(true);
  }

  function confirmTierChange() {
    if (!selectedOrg) return;
    updateTierMut.mutate({
      orgId: selectedOrg.id,
      tier: newTier,
      reason: changeReason || undefined,
    });
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/dashboard/${orgId}`)}
          className="text-muted-foreground"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back
        </Button>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: BRAND.navy }}>
            Platform Admin
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage client organisation subscription tiers and feature access.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5" style={{ color: BRAND.coral }} />
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Owner-only panel
          </span>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "orgs" | "audit" | "demo" | "settings" | "inbox" | "leads" | "notion" | "moderation" | "ai_audit" | "invites" | "subscribers" | "users")}>
        {/* Grouped tab navigation */}
        <div className="mb-6 space-y-3">
          {/* Group 1: Client Management */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 px-1">Client Management</p>
            <TabsList className="flex flex-wrap gap-1 h-auto bg-slate-100 p-1 rounded-lg">
              <TabsTrigger value="orgs" className="flex items-center gap-1.5 text-xs">
                <Building2 className="w-3.5 h-3.5" /> Organisations
              </TabsTrigger>
              <TabsTrigger value="audit" className="flex items-center gap-1.5 text-xs">
                <History className="w-3.5 h-3.5" /> Audit Log
              </TabsTrigger>
              <TabsTrigger value="ai_audit" className="flex items-center gap-1.5 text-xs">
                <Cpu className="w-3.5 h-3.5" /> AI Audit Log
              </TabsTrigger>
            </TabsList>
          </div>
          {/* Group 2: Users & Access */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 px-1">Users &amp; Access</p>
            <TabsList className="flex flex-wrap gap-1 h-auto bg-slate-100 p-1 rounded-lg">
              <TabsTrigger value="users" className="flex items-center gap-1.5 text-xs">
                <Users className="w-3.5 h-3.5" /> Users &amp; Admins
              </TabsTrigger>
              <TabsTrigger value="invites" className="flex items-center gap-1.5 text-xs">
                <UserPlus className="w-3.5 h-3.5" /> Invitations
              </TabsTrigger>
              <TabsTrigger value="subscribers" className="flex items-center gap-1.5 text-xs">
                <Bell className="w-3.5 h-3.5" /> Subscribers
              </TabsTrigger>
            </TabsList>
          </div>
          {/* Group 3: Engagement */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 px-1">Engagement</p>
            <TabsList className="flex flex-wrap gap-1 h-auto bg-slate-100 p-1 rounded-lg">
              <TabsTrigger value="inbox" className="flex items-center gap-1.5 text-xs">
                <MessageSquare className="w-3.5 h-3.5" /> Support Inbox
              </TabsTrigger>
              <TabsTrigger value="leads" className="flex items-center gap-1.5 text-xs">
                <Mail className="w-3.5 h-3.5" /> Demo Requests
              </TabsTrigger>
              <TabsTrigger value="moderation" className="flex items-center gap-1.5 text-xs">
                <MessageSquareMore className="w-3.5 h-3.5" /> Moderation
              </TabsTrigger>
              <TabsTrigger value="digest_preview" className="flex items-center gap-1.5 text-xs">
                <Mail className="w-3.5 h-3.5" /> Digest Preview
              </TabsTrigger>
            </TabsList>
          </div>
          {/* Group 4: Platform Config */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 px-1">Platform Config</p>
            <TabsList className="flex flex-wrap gap-1 h-auto bg-slate-100 p-1 rounded-lg">
              <TabsTrigger value="settings" className="flex items-center gap-1.5 text-xs">
                <Settings className="w-3.5 h-3.5" /> Email &amp; DNS
              </TabsTrigger>
              <TabsTrigger value="notion" className="flex items-center gap-1.5 text-xs">
                <FileText className="w-3.5 h-3.5" /> Notion CMS
              </TabsTrigger>
              <TabsTrigger value="demo" className="flex items-center gap-1.5 text-xs">
                <FlaskConical className="w-3.5 h-3.5" /> Demo Data
              </TabsTrigger>
            </TabsList>
          </div>
        </div>

        <TabsContent value="orgs">
      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {TIER_ORDER.map((tier) => (
          <Card key={tier} className="border" style={{ borderColor: TIER_COLOURS[tier].border }}>
            <CardContent className="p-3">
              <div className="text-2xl font-bold" style={{ color: BRAND.navy }}>
                {tierCounts[tier] ?? 0}
              </div>
              <TierBadge tier={tier} />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tier Feature Matrix */}
      {matrixQ.data && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold" style={{ color: BRAND.navy }}>
              Tier Feature Matrix
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {matrixQ.data.map((t) => (
                <div key={t.tier}>
                  <TierBadge tier={t.tier} />
                  <ul className="mt-2 space-y-1">
                    {t.features.map((f) => (
                      <li key={f} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                        <CheckCircle2 className="w-3 h-3 mt-0.5 shrink-0 text-emerald-500" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search + filter */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search organisations or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={tierFilter} onValueChange={setTierFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All tiers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All tiers</SelectItem>
            {TIER_ORDER.map((t) => (
              <SelectItem key={t} value={t}>
                {TIER_LABELS[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          onClick={() => orgsQ.refetch()}
          disabled={orgsQ.isFetching}
        >
          <RefreshCw className={`w-4 h-4 mr-1.5 ${orgsQ.isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Org list */}
      {orgsQ.isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm">
          No organisations match your filters.
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((org) => (
            <div
              key={org.id}
              className="rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-muted/30 transition-colors"
              style={{ borderColor: "rgba(15,43,60,0.1)" }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: BRAND.navy + "15" }}
                >
                  <Building2 className="w-4 h-4" style={{ color: BRAND.navy }} />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate" style={{ color: BRAND.navy }}>
                    {org.name}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {org.primaryContactEmail ?? "No contact email"}
                    {org.industry && ` · ${org.industry.replace(/_/g, " ")}`}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Users className="w-3.5 h-3.5" />
                  {org.memberCount} member{org.memberCount !== 1 ? "s" : ""}
                </div>
                <TierBadge tier={org.subscriptionTier} />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openTierDialog(org)}
                  className="text-xs"
                >
                  Change Tier <ChevronRight className="w-3 h-3 ml-1" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

        </TabsContent>

        <TabsContent value="audit">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold" style={{ color: BRAND.navy }}>
                  Tier Change History
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => auditQ.refetch()}
                  disabled={auditQ.isFetching}
                >
                  <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${auditQ.isFetching ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Every tier change made via this panel is recorded here for billing reconciliation and accountability.
              </p>
            </CardHeader>
            <CardContent>
              {auditQ.isLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-12 rounded bg-muted animate-pulse" />
                  ))}
                </div>
              ) : !auditQ.data || auditQ.data.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground text-sm">
                  <History className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  No tier changes recorded yet. Changes made via this panel will appear here.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-xs text-muted-foreground">
                        <th className="text-left py-2 pr-4 font-semibold">Organisation</th>
                        <th className="text-left py-2 pr-4 font-semibold">Change</th>
                        <th className="text-left py-2 pr-4 font-semibold">By</th>
                        <th className="text-left py-2 pr-4 font-semibold">Note</th>
                        <th className="text-left py-2 font-semibold">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditQ.data.map((entry) => (
                        <tr key={entry.id} className="border-b last:border-0 hover:bg-muted/20">
                          <td className="py-2.5 pr-4">
                            <div className="font-medium" style={{ color: BRAND.navy }}>{entry.orgName}</div>
                            <div className="text-xs text-muted-foreground">ID {entry.orgId}</div>
                          </td>
                          <td className="py-2.5 pr-4">
                            <div className="flex items-center gap-1.5">
                              {entry.fromTier && <TierBadge tier={entry.fromTier} />}
                              {entry.fromTier && <ArrowRightLeft className="w-3 h-3 text-muted-foreground" />}
                              <TierBadge tier={entry.toTier} />
                            </div>
                          </td>
                          <td className="py-2.5 pr-4 text-xs text-muted-foreground">{entry.actorName}</td>
                          <td className="py-2.5 pr-4 text-xs text-muted-foreground max-w-[160px] truncate">
                            {entry.note ?? <span className="opacity-40">—</span>}
                          </td>
                          <td className="py-2.5 text-xs text-muted-foreground whitespace-nowrap">
                            {new Date(entry.createdAt).toLocaleString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Demo Data Tab ──────────────────────────────────────────────── */}
        <TabsContent value="demo" className="space-y-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2" style={{ color: BRAND.navy }}>
                <FlaskConical className="w-4 h-4" style={{ color: BRAND.teal }} />
                Demo Organisation Seeder
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Creates a fully-populated demo organisation with realistic assessments, pulse surveys,
                action plans, risk patterns, and narrative insights — so you can demo every HOCS feature
                without real client data.
              </p>
            </CardHeader>
            <CardContent className="space-y-5">

              {/* Status banner */}
              {demoStatusQ.data && (
                <div
                  className="rounded-lg p-3 border text-sm"
                  style={{
                    background: demoStatusQ.data.exists ? "#F0FDF4" : "#FFF7ED",
                    borderColor: demoStatusQ.data.exists ? "#BBF7D0" : "#FED7AA",
                    color: demoStatusQ.data.exists ? "#15803D" : "#9A3412",
                  }}
                >
                  {demoStatusQ.data.exists ? (
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        Demo org <strong>{demoStatusQ.data.orgName}</strong> exists (ID {demoStatusQ.data.orgId}).
                        {" "}It has {demoStatusQ.data.assessmentCount} assessment{demoStatusQ.data.assessmentCount !== 1 ? "s" : ""} and{" "}
                        {demoStatusQ.data.pulseCount} pulse survey{demoStatusQ.data.pulseCount !== 1 ? "s" : ""}.
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>No demo organisation exists yet. Click <strong>Seed Demo Data</strong> to create one.</span>
                    </div>
                  )}
                </div>
              )}

              {/* What gets seeded */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    icon: <BarChart3 className="w-4 h-4" style={{ color: BRAND.teal }} />,
                    title: "3 Full Assessments",
                    desc: "Baseline (6 months ago), Mid-point (3 months ago), and Current — showing score progression across all 5 HOCS dimensions.",
                  },
                  {
                    icon: <Zap className="w-4 h-4" style={{ color: BRAND.coral }} />,
                    title: "4 Pulse Surveys",
                    desc: "Quarterly pulse surveys linked to the baseline assessment, with completed and scheduled statuses.",
                  },
                  {
                    icon: <FileText className="w-4 h-4" style={{ color: BRAND.navy }} />,
                    title: "Action Plans & Insights",
                    desc: "5 action plans (mix of in-progress and completed), risk patterns, and AI narrative insights per assessment.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-lg border p-3 space-y-1"
                    style={{ borderColor: "rgba(15,43,60,0.1)" }}
                  >
                    <div className="flex items-center gap-2">
                      {item.icon}
                      <span className="text-xs font-semibold" style={{ color: BRAND.navy }}>{item.title}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                ))}
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={() => {
                    setSeedLog(["⏳ Seeding demo data…"]);
                    setSeedDone(false);
                    seedMut.mutate();
                  }}
                  disabled={seedMut.isPending || resetMut.isPending}
                  style={{ background: BRAND.teal, color: "white" }}
                >
                  {seedMut.isPending ? (
                    <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Seeding…</>
                  ) : (
                    <><Play className="w-4 h-4 mr-2" /> Seed Demo Data</>
                  )}
                </Button>

                {demoStatusQ.data?.exists && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSeedLog(["⏳ Resetting demo data…"]);
                      resetMut.mutate();
                    }}
                    disabled={seedMut.isPending || resetMut.isPending}
                    className="border-red-200 text-red-600 hover:bg-red-50"
                  >
                    {resetMut.isPending ? (
                      <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Resetting…</>
                    ) : (
                      <><Trash2 className="w-4 h-4 mr-2" /> Reset Demo Data</>
                    )}
                  </Button>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => demoStatusQ.refetch()}
                  disabled={demoStatusQ.isFetching}
                >
                  <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${demoStatusQ.isFetching ? "animate-spin" : ""}`} />
                  Refresh Status
                </Button>
              </div>

              {/* Seed log */}
              {seedLog.length > 0 && (
                <div
                  className="rounded-lg p-3 font-mono text-xs space-y-0.5"
                  style={{ background: BRAND.navy, color: "#A8D5C2" }}
                >
                  {seedLog.map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                  {seedDone && demoStatusQ.data?.orgId && (
                    <div className="mt-2">
                      <a
                        href={`/dashboard/${demoStatusQ.data.orgId}`}
                        className="underline"
                        style={{ color: "#E8734A" }}
                      >
                        → Open Demo Dashboard
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* Warning */}
              <div className="flex items-start gap-2 rounded-lg p-3 bg-amber-50 border border-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700">
                  Demo data is clearly marked internally and will not appear in any client-facing reports.
                  Use <strong>Reset Demo Data</strong> to remove it before handing the platform to a new client.
                </p>
              </div>

            </CardContent>
          </Card>

          {/* ── Demo Walkthrough Guide ─────────────────────────────────── */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2" style={{ color: BRAND.navy }}>
                  <FileText className="w-4 h-4" style={{ color: BRAND.coral }} />
                  Demo Script &amp; Walkthrough Guide
                </CardTitle>
                {!demoStatusQ.data?.exists && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">
                    Seed demo data first
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Follow this script during a client demo. Each screen has a suggested talking point and a direct link
                to the relevant section of the demo organisation.
              </p>
            </CardHeader>
            <CardContent>
              {!demoStatusQ.data?.exists ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  <FlaskConical className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  Seed the demo organisation above to enable deep-links in this guide.
                </div>
              ) : (
                <div className="space-y-3">
                  {[
                    {
                      step: 1,
                      screen: "Dashboard Overview",
                      path: `/dashboard/${demoStatusQ.data.orgId}`,
                      duration: "3 min",
                      talking: "Open with the overall readiness gauge and the 5-axis radar chart. Highlight how the score has improved from the baseline (Emerging) to the current assessment (Established). Point to the risk pattern alert cards — these are the 'burning platform' moment for the client.",
                    },
                    {
                      step: 2,
                      screen: "Assessment Results",
                      path: `/dashboard/${demoStatusQ.data.orgId}/results`,
                      duration: "4 min",
                      talking: "Walk through the dimension breakdown. Show the AI Interpretation card — click 'Generate AI Insights' to demonstrate the LLM narrative in real time. Emphasise that each dimension maps to a specific governance obligation under the EU AI Act.",
                    },
                    {
                      step: 3,
                      screen: "Regulatory Intelligence",
                      path: `/dashboard/${demoStatusQ.data.orgId}/regulatory`,
                      duration: "3 min",
                      talking: "Show the EU AI Act milestone timeline and the article mapping cards. Point to the ISO 42001 clause badges on each article — click one to jump to the Alignment Module. This is the 'compliance navigator' differentiator.",
                    },
                    {
                      step: 4,
                      screen: "ISO 42001 Alignment",
                      path: `/dashboard/${demoStatusQ.data.orgId}/iso42001`,
                      duration: "4 min",
                      talking: "Open the AIMS Mapping tab and expand a dimension card to show the clause-to-dimension mapping. Switch to Certification Evidence to show the artefact inventory. Then open the Conformity Pathway tab — this is the 6-stage journey to ISO 42001 certification. Download the Gap Analysis PDF to show the client what they'd hand to a certification body.",
                    },
                    {
                      step: 5,
                      screen: "Action Plans",
                      path: `/dashboard/${demoStatusQ.data.orgId}/action-plans`,
                      duration: "2 min",
                      talking: "Show the intervention library grouped by Structural Mediators and Developmental Enablers. Point to the in-progress and completed action plans with owners and due dates. This is the 'from insight to action' story.",
                    },
                    {
                      step: 6,
                      screen: "Reports",
                      path: `/dashboard/${demoStatusQ.data.orgId}/reports`,
                      duration: "2 min",
                      talking: "Download the EU AI Act Article 4 Compliance PDF and the Executive Summary. Show the Board Report and Evidence Pack. Close with: 'Everything you need to brief your board, your legal team, and your certification body — in one platform.'",
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="rounded-lg border p-4 space-y-2"
                      style={{ borderColor: "rgba(15,43,60,0.1)" }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                            style={{ background: BRAND.teal, color: "white" }}
                          >
                            {item.step}
                          </div>
                          <div>
                            <span className="text-sm font-semibold" style={{ color: BRAND.navy }}>
                              {item.screen}
                            </span>
                            <span className="ml-2 text-xs text-muted-foreground">~{item.duration}</span>
                          </div>
                        </div>
                        <a
                          href={item.path}
                          className="shrink-0 text-xs px-2.5 py-1 rounded-md font-medium transition-colors"
                          style={{ background: BRAND.navy + "12", color: BRAND.navy }}
                        >
                          Open →
                        </a>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed pl-8">
                        {item.talking}
                      </p>
                    </div>
                  ))}

                  <div className="rounded-lg p-3 border border-dashed text-xs text-muted-foreground" style={{ borderColor: BRAND.teal + "60" }}>
                    <strong style={{ color: BRAND.teal }}>Total demo time:</strong> ~18 minutes.
                    Recommended order: Dashboard → Results → Regulatory → ISO 42001 → Action Plans → Reports.
                    For a 10-minute demo, skip Action Plans and go straight from ISO 42001 to Reports.
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Settings Tab ─────────────────────────────────────────── */}
        <TabsContent value="settings" className="space-y-5">
          {/* Email Setup Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2" style={{ color: BRAND.navy }}>
                <Mail className="w-4 h-4" style={{ color: BRAND.teal }} />
                Email Setup — Resend Domain Verification
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                HOCS uses <strong>Resend</strong> to send invitation emails and tier-change notifications.
                To ensure emails are delivered reliably, you must verify the <code>theraicenter.org</code> domain
                by adding a DNS TXT record with your domain registrar.
              </p>
            </CardHeader>
            <CardContent className="space-y-5">

              {/* Status indicator */}
              <div className="flex items-center gap-3 rounded-lg border p-3" style={{ borderColor: "#FED7AA", background: "#FFF7ED" }}>
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-amber-800">Domain verification pending</p>
                  <p className="text-xs text-amber-700 mt-0.5">
                    Until <code>theraicenter.org</code> is verified in Resend, outbound emails will be blocked.
                    Add the DNS record below, then click Verify in the Resend dashboard.
                  </p>
                </div>
              </div>

              {/* Step-by-step instructions */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold" style={{ color: BRAND.navy }}>Verification Steps</h3>

                {[
                  {
                    step: 1,
                    title: "Log in to the Resend dashboard",
                    detail: "Navigate to resend.com and sign in with the account linked to your RESEND_API_KEY.",
                    action: (
                      <a
                        href="https://resend.com/domains"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md"
                        style={{ background: BRAND.teal + "15", color: BRAND.teal }}
                      >
                        Open Resend Domains <ExternalLink className="w-3 h-3" />
                      </a>
                    ),
                  },
                  {
                    step: 2,
                    title: "Add theraicenter.org as a domain",
                    detail: 'Click "Add Domain", enter theraicenter.org, and select the region closest to your users (EU Frankfurt recommended).',
                    action: null,
                  },
                  {
                    step: 3,
                    title: "Add the DNS TXT record to your registrar",
                    detail: "Resend will show you a TXT record. Copy the values below and add them in your DNS provider (e.g. Cloudflare, GoDaddy, Namecheap).",
                    action: null,
                  },
                  {
                    step: 4,
                    title: "Add the DKIM CNAME records (recommended)",
                    detail: "Resend also provides two CNAME records for DKIM signing. Adding these improves deliverability and prevents emails landing in spam.",
                    action: null,
                  },
                  {
                    step: 5,
                    title: "Click Verify in the Resend dashboard",
                    detail: "DNS propagation typically takes 5–30 minutes. Once verified, all HOCS emails will be sent from noreply@theraicenter.org.",
                    action: null,
                  },
                ].map((item) => (
                  <div key={item.step} className="flex gap-3">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
                      style={{ background: BRAND.navy, color: "white" }}
                    >
                      {item.step}
                    </div>
                    <div className="space-y-1 flex-1">
                      <p className="text-sm font-medium" style={{ color: BRAND.navy }}>{item.title}</p>
                      <p className="text-xs text-muted-foreground">{item.detail}</p>
                      {item.action && <div className="mt-1.5">{item.action}</div>}
                    </div>
                  </div>
                ))}
              </div>

              {/* DNS record reference */}
              <div className="rounded-lg border overflow-hidden" style={{ borderColor: "rgba(15,43,60,0.15)" }}>
                <div
                  className="px-3 py-2 text-xs font-semibold"
                  style={{ background: BRAND.navy, color: "white" }}
                >
                  DNS Records to Add (example — use values from Resend dashboard)
                </div>
                <div className="divide-y">
                  {[
                    {
                      key: "spf",
                      type: "TXT",
                      name: "theraicenter.org",
                      value: "v=spf1 include:amazonses.com ~all",
                      purpose: "SPF — authorises Resend to send on your behalf",
                    },
                    {
                      key: "dkim1",
                      type: "CNAME",
                      name: "resend._domainkey.theraicenter.org",
                      value: "<provided by Resend>",
                      purpose: "DKIM — signs outbound emails",
                    },
                    {
                      key: "dkim2",
                      type: "CNAME",
                      name: "resend2._domainkey.theraicenter.org",
                      value: "<provided by Resend>",
                      purpose: "DKIM (secondary)",
                    },
                  ].map((rec) => (
                    <div key={rec.key} className="px-3 py-2.5 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="px-1.5 py-0.5 rounded text-xs font-mono font-bold"
                            style={{ background: BRAND.teal + "20", color: BRAND.teal }}
                          >
                            {rec.type}
                          </span>
                          <span className="font-mono text-xs" style={{ color: BRAND.navy }}>{rec.name}</span>
                        </div>
                        <button
                          onClick={() => copyToClipboard(rec.value, rec.key)}
                          className="shrink-0 flex items-center gap-1 px-2 py-0.5 rounded text-xs transition-colors"
                          style={{ background: "rgba(15,43,60,0.06)", color: BRAND.navy }}
                        >
                          <Copy className="w-3 h-3" />
                          {copiedRecord === rec.key ? "Copied!" : "Copy"}
                        </button>
                      </div>
                      <div className="font-mono text-muted-foreground truncate pl-1">{rec.value}</div>
                      <div className="text-muted-foreground pl-1">{rec.purpose}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Affected email functions */}
              <div>
                <p className="text-xs font-semibold mb-2" style={{ color: BRAND.navy }}>Emails sent by HOCS (all require domain verification)</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { label: "Organisation invitations", from: "noreply@theraicenter.org" },
                    { label: "Tier-change notifications", from: "noreply@theraicenter.org" },
                    { label: "Assessment completion alerts", from: "noreply@theraicenter.org" },
                    { label: "Support ticket confirmations", from: "noreply@theraicenter.org" },
                  ].map((e) => (
                    <div key={e.label} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Mail className="w-3.5 h-3.5 shrink-0" style={{ color: BRAND.teal }} />
                      <span>{e.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Help links */}
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://resend.com/docs/dashboard/domains/introduction"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border transition-colors hover:bg-muted"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Resend Domain Docs
                </a>
                <a
                  href="https://resend.com/docs/send/introduction"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border transition-colors hover:bg-muted"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Resend Send API Docs
                </a>
              </div>

            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Support Inbox ──────────────────────────────────────────────── */}
        <TabsContent value="inbox" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold" style={{ color: BRAND.navy }}>Support Inbox</h2>
              <p className="text-sm text-muted-foreground">Contact form submissions from all tiers</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => ticketsQ.refetch()} disabled={ticketsQ.isFetching}>
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${ticketsQ.isFetching ? "animate-spin" : ""}`} /> Refresh
            </Button>
          </div>
          {ticketsQ.isLoading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading tickets…
            </div>
          ) : !ticketsQ.data || ticketsQ.data.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <MessageSquare className="w-8 h-8 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No support tickets yet.</p>
                <p className="text-xs mt-1">Submissions from the Support page contact form will appear here.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {(ticketsQ.data as any[]).map((ticket) => (
                <Card
                  key={ticket.id}
                  className="border-l-4"
                  style={{
                    borderLeftColor:
                      ticket.tier === "enterprise_plus" ? BRAND.coral
                      : ticket.tier === "enterprise" ? BRAND.teal
                      : ticket.tier === "professional" ? "#3B82F6"
                      : "#94a3b8",
                  }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-semibold text-sm truncate" style={{ color: BRAND.navy }}>{ticket.subject}</span>
                          <Badge variant="outline" className="text-xs shrink-0" style={{ borderColor: BRAND.teal, color: BRAND.teal }}>
                            {ticket.tier ?? "starter"}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mb-2">
                          {ticket.name} &lt;{ticket.email}&gt; &middot; {new Date(ticket.createdAt).toLocaleString()}
                        </p>
                        <p className="text-sm text-foreground whitespace-pre-wrap line-clamp-3">{ticket.message}</p>
                      </div>
                      <div className="shrink-0">
                        <Select
                          value={ticket.status ?? "open"}
                          onValueChange={(v) =>
                            updateTicketMut.mutate({ id: ticket.id, status: v as any })
                          }
                        >
                          <SelectTrigger className="w-32 h-7 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="open">Open</SelectItem>
                            <SelectItem value="in_progress">In Progress</SelectItem>
                            <SelectItem value="resolved">Resolved</SelectItem>
                            <SelectItem value="closed">Closed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
         </TabsContent>

        {/* ── Demo Requests (Leads) ──────────────────────────────────────── */}
        <TabsContent value="leads" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold" style={{ color: BRAND.navy }}>Demo Requests</h2>
              <p className="text-sm text-muted-foreground">Inbound leads from the landing page demo request form</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => demoRequestsQ.refetch()} disabled={demoRequestsQ.isFetching}>
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${demoRequestsQ.isFetching ? "animate-spin" : ""}`} /> Refresh
            </Button>
          </div>
          {demoRequestsQ.isLoading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading requests…
            </div>
          ) : !demoRequestsQ.data || demoRequestsQ.data.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Mail className="w-8 h-8 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No demo requests yet.</p>
                <p className="text-xs mt-1">Submissions from the landing page "Request a Demo" form will appear here.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {/* Summary row */}
              <div className="flex gap-3 flex-wrap">
                {(["new", "contacted", "qualified", "closed"] as const).map((s) => {
                  const count = demoRequestsQ.data!.filter((r) => r.status === s).length;
                  const colours: Record<string, { bg: string; text: string }> = {
                    new: { bg: "#EFF6FF", text: "#1D4ED8" },
                    contacted: { bg: "#FFF7ED", text: "#C2410C" },
                    qualified: { bg: "#F0FDF4", text: "#15803D" },
                    closed: { bg: "#F3F4F6", text: "#6B7280" },
                  };
                  return (
                    <div key={s} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border" style={{ background: colours[s].bg, color: colours[s].text, borderColor: colours[s].text + "40" }}>
                      {count} {s.charAt(0).toUpperCase() + s.slice(1)}
                    </div>
                  );
                })}
              </div>
              <Card>
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/30">
                        <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Name</th>
                        <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Email</th>
                        <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Organisation</th>
                        <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Role</th>
                        <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Date</th>
                        <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {demoRequestsQ.data!.map((req) => (
                        <tr key={req.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-3 font-medium">{req.name}</td>
                          <td className="px-4 py-3">
                            <a href={`mailto:${req.email}`} className="text-blue-600 hover:underline">{req.email}</a>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">{req.organisation ?? "—"}</td>
                          <td className="px-4 py-3 text-muted-foreground">{req.role ?? "—"}</td>
                          <td className="px-4 py-3 text-muted-foreground text-xs">
                            {new Date(req.createdAt * 1000).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                          </td>
                          <td className="px-4 py-3">
                            <Select
                              value={req.status}
                              onValueChange={(val) => updateDemoStatusMut.mutate({ id: req.id, status: val as "new" | "contacted" | "qualified" | "closed" })}
                            >
                              <SelectTrigger className="h-7 text-xs w-28">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="new">New</SelectItem>
                                <SelectItem value="contacted">Contacted</SelectItem>
                                <SelectItem value="qualified">Qualified</SelectItem>
                                <SelectItem value="closed">Closed</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
              {/* Message preview for selected leads */}
              {demoRequestsQ.data!.filter((r) => r.message).length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-semibold" style={{ color: BRAND.navy }}>Messages</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {demoRequestsQ.data!.filter((r) => r.message).map((req) => (
                      <div key={req.id} className="rounded-lg border p-3 text-sm">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium">{req.name}</span>
                          <span className="text-xs text-muted-foreground">{req.organisation ?? req.email}</span>
                        </div>
                        <p className="text-muted-foreground text-xs leading-relaxed">{req.message}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </TabsContent>

        {/* ── Notion CMS ──────────────────────────────────────────────────────── */}
        <TabsContent value="notion" className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold" style={{ color: BRAND.navy }}>Notion CMS Integration</h2>
            <p className="text-sm text-muted-foreground">
              Sync regulatory intelligence updates from a Notion database into the HOCS platform.
              Requires <code className="text-xs bg-muted px-1 rounded">NOTION_API_KEY</code> and{" "}
              <code className="text-xs bg-muted px-1 rounded">NOTION_REGULATORY_DB_ID</code> secrets.
            </p>
          </div>

          {/* Status card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#1A7A6D]" />
                Integration Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {notionStatusQ.isLoading ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" /> Checking status…
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    {notionStatusQ.data?.hasApiKey ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                    )}
                    <span className="text-sm">
                      API Key: {notionStatusQ.data?.hasApiKey ? (
                        <span className="text-emerald-600 font-medium">Configured</span>
                      ) : (
                        <span className="text-amber-600 font-medium">Not set</span>
                      )}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {notionStatusQ.data?.hasDatabaseId ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                    )}
                    <span className="text-sm">
                      Database ID: {notionStatusQ.data?.hasDatabaseId ? (
                        <span className="text-emerald-600 font-medium">Configured</span>
                      ) : (
                        <span className="text-amber-600 font-medium">Not set</span>
                      )}
                    </span>
                  </div>
                </div>
              )}
              {notionStatusQ.data?.databaseId && (
                <div className="flex items-center gap-2 p-2 bg-muted/30 rounded-lg">
                  <code className="text-xs font-mono flex-1 truncate">{notionStatusQ.data.databaseId}</code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(notionStatusQ.data!.databaseId!);
                      toast.success("Database ID copied.");
                    }}
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Sync from Notion */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-[#1A7A6D]" />
                Sync Regulatory Updates
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Pull all <strong>Published</strong> entries from the configured Notion database and
                upsert them into the HOCS regulatory intelligence feed. Existing entries are updated
                by Notion page ID.
              </p>
              <div className="space-y-2">
                <Label htmlFor="notion-db-override" className="text-xs">Override Database ID (optional)</Label>
                <Input
                  id="notion-db-override"
                  placeholder="Leave blank to use NOTION_REGULATORY_DB_ID secret"
                  value={notionDbId}
                  onChange={(e) => setNotionDbId(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
              <Button
                onClick={() => syncFromNotionMut.mutate({ databaseId: notionDbId || undefined })}
                disabled={syncFromNotionMut.isPending}
                className="bg-[#1A7A6D] hover:bg-[#155f55] text-white"
              >
                {syncFromNotionMut.isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Syncing…</>
                ) : (
                  <><RefreshCw className="w-4 h-4 mr-2" /> Sync Now</>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Scaffold new Notion database */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#1A7A6D]" />
                Scaffold Notion Database
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Create a new Notion database with the correct schema for the HOCS regulatory feed
                under a parent page you specify. Copy the returned database ID and set it as the
                <code className="text-xs bg-muted px-1 rounded mx-1">NOTION_REGULATORY_DB_ID</code> secret.
              </p>
              <div className="space-y-2">
                <Label htmlFor="notion-parent-page" className="text-xs">Parent Page ID</Label>
                <Input
                  id="notion-parent-page"
                  placeholder="e.g. 2edbe47a-8490-804b-bbf7-f111209f0630"
                  value={notionParentPageId}
                  onChange={(e) => setNotionParentPageId(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
              <Button
                variant="outline"
                onClick={() => createNotionDbMut.mutate({ parentPageId: notionParentPageId })}
                disabled={createNotionDbMut.isPending || !notionParentPageId}
              >
                {createNotionDbMut.isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating…</>
                ) : (
                  <><FileText className="w-4 h-4 mr-2" /> Create Database</>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Schema reference */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Expected Notion Database Schema</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                {[
                  { prop: "Title",     type: "title",        desc: "Update headline" },
                  { prop: "Summary",   type: "rich_text",    desc: "Short description (shown in the feed)" },
                  { prop: "URL",       type: "url",          desc: "Source link (e.g. EU AI Office page)" },
                  { prop: "Published", type: "date",         desc: "Publication date" },
                  { prop: "Relevance", type: "select",       desc: "Critical | Important | Monitor" },
                  { prop: "Tags",      type: "multi_select", desc: "e.g. EU AI Act, ISO 42001, GDPR" },
                  { prop: "Status",    type: "select",       desc: "Published | Draft | Archived (only Published entries are synced)" },
                ].map((row) => (
                  <div key={row.prop} className="flex items-start gap-3 text-xs py-1 border-b last:border-0">
                    <code className="font-mono font-semibold w-24 flex-shrink-0">{row.prop}</code>
                    <span className="text-muted-foreground w-24 flex-shrink-0 italic">{row.type}</span>
                    <span className="text-muted-foreground">{row.desc}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── Community Moderation Tab ─────────────────────────────────────────── */}
        <TabsContent value="moderation" className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MessageSquareMore className="w-4 h-4" style={{ color: BRAND.teal }} />
                Community Forum Moderation
              </CardTitle>
              <p className="text-xs text-muted-foreground">Review and approve or reject pending forum posts before they are visible to community members. All posts are held until approved.</p>
            </CardHeader>
            <CardContent>
              {pendingPostsQ.isLoading && <p className="text-sm text-muted-foreground">Loading pending posts…</p>}
              {!pendingPostsQ.isLoading && (pendingPostsQ.data ?? []).length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
                  <p className="text-sm font-medium">No posts awaiting moderation</p>
                  <p className="text-xs mt-1">All community posts are up to date.</p>
                </div>
              )}
              <div className="space-y-4">
                {(pendingPostsQ.data ?? []).map((post: any) => (
                  <div key={post.id} className="rounded-lg border p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{post.dimension?.replace(/_/g, " ")}</span>
                          <span className="text-xs text-muted-foreground">{post.authorIndustry} · {post.authorSizeBand}</span>
                          <span className="text-xs text-muted-foreground">{new Date(post.createdAt * 1000).toLocaleDateString("en-GB")}</span>
                        </div>
                        <h4 className="font-semibold text-sm mt-1">{post.title}</h4>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-3">{post.body}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={() => moderateMut.mutate({ orgId: parsedOrgId, postId: post.id, status: "approved" })}
                        disabled={moderateMut.isPending}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5 border-red-300 text-red-600 hover:bg-red-50"
                        onClick={() => moderateMut.mutate({ orgId: parsedOrgId, postId: post.id, status: "rejected", moderatorNote: "Does not meet community guidelines." })}
                        disabled={moderateMut.isPending}
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── Regulatory Digest Preview Tab ─────────────────────────────────── */}
        <TabsContent value="digest_preview" className="space-y-5">
          <DigestPreviewTab />
        </TabsContent>

        {/* ─── AI Audit Log Tab (EU AI Act Art. 50) ─────────────────────────────── */}
        <TabsContent value="ai_audit" className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Cpu className="w-4 h-4" style={{ color: BRAND.teal }} />
                AI Generation Audit Log
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                All AI-generated content events across the platform, logged for EU AI Act Article 50 compliance. Minimum 12-month retention. No personal data is stored.
              </p>
            </CardHeader>
            <CardContent>
              {aiAuditLogsQ.isLoading && <p className="text-sm text-muted-foreground">Loading audit log…</p>}
              {!aiAuditLogsQ.isLoading && (aiAuditLogsQ.data ?? []).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">No AI generation events recorded yet.</p>
              )}
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="pb-2 pr-3 font-semibold text-muted-foreground">Feature</th>
                      <th className="pb-2 pr-3 font-semibold text-muted-foreground">Org ID</th>
                      <th className="pb-2 pr-3 font-semibold text-muted-foreground">Model</th>
                      <th className="pb-2 pr-3 font-semibold text-muted-foreground">Tokens (est.)</th>
                      <th className="pb-2 pr-3 font-semibold text-muted-foreground">Downloaded</th>
                      <th className="pb-2 pr-3 font-semibold text-muted-foreground">Reviewed</th>
                      <th className="pb-2 font-semibold text-muted-foreground">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(aiAuditLogsQ.data ?? []).map((log: any) => (
                      <tr key={log.id} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="py-2 pr-3 font-medium">{log.feature}</td>
                        <td className="py-2 pr-3 text-muted-foreground">{log.orgId}</td>
                        <td className="py-2 pr-3 text-muted-foreground">{log.modelHint ?? "gpai"}</td>
                        <td className="py-2 pr-3 text-muted-foreground">
                          {log.promptTokenEstimate != null ? `${log.promptTokenEstimate}p / ${log.outputTokenEstimate ?? 0}o` : "—"}
                        </td>
                        <td className="py-2 pr-3">
                          {log.wasDownloaded ? <span className="text-emerald-600 font-semibold">Yes</span> : <span className="text-muted-foreground">No</span>}
                        </td>
                        <td className="py-2 pr-3">
                          {log.humanReviewAcknowledged ? <span className="text-emerald-600 font-semibold">Yes</span> : <span className="text-muted-foreground">No</span>}
                        </td>
                        <td className="py-2 text-muted-foreground">{new Date(log.createdAt * 1000).toLocaleDateString("en-GB")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-5">
          <UsersTab />
        </TabsContent>

        <TabsContent value="invites" className="space-y-5">
          <InvitesTab />
        </TabsContent>

        <TabsContent value="subscribers" className="space-y-5">
          <SubscribersTab />
        </TabsContent>

      </Tabs>
      {/* Tier change dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: BRAND.navy }}>Change Subscription Tier</DialogTitle>
            <DialogDescription>
              Update the feature access level for{" "}
              <strong>{selectedOrg?.name}</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Current tier */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Current tier</span>
              {selectedOrg && <TierBadge tier={selectedOrg.subscriptionTier} />}
            </div>

            {/* New tier selector */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">New tier</Label>
              <Select value={newTier} onValueChange={(v) => setNewTier(v as Tier)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIER_ORDER.map((t) => (
                    <SelectItem key={t} value={t}>
                      <div className="flex items-center gap-2">
                        <TierBadge tier={t} />
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Features unlocked */}
            {newTier && (
              <div className="rounded-lg p-3 space-y-1.5" style={{ background: BRAND.navy + "08" }}>
                <p className="text-xs font-semibold" style={{ color: BRAND.navy }}>
                  Features included in {TIER_LABELS[newTier]}:
                </p>
                {(TIER_ORDER.indexOf(newTier) >= 0
                  ? [
                      ...(newTier === "starter" ? [] : []),
                      ...((matrixQ.data?.find((m) => m.tier === newTier)?.features) ?? []),
                    ]
                  : []
                ).map((f) => (
                  <div key={f} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                    {f}
                  </div>
                ))}
              </div>
            )}

            {/* Downgrade warning */}
            {selectedOrg &&
              TIER_ORDER.indexOf(newTier) < TIER_ORDER.indexOf(selectedOrg.subscriptionTier as Tier) && (
                <div className="flex items-start gap-2 rounded-lg p-3 bg-amber-50 border border-amber-200">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700">
                    Downgrading will immediately remove access to features above the{" "}
                    {TIER_LABELS[newTier]} tier. Users will see lock icons on those features.
                  </p>
                </div>
              )}

            {/* Reason (optional) */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">
                Reason <span className="text-muted-foreground font-normal">(optional)</span>
              </Label>
              <Input
                placeholder="e.g. Trial upgrade, contract signed, non-payment…"
                value={changeReason}
                onChange={(e) => setChangeReason(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={confirmTierChange}
              disabled={
                updateTierMut.isPending ||
                newTier === selectedOrg?.subscriptionTier
              }
              style={{ background: BRAND.navy, color: "white" }}
            >
              {updateTierMut.isPending ? "Updating…" : "Confirm Change"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
