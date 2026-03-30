import { useState, useRef } from "react";
import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import {
  Users, Mail, Shield, Plus, Crown, CheckCircle2, Clock, AlertCircle,
  Upload, Copy, ExternalLink, Send, Trash2, ClipboardList, ArrowRightLeft, UserMinus,
  MailCheck, MailX, MailOpen, Download, AlertTriangle
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";

export default function OrgSettings() {
  const { orgId } = useParams<{ orgId: string }>();
  const orgIdNum = parseInt(orgId ?? "0");
  const { user } = useAuth();

  // Role-change confirmation modal state
  const [roleChangeConfirm, setRoleChangeConfirm] = useState<{
    userId: number;
    userName: string;
    currentRole: string;
    newRole: "admin" | "manager" | "respondent";
  } | null>(null);

  // Single invite state
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "manager" | "respondent">("respondent");

  // Bulk invite state
  const [bulkEmails, setBulkEmails] = useState("");
  const [bulkRole, setBulkRole] = useState<"admin" | "manager" | "respondent">("respondent");
  const [bulkResults, setBulkResults] = useState<{ email: string; inviteUrl: string }[]>([]);

  const orgQuery = trpc.org.get.useQuery({ orgId: orgIdNum }, { enabled: !!orgIdNum });
  const membersQuery = trpc.org.members.useQuery({ orgId: orgIdNum }, { enabled: !!orgIdNum });
  const invitationsQuery = trpc.invitation.list.useQuery({ orgId: orgIdNum }, { enabled: !!orgIdNum });
  const myRoleQuery = trpc.org.myRole.useQuery({ orgId: orgIdNum }, { enabled: !!orgIdNum });
  const currentUserRole = myRoleQuery.data ?? null;

  const utils = trpc.useUtils();
  const removeMemberMutation = trpc.org.removeMember.useMutation({
    onSuccess: () => {
      toast.success("Member removed successfully");
      utils.org.members.invalidate({ orgId: orgIdNum });
    },
    onError: (err: any) => toast.error(err.message ?? "Failed to remove member"),
  });

  const updateRoleMutation = trpc.org.updateMemberRole.useMutation({
    onSuccess: () => {
      toast.success("Role updated successfully");
      utils.org.members.invalidate({ orgId: orgIdNum });
    },
    onError: (err: any) => toast.error(err.message ?? "Failed to update role"),
  });

  const createInviteMutation = trpc.invitation.create.useMutation({
    onSuccess: (data) => {
      toast.success(
        <div>
          <p className="font-semibold">Invitation sent!</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            A branded email has been sent to <strong>{inviteEmail}</strong>.
          </p>
        </div>
      );
      setInviteEmail("");
      invitationsQuery.refetch();
    },
    onError: (err: any) => toast.error(err.message ?? "Failed to send invitation"),
  });

  const sendBulkMutation = trpc.invitation.sendBulk.useMutation({
    onSuccess: (data) => {
      setBulkResults(data.results);
      setBulkEmails("");
      invitationsQuery.refetch();
      toast.success(`${data.sent} invitation${data.sent !== 1 ? "s" : ""} sent successfully`);
    },
    onError: (err: any) => toast.error(err.message ?? "Failed to send bulk invitations"),
  });

  const handleSingleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const email = inviteEmail.trim();
    if (!email) { toast.error("Email is required"); return; }
    createInviteMutation.mutate({
      orgId: orgIdNum,
      email,
      orgRole: inviteRole,
      origin: window.location.origin,
    });
  };

  const handleBulkInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const rawEmails = bulkEmails
      .split(/[\n,;]+/)
      .map((e) => e.trim())
      .filter((e) => e.includes("@"));

    if (rawEmails.length === 0) {
      toast.error("No valid email addresses found");
      return;
    }
    if (rawEmails.length > 100) {
      toast.error("Maximum 100 emails per bulk send");
      return;
    }

    sendBulkMutation.mutate({
      orgId: orgIdNum,
      emails: rawEmails,
      orgRole: bulkRole,
      origin: window.location.origin,
    });
  };

  const copyInviteUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success("Invite link copied to clipboard");
  };

  const org = orgQuery.data;
  const members = membersQuery.data ?? [];
  const invitations = invitationsQuery.data ?? [];
  const pendingInvitations = invitations.filter((inv: any) => inv.status === "pending");
  const acceptedInvitations = invitations.filter((inv: any) => inv.status === "accepted");

  const ROLE_COLORS: Record<string, string> = {
    admin: "bg-purple-100 text-purple-700",
    manager: "bg-blue-100 text-blue-700",
    respondent: "bg-green-100 text-green-700",
  };

  return (
    <DashboardLayout orgId={orgIdNum}>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-display text-foreground">Organisation Settings</h1>
          <p className="text-muted-foreground text-sm mt-1">{org?.name}</p>
        </div>

        {/* Team Members */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4" />
              Team Members
              <Badge variant="secondary" className="ml-auto text-xs">{members.length}</Badge>
            </CardTitle>
            <CardDescription>People with access to this organisation's assessments and results</CardDescription>
          </CardHeader>
          <CardContent>
            {members.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No members yet — invite someone below.</p>
            ) : (
              <div className="space-y-2">
                {members.map((m: any) => {
                  const member = m.member ?? m;
                  const user = m.user ?? {};
                  const role = member.orgRole ?? member.role ?? "respondent";
                  return (
                    <div key={member.id ?? user.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                          {user.name?.charAt(0)?.toUpperCase() ?? "?"}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{user.name ?? "Unknown"}</p>
                          <p className="text-xs text-muted-foreground">{user.email ?? ""}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {role === "admin" && <Crown className="w-3.5 h-3.5 text-amber-500" />}
                        {/* Role-change dropdown — admins only, not for self */}
                        {currentUserRole === "admin" && user?.id !== member.userId ? (
                          <Select
                            value={role}
                            onValueChange={(newRole: "admin" | "manager" | "respondent") => {
                              setRoleChangeConfirm({
                                userId: member.userId,
                                userName: user.name ?? "this member",
                                currentRole: role,
                                newRole,
                              });
                            }}
                            disabled={updateRoleMutation.isPending}
                          >
                            <SelectTrigger className={`h-6 text-xs px-2 py-0 border-0 font-medium ${ROLE_COLORS[role] ?? "bg-gray-100 text-gray-700"}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="manager">Manager</SelectItem>
                              <SelectItem value="respondent">Respondent</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <Badge className={ROLE_COLORS[role] ?? "bg-gray-100 text-gray-700"}>{role}</Badge>
                        )}
                        {/* Remove button — admins only, not for self */}
                        {currentUserRole === "admin" && user?.id !== member.userId && (
                          <button
                            onClick={() => {
                              if (confirm(`Remove ${user.name ?? "this member"} from the organisation?`)) {
                                removeMemberMutation.mutate({ orgId: orgIdNum, userId: member.userId });
                              }
                            }}
                            disabled={removeMemberMutation.isPending}
                            className="ml-1 p-1 rounded hover:bg-red-50 text-muted-foreground hover:text-red-600 transition-colors"
                            title="Remove member"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Invite Members */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Invite People
            </CardTitle>
            <CardDescription>
              Send branded HOCS invitation emails. Recipients receive a direct link to the assessment with full confidentiality assurances.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="single">
              <TabsList className="mb-4">
                <TabsTrigger value="single">Single Invite</TabsTrigger>
                <TabsTrigger value="bulk">Bulk Invite</TabsTrigger>
              </TabsList>

              {/* ── Single invite ── */}
              <TabsContent value="single">
                <form onSubmit={handleSingleInvite} className="space-y-3">
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <Label htmlFor="invite-email" className="text-xs text-muted-foreground mb-1 block">Email address</Label>
                      <Input
                        id="invite-email"
                        type="email"
                        placeholder="colleague@company.com"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1 block">Role</Label>
                      <Select value={inviteRole} onValueChange={(v: any) => setInviteRole(v)}>
                        <SelectTrigger className="w-36">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="manager">Manager</SelectItem>
                          <SelectItem value="respondent">Respondent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button
                    type="submit"
                    disabled={createInviteMutation.isPending || !inviteEmail.trim()}
                    className="w-full"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {createInviteMutation.isPending ? "Sending…" : "Send Invitation Email"}
                  </Button>
                </form>

                {/* Email preview note */}
                <div className="mt-4 p-3 rounded-lg bg-muted/40 border border-dashed text-xs text-muted-foreground">
                  <p className="font-medium text-foreground mb-1">What the recipient receives</p>
                  <p>A branded HOCS email with the organisation name, assessment details, a direct "Start Assessment" button, and a 7-day expiry notice. Sent from <span className="font-mono">noreply@theraicenter.org</span>.</p>
                </div>
              </TabsContent>

              {/* ── Bulk invite ── */}
              <TabsContent value="bulk">
                <form onSubmit={handleBulkInvite} className="space-y-3">
                  <div>
                    <Label className="text-xs text-muted-foreground mb-1 block">
                      Email addresses (one per line, or comma/semicolon separated — max 100)
                    </Label>
                    <Textarea
                      placeholder={"alice@company.com\nbob@company.com\ncarol@company.com"}
                      value={bulkEmails}
                      onChange={(e) => setBulkEmails(e.target.value)}
                      rows={6}
                      className="font-mono text-xs"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {bulkEmails.split(/[\n,;]+/).filter((e) => e.trim().includes("@")).length} valid email{bulkEmails.split(/[\n,;]+/).filter((e) => e.trim().includes("@")).length !== 1 ? "s" : ""} detected
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground mb-1 block">Role for all recipients</Label>
                    <Select value={bulkRole} onValueChange={(v: any) => setBulkRole(v)}>
                      <SelectTrigger className="w-48">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="respondent">Respondent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    type="submit"
                    disabled={sendBulkMutation.isPending || !bulkEmails.trim()}
                    className="w-full"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {sendBulkMutation.isPending ? "Sending…" : "Send All Invitations"}
                  </Button>
                </form>

                {/* Bulk results */}
                {bulkResults.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">{bulkResults.length} invitations sent</p>
                    {bulkResults.map((r) => (
                      <div key={r.email} className="flex items-center justify-between p-2 rounded-lg bg-muted/40 text-xs">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0" />
                          <span className="text-foreground">{r.email}</span>
                        </div>
                        <button
                          onClick={() => copyInviteUrl(r.inviteUrl)}
                          className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Copy className="w-3 h-3" />
                          Copy link
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Pending Invitations */}
        {pendingInvitations.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                Pending Invitations
                <Badge variant="secondary" className="ml-auto text-xs">{pendingInvitations.length}</Badge>
              </CardTitle>
              <CardDescription>Invitations that have been sent but not yet accepted</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {pendingInvitations.map((inv: any) => {
                  const isExpired = new Date() > new Date(inv.expiresAt);
                  return (
                    <div key={inv.id} className="flex items-center justify-between p-3 rounded-lg border border-dashed">
                      <div className="flex items-center gap-3">
                        {isExpired
                          ? <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                          : <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                        }
                        <div>
                          <p className="text-sm text-foreground">{inv.email}</p>
                          <p className="text-xs text-muted-foreground">
                            {isExpired
                              ? "Expired"
                              : `Expires ${new Date(inv.expiresAt).toLocaleDateString()}`
                            } · Invited {new Date(inv.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={ROLE_COLORS[inv.orgRole] ?? "bg-gray-100 text-gray-700"} variant="secondary">
                          {inv.orgRole}
                        </Badge>
                        {isExpired && (
                          <Badge variant="destructive" className="text-xs">Expired</Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Role Descriptions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Role Permissions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { role: "Admin", desc: "Full access: manage members, create assessments, view all results, generate reports", color: "bg-purple-100 text-purple-700" },
                { role: "Manager", desc: "Create and manage assessments, view results and analytics, generate reports", color: "bg-blue-100 text-blue-700" },
                { role: "Respondent", desc: "Complete assessments only — cannot view aggregate results or analytics", color: "bg-green-100 text-green-700" },
              ].map(({ role, desc, color }) => (
                <div key={role} className="flex items-start gap-3">
                  <Badge className={`${color} shrink-0 mt-0.5`}>{role}</Badge>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Audit Log */}
        <AuditLogCard orgId={orgIdNum} />
      </div>

      {/* ── Role-Change Confirmation Modal ───────────────────────────────── */}
      <Dialog open={!!roleChangeConfirm} onOpenChange={(open) => { if (!open) setRoleChangeConfirm(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Confirm Role Change
            </DialogTitle>
            <DialogDescription className="pt-2">
              You are about to change{" "}
              <strong>{roleChangeConfirm?.userName}</strong>'s role from{" "}
              <strong className="capitalize">{roleChangeConfirm?.currentRole}</strong> to{" "}
              <strong className="capitalize">{roleChangeConfirm?.newRole}</strong>.
              {roleChangeConfirm?.newRole === "admin" && (
                <span className="block mt-2 text-amber-600 font-medium text-sm">
                  ⚠ Admins can manage all members, change roles, and access all organisation data.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setRoleChangeConfirm(null)}
              disabled={updateRoleMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!roleChangeConfirm) return;
                updateRoleMutation.mutate(
                  { orgId: orgIdNum, userId: roleChangeConfirm.userId, newRole: roleChangeConfirm.newRole, origin: window.location.origin },
                  { onSettled: () => setRoleChangeConfirm(null) }
                );
              }}
              disabled={updateRoleMutation.isPending}
              style={{ background: roleChangeConfirm?.newRole === "admin" ? "#d97706" : undefined }}
            >
              {updateRoleMutation.isPending ? "Updating…" : "Confirm Change"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

// ─── Audit Log Card ──────────────────────────────────────────────────────────

const ACTION_CONFIG = {
  role_changed: {
    icon: ArrowRightLeft,
    color: "text-blue-600",
    bg: "bg-blue-50",
    label: "Role changed",
  },
  member_removed: {
    icon: UserMinus,
    color: "text-red-600",
    bg: "bg-red-50",
    label: "Member removed",
  },
  member_added: {
    icon: Users,
    color: "text-teal-600",
    bg: "bg-teal-50",
    label: "Member added",
  },
  invitation_sent: {
    icon: Mail,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
    label: "Invitation sent",
  },
  invitation_accepted: {
    icon: MailCheck,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    label: "Invitation accepted",
  },
  invitation_expired: {
    icon: MailX,
    color: "text-amber-600",
    bg: "bg-amber-50",
    label: "Invitation expired",
  },
} as const;

function exportAuditLogCsv(entries: { id: number; action: string; detail: string | null; actorName: string | null; targetUserName: string | null; createdAt: string | Date; metadata: unknown }[], orgId: number) {
  const header = ["Timestamp (UTC)", "Event", "Actor", "Target", "Detail", "Metadata"];
  const rows = entries.map((e) => [
    new Date(e.createdAt).toISOString(),
    e.action,
    e.actorName ?? "",
    e.targetUserName ?? "",
    (e.detail ?? "").replace(/"/g, '""'),
    e.metadata ? JSON.stringify(e.metadata).replace(/"/g, '""') : "",
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `hocs-audit-log-org${orgId}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const EVENT_TYPE_OPTIONS = [
  { value: "member_added",         label: "Added" },
  { value: "member_removed",        label: "Removed" },
  { value: "role_changed",          label: "Role Change" },
  { value: "invitation_sent",       label: "Invite Sent" },
  { value: "invitation_accepted",   label: "Invite Accepted" },
  { value: "invitation_expired",    label: "Invite Expired" },
] as const;

function AuditLogCard({ orgId }: { orgId: number }) {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedActions, setSelectedActions] = useState<string[]>([]);

  const toggleAction = (value: string) => {
    setSelectedActions((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const auditQuery = trpc.org.auditLog.useQuery(
    {
      orgId,
      limit: 500,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
      actions: selectedActions.length > 0 ? selectedActions : undefined,
    },
    { enabled: !!orgId }
  );

  const entries = auditQuery.data ?? [];
  const hasFilter = !!dateFrom || !!dateTo || selectedActions.length > 0;

  return (
    <Card>
      <CardHeader className="space-y-3">
        <div className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <ClipboardList className="w-4 h-4" />
              Activity Audit Log
            </CardTitle>
            <CardDescription className="mt-1">
              A record of membership and role changes in this organisation
            </CardDescription>
          </div>
          {entries.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 gap-1.5"
              onClick={() => exportAuditLogCsv(entries as Parameters<typeof exportAuditLogCsv>[0], orgId)}
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </Button>
          )}
        </div>
        {/* Date-range filter row */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            <label className="text-xs text-muted-foreground whitespace-nowrap">From</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="h-8 rounded-md border border-input bg-background px-2 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <label className="text-xs text-muted-foreground whitespace-nowrap">To</label>
            <input
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(e) => setDateTo(e.target.value)}
              className="h-8 rounded-md border border-input bg-background px-2 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
          {hasFilter && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 text-xs text-muted-foreground gap-1"
              onClick={() => { setDateFrom(""); setDateTo(""); setSelectedActions([]); }}
            >
              Clear all
            </Button>
          )}
          {hasFilter && (
            <span className="text-xs text-muted-foreground ml-auto">
              {auditQuery.isLoading ? "Loading…" : `${entries.length} entr${entries.length === 1 ? "y" : "ies"} in range`}
            </span>
          )}
        </div>
        {/* Event-type pill filter row */}
        <div className="flex flex-wrap gap-1.5">
          {EVENT_TYPE_OPTIONS.map((opt) => {
            const active = selectedActions.includes(opt.value);
            return (
              <button
                key={opt.value}
                onClick={() => toggleAction(opt.value)}
                className={[
                  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border transition-colors",
                  active
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted text-muted-foreground border-transparent hover:border-border",
                ].join(" ")}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </CardHeader>
      <CardContent>
        {auditQuery.isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start gap-3 animate-pulse">
                <div className="w-8 h-8 rounded-full bg-muted shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <ClipboardList className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No activity recorded yet.</p>
            <p className="text-xs mt-1">Role changes and member removals will appear here.</p>
          </div>
        ) : (
          <div className="relative">
            {/* Vertical timeline line */}
            <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
            <div className="space-y-4">
              {entries.map((entry) => {
                const cfg = ACTION_CONFIG[entry.action as keyof typeof ACTION_CONFIG] ?? ACTION_CONFIG.role_changed;
                const Icon = cfg.icon;
                const meta = entry.metadata as Record<string, string> | null;
                const ts = new Date(entry.createdAt);
                const timeStr = ts.toLocaleString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                });

                return (
                  <div key={entry.id} className="flex items-start gap-3 pl-1">
                    {/* Icon bubble on the timeline */}
                    <div className={`relative z-10 w-8 h-8 rounded-full ${cfg.bg} flex items-center justify-center shrink-0`}>
                      <Icon className={`w-3.5 h-3.5 ${cfg.color}`} />
                    </div>
                    <div className="flex-1 min-w-0 pb-4">
                      <p className="text-sm text-foreground leading-snug">
                        {entry.detail ?? cfg.label}
                      </p>
                      {entry.action === "role_changed" && meta?.oldRole && meta?.newRole && (
                        <div className="flex items-center gap-1.5 mt-1">
                          <Badge className="bg-gray-100 text-gray-600 text-xs font-normal">{meta.oldRole}</Badge>
                          <ArrowRightLeft className="w-3 h-3 text-muted-foreground" />
                          <Badge className="bg-teal-100 text-teal-700 text-xs font-normal">{meta.newRole}</Badge>
                        </div>
                      )}
                      {(entry.action === "invitation_sent" || entry.action === "invitation_accepted" || entry.action === "invitation_expired") && meta?.email && (
                        <div className="flex items-center gap-1.5 mt-1">
                          <MailOpen className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground font-mono">{meta.email}</span>
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">{timeStr}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
