/**
 * UserProfile — personal account settings page.
 *
 * Lets the signed-in user update their display name.
 * Accessible from the user dropdown in the sidebar.
 */

import { useState } from "react";
import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { BRAND_COLORS } from "@shared/brand";
import { User, Shield, Mail, Calendar, Bell } from "lucide-react";

export default function UserProfile() {
  const { orgId } = useParams<{ orgId: string }>();
  const parsedOrgId = orgId ? parseInt(orgId, 10) : undefined;
  const { user } = useAuth();

  const [name, setName] = useState(user?.name ?? "");
  const [editing, setEditing] = useState(false);

  // Notification preferences
  const { data: notifPrefs } = trpc.auth.getNotificationPrefs.useQuery(
    { orgId: parsedOrgId! },
    { enabled: !!parsedOrgId }
  );
  const updateNotifPrefs = trpc.auth.updateNotificationPrefs.useMutation({
    onSuccess: () => toast.success("Notification preferences saved."),
    onError: (err) => toast.error(err.message),
  });

  const handleTogglePref = (key: "pulseReminders" | "regulatoryAlerts", value: boolean) => {
    if (!parsedOrgId || !notifPrefs) return;
    updateNotifPrefs.mutate({
      orgId: parsedOrgId,
      pulseReminders: key === "pulseReminders" ? value : notifPrefs.pulseReminders,
      regulatoryAlerts: key === "regulatoryAlerts" ? value : notifPrefs.regulatoryAlerts,
    });
  };

  const utils = trpc.useUtils();
  const updateProfile = trpc.auth.updateProfile.useMutation({
    onSuccess: (data) => {
      toast.success("Display name updated successfully.");
      setEditing(false);
      // Invalidate the auth.me query so the sidebar reflects the new name
      utils.auth.me.invalidate();
      setName(data.name);
    },
    onError: (err) => toast.error(err.message),
  });

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error("Display name cannot be empty.");
      return;
    }
    updateProfile.mutate({ name: trimmed });
  };

  const handleCancel = () => {
    setName(user?.name ?? "");
    setEditing(false);
  };

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : null;

  const lastSignedIn = user?.lastSignedIn
    ? new Date(user.lastSignedIn).toLocaleString("en-GB", {
        day: "numeric", month: "long", year: "numeric",
        hour: "2-digit", minute: "2-digit",
      })
    : null;

  return (
    <DashboardLayout orgId={parsedOrgId}>
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Page header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: BRAND_COLORS.navyDark }}>
            My Profile
          </h1>
          <p className="text-sm mt-1" style={{ color: BRAND_COLORS.textMuted }}>
            Manage your personal account details.
          </p>
        </div>

        {/* Avatar + identity card */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 border-2" style={{ borderColor: BRAND_COLORS.coral + "40" }}>
                <AvatarFallback
                  className="text-xl font-bold text-white"
                  style={{ background: BRAND_COLORS.coral }}
                >
                  {(user?.name ?? "?").charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-lg font-semibold truncate" style={{ color: BRAND_COLORS.navyDark }}>
                  {user?.name ?? "—"}
                </p>
                <p className="text-sm truncate" style={{ color: BRAND_COLORS.textMuted }}>
                  {user?.email ?? "—"}
                </p>
                {user?.role === "admin" && (
                  <Badge
                    className="mt-1 text-xs"
                    style={{ background: BRAND_COLORS.coral + "20", color: BRAND_COLORS.coral, border: `1px solid ${BRAND_COLORS.coral}40` }}
                  >
                    <Shield className="h-3 w-3 mr-1" />
                    Platform Admin
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Edit display name */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-4 w-4" style={{ color: BRAND_COLORS.tealFull }} />
              Display name
            </CardTitle>
            <CardDescription>
              This is the name shown in the sidebar and on reports.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {editing ? (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="display-name">New display name</Label>
                  <Input
                    id="display-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") handleSave(); if (e.key === "Escape") handleCancel(); }}
                    maxLength={100}
                    autoFocus
                    placeholder="Enter your display name"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleSave}
                    disabled={updateProfile.isPending}
                    style={{ background: BRAND_COLORS.tealFull, color: "#fff" }}
                  >
                    {updateProfile.isPending ? "Saving…" : "Save changes"}
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleCancel} disabled={updateProfile.isPending}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium" style={{ color: BRAND_COLORS.navyDark }}>
                  {user?.name ?? "—"}
                </span>
                <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
                  Edit
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notification preferences */}
        {parsedOrgId && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Bell className="h-4 w-4" style={{ color: BRAND_COLORS.tealFull }} />
                Notification preferences
              </CardTitle>
              <CardDescription>
                Choose which email notifications you receive for this organisation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="pulse-reminders" className="text-sm font-medium">
                    Pulse survey reminders
                  </Label>
                  <p className="text-xs" style={{ color: BRAND_COLORS.textMuted }}>
                    Receive email reminders when a pulse survey is due.
                  </p>
                </div>
                <Switch
                  id="pulse-reminders"
                  checked={notifPrefs?.pulseReminders ?? true}
                  onCheckedChange={(v) => handleTogglePref("pulseReminders", v)}
                  disabled={updateNotifPrefs.isPending || !notifPrefs}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="regulatory-alerts" className="text-sm font-medium">
                    Regulatory update alerts
                  </Label>
                  <p className="text-xs" style={{ color: BRAND_COLORS.textMuted }}>
                    Receive email alerts when new EU AI Act guidance or regulatory updates are published.
                  </p>
                </div>
                <Switch
                  id="regulatory-alerts"
                  checked={notifPrefs?.regulatoryAlerts ?? true}
                  onCheckedChange={(v) => handleTogglePref("regulatoryAlerts", v)}
                  disabled={updateNotifPrefs.isPending || !notifPrefs}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Read-only account details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Mail className="h-4 w-4" style={{ color: BRAND_COLORS.tealFull }} />
              Account details
            </CardTitle>
            <CardDescription>
              These details are managed by your identity provider and cannot be changed here.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide" style={{ color: BRAND_COLORS.textMuted }}>Email address</p>
                <p className="text-sm mt-0.5" style={{ color: BRAND_COLORS.navyDark }}>{user?.email ?? "—"}</p>
              </div>
            </div>
            <Separator />
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide" style={{ color: BRAND_COLORS.textMuted }}>Sign-in method</p>
                <p className="text-sm mt-0.5 capitalize" style={{ color: BRAND_COLORS.navyDark }}>{user?.loginMethod ?? "—"}</p>
              </div>
            </div>
            {joinedDate && (
              <>
                <Separator />
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide" style={{ color: BRAND_COLORS.textMuted }}>
                      <Calendar className="h-3 w-3 inline mr-1" />
                      Member since
                    </p>
                    <p className="text-sm mt-0.5" style={{ color: BRAND_COLORS.navyDark }}>{joinedDate}</p>
                  </div>
                </div>
              </>
            )}
            {lastSignedIn && (
              <>
                <Separator />
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide" style={{ color: BRAND_COLORS.textMuted }}>
                      Last signed in
                    </p>
                    <p className="text-sm mt-0.5" style={{ color: BRAND_COLORS.navyDark }}>{lastSignedIn}</p>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
