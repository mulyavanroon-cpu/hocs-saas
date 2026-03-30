import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import {
  Shield, KeyRound, Users, RefreshCw, Copy, Eye, EyeOff,
  CheckCircle2, AlertTriangle, Lock, ExternalLink, Info
} from "lucide-react";
import { useState } from "react";

// ─── RBAC Role Definitions ────────────────────────────────────────────────────
const STANDARD_ROLES = [
  {
    id: "super_admin",
    name: "Super Admin",
    description: "Full platform access including billing, SSO configuration, and user lifecycle management.",
    permissions: ["all"],
    tier: "Enterprise+",
  },
  {
    id: "org_admin",
    name: "Org Admin",
    description: "Manages organisation settings, members, assessments, and action plans.",
    permissions: ["org:manage", "members:manage", "assessments:manage", "reports:view"],
    tier: "Enterprise",
  },
  {
    id: "governance_lead",
    name: "Governance Lead",
    description: "Reviews regulatory intelligence, audit logs, and ISO 42001 alignment reports.",
    permissions: ["regulatory:view", "audit:view", "reports:view", "assessments:view"],
    tier: "Enterprise",
  },
  {
    id: "team_manager",
    name: "Team Manager",
    description: "Deploys assessments, monitors team results, and creates action plans.",
    permissions: ["assessments:manage", "pulse:manage", "action_plans:manage", "reports:view"],
    tier: "Professional",
  },
  {
    id: "respondent",
    name: "Respondent",
    description: "Completes assessments and pulse surveys only.",
    permissions: ["assessments:respond"],
    tier: "All tiers",
  },
];

const SSO_PROVIDERS = [
  { value: "azure_ad", label: "Microsoft Azure AD / Entra ID", logo: "🔷" },
  { value: "okta", label: "Okta", logo: "🔵" },
  { value: "onelogin", label: "OneLogin", logo: "🟢" },
  { value: "google_workspace", label: "Google Workspace", logo: "🔴" },
];

export default function EnterpriseAuth() {
  const { orgId } = useParams<{ orgId: string }>();
  const orgIdNum = parseInt(orgId ?? "0");
  const [, navigate] = useLocation();

  // SSO form state
  const [ssoEnabled, setSsoEnabled] = useState(false);
  const [ssoProvider, setSsoProvider] = useState<string>("");
  const [ssoEntityId, setSsoEntityId] = useState("");
  const [ssoSsoUrl, setSsoSsoUrl] = useState("");
  const [ssoCertificate, setSsoCertificate] = useState("");

  // RBAC state
  const [rbacModel, setRbacModel] = useState<"standard" | "enterprise">("standard");

  // SCIM state
  const [scimEnabled, setScimEnabled] = useState(false);
  const [scimToken, setScimToken] = useState<string | null>(null);
  const [showToken, setShowToken] = useState(false);

  const authQuery = trpc.org.getEnterpriseAuth.useQuery(
    { orgId: orgIdNum },
    { enabled: !!orgIdNum }
  );

  const updateSso = trpc.org.updateSsoConfig.useMutation({
    onSuccess: () => {
      toast.success("SSO configuration saved — SAML 2.0 settings updated.");
      authQuery.refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateRbac = trpc.org.updateRbacModel.useMutation({
    onSuccess: () => {
      toast.success("RBAC model updated — permission model saved.");
    },
    onError: (e) => toast.error(e.message),
  });

  const rotateScim = trpc.org.rotateScimToken.useMutation({
    onSuccess: (data: { token: string | null }) => {
      setScimToken(data.token);
      setScimEnabled(!!data.token);
      if (data.token) {
        toast.success("SCIM token generated — copy it now, it will not be shown again in full.");
      } else {
        toast.success("SCIM provisioning disabled — automated user provisioning has been turned off.");
      }
    },
    onError: (e) => toast.error(e.message),
  });

  const handleSaveSso = () => {
    updateSso.mutate({
      orgId: orgIdNum,
      ssoEnabled,
      ssoProvider: (ssoProvider as any) || null,
      ssoEntityId: ssoEntityId || null,
      ssoSsoUrl: ssoSsoUrl || null,
      ssoCertificate: ssoCertificate || null,
    });
  };

  const handleSaveRbac = () => {
    updateRbac.mutate({ orgId: orgIdNum, rbacModel });
  };

  const handleCopyToken = () => {
    if (scimToken) {
      navigator.clipboard.writeText(scimToken);
      toast.success("SCIM bearer token copied to clipboard.");
    }
  };

  if (authQuery.error?.data?.code === "FORBIDDEN") {
    return (
      <DashboardLayout orgId={orgIdNum}>
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Lock className="w-12 h-12 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">Enterprise Tier Required</h2>
          <p className="text-muted-foreground max-w-md mb-6">
            SSO/SAML 2.0, advanced RBAC, and SCIM 2.0 provisioning are available on the Enterprise and Enterprise+ plans.
          </p>
          <Button onClick={() => navigate(`/dashboard/${orgId}/settings`)}>
            Upgrade Plan
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout orgId={orgIdNum}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display text-foreground">Enterprise Authentication &amp; Access</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Configure SSO/SAML 2.0, role-based access control, and SCIM 2.0 user provisioning
            </p>
          </div>
          <Badge className="bg-[#1A7A6D] text-white">Enterprise</Badge>
        </div>

        <Tabs defaultValue="sso">
          <TabsList className="grid grid-cols-3 w-full max-w-lg">
            <TabsTrigger value="sso" className="flex items-center gap-2">
              <KeyRound className="w-4 h-4" />
              SSO / SAML 2.0
            </TabsTrigger>
            <TabsTrigger value="rbac" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              RBAC
            </TabsTrigger>
            <TabsTrigger value="scim" className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              SCIM 2.0
            </TabsTrigger>
          </TabsList>

          {/* ── SSO / SAML 2.0 ─────────────────────────────────────────────── */}
          <TabsContent value="sso" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Shield className="w-5 h-5 text-[#1A7A6D]" />
                      SAML 2.0 Single Sign-On
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Integrate with your identity provider to enable SSO for all organisation members.
                      Supports Azure AD / Entra ID, Okta, OneLogin, and Google Workspace.
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="sso-toggle" className="text-sm text-muted-foreground">
                      {ssoEnabled ? "Enabled" : "Disabled"}
                    </Label>
                    <Switch
                      id="sso-toggle"
                      checked={ssoEnabled}
                      onCheckedChange={setSsoEnabled}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                {!ssoEnabled && (
                  <Alert>
                    <Info className="w-4 h-4" />
                    <AlertDescription>
                      Enable SSO to configure your identity provider. Once active, members will be redirected to your IdP for authentication.
                    </AlertDescription>
                  </Alert>
                )}

                {/* Identity Provider Selection */}
                <div className="space-y-2">
                  <Label>Identity Provider</Label>
                  <Select value={ssoProvider} onValueChange={setSsoProvider} disabled={!ssoEnabled}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your identity provider…" />
                    </SelectTrigger>
                    <SelectContent>
                      {SSO_PROVIDERS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          <span className="flex items-center gap-2">
                            <span>{p.logo}</span>
                            <span>{p.label}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* SAML Configuration */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="entity-id">SP Entity ID (Audience URI)</Label>
                    <Input
                      id="entity-id"
                      placeholder="https://hocs.theraicenter.org/saml/metadata"
                      value={ssoEntityId}
                      onChange={(e) => setSsoEntityId(e.target.value)}
                      disabled={!ssoEnabled}
                    />
                    <p className="text-xs text-muted-foreground">
                      The unique identifier for HOCS as the service provider.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sso-url">IdP SSO URL (Sign-On Endpoint)</Label>
                    <Input
                      id="sso-url"
                      placeholder="https://your-idp.example.com/sso/saml"
                      value={ssoSsoUrl}
                      onChange={(e) => setSsoSsoUrl(e.target.value)}
                      disabled={!ssoEnabled}
                    />
                    <p className="text-xs text-muted-foreground">
                      The SAML 2.0 endpoint URL from your identity provider.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="certificate">IdP X.509 Certificate</Label>
                  <Textarea
                    id="certificate"
                    placeholder="-----BEGIN CERTIFICATE-----&#10;MIIBkTCB+wIJ...&#10;-----END CERTIFICATE-----"
                    value={ssoCertificate}
                    onChange={(e) => setSsoCertificate(e.target.value)}
                    disabled={!ssoEnabled}
                    rows={5}
                    className="font-mono text-xs"
                  />
                  <p className="text-xs text-muted-foreground">
                    Paste the public X.509 certificate from your IdP metadata. Used to verify SAML assertions.
                  </p>
                </div>

                {/* ACS URL (read-only for admin to copy) */}
                <div className="rounded-xl bg-muted/40 border p-4 space-y-3">
                  <p className="text-sm font-medium">Service Provider Metadata (provide to your IdP)</p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-background border rounded px-2 py-1 flex-1 truncate">
                        ACS URL: https://hocs.theraicenter.org/api/saml/acs
                      </code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          navigator.clipboard.writeText("https://hocs.theraicenter.org/api/saml/acs");
                          toast.success("ACS URL copied to clipboard.");
                        }}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-background border rounded px-2 py-1 flex-1 truncate">
                        Entity ID: https://hocs.theraicenter.org/saml/metadata
                      </code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          navigator.clipboard.writeText("https://hocs.theraicenter.org/saml/metadata");
                          toast.success("Entity ID copied to clipboard.");
                        }}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    onClick={handleSaveSso}
                    disabled={updateSso.isPending}
                    className="bg-[#1A7A6D] hover:bg-[#155f55] text-white"
                  >
                    {updateSso.isPending ? "Saving…" : "Save SSO Configuration"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* IdP-specific guides */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Quick-Start Guides</CardTitle>
                <CardDescription>Step-by-step instructions for each supported identity provider</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {SSO_PROVIDERS.map((p) => (
                    <a
                      key={p.value}
                      href="#"
                      className="flex items-center gap-2 rounded-lg border p-3 text-sm hover:bg-muted/50 transition-colors"
                      onClick={(e) => { e.preventDefault(); toast.info(`${p.label} integration guide — coming soon.`); }}
                    >
                      <span className="text-lg">{p.logo}</span>
                      <span className="font-medium truncate">{p.label.split(" ")[0]}</span>
                      <ExternalLink className="w-3 h-3 ml-auto text-muted-foreground flex-shrink-0" />
                    </a>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── RBAC ──────────────────────────────────────────────────────────── */}
          <TabsContent value="rbac" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#1A7A6D]" />
                  Role-Based Access Control
                </CardTitle>
                <CardDescription>
                  HOCS uses a 5-tier permission model. Enterprise tier includes the standard model;
                  Enterprise+ allows custom role configuration.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Permission model selector */}
                <div className="flex items-center gap-4 p-4 rounded-xl border bg-muted/30">
                  <div className="flex-1">
                    <p className="font-medium text-sm">Permission Model</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Standard uses the built-in 5-tier hierarchy. Enterprise allows custom roles with granular permissions.
                    </p>
                  </div>
                  <Select value={rbacModel} onValueChange={(v) => setRbacModel(v as "standard" | "enterprise")}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="standard">Standard</SelectItem>
                      <SelectItem value="enterprise">Enterprise</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Role cards */}
                <div className="space-y-3">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Built-in Roles</p>
                  {STANDARD_ROLES.map((role) => (
                    <div key={role.id} className="flex items-start gap-4 p-4 rounded-xl border">
                      <div className="w-8 h-8 rounded-full bg-[#1A7A6D]/10 flex items-center justify-center flex-shrink-0">
                        <Shield className="w-4 h-4 text-[#1A7A6D]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm">{role.name}</span>
                          <Badge variant="outline" className="text-xs">{role.tier}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{role.description}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {role.permissions.map((p) => (
                            <code key={p} className="text-xs bg-muted px-1.5 py-0.5 rounded">{p}</code>
                          ))}
                        </div>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    </div>
                  ))}
                </div>

                {rbacModel === "enterprise" && (
                  <Alert>
                    <AlertTriangle className="w-4 h-4" />
                    <AlertDescription>
                      Custom role configuration is available for Enterprise+ subscribers. Contact{" "}
                      <a href="mailto:info@theraicenter.org" className="underline">info@theraicenter.org</a>{" "}
                      to configure bespoke permission sets.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex justify-end">
                  <Button
                    onClick={handleSaveRbac}
                    disabled={updateRbac.isPending}
                    className="bg-[#1A7A6D] hover:bg-[#155f55] text-white"
                  >
                    {updateRbac.isPending ? "Saving…" : "Save RBAC Settings"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── SCIM 2.0 ──────────────────────────────────────────────────────── */}
          <TabsContent value="scim" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      <RefreshCw className="w-5 h-5 text-[#1A7A6D]" />
                      SCIM 2.0 Provisioning
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Automate user lifecycle management — provisioning, deprovisioning, and group sync —
                      directly from your identity provider. Requires Enterprise+ tier.
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="border-[#1A7A6D] text-[#1A7A6D]">Enterprise+</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* SCIM endpoint info */}
                <div className="rounded-xl bg-muted/40 border p-4 space-y-3">
                  <p className="text-sm font-medium">SCIM 2.0 Endpoint</p>
                  <div className="flex items-center gap-2">
                    <code className="text-xs bg-background border rounded px-2 py-1 flex-1 truncate">
                      https://hocs.theraicenter.org/api/scim/v2
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText("https://hocs.theraicenter.org/api/scim/v2");
                        toast.success("SCIM endpoint URL copied to clipboard.");
                      }}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Configure this URL in your IdP's SCIM provisioning settings. Authentication uses Bearer token.
                  </p>
                </div>

                {/* Bearer token management */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Bearer Token</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Used to authenticate SCIM requests from your IdP. Rotate immediately if compromised.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {scimEnabled && (
                        <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">Active</Badge>
                      )}
                    </div>
                  </div>

                  {scimToken ? (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 relative">
                        <Input
                          type={showToken ? "text" : "password"}
                          value={scimToken}
                          readOnly
                          className="font-mono text-xs pr-10"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                          onClick={() => setShowToken(!showToken)}
                        >
                          {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </div>
                      <Button variant="outline" size="sm" onClick={handleCopyToken}>
                        <Copy className="w-4 h-4 mr-1" />
                        Copy
                      </Button>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                      No SCIM token generated yet. Click "Generate Token" to enable provisioning.
                    </div>
                  )}
                </div>

                {/* Supported operations */}
                <div className="space-y-2">
                  <p className="text-sm font-medium">Supported SCIM Operations</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {[
                      { op: "User Create", desc: "Auto-provision new users from IdP" },
                      { op: "User Update", desc: "Sync profile changes (name, email)" },
                      { op: "User Deactivate", desc: "Revoke access when offboarded" },
                      { op: "Group Sync", desc: "Map IdP groups to HOCS roles" },
                    ].map((item) => (
                      <div key={item.op} className="flex items-start gap-2 p-3 rounded-lg border bg-muted/20">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">{item.op}</p>
                          <p className="text-xs text-muted-foreground">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <Button
                    variant="outline"
                    onClick={() => rotateScim.mutate({ orgId: orgIdNum, enable: false })}
                    disabled={!scimEnabled || rotateScim.isPending}
                    className="text-destructive border-destructive/30 hover:bg-destructive/5"
                  >
                    Disable SCIM
                  </Button>
                  <Button
                    onClick={() => rotateScim.mutate({ orgId: orgIdNum, enable: true })}
                    disabled={rotateScim.isPending}
                    className="bg-[#1A7A6D] hover:bg-[#155f55] text-white"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    {scimToken ? "Rotate Token" : "Generate Token"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* SCIM group mapping */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">IdP Group → HOCS Role Mapping</CardTitle>
                <CardDescription>
                  Map your identity provider groups to HOCS roles for automatic role assignment during provisioning.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {STANDARD_ROLES.filter((r) => r.id !== "respondent").map((role) => (
                    <div key={role.id} className="flex items-center gap-3">
                      <div className="w-32 text-sm font-medium truncate">{role.name}</div>
                      <div className="text-muted-foreground text-sm">←</div>
                      <Input
                        placeholder={`e.g. HOCS-${role.name.replace(" ", "-").toUpperCase()}`}
                        className="flex-1 text-sm"
                        disabled={!scimEnabled}
                      />
                    </div>
                  ))}
                  <p className="text-xs text-muted-foreground pt-2">
                    Group mapping configuration is saved with the SCIM token. Contact{" "}
                    <a href="mailto:info@theraicenter.org" className="underline">info@theraicenter.org</a>{" "}
                    for advanced group mapping requirements.
                  </p>
                </div>
              </CardContent>
            </Card>
          {/* SCIM Endpoint Reference */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">SCIM 2.0 Endpoint Reference</CardTitle>
              <CardDescription>
                Full endpoint reference for your IdP's SCIM provisioning configuration.
                All endpoints require a Bearer token in the Authorization header.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { method: "GET",    path: "/api/scim/v2/Users",                 desc: "List all provisioned users (supports ?filter=userName eq \"email\")" },
                  { method: "POST",   path: "/api/scim/v2/Users",                 desc: "Create a new user and add to organisation" },
                  { method: "GET",    path: "/api/scim/v2/Users/:id",             desc: "Retrieve a single user by ID" },
                  { method: "PUT",    path: "/api/scim/v2/Users/:id",             desc: "Full replacement update of user attributes" },
                  { method: "PATCH",  path: "/api/scim/v2/Users/:id",             desc: "Partial update — handles active=false for deprovisioning" },
                  { method: "DELETE", path: "/api/scim/v2/Users/:id",             desc: "Remove user from organisation (deprovision)" },
                  { method: "GET",    path: "/api/scim/v2/ServiceProviderConfig", desc: "SCIM service provider capability document" },
                ].map((ep) => {
                  const methodColour: Record<string, string> = {
                    GET:    "#1D4ED8",
                    POST:   "#15803D",
                    PUT:    "#B45309",
                    PATCH:  "#7E22CE",
                    DELETE: "#B91C1C",
                  };
                  return (
                    <div key={ep.method + ep.path} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/20 transition-colors">
                      <span
                        className="text-xs font-mono font-bold px-1.5 py-0.5 rounded w-14 text-center flex-shrink-0"
                        style={{ background: methodColour[ep.method] + "15", color: methodColour[ep.method] }}
                      >
                        {ep.method}
                      </span>
                      <code className="text-xs text-muted-foreground font-mono flex-shrink-0 w-64 truncate">{ep.path}</code>
                      <span className="text-xs text-muted-foreground">{ep.desc}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 p-3 rounded-lg bg-muted/30 border">
                <p className="text-xs font-semibold mb-1" style={{ color: "#0F2B3C" }}>Authentication Header</p>
                <code className="text-xs font-mono text-muted-foreground">Authorization: Bearer &lt;your-scim-token&gt;</code>
              </div>
            </CardContent>
          </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
